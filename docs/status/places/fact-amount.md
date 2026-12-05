# Places list: amount

Written 4 Dec 2026 from a read-only search of `main` at 919e1286 (branch docs/places-lists). No code was changed and nothing
was run on screen. A claim marked NOT PROVEN was found by reading the code, not by a run.

Tags: [SC] Small Claims, [Civil], [Family], [all] every court; [bringing] the person suing, [sued] the person being sued.

## The fact

The amount, in all its roles:

- the amount claimed by the person suing;
- the amount claimed against the person being sued;
- the amount of the person being sued's own claim (a defendant's claim);
- what they accept they owe;
- what was paid;
- costs, quotes and lost pay written in the story;
- every money figure the site uses to decide something: the $50,000 Small Claims limit, the $200,000 simplified-procedure
  line, the fees and the amount note ("You recorded $X ...").

It also covers how an amount is read from the story, how it is parsed, and how it is written on screen.

## Every place

There are **130 places**:

- 22 stored;
- 66 worked out;
- 30 shown;
- 12 given to the AI.

A number with several lines is one place, which is one store, one function or one screen.

### Stored (22)

1. The case file's fact record (server-numbered answers): `master_result.intakeCheckpoint.sections.caseFile.facts`.
   - Written by `app/api/cases/facts/route.ts:19`.
   - Its fact ids include `ownClaimAmount`, `paymentHistory` and `damagesBreakdown`
     (`src/lib/case-system/caseFile/factRecord.ts:51-53`).
   - [all]
2. The case file's change record ("Change"): `caseFile.changes`. It is in the section named at
   `src/lib/case-system/caseFile/caseFile.ts:153` and read by `changedWords` at `:865`. [all]
3. The case file's `amount` slot is worked out on every read, never saved. It holds a number, plus a note such as "plus my
   costs": `src/lib/case-system/caseFile/caseFile.ts:249-250`. Its type is `src/lib/case-system/caseFile/factTypes.ts:56`.
   [all]
4. The own claim's amount, saved as the answer to `sc-own-claim-amount`: asked at
   `src/lib/case-system/intake/questionBank.ts:576`, typed at `factTypes.ts:83`, read by
   `src/lib/case-system/forms/maps/form10A.ts:50`. [SC][sued]
5. What they accept they owe, saved as the answer to `sc-defendant-admission-payment` (`questionBank.ts:635`). It is read by
   `src/lib/case-system/forms/maps/form9A.ts:56,61`. [SC][sued]
6. What was paid (`paymentHistory`): saved as a story-stated extra (`src/lib/case-system/flow/storyStated.ts:40`). It is read
   from the story by `src/lib/case-system/caseFile/storyReader.ts:213-214`. [SC]
7. `damagesBreakdown` ("Which part of the amount you dispute, and why", `src/lib/case-system/intakeReview.ts:85`). It is saved
   in `intakeData.extra` by `app/builder/_components/CivilIntake.tsx:315`. [Civil]
8. The Small Claims review answer `sc-amount-claimed`, in the checkpoint's Small Claims section:
   - mapped to the fact at `src/lib/case-system/caseFile/factsOfQuestion.ts:87`;
   - written from the story by `src/lib/case-system/flow/storyAnswers.ts:42-43`.

   [SC][bringing]
9. The older checkpoint copies: `civil.input.amountClaimed` and `guided.facts.amountClaimedText`.
   - Mapped at `factsOfQuestion.ts:57,137`.
   - `questionBank.ts:239` captures `amountClaimedText`.
   - Guard inventory row 73 (`scripts/verification/caseFileGuardAllowed.json`).

   [Civil][SC old]
10. The AI reading of the story, kept in the checkpoint as `home.understood`
    (`app/_components/HomeLocationGate.tsx:203`). The amount it gives becomes `readStated.amount` at
    `src/lib/case-system/flow/storyStated.ts:150`. [all]
11. `master_result.intakeData.extra.amountClaimed`: written by `app/builder/_components/CivilIntake.tsx:313` and saved with
    `intakeData` at `app/builder/page.tsx:880`. [Civil]
12. `master_result.intakeData.extra.civilInput.amountClaimed`: `CivilIntake.tsx:856`. [Civil]
13. The `intakeData.facts` line "Amount claimed or disputed: $X":
    - `CivilIntake.tsx:251` and `:411`;
    - `src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:195`;
    - `src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:339`. That route has no caller in the site.

    [Civil][SC old]
14. The AI case picture's amount, `master.casePicture.amount`:
    - read by `src/lib/case-system/intake/caseReader.ts:166-170`;
    - stored at `:333`;
    - asked for at `src/lib/case-system/intake/caseReaderModel.ts:22`.

    Nothing shows it or decides anything from it. [all]
15. The browser copy of the whole checkpoint, amount included, in sessionStorage: `app/_components/IntakeRecovery.tsx:304`,
    `:347` and `:769`. [all]
16. The Civil form's own state, `input.amountClaimed`: `CivilIntake.tsx:160` and `:192`. [Civil]
17. The follow-up chat's own copies:
    - the routing box's amount (`app/builder/_components/CourtAssistantChat.tsx:849`);
    - the messages, amounts included, in localStorage (`:719`).

    [Civil][Family]
18. The "Not sure which court" guide's amount box, `app/_components/NotSureCourtGuide.tsx:20`. It is kept in the page only.
    It decides only whether money is asked for (`:31`), and nothing stores it (`:53-61`). [all]
