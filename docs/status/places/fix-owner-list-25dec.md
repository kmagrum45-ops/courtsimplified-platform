# Places list: the owner's fix list of 24 Dec 2026 (live Chrome test of T5 on 07c79c0)

Eleven items, each a rule for every story and court, never a T5 patch. Proof: the free checks only (test:saved-readings,
which now also holds T5's two whole real readings of the paid run of 24 Dec 2026, r3 and r4, and the suites named under
each item). No paid run.

## The facts

1. The drafted reasons' order (A1b): the checked draft's sentences in true date order, arranged by code.
2. The possible later start: the day the loss first showed, after the counted act, with the approved LATER_START line.
3. "The site's checked law list has no entry for your situation yet": shown only when no law is shown for the case.
4. Page 2's Money group: each value once; the claim's breakdown as its own lines.
5. The read events: only what the story states (no worked-out day, no label stating what the quote does not).
6. The evidence checklist and the Documents page: confirmed evidence pre-answers "I have this"; the Documents page lists it.
7. The forms: one box count per form; the defendant's other name on the defendant's line; no under-18 note for a company;
   both other names in the Form 7A draft; drafted reasons labelled as drafted from the confirmed case.
8. The affidavit outline: each sentence once.
9. Small: page 2 after Yes shows "Confirmed" and the next button; the intake opens at the top; page 1's heading when it asks
   nothing; the reading-time line from measured times; "Count my deadline" shows its working.
10. Guide worked examples never a source; production deployed for main's newest commit within 15 minutes.
11. The three migrations (report only, no code).

## Every place

### 1. Drafted reasons
- Stored: the case file's `flow.reasonsDraft` (src/lib/case-system/forms/reasonsDraft.ts:270 flowWithReasonsDraft), written by
  POST /api/cases/facts (app/api/cases/facts/route.ts).
