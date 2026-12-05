# Places list: kind of claim

Written before any fix, from a read-only search of `main` at 919e1286 (4 Dec 2026). No code was changed. Line numbers
were checked against that commit. "SC" = Small Claims, "CV" = Civil (Superior Court), "FA" = Family. "Suing" = the
person bringing the case; "sued" = the person responding.

## The fact

What the case is about: its kind of claim. In SC it is one entry from the Small Claims catalogue (an `sc-claim-...` id,
such as "Unpaid debt or non-payment for services"). In CV and FA it is the list of issues the person ticked on the form
("Contract / agreement dispute", "Child support"). This list covers how the kind is chosen (the AI reading of the story,
the story's own words, the kind question, the person's pick), every name it is shown by, and everything that changes
with it: which questions are asked, which checklist items, notes, deadlines and points appear, which notice step the
next-step card puts first, and what the AI is told.

## Every place

There are **95 places**: 22 stored, 43 worked out, 19 shown and 11 given to the AI. A place marked "dormant" exists in
the code, but no page reaches it today.

### Stored (22)

1. The case file's kind slot: `src/lib/case-system/caseFile/slotFacts.ts:4` (`claimKind`). This is the one slot. It
   holds an `sc-claim-...` id, an SC category word, "not-sure", or a CV/FA list of issue codes. All three courts.
2. The site's own suggestion, not yet the person's: `src/lib/case-system/caseFile/caseFile.ts:110`
   (`claimKindProposal`). SC.
3. The kinds the AI reading said fit: `caseFile.ts:117` (`kindsThatFit`). Offered first on page 1. SC.
4. The story's words a ticked suggestion was shown with: `caseFile.ts:125` (`claimKindQuote`). SC.
5. The old chat's AI suggestion waiting for "That's right": `caseFile.ts:133` (`claimKindPending`). SC, older cases.
6. Kinds the person turned down or removed: `caseFile.ts:135` (`claimKindRemoved`). SC.
7. The case page's pick, saved with the case position: `src/lib/case-system/casePosition.ts:87` (`claimKind`) and
   `:89` (`claimKindAt`). Allowed values: `:99`. Written at `:275-278`, through `app/api/cases/position/route.ts:83`.
   Stored in `master_result.position`. SC.
8. Page 1's answer: the checkpoint's `builder.initialAnswers["sc-orient-dispute-category"]`, read at `caseFile.ts:459`.
   Page 1's drop-down writes an `sc-claim-...` id there. The older review, the story suggestion and "Change" write a
   category word under the **same key** (see Disagreement 1). SC.
9. The old guided chat's match: checkpoint `guided.matchedClaimType`, read at `caseFile.ts:443-450`. Emptied by the
   side change (`src/lib/case-system/sideChange.ts:110-123`) and when the story changes
   (`src/lib/case-system/storyBasis.ts:253-258`). SC, older cases.
10. The old chat's open suggestion and the kinds it turned down: `guided.pendingSuggestion` and
    `guided.rejectedSuggestionIds`, read at `caseFile.ts:452-455`. SC, older cases.
11. The old chat's category code: `guided.facts.disputeCategory`, read at `caseFile.ts:436`. Its typed answers
    (`guided.earlierAnswers`) are read at `:419-422`. SC, older cases.
12. "Not quite" kept by the case file itself: section `turnedDown.claimKind`, read at `caseFile.ts:580`, written by
    `withTurnedDown` at `:915`. SC.
13. The fact record and the change record for `claimKind`: `cases.master_result.intakeCheckpoint.sections.caseFile`
    (`src/lib/case-system/caseFile/factRecord.ts:4-9`), applied last by `applyChanges` (`caseFile.ts:929`). All courts.
14. The older analysis copy: `master_result.intakeData.extra.confirmedClaimTypeId`, `claimTypeUserConfirmed` and
    `claimTypeQuote`, read as a fallback at `caseFile.ts:504-511`. SC, cases from before 29 Oct.
15. The issues in the analysis copy: `intakeData.extra.issues`, read as a fallback at `caseFile.ts:515`. Still written
    by `app/builder/_components/CivilIntake.tsx:308`. Read directly by the builder at `app/builder/page.tsx:2079` and
    `:2312`. CV, FA.
16. The form's own issue lists: CV `civil.input.issues` (`CivilIntake.tsx:152`, set at `:916` and `:1138`) and FA
    `family.issues` (`app/builder/_components/FamilyIntake.tsx:320`). Read into the slot at `caseFile.ts:409`.
17. The AI reading's output: `home.understood.understanding.kinds`, read at
    `src/lib/case-system/flow/storyStated.ts:194-196`, kept as `kindsThatFit` at `:172`. SC.
18. The analysis engines' issue labels: `master_result.intakeAnalysis` `detectedClaimTypes`, `detectedIssues` and
    `legalIssues`. SC at `src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:671` and `:743`; CV at
    `CivilIntake.tsx:458-461`.
19. The older saved copy of the guided answers: `master_result.intakeAnswers`, read at `caseFile.ts:546-553`. Its kind
    answer is skipped once a checkpoint exists (`:553`). SC.
20. The element map built for the confirmed kind: checkpoint `flow.elementStates`, written at
    `app/builder/_flow/CaseQuestions.tsx:94`. SC.
