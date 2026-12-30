# Places list: the CPA s. 10 estimate point's heading, by side

## The fact

Which heading the Consumer Protection Act, 2002 s. 10 estimate point shows under. Site owner, 29 Dec 2026 (decision 4,
item 11 of the live Chrome test): under "What you will need to show" when the consumer is the one suing (M-1, Priya);
under "What the other side may raise" only when the consumer is the one sued. Before this change it was stored as a
consideration, so a consumer suing saw their own point under "What the other side may raise" (the case page's strategy
section).

## Every place

Stored (the library, unchanged):

- src/lib/case-system/intake/cpaEstimatePoint.ts:24 `CPA_ESTIMATE_POINT`, a defendantConsideration added to every kind that applies the Act (38 kinds).
- The kinds' own s. 10 considerations: sc-goods-and-services-3.ts and the contractor kinds (5 more items, each waiting on the fact `estimateExceeded`, catalogueConditions.generated.ts).

Worked out:

- src/lib/case-system/caseFile/estimateExceeded.ts:39 `consumerSideOf`, the side the consumer is on in a kind (the one owner of "whose point it is"). New here: `consumerOwnsPointAsPersonSuing`.
- src/lib/case-system/results/kindView.ts:42 `considerationsForSide`, the considerations for the person's side (unchanged).
- src/lib/case-system/results/scResults.ts:418 `sideConsiderations`. The one place that decides which list a consideration goes in: `considerations` (the person suing's "What the other side may raise"), `raise` (the person sued's points), `leading`, and now `elements` for the consumer's own s. 10 point when they sue. **The one owner.**

Shown (each reads scResults, none decides the heading itself):

- app/builder/_flow/ResultsBlocks.tsx:64, 198: `results.elements` under "What you will need to show" (page 2 and the case page's Overview).
- app/_components/CaseStrategySection.tsx:25: `results.considerations` under "What the other side may raise".
- src/lib/case-system/caseReview/caseCheckOfCase.ts:68: the preparation bar's checklist, `elements` plus `raise`.
- app/cases/_components/CaseWorkspace.tsx:1413: the document-link targets, `elements` plus `raise`.
- src/lib/case-system/results/storyFit.ts:97: the story fit is never offered an s. 10 point (unchanged).

Count: 1 owner changed (scResults.ts), 1 helper added (estimateExceeded.ts), 4 readers unchanged, 1 suite extended (verifyCpaS10Point.ts).

## How searched

- `grep -rn "waitsOnEstimate\|consumerSideOf"` over src and app: factRegistry.ts (who is asked) and storyFit.ts (never offered). Neither draws a heading.
- `grep -rn "\.considerations\b\|\.elements\b\|\.leading\b"` over src and app: the four readers above, plus the old guided-assistant/brain modules, which read their own `framework.elements` and not scResults.
- The words on screen: `grep -rn "What the other side may raise\|What you will need to show"`. They are only in flowCopy.ts RESULTS_HEADINGS, used by ResultsBlocks.tsx and CaseStrategySection.tsx.
- The drafts: recordDrafts.ts reads only `ownClaimOf` from scResults, not considerations.

## Owner

src/lib/case-system/results/scResults.ts `scResults` (sideConsiderations), with estimateExceeded.ts deciding whose point it is.

Not changed here, found:

- The evidence matcher's targets (scResults.ts `targets`) are still the kind's elements only, so a document is never linked to the s. 10 line by code. The person can link one with "Which documents show this?". Item 3 (estimate is the agreement, invoice is the charge) is its own PR.
