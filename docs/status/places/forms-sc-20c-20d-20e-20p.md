# Places list: Small Claims Forms 20C, 20D, 20E and 20P filled from the case record (Lane B, 11 Dec 2026)

## The fact

Which official Small Claims forms the site fills from the case record, and what each box of Forms 20C (Writ of Seizure
and Sale of Personal Property), 20D (Writ of Seizure and Sale of Land), 20E (Notice of Garnishment) and 20P (Affidavit
for Enforcement Request) holds. No new fact is stored: every filled box reads a fact the case record already holds
(the parties by side, the court office), through the one form context (`formContextOf`, `caseFileOf`).

Also one owner for "the debtor's names, only when the record holds one defendant": the rule Form 11B set (its own
`onlyDefendantBoxes`) moves to `maps/enforcementBoxes.ts` `onlyDebtorNameBoxes`, and 11B, 20C, 20D and 20E all call it.
No copy is left in 11B.

## Every place

**Stored.** Nothing new is stored. The boxes read the parties (`caseFile.parties`, read by `partiesByRole` and
`otherPartyOf`) and the court office (`caseFile/courtCity.ts` `courtOfficeOf`), the same as the other forms. The
official PDFs are saved under `docs/sources/forms/` (4 files), recorded in `docs/sources/README.md`.

**Worked out (7 places).**

- `src/lib/case-system/forms/maps/enforcementBoxes.ts` (new): Creditor No. 1, Debtor No. 1 (only one defendant), the
  debtor's names, and the Form 1A tick, shared by 11B, 20C, 20D and 20E.
- `src/lib/case-system/forms/maps/form11B.ts`: its own "only defendant" function deleted; it calls
  `onlyDebtorNameBoxes`. Behaviour unchanged (`verifyFormMapsMore.ts` check 2's 11B table and check 14 pass as before).
- `src/lib/case-system/forms/maps/form20C.ts`, `src/lib/case-system/forms/maps/form20D.ts`,
  `src/lib/case-system/forms/maps/form20E.ts`, `src/lib/case-system/forms/maps/form20P.ts` (new): every box of each
  form and the fact that fills it.
- `src/lib/case-system/forms/maps/index.ts` `FORM_MAPS`, `FILED_BY`: the list of forms the site fills, and which side
  files each (all four: the side that started the case, the creditor on every step that lists them).

**Generated from the maps (2 tables, rebuilt by script, never by hand).**

- `src/lib/case-system/forms/boxGeometry.json` (`npm run forms:geometry`).
- `src/lib/case-system/forms/fontMaps.json` (`npm run forms:font-maps`, MuPDF from outside the project).

**Shown (4 places read the maps; none changes in this branch).**

- `app/forms/FormsWorkspace.tsx:1443`: the Forms tab offers "Form N filled from your case" when the step's lead forms
  (`practicalFor`) include the form and `filledFormFor` returns its map. With this branch
  (`src/lib/content-library/nextStepPractical.ts`): all four on `plaintiff:default-judgment-signed` (line 1528) and
  `plaintiff:judgment-in-my-favour-unpaid` (line 1536); 20P also on `plaintiff:debtor-examination` (line 1569).
- `app/api/cases/forms/filled/route.ts:37`: the download, by map id from `FORM_MAPS`.
- `src/lib/case-system/results/scResults.ts:153`: page 2's filled forms, limited to 7A and 9A, so unchanged.
- `app/_components/FilledForm.tsx`: the card that shows the boxes and the download, for any map.

**Given to the AI.** None. No form map, box value or filled PDF is sent to a model (`officialPdf.ts`, `formMap.ts`: "No
model is involved").

**Count:** 7 places worked out, 2 generated tables, 4 shown, 0 given to the AI.

## How searched

- `git grep -n "forms/maps\"\|FORM_MAPS\|filledFormFor\|FILED_BY" -- app src components`: the 4 readers above (and the
  maps' own folder).
- `git grep -n '"20C"\|"20D"\|"20E"\|"20P"' -- app src`: the step table (`nextStepPractical.ts` lines 1528, 1536,
  1569), the rule index (`formRuleIndex.json`), the library's descriptions (`formSummaries.json`, unchanged here) and
  the official links (`officialFormLinks.json`). None fills a form.
- `git grep -n "onlyDefendantBoxes\|onlyDebtorNameBoxes" -- src scripts`: 11B's function, its one caller (11B), and
  after this branch only the shared one.
- The words the person sees: "filled from your case" (`FormsWorkspace.tsx`), the box reasons (`FORM_BOX_WHY` in
  `src/lib/case-system/copy/formBoxCopy.ts`, reused, none added).

## Owner

`src/lib/case-system/forms/maps/index.ts` `FORM_MAPS` owns which forms are filled; each form's map file owns its boxes;
`maps/enforcementBoxes.ts` owns the creditor and debtor boxes the forms after judgment share.