21. Browser copies: unsent position saves, which include the case page's kind pick
    (`src/lib/case-system/storage/pendingPositionSaves.ts:66`); the builder draft
    (`src/lib/case-system/builderDraftStorage.ts:79`); the guest checkpoint copy
    (`src/lib/case-system/intakeCheckpoint.ts:140`).
22. Database columns: **none**. The kind exists only inside the `cases.master_result` JSON. A search of
    `supabase/migrations/` found no column for a claim type or claim kind.

### Worked out (43)

The one owner and its parts:

23. **`claimKindOf`, the one owner**: `caseFile.ts:1191`. It gives the kind, its name, its source ("person-said",
    "confirmed" or "route-implied") and any proposal. For SC it reads the story only to make a proposal (`:1217-1231`).
    It does not check the "confirmed" flag.
24. `claimKindLine`: `caseFile.ts:1351`. It picks the label: "Kind of claim you chose", "Kind of claim you confirmed",
    "Kind of dispute (from what you picked)", "Kind of dispute (your answer)" (`:1353`) or "Kind of claim this matches"
    (`:1356`).
25. The name by side: `kindName` at `caseFile.ts:1172` and `kindNameForSide` at `:1178`. The sued person gets the
    defence view's name.
26. The side's view: `src/lib/case-system/intake/roleView.ts:28` (`kindForSide`), `:37` (`kindNameForSide`, a second
    copy of item 25) and `:67` (`claimTypeForSide`). The data is in `src/lib/case-system/intake/defendantViews.json`.
27. The category words and the one category that names a kind: `DISPUTE_CATEGORY_WORDS` at `caseFile.ts:277`,
    `DISPUTE_KIND` at `:1128`, and `heldKindId` at `:921`.
28. The answers that lead to no kind, with the reason for each: `ANSWERS_WITH_NO_KIND` at `caseFile.ts:1147` (SC 10,
    CV 27, FA 14).
29. `kindForAnalysis` (the kind, else the proposal): `caseFile.ts:1086`. `analysisClaimType` at `:1090` has no caller.
    `claimKindAnswer` at `:1095`.
30. The newest change wins, except that a case-page pick saved later wins over it: `caseFile.ts:935`. A removed kind is
    never proposed again: `:953`.
31. For a saved case: `claimKindOfMaster` at `src/lib/case-system/caseFile/caseFileOfMaster.ts:66`.
32. The case record: `readCaseRecord` at `src/lib/case-system/caseRecord.ts:141` and `:169` (`claimTypeId`,
    `claimKind`).
33. The AI context: `claimKindAiContext` at `src/lib/case-system/caseFile/aiCaseContext.ts:46` and
    `researchCaseContext` at `:106`. `classifyClaimTypeBody` at `:66` has no caller (its route was deleted). Its own
    name lookup is at `:36`.

Other readers of "the confirmed kind":

34. `confirmedKind`, which needs the confirmed flag: `src/lib/case-system/applicability/catalogueConditions.ts:51`.
    Every checklist item's own condition uses it (`verdictOf`, `:77`). SC.
35. `confirmedKindOf` (SC kinds only) and `viewForSide`: `src/lib/case-system/results/scResults.ts:116` and `:109`.
36. `confirmedKindId`, its own copy: `src/lib/case-system/flow/elementMapForKind.ts:18-21`. The map is built at
    `:29-32`.
37. `caseFileKindWords`: `src/lib/case-system/caseFile/storyLines.ts:102-105`. It shows the catalogue name for the
    person suing, whatever the side.
38. `understoodKindWords`: `src/lib/case-system/flow/understoodLines.ts:21-23`. **No caller** (dead code).
39. Page 2's own name lookup: `src/lib/case-system/flow/reviewLines.ts:47`.
40. Page 1's list: `kindChoices` at `src/lib/case-system/flow/storyStated.ts:85` and `smallClaimsKinds` at `:76`. The
    AI reading's kinds come first; otherwise the whole catalogue, in catalogue order.
41. The AI reading's one kind, written as the person's answer: `onlyKindRead` at
    `src/lib/case-system/flow/storyAnswers.ts:26`. Added to the answers at `:44-46` and saved without a click by
    `CaseQuestions.tsx:83-87` (Disagreement 3).
42. Which questions apply by kind: `contextOfFile` at `src/lib/case-system/caseFile/factRegistry.ts:192` (its own
    confirmed check) and `kindIs` at `:57`. The rules at `:94-97` match "defamation" or "contractor" in the stored
    value.
43. The question bank's own kind conditions (`appliesWhen disputeCategory`):
    `src/lib/case-system/intake/questionBank.ts:249`, `:264`, `:674`, `:703`, `:845`. Read through `selectQuestions`
    by `src/lib/case-system/intakeReview.ts:705-716`. `PANEL_FACT` at `:721` makes only "personal-injury" from an
    answer, by finding "injury" in it.
44. The story's kind of claim (no AI): `kindFromStory` at `src/lib/case-system/intake/claimKind.ts:119`,
    `storyQuoteFor` at `:109`, `isKindOfClaim` at `:47`, `kindsOfClaim` at `:52`, `settledKindMatch` at `:134`, and the
    loan words at `:33` and `:38`.
