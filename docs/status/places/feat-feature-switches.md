# Places list: feat/feature-switches (every feature switch in one code file)

Branch `feat/feature-switches`, from main 956ebef6. Written 11 Dec 2026 before any edit to `app/` or `src/`. The fact: is
a feature on, for this viewer. Owner's order of 11 Dec 2026: one file, each switch "everyone", "owner" or "off"; pages and
routes read only that file; env keeps only secrets, keys and AI effort settings.

## Every place

Line numbers are main 956ebef6, before the change.

Stored today (37 places: 11 env reads in the switch helpers, 7 env reads in pages and modules, 1 env read in the
preview test, 3 env reads in document analysis, 15 code constants):

- Env reads in the switch helpers, `src/lib/content-library/phaseScope.ts`: `:89` AI_ANALYSIS_TEXT_TO_USERS, `:105`
  APPLIED_LAW, `:210` PLAIN_EXPLANATIONS, `:229` ANALYSIS_DEPTH, `:243` RESEARCH_STEP, `:257` SOURCED_QUESTIONS, `:270`
  ASSISTANT_LAW, `:285` CHECKED_ANSWERS, `:301` STRATEGY, `:317` CASE_UNDERSTANDING, `:330` CASE_READER (each helper's
  `env` parameter defaults to `process.env`: `:87`, `:103`, `:208`, `:227`, `:241`, `:255`, `:268`, `:283`, `:299`, `:315`,
  `:328`).
- Env reads in pages and modules:
  - `app/_components/StrategyPanel.tsx:25` NEXT_PUBLIC_STRATEGY (panel on unless "off");
  - `app/builder/_components/IntelligenceOverviewPanel.tsx:471` NEXT_PUBLIC_STRATEGY (panel on unless "off");
  - `src/lib/case-system/results/scResults.ts:82` NEXT_PUBLIC_STRATEGY ("What the other side may raise" for the person
    suing, on ONLY if exactly "on": the second reading of the same variable);
  - `app/_components/HomeLocationGate.tsx:76` NEXT_PUBLIC_CASE_UNDERSTANDING;
  - `app/builder/page.tsx:1119` NEXT_PUBLIC_CASE_READER;
  - `src/lib/content-library/licenseeReview.ts:136` CONTENT_REQUIRE_APPROVED;
  - `src/lib/case-system/policy/a2iScope.ts:187` NEXT_PUBLIC_CS_SCOPE_PREVIEW (with `:188` VERCEL_ENV and `:189`
    NEXT_PUBLIC_VERCEL_ENV, read only for the preview test, which goes).
- Document analysis, `src/lib/case-workspace/aiAnalysis.ts:98` (`env` defaults to `process.env`), `:109` and `:112`
  AI_DOCUMENT_ANALYSIS_ENABLED, `:107` the OWNER_LIVE_TESTING override.
- Code constants:
  - `src/lib/case-system/policy/a2iScope.ts:57`, `:69`, `:79`, `:89`, `:99`, `:109`, `:126` (the seven `enabled` fields)
    and `:176` OWNER_LIVE_TESTING, `:185` scopePreviewActive;
  - `src/lib/content-library/phaseScope.ts:61` FORM_COMPLETION_PAUSED, `:114` AVAILABLE_PATHWAYS;
  - `app/builder/_components/SourcedQuestions.tsx:68` AI_WRITTEN_QUESTIONS;
  - `src/lib/case-system/policy/courtDocumentDrafting.ts:22` COURT_DOCUMENT_DRAFTING_ENABLED (from `isInScope`).

Worked out (keep their names; they now read the switch file):
- `src/lib/content-library/phaseScope.ts` the eleven helpers (`aiAnalysisTextToUsers` ... `caseReaderEnabled`),
  `isPathwayAvailable` (`:132`), `FORM_COMPLETION_PAUSED`.
- `src/lib/case-system/policy/a2iScope.ts:202` `isInScope`, `:209` `scopeIsPreviewOnly`.
- `src/lib/case-workspace/aiAnalysis.ts:92` `documentAnalysisEnabled`.

