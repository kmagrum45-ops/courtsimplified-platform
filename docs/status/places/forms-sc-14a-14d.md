# Places list: Small Claims Forms 14A, 14B, 14C and 14D filled from the case record (Lane B, 11 Dec 2026)

## The fact

Which official Small Claims forms the site fills from the case record, and what each box of Forms 14A (Offer to
Settle), 14B (Acceptance of Offer to Settle), 14C (Notice of Withdrawal of Offer to Settle) and 14D (Terms of
Settlement) holds. No new fact is stored: every filled box reads a fact the case record already holds (the parties by
side, the court office), through the one form context (`formContextOf`, `caseFileOf`).

## Every place

**Stored.** Nothing new is stored. The boxes read the parties (`caseFile.parties`, read by `partiesByRole` and
`otherPartyOf`) and the court office (`caseFile/courtCity.ts` `courtOfficeOf`), the same as the other forms. The
official PDFs are saved under `docs/sources/forms/` (4 files), recorded in `docs/sources/README.md`.

**Worked out (6 places).**

- `src/lib/case-system/forms/maps/offerBoxes.ts` (new): the heading and foot 14A, 14B and 14C share.
- `src/lib/case-system/forms/maps/form14A.ts`, `src/lib/case-system/forms/maps/form14B.ts`,
  `src/lib/case-system/forms/maps/form14C.ts`, `src/lib/case-system/forms/maps/form14D.ts` (new): every box of each
  form and the fact that fills it.
- `src/lib/case-system/forms/maps/index.ts` `FORM_MAPS`, `FILED_BY`: the list of forms the site fills, and which side
  files each (all four: either side).

**Generated from the maps (2 tables, rebuilt by script, never by hand).**

- `src/lib/case-system/forms/boxGeometry.json` (`npm run forms:geometry`).
- `src/lib/case-system/forms/fontMaps.json` (`npm run forms:font-maps`, MuPDF from outside the project).

**Shown (4 places read the maps; none changes in this branch).**

- `app/forms/FormsWorkspace.tsx:1443`: the Forms tab offers "Form N filled from your case" when the step's lead forms
  (`practicalFor`) include the form and `filledFormFor` returns its map. With this branch: 14A, 14B and 14C on
  `both:offer-to-settle`, 14D on `plaintiff:settlement-conference-held` (`src/lib/content-library/nextStepPractical.ts`).
- `app/api/cases/forms/filled/route.ts:37`: the download, by map id from `FORM_MAPS`.
- `src/lib/case-system/results/scResults.ts:153`: page 2's filled forms, limited to 7A and 9A, so unchanged.
- `app/_components/FilledForm.tsx`: the card that shows the boxes and the download, for any map.

**Given to the AI.** None. No form map, box value or filled PDF is sent to a model (`officialPdf.ts`, `formMap.ts`: "No
model is involved").

**Count:** 6 places worked out, 2 generated tables, 4 shown, 0 given to the AI.

## How searched

- `git grep -n "forms/maps\"\|FORM_MAPS\|filledFormFor\|FILED_BY" -- app src components`: the 4 readers above (and the
  maps' own folder).
- `git grep -n '"14A"\|"14B"\|"14C"\|"14D"' -- app src`: besides the step table (`nextStepPractical.ts`), the other hits
  are different forms with the same numbers: Family Form 14A (`family/familyFormsRegistry.ts:97`,
  `familyFormRoutingEngine.ts:366`, `familyStrategyEngine.ts:362`, `familyWorkflowEngine.ts:151`) and Civil Forms 14A to
  14D (`situation/firstPageForms.ts:13-16`, `situation/firstPageTops.json`). None fills a Small Claims form, and
  `filledFormFor` matches the court as well as the number, so none is given these maps (the same rule
  `verifyFormMapsMore.ts` check 14 pins for Civil 18A).
- The words the person sees: "filled from your case" (`FormsWorkspace.tsx`), the box reasons (`FORM_BOX_WHY` in
  `src/lib/case-system/copy/formBoxCopy.ts`, reused, none added).

## Owner

`src/lib/case-system/forms/maps/index.ts` `FORM_MAPS` owns which forms are filled; each form's map file owns its boxes.