45. `matchClaimType`: `src/lib/case-system/intake/claimTypeMatcher.ts:120`.
46. The AI classifier: `classifyClaimTypeWithAi` at `src/lib/case-system/intake/claimTypeAiClassifier.ts:122`. Called
    only by item 47. Dormant.
47. The guided chat's turn: `src/lib/case-system/intake/orchestrateIntakeTurn.ts:433` (match), `:438` (view by side)
    and `:471` (name by side). Served by `app/api/intake/guided-turn/route.ts:106`, which no page calls. Dormant.
48. The AI category from the story: `src/lib/case-system/intake/extractIntakeFacts.ts:41` and `:151` (11 codes), with
    the code rules at `:59` and `:66`. Called only from item 47. Dormant.
49. The AI reading's kinds: `kindCatalogueIds` at `src/lib/case-system/understanding/understandCase.ts:443`,
    `kindCatalogue` at `:447`, `validKinds` at `:452`, kept at `:348`. At most 5, SC only (`:163`).
50. The older review's story suggestion of a category word: `suggestInitialAnswers` at `intakeReview.ts:836-843`, with
    `SMALL_CLAIMS_KIND_CUES` at `:788` and `PLAINTIFF_WORDED_KINDS` at `:783`. `:842` builds a stand-in case file just to
    name the kind.
51. The CV and FA story readers: `kindsFromStory` at `app/builder/_components/storyAnswers.ts:827`, with
    `FAMILY_KIND_CUES` at `:846` and `CIVIL_KIND_CUES` at `:867`. Used by
    `src/lib/case-system/caseFile/storyReader.ts:203-204` and by `app/builder/_components/guidedFields.ts:124` (FA) and
    `:252` (CV).
52. The notice step the next-step card puts first: `suggestedNoticeStep` at
    `src/lib/case-system/claim-types/noticeStep.ts:41` and `noticeStepForCase` at `src/lib/case-system/caseStep.ts:50-54`.
    It takes `kindForAnalysis`, so a proposal counts. The builder's call is at `app/builder/page.tsx:2299-2301`.
53. The overview's checklist content: `buildClaimTypeOverviewContent` at
    `src/lib/case-system/intake/claimTypeOverviewContent.ts:141`. It reads the story itself when given no kind (`:169`)
    and the side's view at `:173`.
54. Rules that send a kind of claim to another place: `routesForConfirmedClaimType` at
    `src/lib/case-system/intake/jurisdictionRouteRelevance.ts:52`.
55. The AI's source pack: `buildSourcePack` at `src/lib/case-system/intelligence/groundedCognition.ts:173` (kind at
    `:193`, profiles at `:263-276`). Its own joined catalogue is at `:143`.
56. The analysis brain's catalogue claim: `src/lib/case-system/intelligence/courtSimplifiedBrain.ts:2262` and `:2603`.
57. The SC analysis engine's own category list and names: `smallClaimsIntelligenceEngine.ts:20` (`SmallClaimsIssue`, 14
    codes), `:215` (`issueLabel`) and `:594` (catalogue claim). Its route is dormant (item 93).
58. CV issues mapped to catalogue entries for the AI: `src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:269`
    (`CIVIL_ISSUE_LIBRARY`) and `:311`. Its own copy of the issue names is at `:104`.
59. FA issues mapped to catalogue entries for the AI:
    `src/lib/case-system/orchestration/familyIntakeCanonicalAdapter.ts:167` (`FAMILY_ISSUE_LIBRARY`) and `:199`.
60. FA engines that branch on the issues: `src/lib/case-system/familyAiIntakeNormalizer.ts:381`,
    `src/lib/case-system/familyFormRoutingEngine.ts:141`, `src/lib/case-system/familyWorkflowEngine.ts:112` and
    `src/lib/case-system/familyStrategyEngine.ts:234`.
61. The case review's kind check: `src/lib/case-system/caseReview/caseReview.ts:253` and `:276-277`, tested at `:177`.
62. Form questions by issue (CV, FA): `src/lib/case-system/forms/applicabilitySuggestions.ts:151`.
63. A position save written as a fact: `positionFactWrites` at `src/lib/case-system/caseFile/factSave.ts:113-114`.
64. Changing side empties the kind: `SIDE_FACTS` at `sideChange.ts:33`.
65. The guided route's education and remedy content: `src/lib/case-system/intake/claimGuidance.ts:68` and
    `src/lib/case-system/intake/educationTopics.ts:241`. Dormant (item 47 only).

### Shown (19)

66. Page 1's kind drop-down (SC, both sides): `app/builder/_flow/CaseQuestions.tsx:254`, list from `:127`. It shows the
    catalogue names written for the person suing. "Show all kinds of claim" is at `:266` (words at
    `src/lib/case-system/copy/flowCopy.ts:133`). The question's words are "What kind of dispute is this?"
    (`questionBank.ts:186`).
67. Page 2's "Kind of claim" line, with Change (SC): `app/builder/_flow/CaseTogether.tsx:136-138`, words from
    `reviewLines.ts:47`, label from `app/_components/ChangeAnswer.tsx:49`.
68. The "Change" choices for the kind: `ChangeAnswer.tsx:89-92`. CV: the 27 issues. FA: the 14 issues. SC: the **11
    category words** from `questionBank.ts:188`, not the catalogue kinds.
