# Places list: Small Claims Forms 20H, 20I, 20L, 20M and 20R filled from the case record (Lane B, 11 Dec 2026)

## The fact

Which official Small Claims forms the site fills from the case record, and what each box of Forms 20H (Notice of
Examination), 20I (Financial Information Form), 20L (Notice of Default of Payment), 20M (Affidavit of Default of
Payment) and 20R (Notice of Termination of Garnishment) holds. No new fact is stored: every filled box reads a fact the
case record already holds (the parties by side, the person's own name, address and phone, the court office), through
the one form context (`formContextOf`, `caseFileOf`).

Also one owner for "the person's own name, address and phone, and who signs": each map that fills them (1B, 1C, 9B,
11.2A, 11.3A, 18A, and 14A to 14C through `offerBoxes.ts`) kept its own copy of `you`, `hasRepresentative`,
`signerBlank` and the name and address entries. They move to `maps/signerBoxes.ts`, and every map calls it. No copy is
left in any of them.

## Every place

**Stored.** Nothing new is stored. The boxes read the parties (`caseFile.parties`, read by `partiesByRole` and
`otherPartyOf`), the person's own party (`FormContext.yours`) and the court office (`caseFile/courtCity.ts`
`courtOfficeOf`), the same as the other forms. The official PDFs are saved under `docs/sources/forms/` (5 files),
recorded in `docs/sources/README.md`.

**Worked out (15 places).**

- `src/lib/case-system/forms/maps/signerBoxes.ts` (new): the person's own name, their address and phone, both in one
  box, and the rule for who signs (`signerBlank`) and for a box naming the person as a party (`partyBlank`).
- `src/lib/case-system/forms/maps/form1B.ts`, `src/lib/case-system/forms/maps/form1C.ts`,
  `src/lib/case-system/forms/maps/form9B.ts`, `src/lib/case-system/forms/maps/form11_2A.ts`,
  `src/lib/case-system/forms/maps/form11_3A.ts`, `src/lib/case-system/forms/maps/form18A.ts`,
  `src/lib/case-system/forms/maps/offerBoxes.ts` (used by 14A, 14B and 14C): their own copies deleted; they call
  `signerBoxes.ts`. Behaviour unchanged (`verifyFormMapsMore.ts` tables for each form pass as before).
- `src/lib/case-system/forms/maps/enforcementBoxes.ts`: adds the only debtor's or only creditor's address on one line,
  next to the name rule it already owns, and exports the reason "Not used for a company." (`NOT_FOR_COMPANY`) so 20I
  shows the same words without a copy.
- `src/lib/case-system/forms/maps/form20H.ts`, `src/lib/case-system/forms/maps/form20I.ts`,
  `src/lib/case-system/forms/maps/form20L.ts`, `src/lib/case-system/forms/maps/form20M.ts`,
  `src/lib/case-system/forms/maps/form20R.ts` (new): every box of each form and the fact that fills it.
- `src/lib/case-system/forms/maps/index.ts` `FORM_MAPS`, `FILED_BY`: the list of forms the site fills, and which side
  files each (20H, 20L, 20M, 20R: the side that started the case, the creditor on every step that lists them; 20I: the
  side that responds, because the debtor completes it).

**Generated from the maps (2 tables, rebuilt by script, never by hand).**

- `src/lib/case-system/forms/boxGeometry.json` (`npm run forms:geometry`).
- `src/lib/case-system/forms/fontMaps.json` (`npm run forms:font-maps`, MuPDF from outside the project).

**Shown (4 places read the maps; none changes in this branch).**

- `app/forms/FormsWorkspace.tsx:1443`: the Forms tab offers "Form N filled from your case" when the step's lead forms
  (`practicalFor`) include the form and `filledFormFor` returns its map. With this branch
  (`src/lib/content-library/nextStepPractical.ts`): 20H on `plaintiff:default-judgment-signed` (line 1528),
  `plaintiff:judgment-in-my-favour-unpaid` (line 1536) and `plaintiff:debtor-examination` (line 1569); 20L and 20M on
  `plaintiff:defence-filed` (line 1529); 20R on `plaintiff:judgment-in-my-favour-unpaid`; 20I on
  `defendant:judgment-against-me` (line 1551; the plaintiff steps that list it do not offer it filled, as it is the
  debtor's).
- `app/api/cases/forms/filled/route.ts:37`: the download, by map id from `FORM_MAPS`.
- `src/lib/case-system/results/scResults.ts:153`: page 2's filled forms, limited to 7A and 9A, so unchanged.
- `app/_components/FilledForm.tsx`: the card that shows the boxes and the download, for any map.

**Given to the AI.** None. No form map, box value or filled PDF is sent to a model (`officialPdf.ts`, `formMap.ts`: "No
model is involved").

**Count:** 15 places worked out, 2 generated tables, 4 shown, 0 given to the AI.

## How searched

- `git grep -n "forms/maps\"\|FORM_MAPS\|filledFormFor\|FILED_BY" -- app src components`: the 4 readers above (and the
  maps' own folder).
- `git grep -n '"20H"\|"20I"\|"20L"\|"20M"\|"20R"' -- app src`: the step table (`nextStepPractical.ts` lines 1528,
  1529, 1536, 1551, 1569), the rule index (`formRuleIndex.json`), the library's descriptions (`formSummaries.json`,
  unchanged here) and the official links (`officialFormLinks.json`). None fills a form.
- `git grep -n "const you = \|hasRepresentative\|signerBlank" -- src scripts`: the seven maps' copies and the one
  import of `signerBlank` from `offerBoxes.ts` (form1B); after this branch only `signerBoxes.ts` defines them.
- The words the person sees: "filled from your case" (`FormsWorkspace.tsx`), the box reasons (`FORM_BOX_WHY` in
  `src/lib/case-system/copy/formBoxCopy.ts`, reused, none added).

## Owner

`src/lib/case-system/forms/maps/index.ts` `FORM_MAPS` owns which forms are filled; each form's map file owns its boxes;
`maps/signerBoxes.ts` owns the person's own boxes and who signs; `maps/enforcementBoxes.ts` owns the creditor and
debtor boxes the forms after judgment share.