19. Saved drafts, which hold the amount in their text. `src/lib/case-system/drafts/draftFreshness.ts:37` lists `amount` as a
    draft fact. [all]
20. Database column `case_workspace_documents.amount`: `supabase/migrations/20260927090000_case_workspace_documents.sql:111`.
    - Written by `app/api/workspace/documents/route.ts:425-431`.
    - Read by `app/api/workspace/organisation/route.ts:272`.

    It is one document's own amount, a separate fact. [all]
21. The fee figures, fixed by fee id: `src/lib/content-library/nextStepPractical.ts:130-169`. No fee depends on the claim's
    amount. The two Small Claims claim fees depend on whether the person is a frequent claimant (`:130-131`). [all]
22. The 29 generated "amount over $50,000" conditions on law notes:
    `src/lib/case-system/applicability/catalogueConditions.generated.ts:15-16` (the first) to `:1796` (the last). [SC]

### Worked out (66)

Parse and format (the owner is `src/lib/case-system/format/recordedAmount.ts`):

23. `parseRecordedAmount`, `recordedAmount.ts:118`: the strict parse. Only a plain number, or a number in words, is an amount.
24. `formatAmount`, `recordedAmount.ts:46`: the one screen format, with cents only when there are cents ("$12,500").
25. `formatAmountForForm`, `recordedAmount.ts:52`: a court form's box, always with two decimals.
26. `formatRecordedAmount`, `recordedAmount.ts:141`: what was typed, formatted when it is plain and kept as typed when not.
27. `amountWithCostsNote`, `recordedAmount.ts:158`: "$2,400 plus my costs" becomes 2400 with a note.
28. `fitsFactType` for an amount, `src/lib/case-system/caseFile/factTypes.ts:195-199`: what an amount fact may hold.
29. `give`, `caseFile.ts:249-250`: keeps the sum and its note in the slot.
30. `slotText`, `caseFile.ts:1431`: an amount slot in words, with `formatAmount` and the note.

Which amount is "the amount". There are five different rules:

31. `NEWEST_TYPED_FACTS`, `caseFile.ts:182`: in the case file, the newest answer from any place wins.
32. `sameAnswer` and the writers' amount comparisons: `caseFile.ts:767`, `src/lib/case-system/caseFile/tabWrite.ts:49` and
    `src/lib/case-system/caseFile/pendingFacts.ts:31` ("$2,400" is 2400).
33. `heldWordsOf`, `src/lib/case-system/caseFile/caseFileOfMaster.ts:43`: rule A, any answer, removed or "not sure" included.
34. `recordWords`, `caseFile.ts:878`: rule B, a "Change" answer or a confirmed answer only.
35. `changedWords`, `caseFile.ts:865`: rule C, only an answer given with "Change".
36. `heldWords`, `src/lib/case-system/claimDraftEngine.ts:13`: rule D, only when `factStatus` says "known".
37. `heldAmount`, `src/lib/case-system/forms/formContext.ts:23`: the slot as a number, parsing a value held as words.
38. `amountOf` and `verdictOf`, `src/lib/case-system/applicability/catalogueConditions.ts:55-57` and `:78-80`: the slot only
    when it is already a number. A value held as words counts as no amount.
39. `recordedAmountOf`, `src/lib/case-system/amountNotes.ts:97`. It reads the analysis copy only, never the case file, in
    this order: `extra.amountClaimed`, then `civilInput.amountClaimed`, then the "Amount claimed or disputed" line.
40. `readCaseRecord` `amount`, `src/lib/case-system/caseRecord.ts:144` and `:167`: rule C (only a "Change"), else
    `recordedAmountOf`.
41. `storedIntakeValues` `amountClaimed`, `caseRecord.ts:214` and `:222`: rule A, else the analysis copy.
42. The case review's `amountText`, `src/lib/case-system/caseReview/caseReview.ts:256,271`: rule C, else
    `extra.amountClaimed` only. Its check that the amount is a single figure is at `:152`.
43. `wordsFollowHeldAmount`, `caseFile.ts:629-636` and `:658`: rewrites "What you want" to the amount held now.

Whom it applies to, and which question asks it:

44. `factRegistry` `amount`, `src/lib/case-system/caseFile/factRegistry.ts:92`: it is not asked of the person being sued in
    Small Claims. `ownClaimAmount` applies only after their yes (`:98`).
45. The fact meanings, `src/lib/case-system/caseFile/factMeanings.ts:19,27,64`: own claim, amount claimed, what was paid.
46. Question-to-fact mapping, `factsOfQuestion.ts`:
    - the ids `:57`, `:87`, `:118`, `:137` and `:153`;
    - the question-words patterns: `:201`, and `:223`, which reads "what are the exact costs ..." as the amount;
    - the own claim's "how much are you seeking" kept apart at `:264`;
    - the chat question at `:291`.
47. The when-and-where table, `src/lib/case-system/caseFile/factPlaces.ts:101,159,173,188,205,208,255,320,338`.
48. `missingFacts`, `src/lib/case-system/caseFile/missingFacts.ts`:
    - the story fields `:51`;
    - an element's words read as the amount `:104`;
    - held words `:112`;
    - the question for the amount `:199`, for the admission `:216` and for the own claim `:220`;
    - the own claim's story words `:236`.
49. The own claim's answer formatted, `src/lib/case-system/caseFile/flowAnswers.ts:25`.
50. `SIDE_FACTS`, `src/lib/case-system/sideChange.ts:33`: the amount is emptied when the side changes.

Read from the story:

51. `moneyMentions`, `src/lib/case-system/claimAmount.ts:83`. It reads each amount's role: against them (`:43`), owed,
    claim, fee, damage, rent, paid or price.
52. `claimAmountFromStory`, `claimAmount.ts:108`: the amount claimed. Only claim, owed or damage counts (`:60`), never
    "against".
53. `amountFromStory`, `oneClickQuote` and `amountOfferFromStory`: `app/builder/_components/storyAnswers.ts:171,189,200`.
54. `offeredAmount`, `src/lib/case-system/caseFile/storyOffers.ts:86`.
    - The amount against them comes first (`:91-92`).
    - Then come the AI reading's labelled lines (`:77`), kept when the story writes them (`inTheStory`, `:64`).
    - Then the story's own readers.
55. `readStoryFacts`, `storyReader.ts:185-186` (the amount). It also reads what was paid (`paymentHistoryOf`, `:98`) and the
    own claim's amount (`ownClaimSentenceOf`, `:170`, `:229`).
56. `statedInStory`, `src/lib/case-system/intakeReview.ts:882`. It strips the amount's `$`, `,` and every letter "s"
    (`:904`).
57. The review's first suggestion for `sc-amount-claimed`, `intakeReview.ts:847`. For the person sued, it reads only the
    sentences against them.
58. `storyReadOf`, `src/lib/case-system/flow/storyStated.ts:61-65`: the checked AI reading (`readStated`) wins over the rules
    reader (`:65`).
59. `withStoryStated`, `storyStated.ts:147-150`: the reading's total. At `:156-159` it writes the story's amount into the slot
   as words ("$5,468.45"), not as a number.
60. `checkedStated` for an amount, `src/lib/case-system/caseFile/readingStated.ts:160-162`: the number only has to appear in
    the quote. Its role is never checked. The meanings given to the AI are at `:29` and `:41`.
61. The story's amount held as the person's answer, `src/lib/case-system/flow/storyAnswers.ts:39-43`. It is skipped for
    `shownOnly` (the person sued).
62. `reviewLines` `shownAsRead`, `src/lib/case-system/flow/reviewLines.ts:44`: the person sued's amount from the story is
    listed even though it is never asked.
63. `storyLines`, `src/lib/case-system/caseFile/storyLines.ts`:
    - "Amount" for the person suing, `:63-65`;
    - "The claim against you" for the person sued, `:72-79`;
    - "Costs you paid" `:37`;
    - "Last payment" `:43`.
64. `costsIn`, `lostPayIn` and `lastPaymentIn`: `src/lib/case-system/caseFile/storyFacts.ts:137,153,288`.
65. The Civil and Family form's story prefill, `src/lib/case-system/intelligence/narrativePrefill.ts:70-71`.
66. The Civil chat's amount offer, `app/builder/_components/guidedFields.ts:262`.
67. The old Small Claims chat offers, `src/lib/case-system/intake/statedProposals.ts:33,47,76`. Only `/api/intake/guided-turn`
    reaches them, and no page calls it.
68. `proposalCard` amount words, `app/builder/_components/proposalCard.ts:65`.

The court and the procedure decided from an amount:

69. `fixedRegimeFor`, `src/lib/case-system/intelligence/fixedRegimes.ts:207-218` (with `claimedAmounts` `:174`,
    `CLAIMED_AMOUNT` `:157` and `SMALL_CLAIMS_MAXIMUM` `:183`).
    - It moves the court to Superior Court when the story says more than $50,000 is claimed.
    - It is applied at `src/lib/case-system/intelligence/courtPathClassifier.ts:705-709`,
      `src/lib/case-system/understanding/understandCase.ts:399-400` and
      `src/lib/case-system/stage-map/resolveCasePosition.ts:199`.
70. `statedDollarAmounts` and `amountContradicts`, `courtPathClassifier.ts:186,188,201-211`: any "$" figure in the story sends
    the keyword guess to the model. `civilWithoutAmount` is `:224-229`.
71. The cross-court notes, `app/api/classify-court-path/route.ts:64-69`. They use `src/lib/content-library/crossForumNotes.ts:267`
    and `:324`: any "$" figure over $50,000 adds the "over the limit" note.
72. `amountNoteFor`, `src/lib/case-system/amountNotes.ts:37-38` (its own $50,000 and $200,000) and `:40-93`.
73. `withoutLeaveSentencesForAmount` and `forThisPerson`, `app/builder/_components/StageAnswerPanel.tsx:1364-1365` and
    `:1373`. These have their own literal `50_000`.
74. `routesForConfirmedClaimType`, `src/lib/case-system/intake/jurisdictionRouteRelevance.ts:39` (its own `50_000`) and `:58`.
75. The Forms tab's answers from the amount, `src/lib/case-system/forms/applicabilitySuggestions.ts:133-134` (its own parse
    and its own `50_000`) and `:159-160`.
76. `ONTARIO_SMALL_CLAIMS_LIMIT` and `extractDollarAmounts`: `src/lib/case-system/utils.ts:36` and `:38`. The second takes
    every number, bare ones included.
77. The follow-up chat:
    - `extractClaimAmount`, `CourtAssistantChat.tsx:247`;
    - `buildCourtPathGuidance`, `:434` and `:452-462`;
    - the routing box's parse and court, `:1204` and `:1220-1223`.
78. The guided assistant's risk flag, `src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts:2153-2156` and
    `:2344-2350`.
79. `detectOverLimitClaimAmount`, `src/lib/case-system/intelligence/courtSimplifiedBrain.ts:2495-2511`, used at `:2557` and
    `:2877-2879`.
