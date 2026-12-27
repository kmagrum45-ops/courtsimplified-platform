# Places list: drafting, events, evidence, case strategy and the small items (owner's retest of test B and live test of L-1, 27 Dec 2026)

One PR bundling the branches below by area (site owner, 27 Dec 2026: "Bundle into 2 PRs ... each PR is one area"). Each branch's own list is kept beside this one; their sections are joined here under each heading.

## The fact

### From fix-owner-retest-b-reasons-strategy.md: the defence's reasons keep the plaintiff's claim as the plaintiff's, and say "I owe nothing" once; case strategy never cuts a word (owner's retest of test B, 27 Dec 2026, items 2 and 6)

- Item 2: "Defence reasons (A1b for 9A): what the plaintiff claims stays the plaintiff's claim, never the defendant's own
  statement: 'The plaintiff claims $3,200, saying that a branch from my maple tree fell on her garage roof on August 14,
  2026.' Keep the amount claimed. Don't say 'I owe nothing' twice. Add a check on all defendant fixtures."
- Item 6: "Case strategy: no sentence or heading cut mid-word ('you intend to rely on tha', 'award her up to t', 'each
  required elem.'); numbering in order with no repeats."

Courts and sides: item 2, Small Claims, the person being sued (Form 9A, built by code and drafted); item 6, the strategy
section, every court and side.

**Causes (read in the code and run on the saved readings, free):**
- Item 2: Form 9A's code paragraphs print the person's sentence "She claims $3,200 because a branch ... fell ..." word for
  word among their own (`ownParagraphsOf`), so "because" states the plaintiff's cause as the defendant's; a drafted 9A
  (A1b) can restate it in the first person ("On August 14, 2026, a branch from my maple tree fell on her garage roof."). Frame
  2 prints "I do not accept that I owe any of the amount claimed." and change g then adds their own denial ("I don't think
  I owe her anything."), checked only against the paragraphs, never frame 2.
- Item 6: the checked answer cuts each unconfirmed point's topic at 80 characters (`checkedAnswer.ts` :478, :616-617,
  :624-625) and the panel prints them with a full stop ("each required elem."); each of the strategy's four seats draws its
  own numbered list and references, so numbers restart and one source gets two numbers.