69. The results blocks (SC): `app/builder/_flow/ResultsBlocks.tsx:32` (`scResults`). Shown only for a confirmed
    catalogue kind. Otherwise `:53` shows `RESULTS_NO_KIND` (`flowCopy.ts:144`: "Choose the kind of claim on “Your
    case” to see what applies to it."). The headings "The law for this kind of claim" and "Rules about this kind of
    claim" are at `flowCopy.ts:111` and `:113`.
70. Page 2's evidence list and form choice by kind (SC): `CaseTogether.tsx:153` (`evidenceForRecord`) and `:162-165`.
71. The overview's kind line: `app/builder/_components/IntelligenceOverviewPanel.tsx:401-407`, with its label from
    item 24, "From your story: “…”" and "Use the suggestion" (`:602`). Its own lookup of the name it was just given is
    at `:187`. CV and FA at `:191`.
72. The overview's kind chooser: `IntelligenceOverviewPanel.tsx:410-414` ("Kind of claim") and `:636-639` ("Not sure
    yet: nothing in your story shows it. Which kind of claim is this?"). It lists all 178 kinds A to Z (`:620`) and
    saves to item 7 (`:625`). SC.
73. The overview's content by kind: evidence (`IntelligenceOverviewPanel.tsx:272`), points for the court (`:359`) and
    common defences (`:366`), all from `:201`.
74. The overview's "A rule that can affect where this kind of claim goes" (`IntelligenceOverviewPanel.tsx:525`), which
    says "Shown because of the kind of claim you chose / you confirmed / you gave / this matches" (`:527`). Filter at
    `:333`.
75. The overview's "Issues to review", from the engines' signals rather than the case file:
    `IntelligenceOverviewPanel.tsx:165` and `:435`.
76. The case page's overview (all courts): `app/cases/[id]/page.tsx:409`. The builder's overview (CV, FA):
    `app/builder/page.tsx:2321`.
77. The case page's "What we have so far" "Kind of claim": `app/cases/_components/CaseFilePanel.tsx:42` and `:85`.
    Drawn on `app/cases/[id]/page.tsx:213` and on the review-gate screen `app/cases/[id]/layout.tsx:265`.
78. The review list's held kind line: `app/_components/IntakeReviewPanel.tsx:344`, with the label "The kind of claim
    chosen in the questions" at `:46` and the story suggestions at `:288`. CV and FA, and an older SC case.
79. The form's issue pickers: CV "What issues may be involved?" at `CivilIntake.tsx:1131`; FA "What issues may exist?"
    at `FamilyIntake.tsx:1117`.
80. The FA child-support cards, shown when the issues include "child-support": `app/builder/page.tsx:2079` and
    `:2312`, read from the form's list (item 16) or the analysis copy (item 15).
81. The next-step card's notice step: `app/builder/_components/StageAnswerPanel.tsx:1530`, given by
    `app/builder/page.tsx:2299`, `app/cases/[id]/page.tsx:324` and `app/cases/[id]/forms/page.tsx:37`.
82. The case review's "You haven't confirmed what kind of claim this is, so the claim-specific checklists aren't shown
    yet.": `caseReview.ts:177-183`. SC.
83. The drafts page's "Your case changed after this draft was made" line: `app/cases/[id]/drafts/page.tsx:458`, words
    from `src/lib/case-system/drafts/draftFreshness.ts:39-44` (kind is listed at `:37`).
84. The public library of kinds (not tied to a case): `app/claims/page.tsx:26` and `app/claims/[id]/page.tsx:22`,
    from `src/lib/content-library/claimLibrary.ts:20`.

### Given to the AI (11)

85. The chat's and strategy step's case facts: "Kind of claim: … (the person's own answer / suggested from their story
    and confirmed by the person)" at `caseRecord.ts:260-261`. Sent by `app/api/assistant/law/route.ts:123` and
    `app/api/case/strategy/route.ts:77`.
86. The AI reading's prompt, with the full SC kind list by id and name: `understandCase.ts:696` and `:710`. The
    instruction is at `:220`.
87. The CV and FA research context from the case file: `CivilIntake.tsx:779` and `FamilyIntake.tsx:705`.
88. The CV and FA form's own issue list, sent in the same request: CV "Selected issue signals" at `CivilIntake.tsx:253`
    (and `:459`); FA "Family issue signals selected by user" at `FamilyIntake.tsx:573`, with issue names at `:708`.
89. The source pack's labels, which use the second catalogue's names ("…: notice before suing", "…: time limit"):
    `groundedCognition.ts:273` and `:276`.
90. The kind of claim the analysis follows, given to the brain as its catalogue claim: `courtSimplifiedBrain.ts:2603`
    (`claimTypeId`). For CV and FA, the issues are mapped to catalogue entries (`libraryMatterIds`, items 58-59).
91. The old chat's AI category prompt: `extractIntakeFacts.ts:41`. Dormant.
92. The old chat's AI classifier prompt: `claimTypeAiClassifier.ts:122`. Dormant.
93. The SC analysis route, which checks `confirmedClaimTypeId` against the catalogue (`app/api/small-claims/analyze/route.ts:157`,
    `:172-176`) and has its own category list (`:52`). No page calls it now. Dormant.
