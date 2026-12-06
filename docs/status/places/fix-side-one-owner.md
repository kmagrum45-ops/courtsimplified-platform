# Places list: fix/side-one-owner (the side fix)

This branch fixes side at its one owner. The full search is below: it is `fact-side.md` of PR #652, copied, 133 places, 15
disagreements. Owner's decisions of 5 Dec 2026 are in the next section.

## What this branch does (owner's decisions of 5 Dec 2026)

1. **One owner:** `src/lib/case-system/caseFile/side.ts` (`sideWordOf`, `sideOfParts`), read through `caseFile.ts`
   `bringsTheCase` / `respondsToTheCase`. It returns only "bringing" or "responding". The start answer is read first; every
   other word ("plaintiff", "applicant", "Bringing the claim (plaintiff)") is normalised to one of the two. `sideFromParts`
   (caseRecord.ts) is folded into it. Side words come only from `sideWordsOf` (parties.ts).
2. **Disagreement 1:** a new start choice for a plaintiff served with a defendant's claim.
3. **Staging count (disagreement 2), read-only, 5 Dec 2026:** 286 cases listed, 282 read, 4 could not be read. The case
   file's side slot held: bringing 243, responding 16, not asked 19, and **4 that are neither**: "plaintiff" (Small Claims),
   "defendant" (Small Claims), "Bringing the claim (plaintiff)" (Small Claims, the chat's label) and "applicant" (Family).
   So 4 of 282 (1.4%) saved cases show disagreement 2.


Written 4 Dec 2026, before any fix, on the owner's order (`docs/BEFORE_ANY_CHANGE.md` step 3). Read-only search of `app/`
and `src/` on branch `docs/places-lists` (main at 919e1286). No code was changed.

Courts: **SC** Small Claims, **CV** Civil, **FA** Family, **all** = all three.

## The fact

The person's SIDE: whether they are bringing the case (plaintiff, applicant, "suing") or answering one (defendant,
respondent, "being sued"). It includes a defendant who also makes their own claim (a defendant's claim, Form 10A), and the
plaintiff who is served with one. It also covers every wording that changes with side: "your claim", "the person who sued
you", "Plaintiff 1 (you)", "Your side", "You're being sued in Small Claims Court", the role words on forms and drafts.

The site keeps the person's own answer in one place (the start questions, `situation.ts`). It then works side out again
in at least five other ways, and stores four more copies of it. Those are listed below.

## Every place

**133 places in all: 20 stored, 72 worked out, 30 shown, 11 given to the AI.** Each entry is `file:line` and one sentence.
Line numbers were opened and checked on 4 Dec 2026.

### Stored

1. [all] The person's own answer: `src/lib/case-system/situation/situation.ts:34` (`where`: "I want to start a case" /
   "I was served with court papers" / "A case is already going") and `:35` (`started`: "me" / "them"), kept in the
   checkpoint at `sections.situation.record` (`:30`, `:32`), read back at `:70`. This is the one record of the person's
   own answer.
2. [all] The court-path finder's "Has a case already started?" (yes / no) in browser sessionStorage
   (`courtSimplifiedNotSureGuide`): written `app/_components/NotSureCourtGuide.tsx:61`, taken at
   `app/_components/IntakeRecovery.tsx:748`-`756`, where "no" becomes "I want to start a case", so side = bringing.
3. [all] The case file's side slot: filled from the start answer at `src/lib/case-system/caseFile/caseFile.ts:338`
   (values "bringing" / "responding"). Its type is a free "choice" of up to 300 characters
   (`src/lib/case-system/caseFile/factTypes.ts:42`), so it also accepts other words (rows 4 and 5).
4. [CV, FA] The same slot, from a form's side box when the start answer gives none: `caseFile.ts:409` (each form key
   through `slotsOf`), with `yourRole` mapped to side at `src/lib/case-system/caseFile/factsOfQuestion.ts:42`. The value
   kept is the form's own word ("plaintiff", "defendant", "applicant", "respondent").
5. [SC] The same slot, from the Small Claims chat's side answer: `caseFile.ts:422` (earlier answers) and `:436`
   (`guided.facts.role`), mapped at `factsOfQuestion.ts:80` (`sc-orient-role`) and `:134` (`role`). The value kept is
   "plaintiff" / "defendant" or the answer's words.
6. [all] The case file's `sideWords` (e.g. "I started this case (applicant)"): declared `caseFile.ts:91`, set `:563`,
   removed on a change `:969`.
7. [CV] The Civil form's side box `yourRole`: `app/builder/_components/CivilIntake.tsx:157`, default `:189`, overwritten by
   the start answer `:547`, saved with the case `:310`, `:853`, `:899` (as `intakeData.extra.civilInput.yourRole` /
   `extra.yourRole`).
8. [FA] The Family form's side box: `app/builder/_components/FamilyIntake.tsx:300` (`useIntakeState("family","yourRole")`),
   start answer wins `:313`, saved `:808`, `:858`; read back from the saved case `:262`.
9. [SC] The older Small Claims form's side box `small-claims.input.yourRole`: written by the review at
   `app/_components/IntakeReviewPanel.tsx:479`-`480`, read at `src/lib/case-system/intakeReview.ts:755`.
10. [SC] The Small Claims chat's `guided.facts.role` (saved as `master_result.intakeFacts.role`): set from the AI's story
    reading (`src/lib/case-system/intake/extractIntakeFacts.ts:40`) and overwritten by the start answer at
    `app/api/intake/guided-turn/route.ts:301`.