**The fix:**
- Item 2: one function, `claimedAgainstParagraph` (claimReasons.ts), finds the person's sentence saying what is claimed from
  them (a claim word and the amount claimed against them) and prints it as the plaintiff's: "The plaintiff claims {the
  amount as they wrote it}, saying that {their words after "because" or "saying"}." Both 9A paths print it after frame 2;
  the code path leaves the sentence out of the person's own paragraphs; the drafted path leaves out a drafted sentence that
  restates the plaintiff's words as the person's own (and prints the paragraph only when the draft does not already give the
  amount claimed). Change g prints nothing when frame 2 already says "I do not accept that I owe any of the amount claimed."
  and their denial names no one else (T2's "if anyone owes her it's Stoneline, not me" stays).
- Item 6: one `topicOf` (checkedAnswer.ts) gives a point's topic as its whole first sentence, never cut; the strategy panel
  numbers its references once across its seats.

### From fix-owner-retest-b-check-step.md: "Check my case file" shows its result; a step is "your answer at the start" only when it was; later steps say what brings them (owner's retest of test B, 27 Dec 2026, items 5, 7 and 9)

- Item 5: "Check my case file" shows nothing after running (empty under "Check again"), as in earlier tests.
- Item 7: after "Open this step", a stage is labelled "(your answer at the start)" when the person never gave it.
- Item 9: "Steps that usually come next" lists "Noted in default" as if it happened; later steps must read as possible
  ("may come next if…").

Courts and sides: all three courts, both sides (item 5: every case page; item 7: every step saved by "Open this step" or the
step picker; item 9: every later step on the Forms tab; the noting step itself is Small Claims, the person sued).

**Causes (read in the code and run on the live-B reading, free):**
- Item 5: on the case page the panel is mounted with `checkShown` (the page lists the check above it, "Things to sort out"),
  keeps only what the AI located, and draws `null` when the AI kept nothing and the check has items: nearly every case. The
  fresh check the route returns was thrown away, so "Things to sort out" did not change either.
- Item 7: `StageConfirmation` adds "(your answer at the start)" whenever it is given the step's words with no quoted basis;
  both pages give it the step `chosenStepIn` returns, which is the step saved by "Open this step" first (S3: "I missed the 20
  days — is it too late to defend myself?", never Daniel's start answer: his start situation gives no step).
- Item 9: the Forms tab lists `stepsInOrder`'s `soon` and `later` by title only; the map move that brings each (its `when`,
  in the map's own words, quoting its rule) was never shown there.

**The fix:**
- Item 5: the case layout's one check (`CaseCheckContext`) gains `refresh`; the panel calls it after a run, so "Things to
  sort out" redraws from the fresh check, and the panel always shows its result: what the AI located, or, on the case page,
  a line saying the full read found nothing more than the list above (`REVIEW_NOTHING_MORE`, ours, no law), or the existing
  "Nothing missing, unclear or mismatched was found." when that is true.
- Item 7: one function, `chosenStepWithSource` (caseStep.ts), returns the step and whether it is the start answers' step;
  both pages pass `fromStart`, and the label shows only then.
- Item 9: one function, `howStepsCome` (stepsInOrder.ts), gives each later step the map move that brings it from the step
  before; the Forms tab writes "May come next if: {the move's when}" under each (the owner's words "may come next if";
  the `when` is the map's own, already shown in "What can happen next").

### From fix-owner-retest-b-evidence-small.md: one "Still to do" line per piece of evidence for the person sued; four small items (owner's retest of test B, 27 Dec 2026, items 8 and 10)

- Item 8: "one 'Still to do' line per piece of evidence (the arborist report and wind warning were asked twice)".
- Item 10: "no doubled quotation marks around official quotes; button 'Upload the Plaintiff's Claim you were served with';
  filing fees not under 'Your evidence' in the Case file; after confirming, show 'Confirmed' and the next button, not the
  footer".

Courts and sides: item 8, the person being sued in Small Claims (every defendant view with evidence examples; the tree view
of #959 today); item 10 (a) Small Claims defence once its time ran out, (b) Small Claims person sued, (c) every case's Case
file, (d) page 2 (Small Claims).

**Causes (read in the code, item 8 run on the live-B reading, free):**
- Item 8: `scResults` worked out which item each piece of evidence proves for both sides, then returned no links for the
  person being sued (`evidenceLinks: responding ? []`), so the case check counted every piece as proving nothing and listed
  both each checklist item's own example ("Upload your arborist's inspection report …") and each piece ("Upload your
  arborist's written assessment …").
- Item 10 (a): StageAnswerPanel.tsx writes “ ” around a `TermsExplained ... quoted`, which writes its own.
- Item 10 (b): the preparation bar's upload line is "Upload your " + the item's first example ("Upload your Plaintiff's
  Claim (Form 7A) and every attached page").
- Item 10 (c): the Case file prints the fees right after the fact lines, with no heading of their own, so they sit under
  the last group printed, "Your evidence".
- Item 10 (d): "Confirmed" and the next button show only once the list folds; before it folds, "Confirmed" alone; and the
  smooth, centred scroll runs while the long list collapses, leaving the page at its bottom (the footer).

**The fix:**
- Item 8: `scResults` returns the links it worked out for both sides (`evidenceLinksOf`, the one owner); the case check then
  lists one line per piece.
- Item 10 (a): the outer marks go.
- Item 10 (b): the upload line's own words for the served claim (`PREPARATION_WORDS.upload`, the one place it is worded): the
  owner's "Upload the Plaintiff's Claim you were served with".
- Item 10 (c): the fees print under their own heading, "What it costs" (the next-step card's own heading, now one text
  `COSTS_HEADING` read by both).
- Item 10 (d): one "Confirmed" block (`ConfirmedNext`) with the next button, shown folded or not; scrolled to its top at once
  after the fold.

### From fix-l1-events-evidence.md: a due day once, with no source the story does not give; a document's purpose from what the story says it is (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

- Item 5: "Events: October 1, 2026 once. Never add a source the story doesn't give (it said the start date was 'in the
  written quote'; Laura didn't say that)."
- Item 6: "Evidence purpose: the November 10 letter is proof of the demand for the refund, not proof of the agreement. Each
  document's purpose comes from what the story says it is."

Courts and sides: every story with a due day (all courts; the code reads the story, not the court) and every Small Claims
kind with a checklist (the person bringing the claim; the person sued has no evidence links).

**Causes (run on L-1's saved real reading, free):**
- Item 5: the reading gives "Promised start; never showed up" on 2026-10-01 with the quote "He promised to start on October
  1, 2026. He never showed up."; the code's due day (obligationDates.ts) is the same day from "He promised to start on
  October 1, 2026." `withObligationDates` joins a due day to an event only when the two quotes are EQUAL, so the code added
  a second October 1 event. Its label took "written quote" from the earlier sentence "We signed a written quote." although
  the day's own sentence says where the day came from ("He promised").
- Item 6: the letter "November 10, 2026 emailed letter requesting the deposit back within 14 days" shares only "deposit" with
  both "An agreement was made and a deposit was paid" and "The deposit was not refunded after the cancellation"; the tie goes
  to the first listed. "requesting" never meets the refund item's "Requests for the refund", "Messages asking for the
  deposit back" or "Demand letter", and the story's own sentence for the letter ("I emailed him a letter asking for my
  $4,500 back") is read only for an item that writes a dollar figure.

**The fix:**
- Item 5 (obligationDates.ts): a due day joins the event whose quote holds its sentence (not only an equal quote); an
  agreement named in an earlier sentence is added to the label only when the day's own sentence gives no source of its own
  (a promise, or something said or told).
- Item 6 (evidenceCovers.ts): asking, requesting and demanding are one word for the matcher ("request"); an item's words
  include the story's sentence that writes its day, as they already include the sentence that writes its dollar figure.


### Added in the bundle: the served claim's upload button (retest of test B, item 10)

The served claim's upload button is the owner's "Upload the Plaintiff's Claim you were served with", kept with the kind's own example as data, never by matching the example's words in code (test:side-one-owner counted the word match in caseWords.ts as a new reader of side).

## Every place

### From fix-owner-retest-b-reasons-strategy.md: the defence's reasons keep the plaintiff's claim as the plaintiff's, and say "I owe nothing" once; case strategy never cuts a word (owner's retest of test B, 27 Dec 2026, items 2 and 6)

(Line numbers are before the edit.)

**Item 2**
- [src/lib/case-system/forms/claimReasons.ts:290](src/lib/case-system/forms/claimReasons.ts#L290): `defenceCodeParagraphsOf` (the code path).
- [src/lib/case-system/forms/claimReasons.ts:262](src/lib/case-system/forms/claimReasons.ts#L262): `defenceParagraphsOf` (the drafted path).
- [src/lib/case-system/forms/claimReasons.ts:303](src/lib/case-system/forms/claimReasons.ts#L303): `raisedSentence` (change g).
- [src/lib/case-system/forms/claimReasons.ts:317](src/lib/case-system/forms/claimReasons.ts#L317): `acceptedSentence` (frame 2), unchanged.
- [src/lib/case-system/forms/claimReasons.ts:204](src/lib/case-system/forms/claimReasons.ts#L204): `claimReasonsOf`, what Form 9A's reasons box, the Drafts page and the Forms tab print.
- [src/lib/case-system/forms/admission.ts:53](src/lib/case-system/forms/admission.ts#L53): `amountClaimedAgainst`, read.

**Item 6**
- [src/lib/case-system/retrieval/checkedAnswer.ts:478](src/lib/case-system/retrieval/checkedAnswer.ts#L478), [:616](src/lib/case-system/retrieval/checkedAnswer.ts#L616), [:624](src/lib/case-system/retrieval/checkedAnswer.ts#L624): the cuts.
- [app/_components/CheckedAnswerPanel.tsx:20](app/_components/CheckedAnswerPanel.tsx#L20): `numberedSources`; the "could not confirm" line at :122.
- [app/_components/StrategyPanel.tsx:70](app/_components/StrategyPanel.tsx#L70): one panel per seat.

**Checks**
- `test:claim-reasons` (verifyClaimReasons.ts): over every defendant saved reading (S3's three, T2's two), the claim is the plaintiff's ("The plaintiff claims"), the amount once, one denial; checks 15 and 15b follow the rule.
- `test:checked-answer`, `test:strategy`: no topic cut mid-word; one numbering across the seats.

### From fix-owner-retest-b-check-step.md: "Check my case file" shows its result; a step is "your answer at the start" only when it was; later steps say what brings them (owner's retest of test B, 27 Dec 2026, items 5, 7 and 9)

(Line numbers are before the edit.)

**Item 5**
- [app/builder/_components/CaseReviewPanel.tsx:112](app/builder/_components/CaseReviewPanel.tsx#L112): the `null` when the AI kept nothing; `runReview` at :34.
- [app/cases/[id]/page.tsx:400](app/cases/[id]/page.tsx#L400): the panel on the case page, with `checkShown`; "Things to sort out" at :398.
- [app/cases/[id]/layout.tsx:226](app/cases/[id]/layout.tsx#L226): `useCaseCheck`, the one check every case page reads.
- [app/cases/_components/CaseHomeContext.tsx:49](app/cases/_components/CaseHomeContext.tsx#L49): `CaseCheckContext`'s type.
- [app/builder/page.tsx:2301](app/builder/page.tsx#L2301): the builder's panel (no `checkShown`; lists the check itself), unchanged.
- [src/lib/case-system/copy/caseWords.ts:154](src/lib/case-system/copy/caseWords.ts#L154): `REVIEW_NOTHING_FOUND`; `REVIEW_NOTHING_MORE` beside it.

**Item 7**
- [app/builder/_components/StageConfirmation.tsx:134](app/builder/_components/StageConfirmation.tsx#L134): the label.
- [app/cases/[id]/page.tsx:277](app/cases/[id]/page.tsx#L277), [app/builder/page.tsx:2208](app/builder/page.tsx#L2208): the two callers.
- [src/lib/case-system/caseStep.ts:135](src/lib/case-system/caseStep.ts#L135): `chosenStepIn`; `chosenStepWithSource` beside it.

**Item 9**
- [app/cases/[id]/forms/page.tsx:54](app/cases/[id]/forms/page.tsx#L54): `otherStep`, each later step's row; the lists at :121-131.
- [src/lib/case-system/stage-map/stepsInOrder.ts:109](src/lib/case-system/stage-map/stepsInOrder.ts#L109): `stepsInOrder`; `howStepsCome` beside it.
- [src/lib/case-system/copy/flowCopy.ts:638](src/lib/case-system/copy/flowCopy.ts#L638): `FORMS_STEPS.mayComeIf`.
- [app/_components/WhatComesNext.tsx:125](app/_components/WhatComesNext.tsx#L125): the same `when` words already shown, unchanged.

**Checks**
- `test:case-check` (verifyCaseCheck.ts): the panel never draws nothing after a run; the run refreshes the layout's check.
- `test:step-one-owner` (verifyStepOneOwner.ts): a saved step with a start situation that gives none is not from the start; the label shows only from the start.
- `test:steps-in-order` (verifyStepsInOrder.ts): every later step has its map move; the Forms tab writes each one's condition.

### From fix-owner-retest-b-evidence-small.md: one "Still to do" line per piece of evidence for the person sued; four small items (owner's retest of test B, 27 Dec 2026, items 8 and 10)

(Line numbers are before the edit.)

**Item 8**
- [src/lib/case-system/results/scResults.ts:455](src/lib/case-system/results/scResults.ts#L455): `evidenceLinks` and `linkTargets` for both sides; worked out at :384.
- [src/lib/case-system/caseReview/caseCheckOfCase.ts:77](src/lib/case-system/caseReview/caseCheckOfCase.ts#L77): reads the links (unchanged).
- [app/cases/[id]/documents/page.tsx:28](app/cases/[id]/documents/page.tsx#L28): the Documents page's "Shows" line reads the links (now for the person sued too).

**Item 10 (a)**
- [app/builder/_components/StageAnswerPanel.tsx:668](app/builder/_components/StageAnswerPanel.tsx#L668): the doubled marks; every other `quoted` caller (StageAnswerPanel.tsx:252, :731, :762, :774; FormGuideList.tsx:73; NextStepPractical.tsx:33, :349) writes none.

**Item 10 (b)**
- [src/lib/case-system/copy/caseWords.ts:115](src/lib/case-system/copy/caseWords.ts#L115): `PREPARATION_WORDS.upload`.
- [src/lib/case-system/caseReview/caseCheck.ts:293](src/lib/case-system/caseReview/caseCheck.ts#L293): its one caller.

**Item 10 (c)**
- [app/cases/[id]/case-file/page.tsx:169](app/cases/[id]/case-file/page.tsx#L169): the fee list, into a section of its own.
- [app/_components/NextStepPractical.tsx:191](app/_components/NextStepPractical.tsx#L191): "What it costs", now `COSTS_HEADING`.
- [src/lib/content-library/nextStepPractical.ts:325](src/lib/content-library/nextStepPractical.ts#L325): `CARD_TEXT.costs`, the one copy of the heading both read.

**Item 10 (d)**
- [app/builder/_flow/CaseTogether.tsx:241](app/builder/_flow/CaseTogether.tsx#L241): the scroll; the folded block at :247; the unfolded "Confirmed" at :393.

**Checks**
- `test:case-check`: the person sued gets one line per piece of evidence (live S3); the served claim's upload words.
- `test:saved-readings`: the documents view's links for the person sued.
- Text checks in `test:case-check` for 10 (a), (c) and (d) where a page's source is the only place to read it.

### From fix-l1-events-evidence.md: a due day once, with no source the story does not give; a document's purpose from what the story says it is (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

(Line numbers are before the edit.)

**Item 5**
- [src/lib/case-system/caseFile/obligationDates.ts:59](src/lib/case-system/caseFile/obligationDates.ts#L59): `agreementOf` (the label's agreement).
- [src/lib/case-system/caseFile/obligationDates.ts:109](src/lib/case-system/caseFile/obligationDates.ts#L109): `withObligationDates` (the join).
- [src/lib/case-system/flow/storyStated.ts:286](src/lib/case-system/flow/storyStated.ts#L286): its one caller (read only; a ten-run key file, not changed).
- Shown: page 2's "What happened, in order", the Timeline, the Chronology, the affidavit outline and the Case file, all from the case file's events (readEvents and the saved case_events rows).

**Item 6**
- [src/lib/case-system/results/evidenceCovers.ts:110](src/lib/case-system/results/evidenceCovers.ts#L110): `evidenceLinksOf`; `itemWords` at :97; `QUOTE_FORMS` at :59.
- Shown: the Documents page's "Shows" line, the Overview checklist's "I have this", the preparation bar's evidence lines and the amount parts' placement (scResults.ts :384 `evidenceLinks`, `partsUnderOf`).

**Checks**
- `test:obligation-dates` (or the suite that reads obligationDates.ts): a due day inside a longer reading quote is one event; no earlier agreement when the day's sentence says "promised".
- `test:evidence-links`: L-1's letter links to "The deposit was not refunded after the cancellation"; the existing T5 links unchanged.
- `test:saved-readings` with L-1's saved reading (scripts/verification/fixtures/saved-readings/L-1.json, one real reading recorded on 27 Dec 2026 as the owner allowed).
- Item 7 (no "I have this" pre-selected): the one place a checklist line was pressed for the person, src/lib/case-system/results/scResults.ts :391 (`recorded: pressed ?? null`; the `coveredBy` field it came from is deleted, read nowhere else). Read by app/builder/_flow/ResultsBlocks.tsx :116 (`shownRecorded`, via scResults `recordedNow`), the Overview checklist and the preparation bar. Count: 1 place set it; 0 copies.


### Added in the bundle: the served claim's upload button

- Stored: src/lib/case-system/intake/claimTypes.ts:294 (`EvidenceCategory.uploadButton`); src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-1.ts:179 (the one kind whose group names the served claim).
- Worked out: src/lib/case-system/results/scResults.ts:337 (`evidenceUploadButtonOf`, beside `evidenceExampleOf`, one chooser `chosenExampleOf`); src/lib/case-system/caseReview/caseCheck.ts:84, :122 (the item's `uploadButton`, `preparationButtonWords`); src/lib/case-system/caseReview/caseCheckOfCase.ts:92 (passes it).
- Deleted: the word match in src/lib/case-system/copy/caseWords.ts:115 (`PREPARATION_WORDS.upload` is "Upload your ..." again for every other example).
- Shown: the preparation bar's "Still to do" button (PreparationBar, through caseCheckOf). Count: 1 owner, 0 copies.

## How searched

### From fix-owner-retest-b-reasons-strategy.md: the defence's reasons keep the plaintiff's claim as the plaintiff's, and say "I owe nothing" once; case strategy never cuts a word (owner's retest of test B, 27 Dec 2026, items 2 and 6)

- Item 2: `grep -rn "defenceCodeParagraphsOf\|defenceParagraphsOf\|raisedSentence\|acceptedSentence"` (claimReasons.ts and the checks); the words "I do not accept that I owe".
- Item 6: `grep -n "slice(0, 80)\|slice(0, 120)"` in checkedAnswer.ts; `grep -rn "numberedSources\|CheckedAnswerPanel"` over app.

### From fix-owner-retest-b-check-step.md: "Check my case file" shows its result; a step is "your answer at the start" only when it was; later steps say what brings them (owner's retest of test B, 27 Dec 2026, items 5, 7 and 9)

- Item 5: `grep -rn "Check again\|Check my case file"` (the panel, its one copy); `grep -rn "CaseCheckContext\|useCaseCheck"` (the layout, the case page, the Forms workspace's own check, unchanged).
- Item 7: `grep -rn "your answer at the start"` (one place, StageConfirmation.tsx); `grep -rn "stepWords="` (the two callers).
- Item 9: `grep -rn "FORMS_STEPS.next\|Steps that usually come next\|order.soon\|order.later"` (the Forms tab only).

### From fix-owner-retest-b-evidence-small.md: one "Still to do" line per piece of evidence for the person sued; four small items (owner's retest of test B, 27 Dec 2026, items 8 and 10)

- Item 8: `grep -rn "\.evidenceLinks\|\.linkTargets"` (caseCheckOfCase.ts, the Documents page).
- Item 10 (a): `grep -rn "quoted"` with TermsExplained over app (8 callers, one writes marks).
- Item 10 (b): `grep -rn "PREPARATION_WORDS.upload\|\.upload("` (one caller); the words "Upload your".
- Item 10 (c): the words "Your evidence" (flowCopy.ts TOGETHER_GROUPS) and `data-testid="case-file-fees"` (one list).
- Item 10 (d): `grep -n "STORY_CONFIRMED\|confirmedRef"` in CaseTogether.tsx (two places, now one block).

### From fix-l1-events-evidence.md: a due day once, with no source the story does not give; a document's purpose from what the story says it is (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

- Item 7: `grep -rn "\"have\""` over src and app for every place that sets the answer (only scResults.ts :167, a saved press, and :396, the pre-selection); `grep -rn coveredBy` (scResults only).

- `grep -rn "Work to start\|written quote"` over src and app; `grep -rn "withObligationDates\|obligationEvents"`.
- `grep -rn "evidenceLinksOf\|evidenceLinks"` over src and app; the L-1 probe printing scResults' links.


### Added in the bundle

- `grep -rn "you were served with\""` over src, app, scripts and tests; `grep -rn "every attached page"` (one kind); `grep -rn "evidenceExample"` (caseCheck, caseCheckOfCase and verifyCaseCheck only).

## Owner

### From fix-owner-retest-b-reasons-strategy.md: the defence's reasons keep the plaintiff's claim as the plaintiff's, and say "I owe nothing" once; case strategy never cuts a word (owner's retest of test B, 27 Dec 2026, items 2 and 6)

Item 2: `claimedAgainstParagraph`. Item 6: `topicOf`; the strategy panel's one numbering.

### From fix-owner-retest-b-check-step.md: "Check my case file" shows its result; a step is "your answer at the start" only when it was; later steps say what brings them (owner's retest of test B, 27 Dec 2026, items 5, 7 and 9)

Item 5: the layout's `CaseCheckContext` for the check, the panel for the run's result. Item 7: `chosenStepWithSource`.
Item 9: `howStepsCome`, reading the map (stageSequence.ts `movesFrom`), never its own words.

### From fix-owner-retest-b-evidence-small.md: one "Still to do" line per piece of evidence for the person sued; four small items (owner's retest of test B, 27 Dec 2026, items 8 and 10)

Item 8: `evidenceLinksOf` through `scResults`. 10 (b): `PREPARATION_WORDS.upload`. 10 (c): `COSTS_HEADING`. 10 (d):
`ConfirmedNext`.

### From fix-l1-events-evidence.md: a due day once, with no source the story does not give; a document's purpose from what the story says it is (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

Item 5: `withObligationDates` (obligationDates.ts). Item 6: `evidenceLinksOf` (evidenceCovers.ts).
