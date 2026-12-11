# Places list: Small Claims Forms 1B, 1C, 11.2A and 11.3A filled from the case record (Lane B, 11 Dec 2026)

## The fact

Which official Small Claims forms the site fills from the case record, and what each box of Forms 1B (Request to Change
Attendance Method), 1C (Objection to Request to Change Attendance Method), 11.2A (Request for Clerk's Order on Consent)
and 11.3A (Notice of Discontinued Claim) holds. No new fact is stored: every filled box reads a fact the case record
already holds (the parties by side, the court office), through the one form context (`formContextOf`, `caseFileOf`).

## Every place

**Stored.** Nothing new is stored. The boxes read the parties (`caseFile.parties`, read by `partiesByRole` and
`otherPartyOf`) and the court office (`caseFile/courtCity.ts` `courtOfficeOf`), the same as the other forms. The
official PDFs are saved under `docs/sources/forms/` (4 files), recorded in `docs/sources/README.md`.

**Worked out (5 places).**

- `src/lib/case-system/forms/maps/form1B.ts`, `src/lib/case-system/forms/maps/form1C.ts`,
  `src/lib/case-system/forms/maps/form11_2A.ts`, `src/lib/case-system/forms/maps/form11_3A.ts` (new): every box of each
  form and the fact that fills it. 1B's and 1C's "I am a … in this case" (`SIDE_WORD_BOX` in `form1B.ts`, reused by
  1C) reads the side from its one owner (`caseFile.ts` `knownSideOf`, the order in `caseFile/side.ts`) and the word
  from `caseFile/sideWords.ts` `sideWordsOf`; it keeps no side of its own (`test:side-one-owner` caught a first draft
  that did).
- `src/lib/case-system/forms/maps/index.ts` `FORM_MAPS`, `FILED_BY`: the list of forms the site fills, and which side
  files each (1B, 1C and 11.2A: either side; 11.3A: the side that started the case).

**Generated from the maps (2 tables, rebuilt by script, never by hand).**

- `src/lib/case-system/forms/boxGeometry.json` (`npm run forms:geometry`).
- `src/lib/case-system/forms/fontMaps.json` (`npm run forms:font-maps`, MuPDF from outside the project).

**Shown (4 places read the maps; none changes in this branch).**

- `app/forms/FormsWorkspace.tsx:1443`: the Forms tab offers "Form N filled from your case" when the step's lead forms
  (`practicalFor`) include the form and `filledFormFor` returns its map. With this branch
  (`src/lib/content-library/nextStepPractical.ts`): 1B on `plaintiff:awaiting-settlement-conference` (line 1533);
  11.2A on `plaintiff:action-dismissed-for-delay`, `defendant:noted-in-default`,
  `defendant:default-judgment-against-me` and `defendant:judgment-against-me` (lines 1537, 1541, 1542, 1551); 11.3A on
  `plaintiff:wants-to-discontinue` (line 1571). 1C is on no step's list, so it is offered nowhere yet (a Lane A step
  decision, not changed here).
- `app/api/cases/forms/filled/route.ts:37`: the download, by map id from `FORM_MAPS`.
- `src/lib/case-system/results/scResults.ts:153`: page 2's filled forms, limited to 7A and 9A, so unchanged.
- `app/_components/FilledForm.tsx`: the card that shows the boxes and the download, for any map.

**Given to the AI.** None. No form map, box value or filled PDF is sent to a model (`officialPdf.ts`, `formMap.ts`: "No
model is involved").

**Count:** 5 places worked out, 2 generated tables, 4 shown, 0 given to the AI.

## How searched

- `git grep -n "forms/maps\"\|FORM_MAPS\|filledFormFor\|FILED_BY" -- app src components`: the 4 readers above (and the
  maps' own folder).
- `git grep -n '"1B"\|"1C"\|"11\.2A"\|"11\.3A"' -- app src`: the step table (`nextStepPractical.ts`, the 6 rows above),
  the rule index (`formRuleIndex.json`), the library's descriptions (`formSummaries.json`, unchanged here) and the
  official links (`officialFormLinks.json`). None fills a form.
- The words the person sees: "filled from your case" (`FormsWorkspace.tsx`), the box reasons (`FORM_BOX_WHY` in
  `src/lib/case-system/copy/formBoxCopy.ts`, reused, none added).

## Owner

`src/lib/case-system/forms/maps/index.ts` `FORM_MAPS` owns which forms are filled; each form's map file owns its boxes.
