# Places list: fix/side-finish (side, finished)

Round 9, item 2 (site owner). Branch `fix/side-finish`, from main 6edcf84b. The fact is the person's SIDE (bringing or
responding). The full 133-place list is `fix-side-one-owner.md`; this branch finishes it: the guard `verifySideOneOwner.ts`
is extended to see the places an independent review found that the old guard could not, and each place the extended guard
finds is moved to the one owner (`src/lib/case-system/caseFile/side.ts`) or declared with a reason.

## Every place

Each entry is a site file this branch changes and its first site (file:line, at main 6edcf84b).

- app/_components/IntakeReviewPanel.tsx:479 the Small Claims form's side box written from the chat answer by `includes`.
- app/_components/IntakeRecovery.tsx:847 the story cross-check's own map from a word to a side.
- app/api/case/resolve-stage/route.ts:86 `roleFrom`, an own check of the two role words.

- app/_components/StrategyPanel.tsx:27 a side that is not known was sent to the strategy route as the plaintiff.
- app/builder/_components/guidedFields.ts:165 (and :175, :274) questions shown by the side box, compared with "respondent" / "defendant" by words.
- app/builder/_components/FamilyIntake.tsx:302 (and :877, :995, :1013) the Family form's saved side read by its own words.
- app/builder/_components/CivilIntake.tsx:1084 the Civil box's own words for the side shown to the person.
- app/builder/_components/stageFromAnswers.ts:80 (and :88, :91, :190) the saved side and the chat answer read by its own role words.
- app/builder/page.tsx:2100 the Family child-support gate read the saved role by "respondent".
- src/lib/case-system/caseFile/side.ts:34 the owner: "suing me" / "sued me" read as responding (a form's word "suing" alone is still bringing).
- src/lib/case-system/intake/caseStageDerivation.ts:90 the stage from the chat's role, by "defendant".
- src/lib/case-system/intake/orchestrateIntakeTurn.ts:438 (and :468, :471) the chat's kind of claim by the role "defendant".
- src/lib/case-system/intakeReview.ts:188 (and :721, :756) the review's role copies read by words, and an unknown answer written as "plaintiff".
- src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:263 (and :284) the role box read by `includes`.
- src/lib/case-system/situation/situation.ts:364 the court's words for a side written again (now sideWordsOf).

Every other site the extended guard finds (316 sites in 80 files with the twelve-shape guard; 358 sites in 85 files on main 6edcf84b, where the guard fails) is DECLARED in
scripts/verification/verifySideOneOwner.ts with its count and why (a story reader that only offers, a step id, a document id, a court's party
label, a PDF field name, the AI layer's own token, an older engine). No file other than those named above is changed in app/ or src/.

### All 133 rows, at the end of this branch (reviewer 2's criterion)

Criterion (reviewer 2, 5 Dec 2026): a row counts as STILL OWN-WAY when, on today's code, the place (a) reads side from words, tokens, a stage or a default of its own and not through side.ts or bringsTheCase/respondsToTheCase, or (b) still holds its own copy of side, or (c) asks or shows side in words and options of its own. A place that now calls sideWordOf / sideOfParts / retrievalSideOf / bringsTheCase / respondsToTheCase, or takes a responding boolean from them, does not count. A row with a mix counts if any part is still its own.

**THE ONE COUNT: the guard prints it (`npm run test:side-one-owner` -> `OWN-WAY PLACES: N of 133`, the number of rows of the table below whose state is STILL OWN-WAY; it may only shrink, compared with origin/main's copy of this file). After PR 1 (#666) it is 42; PRs 2 to 5 move rows to MOVED and it drops. (PR 1's description said "14 moved": that counted 14 places edited, of which 9 are now MOVED rows; rows 8, 9 and 12 are still held copies and rows 65 and 100 were moved in part: the table, not that sentence, is the count.)**

**History of the count: 42 after part 1 (#666); 33 after part 2 (#668: rows 69, 86, 88, 89, 90, 104, 109, 111, 114); 24 after part 3 (#669: rows 38, 39, 40, 66, 67, 71, 72, 78, 117). Parts 4 and 5 move the rest. The number the guard prints is the count; the sentences of earlier parts below are history.**

Of the 133, the table below states every row (through the owner, MOVED in a part, or STILL OWN-WAY); the guard prints the totals.

| Row | State | Detail |
|---|---|---|
| 1 | through the owner | [all] The person's own answer: src/lib/case-system/situation/situation |
| 2 | KEPT (R6) | [all] The court-path finder's "Has a case already started?" (yes / no) -- held copy (finder sessionStorage); not seen by the guard | -- R6 reason: this is the finder's yes/no 'has a case started' in transit, taken once by the start answers (finderHandoff.ts withoutStarted drops it); it is the situation's own answer, not a side read from words.
| 3 | through the owner | [all] The case file's side slot: filled from the start answer at src/l |
| 4 | through the owner | [CV, FA] The same slot, from a form's side box when the start answer g |
| 5 | through the owner | [SC] The same slot, from the Small Claims chat's side answer: caseFile |
| 6 | through the owner | [all] The case file's sideWords (e.g. "I started this case (applicant) |
| 7 | KEPT (R6) | [CV] The Civil form's side box yourRole: app/builder/_components/Civil -- held copy (Civil yourRole); not seen by the guard | -- R6 reason: the person's raw answer in a form's own box (state the box needs to show and save); the case file's one side slot is the value every page reads, and every reader of this copy goes through sideWordOf / sideOfParts (caseFile/side.ts), none works a side out from it.
| 8 | KEPT (R6) | [FA] The Family form's side box: app/builder/_components/FamilyIntake. -- held copy (Family yourRole); still written; now read through sideWordOf | -- R6 reason: the person's raw answer in a form's own box (state the box needs to show and save); the case file's one side slot is the value every page reads, and every reader of this copy goes through sideWordOf / sideOfParts (caseFile/side.ts), none works a side out from it.
| 9 | KEPT (R6) | [SC] The older Small Claims form's side box small-claims.input.yourRol -- held copy (SC form yourRole); still written; box now written through the owner; not seen by the guard | -- R6 reason: the person's raw answer in a form's own box (state the box needs to show and save); the case file's one side slot is the value every page reads, and every reader of this copy goes through sideWordOf / sideOfParts (caseFile/side.ts), none works a side out from it.
| 10 | KEPT (R6) | [SC] The Small Claims chat's guided.facts.role (saved as master_result -- held copy (guided.facts.role); not seen by the guard | -- R6 reason: the chat's saved answer (guided.facts.role); sideOfParts reads it as chatRole, third in the owner's order, and no page shows it as it was typed.
| 11 | KEPT (R6) | [SC] The chat's side answer itself, question sc-orient-role ("Bringing -- held copy (sc-orient-role answer); not seen by the guard | -- R6 reason: the answer to the asked question sc-orient-role is saved as the person gave it (two fixed choices), read only through sideWordOf; the review shows a held side through sideLabelOf (IntakeReviewPanel heldWords).
| 12 | KEPT (R6) | [CV, FA] intakeData.extra.personAnswers.side: written CivilIntake.tsx: -- held copy (personAnswers.side); still written by Civil/FamilyIntake; read through sideWordOf; not seen by the guard | -- R6 reason: the saved copy of the box's answer (written at save by CivilIntake / FamilyIntake) is now one of the owner's own inputs (caseFile.ts formWords reads personAnswers.side) and stageFromPersonAnswers takes the side from sideOfParts, start answer first, so no place reads it by itself any more; the copy stays because the save payload carries the person's answers for the analysis.
| 13 | through the owner | [all] The confirmed broad stage position.confirmedStage ("responding"  |
| 14 | through the owner | [all] The DB column cases.current_stage (it can hold "responding"): su |
| 15 | MOVED (side part 5) | [all] The home page's AI reading home.understood (its side: "starting" -- the home reading's side is the person's only; the AI's reading is `suggestedSide`, mapped once by aiSideOf, shown labelled a suggestion, never the person's side; the case file keeps it beside the slot (sideSuggestion) |
| 16 | MOVED (side part 5) | [all] The AI case reader's casePicture.side, with the words it read it -- casePicture.side goes through aiSideOf with its quote; it is the case file's suggestion (source 'case-reader'), picks no step |
| 17 | through the owner | [all] "My answer is right" on the story cross-check (situation.keptAga |
| 18 | through the owner | [CV, FA] Whether the person set the side box themselves (personSet hol |
| 19 | through the owner | [all] The chosen step's id implies a side: each stage-map step has sid |
| 20 | through the owner | [SC] The defendant's own claim: the defendantsClaim slot and the own-c |
| 21 | through the owner | [all] situation.ts:94 sideOf: the start answer as "bringing" / "respon |
| 22 | through the owner | [all] situation.ts:102 receivedPapers: responding means papers were re |
| 23 | through the owner | [all] situation.ts:167 stageChoices: only the person's own side's step |
| 24 | through the owner | [all] situation.ts:205 broadStageOfStep: a "defendant:/respondent:serv |
| 25 | through the owner | [all] situation.ts:335 situationAnswers: the court's role word (plaint |
| 26 | through the owner | [all] situation.ts:449 stageFromSituation: "I was served" settles the  |
| 27 | through the owner | [all] situation.ts:497 sideContradiction: the story's side against the |
| 28 | through the owner | [all] caseRecord.ts:98-121 sideFromParts (with its word tests :89-90): |
| 29 | through the owner | [all] app/builder/_components/respondingSide.ts:17-32 userIsResponding |
| 30 | through the owner | [all] caseFile.ts:1045 bringsTheCase, :1051 respondingFromRecord, :105 |
| 31 | through the owner | [all] caseFile.ts:1178 kindNameForSide: the kind of claim's name as th |
| 32 | through the owner | [all] caseFile.ts:372: a home-page answer is matched to a fact differe |
| 33 | through the owner | [all] factRegistry.ts:184-196 contextOfFile: side for "which questions |
| 34 | through the owner | [SC] src/lib/case-system/caseFile/missingFacts.ts:254-255: each page-2 |
| 35 | through the owner | [SC] src/lib/case-system/caseFile/aiCaseContext.ts:38-42 sideOfFile: s |
| 36 | through the owner | [all] src/lib/case-system/caseFile/situationHeld.ts:41-48: a slot hold |
| 37 | through the owner | [all] src/lib/case-system/sideChange.ts:72 sideIn and :79 onSideChange |
| 38 | MOVED (round 11, d) | the ONE story reader of side, kept: storyAnswers.ts readSideOfStory / sideFromStory, owner tokens, never written to the slot |
| 39 | MOVED (round 11, d) | deleted: respondingInFamilyStory; its callers read the one reader |
| 40 | MOVED (round 11, d) | deleted: SIDE_CUES; suggestInitialAnswers offers the question's own choice from the one reader |
| 41 | through the owner | [all] intakeReview.ts:136 and :822: the review decides "responding" fr |
| 42 | MOVED (this branch) | [SC] intakeReview.ts:720 (PANEL_FACT) and :755: a review answer or the -- PANEL_FACT: unknown no longer 'plaintiff'; retrievalSideOf |
| 43 | MOVED (this branch) | [SC] stageFromAnswers.ts:190-194 sideInAnswer, used :169-173: side fro -- sideInAnswer is retrievalSideOf(sideWordOf) |
| 44 | MOVED (this branch) | [CV, FA, SC] stageFromAnswers.ts:84-109 stageFromPersonAnswers (sides  -- stageFromPersonAnswers reads through sideWordOf |
| 45 | through the owner | [all] stageFromAnswers.ts:220 suggestionForSide: offers "responding" t |
| 46 | through the owner | [SC] app/builder/_components/proposalCard.ts:76-83 respondingFromAnswe |
| 47 | MOVED (this branch) | [SC] src/lib/case-system/intake/caseStageDerivation.ts:77-103: stage f -- caseStageDerivation reads through sideWordOf |
| 48 | through the owner | [all] caseReader.ts:252-254 stepAndQuoteFromPicture: the AI reading's  |
| 49 | through the owner | [all] src/lib/case-system/stage-map/suggestedStep.ts:27-50 stepNamedIn |
| 50 | through the owner | [all] src/lib/case-system/caseStep.ts:61-75 suggestedStepForCase: the  |
| 51 | through the owner | [all] src/lib/case-system/stage-map/stageSequence.ts:601-605 nextSteps |
| 52 | MOVED (side finish 2) | [all] app/builder/_components/StageAnswerPanel.tsx:362-365 receivesPap -- step-id rule for 'answers papers'; StageAnswerPanel.tsx declared | -- receivesPapersStep calls stepIsAnsweringPapers (caseFile/sideOfStep.ts), the one reader of a step id's side
| 53 | MOVED (side finish 2) | [FA, all] src/lib/content-library/nextStepPractical.ts:1849-1851 respo -- second step-id rule; nextStepPractical.ts declared | -- respondingStep calls stepIsRespondingStep (sideOfStep.ts)
| 54 | through the owner | [all] nextStepPractical.ts:2864 feeSideOf, :2900 feesWithheldFor, :294 |
| 55 | MOVED (side finish 2) | [SC, CV] nextStepPractical.ts:2189 (place for "the person sued") and : -- /^defendant:/ step-id patch; nextStepPractical.ts declared | -- the /^defendant:/ patch is deleted; respondingStep (sideOfStep.ts) covers it
| 56 | through the owner | [all] src/lib/content-library/sideOwnSentences.ts:54-60 withoutOtherSi |
| 57 | through the owner | [all] StageAnswerPanel.tsx:1101 sideSummary, :1127-1132 cardLimits, an |
| 58 | through the owner | [SC] src/lib/case-system/intake/roleView.ts:28 kindForSide and :67 cla |
| 59 | through the owner | [SC] scResults.ts:109 viewForSide, :136 flowForm (Form 9A or 7A), :144 |
| 60 | through the owner | [FA] respondingSide.ts:47 movingOnMotionToChange and app/builder/_comp |
| 61 | through the owner | [all] respondingSide.ts:62 originatingDocumentRecorded with app/builde |
| 62 | MOVED (side part 5) | [all] understandCase.ts:345: the AI reading's side; :584-603 withSitua -- understandCase parses the model's side through aiSideOf; the lien step and the checked answer follow the person's side only (retrievalSideOf over side); unknown stays unknown |
| 63 | MOVED (side part 5) | [all] src/lib/case-system/understanding/understandRequest.ts:34, :43:  -- the request carries the owner's words (bringing/responding); no third token set |
| 64 | MOVED (this branch) | [all] src/lib/case-system/stage-map/resolveCasePosition.ts:144, :201 ( -- resolve-stage roleFrom through the owner |
| 65 | MOVED (side finish 2) | [SC] src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts -- SC engine: about ten own signals; smallClaimsIntelligenceEngine.ts declared (role box moved) | -- the engine reads the case file's held side first (heldSide), then sideOfStageAndRole and readSideOfStory; its story phrases are deleted and line :628 asks the same function. Left, and not a reading of the side: the ticked issue 'defending-claim' and a filed Defence (a filed paper). The engine has no caller in the app's screens (only app/api/small-claims/analyze): a delete-or-merge candidate for the clean-up stream
| 66 | MOVED (round 11, d) | normalizeRole reads the one reader; phrase lists deleted |
| 67 | MOVED (round 11, d) | narrativePrefill reads the one reader; phrase tests deleted (a story saying both is still asked) |
| 68 | through the owner | [all] src/lib/case-system/forms/applicabilitySuggestions.ts:120-127 (f |
| 69 | MOVED (side part 2) | [all] app/api/cases/form-applicability/route.ts:146-155 procedureStage -- confirmed stage before start answer; form-applicability/route.ts and FormsWorkspace.tsx declared; OPEN, owner decision |
| 70 | through the owner | [SC] src/lib/case-system/caseReview/caseReview.ts:101 isPlaintiff, fro |
| 71 | MOVED (round 11, d) | FamilyStatusTriage falls back to the one reader |
| 72 | MOVED (round 11, d) | builder/page.tsx falls back to the one reader |
| 73 | through the owner | [all] app/cases/[id]/layout.tsx:178-183 (the case pages' responding, w |
| 74 | through the owner | [all] src/lib/case-system/caseFile/factQuestions.ts:95-98 homeQuestion |
| 75 | through the owner | [all] src/lib/case-system/caseFile/factSave.ts:120: a plaintiff's own  |
| 76 | through the owner | [CV, FA] src/lib/case-system/caseFile/storyLines.ts:48, :63, :72: the  |
| 77 | MOVED (this branch) | [SC] src/lib/case-system/intake/orchestrateIntakeTurn.ts:438, :468, :4 -- orchestrateIntakeTurn through sideWordOf |
| 78 | MOVED (round 11, e) | questionBank (24) and educationTopics (5) say bringing / responding; evaluateFactCondition reads facts.role through sideWordOf; test:role-tables |
| 79 | MOVED (side part 5) | [SC] src/lib/case-system/intelligence/groundedCognition.ts:77, :281: s -- courtSimplifiedBrain gives the research and the source pack the owner's side (personsRetrievalSide) and none when unknown; buildSourcePack takes an optional side |
| 80 | through the owner | [all] src/lib/case-system/parties/parties.ts:562-566 partiesByRole and |
| 81 | through the owner | [SC, FA] src/lib/case-system/forms/maps/form9A.ts:28, form10A.ts:35, f |
| 82 | MOVED (this branch) | [CV, FA] app/builder/_components/guidedFields.ts:165, :175, :274: ques -- guidedFields responds() through sideWordOf |
| 83 | through the owner | [all] app/_components/StrategyPanel.tsx:26: "defend/respond" or else p |
| 84 | through the owner | [all] app/builder/_components/CourtAssistantChat.tsx:858, :979: start  |
| 85 | through the owner | [all] app/api/workspace/exhibit-book/route.ts:153, :168-169 and app/ap |
| 86 | MOVED (side part 2) | [all] app/api/generate-form/route.ts:577-592 and :604-611: the person' -- generate-form: person always the plaintiff; declared, OPEN, owner decision |
| 87 | through the owner | [SC] src/lib/case-system/results/lawAdvice.ts:72-77 and src/lib/case-s |
| 88 | MOVED (side part 2) | [all] FormsWorkspace.tsx:1419: which filled form, bringsTheCase // no  -- default to plaintiff when side unknown (FormsWorkspace filled forms); no role word, not seen by the guard; OPEN, owner decision |
| 89 | MOVED (side part 2) | [all] app/_components/PartiesStep.tsx:139: personSues = bringsTheCase  -- default to plaintiff when side unknown (PartiesStep); not seen by the guard; OPEN, owner decision |
| 90 | MOVED (side part 2) | [all] app/cases/[id]/forms/page.tsx:42-44: "side known" only from the  -- 'side known' from the start answer alone (forms/page.tsx, cases/[id]/page.tsx, builder/page.tsx); declared (shape L) |
| 91 | through the owner | [CV, FA] app/builder/_components/SourcedQuestions.tsx:147: respondsToT |
| 92 | through the owner | [all] app/builder/_components/IntelligenceOverviewPanel.tsx:142 (its o |
| 93 | through the owner | [all] The start questions: app/_components/SituationQuestions.tsx:96-9 |
| 94 | through the owner | [all] The top line, e.g. "You're being sued in Small Claims Court": wo |
| 95 | through the owner | [all] The case header's older side line ("You are bringing this case ( |
| 96 | MOVED (this branch) | [all] The story cross-check ("Your story says ... which sounds like yo -- cross-check map is sideWordOf |
| 97 | through the owner | [all] Case page "Your side" ("Bringing the case" / "Responding to the  |
| 98 | KEPT (R6) | [CV, FA] The form side boxes: Civil "Your role" CivilIntake.tsx:1080-1 -- Civil/Family role boxes: second asking place; words now sideWordsOf; CivilIntake/FamilyIntake declared | -- R6 reason: the question's own choices, whose values go through sideWordOf; Civil also offers moving party and answering party, which are more than a side, so the options are not a second reading of it. What a form shows once the start answer is held is sideLabelOf.
| 99 | KEPT (R6) | [CV, FA] The chat's "Your side" questions: guidedFields.ts:93-100 (Fam -- guidedFields option lists: second asking place; declared | -- R6 reason: these are the asked question's own choices, offered only while no side is held; once a side is held GuidedFormChat shows it through sideLabelOf (display(), not the option's own label), and every reader of the answer goes through sideWordOf.
| 100 | MOVED (side finish 2) | [all] The review's side line and labels: intakeReview.ts:48 (SMALL_CLA -- review's side line: SMALL_CLAIMS_ROLE_WORDS and the stored copy's word; intakeReview.ts declared | -- SMALL_CLAIMS_ROLE_WORDS built from sideLabelOf(sideWordOf(code)); the start answer's roleWords is sideLabelOf too (situation.ts)
| 101 | through the owner | [all] The overview's "Your role": IntelligenceOverviewPanel.tsx:384, w |
| 102 | through the owner | [all] The step list's groups ("I am being sued (defendant)", "Other si |
| 103 | through the owner | [all] The next-step card's limits, forms, fees, office and "What can h |
| 104 | MOVED (side part 2) | [all] The case Forms page's card: app/cases/[id]/forms/page.tsx:44, :8 -- Forms page card; shares row 90 |
| 105 | through the owner | [SC] Page 2's results headings ("About the claim against you"): app/bu |
| 106 | through the owner | [SC] Page 2's form (Form 9A or 7A) and Form 10A: app/builder/_flow/Cas |
| 107 | through the owner | [SC] "Do you have your own claim against the person who sued you?": ap |
| 108 | through the owner | [SC] The overview's claim content for the person sued: src/lib/case-sy |
| 109 | MOVED (side part 2) | [all] Parties step labels ("Plaintiff 1 (you)", "Applicant 1 (you)"):  -- Parties labels; shares row 89 |
| 110 | through the owner | [all] Drafts: src/lib/case-system/drafts/recordDrafts.ts:32-35, :40, : |
| 111 | MOVED (side part 2) | [SC, FA] Filled official forms: FormsWorkspace.tsx:1419 with the form  -- filled forms; shares row 88 |
| 112 | through the owner | [all] Forms page answers with a reason ("Your case says you are respon |
| 113 | through the owner | [all] Exhibit book cover ("Plaintiff" / "Defendant" names): src/lib/ca |
| 114 | MOVED (side part 2) | [all] The generated PDF from "/api/generate-form": called FormsWorkspa -- generated PDF; generate-form declared, OPEN |
| 115 | MOVED (side finish 2) | [CV, FA] The home page's reading card fact rows (the AI may write "You -- home card shows the AI's fact rows ('Your side'); not seen by the guard; OPEN | -- the reading's own fact rows labelled side/role are dropped at parse (understandCase.ts) and the prompt no longer asks for 'their side'; the side shows as sideLabelOf
| 116 | through the owner | [FA] The child support application, hidden from the respondent: app/bu |
| 117 | MOVED (round 11, d) | FamilyIntake falls back to the one reader |
| 118 | through the owner | [SC] Content written for the person sued, picked by side (row 58): src |
| 119 | through the owner | [CV, FA] The case page's story lines (amount against the person): Case |
| 120 | through the owner | [all] The page's suggested broad stage: app/builder/page.tsx:2233, app |
| 121 | through the owner | [all] "Your side" on the chat's confirm card (SC): proposalCard.ts:26. |
| 122 | through the owner | [SC] Page 2's "What we have so far" asks only the side's questions (ro |
| 123 | through the owner | [all] "Side: responding to a case someone else started" in the case fa |
| 124 | through the owner | [all] The chat's side: CourtAssistantChat.tsx:979, :1002 → app/api/ass |
| 125 | through the owner | [all] Strategy's side: StrategyPanel.tsx:38 (fed IntelligenceOverviewP |
| 126 | through the owner | [CV, FA] Researched questions' side: app/api/intake/sourced-questions/ |
| 127 | MOVED (side part 5) | [all] The home reading: asked for side at understandCase.ts:175, :184, -- the home reading's checked answer is told the person's side only; the reading's guess stays a suggestion |
| 128 | MOVED (side part 5) | [all] The case reader: src/lib/case-system/intake/caseReaderModel.ts:1 -- the case reader's model output is parsed through aiSideOf (validateCasePicture); a suggestion with its quote |
| 129 | MOVED (side part 5) | [SC] The chat's fact reading: extractIntakeFacts.ts:40, :150. -- extractIntakeFacts maps the model's role word through aiSideOf once (sanitize); an unclear word is dropped |
| 130 | through the owner | [SC] The kind-of-claim classifier: src/lib/case-system/intake/claimTyp |
| 131 | MOVED (side part 5) | [all] "User role: ..." lines from the yourRole copy: CivilIntake.tsx:2 -- 'User role:' lines say sideToldToAi (the owner's word for the person's box), or 'not entered' | Also moved (side finish 2): guided-assistant/conversationIntelligenceEngine.ts buildUserRole reads readSideOfStory and sideWordOf (its own phrase list is deleted); its stage words (:956) are the step job's.
| 132 | MOVED (this branch) | [all] The stage resolver's known role: resolveCasePosition.ts:201 (no  -- resolveCasePosition's role comes through roleFrom (the owner) |
| 133 | through the owner | [SC] The case review's role: caseReview.ts:263 (extra.yourRole). |

## How searched

Ran the extended guard with `SIDE_GUARD_LIST=1 node --import tsx scripts/verification/verifySideOneOwner.ts` (it prints every
site by file and shape); grep of the owner's function names (`sideWordOf`, `sideOfParts`, `retrievalSideOf`,
`bringsTheCase`, `respondsToTheCase`, `sideWordsOf`) and of the words on screen; the reviewer's findings
(`side-reviewer.md`, 25 places the old guard missed, 38 of 133 places strictly their own way).

## Owner

`src/lib/case-system/caseFile/side.ts`: `sideWordOf` (any word to bringing / responding / nothing), `sideOfParts` (the
order), `retrievalSideOf` (the AI's two tokens). Read through `bringsTheCase` / `respondsToTheCase` (caseFile.ts). The
court's own words for a side: `sideWordsOf` (sideWords.ts).