94. The CV analysis route's own list of allowed issues: `app/api/civil/analyze/route.ts:32`.
95. The FA analysis route's issues field: `app/api/family/analyze/route.ts:51` and `:110`. It takes the issue names
    as words, with no list to check them against.

## The catalogue of kinds

These counts come from loading the catalogues with `tsx` on 4 Dec 2026, not from reading the files by eye.

| Court | Catalogue | Where | Entries | What a case holds |
|---|---|---|---|---|
| Small Claims | `CLAIM_TYPES` | `src/lib/case-system/intake/claimTypes.ts:6153` = `CORE_CLAIM_TYPES` (`:571`, 26) + `MORE_SMALL_CLAIMS_TYPES` (`src/lib/case-system/intake/moreClaimTypes/index.ts:41`, 170, from 27 files) | **196**: **178 kinds of claim** (`sc-claim-*`) + 18 defence views (`sc-defence-*`) | One `sc-claim-*` id. The 18 defence views are never a case's kind: they are only the view shown to the person being sued (`defendantViews.json`: 7 kinds mapped to their own defence view, 171 shown the general view `sc-defence-served-and-confused`) |
| Civil | `CIVIL_CLAIM_TYPES` | `src/lib/case-system/intake/civilClaimTypes.ts:2513` = core (`:27`, 7) + `MORE_CIVIL_TYPES` (`index.ts:42`, 20) | **27** (`civil-claim-*`) | Never held by a case. Used for the library page and the AI's source pack (through item 58) |
| Civil | `CIVIL_ISSUE_OPTIONS` | `app/builder/_components/guidedFields.ts:383` | **27** issues (including "Other civil issue") | The issues ticked, as codes |
| Family | `FAMILY_MATTER_TYPES` | `src/lib/case-system/intake/familyMatterTypes.ts:2572` = core (`:31`, 6) + `MORE_FAMILY_TYPES` (`index.ts:43`, 20) | **26** (`family-matter-*`) | Never held by a case. Used for the library page and the AI's source pack (through item 59) |
| Family | `FAMILY_ISSUE_OPTIONS` | `guidedFields.ts:366` | **14** issues (including "Other family issue") | The issues ticked, as codes |
| Small Claims | Broad categories ("What kind of dispute is this?") | `src/lib/case-system/intake/questionBank.ts:188` (words) = `DISPUTE_CATEGORY_WORDS`, `caseFile.ts:277` (codes) | **11** | A category word. Only "Something said about you (defamation)" leads to one kind (`DISPUTE_KIND`, `caseFile.ts:1128`); the other 10 lead to none (`ANSWERS_WITH_NO_KIND`, `:1148`) |
| Small Claims (+ out of scope) | `CLAIM_TYPE_PROFILES`, the **second catalogue** | `src/lib/case-system/claim-types/catalogue.ts:13` | **224** (8 written in full, 216 only declared) | Never held. Only the 8 written in full reach anything (`renderableProfiles`, `:30`): the notice step (item 52) and the AI's source pack (item 55) |

So the case can hold one of **178 SC kinds**. In CV and FA the case holds the ticked issues (**27 CV**, **14 FA**). The
CV and FA catalogues (**27** and **26**) are for the library and the AI only. The public library at `/claims` lists
all 249 catalogue entries (196 + 27 + 26).

Kinds defined in more than one place:

- **No id appears twice** across `CLAIM_TYPES`, `CIVIL_CLAIM_TYPES` and `FAMILY_MATTER_TYPES`, and **no name appears
  twice**.
- **The second catalogue shares 195 ids with `CLAIM_TYPES`, and 24 of those have a different name.** For example,
  `sc-claim-personal-loan-between-individuals` is "Personal loan between individuals -- borrower hasn't repaid" in
  `CLAIM_TYPES` but "Money lent to a friend or family member" in the profiles. The profiles also have 29 ids that
  `CLAIM_TYPES` lacks:
  - 8 written in full, such as `sc-claim-motor-vehicle-injury` and `sc-claim-fall-municipal-sidewalk-or-road`;
  - 8 only declared;
  - 13 out-of-scope `oos-*`.

  `sc-claim-defamation-libel-slander` has no profile.
- The CV issue list is written out 5 times:
  - `guidedFields.ts:383` (the words);
  - `CivilIntake.tsx:98` (type);
  - `civilIntakeCanonicalAdapter.ts:104` (the same words again);
  - `app/api/civil/analyze/route.ts:32` (allowed list);
  - `caseFile.ts:1163` (`ANSWERS_WITH_NO_KIND`).
- The FA issue list is written out 4 times: `guidedFields.ts:366`, `FamilyIntake.tsx:72`,
  `src/lib/case-system/types/family-case.ts:2` and `caseFile.ts:1167`.
- The SC categories are written out in 7 places, with different codes and words:
  - `questionBank.ts:188`;
  - `caseFile.ts:277`;
  - `intakeReview.ts:788`;
  - `caseFile.ts:1148`;
  - `extractIntakeFacts.ts:41`;
  - `smallClaimsIntelligenceEngine.ts:20` and `:215`;
  - `app/api/small-claims/analyze/route.ts:52`.

  For example, "defamation" is `defamation-reputation` in the engine, and "personal-injury" is missing there. "A loan
  or debt" is "Loan or debt" in the engine.
