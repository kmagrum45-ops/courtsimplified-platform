# Places list: forms/vague-labels-sc (owner's round of 18 Dec 2026, item C1, Small Claims group 1)

## The fact

A box's shown label on a filled form. The owner's C1 words, verbatim: "give vague ones their section (Lane B's
headings)", and the owner's 16 Dec position wording: "Where the form prints nothing that tells two boxes apart, add a
plain position to the site's label: "(line 1 of 3)", "(line 2 of 3)"…, and "(tick box)" for a checkbox. Labels show only
on the site, never on the printed form."

This PR: the vague labels (a label ending in a bare index, "First name 2") of Small Claims Forms 1A, 1B, 8A, 11B and
13A, and the position wording of #885's table rows, which said "(row 2 of 5)" where the owner's words are "(line 2 of 5)".
Courts: Small Claims (and the Family table rows' wording). Both sides: a label is the same whoever fills the form.

## Every place

Stored (the label's sources; none is a case record):
- src/lib/case-system/forms/maps/labelCorrections.ts:24 tableRows — the position wording, "(row" to "(line"; new entries for 1B, 8A, 11B and 13A (rows the form prints identically, and 8A's "Name of  director 5" and "County, Regional, Municipality, etc 3").
- src/lib/case-system/forms/maps/form1A.ts:30 entry — each of the three identical party blocks gets the section "Additional Parties (line n of 3)".
- src/lib/case-system/forms/maps/form8A.ts:42 — sections for the three jurat blocks, the two deponent's names, "Name 1" and "Name 2".
- src/lib/case-system/forms/maps/form11B.ts:77 — sections for "percentage 1" and "percentage 2".
- src/lib/case-system/forms/maps/boxSections.ts:1 — comment only.

Worked out (one owner):
- src/lib/case-system/forms/boxLabel.ts:42 INDEX_AT_END / :44 NUMBER_THE_FORM_PRINTS — an index may end in one letter ("City, town, etc 3a" on 8A).
- src/lib/case-system/forms/boxLabel.ts:62 sameLabelWords — also sets curly apostrophes and runs of spaces aside ("Deponent's name 1" and "Deponent’s name 3" are one label to a person).

Shown (1 place):
- app/_components/FilledForm.tsx:100 — `{boxLabel(map, result.box)}`. Not changed: it already calls the owner.

Read by checks (not shown to a person):
- scripts/verification/verifyBoxLabels.ts — test:box-labels: counts lowered; a correction's position must be written the owner's way.
- tests/browser/acceptance/rules.ts:704 — reads boxLabel; not changed.

## How searched

- `grep -rn "sameLabelWords" src app scripts tests`: boxLabel.ts and verifyBoxLabels.ts only.
- `grep -rn "(row " src scripts tests app`: labelCorrections.ts and verifyBoxLabels.ts (its edge control) only.
- `grep -rn "I request permission for\|Name of person [12]\|Name of Witness\|Name of director"` outside the three maps: none.
- Every label on every mapped form dumped before and after (scratch dumpLabels.ts) and the difference read in full.

## Owner

src/lib/case-system/forms/boxLabel.ts boxLabel: the one owner of a shown label. Lane B (forms).
