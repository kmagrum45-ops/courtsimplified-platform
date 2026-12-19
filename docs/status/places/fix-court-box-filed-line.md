# Places list: fix/court-box-filed-line

## The fact

What a Small Claims form's court office boxes say while the case holds no office, once a claim exists (owner, 19 Dec 2026:
"go ahead with ... the court-box line", following C3, where the person sued now chooses the office on page 1). Small
Claims only; the person sued and the person bringing the case after filing.

## Every place

Stored: none new. The office is `answers["sc-court-office"]`, read by `courtOfficeOf` (courtCity.ts:95). Unchanged.

Worked out (1, the change):
- `src/lib/case-system/forms/mapHelpers.ts` `courtOfficeNameBox` and `courtOfficeDetail` (the name, address and phone
  boxes of every Small Claims map): while no office is held, a box whose map gives the general reason
  (`FORM_BOX_WHY.courtOfficeNotHeld`, "Fill it in by hand") now says where to choose it, **only when** the court office
  question is asked for this case (`factRegistry.ts factApplies` for every fact of `COURT_OFFICE_QUESTION`, through `caseFile.ts slotsOfQuestion`) **and** papers exist
  (`papersExist`, exported from `src/lib/case-system/caseFile/factRegistry.ts:57`, its only change), and the person has not said "not sure". Otherwise the map's own
  reason stays: 7A before filing keeps `courtOfficeNotChosen` ("you will file at"); a case where the question is not asked,
  or answered "not sure", keeps "Fill it in by hand".

Words (1 new, 1 copy removed):
- `src/lib/case-system/copy/formBoxCopy.ts FORM_BOX_WHY.courtOfficeChooseFiled`: "Choose the court office the claim is
  filed at on “<QUESTIONS_PAGE_HEADING>” and it fills in here." Built from QUESTIONS_PAGE_HEADING, as courtOfficeNotChosen.
- `src/lib/case-system/forms/maps/form9A.ts:51` `COURT_NOT_HELD` ("...copy it from the Plaintiff's Claim."), the one map
  with its own copy of the reason, deleted: Form 9A passes `FORM_BOX_WHY.courtOfficeNotHeld` like the other 21 maps.

Shown (22 Small Claims maps use courtOfficeNotHeld, unchanged code): 10A 11A 11B 11.2A 11.3A 13A 14D 15A 15B 18A 1B 1C
20C 20D 20E 20H 20L 20M 20P 20R 9B, offerBoxes.ts; plus 9A after the copy removal. Family's courtOffice* reasons are not
touched.

## Owner

`mapHelpers.ts` decides the reason in one place for every map's court office boxes; `formBoxCopy.ts` holds the words.

## How searched

- `grep -rn "FORM_BOX_WHY.courtOfficeNotHeld" src`: the 22 users above.
- `grep -rn "The court office is not held" src`: formBoxCopy.ts, form9A.ts (copy, removed), and Family maps' own lines
  (Family, a separate fact, unchanged).
- `grep -rn "courtOfficeNameBox\|courtOfficeDetailBoxes" src`: every Small Claims map passes its reason through these.
- Lane B (forms maps) asked for: the condition on the question applying and papers existing; QUESTIONS_PAGE_HEADING; the
  samples regenerated with MuPDF.

## Checks

- `test:court-office-to-file` check 10: the person sued with no office gets the new line; 7A before filing keeps "you will
  file at"; a "not sure" office keeps "Fill it in by hand"; form9A has no copy of its own.
- Samples: only the T2 summaries' court lines change; 7A-T1 keeps "Choose the court office you will file at on ...".