- The three catalogues are joined into one list in 3 separate places: `claimLibrary.ts:20`, `groundedCognition.ts:143`
  and `src/lib/content-library/contentInventory.ts:161`.

## Disagreements found

There are 13. They are ordered by harm, most harmful first.

1. **Page 2's "Change" swaps a catalogue kind for a category word, and the results go empty (SC).**
   - Page 1 saves an `sc-claim-...` id under the question `sc-orient-dispute-category` (`CaseQuestions.tsx:254`).
   - Page 2's Change for the same fact offers the 11 category words (`ChangeAnswer.tsx:91-92` →
     `questionBank.ts:188`), and the drop-down cannot show the current kind among them.
   - Picking "A loan or debt" leaves no catalogue kind. Then:
     - `scResults.ts:116-118` returns none, so `ResultsBlocks.tsx:53` shows "Choose the kind of claim…";
     - `elementMapForKind.ts:21` builds no map;
     - `factRegistry.ts:94-97` changes which questions apply.
   - `caseReview.ts:177` still treats the case as having a kind (Disagreement 6).
   - When: any time the person uses Change on the kind on page 2.
2. **Two names for the same kind on the same case page, for the person being sued (SC).**
   - These places use the defence view's name, through `claimKindOf` → `kindNameForSide` (`caseFile.ts:1178`, `:1201`):
     - the case page overview (`IntelligenceOverviewPanel.tsx:405`, via `app/cases/[id]/page.tsx:409`);
     - the review (`IntakeReviewPanel.tsx:344`);
     - the AI chat's facts (`caseRecord.ts:261`).
   - These places show the name written for the person suing (`CLAIM_TYPES` name, not side-aware):
     - "What we have so far" on the same page (`CaseFilePanel.tsx:85` → `storyLines.ts:104`);
     - page 2 (`reviewLines.ts:47`);
     - page 1's drop-down (`CaseQuestions.tsx:254`);
     - the overview right after its own pick (`IntelligenceOverviewPanel.tsx:187`).
   - When: any case where the person is being sued and a kind is held.
3. **The AI reading's kind becomes "your answer" without a click (SC).**
   - When the reading names exactly one kind, `storyAnswers.ts:44-46` adds it, and `CaseQuestions.tsx:83-87` saves it
     as page 1's answer.
   - From then on it is labelled "Kind of dispute (your answer)" (`caseFile.ts:1353`), and the AI is told it is "the
     person's own answer" (`caseRecord.ts:261`).
   - This contradicts `storyStated.ts:175-177` ("the kind of claim is never offered from the story here"). It also
     conflicts with CLAUDE.md s. 4 unless the owner's rule quoted at `storyAnswers.ts:9-10` covers it. **Needs the
     owner's reading.**
   - When: a story whose reading names one kind, as page 1 opens.
4. **"Has a kind" means three different things.**
   - `claimKindOf` (`caseFile.ts:1191`) counts any answer, confirmed or not.
   - These need `confirmed === true`:
     - `confirmedKind` (`catalogueConditions.ts:51`);
     - `scResults.ts:116`;
     - `elementMapForKind.ts:18`;
     - `storyLines.ts:104`;
     - `factRegistry.ts:192`.
   - `kindForAnalysis` (`caseFile.ts:1086`) also counts the site's unticked story match. That feeds the notice step
     (`caseStep.ts:54`, `app/builder/page.tsx:2301`).
   - So the next-step card can put a notice step first from a story match while the results say "Choose the kind of
     claim".
   - When: an unticked proposal, or an answer saved without the confirmed flag.
5. **The same act gets two different labels (SC).**
   - A kind picked on the case page overview saves to `position.claimKind` and reads "Kind of claim you chose".
   - The same kind picked on page 1 saves to `builder.initialAnswers` and reads "Kind of dispute (your answer)"
     (`caseFile.ts:1353`).
   - When: always.
6. **The case review and the results disagree on whether the case has a kind (SC).**
   - With a category word held (Disagreement 1, or an older review answer), `caseReview.ts:177` says nothing is missing,
     because `claimKindWords` is set.
   - The results say "Choose the kind of claim on “Your case”…" (`flowCopy.ts:144`).
   - When: a category word is held.
7. **CV and FA issue codes go to the AI as raw codes.**
   - `claimKindOf`'s default joins codes (`caseFile.ts:1191`, `listWords` default).
   - `claimKindOfMaster` (`caseFileOfMaster.ts:67`) passes no word mapper, so `caseFactsText` (`caseRecord.ts:261`)
     sends "Kind of claim: decision-making-responsibility, parenting-time" to the chat and the strategy step.
   - It also labels the form's ticked issues "the person's own answer", where the screens say "Kind of dispute (from
     what you picked)".
   - The screens use words (`CaseFilePanel.tsx:85`, `IntakeReviewPanel.tsx:344`, `IntelligenceOverviewPanel.tsx:191`).
   - When: every CV and FA case with issues ticked.
