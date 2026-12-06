# Places list: the step (branch fix/step-one-owner)

Written 4 Dec 2026, before any fix, on `main` at `919e1286` (#649 merged). Read-only research: no code changed, nothing run
but searches. Builds on `docs/status/places/fix-stage-line-dates.md` (the step's WORDS, 24 places) and extends it to how the
step is stored, chosen and used. Line numbers are exact on that commit.

## The fact

The step the case is at: one stage-map step id (for example `defendant:served-defence-period-running`), from
`src/lib/case-system/stage-map/stageMap.ts` (Small Claims), `civilStages.ts` and `familyStages.ts`. With it, the broad stage
(starting a case / responding / already started / conference / motion / trial / enforcement / urgent / not sure), which the
site keeps as `confirmedStage`.

The step can come from five sources, in plain words:

1. the person picked it on the step card ("Where is your case?", "Use the suggestion", "Open this step");
2. the person picked it in the start answers ("What has happened in the case so far?");
3. a notice step the site suggests from the kind of claim and the story;
4. the AI case reader's reading of the story (events matched to steps by a fixed table), or fixed phrases in the story;
5. the broad stage, turned into a default step for that stage.

Only 1 and 2 are the person's. 3 to 5 are suggestions (CLAUDE.md s. 4). Not in this list: the dates themselves, except where
the step's words depend on them (that is `fix-stage-line-dates.md`).

## Every place

**103 places: 19 stored (1-19), 35 worked out (20-54), 44 shown (55-98), 5 given to the AI (99-103, holding 13 separate
AI inputs).** Court and side are marked where a place is not the same for all three courts and both sides ("all" means
Small Claims, Civil and Family, both sides).

### Stored

1. `src/lib/case-system/casePosition.ts:71` `stepId` on `master_result.position`: the step the person chose (or, see 13, a
   suggested step saved when they gave a date). All.
2. `src/lib/case-system/casePosition.ts:54` `confirmedStage` (with `confirmedStageAt` :55 and `confirmedStageFrom` :63,
   "answers" when it was worked out from the start answers, not clicked). All.
3. `src/lib/case-system/casePosition.ts:281-291` `applyPositionPatch`: the one check before a step is saved (must be a real
   step of this court, `isStepForCourt` :152). All.
4. `app/api/cases/position/route.ts:83`: the one route that writes `position` (step, stage, dates). All.
5. `src/lib/case-system/situation/situation.ts:54` `situation.stage`: the step picked in the start answers, or "not-sure", or
   "just-served"; kept in `master_result.intakeCheckpoint.sections.situation.record` (`situationOfCase` :468). Case already
   going, or served. All.
6. `app/_components/IntakeRecovery.tsx:1008`: the intake store's copy of the start answers (with `situation.stage`), saved to
   the checkpoint and this tab. All.
7. `app/builder/page.tsx:2282-2285`: a step chosen on the builder's card is written back into `situation.stage`, only when the
   case is "already going" (never for "served", never from the case page). All.
8. `master_result.casePicture`, written by `app/api/case/read/route.ts:66`: the AI case reader's events, from which a step is
   read later (`stepFromPicture`). All.
9. `cases.current_stage` (DB column, `supabase/migrations/20260823020500_add_case_evidence_storage_bucket.sql:151`): a broad
   stage, written by `app/builder/page.tsx:1050` from the AI analysis's stage (`getStageForPersistence` :161), by
   `app/api/cases/route.ts:173` and by `src/lib/case-system/intakeCheckpoint.ts:191` ("not-sure"). A second store of the
   broad stage, not the person's.
10. `master_result.persistedRecord.stage`, written by `app/builder/page.tsx:868` (`stage` from :791, the AI analysis) and
    `app/api/cases/route.ts:113`. A third store of the broad stage.
11. The Civil and Family intake forms' own `caseStage` field: `app/builder/_components/CivilIntake.tsx:550` (saved :812) and
    `app/builder/_components/FamilyIntake.tsx:295` / `:317`; read back as `intakeData.caseStage`. Civil, Family.
12. `master_result.stage` / `proceduralStage` / `currentStage` (older keys), still read by `app/forms/FormsWorkspace.tsx:1529`
    and `app/api/cases/form-applicability/route.ts:159`. No writer found in `app/` or `src/`.
13. `app/builder/_components/StageAnswerPanel.tsx:1818-1826`: giving a date on the card saves the step shown, even a suggested
    one, as `position.stepId` ("counting a deadline at the suggested step is the user acting on it"). All.
14. `app/builder/_components/StageAnswerPanel.tsx:1709`: choosing a step saves it (`savePosition`). All.
15. `app/builder/_components/positionSave.ts:415` `savedParts`: this page's memory of what was last saved (stage, dates). All.
16. `src/lib/case-system/storage/pendingPositionSaves.ts:50` (key `courtSimplifiedPendingPositionSave:`,
    `src/lib/case-system/storage/intakeStorageKeys.ts:449`): a step or stage save still on its way, in this tab's session
    storage. All.
17. Builder page memory: `app/builder/page.tsx:277` `confirmedStage`, `:281` `lastConfirmedRef`, `:422` `positionThisVisit`
    (the step chosen this visit), `:1290` `scV2ShownStep`. All.
18. Card memory: `app/builder/_components/StageAnswerPanel.tsx:1561` `stageId` (the step the card shows), `:1568`
    `chosenHere`. All.
19. `app/builder/page.tsx:1030`: when the facts change, the saved `confirmedStage` and `stepId` are wiped from the case (dates
    kept). All.

### Worked out

The stage map (the list of steps itself):

20. `src/lib/case-system/stage-map/stageMap.ts:2696` `findStage`, `:2705` `stagesForPathway`, `:2700` `pathwayOf`: the one
    list of steps and their titles and questions. All.
21. `src/lib/case-system/stage-map/stageSequence.ts:528` `STARTING_POINTS`, `:546` `movesFrom`: the order of steps (read by
    `settledBySmallClaimsStep`, 33). All.

Which step the case is at (these compete; see Disagreements):

22. `src/lib/case-system/caseStep.ts:84` `caseStepFor`: chosen step, else start step, else suggested. The case layout's step
    (`app/cases/[id]/layout.tsx:194`), read by the case page, timeline, case file, Forms and Drafts tabs. All.
23. `src/lib/case-system/caseStep.ts:106` `chosenStepFor`: the step page's step, else the start step. Read by `caseStageWords`.
    All.
24. `src/lib/case-system/caseStep.ts:116` `startStep`: the start answers' step, dropped if a later confirmed stage disagrees.
    All.
25. `src/lib/case-system/caseStep.ts:61` `suggestedStepForCase`: notice step first, else the case reader's step, else the
    broad stage's default step. All (notice step not Family).
26. `src/lib/case-system/caseStep.ts:130` `caseStageOf`: the broad stage every case page stands on. All.
27. `src/lib/case-system/caseRecord.ts:272` `startStepOf` (read at `:165` as `startStepId`): the same rule as `startStep`, in
    a second place. All.
28. `app/builder/_components/StageAnswerPanel.tsx:1526-1535` the card's own suggestion (notice first, else `suggestedStepId`,
    else the case reader's step, else the broad stage's default), and `:1559-1560` its starting step (saved step wins). The
    same order as 25, written again. All.
29. `app/builder/_components/StageAnswerPanel.tsx:1693` `chooseStep`: the person's pick from the list, "Use the suggestion"
    (:1935) or "Open this step" (:667). All.
30. `app/builder/_components/StageAnswerPanel.tsx:472` `stageAfterTimeRanOut`: the step the map says comes after the time ran
    out (`whenTimeRunsOut`, `stageMap.ts:244`), offered by "Open this step". All (only steps that carry it).
31. `src/lib/case-system/situation/situation.ts:188` `stepFromSituation`: the start answers' step, if it fits the court and
    side. All.
32. `src/lib/case-system/situation/situation.ts:199` `broadStageOfStep`: a step's broad stage, by reading its id. All.
33. `src/lib/case-system/situation/situation.ts:415` `settledBySmallClaimsStep`: what a Small Claims step already settles
    (served, defence filed). Small Claims.
34. `src/lib/case-system/situation/situation.ts:448` `stageFromSituation`: served is "responding", nothing filed is "starting".
    All.
35. `src/lib/case-system/situation/situation.ts:331-352` `situationAnswers`: `caseStage` (:342) and `stepTitle` (:352) for the
    intake forms and review. All.
36. `src/lib/case-system/situation/situation.ts:166` `stageChoices`: the steps offered at the start for a court and side. All.
37. `app/builder/_components/stageFromAnswers.ts:121` `stageRecordedFromAnswers` and `:225` `stageOfCaseGoing`: the broad
    stage from the start answers (same rule as `caseStageOf`, 26, in a second place). All.
38. `app/builder/_components/stageFromAnswers.ts:220` `suggestionForSide`: "already started" or "not sure" becomes
    "responding" for the person sued. All.
39. `src/lib/case-system/stage-map/suggestedStep.ts:94` `suggestedStageFor`: the default step for a broad stage, by court and
    side. All.
40. `src/lib/case-system/stage-map/suggestedStep.ts:27` `stepNamedInStory` and `:87` `stepAndQuoteNamedInStory`: fixed phrases
    in the story ("noted in default", "case conference"). All.
41. `src/lib/case-system/intake/caseReader.ts:196` `STEP_BY_EVENT`, `:247` `stepFromPicture`, `:252` `stepAndQuoteFromPicture`:
    the AI case reader's events turned into a step by a fixed table. All.
42. `src/lib/case-system/claim-types/noticeStep.ts:41` `suggestedNoticeStep`: the notice step for a kind of claim (Small
    Claims) or story (Civil). Not Family. Called by `caseStep.ts:50` and `app/builder/page.tsx:2299`.
43. `src/lib/case-system/caseFile/caseFile.ts:322` and `:342-349`: the case file's "stage" slot: `position.stepId` first, then
    the start answers. It never reads `confirmedStage`. All.
44. `src/lib/case-system/caseFile/caseFile.ts:392`: an intake form's `caseStage` is ignored once the start answered. All.
45. `src/lib/case-system/caseFile/stageHeld.ts:20` `stageHeldElsewhere`: the stage the case file holds, so it is not asked
    again. All.
46. `src/lib/case-system/caseFile/situationHeld.ts:67-71`: a stage the case file holds fills the start's stage question. All.
47. `app/builder/page.tsx:1291` `scV2Stage` and `:1343-1344` `scV2Read` / `scV2FromStory`: the Small Claims results page's
    stage and its story-read step. Small Claims.
48. `app/builder/page.tsx:1236-1268`: the builder's confirmed stage after a run (stored stage, this visit's click, else from
    the answers). All.
