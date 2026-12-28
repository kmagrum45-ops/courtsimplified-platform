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

# Item A (the same round), the kind half: the Consumer Protection Act s. 10 point on any consumer case (owner's Chrome test of M-1, 28 Dec 2026, item A)

## The fact

The s. 10 point (an estimate exceeded by more than 10 per cent) is asked about and shown on ANY Small Claims kind that
applies the Consumer Protection Act to a consumer agreement, once the person confirms the other side gave an estimate
and charged more. Before: only the 6 kinds whose own catalogue carried an s. 10 item (contractor work, home services, an
item damaged by a service, a website build, the homeowner who won't pay, the defence to a contractor). M-1 (a moving
company, $1,850 estimate, $2,490 charged) was never asked, and the point never showed.

Which kinds apply the Act is read from the catalogue's own verified text: a Small Claims kind that cites the Consumer
Protection Act and never says the Act does not apply to it (business to business and franchises, "none of whom is a
consumer"; real property, s. 2 (2) (f); regulated health services, s. 2 (2) (e); investments, s. 2 (2)). 52 kinds cite
the Act: 6 carried the point, 37 gain it (43 in all), 9 stay out by their own words.

## Every place

Stored:
- the point's item: ONE copy, src/lib/case-system/intake/cpaEstimatePoint.ts (the same text, source and record as
  sc-goods-and-services-3.ts estimate-exceeded-dmg, verified 2026-10-07 against
  docs/sources/corpus/consumer-protection-act-2002.txt s. 10 (1)-(3));
- the verification records: docs/sources/catalogue-verification/cpa-estimate-point.json (one per kind it joins, the
  fingerprint the same as the record it copies, since the text is the same);
- the person's answer: file.answers["sc-estimate-exceeded"] (unchanged).

Worked out:
- which kinds carry it: src/lib/case-system/intake/claimTypes.ts:6267 CLAIM_TYPES, through
  src/lib/case-system/intake/cpaEstimatePoint.ts:62 withEstimatePoint;
- when it shows: src/lib/case-system/applicability/catalogueConditions.generated.ts (regenerated by
  scripts/content/generateCatalogueConditions.ts, which names an s. 10 item by its text). The s. 10 point no longer also
  waits on the fact "consumerAgreement", which nothing on the site records (readingAnswersOf supplies only the newspaper,
  under-18, bankruptcy and estimate answers): that hid it for good on the mover and on the website build's own s. 10 item;
- whom it is asked of: src/lib/case-system/caseFile/estimateExceeded.ts kindCarriesEstimatePoint (read from the
  generated conditions, so it follows), consumerSideOf (src/lib/case-system/caseFile/estimateExceeded.ts:31 CONSUMER_IS_SUED gains the two kinds the supplier brings: unpaid
  lesson or child-care fees, club or association dues), read by factRegistry.ts:114;