- Worked out: src/lib/case-system/forms/reasonsDraft.ts:220 checkedReasonsDraft (THE ONE CHECKER every draft passes; the order
  is set here, from the confirmed events and the person's own sentences it already holds);
  src/lib/case-system/intelligence/reasonsDraftModel.ts:73 draftReasons (calls the checker);
  src/lib/case-system/forms/claimReasons.ts:289 claimParagraphsOf (the last paragraph: the amount once, with the calculation
  lines; the person's own breakdown sentence is not repeated after them) and :241 defenceParagraphsOf (9A, same paragraphs).
- Shown: app/_components/ReasonsDraft.tsx:74 (the offered draft, printed by claimReasonsOf); Form 7A's reasons box
  (src/lib/case-system/forms/maps/form7A.ts:87); the Form 7A draft (src/lib/case-system/drafts/recordDrafts.ts:180).
- Count: 7 places, 1 owner of the order (checkedReasonsDraft), 1 owner of the last paragraph (claimParagraphsOf).

### 2. The later start
- Stored: the case file's readEvents (the reading's events, each with its `act`), src/lib/case-system/caseFile/storyEvents.ts:160
  checkedEvents (an act mark on an event dropped for its label now moves to the kept event with the same day and quote).
- Worked out: src/lib/case-system/caseFile/limitationStart.ts:120 laterStartOf (THE OWNER: a "found-out" event, else the first
  event after the counted day whose label shows the loss); src/lib/case-system/caseFile/countedFrom.ts:42 countedFromOf (a
  later start shows even when no event on the counted day can be named).
- Shown (every place a counted deadline shows, all through app/_components/CountedFrom.tsx CountedFromLine):
  app/builder/_components/StageAnswerPanel.tsx:633 (the step card), app/_components/IfRightDeadline.tsx:26,
  app/cases/[id]/case-file/page.tsx:197, app/cases/_components/CaseWorkspace.tsx:1319 (Timeline), app/dashboard/page.tsx:136.
  Fed by src/lib/case-system/caseFile/stepDeadlines.ts:90, :101, :205, :265, :307.
- Count: 2 stores and workers, 5 shown places, 1 owner.

### 3. The law block's "no entry" line
- Shown: app/builder/_flow/ResultsBlocks.tsx:204 (the condition) and :225 (the line), words
  src/lib/case-system/copy/flowCopy.ts:405 LAW_FOR_YOU.none. ResultsBlocks is drawn once, app/cases/[id]/page.tsx:380, under the
  step card, whose rules (app/builder/_components/StageAnswerPanel.tsx:201 LimitRule, :219, :996, :1088) are law shown for the
  case.
- Count: 1 condition, 1 shown place.

### 4. Page 2's money lines
- Worked out: src/lib/case-system/flow/reviewLines.ts:56 reviewLines (page 2, THE OWNER of which lines show); its money lines'
  order, src/lib/case-system/caseFile/reviewGroups.ts:10 (agreementTerms moves to "money");
  src/lib/case-system/caseFile/amounts.ts (new amountBreakdownOf: the claim's parts, from the person's own sentence, by code);
  src/lib/case-system/caseFile/storyLines.ts:123 heldExtraLines (the Overview's lines: the same "already shown" rule).
- Shown: app/builder/_flow/CaseTogether.tsx:171 and :342 (page 2's groups), app/cases/_components/CaseFilePanel.tsx:99 (the
  Overview and the Case file, which prints CaseFilePanel).
- Count: 3 workers, 2 shown places, 1 owner (reviewLines; heldExtraLines calls the same rule).

### 5. The read events
- Worked out: src/lib/case-system/caseFile/storyEvents.ts:160 checkedEvents (THE OWNER: the one door from the reading's events
  into the case), called from src/lib/case-system/flow/storyStated.ts:286.
- Shown: page 2's "What happened, in order" (app/builder/_flow/StoryEvents.tsx), the saved events (Timeline, Chronology,
  affidavit outline, drafts), all from readEvents.
- Count: 1 owner, every read event passes it.

### 6. Evidence
- Stored: the case file's `evidence` slot (confirmed list) and the element map `elementStates`.
- Worked out: src/lib/case-system/results/scResults.ts:146 recordedFor (THE OWNER of what an item shows as recorded: the saved
  press first, else covered by the confirmed evidence, new evidenceCovering in src/lib/case-system/results/evidenceCovers.ts).
- Shown: app/builder/_flow/ResultsBlocks.tsx (the checklist), src/lib/case-system/caseReview/caseCheck.ts (the preparation
  bar's evidence items read scResults), app/cases/[id]/documents/page.tsx (new: the evidence the person said they have, each
  with an upload button, app/builder/_components/EvidenceUploadCard.tsx).
- Count: 2 stores, 1 owner, 3 shown places.

### 7. Forms
- Box count: src/lib/case-system/forms/boxCounts.ts:16 boxCounts (THE OWNER); src/lib/case-system/caseReview/caseCheck.ts:297
  formBoxesOf (counted every box, 59 on Form 7A: now boxCounts' filled count); shown
  app/cases/_components/CaseFormLines.tsx and app/_components/CaseCheckList.tsx:38 (src/lib/case-system/copy/caseWords.ts:132).
- "Also known as": src/lib/case-system/forms/maps/form7A.ts:71 (the one shared box: the plaintiff's line only) and the
  defendant's name box (a note); src/lib/case-system/copy/formBoxCopy.ts:113 alsoKnownAsByHand; shown
  app/_components/FilledForm.tsx:99.
- Under 18: src/lib/case-system/forms/maps/form7A.ts:63 and :77, form9A.ts, form10A.ts (a company: "Not used for a company.", the name boxes' words; no under-18 note);
  src/lib/case-system/copy/formBoxCopy.ts:28.
- The Form 7A draft's parties: src/lib/case-system/drafts/recordDrafts.ts:76 partyLines (every draft's parties: "Also known as").
- The drafted reasons' label: src/lib/case-system/drafts/recordDrafts.ts:180; src/lib/case-system/copy/flowCopy.ts:628
  REASONS_DRAFT.intro.
- Count: 9 places, owners as named.

### 8. Affidavit outline
- Worked out: src/lib/case-system/drafts/caseDrafts.ts:263 affidavitOutlineDraft (THE OWNER: each sentence once).
- Shown: app/cases/[id]/drafts/page.tsx (the Drafts page), through src/lib/case-system/drafts/recordDrafts.ts:399.
- Count: 1 owner, 1 shown place; the free check reads it (scripts/verification/verifySavedReadings.ts).

### 9. Small
- Page 2 after Yes: app/builder/_flow/CaseTogether.tsx (confirmStory and the confirmed line).
- Intake at the top: app/builder/page.tsx:477; app/builder/_flow/CaseQuestions.tsx:104 (the heading takes the page).
- Page 1's heading: app/builder/_flow/CaseQuestions.tsx:275, words src/lib/case-system/copy/askCopy.ts:14 and flowCopy.ts:460.
- The reading-time line: src/lib/case-system/copy/flowCopy.ts:571 READING_PROGRESS.reading (app/_components/HomeLocationGate.tsx).
- "Count my deadline": app/builder/_components/StageAnswerPanel.tsx:2396 (its working under it once counted).
- Count: 5 places.

### 10. Sources and deploys
- Guide examples: src/lib/case-system/retrieval/corpusIndex.ts:300 readPassage and :228 sourcePassages (THE TWO DOORS every
  passage leaves the library by; strategy, the checked answer, story retrieval, named provisions and statute echoes all read
  through them: src/lib/case-system/retrieval/strategy.ts, checkedAnswer.ts:42, storyRetrieval.ts:146, namedProvisions.ts:64,
  statuteEcho.ts:24, passagesForStory.ts:140); the blocks: docs/sources/corpus/examples.json (new).
- Deploys: .github/workflows/courtsimplified-production-deployed.yml (new).

### Built: every file this branch changes, and why
- Item 1: src/lib/case-system/forms/reasonsDraft.ts (inDateOrder in checkedReasonsDraft), src/lib/case-system/forms/claimReasons.ts
  (amountParagraph: the amount once).
- Item 2: src/lib/case-system/caseFile/limitationStart.ts (laterStartOf, showsTheLoss), src/lib/case-system/caseFile/countedFrom.ts
  (a later start with no nameable event on the counted day), app/_components/CountedFrom.tsx (draws it).
- Item 3: src/lib/case-system/results/lawAdvice.ts (showsNoLawEntry), app/builder/_flow/ResultsBlocks.tsx (uses it).
- Item 4: src/lib/case-system/caseFile/moneyOnce.ts (new: THE ONE money rule, MONEY_PAIRS, MONEY_ORDER, moneyFoldsOf),
  src/lib/case-system/caseFile/amounts.ts (new amountBreakdownOf), src/lib/case-system/flow/reviewLines.ts (shownWith, parts),
  src/lib/case-system/caseFile/reviewGroups.ts (agreementTerms in Money), src/lib/case-system/caseFile/storyLines.ts
  (heldExtraLines folds the same way), app/builder/_flow/CaseTogether.tsx (page 2: one card per value, parts, money order),
  app/cases/_components/CaseFilePanel.tsx (the Overview and Case file: the same).
- Item 5: src/lib/case-system/caseFile/storyEvents.ts (checkedEvents: no worked-out day, no label stating more than its quote).
- Item 6: src/lib/case-system/results/evidenceCovers.ts (new: confirmedEvidenceItems, evidenceCovering),
  src/lib/case-system/results/scResults.ts (coveredBy), app/builder/_flow/ResultsBlocks.tsx (the covered-by line),
  app/cases/_components/EvidenceItems.tsx (new: the Documents page's list, an upload button each),
  app/cases/[id]/documents/page.tsx (draws it), app/builder/_components/EvidenceUploadCard.tsx (addCaseFile: the one upload path),
  src/lib/case-system/copy/flowCopy.ts (RESULTS_ELEMENT_COVERED_BY, EVIDENCE_ITEMS_COPY).
- Item 7: src/lib/case-system/caseReview/caseCheck.ts (formBoxesOf counts boxCounts' filled), src/lib/case-system/forms/boxCounts.ts
  (a company's not-used box is not "by hand"), src/lib/case-system/forms/formMap.ts (noteWhen, a box's note),
  app/_components/FilledForm.tsx (draws the note), src/lib/case-system/forms/maps/form7A.ts (the defendant's other name on the
  defendant's line; underEighteenBox), src/lib/case-system/forms/maps/form9A.ts and src/lib/case-system/forms/maps/form10A.ts
  (underEighteenBox: every Small Claims form with the box), src/lib/case-system/forms/mapHelpers.ts (underEighteenBox),
  src/lib/case-system/forms/partyBoxes.ts and src/lib/case-system/forms/maps/enforcementBoxes.ts (FORM_BOX_WHY.notForCompany, one
  copy of the words), src/lib/case-system/copy/formBoxCopy.ts (notForCompany, defendantAlsoKnownAsByHand),
  src/lib/case-system/drafts/recordDrafts.ts (partyLines "Also known as"; the drafted reasons' heading),
  src/lib/case-system/copy/flowCopy.ts (REASONS_DRAFT.intro and draftSection).
- Item 8: src/lib/case-system/drafts/caseDrafts.ts (affidavitOutlineDraft: each sentence once).
- Item 9: app/builder/_flow/CaseTogether.tsx (scrolls "Confirmed" and the next button into view), app/builder/_flow/CaseQuestions.tsx
  (opens at the top; NOTHING_ASKED_HEADING when it asks nothing), src/lib/case-system/copy/askCopy.ts (NOTHING_ASKED_HEADING),
  src/lib/case-system/copy/flowCopy.ts (READING_PROGRESS.reading), app/builder/_components/StageAnswerPanel.tsx (the working under
  "Saved to your case.").
- Item 10: src/lib/case-system/retrieval/corpusIndex.ts (readPassage cuts examples: exampleSpansOf, withoutExamples; every passage
  handed out leaves by readPassage), src/lib/case-system/retrieval/corpusChunker.ts (webPageLines, shared, so a passage is placed in
  the same lines it was cut from), docs/sources/corpus/examples.json (new: 66 blocks in 9 guides),
  .github/workflows/courtsimplified-production-deployed.yml (new), .github/workflows/courtsimplified-ci.yml and package.json
  (test:corpus-examples).
- Checks: scripts/verification/verifyCorpusExamples.ts (new), scripts/verification/verifyLawAdvice.ts (11),
  scripts/verification/verifyClaimReasons.ts (1, 19, 20), scripts/verification/verifyCaseCheck.ts (one count per form),
  scripts/verification/verifyUsualWaitAgrees.ts (5: measured times), scripts/verification/verifySavedReadings.ts (5),
  scripts/verification/savedReadings/expected.ts, pages.ts (the documents view, notes, folded money) and savedCase.ts (kinds),
  scripts/verification/fixtures/saved-readings/T5.json (r3, r4: the 24 Dec paid run's whole readings) and baseline.json,
  tests/browser/flow-step-top.spec.ts (page 1 at the top), tests/browser/acceptance/journeyRows.ts and
  tests/browser/acceptance/small-claims-journeys.spec.ts (the W1 row's name).
- Found by the full free run and fixed: scripts/verification/verifyFormMapsMore.ts 24 (Form 7A: the plaintiff's line on the
  shared box, the defendant's as a note on the defendant's name box, each once), scripts/verification/verifyLimitationStart.ts 5
  ("names nothing" is no event label, with the later start still said), scripts/verification/verifyUiFaults.ts (g) (the
  property through showsNoLawEntry, not the old condition's text); app/cases/_components/EvidenceItems.tsx uses the shared
  WorkingButton (test:working-states); src/lib/case-system/caseFile/amounts.ts reads figures through the one reader,
  format/dollarFigures.ts dollarFiguresIn (test:amount-one-reader); app/cases/[id]/documents/page.tsx reads the court from the
  case home (test:case-file-guard); src/lib/case-system/caseFile/storyEvents.ts: a label may say a day passed or something did
  not happen only when its quote says something did not happen (T1's "and he never paid" keeps its deadline event, round of
  18 Dec 2026, E5; T5's "by November 6, 2026" alone does not; test:story-events 7).

## Owner

1 checkedReasonsDraft (order) and claimParagraphsOf (last paragraph). 2 laterStartOf. 3 lawAdvice.ts showsNoLawEntry. 4
moneyOnce.ts moneyFoldsOf (reviewLines and heldExtraLines both call it) and amounts.ts amountBreakdownOf. 5 checkedEvents. 6
evidenceCovers.ts (scResults recordedFor's fallback; the Documents list). 7 boxCounts; formMap noteWhen; mapHelpers
underEighteenBox; partyLines. 8 affidavitOutlineDraft. 9 each named place. 10 corpusIndex.ts readPassage (withoutExamples).

## How searched

- By function name and callers: `git grep` of checkedReasonsDraft, claimParagraphsOf, laterStartOf, countedFromOf,
  CountedFromLine, LAW_FOR_YOU, reviewLines, heldExtraLines, checkedEvents, recordedFor, boxCounts, formBoxesOf,
  alsoKnownAsByHand, underEighteenByHand, partyLines, affidavitOutlineDraft, readPassage, sourcePassages.
- By the words on screen: "checked law list has no entry", "Your case, together", "Contract price", "Paid by you", "What was
  agreed", "boxes filled", "Also known as", "under 18", "in your words", "Count my deadline", "usually takes", "Example",
  "Worksheet", "passed, not paid".
- By the free check: test:saved-readings' pages (scripts/verification/savedReadings/pages.ts) print every page's values for T5.

## Found, not fixed

- T5's "What you want" also asks for "pre-judgment and post-judgment interest and court costs": folded into the amount's line,
  its words are not drawn there. Interest shows on its own lines; the costs request is printed in the Form 7A reasons (the
  person's own sentence is kept when it asks for costs), but not on page 2.
- T5's "Paid $165 for tow" event is gone: its day is "that day", worked out, not written (item 5, literally). The payment stays in
  the "Car towed" event's quote and in "What was paid".
- T5's "Brake job and additional work completed" event is gone: its label says more than its quote ("When I picked up the car ...
  they charged me $2,140"). Its work-done mark moves to "Charged $2,140 at pickup", which the deadline is now counted from.
- With no AI reading, code alone reads T5's amount as $420 (the last figure of the "I want" sentence); the item 4 rows wait for
  the reading there (the form row for $8,895 already failed with no reading).
- T5's reading r2 lists no repair bill, so its "amount claimed" item is not answered by evidence there (correctly).

- "Charged" has no fact of its own: page 2's Money group shows what was agreed, what was paid and the amount claimed; the
  charge stays in "What happened, in order" (the event "Charged $2,140 at pickup").