49. `app/builder/page.tsx:311` `detectedStage` and `:161` `getStageForPersistence`: the AI analysis's broad stage, offered for
    confirmation. All.
50. `app/builder/page.tsx:1395-1401` `respondingStep`: another step order (this visit, saved, case reader, story phrases; no
    start step), for the draft offers. All.
51. `app/cases/[id]/page.tsx:125-135`: the case page's own `suggestedStage`, `confirmed` and `situationStep`. All.
52. `src/lib/case-system/events/caseStageFromEvents.ts:123` `deriveCaseStageWithEvents` with
    `src/lib/case-system/intake/caseStageDerivation.ts:76` `deriveCaseStage`: a broad stage from recorded events, returned by
    `app/api/cases/events/route.ts:362`. Small Claims events.

The AI's own step pickers:

53. `src/lib/case-system/stage-map/resolveCasePosition.ts:181` with `resolveStage.ts:180` `STAGE_RESOLVER_SYSTEM` and `:222`
    `resolveFromModelOutput`: an AI picks one step id; route `app/api/case/resolve-stage/route.ts:319`. No page calls it
    (caseFileGuardAllowed.json: "no page caller found"). Small Claims, plus lien steps through
    `src/lib/case-system/intelligence/fixedRegimes.ts:69` `lienStepFor`.