11. [SC] The chat's side answer itself, question `sc-orient-role` ("Bringing the claim (plaintiff)" / "Responding to a
    claim (defendant)"): `src/lib/case-system/intake/questionBank.ts:171`-`175`, kept in `guided.earlierAnswers`.
12. [CV, FA] `intakeData.extra.personAnswers.side`: written `CivilIntake.tsx:841` and `FamilyIntake.tsx:814`, read
    `app/builder/_components/stageFromAnswers.ts:141`.
13. [all] The confirmed broad stage `position.confirmedStage` ("responding" / "starting-case"), offered at
    `app/builder/_components/StageConfirmation.tsx:35`-`36`. It counts as side at
    `src/lib/case-system/caseRecord.ts:107` and `:119`.
14. [all] The DB column `cases.current_stage` (it can hold "responding"):
    `supabase/migrations/20260823020500_add_case_evidence_storage_bucket.sql:151`, written `app/builder/page.tsx:1050` and
    `app/api/cases/route.ts:173`, read `app/cases/[id]/page.tsx:128`. No DB column holds side by name.
15. [all] The home page's AI reading `home.understood` (its `side`: "starting" / "responding" / "unclear", plus fact rows
    that may name the side): stored `app/_components/HomeLocationGate.tsx:203`; shape
    `src/lib/case-system/understanding/understandCase.ts:78`.
16. [all] The AI case reader's `casePicture.side`, with the words it read it from:
    `src/lib/case-system/intake/caseReader.ts:127`-`128`.
17. [all] "My answer is right" on the story cross-check (`situation.keptAgainst`): `IntakeRecovery.tsx:843`.
18. [CV, FA] Whether the person set the side box themselves (`personSet` holding "yourRole"): `CivilIntake.tsx:595`,
    `FamilyIntake.tsx:410`, `IntakeReviewPanel.tsx:453`-`455`.
19. [all] The chosen step's id implies a side: each stage-map step has `side` (`src/lib/case-system/stage-map/stageMap.ts:82`,
    `:212`) and most ids start with it ("plaintiff:", "defendant:", "civil:defendant:", "family:respondent:"); the step is
    kept as `position.stepId`.
20. [SC] The defendant's own claim: the `defendantsClaim` slot and the own-claim answers, asked only of the person
    responding (`src/lib/case-system/caseFile/factRegistry.ts:88`, `:98`-`101`), read at
    `src/lib/case-system/results/scResults.ts:144`-`149`.

### Worked out

21. [all] `situation.ts:94` `sideOf`: the start answer as "bringing" / "responding". **The owner of the person's answer.**
22. [all] `situation.ts:102` `receivedPapers`: responding means papers were received.
23. [all] `situation.ts:167` `stageChoices`: only the person's own side's steps (and either-side steps) are offered.
24. [all] `situation.ts:205` `broadStageOfStep`: a "defendant:/respondent:served-..." step is the "responding" stage.
25. [all] `situation.ts:335` `situationAnswers`: the court's role word (plaintiff / defendant, applicant / respondent), and
    `:353` the "I started this case (...)" words.
26. [all] `situation.ts:449` `stageFromSituation`: "I was served" settles the stage "responding".
27. [all] `situation.ts:497` `sideContradiction`: the story's side against the person's answer.
28. [all] `caseRecord.ts:98`-`121` `sideFromParts` (with its word tests `:89`-`90`): start answer, then confirmed stage
    "responding", then the chat's role, then any `yourRole` copy, then confirmed stage "starting-case". Gives
    `record.side` at `:163` through `:123` `sideOf`. **The owner of the merged reading for the case pages.**
29. [all] `app/builder/_components/respondingSide.ts:17`-`32` `userIsResponding`: calls `sideFromParts`.
30. [all] `caseFile.ts:1045` `bringsTheCase`, `:1051` `respondingFromRecord`, `:1056` `respondsToTheCase`: read the case
    file's side slot; true only for the exact words "bringing" / "responding".
31. [all] `caseFile.ts:1178` `kindNameForSide`: the kind of claim's name as the person's side reads it.
32. [all] `caseFile.ts:372`: a home-page answer is matched to a fact differently for the person responding.
33. [all] `factRegistry.ts:184`-`196` `contextOfFile`: side for "which questions apply"; rules at `:54`-`60` and
    `:75`-`101` (amount and wants not asked of an SC defendant; own-claim questions only for them).
34. [SC] `src/lib/case-system/caseFile/missingFacts.ts:254`-`255`: each page-2 question in the side's own words
    (`FLOW_QUESTIONS` `:196`-`226`).
35. [SC] `src/lib/case-system/caseFile/aiCaseContext.ts:38`-`42` `sideOfFile`: slot words matching "respond|defend" or
    "bring|plaintiff".
36. [all] `src/lib/case-system/caseFile/situationHeld.ts:41`-`48`: a slot holding "plaintiff/applicant" or
    "defendant/respondent" answers the start question "Did you start the case".
37. [all] `src/lib/case-system/sideChange.ts:72` `sideIn` and `:79` `onSideChange`: on a side change, the old side's
    answers are emptied (`SIDE_FACTS` `:33`); called `IntakeRecovery.tsx:585`-`586`.
38. [CV, FA, SC] `app/builder/_components/storyAnswers.ts:142`-`163` `civilRoleFromStory` / `familyRoleFromStory`: side
    from story words; used for every court at `src/lib/case-system/caseFile/storyReader.ts:197`-`201`.
39. [FA] `src/lib/case-system/familyStoryReading.ts:58` `respondingInFamilyStory`: a second Family story reader of side.
40. [SC] `intakeReview.ts:771`-`776` `SIDE_CUES`, used `:830`-`831`: a third story reader, offering the review's
    "Your side" answer.