80. The claimed-versus-wanted check, `src/lib/case-system/intelligence/amountConsistency.ts:35,49`, used at
    `courtSimplifiedBrain.ts:2558,2885`.
81. `smallClaimsIntelligenceEngine.ts:462-463` and `:767-769`. `/api/small-claims/analyze` has no caller in the site.
82. The Civil adapter's remedies list, which includes the amount: `civilIntakeCanonicalAdapter.ts:299`.
83. `extractMoneyAmounts`, `src/lib/case-system/intelligence/intakeNormalizationEngine.ts:542`.
84. `detectAmountConflicts`, `src/lib/case-system/contradictions/contradictionDetectionEngine.ts:139-160`.
85. The case review model's amount filters, `src/lib/case-system/caseReview/caseReviewModel.ts:109-112`.
86. The fee check on law notes, `src/lib/case-system/results/lawAdvice.ts:56,89`: a dollar figure must be a listed fee.
87. The generic PDF filler's amount, `app/api/generate-form/route.ts:603` and `:740-746`.
    - The amount is rule A, else `extra.amountClaimed`, `claimAmount` or `amount`, else any key named amount or damages.
    - Every box with "amount" or "damages" in its name is filled with it (`:879-882`).
    - What it counts as missing is at `:1174`.
88. The drafts' out-of-date check, `draftFreshness.ts:40` (rule A).

### Shown (30)

89. [SC][bringing] Page 1's amount question, "What is the total dollar amount you are claiming?": `questionBank.ts:229-236`.
    It is drawn at `app/builder/_flow/CaseQuestions.tsx:252`. Its "Still needed" short label is "Amount" (`:174`).
90. [SC][sued] Page 1's own-claim question, "How much money are you claiming in your own claim?": `questionBank.ts:579-580`.
    It opens after the yes at `CaseQuestions.tsx:52`.
91. [SC][sued] Page 1's admission question, "Is there any part of this claim you accept you owe?": `questionBank.ts:640-641`.
92. [SC] Page 2, "What we have":
    - the label "Amount" for both sides comes from `app/builder/_flow/CaseTogether.tsx:136` with `FACT_LABEL`
      (`app/_components/ChangeAnswer.tsx:44`);
    - the value is `reviewLines.ts:47` (`slotText`).
93. [SC][sued] Page 2's answer lines: "What you accept you owe" (`src/lib/case-system/copy/flowCopy.ts:42`), "Amount of your
    own claim" (`:44`) and "What was paid" (`:53`).
94. [SC] Page 2's step card: `app/builder/page.tsx:1999-2025` mounts `StageAnswerPanel` with no amount. There is no "Your amount"
    note, and the leave sentences are never filtered.
95. [SC] Page 2's forms:
    - Form 7A's "Principal amount claimed", `src/lib/case-system/forms/maps/form7A.ts:85`;
    - Form 10A's "Principal amount claimed (in dollars)", `form10A.ts:99`;
    - Form 9A's amount boxes, left blank, `form9A.ts:122,126,127,128` (why: `src/lib/case-system/copy/formBoxCopy.ts:32`);
    - "Add the amount", `app/_components/FilledForm.tsx:26` and `src/lib/case-system/flow/pageAddress.ts:35-40`;
    - "not held" `formBoxCopy.ts:20`.
96. [SC][sued] The results' own-claim card: the $77 defence fee (`app/builder/_flow/ResultsBlocks.tsx:62`) and "Whether the
    $50,000 limit applies to your own claim is not confirmed here" (`:67`, `flowCopy.ts:89`). Neither uses the own claim's
    amount.
97. [SC] The results' law notes shown only when the amount is over $50,000. They come from the conditions in place 22,
    through `src/lib/case-system/applicability/itemApplies.ts` and `src/lib/case-system/results/scResults.ts`.
98. [all] The case page's "What we have so far": `app/cases/_components/CaseFilePanel.tsx:37` keeps its own copy of the
    labels, with "Amount".
    - For Civil and Family it adds the story lines at `:96-98` ("The claim against you").
    - It is given `flowCaseFileOf` at `app/cases/[id]/page.tsx:214` and `app/cases/[id]/layout.tsx:266`.
99. [all] The case page's step card, "Your amount" / "You recorded $X ...": `StageAnswerPanel.tsx:2329-2332`, with the text at
    `amountNotes.ts:53-90`. It is given `record.amount` at `app/cases/[id]/page.tsx:318`.
100. [Civil][Family] The builder's step card: `app/builder/page.tsx:2295` gives `recordedAmountOf(caseData)`, which is the
     analysis copy only.
101. [all] The full answer's "What to do next" without the leave sentences: `StageAnswerPanel.tsx:1000`, `:2360`, `:2364`
     and `:2386`.
102. [all] The overview's "Case snapshot", row "Amount":
     - `app/builder/_components/IntelligenceOverviewPanel.tsx:387`, from `:158` (rule B, else `extra.amountClaimed`, `:86-88`);
     - the card "A rule that can affect where this kind of claim goes" at `:333` and `:528`;
     - mounted at `app/builder/page.tsx:2321` and `app/cases/[id]/page.tsx:409`.
103. [all] The printable case file's "Amount:": `app/cases/[id]/case-file/page.tsx:88-89` and `:229`.
104. [all] The drafts:
     - "Amount claimed", `src/lib/case-system/drafts/recordDrafts.ts:90`;
     - `src/lib/case-system/drafts/startingDocumentDraft.ts:66`, and "Amount entered:" at `:84`;
     - "The Plaintiff claims ..." and "The claimed amount is described as follows", `claimDraftEngine.ts:120,122,126`;
     - the out-of-date notice, `app/cases/[id]/drafts/page.tsx:458` (`FACT_LABEL`).