54. `src/lib/case-system/understanding/understandCase.ts:91` `step` (and `:410-418` the lien step): the home page reading's
    step. Blanked: the only route calls it with `intakeOnly` (`app/api/case/understand/route.ts:54`, then
    `understandCase.ts:646` sets `step: null`).

### Shown

The step card ("What happens next at your exact step"), on the builder results and the case page:

55. `app/builder/_components/StageAnswerPanel.tsx:1899` heading "What happens next at your exact step". All.
56. `app/builder/_components/StageAnswerPanel.tsx:1925` "Suggested step:" or "Your step:", with `:1928-1929` the step's
    question (or the notice title). All.
57. `app/builder/_components/StageAnswerPanel.tsx:1932-1940` "Use the suggestion" / No / I'm not sure. All.
58. `app/builder/_components/StageAnswerPanel.tsx:1948` "Not right? Choose another step". All.
59. `app/builder/_components/StageAnswerPanel.tsx:1957-1983` "Where is your case?" list of steps. All.
60. `app/builder/_components/StageAnswerPanel.tsx:1906` "Where is your case: Not known yet" with "Add it". All.
61. `app/builder/_components/StageAnswerPanel.tsx:1910-1915` the line saying the step is suggested, or a notice step. All
    (notice: not Family).
62. `app/builder/_components/StageAnswerPanel.tsx:1954` "From your story:" quote under a story-read step. Small Claims.
63. `app/builder/_components/StageAnswerPanel.tsx:672` "Where you are:" (time-ran-out line or the step's title from
    `app/api/case/stage-answer/route.ts:179`). All.
64. `app/builder/_components/StageAnswerPanel.tsx:666-669` "Where you are:" once time ran out, with "Open this step" or "not
    covered yet". All.