41. [all] `intakeReview.ts:136` and `:822`: the review decides "responding" from the start answer or the `yourRole` copy.
42. [SC] `intakeReview.ts:720` (`PANEL_FACT`) and `:755`: a review answer or the form box becomes `role`.
43. [SC] `stageFromAnswers.ts:190`-`194` `sideInAnswer`, used `:169`-`173`: side from the chat answer's words.
44. [CV, FA, SC] `stageFromAnswers.ts:84`-`109` `stageFromPersonAnswers` (sides `:80`-`81`): stage from the saved
    `personAnswers.side`.
45. [all] `stageFromAnswers.ts:220` `suggestionForSide`: offers "responding" to the person responding; used
    `app/builder/page.tsx:2233` and `app/cases/[id]/page.tsx:128`.
46. [SC] `app/builder/_components/proposalCard.ts:76`-`83` `respondingFromAnswers`: side from `facts.role` or the chat
    answer. No caller found.
47. [SC] `src/lib/case-system/intake/caseStageDerivation.ts:77`-`103`: stage from the chat's AI `role`.
48. [all] `caseReader.ts:252`-`254` `stepAndQuoteFromPicture`: the AI reading's side, unless the start answer gives one.
49. [all] `src/lib/case-system/stage-map/suggestedStep.ts:27`-`50` `stepNamedInStory`: the step the story names, by side
    (`:43` the plaintiff served with a defendant's claim).
50. [all] `src/lib/case-system/caseStep.ts:61`-`75` `suggestedStepForCase`: the suggested step, by side.
51. [all] `src/lib/case-system/stage-map/stageSequence.ts:601`-`605` `nextStepsFor`: hides the other side's next steps.
52. [all] `app/builder/_components/StageAnswerPanel.tsx:362`-`365` `receivesPapersStep`: "a step where the person
    answers papers" (rule 1 of 2).
53. [FA, all] `src/lib/content-library/nextStepPractical.ts:1849`-`1851` `respondingStep`: the same question (rule 2 of
    2), with a different test.
54. [all] `nextStepPractical.ts:2864` `feeSideOf`, `:2900` `feesWithheldFor`, `:2940`-`2952` (in `practicalFor`
    `:2906`): fees and forms kept for the other side once side is known.
55. [SC, CV] `nextStepPractical.ts:2189` (place for "the person sued") and `:3000` (court office, with an extra
    `/^defendant:/` test).
56. [all] `src/lib/content-library/sideOwnSentences.ts:54`-`60` `withoutOtherSidesStep`: drops "A defendant who ..."
    sentences for the person bringing the case (`:23`).
57. [all] `StageAnswerPanel.tsx:1101` `sideSummary`, `:1127`-`1132` `cardLimits`, and `nextStepPractical.ts:3120`
    `limitForSide`: each limit in the responding side's words.
58. [SC] `src/lib/case-system/intake/roleView.ts:28` `kindForSide` and `:67` `claimTypeForSide`: the claim content for the
    person sued.
59. [SC] `scResults.ts:109` `viewForSide`, `:136` `flowForm` (Form 9A or 7A), `:144` `ownClaimOf`.
60. [FA] `respondingSide.ts:47` `movingOnMotionToChange` and `app/builder/_components/motionToChange.ts:273`-`276`: who
    moves on a motion to change.
61. [all] `respondingSide.ts:62` `originatingDocumentRecorded` with `app/builder/page.tsx:1420`: the claim draft is offered
    only to the side that starts.
62. [all] `understandCase.ts:345`: the AI reading's side; `:584`-`603` `withSituation` puts the person's side over it;
    `:415` picks a lien step from the side (`src/lib/case-system/intelligence/fixedRegimes.ts:69`-`73`).
63. [all] `src/lib/case-system/understanding/understandRequest.ts:34`, `:43`: the start answer's side sent to the reading.
64. [all] `src/lib/case-system/stage-map/resolveCasePosition.ts:144`, `:201` (`knownRole`), through
    `app/api/case/resolve-stage/route.ts:85`-`86`, `:319`. No screen calls this route (searched).
65. [SC] `src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:253`-`275` `userIsResponding` (a second
    function of the same name) and `:282`-`284`: side from `yourRole`, the stage, the issues and story phrases.
66. [FA] `src/lib/case-system/familyAiIntakeNormalizer.ts:253` `normalizeRole`, `:376`, `:639` (`isResponding`), read by
    `familyFormRoutingEngine.ts:163`, `:207`; `familyWorkflowEngine.ts:135`, `:183`; `familyCaseFileCatalogEngine.ts:589`;
    `familyMasterCaseEngine.ts:186`, `:348`; `familyAffidavitNarrativeEngine.ts:361`.
67. [all] `src/lib/case-system/intelligence/narrativePrefill.ts:160`-`180`: `yourRole` from "I was served" / "I served".
68. [all] `src/lib/case-system/forms/applicabilitySuggestions.ts:120`-`127` (firm "responding to" answer), `:174`
    (defendant's claim), `:216`, `:235`-`236` (its own `yourRole` test).
69. [all] `app/api/cases/form-applicability/route.ts:146`-`155` `procedureStage` and `app/forms/FormsWorkspace.tsx:1522`-`1533`
    `applicableStage`: starting or responding forms, confirmed stage first.
70. [SC] `src/lib/case-system/caseReview/caseReview.ts:101` `isPlaintiff`, from `:263` `extra.yourRole`.
71. [FA] `app/builder/_components/FamilyStatusTriage.tsx:178`-`179`: start answer, else the Family story reader.
72. [all] `app/builder/page.tsx:1329`-`1334` (the builder's `respondingSide`, with `intakeFacts: null`), `:1386`,
    `:1399`-`1400`, `:1402`, `:1408`.
73. [all] `app/cases/[id]/layout.tsx:178`-`183` (the case pages' `responding`, with `intakeFacts`) and `:279`.
74. [all] `src/lib/case-system/caseFile/factQuestions.ts:95`-`98` `homeQuestionsFor`: the home page's questions by side
    (`:58`, `:62`, `:67`).
75. [all] `src/lib/case-system/caseFile/factSave.ts:120`: a plaintiff's own service day is not "Day you got the papers".
76. [CV, FA] `src/lib/case-system/caseFile/storyLines.ts:48`, `:63`, `:72`: the amount line for or against the person.
77. [SC] `src/lib/case-system/intake/orchestrateIntakeTurn.ts:438`, `:468`, `:471`: the chat's kind of claim by
    `facts.role`.
78. [SC] `questionBank.ts:231`-`738` (`appliesWhen` role plaintiff / defendant) and
    `src/lib/case-system/intake/educationTopics.ts:193`-`342`: which questions and topics show, by `facts.role`.
79. [SC] `src/lib/case-system/intelligence/groundedCognition.ts:77`, `:281`: stage items by side.
80. [all] `src/lib/case-system/parties/parties.ts:562`-`566` `partiesByRole` and `:592` `partySideWord`; given side at
    `src/lib/case-system/forms/formContext.ts:40` (no side = plaintiff).
81. [SC, FA] `src/lib/case-system/forms/maps/form9A.ts:28`, `form10A.ts:35`, `familyForm13_1.ts:30`-`33`: boxes filled
    only for the right side.
82. [CV, FA] `app/builder/_components/guidedFields.ts:165`, `:175`, `:274`: questions shown by the side box.
83. [all] `app/_components/StrategyPanel.tsx:26`: "defend|respond" or else plaintiff (an empty side is plaintiff).
84. [all] `app/builder/_components/CourtAssistantChat.tsx:858`, `:979`: start answer, else `yourRole`, else `role`.
85. [all] `app/api/workspace/exhibit-book/route.ts:153`, `:168`-`169` and `app/api/workspace/organisation/route.ts:358`:
    `record.side` (row 28).
86. [all] `app/api/generate-form/route.ts:577`-`592` and `:604`-`611`: the person's name is always the plaintiff's, the
    other party always the defendant's. Side is not read.
87. [SC] `src/lib/case-system/results/lawAdvice.ts:72`-`77` and `src/lib/case-system/results/ownClaimStep.ts:65`-`68`.
88. [all] `FormsWorkspace.tsx:1419`: which filled form, `bringsTheCase || no side`.
89. [all] `app/_components/PartiesStep.tsx:139`: `personSues = bringsTheCase || no side`.
90. [all] `app/cases/[id]/forms/page.tsx:42`-`44`: "side known" only from the start answer.
91. [CV, FA] `app/builder/_components/SourcedQuestions.tsx:147`: `respondsToTheCase`.
92. [all] `app/builder/_components/IntelligenceOverviewPanel.tsx:142` (its own `yourRole` copy), `:200`
    (`respondingFromRecord`), `:231` (its own "defendant|responding" test on the copy).

### Shown

93. [all] The start questions: `app/_components/SituationQuestions.tsx:96`-`98` ("I want to start a case" / "I was served
    with court papers" / "A case is already going") and `:103`-`106` ("Did you start the case, or are you responding to it?").
94. [all] The top line, e.g. "You're being sued in Small Claims Court": words `situation.ts:250`-`254`, built `:261`;
    shown by `SituationQuestions.tsx:214`-`216` (via `IntakeRecovery.tsx:831`), `app/cases/[id]/layout.tsx:250` and
    `:302`-`303`, `FormsWorkspace.tsx:889`-`890`.
95. [all] The case header's older side line ("You are bringing this case (plaintiff)") for a case with no top line:
    `layout.tsx:279`-`285`, `:304`.
96. [all] The story cross-check ("Your story says ... which sounds like you are bringing the case"):
    `IntakeRecovery.tsx:841`-`858`.
97. [all] Case page "Your side" ("Bringing the case" / "Responding to the case"):
    `app/cases/_components/CaseFilePanel.tsx:61`, `:75`; label `app/_components/ChangeAnswer.tsx:38`.
98. [CV, FA] The form side boxes: Civil "Your role" `CivilIntake.tsx:1080`-`1098`; Family "Who started the court case?"
    `FamilyIntake.tsx:1010`-`1027`.
99. [CV, FA] The chat's "Your side" questions: `guidedFields.ts:93`-`100` (Family), `:222`-`229` (Civil).
100. [all] The review's side line and labels: `intakeReview.ts:48` (`SMALL_CLAIMS_ROLE_WORDS`), `:131`, `:147`-`152`;
     the responding labels `:84`-`88`, used `:164`.
101. [all] The overview's "Your role": `IntelligenceOverviewPanel.tsx:384`, words
     `src/lib/case-system/copy/caseWords.ts:21`-`32`, start words given at `app/builder/page.tsx:2321` and
     `app/cases/[id]/page.tsx:409`.
102. [all] The step list's groups ("I am being sued (defendant)", "Other situations — ..."):
     `StageAnswerPanel.tsx:145`-`160`, `:182`-`195`.
103. [all] The next-step card's limits, forms, fees, office and "What can happen next" by side:
     `StageAnswerPanel.tsx:598`-`617`, `:823`, `:873`, `:912`, `:1576`; `app/_components/NextStepPractical.tsx:93`,
     `:252`; `app/_components/WhatComesNext.tsx:90`-`91`. Given `responding` at `app/builder/page.tsx:2004`-`2005`,
     `:2266`-`2267` and `app/cases/[id]/page.tsx:288`-`289`.
104. [all] The case Forms page's card: `app/cases/[id]/forms/page.tsx:44`, `:87`-`91`.
105. [SC] Page 2's results headings ("About the claim against you"): `app/builder/_flow/ResultsBlocks.tsx:48`
     (`src/lib/case-system/copy/flowCopy.ts:134`); own-claim card `:56`, `:69` (`flowCopy.ts:92`); law advice `:34`.
106. [SC] Page 2's form (Form 9A or 7A) and Form 10A: `app/builder/_flow/CaseTogether.tsx:162`-`170`.
107. [SC] "Do you have your own claim against the person who sued you?": `app/builder/_flow/CaseQuestions.tsx:218`
     (`flowCopy.ts:97`).
108. [SC] The overview's claim content for the person sued:
     `src/lib/case-system/intake/claimTypeOverviewContent.ts:172`-`173`, given `IntelligenceOverviewPanel.tsx:201`.
109. [all] Parties step labels ("Plaintiff 1 (you)", "Applicant 1 (you)"): `PartiesStep.tsx:143`, `:224`, `:269`.
110. [all] Drafts: `src/lib/case-system/drafts/recordDrafts.ts:32`-`35`, `:40`, `:55`, `:97`-`100`;
     `src/lib/case-system/drafts/respondingDocumentDraft.ts:64`, `:76` ("Defendant (you)"); offered at
     `app/cases/[id]/drafts/page.tsx:220`-`237` and `app/builder/page.tsx:2391`.
111. [SC, FA] Filled official forms: `FormsWorkspace.tsx:1419` with the form maps in row 81.
112. [all] Forms page answers with a reason ("Your case says you are responding to the other side's case."):
     `applicabilitySuggestions.ts:125`-`126`.
113. [all] Exhibit book cover ("Plaintiff" / "Defendant" names): `src/lib/case-workspace/exhibitBook.ts:75`, `:225`,
     `:236`.
114. [all] The generated PDF from "/api/generate-form": called `FormsWorkspace.tsx:824`.
115. [CV, FA] The home page's reading card fact rows (the AI may write "Your side: ..."):
     `app/_components/CaseUnderstandingCard.tsx:124`-`126`.
116. [FA] The child support application, hidden from the respondent: `app/builder/page.tsx:2080`, `:2102`.
117. [FA] The Family form's served-date box, by side or story: `FamilyIntake.tsx:995`.
118. [SC] Content written for the person sued, picked by side (row 58):
     `src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-1.ts` (e.g. `:293`, `:553`) and
     `sc-defendant-side-2.ts` (e.g. `:128`, `:365`).
119. [CV, FA] The case page's story lines (amount against the person): `CaseFilePanel.tsx:96`;
     `app/cases/_components/CaseHomeContext.tsx:86`.
120. [all] The page's suggested broad stage: `app/builder/page.tsx:2233`, `app/cases/[id]/page.tsx:128`.
121. [all] "Your side" on the chat's confirm card (SC): `proposalCard.ts:26`.
122. [SC] Page 2's "What we have so far" asks only the side's questions (row 34) through
     `src/lib/case-system/flow/reviewLines.ts:40` (`contextOfFile`); it does not list side itself.

### Given to the AI

123. [all] "Side: responding to a case someone else started" in the case facts: `caseRecord.ts:249`, sent by
     `app/api/assistant/law/route.ts:126` (chat) and `app/api/case/strategy/route.ts:81` (strategy).
124. [all] The chat's side: `CourtAssistantChat.tsx:979`, `:1002` → `app/api/assistant/law/route.ts:36`-`40`, `:159` →
     "THEY ARE: the person bringing the case" `src/lib/case-system/retrieval/checkedAnswer.ts:669` and
     `src/lib/case-system/retrieval/storyRetrieval.ts:187`.
125. [all] Strategy's side: `StrategyPanel.tsx:38` (fed `IntelligenceOverviewPanel.tsx:454`) →
     `app/api/case/strategy/route.ts:26`-`30`, `:80` → `src/lib/case-system/retrieval/strategy.ts:34`-`42`.
126. [CV, FA] Researched questions' side: `app/api/intake/sourced-questions/route.ts:40`-`47`, `:118`, sent from
     `CivilIntake.tsx:613`, `:681` and `FamilyIntake.tsx:623`.
127. [all] The home reading: asked for side at `understandCase.ts:175`, `:184`, `:199`, `:210`; the person's side said at
     `:484`; step list with sides `:463`; the checked answer's side `:667`.
128. [all] The case reader: `src/lib/case-system/intake/caseReaderModel.ts:19`, `:28`.
129. [SC] The chat's fact reading: `extractIntakeFacts.ts:40`, `:150`.
130. [SC] The kind-of-claim classifier: `src/lib/case-system/intake/claimTypeAiClassifier.ts:73`-`79`.
131. [all] "User role: ..." lines from the `yourRole` copy: `CivilIntake.tsx:248`,
     `src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:189`,
     `src/lib/case-system/orchestration/familyIntakeCanonicalAdapter.ts:68`, `smallClaimsIntelligenceEngine.ts:332`;
     accepted by `app/api/civil/analyze/route.ts:31`, `:69`, `app/api/small-claims/analyze/route.ts:117`,
     `app/api/family/analyze/route.ts:191`.
132. [all] The stage resolver's known role: `resolveCasePosition.ts:201` (no screen caller, row 64).
133. [SC] The case review's role: `caseReview.ts:263` (`extra.yourRole`).

## Disagreements found

15 found. Most harmful first.

1. **A plaintiff served with a Defendant's Claim is recorded as the person being sued.** [SC] The start screen offers
   Form 10A among the papers (`src/lib/case-system/situation/firstPageTops.json:15`, `situation.ts:482`). "I was served
   with court papers" always makes side = responding (`situation.ts:96`). The stage map has the plaintiff's own step for
   this, "They are suing me back" (`stageMap.ts:1414`-`1417`, `side: "plaintiff"`), and the story reader finds it
   (`suggestedStep.ts:43`). The start screen never offers it: `stageChoices` keeps only defendant steps
   (`situation.ts:169`). The page then shows "You're being sued", Form 9A (`scResults.ts:136`) and "Do you have your
   own claim against the person who sued you?" to the person who brought the case.
2. **The case file's side slot can hold "plaintiff" or "applicant", and four readers then treat the person as the other
   side.** [all] Rows 4 and 5 store the form's word. `bringsTheCase` / `respondsToTheCase` (`caseFile.ts:1045`,
   `:1056`) match only "bringing" / "responding". `situationHeld.ts:42`-`43` and `aiCaseContext.ts:40`-`41` read the same
   slot by role words. With "plaintiff" in the slot, the Parties step (`PartiesStep.tsx:139`), the drafts and forms
   (`formContext.ts:40`) and the filled forms (`FormsWorkspace.tsx:1419`) all put the person's name in the Defendant box.
   Form 13.1 (`familyForm13_1.ts:32`) ticks the respondent box for an applicant. This happens whenever the start answer
   gives no side (a case saved before the start questions, or a reload where `situation` is empty).
3. **Exhibit book against forms and drafts.** [all] The exhibit book cover uses `record.side`
   (`exhibit-book/route.ts:168`-`169`, row 28). That reads the confirmed stage and the chat's role. Forms and drafts use
   the slot and default to plaintiff when it is empty (`formContext.ts:40`). With side known only from a confirmed
   "responding" stage or the chat's role, the cover names the person Defendant and the drafts name them Plaintiff.
4. **Builder against case pages, and two blocks on SC page 2.** [all] The builder gives `sideFromParts` no chat facts
   (`app/builder/page.tsx:1332`, `intakeFacts: null`). The case pages give them (`layout.tsx:181`). A side known only
   from the Small Claims chat's role is "responding" on the case page and not on the builder. On SC page 2, the next-step
   card uses the builder's rule (`page.tsx:2004`). The results blocks and the form use the slot (`scResults.ts:110`,
   `:136`). They can show opposite sides on one page.
5. **The forms page decides starting or responding with the confirmed stage first.**
   (`form-applicability/route.ts:152`, `FormsWorkspace.tsx:1525`). Every other rule puts the start answer first
   (`caseRecord.ts:105`-`107`). If the confirmed stage is still "starting-case" after the person changed the start
   answer to "I was served", the forms page lists starting forms while the rest of the site says responding.
6. **The generated PDF ignores side.** [all] `generate-form/route.ts:577` always puts the person in the plaintiff or
   applicant boxes and `:604` puts the other party in the defendant boxes, so a defendant's PDF names them the plaintiff.
   The filled-form path uses `partiesByRole` (row 80).
7. **The lien step is chosen from the AI's side, before the person's side is applied.** [CV] `understandCase.ts:415`
   (`lienStepFor(story, understanding.side)`) runs inside `withFixedRegime`. `withSituation` overrides the side only
   afterwards (`:641`). A lien claimant whom the AI read as an owner is offered the owner's step.
8. **The home card can state the AI's side against the person's answer.** [CV, FA] The prompt asks for "their side"
   among the facts (`understandCase.ts:199`). `withSituation` removes only filing rows (`:602`). The fact rows are
   shown at `CaseUnderstandingCard.tsx:124`-`126`.
9. **Two rules for "a step where the person answers papers".** [all] `receivesPapersStep` (`StageAnswerPanel.tsx:365`)
   and `respondingStep` (`nextStepPractical.ts:1850`) disagree. `respondingStep(id, true)` is true on any step, even a
   plaintiff step. `receivesPapersStep` needs ":both:" for that. A "defendant:" step counts for the first and not the
   second, which is patched at `nextStepPractical.ts:3000` with `|| /^defendant:/`.
10. **The overview's "Your role" and its defence question read a `yourRole` copy, not the side.**
    (`IntelligenceOverviewPanel.tsx:142`, `:231`, `:384`). The same panel's content view uses the case file
    (`:200`). `onSideChange` does not empty `yourRole` (`sideChange.ts:33` has no "side"). Until the form saves again, the
    role line can show the old side.
11. **The AI is told two sides in one chat request.** [all] The request's side comes from the start answer, else
    `yourRole` / `role` (`CourtAssistantChat.tsx:979`). The case facts' "Side:" comes from `record.side`
    (`caseRecord.ts:249`). With no start answer they can differ. Strategy also sends "plaintiff" when side is empty
    (`StrategyPanel.tsx:26`). For a saved case the route's own side wins (`strategy/route.ts:80`).
12. **Two Family story readers.** [FA] `respondingInFamilyStory` (`familyStoryReading.ts:58`; used `page.tsx:1386`,
    `FamilyIntake.tsx:995`, `FamilyStatusTriage.tsx:179`) and `familyRoleFromStory` (`storyAnswers.ts:162`; used by the
    cross-check and the chat) can read one story differently.
13. **Five Small Claims story readers of side.** [SC] `SIDE_CUES` (`intakeReview.ts:771`), `civilRoleFromStory` used for
    SC (`storyReader.ts:199`), `sideInAnswer` (`stageFromAnswers.ts:190`), `userIsResponding` in the SC engine
    (`smallClaimsIntelligenceEngine.ts:253`) and `narrativePrefill.ts:160`-`180`. Plus three AI readings
    (`extractIntakeFacts.ts:40`, `caseReaderModel.ts:28`, `understandCase.ts:210`). Each has its own words.
14. **Civil gets the Family word.** `narrativePrefill.ts:170` writes "respondent" for a Civil person served. The Civil
    box's options include it (`CivilIntake.tsx:1098`), and "Your role" then shows "Respondent — the other person
    started the case" (`caseWords.ts:23`) on a Civil case.
15. **Default when side is unknown.** The Parties step, forms, drafts (`PartiesStep.tsx:139`, `formContext.ts:40`,
    `FormsWorkspace.tsx:1419`) and strategy (`StrategyPanel.tsx:26`) assume plaintiff. The exhibit book places neither
    name (`exhibit-book/route.ts:168`-`169`). The overview asks the defence question unless `yourRole` says defendant
    (`IntelligenceOverviewPanel.tsx:231`).

## Copies (not reading the one owner)

There is **no single owner yet**. There are two:
- the person's answer: `situation.ts` `sideOf`;
- the reading for the case pages: `caseRecord.ts` `sideFromParts`.

A third reader is the case file slot (`caseFile.ts` `bringsTheCase` / `respondsToTheCase`), and it does not agree with
`sideFromParts` (disagreements 2 to 4). The copies:

- **Stored copies of side:** `yourRole` in three forms (rows 7, 8, 9), `guided.facts.role` (row 10),
  `personAnswers.side` (row 12), the slot's form words (rows 4, 5), `home.understood.side` (row 15),
  `casePicture.side` (row 16). The owner of the stored answer is `sections.situation.record`. All of these should be
  read through it or deleted.
- **Readers of a `yourRole` copy instead of an owner:** `IntelligenceOverviewPanel.tsx:142`, `:231`, `:454`;
  `applicabilitySuggestions.ts:235`; `caseReview.ts:101`, `:263`; `smallClaimsIntelligenceEngine.ts:253`;
  `familyAiIntakeNormalizer.ts:376`; `civilIntakeCanonicalAdapter.ts:189`; `CivilIntake.tsx:248`;
  `CourtAssistantChat.tsx:979`; `intakeReview.ts:136`; `respondingFromRecord`'s fallback `caseFile.ts:1053`.
- **Own story readers of side** (should be one, as a cross-check only): `storyAnswers.ts:153`, `:162`;
  `familyStoryReading.ts:58`; `intakeReview.ts:771`; `stageFromAnswers.ts:190`; `proposalCard.ts:76`;
  `smallClaimsIntelligenceEngine.ts:253`; `narrativePrefill.ts:160`; `familyAiIntakeNormalizer.ts:253`.
- **Own map from a role word to plaintiff / defendant:** `app/api/assistant/law/route.ts:36`,
  `app/api/case/strategy/route.ts:26`, `app/api/intake/sourced-questions/route.ts:40`. They differ: only the last one
  maps "moving-party" and "responding-party". Also `caseRecord.ts:89`-`90`, `aiCaseContext.ts:40`-`41`,
  `situationHeld.ts:42`-`43`.
- **Own side words instead of `parties.ts:587` `sideWordsOf`** (the one function for "Plaintiff/Defendant",
  "Applicant/Respondent"): `CivilIntake.tsx:1084`, `FamilyIntake.tsx:1013`, `layout.tsx:281`-`284`, `caseWords.ts:21`,
  `intakeReview.ts:48`, `StageAnswerPanel.tsx:145`-`160`, `CaseFilePanel.tsx:61`, `IntakeRecovery.tsx:850`,
  `situation.ts:250`-`254`, `caseRecord.ts:249`, `checkedAnswer.ts:669`, `storyRetrieval.ts:187`,
  `strategy.ts:38`-`42`, `narrativePrefill.ts:170`-`178`, `guidedFields.ts:93`-`100`, `:222`-`229`, `proposalCard.ts:26`.
- **Own copy of a function:** `applicableStage` (`FormsWorkspace.tsx:1522`) repeats `procedureStage`
  (`form-applicability/route.ts:146`). There are two `userIsResponding` functions (`respondingSide.ts:17` and
  `smallClaimsIntelligenceEngine.ts:253`). There are two "answers papers" rules (`StageAnswerPanel.tsx:362`,
  `nextStepPractical.ts:1849`).

## How searched

- Function names, in `app/` and `src/` (`.ts`, `.tsx`): `sideFromParts`, `sideOf(`, `respondsToTheCase`,
  `bringsTheCase`, `respondingFromRecord`, `userIsResponding`, `originatingDocumentRecorded`, `yourRole`,
  `sideInAnswer`, `familyRoleFromStory`, `civilRoleFromStory`, `respondingInFamilyStory`, `SMALL_CLAIMS_ROLE_WORDS`,
  `sideWords`, `sideWordsOf`, `partySideWord`, `partiesByRole`, `sideContradiction`, `situationLine`, `record.side`,
  `file.side`, `.side.value`, `isResponding`, `respondingStep`, `receivesPapersStep`, `kindForSide`, `roleView`,
  `suggestionForSide`, `respondingFromAnswers`, `withoutOtherSidesStep`, `limitForSide`, `nextStepsFor`, `ownClaimOf`,
  `flowForm`, `knownRole`, `SIDE_CUES`, `practicalFor(`, `<StageAnswerPanel`, `<NextStepPractical`.
- Field names: `facts.role`, `.role ===`, `sc-orient-role`, `personAnswers`, `confirmedStage === "responding"`,
  `"starting-case"`, `started`, `where`, `current_stage`, `defendantsClaim`, `step.side`, `stage.side`, ids starting
  `plaintiff:` / `defendant:` / `respondent:` / `applicant:`.
- Words on screen: "(you)", "Plaintiff (you", "Your side", "Your role", "Bringing the case", "Responding to",
  "being sued", "You're suing", "the person who sued you", "the person suing", "who sued you", "your claim",
  "against you", "User role", "THEY ARE", "They are the".
- Storage: the checkpoint sections (`situation`, `civil.input`, `small-claims.input`, `family`, `guided`, `home`), the
  browser keys in `src/lib/case-system/storage/intakeStorageKeys.ts`, and the `cases` table in the baseline migration.
- Read first and built on: `docs/BEFORE_ANY_CHANGE.md`, `docs/status/places/fix-stage-line-dates.md`, the side rows (91
  to 101) and rows 41, 88, 96, 120 of `scripts/verification/caseFileGuardAllowed.json` / `caseFileGuardPatterns.ts`, and
  `src/lib/case-system/caseFile/factPlaces.ts` (its side rows `:129`, `:138`-`141`, `:150`, `:186`, `:253`, `:319`,
  `:361`). The 29 Oct inventory named `SmallClaimsIntake.tsx`, which no longer exists. Its places now live in rows 9 to
  11 and the SC flow (`app/builder/_flow/`).
- A screen check, not a place: `tests/browser/acceptance/rules.ts:515`-`522` (`suedSpokenToAsSuing`, "your claim" said to
  the person sued). Per step 4 it is never the fix.

## Owner

Today:
- **The person's answer:** `src/lib/case-system/situation/situation.ts` `sideOf` (`:94`), stored at
  `sections.situation.record`.
- **The reading for case pages, the AI facts, the exhibit book and the case-file screens:**
  `src/lib/case-system/caseRecord.ts` `sideFromParts` (`:98`).
- **The words:** `src/lib/case-system/parties/parties.ts` `sideWordsOf` (`:587`).

What should own it is the owner's decision. One function, read everywhere, that returns only "bringing" / "responding"
from the start answer first and normalises every other word. The likely home is the case file
(`caseFile.ts` `respondsToTheCase` / `bringsTheCase`, with the slot normalised and `sideFromParts` folded in). The
words would come only from `sideWordsOf`. Disagreement 1 also needs a decision on how a plaintiff served with a
Defendant's Claim answers the start questions.

## Not checked

- `tests/`, `scripts/` and docs, beyond the acceptance rule named above.
- Every claim type's text for side-specific sentences. Only the two defendant-side files (row 118) and
  `defendantViews.json` (through `roleView.ts`) were looked at.
- Each `appliesWhen` line in `questionBank.ts` (`:231`-`738`) and each role line in `educationTopics.ts`
  (`:193`-`342`). They are listed as ranges.
- Each Civil and Family stage-map id that implies a side. They are covered by row 19 as a group.
- Live data: whether any saved case has a side slot holding "plaintiff" / "applicant" (disagreement 2). That needs a
  read-only count on staging. Not run.
- What the AI actually returns at run time (rows 15, 16, 127 to 130).
- Whether anything outside `app/` calls `/api/case/resolve-stage` (row 64).
- The older static guide pages (`app/small-claims/page.tsx:34`, `app/civil/page.tsx:50`, `app/claims/[id]/page.tsx:90`).
  They name sides in general, not the person's.

## Changed site files

Kept up to date as the branch changes (a check fails when a changed file is not named here):

- `src/lib/case-system/caseFile/side.ts` (new)
- `src/lib/case-system/caseFile/caseFile.ts`
- `src/lib/case-system/caseFile/caseFileOfMaster.ts`
- `src/lib/case-system/caseRecord.ts`
- `app/builder/_components/respondingSide.ts`
- `app/builder/page.tsx`
- `app/cases/[id]/layout.tsx`
- `src/lib/case-system/situation/situation.ts`
- `app/_components/SituationQuestions.tsx`
- `app/api/workspace/exhibit-book/route.ts`
- `app/builder/_components/respondingSide.ts`
- `src/lib/case-system/caseFile/caseFileOfMaster.ts`
- `app/api/assistant/law/route.ts`
- `app/api/case/strategy/route.ts`
- `app/api/intake/sourced-questions/route.ts`
- `src/lib/case-system/caseFile/aiCaseContext.ts`
- `src/lib/case-system/caseFile/situationHeld.ts`
- `app/_components/StrategyPanel.tsx`
- `app/builder/_components/CourtAssistantChat.tsx`
- `app/builder/_components/IntelligenceOverviewPanel.tsx`
- `src/lib/case-system/copy/caseWords.ts`
- `src/lib/case-system/forms/applicabilitySuggestions.ts`
- `src/lib/case-system/caseReview/caseReview.ts`
- `src/lib/case-system/intakeReview.ts`
- `src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts`
- `app/builder/_components/proposalCard.ts`
- `src/lib/case-system/intelligence/narrativePrefill.ts`
- `app/builder/_components/StageAnswerPanel.tsx`
- `src/lib/case-system/retrieval/strategy.ts`
- `src/lib/case-system/caseFile/sideWords.ts` (new)
- `src/lib/case-system/parties/parties.ts`