- when it is asked: src/lib/case-system/caseFile/missingFacts.ts:295 (the checked reading's estimate, unchanged).

Shown (unchanged code, more kinds): the checklist and results (results/scResults.ts), the story fit list
(results/storyFit.ts:97), page 1's question (missingFacts.ts:266), page 2's confirm line (readingStated.ts:236).

## How searched

- grep `kindCarriesEstimatePoint`, `consumerSideOf`, `waitsOnEstimate`, `ESTIMATE_QUESTION`, `estimateExceeded` in app,
  src and scripts;
- grep the words "charges more than its estimate" and "s. 10(1) of the Consumer Protection Act" in src;
- every Small Claims kind's text read for "Consumer Protection Act" and for "does not apply", "none of whom is a
  consumer", "exempt from the application" (52 cite it: 6 carried the point, 37 join, 9 stay out);
- every fact a generated condition waits on, against what readingAnswersOf supplies (the only source of the answers:
  scResults' default, every caller passes undefined).

Found and NOT fixed here (the owner's "audit the other fact-triggered points"): items that wait on a fact nothing
records can never show, on main today: consumerAgreement 47 (besides s. 10), employment 19, residentialTenancy 15,
insurerInvolved 3, loanRepayableOnDemand 3, moneyOwed 5. Each needs a decision on what records the fact; reported to the
owner.

## Owner

src/lib/case-system/intake/cpaEstimatePoint.ts: the point's one copy and which kinds carry it.

# Item I (the same Chrome test): contacts keep what was said

## The fact

A contact the story gives (a ticked event on page 2, saved by "Yes, this is right") keeps what it was about: its saved
description is the event's own summary (its label, as the person left it on page 2), so the Communication log, the
Timeline and the Case file show it under the headline, not only "Sent by email".

## Every place

- the save request: src/lib/case-system/caseFile/storyContacts.ts:156 contactSaveOf (the contact and its description, one
  owner), called by app/builder/_flow/StoryEvents.tsx:101 contactPartOf (it built the contact part itself before);
- stored: case_events.description, read as the log row's summary at src/lib/case-workspace/communicationLog.ts:339 contactRowOf
  (summary: event.description);
- shown: the Communication log and Timeline rows (communicationLog.ts communicationTimeline, detail: entry.summary), the
  Case file's log (app/cases/[id]/case-file/page.tsx, through buildCommunicationLog from
  app/api/workspace/organisation/route.ts), the affidavit outline's first-person line (app/cases/[id]/drafts/page.tsx,
  communicationLog.ts firstPersonLine).

## How searched

- grep `contactRequestOf(`, `contactRowOf`, `communicationTimeline`, `buildCommunicationLog`, `firstPersonLine`,
  `summary: event.description` in app and src;
- grep the words "Sent by" and "Received from" (communicationLog.ts toEntry, the headline).

## Owner

src/lib/case-system/caseFile/storyContacts.ts: what a story contact saves.

# Item K (review of 28 Dec 2026, the box map's count): the case page's fact lines, worked out by one function the page and its check both read

## The fact

Which fact lines the case page ("What we have so far", the Overview, and the printed Case file tab) draws, each line's labels and
words, which held extra lines are drawn on their own and which join another line, and the group each goes under. Until now the
panel worked this out inline in its component, and the box map's free check built its own copy of the page from two other lists
(flow/reviewLines.ts reviewLines and storyLines.ts heldExtraLines). Both lists hold the person's answers, so every answer with no
slot of its own was counted twice ("Court office you will file at", "What was paid", "Charged more than the estimate"): the
check's count of "lines shown twice on one page" was not the page's.

## Every place

Worked out (the one owner, new): src/lib/case-system/caseFile/caseFilePanelLines.ts:101 (caseFilePanelLines), :38 (shownValue)
and :174 (caseFilePanelText, the same rows as text), moved out of the panel (its shownValue, which facts are listed, the folded
money line, the joined labels, the story lines, and the extra lines' filter).

Shown (each reads the one owner):
- app/cases/_components/CaseFilePanel.tsx:50 (the panel reads the rows; drawn from :33), drawn by app/cases/[id]/layout.tsx:305 (the Overview) and
  app/cases/_components/CaseFactsPanel.tsx:21 (the printed Case file tab).
- the free check's copy of the Overview and the Case file: scripts/verification/savedReadings/pages.ts:137 (the panel's part), :143 (overview)
  and :184 (caseFile, the panel printed and the page's own sections, never the Overview's step, forms and deadline lines), read by scripts/verification/verifyBoxMapStories.ts and scripts/verification/verifySavedReadings.ts.

Not this fact (they draw their own page, and stay): page 2 ("Your case, together", app/builder/_flow/CaseTogether.tsx:397, reads
reviewLines, and the check's page-2 view keeps reviewWords at scripts/verification/savedReadings/pages.ts:124).

Count: 1 owner (new), 2 page places, 2 check places.

Guards: test:stale-copies (g) (the panel works out no line itself; the check's views read the same rows) and test:saved-readings
check 10 (the Overview and the Case file draw each line once, for every story and reading; 10a a planted duplicate is named).

## How searched

- grep "CaseFilePanel" in app, src, scripts: the two pages above, plus verifyChangePath.ts, verifyClaimKindOneValue.ts and
  verifyWantsFollowAmount.ts, which draw the panel itself.
- grep "listedSlotFacts", "heldExtraLines(", "togetherBySentence(" in app, src, scripts: the panel is the only page that lists
  slot facts with the extra lines; pages.ts:143 was the check's second copy.
- grep "CaseFilePanel.tsx" in scripts and tests: 23 files read its source text; each one whose pattern moved with the code
  reads the new file.
- the words: "What we have so far" is drawn only by CaseFilePanel.tsx.

## Owner

src/lib/case-system/caseFile/caseFilePanelLines.ts caseFilePanelLines.