65. `app/builder/page.tsx:1999-2026` the Small Claims results page's card (`fromOwnAnswers`, initial step :2007). Small Claims.
66. `app/builder/page.tsx:2262-2305` the Civil and Family results page's card (initial step :2269). Civil, Family.
67. `app/cases/[id]/page.tsx:284-325` the case page's card (initial step :291). All.

The broad stage, confirmed:

68. `app/builder/_components/StageConfirmation.tsx:133-134` "Stage recorded:" with the step's question or the broad stage, and
    "(your answer at the start)". All.
69. `app/builder/_components/StageConfirmation.tsx:112-117` "Stage recorded:" for a stage held elsewhere. All.
70. `app/builder/page.tsx:2232-2255` results page's stage confirmation (`stepWords` :2238). All.
71. `app/cases/[id]/page.tsx:230-239` case page's "Where your case is" (`stepWords` :236). All.
72. `app/cases/[id]/page.tsx:251` "You confirmed this on ...". All.
73. `app/cases/[id]/page.tsx:259-262` "What your records say:" (events stage, 52). Small Claims.

Where the case is, in words, elsewhere:

74. `app/cases/_components/CaseFilePanel.tsx:80` (label `:33`) "Where the case is" from the case file slot (43), with
    `caseStageLine`, given by `app/cases/[id]/page.tsx:222` and `app/cases/[id]/layout.tsx:271`. All.
75. `app/cases/[id]/case-file/page.tsx:185` printable "Where the case is" through `caseStageWords`. All.
76. `app/cases/[id]/case-file/page.tsx:187` printable "Exact step:" (the layout step, chosen or suggested). All.
77. `app/dashboard/page.tsx:89-98` "Court stage:" through `caseStageWords`, else the broad stage, else "not confirmed yet".
    All.
78. `app/cases/[id]/page.tsx:409` case page overview "Current stage" (`caseStageWords`). All.
79. `app/builder/page.tsx:2321` results page overview "Current stage": `findStage(position.stepId ?? start step).title`, raw
    title, no dates. Civil, Family (and old flows). **Not on the 4 Dec list.**
80. `app/builder/_components/IntelligenceOverviewPanel.tsx:385` "Current stage" row (`stageWords ?? displayStage`), and
    `:438` "Where your case is now: Claim already filed and served". All.
81. `app/cases/[id]/timeline/page.tsx:105` and `app/cases/_components/CaseTimeline.tsx:298-308` "Your step" (the layout step,
    chosen or suggested), else "What your records show". All.
82. `src/lib/case-system/situation/situation.ts:270` top line "now: <step's question>", shown at
    `app/_components/SituationQuestions.tsx:216` (`IntakeRecovery.tsx:782`, `:807`, `:831`), `app/cases/[id]/layout.tsx:250`
    and `:302`, `app/forms/FormsWorkspace.tsx:889-890`. Case going or served. All.
83. `app/_components/SituationQuestions.tsx:233-255` the start's "What has happened in the case so far?" step list. All.
84. `app/builder/_components/CivilIntake.tsx:1034-1036` and `app/builder/_components/FamilyIntake.tsx:1033-1035` "Case stage"
    box (`stageWords`, `situation.ts:321`). Civil, Family.
85. `src/lib/case-system/intakeReview.ts:149` review list "Case stage" (`stageWords`). All.
86. `src/lib/case-system/forms/applicabilitySuggestions.ts:205` and `:216-218` Forms page reasons "Your step is ..." / "The
    step shown for your case is ...". Civil, Family, Small Claims (one row).
