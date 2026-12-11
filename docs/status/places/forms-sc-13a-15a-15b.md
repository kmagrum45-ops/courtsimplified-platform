# Places list: Small Claims Forms 13A, 15A and 15B filled from the case record (Lane B, 10 Dec 2026)

## The fact

Which official Small Claims forms the site fills from the case record, and what each box of Forms 13A (List of Proposed
Witnesses), 15A (Notice of Motion and Supporting Affidavit) and 15B (Affidavit) holds. No new fact is stored: every
filled box reads a fact the case record already holds (the parties by side, the court office), through the one form
context (`formContextOf`, `caseFileOf`).

## Every place

**Stored.** Nothing new is stored. The boxes read the parties (`caseFile.parties`, read by `partiesByRole` and
`otherPartyOf`) and the court office (`caseFile/courtCity.ts` `courtOfficeOf`), the same as Forms 7A, 8A and 9A. The
official PDFs are saved under `docs/sources/forms/` (3 files), recorded in `docs/sources/README.md`.

**Worked out (4 places).**

- `src/lib/case-system/forms/maps/form13A.ts` (new): every box of Form 13A and the fact that fills it.
- `src/lib/case-system/forms/maps/form15A.ts` (new): the same for Form 15A.
- `src/lib/case-system/forms/maps/form15B.ts` (new): the same for Form 15B.
- `src/lib/case-system/forms/maps/index.ts:8-18` `FORM_MAPS`, `:35-45` `FILED_BY`: the list of forms the site fills,
  and which side files each.

**Generated from the maps (2 tables, rebuilt by script, never by hand).**

- `src/lib/case-system/forms/boxGeometry.json` (`npm run forms:geometry`).
- `src/lib/case-system/forms/fontMaps.json` (`npm run forms:font-maps`, MuPDF from outside the project).

**Shown (3 places read the maps; none changes in this branch).**

- `app/forms/FormsWorkspace.tsx:1443`: the Forms tab offers "Form N filled from your case" when the step's lead forms
  (`practicalFor`) include the form and `filledFormFor` returns its map. With this branch, 13A, 15A and 15B are offered
  on the steps whose forms list them (report 1 on `status/lane-b`: 13A on 5 steps, 15A on 13, 15B on 2).
- `app/api/cases/forms/filled/route.ts:37`: the download, by map id from `FORM_MAPS`.
- `src/lib/case-system/results/scResults.ts:153`: page 2's filled forms, limited to 7A and 9A, so unchanged.
- `app/_components/FilledForm.tsx`: the card that shows the boxes and the download, for any map.

**Given to the AI.** None. No form map, box value or filled PDF is sent to a model (`officialPdf.ts`, `formMap.ts`: "No
model is involved").

**Count:** 4 places worked out, 2 generated tables, 4 shown, 0 given to the AI.

## How searched

- `git grep -n "forms/maps\"\|FORM_MAPS\|filledFormFor\|FILED_BY" -- app src components`: the 4 readers above (and the
  maps' own folder).
- `git grep -n "13A" -- app src`: no site code names Small Claims 13A, 15A or 15B as a filled form. (The Family "Form
  13A", certificate of financial disclosure, is a different form.)
- The words the person sees: "filled from your case" (`FormsWorkspace.tsx`), the box reasons (`FORM_BOX_WHY` in
  `src/lib/case-system/copy/formBoxCopy.ts`, reused, none added).

## Owner

`src/lib/case-system/forms/maps/index.ts` `FORM_MAPS` owns which forms are filled; each form's map file owns its boxes.