8. **The drafts page shows the raw kind code.**
   - `draftFreshness.ts:39-44` takes the words from `heldWordsOf` → `slotText` (`caseFile.ts:1434`), which returns the
     stored value as it is.
   - So `drafts/page.tsx:458` can read "Kind of claim: now “sc-claim-unpaid-debt-services”", or a CV/FA code list.
   - When: a draft made before the kind changed. **NOT PROVEN on screen** (found by reading the code).
9. **The FA child-support cards and the CV/FA analysis follow the form's own issue list, not the case file.**
   - These read the form's list:
     - `app/builder/page.tsx:2079` and `:2312`;
     - `FamilyIntake.tsx:573`, `:708` and `:820`;
     - `CivilIntake.tsx:253`, `:308` and `:459`.
   - Change on the issues (`ChangeAnswer.tsx:90-91`) writes the case file. The form's list does not follow, because
     boxes follow only text (`src/lib/case-system/caseFile/boxFollow.ts:23`).
   - The same analysis request then carries both: the case file's kind (`FamilyIntake.tsx:705`) and the form's issues
     (`:573`).
   - When: a CV or FA person changes the issues with Change.
10. **The second catalogue names 24 kinds differently, and those names reach the AI.**
    - `groundedCognition.ts:273` and `:276` label source items with the profile's name, for example "Money lent to a
      friend or family member: notice before suing".
    - Everywhere else uses the `CLAIM_TYPES` name.
    - When: the brain runs for one of the 8 profiles written in full, or a kind related to one of them.
11. **Two kind choosers, with different lists, saving to two different places (SC).**
    - Page 1 (`storyStated.ts:85`) puts the reading's kinds first, otherwise lists them in catalogue order. It saves to
      `builder.initialAnswers` (item 8).
    - The case page overview (`IntelligenceOverviewPanel.tsx:620`) lists all 178 A to Z. It saves to `position.claimKind`
      (item 7).
    - The case file reads the position first (`caseFile.ts:333`, before `:459`), and `give` never overwrites. So when
      both exist, the case-page pick wins over page 1's answer unless a Change is newer (`:935`).
    - When: a person picks on the case page after page 1.
12. **Two rule sets decide which questions follow the kind (SC).**
    - The page-1 list follows `factRegistry.ts:94-97` (words in the stored kind).
    - Confirm's essentials follow the question bank's `disputeCategory` conditions (`questionBank.ts:249`, `:264`,
      `:674`, `:703`, `:845`) through `intakeReview.ts:705-716`. There, a page-1 kind id sets no category; only
      "personal-injury" is derived, by finding "injury" in the answer (`intakeReview.ts:721`), which also matches any
      kind id containing "injury".
    - When: kinds whose own questions differ between the two sets. **NOT PROVEN by a run.**
13. **The SC category names differ between the live list and the analysis engine.**
    - "A loan or debt" (`caseFile.ts:281`, `questionBank.ts:192`) versus "Loan or debt" (`smallClaimsIntelligenceEngine.ts:220`).
    - "defamation" (`caseFile.ts:286`) versus "defamation-reputation" (`smallClaimsIntelligenceEngine.ts:30`).
    - The engine has no "personal-injury".
    - When: only if the dormant SC analysis route (item 93) is used again. Today the engine's labels reach
      "Issues to review" only from older saved analyses (`IntelligenceOverviewPanel.tsx:165`).

## Copies (not reading the one owner)

Each of these reads the raw slot or a catalogue name instead of `claimKindOf`/`claimKindLine`:

- `storyLines.ts:102-104` `caseFileKindWords`. It feeds "What we have so far".
- `reviewLines.ts:47`, page 2.
- `CaseQuestions.tsx:254` (via `storyStated.ts:85`), page 1's list names.
- `IntelligenceOverviewPanel.tsx:187` `pickedName` and `:620` (its own list).
- `understoodLines.ts:21-23` `understoodKindWords`. Dead code: no caller.
- `aiCaseContext.ts:36` `nameOf`, the open suggestion's name, not by side.
- `roleView.ts:37` `kindNameForSide`, a second copy of `caseFile.ts:1178`.
- `draftFreshness.ts:39-44` via `caseFileOfMaster.ts:43` `heldWordsOf`, raw value.
- The "confirmed kind" readers. These are 5 copies of one test:
  - `catalogueConditions.ts:51`;
  - `scResults.ts:116`;
  - `elementMapForKind.ts:18`;
  - `factRegistry.ts:192`;
  - `storyLines.ts:104`.
- The CV/FA form's own issue lists: `app/builder/page.tsx:2079` and `:2312`, `CivilIntake.tsx:253`, `:308` and `:459`,
  and `FamilyIntake.tsx:573`, `:708` and `:820`.
- The SC categories, CV issues and FA issues written out several times (see "The catalogue of kinds").
- `ChangeAnswer.tsx:91-92`, which offers the bank's SC categories as the kind.

## How searched

