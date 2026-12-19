# Places list: forms/vague-labels-family-1 (owner's round of 18 Dec 2026, item C1, Family group 1)

## The fact

A box's shown label on a filled form. The owner's C1 words, verbatim: "give vague ones their section (Lane B's
headings)", and the owner's 16 Dec position wording: "(line 1 of 3)" where the form prints nothing that tells boxes apart.

This PR: the vague labels (a label ending in a bare index, "Yes 3") on Family Forms 8A, 10, 14A, 22A and 36. Courts:
Family. Both sides: a label is the same whoever fills the form.

## Every place

Stored (the label's sources; none is a case record):
- src/lib/case-system/forms/maps/familyForm8A.ts:65 — sections for the four Yes/No questions and the two lawyer's certificates.
- src/lib/case-system/forms/maps/familyForm10.ts:50 — sections for the two claim lists (Divorce Act; Family Law Act or Children's Law Reform Act) and the two signature blocks.
- src/lib/case-system/forms/maps/labelCorrections.ts — 8A's two joint applicant lines, 14A's page-2 date, 22A's two six-line tables and 36's six child lines, each with its place "(line n of m)".

Worked out (one owner):
- src/lib/case-system/forms/boxLabel.ts boxLabel — not changed; it joins each section.

Shown (1 place):
- app/_components/FilledForm.tsx:100 — `{boxLabel(map, result.box)}`. Not changed.

Read by checks (not shown to a person):
- scripts/verification/verifyBoxLabels.ts — test:box-labels: the five forms' waiting counts fall to 0.
- scripts/verification/verifyFormMaps.ts check 8 — every section word is printed on its box's page.

## How searched

- Every box whose shown label ends in a bare index on the five forms listed with its page text beside it (scratch
  nearVague.ts), and each one's heading read there.
- Every label on every mapped form dumped before and after and the difference read in full.

## Owner

src/lib/case-system/forms/boxLabel.ts boxLabel: the one owner of a shown label. Lane B (forms).
