# Places: the story safety check and every safety, crisis and emergency panel are removed (owner, 29 Dec 2026)

## The fact

The owner's decision (29 Dec 2026, after being blocked live by "Our safety check could not run just now"): remove the story
safety check and every safety, crisis and emergency panel from the whole site, all three courts. No switch, no dead code.
The story goes straight to the reading. ONE place for these resources stays: the footer's emergency/support line
(app/_components/SafetyFooterLine.tsx, in app/layout.tsx), linking to /support (app/support/page.tsx, its content
src/lib/content-library/supportLines.ts, which now holds the reviewed list itself, word for word).

Cause of the block (Vercel log, production, 29 Dec 2026 01:00:00Z and 01:03:58Z): /api/intake/safety-check 500 "AI call
failed: safety check (page) (AiLimitReached, status none, code none)": the site's own daily spending limit, no OpenAI call.

## Every place

Worked out (deleted):
- app/api/intake/safety-check/route.ts (the safety-check route, its AI call);
- src/lib/case-system/intake/safetyPass.ts (the safety AI call; it also set the "asking for legal advice" flag);
- src/lib/case-system/intake/analysisSafetyGate.ts (the check before every analysis), called by app/api/case/understand/route.ts,
  app/api/civil/analyze/route.ts, app/api/family/analyze/route.ts, app/api/small-claims/analyze/route.ts (the `safety`
  dependency and the `safety` field of their replies went too);
- src/lib/case-system/intake/clientSafetyCheck.ts (the browser's entry), called by app/_components/HomeLocationGate.tsx,
  app/builder/_components/CivilIntake.tsx, app/builder/_components/FamilyIntake.tsx;
- src/lib/case-system/intake/dangerWords.ts: caseHalted, haltedResponse, the halt key, the notice rule
  (storyNamesPresentDanger) and storySuggestsDanger removed; DANGER_WORDS kept for the case file's Safety line
  (src/lib/case-system/caseFile/storyLines.ts:15). The halt check left src/lib/security/intakeGuidanceGate.ts too;
- src/lib/case-system/intake/safetyNoticeOnce.ts, src/lib/case-system/storage/safetyNoticeStore.ts (shown-once notice);
  SAFETY_NOTICE_SHOWN_KEY removed; its browser key is now "legacy" in intakeStorageKeys.ts, so every page load clears it;
- src/lib/case-system/intake/familySafetyResources.ts (Family safety resources);
- src/lib/content-library/crisisMessages.ts (IMMEDIATE_DANGER_MESSAGE, DISTRESS_ACKNOWLEDGMENT); the /support list moved
  into supportLines.ts unchanged (checked byte for byte when moved);
- the safety pass inside src/lib/case-system/intake/orchestrateIntakeTurn.ts (the old guided turn; the file itself goes in 4b);
- the "safety" rate group in src/lib/security/aiRateLimit.ts and the two safety names in src/lib/logging/aiFailureLog.ts.

Shown (deleted):
- app/_components/SafetyHalt.tsx (halt panel): HomeLocationGate.tsx, CivilIntake.tsx, FamilyIntake.tsx,
  app/cases/[id]/layout.tsx, IntakeRecovery.tsx;
- app/_components/SafetyNotice.tsx (danger-words notice): app/cases/[id]/page.tsx, IntakeRecovery.tsx (twice);
- app/builder/_components/SafetyCheckUnavailable.tsx ("could not run" panel, 911 and helplines): HomeLocationGate.tsx,
  app/builder/page.tsx;
- HomeLocationGate.tsx (distress notice, and the reading-stopped "safety" case with its Try again); CivilIntake.tsx and
  FamilyIntake.tsx (distress notice, and the "do I have a case?" notice, whose flag came from the same AI call:
  app/_components/LegalAdviceDeflection.tsx keeps only its out-of-scope case);
- the Family safety resources panel in IntelligenceOverviewPanel.tsx;
- app/family/page.tsx ("If you or a child may be unsafe, safety comes first. If you are in immediate danger, call 911."), and
  the "Connect with supports for survivors of violence" link in its Official Ontario resources list (the footer's
  /support page carries the same source); tests/browser/golden-journeys.spec.ts no longer asks for that link;
- the assault claim kind's supports note and its citation, src/lib/case-system/intake/moreClaimTypes/gaps-3.ts (draft;
  911 and the helplines), and its profile comment src/lib/case-system/claim-types/claimTypeProfile.ts:175;
  its catalogue verification record (docs/sources/catalogue-verification/gaps-3.json) is deleted and the two later
  notes' records renumbered (note1 to note0, note2 to note1; their texts and fingerprints unchanged);
- wording: src/lib/case-system/copy/flowCopy.ts READING_STOPPED.safety; docs/status/needs-review-wording.md row 271
  marked removed, section 56 lists the removal.

Asked (deleted): the safety question sc-safety-check (src/lib/case-system/intake/questionBank.ts) and its trigger field
safetyConcernMentioned, with its rows in src/lib/case-system/caseFile/factPlaces.ts, factsOfQuestion.ts and
selectQuestions.ts. KEPT: Family's own intake field "Safety or urgent concerns" (safetyConcerns), a question the person
answers, not a panel.

