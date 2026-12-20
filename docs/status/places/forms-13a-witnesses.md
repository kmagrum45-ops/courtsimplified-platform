# Places list: forms/13a-witnesses

## The fact

The witnesses and experts the person added to their case (the parties record's `people`, role `witness` or `expert`,
Lane A's PR #906), in the order they entered them, fill Small Claims Form 13A's witness rows: name (with an expert's
title and organisation), address, phone number and email address. A sixth person or more goes on a sheet attached after
the form, as the form prints ("Attach a separate sheet in the above format for additional witnesses or other persons.").
Owner's item 4b of BIG TEST 1 (19 Dec 2026), relayed by Lane A: "Form 13A: fill witness lines from witnesses and experts
held in the case (T3: Martin Okafor, Alan Ferreira)."

## Every place

Stored (Lane A, #906; not changed here):
- `src/lib/case-system/parties/parties.ts` `PartiesRecord.people` / `PartiesHeld.people` (`CasePerson`), read once by
  `caseFileOf` as `file.parties.people`.

Worked out (one owner each, all in `parties.ts`, Lane A's, #906):
- `peopleOf(people, ["witness", "expert"])`: who is listed, in order. A contact person is never a witness.
- `personName`, `personTitleLine` (name, then "(title, organisation)"), `personAddress` ("street, city, province postal
  code"). Added to #906 at Lane B's request so the map and the draft word a person once.

Shown (3 places):
1. `src/lib/case-system/forms/maps/form13A.ts:49` `witnessBoxes(n)`, rows 1 to 5 (`:77`): changed here to read the
   list above. The same results feed the official PDF (`officialPdf.ts` through `fillForm`) and the Filled form screen
   (`app/_components/FilledForm.tsx`, through `fillForm`); neither builds witness text of its own.
2. `form13A.ts` new `attachments`: the sixth person on, on the attached sheet (`attachedPages.ts`, through
   `formMap.ts attachedSections`).
3. `src/lib/case-system/drafts/recordDrafts.ts` `witnessListDraftOfRecord` / `personLines` (Lane A, #906): the Form 13A
   draft, calling the same helpers. Not changed here.

Not filled from this list, deliberately:
- `form13A.ts:50` `otherBoxes` ("other persons with knowledge of the matter in dispute", 2 rows): no role holds them, and
  a contact person is never a witness. Stay blank with today's reason.
- Small Claims 18A "Name of witness" (`form18A.ts`): which listed witness a summons is for is the person's choice per
  summons; stays blank (facts-needed.md line 327 updated to say so).
- Family 17E "Name of witness" and Family 23: other forms of another court, not in item 4b.

Docs and checks:
- `docs/forms/facts-needed.md:304` (`witnesses[]`): marked held (#906) and filled.
- `scripts/verification/verifyFormMapsMore.ts:679` (13A, a case with no people: rows stay blank, unchanged) plus a new
  check with T3's two people and a seven-person list.

## How searched

- `git grep -n -i witness` over `src/lib/case-system/forms`, `docs/forms/facts-needed.md` and the form-map suites on
  `origin/main`.
- `git grep -n "peopleOf\|personTitleLine\|personAddress"` over `src app scripts` on #906's head.
- `grep -rn FORM_13A` over `src app scripts` (only `maps/index.ts` and the suites import it).
- The form's own words, from the saved PDF `docs/sources/forms/scr-13a-jan21-en-fil.pdf` read with MuPDF.

## Owner

The list: `parties.ts` (`peopleOf`, `personTitleLine`, `personAddress`), Lane A. The 13A boxes: `form13A.ts`, Lane B.