105. [Civil] The Civil form's box, "Amount claimed or disputed" with the example "Example: $75,000 plus costs":
     `CivilIntake.tsx:487`. The suggestion is filled in at `:917`.
106. [Civil][Family] The one-at-a-time chat: label "Amount", "How much money is involved, if any?", why "The amount decides
     which court and which procedure your case uses." (`guidedFields.ts:259-265`).
107. [Civil][Family] The review panel's amount box:
     - a number is shown raw ("2500") and saved only if `Number()` reads it, at `app/_components/IntakeReviewPanel.tsx:535-536`;
     - the question's own amount box is at `:578`.
108. [Civil][Family] The home card "Here is what we understood": the AI reading's own labels and amounts
     (`app/_components/CaseUnderstandingCard.tsx:124-129`), with amount parts kept at `understandCase.ts:547-570`.
109. [Civil][Family] The follow-up chat:
     - "Small Claims Court limit exceeded ... proceed through a Superior Court of Justice civil action"
       (`CourtAssistantChat.tsx:458-461`);
     - the box "Total amount claimed" (`:1377`);
     - the limit text (`:1427-1431`);
     - its own formatter `formatCurrency` (`:307`).
110. [all] The "Not sure which court" guide's box, "Amount, if money is requested": `NotSureCourtGuide.tsx:153-157`.
111. [all] The public pages' limit:
     - `app/page.tsx:22`;
     - `app/small-claims/page.tsx:99-100`;
     - `app/civil/page.tsx:124`;
     - `app/dashboard/page.tsx:73` ("up to the Small Claims limit").
112. [all] The fees on the next-step card: `app/_components/NextStepPractical.tsx:175` and `:195`.
113. [all] The Documents tab's "Amount" for each document: `app/cases/_components/CaseWorkspace.tsx:809-810` (a separate fact).
114. [all] The Forms tab:
     - the amount's "Add" link, `app/forms/FormsWorkspace.tsx:447-449`;
     - the generic filled PDF, `:824` and `:1443`, through place 87;
     - the mapped filled form, `:1426`;
     - the reason "You recorded an amount: ..." (`applicabilitySuggestions.ts:160`).
115. [all] "Not saved yet: Amount": `app/_components/NotSavedYet.tsx:46`, `app/_components/openEdits.ts:15`.
116. [all] Legal content that states the $50,000 or $200,000 figure. It is shown on cards, notes and questions:
     - `questionBank.ts:232-236`;
     - `src/lib/case-system/stage-map/stageMap.ts:373,865`;
     - `src/lib/case-system/stage-map/stageSequence.ts:296`;
     - `src/lib/case-system/stage-map/civilStages.ts:148,629,2130,2610`;
     - `src/lib/case-system/stage-map/citations.ts:845`;
     - `src/lib/case-system/intake/educationTopics.ts:151-152`;
     - `src/lib/case-system/intake/jurisdictionRoutes.ts:210,220`;
     - `src/lib/case-system/intake/remedyTypes.ts:49,79,91,106,114,136,152`;
     - `src/lib/content-library/proceduralStages.ts:232`;
     - `src/lib/content-library/assistantBlocks.ts:109,465`;
     - `src/lib/case-system/retrieval/libraryOwned.ts:74`;
     - `src/lib/case-system/intake/claimTypes.ts` (50 lines);
     - `src/lib/case-system/intake/civilClaimTypes.ts` (12 lines);
     - `src/lib/case-system/intake/moreClaimTypes/*` (31 files, 84 lines).
117. [Civil][Family] The review panel's amount box example, "For example: $8,500": `IntakeReviewPanel.tsx:578`. It is for
     a question whose bank type is `amount` (`questionBank.ts:106`).
118. [SC] The Questions page's own-claim story offer, "Use these words": `flowCopy.ts:94`, with the words from
     `missingFacts.ts:236`.

### Given to the AI (12)

119. The law chat's case facts, "Amount: X (from their intake)": `caseRecord.ts:256`, sent by
     `app/api/assistant/law/route.ts:126`. It uses `record.amount` (rule C), with no role.
120. The strategy step's case facts: `app/api/case/strategy/route.ts:81` (the same text).
121. The story reading's prompt: `understandCase.ts:199`, `:202-203`, `:207`, `:222`, `:224` and `:231`. Its fact meanings
     are `readingStated.ts:29` ("claimed by the person, or against them") and `:41`.
122. The court classifier's prompt: `courtPathClassifier.ts:368-385`.
123. The checked answer's prompt on amounts and thresholds: `src/lib/case-system/retrieval/checkedAnswer.ts:125-126` and
     `:145-146`.
124. The case picture reader: `caseReaderModel.ts:22`.
125. The case review model: `caseReview.ts:230` sends `amountText`. Its own rules are at `caseReviewModel.ts:140-141`.
126. The guided assistant (`/api/guided-assistant`): its risk flag from any number in the conversation,
     `conversationIntelligenceEngine.ts:2344-2350`.
127. The Civil analysis input: `app/api/civil/analyze/route.ts:34` accepts `amountClaimed`, and the facts line
     `civilIntakeCanonicalAdapter.ts:195` goes into the brain.
