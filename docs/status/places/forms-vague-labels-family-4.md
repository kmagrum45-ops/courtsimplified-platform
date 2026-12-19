# Places list: forms/vague-labels-family-4 (owner's round of 18 Dec 2026, item C1, Family group 4)

## The fact

A box's shown label on a filled form. The owner's C1 words, verbatim: "give vague ones their section (Lane B's
headings)", and the owner's 16 Dec position wording: "(line 1 of 3)" where the form prints nothing that tells boxes apart.

This PR: the 580 vague labels (a label ending in a bare index, "Real Estate - Document Number 3") on Family Form 13A,
whose 29 document categories each print a five-line table of four columns. Courts: Family. Both sides: a label is the
same whoever fills the form.

## Every place

Stored (the label's sources; none is a case record):
- src/lib/case-system/forms/maps/labelCorrections.ts FAMILY_13A_TABLE_COLUMNS and the "family/13A" entry — the 116 table columns, each line shown "(line n of 5)"; six of the PDF's names have two spaces before the dash, shown with one.

Worked out (one owner):
- src/lib/case-system/forms/boxLabel.ts boxLabel — not changed.

Shown (1 place):
- app/_components/FilledForm.tsx:100 — `{boxLabel(map, result.box)}`. Not changed.

Read by checks (not shown to a person):
- scripts/verification/verifyBoxLabels.ts — test:box-labels: 13A's waiting count falls to 0; check 8 proves each listed box exists and is named as the PDF names it.

## How searched

- Every vague box on 13A listed with its position (scratch nearVague.ts); each column's boxes ordered top to bottom and
  checked to run 1 to 5 in that order, all on one page (scratch rows.mjs: 116 columns, none out of order).
- Every label on every mapped form dumped before and after and the difference read.

## Owner

src/lib/case-system/forms/boxLabel.ts boxLabel: the one owner of a shown label. Lane B (forms).
