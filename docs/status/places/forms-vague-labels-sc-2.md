# Places list: forms/vague-labels-sc-2 (owner's round of 18 Dec 2026, item C1, Small Claims group 2)

## The fact

A box's shown label on a filled form. The owner's C1 words, verbatim: "give vague ones their section (Lane B's
headings)", and the owner's 16 Dec position wording: "(line 1 of 3)" where the form prints nothing that tells boxes apart.

This PR: the last vague labels (a label ending in a bare index, "percentage 2") on Small Claims, Forms 11.2A, 15A,
15B, 20M and 20P. After it, no Small Claims label ends in a bare index. Courts: Small Claims. Both sides: a label is the
same whoever fills the form.

## Every place

Stored (the label's sources; none is a case record):
- src/lib/case-system/forms/maps/boxSections.ts:19 juratSections — NEW helper: the sections of the three jurat blocks 15B, 20M and 20P print alike.
- src/lib/case-system/forms/maps/form11_2A.ts:46 SECTIONS — the orders each name box belongs to (set aside, withdraw, terminate, costs, add, delete, substitute).
- src/lib/case-system/forms/maps/form15A.ts:39 SECTIONS — "other" in Part A and in Part B.
- src/lib/case-system/forms/maps/form15B.ts:32 SECTIONS — the jurat blocks.
- src/lib/case-system/forms/maps/form20M.ts:36 SECTIONS — which payment failed, pre- and post-judgment interest, the jurat blocks.
- src/lib/case-system/forms/maps/form20P.ts:39 SECTIONS — which writ, which order, pre- and post-judgment interest, the jurat blocks.
- src/lib/case-system/forms/maps/labelCorrections.ts:101 — 11.2A's four signing blocks, "(line n of 4)".

Worked out (one owner):
- src/lib/case-system/forms/boxLabel.ts boxLabel — not changed; it joins each section.

Shown (1 place):
- app/_components/FilledForm.tsx:100 — `{boxLabel(map, result.box)}`. Not changed.

Read by checks (not shown to a person):
- scripts/verification/verifyBoxLabels.ts — test:box-labels: the five forms' waiting counts fall to 0.
- scripts/verification/verifyFormMaps.ts check 8 — every section word is printed on its box's page.

## How searched

- The five maps' box lists read in full; every box whose label ends in a bare index listed from a dump of every label
  (scratch dumpLabels.ts), and each one's page text read beside it (scratch near.ts).
- Every label on every mapped form dumped before and after and the difference read in full: 168 changed, all on these
  five forms.

## Owner

src/lib/case-system/forms/boxLabel.ts boxLabel: the one owner of a shown label. Lane B (forms).