128. The research steps are told to leave amounts out: `src/lib/case-system/retrieval/researchStory.ts:128-130` and
     `src/lib/case-system/retrieval/storyRetrieval.ts:174`.
129. The document analysis reads a document's amount: `src/lib/case-workspace/aiAnalysis.ts:289,307,465`.
130. The old Small Claims chat (`/api/intake/guided-turn`, no caller): `amountClaimedText` through
     `src/lib/case-system/intake/asker.ts:46`.

## Disagreements found

There are 18. The first five are the most harmful.

1. **The court is decided from the story's words only, never from the amount the person typed.**
   - `fixedRegimes.ts:207` reads `claimedAmounts(story)`. Nothing in the two Small Claims pages compares the typed or held
     amount (`questionBank.ts:229`, held at `caseFile.ts:250`) with $50,000.
   - The exceptions:
     - the per-kind law notes (place 97), which are numbers only (place 38);
     - the amount note, but only at one step, and page 2 gets no amount at all (place 94).
   - When: someone types $75,000 on page 1 and the case stays in Small Claims. Or the story says "owes me $80,000", they later
     type $40,000, and the court stays Superior.
   - Three more story readers each decide a limit question their own way:
     - any "$" figure: `courtPathClassifier.ts:188` and `crossForumNotes.ts:324` (a house price over $50,000 adds the
       over-the-limit note);
     - any number: `utils.ts:38`;
     - the chat's own: `CourtAssistantChat.tsx:247`.

   NOT PROVEN by a run.
2. **For the person being sued, the AI reading's amount beats the "claim against you" rule.**
   - `storyStated.ts:65` merges `readStated` over the rules reader. Only the rules reader (`storyOffers.ts:91-92`) puts the
     amount against them first.
   - `readingStated.ts:160-162` only checks that the number appears in the quote, never its role.
   - So a repair quote or a payment the AI calls "amount" is held and shown as "Amount" on page 2 (`reviewLines.ts:44`) and on
     the case page. This is finding 3's path, still open through the AI reading.
   - When: signed in, and the AI's amount differs from the amount against them.

   NOT PROVEN by a run.
3. **The person being sued sees "Amount", not "The claim against you", on most screens.**
   - "Amount" appears at `ChangeAnswer.tsx:44` (page 2), `CaseFilePanel.tsx:37` (case page), `case-file/page.tsx:229`
     (printable), `IntelligenceOverviewPanel.tsx:387` (overview) and `caseRecord.ts:256` (to the AI, as "Amount").
   - Only the Civil and Family case page says "The claim against you" (`storyLines.ts:74,79`), and only while the slot is not
     answered.
   - Rule (x) checks page 2's number only (`tests/browser/acceptance/rules.ts:366-373`). It checks no label and no other page.
4. **Five rules for which amount wins, on screens of the same case.**
   - The builder's step card uses the analysis copy only (`app/builder/page.tsx:2295`).
   - The case page's step card and the AI facts use a "Change" answer, else the analysis copy (`caseRecord.ts:144`).
   - The overview uses a "Change" or confirmed answer (`IntelligenceOverviewPanel.tsx:154`).
   - The case file, page 2 and the forms use the newest answer from anywhere (`caseFile.ts:182`).
   - The drafts use "known" (`claimDraftEngine.ts:14`).
   - When: the amount is answered or changed in the review box, the Questions page or the whole form, not with "Change". Then
     "You recorded $X" and the s. 23 (1.1) leave sentences follow the old amount, while "What we have" shows the new one.
5. **Page 2 and the case page disagree on the step card's amount.**
   - Page 2 passes no amount (`page.tsx:1999-2025`). The case page passes `record.amount` (`cases/[id]/page.tsx:318`).
   - For a case made on the two pages, `record.amount` reads an analysis copy that nothing on those pages writes:
     `/api/small-claims/analyze` has no caller. So it is empty unless the amount was changed with "Change".
   - Then a $60,000 claim keeps the "$50,000 or less" leave sentences on both pages.

   NOT PROVEN by a run.
6. **"$75,000 plus costs", the Civil box's own example (`CivilIntake.tsx:487`).**
   - The case file keeps 75,000 with the note (`recordedAmount.ts:158`, `factTypes.ts:198`).
   - But `recordedAmountOf` passes the raw text, and these strict parses give null:
     - `amountNotes.ts:50`: no amount note;
     - `StageAnswerPanel.tsx:613,2360`: the leave sentences are kept;
     - `IntelligenceOverviewPanel.tsx:333`: no over-limit route card.
7. **Number parses of their own.**
   - `applicabilitySuggestions.ts:133` strips every non-digit: "$5,000 and $450" reads as 5,000,450, and "about $10,000 plus
     2 years" as 100,002.
   - `CourtAssistantChat.tsx:1204` and `IntakeReviewPanel.tsx:535` use `Number()`, so "$2,500" is not saved.
   - `utils.ts:38` takes the largest of every number.
   - `catalogueConditions.ts:57` takes numbers only, while the story's amount is held as words ("$5,468.45", `storyStated.ts:159`).
     So the over-$50,000 notes never show for a story amount. `formContext.ts:25` parses the same words to a number.
8. **The printable case file misses the story's amount.**
   - `case-file/page.tsx:88` reads `caseFileOfMaster`, which has no story-stated facts.
   - The case page and page 2 read `flowCaseFileOf` (`cases/[id]/page.tsx:214`, `app/builder/_flow/useFlowRecord.ts:17`).
   - When: always for the person being sued in Small Claims, and for anyone before the story's amount is saved as an answer.
