# Places: the view for a person being sued over a tree or branch from their land (item 8, approved 27 Dec 2026)

## The fact

Which kind's content a person being sued over a neighbour's fallen tree sees. Live test B (case 5cd2d7a9, Daniel Wong,
sued by his neighbour over a branch from his maple) got the generic "served with a claim" view
(`sc-defence-served-and-confused`), because the person suing's kind `sc-claim-neighbours-tree-fell` had no defendant view
and was listed `hiddenForDefendant`. The owner approved on 27 Dec 2026: "Item 8: yes. Add the defendant view "Being sued
over a tree or branch from your land that came down", map it, keep its three procedural notes (quoted rules; the dates
still come from the deadline map). Remove Forestry Act s. 10(3) (an offence provision, not useful to the person sued).
Lands as "needs review"."

Courts: Small Claims, the person being sued (the person suing's kind is unchanged).

## Every place

Stored (the library, 4 files):
- `src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-2.ts:266` the entry `SC_DEFENCE_SUED_OVER_A_FALLEN_TREE`
  (3 parts, 6 considerations, 3 procedural notes), added to `TYPES_SC_DEFENDANT_SIDE_2` (so to `CLAIM_TYPES` through
  `moreClaimTypes/index.ts`; `:1558`). Forestry Act s. 10 (3) left out. Its burden sentence is the file's own `BURDEN`
  (`:71`, used by every entry of the file; `:152`): the draft's quote from the same page said "lawsuit", a word never
  shown in Small Claims (test:court-terms).
- `docs/sources/catalogue-verification/sc-defendant-side-2.json` its 12 records, each quoting the saved text, fingerprints
  stamped by `scripts/content/fingerprintBatch.ts`.
- `src/lib/case-system/intake/moreClaimTypes/plan.json:940` the id and name in the batch.
- `src/lib/case-system/claim-types/declaredProfiles.ts:294` the declared defendant-side profile line.

Worked out (1 owner, data only):
- `src/lib/case-system/intake/defendantViews.json:18` `mapped`: `sc-claim-neighbours-tree-fell` ->
  `sc-defence-sued-over-a-fallen-tree` (removed from `hiddenForDefendant`). Read by `roleView.ts kindForSide`, the one
  place every screen asks which kind a side sees.
- `src/lib/case-system/applicability/stagePast.ts:53` note 0 (the replying guide's "If you ignore the claim ... 20 calendar
  days") is help for the steps before a defence, like every other defendant kind's note 0.

Shown (every reader of `kindForSide` / `claimTypeForSide` / `kindShownName`; none changed): the checklist on page 2 and the
case page (`scResults`), the Documents page's evidence links, the kind's name (`kindShown.ts`: the library name, no short
name needed), the procedural notes and considerations (catalogue conditions: default rule, its own kind).

Wording: `docs/status/needs-review-wording.md` section 37, rows 235-241, "needs review". The draft and its sources table:
`docs/law-map/sc-defence-fallen-tree-draft-2026-12-27.md` (marked approved and shipped).

## Owner

`defendantViews.json` through `roleView.ts kindForSide` decides which view a person being sued sees; the entry is the
library's (`CLAIM_TYPES`). Checks: `test:catalogue-verified` (every quote in the saved text, fingerprints),
`test:defendant-view` (every plaintiff kind mapped or hidden), `test:saved-readings` (S3, three readings including live B:
the arborist's report answers the tree-care part, the wind warning the cause part, no generic served view; on main those
rows show the generic view's `-confused` items).

## How searched

- `git grep -n "sc-claim-neighbours-tree-fell"`: declaredProfiles.ts:138, kindNames.ts:75/206 (the person suing's names,
  unchanged), defendantViews.json, plan.json, sc-neighbours-2.ts and sc-property-damage-1.ts (the kind itself), S3.json.
- `git grep -n "sc-defence-money-you-say-was-a-gift"` (the last defendant kind added) for every list a defendant kind is
  in: stagePast.ts:52, declaredProfiles.ts:293, catalogueConditions.generated.ts (regenerated: no change, default rule),
  docs/review-packet.csv (an export, not read by the site), catalogue-conditions-review.md (a review record).
- `git grep -n "defendantViews.json"`: roleView.ts, verifyDefendantView.ts, buildInventoryDoc.mjs.