Read (unchanged callers, which keep calling the same names): `app/api/assistant/law/route.ts:108`, `:110`, `:177`;
`app/api/case/read/route.ts:52`; `app/api/case/strategy/route.ts:66`; `app/api/case/understand/route.ts:51`;
`app/api/intake/sourced-questions/route.ts:91`; `app/api/intake/tidy-wording/route.ts:76`; `app/api/law/explain/route.ts:48`;
`app/api/workspace/documents/analyse/route.ts:223`; `app/api/workspace/documents/decision-help/route.ts:132`;
`app/api/generate-form/route.ts:1083`; `app/api/cases/forms/filled/route.ts:32`; `app/forms/FormsWorkspace.tsx:1536`;
`app/cases/[id]/drafts/page.tsx:222`, `:237`; `app/builder/page.tsx:1604`, `:1615`, `:1724`, `:2409`-`:2442`;
`app/civil/page.tsx:64`; `app/family/page.tsx:54`; `app/_components/CaseUnderstandingCard.tsx:110`;
`app/_components/HomeLocationGate.tsx:614`; `app/_components/LegalAdviceDeflection.tsx:40`;
`app/builder/_components/ScopePreviewNotice.tsx:11`; `src/lib/case-system/amountNotes.ts:49`;
`src/lib/case-system/casePosition.ts:365`; `src/lib/case-system/caseReview/runCaseReview.ts:26`;
`src/lib/case-system/intake/safetyPass.ts:113`; `src/lib/content-library/computedDeadline.ts:171`;
`src/lib/content-library/outputGuard.ts:31`, `:129`; `src/lib/case-system/intelligence/courtSimplifiedBrain.ts:2583`-`:2650`.

Stale comments corrected (no behaviour): `app/cases/_components/CaseWorkspace.tsx:25`, `src/lib/case-system/dates.ts:29`
(both say document analysis is off); and comments naming a retired env var: `app/api/case/read/route.ts:20`,
`app/api/workspace/documents/decision-help/route.ts:11`, `app/api/workspace/documents/extract/route.ts:30`,
`app/builder/_components/StageAnswerPanel.tsx:1471`, `app/builder/page.tsx:421`,
`src/lib/case-system/intake/caseReader.ts:27`, `src/lib/case-system/retrieval/explainProvision.ts:40`,
`src/lib/case-system/retrieval/researchStory.ts:41`, `src/lib/case-system/retrieval/sourcedQuestions.ts:40`,
`src/lib/case-system/retrieval/strategy.ts:6` (found by `git grep` of every retired name after the change; the
migration `supabase/migrations/20260927130000_workspace_analysis_audit.sql:5`, `:53` also names one and is NOT edited:
the migration ledger stores its hash).

Site files this branch changes:
- `src/lib/case-system/policy/switches.ts` (new: the one file);
- `src/lib/case-system/policy/a2iScope.ts`;
- `src/lib/case-system/policy/courtDocumentDrafting.ts`;
- `src/lib/content-library/phaseScope.ts`;
- `src/lib/content-library/licenseeReview.ts`;
- `src/lib/case-workspace/aiAnalysis.ts`;
- `src/lib/case-system/results/scResults.ts`;
- `src/lib/case-system/dates.ts` (comment);
- `app/_components/StrategyPanel.tsx`;
- `app/_components/HomeLocationGate.tsx`;
- `app/builder/page.tsx`;
- `app/builder/_components/IntelligenceOverviewPanel.tsx`;
- `app/builder/_components/SourcedQuestions.tsx`;
- `app/cases/_components/CaseWorkspace.tsx` (comment);
- `app/api/case/understand/route.ts` (passes the signed-in viewer).

Owner state not yet resolved here (the switch is checked before the route knows who is asking; no auth plumbing added,
since every switch is "everyone" today): `app/api/assistant/law/route.ts:110`, `app/api/case/read/route.ts:52`,
`app/api/case/strategy/route.ts:66`, `app/api/intake/sourced-questions/route.ts:91`,
`app/api/intake/tidy-wording/route.ts:76`, `app/api/law/explain/route.ts:48`,
`app/api/workspace/documents/analyse/route.ts:223`, `app/api/workspace/documents/decision-help/route.ts:132`,
`app/api/generate-form/route.ts:1083`, `app/api/cases/forms/filled/route.ts:32`, and every module-level constant
(FORM_COMPLETION_PAUSED, COURT_DOCUMENT_DRAFTING_ENABLED, AVAILABLE_PATHWAYS, REQUIRE_APPROVED_CONTENT,
AI_WRITTEN_QUESTIONS) and every `isInScope` call in `src/` (no viewer at hand). With a switch set to "owner", these read
it as off.

