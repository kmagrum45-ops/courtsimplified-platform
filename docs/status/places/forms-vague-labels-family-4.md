# Places list: forms/vague-labels-family-4 (owner's round of 18 Dec 2026, item C1, Family group 4)

## The fact

A box's shown label on a filled form. The owner's C1 words, verbatim: "give vague ones their section (Lane B's
headings)", and the owner's 16 Dec position wording: "(line 1 of 3)" where the form prints nothing that tells boxes apart.

This PR: the vague labels (a label ending in a bare index, "Real Estate - Document Number 3") on Family Forms 13A (580:
29 document categories, each a five-line table of four columns) and 35.1 (156: its tables of children, earlier cases,
people in the home, caregivers, places lived and societies, and its second Initials box). Courts: Family. Both sides: a
label is the same whoever fills the form.

## Every place

Stored (the label's sources; none is a case record):
- src/lib/case-system/forms/maps/labelCorrections.ts FAMILY_13A_TABLE_COLUMNS and the "family/13A" entry — the 116 table columns, each line shown "(line n of 5)"; six of the PDF's names have two spaces before the dash, shown with one.
- src/lib/case-system/forms/maps/labelCorrections.ts FAMILY_35_1_TABLE_COLUMNS and the "family/35.1" entry — the 38 table columns, "(line n of m)", without the PDF's trailing " - child"; the PDF's doubled "Children in this case - Children in this case - …" on line 2 shown once.
- src/lib/case-system/forms/maps/familyForm35_1.ts SECTIONS — the two Initials boxes, by the instruction each prints (pages 6 and 8).

Worked out (one owner):
- src/lib/case-system/forms/boxLabel.ts boxLabel — not changed.

Shown (1 place):
- app/_components/FilledForm.tsx:100 — `{boxLabel(map, result.box)}`. Not changed.

Read by checks (not shown to a person):
- scripts/verification/verifyBoxLabels.ts — test:box-labels: 13A's and 35.1's waiting counts fall to 0; check 8 proves each listed box exists and is named as the PDF names it.
- scripts/verification/verifyFormMaps.ts — test:form-maps check 8: every word of a section is printed on the box's page.

## How searched

- Every vague box on 13A and 35.1 listed with its position (scratch nearVague.ts); each column's boxes ordered top to
  bottom and checked to run 1 to n in that order, all on one page (scratch rows.mjs: 13A 116 columns none out of order;
  35.1 one column out, the doubled name on line 2, and "Initials 2", whose first box is unindexed on page 6).
- Every label on every mapped form dumped before and after and the difference read.

## Owner

src/lib/case-system/forms/boxLabel.ts boxLabel: the one owner of a shown label. Lane B (forms).
