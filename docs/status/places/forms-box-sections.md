# Places list: each box's printed section, where the form gives two boxes the same label (Lane B, 16 Dec 2026)

## The fact

The owner's order of 16 Dec 2026: 129 box labels are shared by two or more boxes on the same form (20 forms, 379 boxes;
compared ignoring case, as Lane A counts them), for example Small Claims 15A's three "Signature of Deponent". Lane A
tells 6 of the groups apart from what the map already knows (14A, 14B and 14C "your name / your address and phone";
20R's two; Family 29E's "My name is"). For the other 123 groups (367 boxes), each map entry gets a `section`: the
words printed above or beside the box on its PDF page (the heading, the paragraph, the line it sits on), read from the
official PDF, so that "label - section" is unique. 348 boxes get a section. 19 are left without one on purpose: the
first of a pair, such as page 1's court file number when page 2 repeats it. Without a section, the label alone is
already unique.

The section is the form's own words. Where the form prints nothing that tells two boxes apart, as with identical rows
or blocks (20I's two "Employer(s)" lines, 11.3A's three defendant blocks, 14D's four signature blocks, 15B's and 15C's
table rows), the section adds a count, "(1 of 3)" or "(row 2 of 3)". A tick box paired with its own text line under one
label (Family 6, 9B "Other", 15C paragraph 9, 23C paragraph 15 c)) adds "tick box". These are the only words that are
not printed. Both are listed in the report to the owner.

## Every place

**Stored (2 places).**

- `src/lib/case-system/forms/formMap.ts` `FillBox`, `BlankBox`: the optional `section?: string`, the words printed by the
  box on its page (new; agreed with Lane A, 16 Dec, who reads exactly this field).
- `src/lib/case-system/forms/maps/boxSections.ts` (new): `withSections(sections, boxes)`, which gives each named entry
  its section, as a copy (an entry object shared by two boxes is never changed). It throws on a section for a box the
  map does not have.

**Written (20 maps, each a `SECTIONS` table passed to `withSections` around its `boxes`).**

Small Claims `form15A.ts`, `form9B.ts`, `form14A.ts`, `form14B.ts`, `form14C.ts`, `form14D.ts`, `form11_3A.ts`,
`form20I.ts`, `form20R.ts`. Family `familyForm13.ts`, `familyForm13_1.ts`, `familyForm10A.ts`, `familyForm6.ts`,
`familyForm15B.ts`, `familyForm15C.ts`, `familyForm13B.ts`, `familyForm22A.ts`, `familyForm23C.ts`, `familyForm29E.ts`,
`familyForm30B.ts`, all in `src/lib/case-system/forms/maps/`. 14A, 14B, 14C and 20R also have one of Lane A's 6 groups;
those boxes get no section from this branch.

**Checked (1 place).** `scripts/verification/verifyFormMaps.ts` (`test:form-maps`): every word of every section is
printed on its box's own PDF page, apart from the count and "tick box"; "tick box" appears only on a check box. It
includes a negative control. The uniqueness check is Lane A's, in their label PR, case-insensitive across every
mapped form. There is one copy of it, so this branch adds none.

**Shown (1 place, Lane A's, unchanged in this branch).** `app/_components/FilledForm.tsx:100` shows each box's label
through `src/lib/case-system/forms/boxLabel.ts` `boxLabel`. Lane A changes `boxLabel` to show "<label> - <section>"
where a label is shared and the entry has a section. No other screen draws a box's name. The download
(`app/api/cases/forms/filled/route.ts`) fills by box name and draws no labels.

## How searched

- `grep -rn "boxLabel(\|result\.box\|\.box}" app src`: one place draws a box's name (FilledForm.tsx:100, through
  `boxLabel`).
- `grep -rn "\.section\b\|section?:" src/lib/case-system/forms app/_components/FilledForm.tsx`: no reader of a map
  entry's section existed before this branch. The only matches are 9B's PDF box literally named `section[0]`, in the map
  and in the generated tables.
- The groups: every mapped form's boxes, grouped by `boxLabel(map.id, box)` ignoring case. On c0faf03d that gives
  129 groups, 379 boxes and 20 forms, 6 told apart by facts, the same as Lane A's list
  (`duplabels2.txt`, 16 Dec).

## Owner

Each map owns its boxes' sections (Lane B). `formMap.ts` owns the field's type. `boxLabel.ts` owns how a label is
shown (Lane A).
