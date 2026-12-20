# Places list: forms/vague-labels-family-3 (owner's round of 18 Dec 2026, item C1, Family group 3)

## The fact

A box's shown label on a filled form. The owner's C1 words, verbatim: "give vague ones their section (Lane B's
headings)", and the owner's 16 Dec position wording: "(line 1 of 3)" where the form prints nothing that tells boxes apart.

This PR: the vague labels (a label ending in a bare index, "No 7") on Family Forms 8, 17C and 17E. Courts: Family.
Both sides: a label is the same whoever fills the form.

## Every place

Stored (the label's sources; none is a case record):
- src/lib/case-system/forms/maps/familyForm8.ts SECTIONS — the five Yes/No questions and the two claim lists (Divorce Act; Family Law Act or Children's Law Reform Act).
- src/lib/case-system/forms/maps/familyForm17C.ts SECTIONS — the issues settled and not settled, the Yes/No questions 9 to 18, the two "Explain what has not been done" boxes and the two trial-day boxes.
- src/lib/case-system/forms/maps/familyForm17E.ts SECTIONS — the issues settled and not settled (child protection cases; all other cases), and the Yes/No questions 3 to 19.
- src/lib/case-system/forms/maps/labelCorrections.ts — the children tables of 8 (6 lines) and 17C (5 lines), and 17E's witness and expert tables (7 lines each), each with its place "(line n of m)".

Worked out (one owner):
- src/lib/case-system/forms/boxLabel.ts boxLabel — not changed; it joins each section.

Shown (1 place):
- app/_components/FilledForm.tsx:100 — `{boxLabel(map, result.box)}`. Not changed.

Read by checks (not shown to a person):
- scripts/verification/verifyBoxLabels.ts — test:box-labels: the three forms' waiting counts fall to 0.
- scripts/verification/verifyFormMaps.ts check 8 — every section word is printed on its box's page.

## How searched

- Every box whose shown label ends in a bare index on the three forms listed with its page text beside it (scratch
  nearVague.ts); the unnumbered boxes sharing each label read the same way (scratch near.ts); each heading read there.
- Every label on every mapped form dumped before and after and the difference read in full.

## Owner

src/lib/case-system/forms/boxLabel.ts boxLabel: the one owner of a shown label. Lane B (forms).
