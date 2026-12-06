# Independent review: the side fix (cs-cleanup, main 60ecf61e)

Read-only. I read the places list, the guard and the code under app/ and src/ with Grep and Read. I did not run the guard
or any suite, so every claim below is from reading, not from a run. Paths are under C:\Users\kmagr\cs-cleanup.

## Short answer

- A. The guard misses a lot. It only counts a regex literal containing "|" and a role word, written directly before `.test(`.
  I found 25 places that read side or a side word in a way it cannot see (list below). At least 12 are real own readings.
  The worst: `storyAnswers.ts` SUED_ME / I_START (built with `new RegExp`), and `intakeReview.ts` SIDE_CUES (a regex held
  in a table, tested as `cue.test(`). The guard even declares storyAnswers.ts as "not a side", while its real side reader is
  invisible to it.
- B. Of the 15 disagreements: 6 FIXED (1 with a residual, 2, 3, 4, 10 mostly, 14) and 9 OPEN (5, 6, 7, 8, 9, 11, 12, 13, 15).
- C. Of 133 places: 57 go through the owner, 31 go through the owner's word function but on a copy or on the start answer
  read directly (partial), 7 are step-id or fee-text rules (not the person's side), 38 still read or hold side in their own
  way. Not exclusively through the owner: 31 + 38 = 69 (52%). Strictly own: 38 (29%).
- D. Yes. Several screens show the person's side without taking it from the case file (list below). The main ones: the
  situation line (header, Forms page, start page), the Civil and Family form side boxes, the review's side labels, the
  story cross-check, the home card fact rows, the child-support gate and the Family served-date box.

---

## A. Places the guard does not cover (not side.ts, not in the guard's DECLARED list)

How the guard fails to see them. `OWN_READING` (verifySideOneOwner.ts:122) needs (1) a regex literal immediately followed by
`.test(`, (2) a "|" inside it (line 125 `match[1].includes("|")`), (3) one of ROLE_WORDS (line 123:
`defend|respond|plaintiff|applicant|claimant|being sued|sued me|suing me`). It cannot see: `new RegExp(...)`, a regex held in a
const or table then tested later, `.match`/`.exec`/`.includes`/`.startsWith`, `===` comparisons, `switch`, lookup tables,
single-word regexes without "|", and story phrases that are not in ROLE_WORDS ("I was served", "I want to sue",
"i started").

Verdict key: REAL = an own reading of the person's side (a miss that matters); COPY = reads or compares a stored copy of
side (yourRole, role, personAnswers.side) by its own words; OTHER = step id, stage word, court's party label, content text,
or a model token.

| # | Place | What it does | Verdict |
|---|---|---|---|
| 1 | app/builder/_components/storyAnswers.ts:86-106 `SUED_ME`, :109 `I_START`, :142-164 `roleFromStory`, `civilRoleFromStory`, `familyRoleFromStory` | Story reader of side ("sued me", "I got served", "I want to sue"...), made by `new RegExp([...].join("|"))`. Feeds caseFile/storyReader.ts:199 (`out.side = role`) and the cross-check. The guard's declared entry for this file (count 1, "a story reader for what the person wants (not a side)") counts only line 239 and hides this. | REAL |
| 2 | src/lib/case-system/intakeReview.ts:772-777 `SIDE_CUES`, used :831 `SIDE_CUES.find(([cue]) => cue.test(story))` | Third story reader; offers "Responding to a claim (defendant)" or "Bringing the claim (plaintiff)". Regex held in a table, so not matched. Not in DECLARED. | REAL |
| 3 | src/lib/case-system/intelligence/narrativePrefill.ts:161-162 `/\b(?:i was served\|i received)\b/i.test(lower)`, `/\b(?:i served\|i filed)\b/i.test(lower)` then :171-178 `addDirect(facts,"yourRole",...)` | Writes `yourRole` from story words. "i was served" is not in ROLE_WORDS. Not in DECLARED. | REAL |
| 4 | src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:254-295 `userIsResponding`, `userIsPlaintiffStarting` (`role.includes("defending")`, `facts.includes("i was served")`, `role.includes("plaintiff")`, `input.caseStage === "responding"`, `input.issues.includes("defending-claim")`); :649 `sideWordOf(input.yourRole) !== "responding"` | Second `userIsResponding`, from `yourRole`, stage, issues and story phrases. All `.includes`, so unseen. The places list names it (row 65) and the guard's own comment (line 108) says it "no longer exists" only for the builder one. | REAL |
| 5 | src/lib/case-system/familyAiIntakeNormalizer.ts:253-284 `normalizeRole` (`respondentPhrases`, `applicantPhrases` via `includesAny`); :376; :639 `isResponding: stage === "responding-to-application"` | Own story reader of side for Family, feeding five Family engines. | REAL |
| 6 | src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts:2097-2107 `buildUserRole` (`includesAny(message, ["i want to sue","my claim","plaintiff","applicant"])` / `["i was served","defendant","respondent","answer","defence"]`); stored :2307 `userRole`, :44 conversationMemoryEngine `userRole` | Own reading of side from the message, stored in conversation memory. | REAL |
| 7 | app/_components/IntakeReviewPanel.tsx:479-480 `["plaintiff","defendant"].includes(String(input.yourRole))`, `value.includes("defendant") ? "defendant" : "plaintiff"` | Writes the Small Claims form's side box from the chat answer by its own `includes`. `sideWordOf` exists and is not used. | REAL |
| 8 | app/builder/_components/FamilyIntake.tsx:301-304 `prefilled.includes("respondent")` / `includes("applicant")`; :877 `one === "applicant" \|\| one === "respondent"` | Reads the saved `yourRole` copy by its own words. | COPY |
| 9 | app/_components/IntakeRecovery.tsx:847 `reading.value === "defendant" \|\| reading.value === "respondent" ? "responding" : "bringing"` | Own map from the story reader's word to a side, for the cross-check. | REAL |
| 10 | app/builder/_components/stageFromAnswers.ts:80-81 `STARTING_SIDES` / `RESPONDING_SIDES`, :88, :91, :102, :106, :176, :182 `answers.side === "plaintiff"` / `"defendant"` | Reads the stored `personAnswers.side` copy by role words. (Lines 191-192, the `sideInAnswer` regexes, are counted by the guard: count 2.) | COPY |
| 11 | src/lib/case-system/intakeReview.ts:188 `source.yourRole === "respondent"`; :756 `source.yourRole === "plaintiff" \|\| "defendant"` | Reads the `yourRole` copy by words. | COPY |
| 12 | src/lib/case-system/intake/orchestrateIntakeTurn.ts:438, :468, :471 `facts.role === "defendant"`; caseStageDerivation.ts:90 `role === "defendant"`; app/builder/_components/guidedFields.ts:165, :175, :274 (`has(values,"yourRole","respondent")`, `"defendant","responding-party"`) | The chat's `facts.role` copy and the form box copy compared by words. | COPY |
| 13 | app/_components/StrategyPanel.tsx:27 `retrievalSideOf(sideWordOf(side)) ?? "plaintiff"` | Uses the owner functions, then adds its own default: no side = plaintiff. | COPY (own default) |
| 14 | app/builder/_components/StageAnswerPanel.tsx:1134-1136 `(responding ? /\bresponding\b\|\bthe other party\b\|\brespondent\b/i : /\bbringing\b\|\bmoving party\b\|\bapplicant\b.../i).test(what)` | Regex inside a ternary, so the literal is not directly before `.test(`: the guard counts 0 here. Filters content text by side words. | OTHER (content text; but an own side word list) |
| 15 | app/builder/_components/CivilIntake.tsx:1084 `fromStart.role === "defendant" ? "Defendant" : "Plaintiff"`; FamilyIntake.tsx:1013 `fromStart.role === "respondent" ? "...respondent" : "...applicant"`; :995 `fromStart.role ? fromStart.role === "respondent" : respondingInFamilyStory(facts)` | Own words for a side shown to the person (not `sideWordsOf`), and an own story fallback. | REAL (words, and a reader) |
| 16 | app/builder/page.tsx:1383 `sideOf(situation) ? ... : respondingInFamilyStory(familyStory)`; :2077, :2099 `role !== "respondent"` where `role` is `familyScope.role` or `savedExtra.yourRole` | Own Family story reader and a `yourRole` copy beside the owner's `respondingSide`. | REAL |
| 17 | app/builder/_components/FamilyStatusTriage.tsx:178-179 `answeredSide ? answeredSide === "bringing" : !respondingInFamilyStory(story)` | Start answer then own story reader. | REAL |
| 18 | app/api/cases/form-applicability/route.ts:151-152 and app/forms/FormsWorkspace.tsx:1524-1525 `confirmed === "starting-case" \|\| confirmed === "responding"` | Own stage-based rule for starting vs responding, confirmed stage first. Not through the owner (and in a different order from it). | REAL (disagreement 5) |
| 19 | app/api/case/resolve-stage/route.ts:86 `value === "plaintiff" \|\| value === "defendant" ? value : null`; src/lib/case-system/stage-map/resolveCasePosition.ts:201 `knownRole === "plaintiff" ? "starting" : ... "responding"`, :348-351 | Own map from role word to a side token. | REAL (row 64: no screen calls the route) |
| 20 | src/lib/case-system/understanding/understandCase.ts:345 `record.side === "starting" \|\| "responding"`, :484, :667; intelligence/fixedRegimes.ts:70 `side === "starting"`; understandInput.ts:53; understandRequest.ts:43 | A third token set ("starting"/"responding"/"unclear") for the AI reading's side. The lien step is still chosen from the AI's side (:415). | REAL (token set) |
| 21 | app/api/generate-form/route.ts:577-611 (`plaintiffName`, `defendantName`), :805-864 `name.includes("plaintiff"/"claimant"/"applicant"/"defendant"/"respondent")` | Always the person as plaintiff and the other party as defendant; no side read. The `includes` lines match PDF field names. | REAL (ignores side) / OTHER (field names) |
| 22 | src/lib/case-system/deadlines/serviceEffectiveDate.ts:398 `ME_SERVED`, used :414 `ME_SERVED.test(text) ? { company: false } : {}` | Named const regex ("sued me", "i was served", "against me") read as "the person is the one served"; decides if the person is an individual. Side-adjacent, never offered as a side. | OTHER (borderline) |
| 23 | src/lib/case-system/caseContextEngine.ts:313-325 `normalizePartyRole` (`claimant`->`plaintiff`, `appellant`->`applicant`), :365-377 `mapPartyRoleToMaster`, :1442 `userRole`; types/case.ts:244 `userRole` | A separate party-role vocabulary with its own word table. Fed from an input field `partyRole`; I did not trace a caller in app/. | COPY (own vocabulary; reachability not checked) |
| 24 | caseContextEngine.ts:281-286 `normalized === "starting"`, 921/946 `normalizedStage === "responding"`; guidedAssistantOrchestrator.ts:340, conversationIntelligenceEngine.ts:283, courtSimplifiedBrain.ts:277, masterCaseBridge.ts:166 | Stage words ("responding", "starting-case") in enum parsers. | OTHER (a stage, not the person's side) |
| 25 | stage-map/suggestedStep.ts:39 `servedWithClaimBack`, :43 `!responding && servedWithClaimBack`; situation.ts:219 `/^(defendant\|respondent):served-.../.test(id)`; StageAnswerPanel.tsx:369, nextStepPractical.ts:1850, :3000 `/^defendant:/.test(stepId)`; stageMap ids; motionToChange.ts:273, 401 (`kind === "responding"`); content-library/nextStepPractical.ts:2866-2867 `feeSideOf`; :3081 company-sued phrase | Step ids, fee quotes, story phrases for a step, route kinds. The first four are in or near DECLARED; the rest are not about the person's side. | OTHER |

Also not covered, but reading a model's word rather than the person's: understandCase.ts:578 `askedSide` (declared),
extractIntakeFacts.ts:40 and caseReaderModel.ts:19, :28 (the prompts ask the model for a side), caseReader.ts:127, :330
(`side.value === "bringing" || "responding"`).

Stated plainly: items 1, 2, 3, 4, 5, 6, 7, 9, 15, 16, 17, 18, 19, 20 (14 rows) are real own readings the guard cannot see.
Items 8, 10, 11, 12, 13, 23 are copies read by own words. Items 14, 21 (field names), 22, 24, 25 are something else.

Ways the guard could fail on its own examples: its self-test (line 153) plants a literal regex with "|" before `.test(`
and so only proves that exact shape is caught. A property check would be "no code outside side.ts maps a role word to a
side" (also by `===`, `includes`, `new RegExp`, tables), which this is not.

---

## B. The 15 disagreements

1. A plaintiff served with a defendant's claim recorded as the person being sued. **FIXED, with a residual.**
   New start choice: SituationQuestions.tsx:101 `counterclaimOffered(chosenCourt) ? choice("I started the case and the other side has made a claim against me", "where", "countered", ...)`;
   situation.ts:195-198 `COUNTERCLAIMED`, `COUNTERCLAIM_STEP` (small-claims plaintiff step, civil plaintiff counterclaim step);
   :235-238 sets `where "going"`, `started "me"`. Residual: the "I was served" list still offers Form 10A
   (firstPageForms.ts:12 `{ court: "small-claims", number: "10A" }`), and `sideOf` still returns "responding" for any
   `where === "served"` (situation.ts:97). A plaintiff who picks that route is still recorded as responding. The fix gives a
   correct path; it does not remove the wrong one.
2. Slot holds "plaintiff"/"applicant". **FIXED.** caseFile.ts:240-244 `if (fact === "side" ...) { const side = sideWordOf(value); if (!side) return; value = side; }`
   and :362-368 `sideOfParts` then `give(file,"side",sideAnswer.value, ...)`. Readers now see only "bringing"/"responding"
   (caseFile.ts:1077-1090). The staging figure (4 of 282) is not re-measured by this change; saved rows are normalised on read, not rewritten.
3. Exhibit book against forms and drafts. **FIXED** for the source: exhibit-book/route.ts:153 `record.side?.value`, and
   caseRecord.ts:94-98 `sideOfFile` = `respondsToTheCase(file) ? ... bringsTheCase(file)`; forms read `bringsTheCase`
   (formContext.ts:40). The remaining difference is the unknown-side default (see 15).
4. Builder against case pages. **FIXED.** builder/page.tsx:1331 `respondsToTheCase(caseFileOf(reviewView?.checkpoint ?? null, withConfirmedStage(existingMasterResult, confirmedStage)))`
   and layout.tsx:181 `respondsToTheCase(caseFileOfMaster(master, caseRecord.court_path))`; both reach the same
   `sideOfParts` call (caseFile.ts:362), including the chat role (:365 `guided.facts.role ?? intakeFacts.role`). SC results use the file (scResults.ts:110, :136).
5. Forms page puts the confirmed stage first. **OPEN.** form-applicability/route.ts:151-152 and FormsWorkspace.tsx:1524-1525
   `if (confirmed === "starting-case" || confirmed === "responding") return confirmed;` before the situation (:154-155, :1527). The owner puts the start answer first (side.ts:66).
6. Generated PDF ignores side. **OPEN.** generate-form/route.ts:577-592 `plaintiffName` is the person's own name,
   :604-611 `defendantName` is the other party; a grep for `side|bringsTheCase|respondsToTheCase|partiesByRole|personSues` in the file returns only a comment (line 739).
7. Lien step chosen from the AI's side before the person's side. **OPEN.** understandCase.ts:415 `lienStepFor(story, understanding.side)` inside `withFixedRegime`; :641 `withSituation(withFixedRegime(parsed.understanding, story), input.situation)` applies the person's side after it (order unchanged); fixedRegimes.ts:70 `if (side === "starting")`.
8. Home card can state the AI's side. **OPEN.** understandCase.ts:602 `facts: situation.filed !== undefined ? understanding.facts.flatMap(withoutFilingStatus) : understanding.facts` removes filing rows only; :599 removes asked questions about side, not fact rows; CaseUnderstandingCard.tsx:124-126 still prints `understanding.facts` (for Civil and Family).
9. Two "answers papers" rules. **OPEN.** StageAnswerPanel.tsx:366-369 `(responding && /:both:/.test(stageId)) || /(?:^|:)defendant:|:respondent:|served-with|responding-to/.test(stageId)` vs nextStepPractical.ts:1849-1850 `responding || /:respondent:|served-with|responding-to/.test(stepId)`; the patch is still at :3000 `|| /^defendant:/.test(stepId)`.
10. Overview "Your role" reads a `yourRole` copy. **FIXED (mostly).** IntelligenceOverviewPanel.tsx:203-205 `respondingFromRecord(caseFile, role)`, `sideHeld = responding ? "responding" : caseFile && bringsTheCase(caseFile) ? "bringing" : sideWordOf(role)`; caseFile.ts:1083-1086 uses the copy only when the file holds none. The "Your role" line (:389) takes `sideHeld`. Residual: `role` (:145) is still read from the `yourRole` copy as a fallback, and `onSideChange` still does not empty `yourRole` (sideChange.ts:33 `SIDE_FACTS` has no side) - harmless only while the file's side comes from the start answer first.
11. AI told two sides in one chat request. **OPEN (narrowed).** Tokens now come from one map (`retrievalSideOf`) in the three routes and the chat. But the chat still uses its own order: CourtAssistantChat.tsx:859, :980 `retrievalSideOf(sideFromStart ?? sideWordOf(clean(record.yourRole) || clean(record.role)))`, while the case facts use `record.side` (caseRecord.ts:217) with the owner's five-step order. They can differ when there is no start answer. StrategyPanel.tsx:27 still defaults to "plaintiff". Routes prefer the saved case (law/route.ts:152 `saved?.side ?? ...`; strategy/route.ts:95).
12. Two Family story readers. **OPEN.** familyStoryReading.ts:58-59 `respondingInFamilyStory` and storyAnswers.ts:162-164 `familyRoleFromStory` both still exist and are both used (page.tsx:1383, FamilyIntake.tsx:995, FamilyStatusTriage.tsx:179; storyReader.ts:199).
13. Five Small Claims story readers. **OPEN.** `SIDE_CUES` (intakeReview.ts:772), `civilRoleFromStory` for SC (storyReader.ts:199), `sideInAnswer` (stageFromAnswers.ts:190-192), SC engine `userIsResponding` (smallClaimsIntelligenceEngine.ts:254), narrativePrefill.ts:161-162, plus the three AI readings, all still present. The guard lists some of them as declared; it does not reduce them.
14. Civil gets the Family word. **FIXED.** narrativePrefill.ts:171 `args.courtPath === "small-claims" ? "Defendant / responding party" : sideWordsOf(args.courtPath).responds.toLowerCase()` and :178 for the starting side; sideWords.ts:13-14 gives "Defendant" for Civil. (Civil's form box can still hold "respondent" from an older save; owner normalises it to "responding".)
15. Default when side is unknown. **OPEN.** PartiesStep.tsx:139 `bringsTheCase(file) || !file.side.value`; formContext.ts:40 `partiesByRole(file.parties.list, bringsTheCase(file) || !file.side.value)`; FormsWorkspace.tsx:1419 same; StrategyPanel.tsx:27 `?? "plaintiff"`; exhibit-book/route.ts:168-169 places neither (`: null`); overview defence question gates on `!responding` (IntelligenceOverviewPanel.tsx:236). Still four defaults to plaintiff and one to neither.

---

## C. Count of the 133 places

Method. I took the 133 rows of the places list and opened the code each row names (the places list line numbers have
moved; I located each by symbol). For each row I asked: today, does this place read, hold or show side only through
side.ts (`sideWordOf`, `sideOfParts`, `retrievalSideOf`) and caseFile.ts (`bringsTheCase`, `respondsToTheCase`,
`respondingFromRecord`)? Four buckets:

- V = through the owner, or is only an input the owner reads, or takes the owner's boolean as a parameter.
- P = partial: uses `sideWordOf` on a stored copy, or reads the start answer directly with `sideOf(situation)`, or adds its own default on top of the owner.
- X = a stage-map step id, a fee's quote text or a step list's group: not a reading of the person's side.
- O = its own reading, stored copy or own words.

Counts (rows, by section):

| Section | Rows | V | P | X | O |
|---|---|---|---|---|---|
| Stored | 20 | 11 | 0 | 0 | 9 |
| Worked out | 72 | 29 | 19 | 6 | 18 |
| Shown | 30 | 15 | 7 | 1 | 7 |
| Given to the AI | 11 | 2 | 5 | 0 | 4 |
| Total | 133 | 57 | 31 | 7 | 38 |

- Through the owner: 57 (43%).
- Not exclusively through the owner (P + O): 69 (52%). Add the 7 step-id/fee rows if they count: 76 (57%).
- Strictly their own way (O): 38 (29%).

Rows by bucket:
- O (38): 6, 7, 8, 9, 10, 11, 12, 15, 16, 38, 39, 40, 42, 43, 44, 47, 62, 64, 65, 66, 67, 69, 71, 77, 78, 82, 86, 96, 98, 99, 100, 114, 115, 117, 128, 129, 131, 132.
- P (31): 22, 23, 25, 26, 27, 37, 41, 48, 50, 63, 70, 72, 79, 83, 84, 88, 89, 90, 92, 94, 101, 104, 109, 110, 111, 116, 124, 125, 126, 127, 133.
- X (7): 24, 51, 52, 53, 54, 55, 102.
- V (57): the rest.

Uncertainty. This is a judgement count from reading, not a measured one. Rows 79 (groundedCognition takes a
"plaintiff"/"defendant" parameter; I did not trace its caller) and 87 (takes `responding` from the caller) are the least
certain. A different reader could move perhaps +/- 6 rows between V, P and O. The split between P and O is the soft part;
the 57 V rows are the firm ones (each is a call to `respondsToTheCase`, `bringsTheCase`, `respondingFromRecord` or `sideWordOf`,
or a function that was deleted: `sideFromParts` and the builder's `userIsResponding` are gone - grep finds only comments and the SC engine's private function).

What the fix did well: it removed the two merged readers, normalised the slot (disagreement 2), made builder and case
pages agree (4), put the exhibit book on the same source (3), and gave the plaintiff-with-counterclaim a path (1).
What it did not do: the story readers (rows 38-40, 43, 65-67, 71), the stored copies (7-12), and the unknown-side defaults.

---

## D. Does anything show the person's side without taking it from the one owner?

Yes. Places that show side to the person and do not take it from side.ts / caseFile.ts:

1. The situation line ("You're being sued in Small Claims Court", "You're suing..."): situation.ts:283-284 `situationLine` reads `sideOf(situation)` (the start answer only). Shown at SituationQuestions.tsx:219, layout.tsx:248, :301-302, FormsWorkspace.tsx:889-890. If the start answer is empty the file's side (from a form or the chat) is not used; layout.tsx:303 then falls back to the owner-based line, so it is the start answer or the owner, never both.
2. Civil and Family form side boxes: CivilIntake.tsx:1084 (`fromStart.role === "defendant" ? "Defendant" : "Plaintiff"`) and FamilyIntake.tsx:1013 (own sentence). They show what `situationAnswers` (situation.ts:354-357) derived, with their own words, not `sideWordsOf`/the case file.
3. The review's side line and labels: intakeReview.ts:49 `SMALL_CLAIMS_ROLE_WORDS`, :132, :147-153.
4. The story cross-check: IntakeRecovery.tsx:845-853 (own word-to-side map at :847 and own words "bringing the case"/"responding to a case" at :850).
5. The home card's fact rows (the model may write "Your side: ..."): CaseUnderstandingCard.tsx:124-126, fed from `understanding.facts` (understandCase.ts:602, not filtered for side).
6. The Family served-date box and the child-support gate: FamilyIntake.tsx:995 (`fromStart.role === "respondent"` or the story reader) and builder/page.tsx:2099 (`role !== "respondent"` from a `yourRole` copy, alongside the owner's `respondingSide`).
7. The Forms tab card and next-step card gates: cases/[id]/forms/page.tsx:42 and cases/[id]/page.tsx:289, builder/page.tsx:2002, :2264 pass `sideKnown`/`sideFromRecord = sideOf(situation) !== null` (the start answer, not the case file). They decide whether the other side's fees and forms are hidden; the visible side-specific text is from the owner's `responding`, but "is it known" is not.
8. Parties step, drafts, filled forms: PartiesStep.tsx:139, formContext.ts:40, FormsWorkspace.tsx:1419 use `bringsTheCase` (owner) but default to plaintiff when the side is unknown, so the person sees "Plaintiff 1 (you)" with no side held.
9. The generated PDF: generate-form/route.ts:577-611, always the plaintiff box.
10. The chat's and strategy's side sent to the AI (not shown, but stated as the person's): CourtAssistantChat.tsx:980, StrategyPanel.tsx:27.
11. The forms page's starting-or-responding list (which forms to show): FormsWorkspace.tsx:1522-1533 and form-applicability/route.ts:146-161 (confirmed stage first).

Screens that do take it from the owner: case header side line (layout.tsx:181, :277), CaseFilePanel "Your side" (CaseFilePanel.tsx:61, :75, from `file.side.value`), overview "Your role" (IntelligenceOverviewPanel.tsx:203-205, owner first), exhibit book cover (exhibit-book/route.ts:153-169), SC results blocks and Page 2 form (scResults.ts:110, :136), the Forms page reason text (applicabilitySuggestions.ts:120-126, `record.side`).

---

## Notes the caller may want to check
- I did not run `npm run test:side-one-owner`. The guard's declared counts could not be re-verified by running it. From reading, `courtSimplifiedBrain.ts:2547`, `:2598` (two `/user role:\s*(defendant|responding)/i.test`) match the declared 2; `understandCase.ts:578` matches the declared 1.
- The guard's header (verifySideOneOwner.ts:15-17) says no file reads a side from words of its own. That statement is not true of the code: see A items 1-7.
- `storyAnswers.ts` is declared "not a side" in the guard's DECLARED table (verifySideOneOwner.ts:134). The side reader in that file is `SUED_ME`/`I_START` at :86 and :109, which is why the entry is misleading.
