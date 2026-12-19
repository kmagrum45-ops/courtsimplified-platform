# Places list: forms/vague-labels-family-2 (owner's round of 18 Dec 2026, item C1, Family group 2)

## The fact

A box's shown label on a filled form. The owner's C1 words, verbatim: "give vague ones their section (Lane B's
headings)", and the owner's 16 Dec position wording: "(line 1 of 3)" where the form prints nothing that tells boxes apart.

This PR: the vague labels (a label ending in a bare index, "No 7") on Family Forms 13.1, 15, 17A, 17F and 23. Courts:
Family. Both sides: a label is the same whoever fills the form.

Note (Lane B, 19 Dec): this list was written after the maps were first edited on this branch, not before, against the
checklist's step 3. The edits were section and correction data only; nothing else was touched.

## Every place

Stored (the label's sources; none is a case record):
- src/lib/case-system/forms/maps/familyForm15.ts SECTIONS — the three Yes/No questions (12, 14, b).
- src/lib/case-system/forms/maps/familyForm17A.ts SECTIONS — the issues settled and not settled, and the Yes/No questions 8 to 22.
- src/lib/case-system/forms/maps/familyForm17F.ts SECTIONS — the three dates.
- src/lib/case-system/forms/maps/familyForm23.ts SECTIONS — the witness's address and the address to come to.
- src/lib/case-system/forms/maps/labelCorrections.ts — 13.1's two tables (4 and 10 lines) and 15's income table (3 lines) and terms to change (7 lines), each with its place "(line n of m)".

Worked out (one owner):
- src/lib/case-system/forms/boxLabel.ts boxLabel — not changed; it joins each section.

Shown (1 place):
- app/_components/FilledForm.tsx:100 — `{boxLabel(map, result.box)}`. Not changed.

Read by checks (not shown to a person):
- scripts/verification/verifyBoxLabels.ts — test:box-labels: the five forms' waiting counts fall to 0.
- scripts/verification/verifyFormMaps.ts check 8 — every section word is printed on its box's page.

## How searched

- Every box whose shown label ends in a bare index on the five forms listed with its page text beside it (scratch
  nearVague.ts), the unnumbered boxes sharing each label read the same way (scratch near.ts), and each heading read there.
- Every label on every mapped form dumped before and after and the difference read in full.

## Owner

src/lib/case-system/forms/boxLabel.ts boxLabel: the one owner of a shown label. Lane B (forms).