9. **Civil and Family drafts ignore the case file.**
   - `startingDocumentDraft.ts:73` reads `extra.amountClaimed`, else `damagesBreakdown`. The Small Claims draft reads the case
     file (`claimDraftEngine.ts:167`).
   - For the person responding, `damagesBreakdown` is "Which part of the amount you dispute" (`intakeReview.ts:85`). That text
     can print as "Amount entered:" (`startingDocumentDraft.ts:84`) or as "The Plaintiff claims ..."
     (`claimDraftEngine.ts:77,120`).
10. **The generic PDF filler puts the claim amount in every box named "amount" or "damages"** (`generate-form/route.ts:879-882`).
    - That includes boxes the form maps leave blank on purpose: Form 9A's payment terms and admitted amount
      (`form9A.ts:122-128`).
    - Its fallback `deepPick` can take any key named "amount" (`:745`).

    NOT PROVEN by a run.
11. **The case review reads only `extra.amountClaimed`** (`caseReview.ts:271`). `recordedAmountOf` also reads `civilInput`
    and the facts line (`amountNotes.ts:100-106`).
12. **The $50,000 limit is copied in 8 places**:
    - `amountNotes.ts:37`;
    - `jurisdictionRouteRelevance.ts:39`;
    - `courtPathClassifier.ts:186`;
    - `fixedRegimes.ts:183`;
    - `utils.ts:36`;
    - `crossForumNotes.ts:267`;
    - `StageAnswerPanel.tsx:1365` (literal);
    - `applicabilitySuggestions.ts:134` (literal).

    The 29 generated conditions are a ninth (place 22). $200,000 has one copy, `amountNotes.ts:38`, and is written in words
    at `stageSequence.ts:296`.
13. **Formatters of their own beside `formatAmount`**:
    - `CourtAssistantChat.tsx:307` and `:1429`;
    - `fixedRegimes.ts:216` (`toLocaleString("en-CA")`);
    - `conversationIntelligenceEngine.ts:2350` and `courtSimplifiedBrain.ts:2879` (`toLocaleString()` with no locale);
    - `app/page.tsx:22`;
    - raw text at `IntakeReviewPanel.tsx:536`, `startingDocumentDraft.ts:84` and the generic PDF filler.

    `SITE_MAP.md:462` (item 7) still says `slotText` uses `toLocaleString`. It is stale: `slotText` uses `formatAmount` now.
14. **The "against" rule exists twice**: `storyOffers.ts:91-92` (gives the amount) and `storyLines.ts:73-74`, which gives the
    whole sentence as the "The claim against you" value.
15. **"What you want" is rewritten to the held amount for both sides** (`caseFile.ts:629-636`). For the person responding,
    the held amount is the claim against them. NOT PROVEN.
16. **The chat's limit message is role-blind and ignores the recorded amount.**
    - `CourtAssistantChat.tsx:452-462` takes the largest figure in the last message: "suing me for $60,000" counts.
    - It states "proceed through a Superior Court of Justice civil action" with no source.
    - `conversationIntelligenceEngine.ts:2345` flags any number.
17. **`factsOfQuestion.ts:223` reads an AI question about "exact costs" as the amount claimed.** A cost and the claim are one
    fact there. Elsewhere they are kept apart: `storyLines.ts:37` and `claimAmount.ts:43-53`.
18. **The own claim's amount is never set against the $50,000 limit.** The card says to check with the court
    (`flowCopy.ts:89`). This is consistent with the owner's 3 Dec decision, and is listed so a fix does not add a comparison
    by accident.

## Copies (not reading the one owner)

- **The value: there is no one owner yet.** The case file's slot (`caseFile.ts`) is the record. But there are five readers
  with different rules: places 33-36 and 39, plus `IntelligenceOverviewPanel.tsx:158` and `startingDocumentDraft.ts:73`.
  These read the analysis copy, not the case file:
  - `recordedAmountOf` (`amountNotes.ts:97`), read through `caseRecord.ts:167`, `app/builder/page.tsx:2295` and the AI facts;
  - `caseReview.ts:271`;
  - `generate-form/route.ts:742-745`;
  - `startingDocumentDraft.ts:73`;
  - `IntelligenceOverviewPanel.tsx:86-88`.
- **The parse and the format: owner `format/recordedAmount.ts`.** Copies:
  - `applicabilitySuggestions.ts:133`;
  - `CourtAssistantChat.tsx:1204,307`;
  - `IntakeReviewPanel.tsx:535`;
  - `utils.ts:38`;
  - `catalogueConditions.ts:57`;
  - `fixedRegimes.ts:216`;
  - `conversationIntelligenceEngine.ts:2350`;
  - `courtSimplifiedBrain.ts:2879`.
- **Reading an amount from the story: there is no one owner.**
  - `storyReadOf` (`storyStated.ts:61`) is the one for the two pages, with `claimAmount.ts moneyMentions` for the role.
  - Own readers:
    - `fixedRegimes.ts:174`;
    - `courtPathClassifier.ts:188`;
    - `utils.ts:38`;
    - `CourtAssistantChat.tsx:247`;
    - `readingStated.ts:146`;
    - `storyOffers.ts:61`;
    - `storyAnswers.ts:178` (`onlyDollarAmount`);
    - `storyReader.ts:173`;
    - `storyFacts.ts:137,153`;
    - `amountConsistency.ts:35`;
    - `intakeNormalizationEngine.ts:542`;
    - `contradictionDetectionEngine.ts:146`.