87. `app/_components/ChangeAnswer.tsx:40` "Where the case is" label in Change. All.
88. `app/_components/CaseUnderstandingCard.tsx:134-137` "Where it stands:" (the AI's own words). Never reached today:
    blanked by `intakeOnly` (54).

The step used without being named (it decides what else shows):

89. `app/cases/[id]/page.tsx:220` deadlines on the case page, counted for the layout step. All.
90. `app/cases/[id]/case-file/page.tsx:101` and `:113-133` printable deadlines for the layout step. All.
91. `app/api/workspace/organisation/route.ts:365` printable/workspace deadlines (`caseStepFor`). All.
92. `app/cases/[id]/forms/page.tsx:37-71` Forms tab: the step's forms, only once `position.confirmedStage` is set. All.
93. `app/cases/[id]/drafts/page.tsx:237` Drafts tab: whether a responding draft is still due, for the layout step. All.
94. `app/builder/page.tsx:2191-2195` and `app/cases/[id]/timeline/page.tsx:91-95` `confirmedStep` given to
    `EventCandidateSurface` (not drawn). Small Claims.
95. `app/builder/page.tsx:2029` `shownStepId` to `ResultsBlocks` (advice and own claim). Small Claims.
96. `app/api/cases/form-applicability/route.ts:146` `procedureStage` and `app/forms/FormsWorkspace.tsx:1522`
    `applicableStage`: which forms apply, by broad stage. All.
97. `app/builder/page.tsx:2346` and `:2354` `ProcedureAuthorityDisplay` stage (AI analysis stage). Family (temporary motion).
98. `src/lib/case-system/caseFile/factPlaces.ts:134`, `:296`, `:304`, `:362`: the when-and-where table, saying the stage is
    asked at the start, in the stage confirmation and on the step card, and confirmed on the Forms page. All.

### Given to the AI

99. `src/lib/case-system/caseRecord.ts:250` "Where the case is: <confirmedStage> (confirmed by the person)" and `:252` "Their
    exact step: ... (chosen by the person)", built by `caseFactsText` :246.
100. `app/api/assistant/law/route.ts:127`: the chat gets 99, the step in `caseStageLine` words.
101. `app/api/case/strategy/route.ts:81`: the strategy step gets 99 the same way.
102. `app/api/guided-assistant/route.ts:136` `courtContext.stage` (raw `confirmedStage`, else `intakeData.caseStage`), read at
     `src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts:456`; and `app/builder/page.tsx:2464` the chat's
     `proceduralStage` (AI analysis stage, else intake `caseStage`, else `current_stage`).
103. The analysis prompts' "Stage:" line: `app/builder/_components/CivilIntake.tsx:245` (and payload `:453`),
     `app/builder/_components/FamilyIntake.tsx:564`; plus `courtSimplifiedBrain.ts:960` "Stage recorded:"; plus the resolver
     prompt (53, unreachable) and `understandCase.ts:661` "Where it stands:" (blanked, 54).

(99-103 hold 13 AI inputs in all: 99 has 2 lines; 100 and 101 have 1 each; 102 has 2; 103 has 7, of which 2 never reach
the AI today, the resolver prompt and "Where it stands:".)

## Disagreements found

16 found by reading the code. **None is PROVEN by a run**: each says when it happens, and a live run would have to show it.

1. **Dashboard reads no start answers, so it can still say "time to defend still running".** `app/dashboard/page.tsx:173` and
   `:183-186` load the case with `intakeCheckpoint.sections: {}`, so `caseStageWords` (`caseStep.ts:152`) sees no start step,
   no start stage and no served day (`casePosition.ts:184` adds the served day from the start answers; the step page never
   saves it, `situation.ts:436`). When: a served person whose step is saved (giving any date on the card saves it, place 13)
   and whose served day came only from the start answers. The case page says the days have passed; the dashboard says "Court
   stage: Served with a claim, time to defend still running" (`stageMap.ts:1702`). Story 17's shape. A case whose step or
   stage came only from the start answers also shows "Court stage: not confirmed yet" on the dashboard and the step on the
   case page. Small Claims and Civil defendants, Family respondents.
2. **The start step is kept on some pages and dropped on others after a later stage change.** `caseStep.ts:116-122` and
   `caseRecord.ts:272-276` drop a start step that disagrees with a later confirmed stage. These do not: case page card
   `app/cases/[id]/page.tsx:291`, case page "Stage recorded" `:236`, builder card `app/builder/page.tsx:2269`, builder "Stage
   recorded" `:2238`, builder overview `:2321`, case file slot `caseFile.ts:342-347`. When: "Case conference scheduled" picked
   at the start, then "A trial is coming up" chosen on Change. The card and "Stage recorded" say conference; the deadlines
   (`page.tsx:220`, layout step), timeline, printable and dashboard work from the trial step or "Trial preparation". All.
3. **The case page's "Where the case is" ignores the confirmed stage.** `caseFile.ts:322-349` (CaseFilePanel, place 74) never
   reads `confirmedStage`; `caseStageWords` (places 75, 77, 78) reads it. When: a served person who clicks "A trial is coming
   up" and picks no step: the panel says "Served and responding" (`CaseFilePanel.tsx:62`), the printable and dashboard "Trial
   preparation". All.
4. **A suggestion is called "Your step" on the timeline and "Exact step" in the printable.** `timeline/page.tsx:105` and
   `case-file/page.tsx:187` use the layout step (`caseStepFor`, includes suggestions); the card names the same step
   "Suggested step:" (`StageAnswerPanel.tsx:1925`); the printable's top line and dashboard (`chosenStepFor`) show only the
   broad stage. When: stage confirmed, no step chosen. All.
5. **The printable names the step twice once its time is counted.** `case-file/page.tsx:187` shows "Exact step:" when
   `caseStageWords` differs from the title; since #649 it differs whenever the dates line is used, so a chosen step is said as
   the dates line and again as "Exact step: I have been sued ...". All with a counted time.
6. **Small Claims results page drops the notice step the case page puts first.** `app/builder/page.tsx:1999-2026` passes no
   `noticeStepId` and no `storyText`; the case page passes `noticeStepForCase` (`page.tsx:324`) and the layout puts it first
   (`caseStep.ts:66-72`). When: a Small Claims person starting a case whose kind of claim has a notice, no step saved. Results
   page: the claim-drafting step as "Your step:"; case page: the notice step; printable deadlines: the notice step's. Small
   Claims, person suing.
7. **Small Claims results page calls an unsaved step "Your step"; the case page calls it "Suggested step".**
   `app/builder/page.tsx:2002` (`fromOwnAnswers`) and `:2007` (story-read step as `initialStepId`) against
   `app/cases/[id]/page.tsx:291` (no `fromOwnAnswers`, step only from `picture`). Printable and dashboard show the broad stage
   only. When: a case going, "not sure" at the start, and the case reader or story names a step. Small Claims.
8. **The top line keeps the start step after another step is chosen.** `situation.ts:269-270` names only `situation.stage`;
   only `app/builder/page.tsx:2282-2285` updates it, and only for a case "already going". The case page's card (`page.tsx:307`)
   never does. When: any step picked on the case page, or a served person's pick on the builder. Top line (`layout.tsx:302`,
   `FormsWorkspace.tsx:889`): "now: <old step>"; card: the new step. All.
