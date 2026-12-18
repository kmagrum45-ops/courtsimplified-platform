# Places: "separate grounds" on a kind's list of what must be shown (F2)

## The fact

Which of a kind's items are separate grounds (any one may support the claim) and which are needed whichever ground is
used, shown with two lines (site owner, 17 Dec 2026, F2 approved): above the grounds, "Each of these is a separate
ground the law may give for this kind of claim; a claim can rest on one or more of them."; above the items always
needed, "You need these whichever ground you use." ONLY on kinds whose sorting passed the second agent's check against
their sources (56 kinds); the doubtful and unconfirmed kinds get no line. Small Claims and Civil kinds; Family kinds
have no sorting.

## Every place

Stored (new, the one owner): `src/lib/case-system/intake/claimGrounds.ts`: CLAIM_GROUNDS, kind id to its ground
element ids and its needed element ids, from the checked sorting (scratch record of the check: checked-a.json and
checked-b.json, summarised in the PR); `groundsGroups(kindId, ids, responding)`, the one function every list calls.

Shown (every list of a kind's plaintiffElements a person sees):
- Page 2, "What you will need to show": `app/builder/_flow/ResultsBlocks.tsx:151` (results.elements; Small Claims).
- The kind library page, "What someone bringing this kind of claim generally has to show": `app/claims/[id]/page.tsx:66`
  (every Small Claims and Civil kind).
- The case page and builder overview, "Points the court may need clarified":
  `app/builder/_components/IntelligenceOverviewPanel.tsx:500`, from
  `src/lib/case-system/intake/claimTypeOverviewContent.ts:203` (courtPoints; gains each item's element id).
- The two lines' words: `src/lib/case-system/copy/flowCopy.ts` (GROUNDS_LINE, GROUNDS_NEED_LINE).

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