- **Function names, in `app/` and `src/` (`.ts`, `.tsx`), with every caller:**
  - the case file's functions: `claimKindOf(`, `claimKindLine(`, `kindForAnalysis(`, `analysisClaimType(`,
    `claimKindAnswer(`, `claimKindOfMaster(`, `claimKindAiContext(`, `researchCaseContext`, `classifyClaimTypeBody`,
    `caseFileKindWords(`, `withTurnedDown(`, `heldWordsOf(`;
  - the confirmed-kind readers: `confirmedKind`, `confirmedKindOf(`, `confirmedKindId`, `understoodKindWords`;
  - the page-1 list: `kindChoices`, `smallClaimsKinds`, `onlyKindRead`;
  - the story readers and the classifier: `isKindOfClaim`, `kindsOfClaim`, `kindFromStory`, `matchClaimType(`,
    `settledKindMatch`, `classifyClaimTypeWithAi`, `kindsFromStory(`, `suggestInitialAnswers(`;
  - the side's view: `kindNameForSide`, `claimTypeForSide`, `kindForSide(`;
  - the notice step and the overview's content: `suggestedNoticeStep`, `noticeStepForCase(`,
    `buildClaimTypeOverviewContent(`, `routesForConfirmedClaimType(`;
  - the results and the analysis: `buildSourcePack(`, `scResults(`, `evidenceForRecord(`, `readCaseRecord`;
  - the second catalogue: `renderableProfiles`, `profileById`, `CLAIM_TYPE_PROFILES`.
- **Catalogue names:** `CLAIM_TYPES`, `CIVIL_CLAIM_TYPES`, `FAMILY_MATTER_TYPES`, `MORE_*_TYPES`,
  `LIBRARY_MATTER_TYPES`, `CIVIL_ISSUE_OPTIONS`, `FAMILY_ISSUE_OPTIONS`, `DISPUTE_CATEGORY_WORDS`, `DISPUTE_KIND`,
  `ANSWERS_WITH_NO_KIND`.
- **Copies of the value lists:** `"decision-making-responsibility"`, `"institutional-negligence"` and `loan-or-debt`.
- **Storage keys:**
  - the kind's own keys: `claimKind`, `claimKindAt`, `claimTypeId`, `confirmedClaimTypeId`, `claimTypeUserConfirmed`,
    `claimTypeQuote`;
  - the old chat's keys: `matchedClaimType`, `pendingSuggestion`, `rejectedSuggestionIds`, `disputeCategory`;
  - the CV/FA issue lists: `issues`, `issueLabels`;
  - the AI's and the analysis's copies: `detectedClaimTypes`, `kindsThatFit`, `understood`;
  - the browser: `localStorage`/`sessionStorage` `setItem`.
- **Database:** `supabase/migrations/` for claim-type columns. None found.
- **Words on screen:** "Kind of claim", "Kind of dispute", "What kind of dispute", "KIND OF CLAIM", "kind of claim is
  this", "not chosen yet", "Show all kinds", "Choose the kind of claim", "What issues may", "haven't confirmed what
  kind".
- **Inventories read:** the case file guard's 22 claim-type rows (`scripts/verification/caseFileGuardAllowed.json`,
  patterns `ct.*` in `caseFileGuardPatterns.ts:31-44`), `SITE_MAP.md`, `docs/BEFORE_ANY_CHANGE.md`, and the example
  `docs/status/places/fix-stage-line-dates.md`.
- **Counts:** the catalogues were loaded with `tsx` from a scratch script outside the repository (counts by court, id
  prefix, duplicate ids and names, and profile-versus-catalogue differences).

Stale notes found while searching:

- `SITE_MAP.md:363-365` and `:428` still describe `SmallClaimsIntake.tsx` and `GuidedSmallClaimsIntake.tsx`. Both are
  deleted.
- The guard's reason for `ct.extra.confirmedClaimTypeId` says "every route fills it from the case file". Its only
  filler, `analysisClaimType`, has no caller now, and the SC analyze route has no page caller.

## Owner

**The kind and its name: `claimKindOf` (`src/lib/case-system/caseFile/caseFile.ts:1191`), with `claimKindLine`
(`:1351`) for the label.** It already reads every store, applies the newest change, and gives the name for the person's
side.

There is no owner yet for:

- **"The confirmed catalogue kind".** Five copies decide it (Disagreement 4). It should be one function next to
  `claimKindOf`, returning its `claimTypeId` only when held, that `scResults`, the checklist conditions, the element
  map, the question rules and the notice step all call.
- **The name by side.** `caseFile.ts:1178` and `roleView.ts:37` are two copies, and five screens bypass both
  (Disagreement 2). The owner should be `claimKindOf`'s `words`.
- **The CV/FA issue words.** `guidedFields.ts:366` and `:383` should be the only list. The case record should pass the
  word mapper (`inWords`) wherever `claimKindOf` is called (Disagreement 7).
- **The SC kind's choices on Change.** `ChangeAnswer.tsx:91-92` should offer what page 1 offers (`kindChoices`).

## Not checked

- Nothing was run on screen. Every disagreement is from reading the code; 8 and 12 are marked NOT PROVEN, and the rest
  are also NOT PROVEN on screen.
- **The content inside each of the 178 SC kinds:** elements, considerations, notes, signals, remedies. The kind
  decides which of them show, but their wording was not read.
- The FA and CV engines' internal branching on issues beyond the first match in each file (item 60).
- The chat's own court-area guess (`src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts:159`). It
  guesses an area of law, not a kind of claim, so it is not counted.
- `scripts/` and `tests/` were not searched as places. They hold checks, not the fact.
- Whether `IntakeReviewPanel`'s SC paths (`:288`) are still reached for new SC cases. They are counted, but the live
  flow did not appear to use them.