9. **Builder overview "Current stage" is the raw title, case page overview is the dates line.** `app/builder/page.tsx:2321`
   against `app/cases/[id]/page.tsx:409`. When: a time-to-defend or time-to-answer step whose days have passed. Builder says
   "time to defend still running"; the case page says the days passed. Civil, Family results page.
10. **The draft offer uses a step order without the start step.** `app/builder/page.tsx:1395-1401` (saved, case reader, story
    phrases) against the card's `:2269` (saved, start step) and Drafts tab `drafts/page.tsx:237` (layout step). When: a served
    person who picked "a defence has been filed" at the start: the builder can offer a responding draft the Drafts tab does not.
    All, person sued.
11. **The AI is told a stage the person did not confirm.** `caseRecord.ts:250` sends raw `confirmedStage`, including one
    worked out from the answers (`confirmedStageFrom: "answers"`) or a "not-sure" every page treats as unsettled
    (`casePosition.ts:164`), labelled "confirmed by the person". All.
12. **The follow-up chat gets the AI analysis's stage, not the person's.** `app/builder/page.tsx:2464` (analysis stage first)
    and `app/api/guided-assistant/route.ts:136` (raw `confirmedStage`, else intake `caseStage`; never the start answers or the
    step). When: the person changed the stage after the analysis. All.
13. **Forms read a different stage.** `FormsWorkspace.tsx:1522-1531` and `form-applicability/route.ts:146-160` take
    `confirmedStage` only if starting or responding, else `stageFromSituation` (served is "responding"), ignoring a later step;
    and the Forms tab needs `position.confirmedStage` (`forms/page.tsx:47`) where the layout step needs only `caseStageOf`.
    When: a case whose stage came only from the start answers: the Overview shows the step, the Forms tab shows no step forms.
    All.
14. **The intake forms' "Case stage" and the analysis "Stage:" line come from the start answers only.**
    `CivilIntake.tsx:550`, `FamilyIntake.tsx:317`, `intakeReview.ts:149` ignore a step chosen later on the card, and show a
    title that may state a time (`situation.ts:352`). When: the step changed after the start. Civil, Family.
15. **The case page's suggested broad stage is not the results page's.** `app/cases/[id]/page.tsx:126-128` (events stage,
    else `cases.current_stage`) against `app/builder/page.tsx:311` (the analysis). When: events recorded after the analysis.
    Only before a stage is confirmed. Small Claims events.
16. **The Forms reasons treat a start step as not chosen.** `applicabilitySuggestions.ts:205` reads only `position.stepId`;
    `caseStep.ts:106` counts a start step as chosen. When: a step picked at the start: the Forms page says "The step shown for
    your case is" (offered, not firm). Civil, Family.