## How searched

- `grep -rnoE "process\.env(\.[A-Za-z_0-9]+|\[[^]]*\])" app src middleware.ts next.config.*`, counted per name: every
  direct read; the feature names above, the rest secrets, keys, platform and AI settings.
- `grep -rnE "process\.env([^.\[]|$)" app src`: every place `process.env` is passed as an object (phaseScope helpers,
  aiAnalysis, aiCallLog, canlii, sourceRequests, aiRateLimit, aiSpendLimit, aiModels' dynamic read).
- `grep -rnE "aiAnalysisTextToUsers|appliedLawEnabled|plainExplanationsEnabled|deepIntakeAnalysis|researchStepEnabled|sourcedQuestionsEnabled|assistantLawEnabled|checkedAnswersEnabled|strategyEnabled|caseUnderstandingEnabled|caseReaderEnabled|documentAnalysisEnabled|isInScope|scopeIsPreviewOnly|scopePreviewActive|OWNER_LIVE_TESTING|FORM_COMPLETION_PAUSED|COURT_DOCUMENT_DRAFTING_ENABLED|AVAILABLE_PATHWAYS|isPathwayAvailable|AvailablePathway|REQUIRE_APPROVED_CONTENT|AI_WRITTEN_QUESTIONS" app src scripts tests`.
- Every retired env name over `scripts/`, `tests/`, `.github/`, `package.json`.
- `grep -n "getAuthenticatedUser"` in each route above, to see whether the user is known before the switch is checked.
- The words on screen: none change. A block that was hidden can now show (see the PR): "What the other side may raise"
  for the person suing, and the research step on production.

## Owner

`src/lib/case-system/policy/switches.ts`: `FEATURE_SWITCHES` (each switch's state and reason) and `featureOn` (the one
rule). Client pages use its `notSwitchedOff` (whether to ask a route) and `shownWithoutServer` (a display with no route).
`OWNER_ACCOUNTS` (server only) is the owner account list. `scripts/verification/verifyA2iScope.ts` fails when any code
reads a feature env var.

## Review fixes (11 Dec)

A separate reviewer's findings, each fixed in this branch. Every site file changed for them:

- New: `src/lib/case-system/policy/switchViewer.ts` (the route-level helper: the signed-in viewer for a switch; "off"
  answers before authenticating, "owner" checks the viewer); `app/api/switches/route.ts` (a tiny server-resolved read:
  is a switch on for this viewer); `app/_components/useFeatureOn.ts` (the client hook: "everyone" at once, "off" never,
  "owner" only after the server says so).
- `src/lib/case-system/policy/switches.ts`: two marks per switch, `viewerAtEveryRead` (every reader passes the signed-in
  viewer, so "owner" can work) and `realUsersNeed` ("a2i-approval" or "zdr": the password gate must stay while it is on).
- Routes resolve the signed-in user before the switch and pass it as the viewer (a guest gets "off" for "owner"):
  `app/api/case/strategy/route.ts`, `app/api/case/read/route.ts`, `app/api/assistant/law/route.ts`,
  `app/api/intake/sourced-questions/route.ts`, `app/api/intake/tidy-wording/route.ts`, `app/api/law/explain/route.ts`,
  `app/api/workspace/documents/analyse/route.ts`, `app/api/workspace/documents/decision-help/route.ts`,
  `app/api/generate-form/route.ts`, `app/api/cases/forms/filled/route.ts`.
- The strategy card shows only after the server says strategy is on for this viewer:
  `app/builder/_components/IntelligenceOverviewPanel.tsx`, `app/_components/StrategyPanel.tsx`. The other
  `notSwitchedOff` users were checked: `app/_components/HomeLocationGate.tsx` and `app/builder/page.tsx` call a route
  that answers `skipped` when the switch is off for the viewer and show nothing new before it answers; unchanged.
- Comments only: `app/builder/_components/ScopePreviewNotice.tsx` (the notice is for formCompletion, read as the file
  stands).
- `mayAskServer` renamed `notSwitchedOff` (test:one-decider read the name as a question-asking decider): `app/_components/HomeLocationGate.tsx`, `app/builder/page.tsx` and the files above.
- `scripts/verification/verifySwitchOwnerRoutes.ts` (test:switch-owner-routes, in CI) runs the helper and the routes with a synthetic owner list.
- No sentence a person sees changes.