Stored: master_result.safetyCheck and the halt marker (written by analysisSafetyGate.ts and the route) are no longer
written; storyDataRegistry.ts marks safetyCheck and the "safety" intake section "legacy"; a saved case that holds one
opens normally (nothing reads them).

Kept (not panels): "911" as a police-record keyword in familyAiIntakeNormalizer.ts, familyCaseFileCatalogEngine.ts,
familyEvidenceEngine.ts; the issue type "mental-health-crisis" in types/family-case.ts; the Family rule text quoting
"immediate danger" (r. 14 (12), CJA s. 21.8 lines in stage cards: law, not a panel). Historical comments that mention a
crisis message in passing: FirstUseAcknowledgement.tsx:15, renderAssistantBlock.ts:21, contentInventory.ts:608.

CI and suites: the paid suite test:safety-regression and its steps (.github/workflows/courtsimplified-ci.yml, "Safety pass
regression -- key missing" through its cache save, marker key ai-passed-safety-regression-*; the ten-run check keeps its
own spend and credit steps); test:safety-coverage, test:analysis-safety (deleted with their CI steps); the proofs
runSafetyPassProof.ts and runSafetyPassAdversarialProof.ts. Retired early from cleanup 4b because they ran the safety pass:
review:stories (scripts/verification/storyReview/, its step in courtsimplified-story-review.yml) and story:one
(runOneStory.ts); test:story-answer-proposals (dead path, also deleted in 4a). Rewritten to the new rule:
test:safety-footer (one-place), test:ai-failure-log (the story goes straight to the reading), test:crisis-numbers (the
support lines), test:chrome-29oct-safety (E1 on DANGER_WORDS, E2 no helpline block), test:inventory-coverage,
test:openai-cost, test:lso-demo-cases (cases 3, 4, 19 and their control went with the flag), test:intake-guidance-gate,
and the browser specs (items-8-12 item 8, story-pack, family-civil-intake-reliability, reading-fails-live, aiStubs,
thisCommitServer). Lists shrunk: oneWriterAllowed/Baseline, aiCallSitesExempt, noticeGateList, runMutationTests,
verifyNoPageHeldAnswers, verifyOutputGuard(Coverage), verifyRouteOwnership, verifyStoryNamesNeverSent, notInCi.

Docs: SITE_MAP.md (support lines, flow points 6-8, the safety-check owner entries); CLAUDE.md's principle line ("safety
runs first" removed).

Count: 10 modules and panels deleted in app/ and src/ (plus crisisMessages.ts), 31 app/src files edited, 1 paid CI suite and
2 free suites deleted, 2 retired early, 16 suites and 6 browser files updated.

The other site files the branch changes, by full path:
- app/_components/IntakeRecovery.tsx: the halted-case safety page and the once-per-story safety notice removed;
- app/_components/IntakeReviewPanel.tsx: a comment that named the safety check;
- app/api/intake/tidy-wording/route.ts: a comment that named the safety check;
- app/builder/_components/IntelligenceOverviewPanel.tsx: the Family safety resources panel (named above);
- app/builder/_components/storyAnswers.ts: a comment that named the safety question;
- src/lib/audit/aiCallLog.ts: comments that named the safety call;
- src/lib/case-system/aiModels.ts: the safety call's model comment;
- src/lib/case-system/caseFile/factsOfQuestion.ts: the sc-safety-check row;
- src/lib/case-system/caseFile/fieldFacts.ts: the safety.checkUnavailable page state;
- src/lib/case-system/claim-types/declaredProfiles.ts: a comment ("Marked sensitive.");
- src/lib/case-system/intake/claimTypeAiClassifier.ts: a comment that named the safety pass;
- src/lib/case-system/intake/extractIntakeFacts.ts: a comment that named the safety pass;
- src/lib/case-system/intake/familyMatterTypes.ts: a comment that named the safety pass;
- src/lib/case-system/intake/selectQuestions.ts: the sc-safety-check id;
- src/lib/case-system/policy/switches.ts: a comment that named the safety check;
- src/lib/case-system/storage/intakeStorageKeys.ts: the safety notice key is legacy (cleared on load);
- src/lib/case-system/storage/storyDataRegistry.ts: `safety` legacy, `safetyCheck` deleted (unused);
- src/lib/content-library/contentInventory.ts: the family resource and crisis items out, `support:lines` in.

## How searched

- grep "safety-check|safetyCheck|runSafety|SafetyPass|safetyPass|safety check could not run|reading-stopped|crisis|
  helpline|911|Kids Help Phone|Assaulted Women|distressAcknowledg|safetyClassification|SAFETY_" in app and src: 41 files.
- grep each module's import name for its callers (SafetyHalt, SafetyNotice, SafetyCheckUnavailable, clientSafetyCheck,
  analysisSafetyGate, dangerWords, familySafetyResources, crisisMessages), then tsc --noEmit until clean.
- grep the words the person sees: "Our safety check could not run", "call 911", the helpline names and numbers
  (1-866-863-0511 and the rest): after the change only SafetyFooterLine.tsx, app/support/page.tsx and supportLines.ts
  carry them (test:safety-footer one-place asserts it; its pattern matched main's 3 copies).
- grep scripts, tests, package.json and .github/workflows for every removed file, route and testid as text.

## Owner

The footer line (SafetyFooterLine.tsx) and /support (supportLines.ts) are the one place left for these resources.
