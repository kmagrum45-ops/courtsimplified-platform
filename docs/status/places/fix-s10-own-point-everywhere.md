# fix/s10-own-point-everywhere

Site owner, 1 Jan 2027, item B7: the Consumer Protection Act s. 10 estimate point is the consumer's own point everywhere
when she is the one suing (decision 4 of 29 Dec 2026, R70), never only on the Overview.

## Every place

- `src/lib/case-system/results/scResults.ts:454` scResults: the Overview's "What you will need to show" already draws the point
  (ownPoints). The evidence link targets were the kind's elements only, so the Documents page (which reads `linkTargets`)
  could not file her evidence under her own point, and the Overview could not list it with the point. Now the targets are
  every item of "What you will need to show", her own point among them; covered evidence and amounts are attached after. Her point is taken only by her own move (`byMoveOnly`), never picked by code, so the kind's own items keep their evidence and amounts (T5's $1,460 overcharge).
- `src/lib/case-system/results/evidenceCovers.ts:210` evidenceLinksOf: a target marked `byMoveOnly` (the type, :90) is skipped by the scoring; the person's move still chooses it.
- `app/cases/[id]/documents/page.tsx`: reads `results.linkTargets` and `results.evidenceLinks` (no change; served by the above).
- `app/claims/[id]/page.tsx:59`: the public library put every consideration under "For the person responding", the s. 10 point of
  a kind the consumer brings among them. Now that point is listed in "What someone bringing this kind of claim generally
  has to show", and left out of the responding list.
- `src/lib/case-system/caseFile/estimateExceeded.ts`: the one owner of "is this the consumer's own point when suing"
  (consumerOwnsPointAsPersonSuing), read with the item's own condition (itemApplies.ts conditionFor); unchanged.
- `src/lib/case-system/results/storyFit.ts`: leaves s. 10 items out of the fit question (waitsOnEstimate); no side; no change.
- Not changed, reported: the SC analyze AI source pack (intelligence/groundedCognition.ts buildSourcePack) has no caller on
  the site; the strategy is off (switch, item A1); the preparation bar's upload example reads element evidence categories,
  and a consideration has none, so its button says where documents go (unchanged, as for every point to raise).

## Owner

- estimateExceeded.ts (whose point it is), scResults.ts (what the Overview and Documents page draw), claims/[id]/page.tsx.

## How searched

- `grep -rn 'linkTargets' app src`: documents/page.tsx:37,46 and scResults.ts only.
- `grep -rn 'defendantConsiderations' app src` (outside the catalogue data): claims/[id]/page.tsx, cpaQuestions.ts,
  cpaEstimatePoint.ts, groundedCognition.ts, kindView.ts, contentInventory.ts.
- `grep -rln 'consumerOwnsPointAsPersonSuing\|waitsOnEstimate' app src`: estimateExceeded.ts, scResults.ts, storyFit.ts.
- `npm run docs:system-map`: "estimateExceeded" (asked on page 1 only; not held by the case file).