- **The limit: there is no owner.** It has 8 copies (disagreement 12).
- **The label: owner `FACT_LABEL` (`ChangeAnswer.tsx:36-44`).**
  - Copy: `CaseFilePanel.tsx:28-37`.
  - Own words:
    - `case-file/page.tsx:229`;
    - `IntelligenceOverviewPanel.tsx:387`;
    - `storyLines.ts:65,74`;
    - `proposalCard.ts:28` ("The amount");
    - `CivilIntake.tsx:487`;
    - `guidedFields.ts:260`;
    - `CourtAssistantChat.tsx:1377`;
    - `recordDrafts.ts:90`;
    - `startingDocumentDraft.ts:66,84`;
    - `caseRecord.ts:256`.

## How searched

- Function names and their callers, in `app/` and `src/` (`.ts` and `.tsx`):
  - `amountClaimed(Text)?`, `recordedAmountOf(`, `parseRecordedAmount`, `formatRecordedAmount`, `formatAmount`;
  - `claimAmountFromStory`, `amountFromStory`, `moneyMentions`, `offeredAmount`;
  - `statedDollarAmounts`, `claimedAmounts(`, `extractDollarAmounts`, `extractClaimAmount`;
  - `heldWordsOf(`, `changedWords(`, `recordWords(`, `heldAmount`, `amountOf`, `form7ADraftFields`;
  - `ownClaimAmount`, `amountAgainst`, `admission`, `paymentHistory`, `damagesBreakdown`, `picture.amount` and `.amount`.
- The limits: `50_000|50000|50,000`, `200_000|200000|200,000`, `SMALL_CLAIMS_LIMIT`, `SMALL_CLAIMS_MAXIMUM`,
  `SIMPLIFIED_LIMIT`, `ONTARIO_SMALL_CLAIMS_LIMIT`, `MONETARY_LIMIT`, `amount-over`.
- Words on screen: "Amount", "Amount claimed", "Amount claimed or disputed", "You recorded", "Your amount", "The claim
  against you", "What you accept you owe", "Amount of your own claim", "Total amount claimed", "What was paid", "$50,000".
- Storage:
  - the `extra.*` and `civilInput.*` keys;
  - the facts route's write target;
  - `sessionStorage` and `localStorage` writes;
  - `supabase/migrations/*amount*`.
- The guard inventory: `caseFileGuardAllowed.json` and `caseFileGuardPatterns.ts:107-110` (rows 73-78, 36, 120).
- Reachability: the importers of each module, and the callers of each `/api/...` route. That is how
  `/api/small-claims/analyze`, `/api/intake/guided-turn` and `form7ADraftFields` were found to have no caller in the site.
- Gap: the guard's patterns (`caseFileGuardPatterns.ts:107-110`) do not match `recordWords`, `changedWords`, `heldWordsOf`,
  `statedDollarAmounts`' siblings (`claimedAmounts`, `extractDollarAmounts`, `extractClaimAmount`), the limit constants or
  the "Amount" labels. This list found those by name and by screen words.

## Owner

- **None yet for the value.** It should be one function on the case file, for example in `caseFile.ts` next to `slotText`. It
  would return the amount held, by its role: the amount claimed, or the claim against them. Every place under "Shown" and
  "Given to the AI" would read it, and `recordedAmountOf` would be read only inside it, for older saved cases.
- **Parse and format:** `src/lib/case-system/format/recordedAmount.ts` (`parseRecordedAmount`, `formatAmount`,
  `formatAmountForForm`, `amountWithCostsNote`).
- **The limit:** none yet. It should be one constant beside `fixedRegimes.ts` `SMALL_CLAIMS_MAXIMUM`, the code rule that
  decides the court (CLAUDE.md s. 2a). It should be read by `amountNotes.ts`, `StageAnswerPanel.tsx`,
  `applicabilitySuggestions.ts`, `jurisdictionRouteRelevance.ts`, `courtPathClassifier.ts`, `crossForumNotes.ts` and
  `utils.ts`. `fixedRegimeFor` should also be given the held amount, not only the story.
- **The story's amount:** `storyReadOf` (`storyStated.ts`) for every page, with the role check of `claimAmount.ts`
  `moneyMentions` applied to the AI reading's amount too.
- **The label:** `FACT_LABEL` (`ChangeAnswer.tsx`), with a "claim against you" label for the person being sued.

## Not checked

- No live run, and no page was looked at on screen. Every place is "not reached by a live run".
- Each of the 84 lines in `moreClaimTypes/*`, the 50 in `claimTypes.ts` and the 12 in `civilClaimTypes.ts` was counted, not
  read one by one.
- Family money figures that are a different fact:
  - child support (`app/builder/_components/ChildSupportIntake.tsx`, `ChildSupportTableCard.tsx`,
    `src/lib/case-system/family/childSupportDraftEngine.ts`, `childSupportFlaPath.ts`);
  - the $150,000 income line (`childSupportScope.ts:124-128`);
  - Form 13 and 13.1 (`src/lib/case-system/forms/maps/familyForm13*.ts`).
- Whether the brain's risk flags (places 78-80) and the analysis engines' amount lines (`evidenceEngine.ts:446`,
  `caseContextEngine.ts:553`, `legalTheoryEngine.ts:83-84`, `civilWorkflowEngine.ts:885`) reach a screen today.
- Whether `CourtAssistantChat`'s Small Claims branches can show. It opens only after an analysis, and only Civil and Family
  run one.
- The exact field names in the official PDFs that the generic filler would match (disagreement 10).
- Tests, scripts and docs other than those cited.
