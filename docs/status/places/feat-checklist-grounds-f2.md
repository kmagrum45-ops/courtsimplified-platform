# Places: "separate grounds" on a kind's list of what must be shown (F2)

## The fact

Which of a kind's items are separate grounds (any one may support the claim) and which are needed whichever ground is
used, shown with two lines (site owner, 17 Dec 2026, F2 approved): above the grounds, "Each of these is a separate
ground the law may give for this kind of claim; a claim can rest on one or more of them."; above the items always
needed, "You need these whichever ground you use." ONLY on kinds whose sorting passed the second agent's check against
their sources (56 kinds; 55 while door-to-door is held, below); the doubtful and unconfirmed kinds get no line. Small Claims and Civil kinds; Family kinds
have no sorting. Owner, 18 Dec 2026: an item that is part of one ground's test sits right after that ground, marked "Part
of the ground above" (7 items, found by a second check of all 82 items that are not grounds); every other item shows last
under "Other points that may come up"; the person being sued sees no lines.

Owner, 18 Dec 2026 (second round): the rooming-house and mobile-home "rental unit" items move under "You need these"
(they apply to both grounds); the door-to-door "The agreement was made at the door" is to be split (owner's correction, 18 Dec 2026): "a direct
agreement" applies to both grounds and goes under "You need these", the $50 threshold (s. 41 (1); O. Reg. 17/05, s. 34)
stays with the cancellation ground; the two parts are drafted for approval and nothing is shown until then, so the
door-to-door kind is held out of the grouping (drawn as on main; `docs/status/f2-grounds-check.json` "heldByOwner"); on the used item bought
privately, the amount item stays under "You need these" with the Small Claims guide's wording and its Sale of Goods Act
s. 51 sentences move into the description-and-title ground. Each kept in the record (`docs/status/f2-parts-check.json`,
"owner"). The s. 51 move changes two items' explanation text, stored once in
`src/lib/case-system/intake/moreClaimTypes/sc-goods-and-services-2.ts` (amount-mps, description-and-title-mps) with its
verification record (`docs/sources/catalogue-verification/sc-goods-and-services-2.json`, quotes moved, fingerprints
restamped); every screen and AI fact list that shows an item's explanation reads it from there (the lists below, and the
AI source pack `groundedCognition.ts`).

## Every place

Stored (new, the one owner): `src/lib/case-system/intake/claimGrounds.ts`: CLAIM_GROUNDS, kind id to its ground
element ids, its needed element ids and its parts of one ground (partOf), from the two checks' records
(`docs/status/f2-grounds-check.json`, `docs/status/f2-parts-check.json`); `groundsGroups(kindId, items, idOf, responding)`,
the one function every list calls.

Shown (every list of a kind's plaintiffElements a person sees):
- Page 2, "What you will need to show": `app/builder/_flow/ResultsBlocks.tsx:151` (results.elements; Small Claims).
- The kind library page, "What someone bringing this kind of claim generally has to show": `app/claims/[id]/page.tsx:66`
  (every Small Claims and Civil kind).
- The case page and builder overview, "Points the court may need clarified":
  `app/builder/_components/IntelligenceOverviewPanel.tsx:500`, from
  `src/lib/case-system/intake/claimTypeOverviewContent.ts:203` (courtPoints; gains each item's element id).
- The words: `src/lib/case-system/copy/flowCopy.ts` (GROUNDS_LINE, GROUNDS_NEED_LINE, GROUNDS_OTHER_HEADING, GROUNDS_PART_OF).

Not shown (unchanged, not a list a person reads as a checklist): the AI's fact lists (`app/api/small-claims/analyze/route.ts`,
`src/lib/case-system/intelligence/courtSimplifiedBrain.ts`, `groundedCognition.ts`), `evidenceGapDetector.ts`,
`elementMapForKind.ts`, `storyFit.ts`, `courtFitSources.ts`, `contentInventory.ts`, `roleView.ts` (the defendant's
wording of each item, unchanged).

## Owner

`claimGrounds.ts` owns which items are grounds and which are needed, and how a list is grouped; `flowCopy.ts` owns the
two lines' words.

## How searched

- `grep -rln "plaintiffElements" app src/lib` (minus the kind definition files): 12 files; the three that draw a list
  for a person are above.
- `grep -rn "courtPoints"`: claimTypeOverviewContent.ts:203, IntelligenceOverviewPanel.tsx:379, :500.
- `grep -rn "What you will need to show"`: flowCopy.ts:231 (RESULTS_HEADINGS.checklist).
- Words: "separate ground", "whichever ground": none on main.
