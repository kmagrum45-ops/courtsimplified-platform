# Places list: Small Claims Forms 9B, 11A, 11B and 18A filled from the case record (Lane B, 11 Dec 2026)

## The fact

Which official Small Claims forms the site fills from the case record, and what each box of Forms 9B (Request to
Clerk), 11A (Affidavit for Jurisdiction), 11B (Default Judgment) and 18A (Summons to Witness) holds. No new fact is
stored: every filled box reads a fact the case record already holds (the parties by side, the court office), through
the one form context (`formContextOf`, `caseFileOf`).

## Every place

**Stored.** Nothing new is stored. The boxes read the parties (`caseFile.parties`, read by `partiesByRole` and
`otherPartyOf`) and the court office (`caseFile/courtCity.ts` `courtOfficeOf`), the same as Forms 7A, 8A, 9A and 13A.
The official PDFs are saved under `docs/sources/forms/` (4 files), recorded in `docs/sources/README.md`.

**Worked out (5 places).**

- `src/lib/case-system/forms/maps/form9B.ts` (new): every box of Form 9B and the fact that fills it.
- `src/lib/case-system/forms/maps/form11A.ts` (new): the same for Form 11A.
- `src/lib/case-system/forms/maps/form11B.ts` (new): the same for Form 11B.
- `src/lib/case-system/forms/maps/form18A.ts` (new): the same for Form 18A.
- `src/lib/case-system/forms/maps/index.ts` `FORM_MAPS`, `FILED_BY`: the list of forms the site fills, and which side
  files each (9B and 18A either side; 11A and 11B the person who starts the case).

**Generated from the maps (2 tables, rebuilt by script, never by hand).**

- `src/lib/case-system/forms/boxGeometry.json` (`npm run forms:geometry`).
- `src/lib/case-system/forms/fontMaps.json` (`npm run forms:font-maps`, MuPDF from outside the project).

**Shown (4 places read the maps; none changes in this branch).**

- `app/forms/FormsWorkspace.tsx:1443`: the Forms tab offers "Form N filled from your case" when the step's lead forms
  (`practicalFor`) include the form and `filledFormFor` returns its map. With this branch: 9B on 6 steps, 11A on 1,
  11B on 2, 18A on 2 (`src/lib/content-library/nextStepPractical.ts`). `filledFormFor` matches the court as well as the
  number, so the Civil step listing Civil Form 18A (Statement of Defence, `civil:defendant:served-defence-period-running`)
  is not offered Small Claims 18A (`verifyFormMapsMore.ts` check 14).
- `app/api/cases/forms/filled/route.ts:37`: the download, by map id from `FORM_MAPS`.
- `src/lib/case-system/results/scResults.ts:153`: page 2's filled forms, limited to 7A and 9A, so unchanged.
- `app/_components/FilledForm.tsx`: the card that shows the boxes and the download, for any map.

**Given to the AI.** None. No form map, box value or filled PDF is sent to a model (`officialPdf.ts`, `formMap.ts`: "No
model is involved").

**Count:** 5 places worked out, 2 generated tables, 4 shown, 0 given to the AI.

## How searched

- `git grep -n "forms/maps\"\|FORM_MAPS\|filledFormFor\|FILED_BY" -- app src components`: the 4 readers above (and the
  maps' own folder).
- `git grep -n '"9B"\|"11A"\|"11B"\|"18A"\|small-claims/9B\|small-claims/11\|small-claims/18A' -- app src`: only the step
  table (`nextStepPractical.ts`, which lists the forms per step) and a comment in `utils.ts`; no site code fills these
  forms another way. The one shared number is Civil 18A, handled above.
- The words the person sees: "filled from your case" (`FormsWorkspace.tsx`), the box reasons (`FORM_BOX_WHY` in
  `src/lib/case-system/copy/formBoxCopy.ts`, reused, none added).

## Owner

`src/lib/case-system/forms/maps/index.ts` `FORM_MAPS` owns which forms are filled; each form's map file owns its boxes.