Also noted, not counted: `caseFile.ts:322` keeps `position.stepId` without the court check `casePosition.ts:175` makes (only
matters if a case's court changes); `StageAnswerPanel.tsx:1486` `suggestedStepId` is never passed by any caller (dead prop).

## Copies (not reading the one owner)

- The card's suggestion order, `StageAnswerPanel.tsx:1526-1535`, is a second copy of `caseStep.ts:61`
  `suggestedStepForCase` (the comment in `caseStep.ts:14` says so: "written once for the pages that cannot render the card").
- `caseRecord.ts:272` `startStepOf` copies `caseStep.ts:116` `startStep`.
- `stageFromAnswers.ts:225` `stageOfCaseGoing` and `app/cases/[id]/page.tsx:134` copy `caseStep.ts:130` `caseStageOf`.
- `position.stepId ?? stepFromSituation(...)`, written by hand, without the agreement check: `app/cases/[id]/page.tsx:236`,
  `:291`; `app/builder/page.tsx:2007`, `:2238`, `:2269`, `:2321`. Should be `chosenStepFor`.
- `findStage(...).title` shown without `caseStageLine`: `app/builder/page.tsx:2321`.
- `caseFile.ts:322-349`, the case file's stage slot: its own order, no confirmed stage.
- `app/builder/page.tsx:1395-1401` `respondingStep`: its own step order.
- `situation.ts:269-270` top line: the start step only.
- Broad stage read raw instead of through `settledStage` / `caseStageOf`: `caseRecord.ts:250`,
  `app/api/guided-assistant/route.ts:136`, `app/forms/FormsWorkspace.tsx:1524`, `app/api/cases/form-applicability/route.ts:151`,
  `app/cases/[id]/forms/page.tsx:47`, `app/cases/[id]/timeline/page.tsx:104`, `app/cases/[id]/case-file/page.tsx:185`
  (fallback).
- `FormsWorkspace.tsx:1522` `applicableStage` and `form-applicability/route.ts:146` `procedureStage`: the same rule twice.
- Broad-stage stores beside `position.confirmedStage`: `cases.current_stage`, `persistedRecord.stage`, intake `caseStage`,
  older `master_result.stage` keys, `analysis.intelligence.proceduralPosture.stage`.
- Broad stage worded five ways: `builderTypes.ts:249` `getStageLabel` ("Responding to a case"), `StageConfirmation.tsx:57`
  `labelFor` ("I was served and need to respond"), `CaseFilePanel.tsx:62` `BROAD` ("Served and responding"),
  `situation.ts:321` `stageWords`, `copy/caseWords.ts:17` `stageInWords`.
- The dashboard's own trimmed case record (`dashboard/page.tsx:183-186`): the owner is called on a record missing the start
  answers.

## How searched

- Function names and callers, in `app/` and `src/` (`.ts`, `.tsx`): `stepId`, `stageId`, `chosenStepFor`, `caseStepFor`,
  `suggestedStepForCase`, `noticeStepForCase`, `caseStageOf`, `caseStageWords`, `caseStageLine`, `stepFromSituation`,
  `broadStageOfStep`, `stageFromSituation`, `stageRecordedFromAnswers`, `suggestionForSide`, `suggestedStageFor`,
  `stepNamedInStory`, `stepFromPicture`, `suggestedNoticeStep`, `settledStage`, `confirmedStage`, `startStep`, `startStepId`,
  `savedStep`, `startingStep`, `findStage(...).title` / `.userQuestion`, `stageWords(`, `situationLine(`, `stageChoices(`,
  `resolveFromModelOutput`, `resolveCasePosition`, `understandCase` `.step`, `lienStepFor`, `deriveCaseStage`,
  `getStageForPersistence`, `proceduralPosture.stage`, `caseStage`, `current_stage`, `persistedRecord`, `suggestedStepId`.
- Words on screen: "Where you are", "Where the case is", "Where your case is", "Your step", "Suggested step", "Court stage",
  "Current stage", "Case stage", "Stage recorded", "Choose another step", "Open this step", "Exact step", "exact step",
  "Where is your case", "Where it stands", "What your records".
- Storage: `master_result.position`, `intakeCheckpoint.sections.situation`, `casePicture`, `cases.current_stage` (migrations),
  `persistedRecord`, session-storage keys in `intakeStorageKeys.ts`, page memory in `positionSave.ts`.
- `<StageAnswerPanel` render sites and their props (`initialStepId`, `noticeStepId`, `fromOwnAnswers`, `suggestedStepId`).
- The 29 Oct inventory: `scripts/verification/caseFileGuardPatterns.ts:47-75` (stage rows 16-45, 134, 138, 146) and
  `caseFileGuardAllowed.json` (resolve-stage: "no page caller found").
- `SITE_MAP.md` "Stage map and next steps" and Bypasses 4 and 10.
- PR #651 (`fix/start-stage-question`, not merged): its diff changes `situation.ts:352` to `stepWordsWithoutDates(step)`, so
  places 84 and 85 would name a time-stating step by the person's question. It does not touch disagreements 1 to 13.

## Owner

- The list of steps: `src/lib/case-system/stage-map/stageMap.ts` (`findStage`, `stagesForPathway`), with `stageSequence.ts`.
  One owner, no copy found.
- The words for a step: `src/lib/case-system/stage-map/timeRanOut.ts:103` `stageLineWords`, through
  `caseFile/stepDeadlines.ts:57` `caseStageLine` (from `fix-stage-line-dates.md`).
- **Which step the case is at: no single owner yet.** `src/lib/case-system/caseStep.ts` is the nearest
  (`chosenStepFor` for "the person's step", `caseStepFor` for "the step shown", `caseStageOf` for the broad stage,
  `caseStageWords` for the words), but the card (`StageAnswerPanel.tsx:1526-1560`), the case file slot (`caseFile.ts:322-349`),
  the top line (`situation.ts:269`) and the hand-written `position.stepId ?? stepFromSituation` on two pages each decide it
  their own way. It should be `caseStep.ts`: the card takes its starting step from `caseStepFor` (and its "chosen or
  suggested" from `chosenStepFor`), the case file slot and top line read `chosenStepFor`, every page reads the full case
  record (not the dashboard's trimmed one), and the AI facts read `settledStage`.

## Not checked

- No page was looked at on screen and nothing was run: every disagreement is NOT PROVEN.
- `app/api/generate-form/route.ts` (`deepPick`) and the form drafting routes: searched for the step words only, not read for
  a stage they pass into a form.
- `src/lib/case-system/contracts/masterCaseBridge.ts:1088`, `:1264` and `courtSimplifiedBrain.ts` beyond line 960: older
  analysis code reading `proceduralPosture.stage`; not traced to a screen.
- Emails (none found naming the step by the word searches) and `app/api/workspace/exhibit-book`.
- `tests/` and `scripts/` (other than the guard files).

## The fix on this branch (5 Dec 2026): disagreements 2 and 9, and the copies "position.stepId ?? stepFromSituation(...)"

The step the person picked is `caseStep.ts chosenStepFor`: the step page's, else the start answers' step while it agrees with
any stage confirmed since. Six places wrote the same order by hand without the agreement check (case page `:236`, `:291`;
builder `:2007`, `:2238`, `:2269`, `:2321`), so after "Case conference scheduled" at the start and "A trial is coming up"
later, the card and "Stage recorded" kept the conference step while the deadlines and printable used the trial.

1. `caseStep.ts` gets `chosenStepIn(position, situation, court)`, the one rule, and `chosenStepFor` calls it.
2. The six hand-written orders read `chosenStepIn` (the builder passes its live start answers; the case page the saved ones).
3. `test:step-one-owner` fails on a new `position.stepId ?? ...stepFromSituation` written by hand (declared shrink-only list).

Not in this slice (each stays in `not-fixed.md`): disagreements 1, 3 to 8 and 10 to 16.

## Changed site files

- `src/lib/case-system/caseStep.ts`
- `app/cases/[id]/page.tsx`
- `app/builder/page.tsx`

## Round 10 addition (6 Dec 2026): the case page's "now:" line (T1)

The one writer of a "now: “...”" line is `situationLine()` (`src/lib/case-system/situation/situation.ts:283`), which read the step from the start answers alone
(`stepFromSituation`), so after "settlement conference" at the start and "a trial is coming up" later the top line kept the conference while the next-step card
said trial. It now takes the step the next-step card opens on (`stepOfCase`, `caseStep.ts`: the chosen step, `chosenStepIn`, else the step the confirmed stage suggests, the side from the case file; the case home's `stepId` is the same call): an optional second argument; with none (the start
questions, before any case exists) it is the start answers' step as before. Searched: grep `now: ` in app and src (one writer); grep `situationLine(` (5 callers).

Callers now passing `stepOfCase`'s step: `app/cases/[id]/layout.tsx` (the case header, the gate page's header: three calls), `app/forms/FormsWorkspace.tsx:889-890` (the forms page's top line). Not passing it (correct): `app/_components/SituationQuestions.tsx:219` (the start questions, no saved case yet).
The "now:" words are the map's own question for the step (`findStage(step).userQuestion`), not the person's words, so they are not labelled as theirs.

Changed site files in this round: `src/lib/case-system/situation/situation.ts`, `src/lib/case-system/caseStep.ts`, `app/cases/[id]/layout.tsx`, `app/forms/FormsWorkspace.tsx`.
