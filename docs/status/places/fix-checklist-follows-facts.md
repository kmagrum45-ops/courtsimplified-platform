# Places: checklist items follow the confirmed facts and answers (owner's Chrome test of 28 Dec 2026, item B)

## The fact

A checklist item the person's facts or answers rule out is never shown, and evidence is never listed under an item whose
condition nothing in the case says happened:

- L-1: the person answered "No" to "Did your November 10, 2026 letter say you were cancelling the agreement?" (a story that
  never says cancel), yet "The work did not start, and the agreement was cancelled" and "The deposit was not refunded after
  the cancellation" still showed.
- M-1: "If the mover held belongings back to get more money" was shown with the person's own demand letter under it ("The
  demand for more money" read "demand" as the letter's), though nothing in the story says the mover held anything back.

An item hidden by an answer stays hidden everywhere: the checklist, the preparation bar, the strategy and the drafts all read
the one list of applicable items.

## Every place

Worked out (the one owner of whether an item applies, and the one owner of what evidence an item lists):
- src/lib/case-system/applicability/itemApplies.ts:18 (itemApplies), its only caller
  src/lib/case-system/results/scResults.ts:310 (evidenceForRecord) and :372 (scResults' shows()).
- the answer that rules items out: src/lib/case-system/caseFile/cpaQuestions.ts:85 (asksLetterCancelled, the question),
  :32 (cancellationItemOf), with the new ruledOutByAnswers beside them.
- what evidence an item lists: src/lib/case-system/results/evidenceCovers.ts:123 (evidenceLinksOf; the cancellation rule at
  :129 and :139), called once from src/lib/case-system/results/scResults.ts:392.

Shown (each reads scResults, never its own list of items):
- the checklist: app/builder/_flow/ResultsBlocks.tsx (line.covered at :137);
- the preparation bar: src/lib/case-system/caseReview/caseCheckOfCase.ts;
- the strategy: app/_components/CaseStrategySection.tsx;
- the drafts: src/lib/case-system/drafts/recordDrafts.ts;
- the forms and documents pages: app/cases/[id]/forms/page.tsx, app/cases/[id]/documents/page.tsx,
  src/lib/case-system/forms/fillable.ts, app/cases/_components/CaseWorkspace.tsx, app/builder/_components/StageAnswerPanel.tsx,
  app/builder/_flow/CaseQuestions.tsx, app/_components/PartiesStep.tsx.

Count: 2 owners changed (itemApplies, evidenceLinksOf), 1 rule added (cpaQuestions.ts ruledOutByAnswers), 11 readers that
already read scResults.

## How searched

- grep `itemApplies(`, `evidenceLinksOf(` and `scResults` imports in app and src (lists above).
- grep the item names "agreement was cancelled", "refunded after the cancellation", "held belongings back".
- grep `name: "If ` in the catalogue (src/lib/case-system/intake/claimTypes.ts, moreClaimTypes/): 38 parts are conditional
  by their own name; the rule is for all of them, in every kind.
- grep `LETTER_CANCELLED_QUESTION` (cpaQuestions.ts, missingFacts.ts, verifyEvidenceLinks.ts).

## Owner

src/lib/case-system/applicability/itemApplies.ts itemApplies: whether an item applies to the case; evidenceCovers.ts
evidenceLinksOf: what evidence an item lists.

# Item J (the same round): after "Yes, this is right", "Confirmed" and "Go to your next step" are in view

## The fact

After page 2's one "Yes, this is right", the block with "Confirmed" and "Go to your next step" is on screen, and stays there
while the page fills in, until the person moves the page themselves.

## Every place

- the block and its one scroll: app/builder/_flow/CaseTogether.tsx:270 (confirmedRef, the scroll after the fold);
- the keeping in view, one copy: app/_components/scrollFocus.ts:23 (keepInView, personMoves, KEEP_IN_VIEW_MS), read by
  CaseTogether.tsx and by page 1's landing, app/builder/_flow/CaseQuestions.tsx:119 (its own loop moved there unchanged).

## How searched

- grep `scrollIntoView` in app (every scroll the pages make), `SETTLE_MS`, `story-confirmed`, `together-next-step`.
- grep the words "Go to your next step" (copy/caseWords.ts GO_TO_NEXT_STEP) and "Confirmed" (STORY_CONFIRMED).

## Owner

app/_components/scrollFocus.ts keepInView: keeping a block in view while a page fills in.

# Item G (the same round): document types

## The fact

An uploaded document's suggested type is what it is: a thread of emails or texts is "Email or text message" even when a
message names an invoice or a quote; a quote naming itself in a title ("Repair Quote") is "Estimate or quote". Only a court
paper naming itself comes before a thread.

## Every place

- the one reader of a document's type: src/lib/case-workspace/documentSuggestions.ts:203 (suggestFromText), its list of
  self-names :90 (SELF_NAMES); called once, app/api/workspace/organisation/route.ts:152 (suggestionFor), shown by the
  Documents panel's suggestion box (app/cases/_components/CaseWorkspace.tsx) with the labels of
  src/lib/case-workspace/documentTypes.ts (DOCUMENT_TYPES).

- a picture with no writing in it: documentSuggestions.ts:237 (pictureWithNoWriting, suggestFromPicture: an image the
  in-browser reader found no text in, readStatus.ts OCR_FAILED_NOTICE), offered by the route (wantsSuggestions,
  suggestionFor) as a photo, quoting nothing; the panel's "it says" shows only words the document wrote
  (CaseWorkspace.tsx said).

Not done here, and why: a thread's several dated emails marking each event as uploaded (D1 multi-date items): a document
holds one day today, and marking several events from one file is its own change. The owner's M-1 files are only in
production case cec60a50 (Lane B has none), so the exact files are not re-read here: asked of the owner.

## How searched

- grep `suggestFromText(`, `SELF_NAMES`, `email-or-text-message`, `estimate-quote`, `photo-or-video` in app and src.
- grep the labels "Email or text message", "Estimate or quote", "Photo or video" (documentTypes.ts).

## Owner

src/lib/case-workspace/documentSuggestions.ts suggestFromText: a document's suggested type.

# Item H (the same round): case strategy, every part shown and the true wait

## The fact

Each of the strategy's four parts is shown with its heading; a part with nothing confirmed says why in plain words. The wait
stated is the true one: each part runs side by side for up to 150 seconds (src/lib/case-system/retrieval/checkedAnswer.ts:95
ANSWER_TIME_MS), so "up to two minutes" was short and is now "up to three minutes".

## Every place

- the parts: src/lib/case-system/retrieval/strategy.ts:84 (buildStrategy: every seat returned, with toStepCard, the
  statements left to the step card by isMapOwnedInstruction);
- the route: app/api/case/strategy/route.ts:105 (it dropped every "unavailable" part; now returns all four);
- the page: app/_components/StrategyPanel.tsx:27 (STRATEGY_WORKING, STRATEGY_PART_EMPTY, STRATEGY_PART_ON_STEP_CARD), drawn
  on the case page through app/_components/CaseStrategySection.tsx.

- no stray numbers, no question said back: strategy.ts withoutListNumber and buildStrategy (a statement's own list number,
  "3. The defendant may ...", is left off, since statements left to the step card leave gaps; a statement that is only a
  question is dropped). S3's strategy as drawn exists only in the owner's test, so the cause is the likeliest one in the
  code, not one read from S3's own output: to be seen in the Lane B round.

## How searched

- grep `buildStrategy(`, `/api/case/strategy`, `StrategyPanel`, `status !== "unavailable"` in app and src.
- grep the words "Steps, tools and timing", "up to two minutes" (strategy, how-answers-are-checked, usualWait.ts).

## Owner

src/lib/case-system/retrieval/strategy.ts buildStrategy: the strategy's parts; StrategyPanel.tsx: how they are shown.
