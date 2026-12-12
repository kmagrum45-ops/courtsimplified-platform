# Places list: Family Forms 6 (Acknowledgement of Service), 13A (Certificate of Financial Disclosure), 15 (Motion to Change), 15B (Response to Motion to Change) and 15C (Consent Motion to Change) filled from the case record (Lane B, 12 Dec 2026)

## The fact

What each box of the official Family Forms 6, 13A and 15 holds when the site fills it from the case record. Each box is
filled from a case fact or left blank with its reason, as Forms 8, 8A, 10, 10A, 12, 14A, 14C and 35.1 already are.
These are new maps: no box was filled before. The branch name keeps 15B and 15C: their maps were written here and then
held back, because French is drawn blank in their boxes (docs/SOURCING_NOTES.md); they are not in this change.

Two copies are removed on the way, with no change to what any form fills or says:
- the side tick ("This form is filed by" / "I am the applicant / the respondent"): Form 13.1's `filedBy` and Form 14C's
  `iAm` become one `sideTick`, which Form 13A also uses;
- the court file number and court office reasons ("… copy it from the application."), typed into eight Family maps,
  become two ids in FORM_BOX_WHY, the same words.

## Every place

**Stored (unchanged).**
- The parties: src/lib/case-system/parties/parties.ts, read through caseFileOf (src/lib/case-system/caseFile/caseFile.ts:350).
- The side: src/lib/case-system/caseFile/caseFile.ts:1150 `bringsTheCase`, read only by the shared side tick
  (src/lib/case-system/forms/maps/signerBoxes.ts:33), for Forms 13A, 13.1 and 14C.

**Worked out (new, 3 files).**
- src/lib/case-system/forms/maps/familyForm6.ts
- src/lib/case-system/forms/maps/familyForm13A.ts
- src/lib/case-system/forms/maps/familyForm15.ts
- They reuse, unchanged: src/lib/case-system/forms/familyPartyBoxes.ts:43 `familySideBoxes` (a box for each detail),
  src/lib/case-system/forms/familyPartyBoxes.ts:61 `municipalityAndProvince`; src/lib/case-system/forms/maps/signerBoxes.ts:22
  `signerBlank`, src/lib/case-system/forms/maps/signerBoxes.ts:24 `partyBlank`, src/lib/case-system/forms/maps/signerBoxes.ts:27
  `ownNameBox`.

**Worked out (changed, 10).**
- src/lib/case-system/forms/maps/signerBoxes.ts:33: a new `sideTick` (the tick from the side the person answered),
  replacing src/lib/case-system/forms/maps/familyForm13_1.ts `filedBy` and src/lib/case-system/forms/maps/familyForm14C.ts
  `iAm`, both deleted.
- src/lib/case-system/forms/maps/familyForm13_1.ts:373-374 and src/lib/case-system/forms/maps/familyForm14C.ts:67-68: their
  ticks call `sideTick`; the same values (test:form-maps check 21).
- src/lib/case-system/copy/formBoxCopy.ts:54-62: the new reasons of Forms 6 and 15 (`byServedPerson`,
  `ticksByServedPerson`, `signedByServedPerson`, `completedWhenMotionIssued`, `ownChecklist`, `fileNumberFromOrder`,
  `courtOfficeFromOrder`) and the shared `fileNumberFromApplication` / `courtOfficeFromApplication`.
- The court reasons now read from FORM_BOX_WHY: src/lib/case-system/forms/maps/familyForm10.ts:28-29,
  src/lib/case-system/forms/maps/familyForm10A.ts:36-37, src/lib/case-system/forms/maps/familyForm12.ts:28-29,
  src/lib/case-system/forms/maps/familyForm14A.ts:26-27, src/lib/case-system/forms/maps/familyForm14C.ts:33-34,
  src/lib/case-system/forms/maps/familyForm35_1.ts:34-35 (and the new 6 and 13A).
- src/lib/case-system/forms/maps/index.ts:49 FORM_MAPS gets the three maps, and FILED_BY gets 6, 13A and 15, each
  "either".
- Not changed, worded differently, left for a later clean-up: the court reasons of Family 8, 8A, 13 and 13.1 ("… Fill in
  by hand." / "… Fill in the court the application is filed at.") and of Small Claims 8A and 9A.

**Shown (unchanged code).** Any step that lists the form shows its "Fill it for me" download through FilledForm and
POST /api/cases/forms/filled, as for every mapped form (src/lib/content-library/nextStepPractical.ts STEP_PRACTICAL):
- 6: src/lib/content-library/nextStepPractical.ts:1654 family:applicant:application-filed-not-served (1 step);
- 13A: src/lib/content-library/nextStepPractical.ts:1671 family:both:case-conference-scheduled (1 Family step; the
  Small Claims "13A" rows at src/lib/content-library/nextStepPractical.ts:1529, 1533, 1543, 1549, 1553 are Small Claims
  Form 13A, a different form);
- 15: src/lib/content-library/nextStepPractical.ts:1679 family:both:asking-to-change-final-order (1 step);
- 15B and 15C: held back, not offered (their step rows are src/lib/content-library/nextStepPractical.ts:1679 and 1680).

**Given to the AI.** None.

**Not site files.**
- docs/sources/forms/: the three PDFs, with their sha256, recorded in docs/sources/README.md (15B's and 15C's are recorded there
  too, not saved).
- src/lib/case-system/forms/boxGeometry.json and src/lib/case-system/forms/fontMaps.json, through scripts/forms.
- scripts/verification/verifyFormMapsMore.ts (test:form-maps).
- scripts/verification/verifySideOneOwner.ts: Form 13.1's declared reader deleted, as the suite requires once a reader is
  fixed (13.1's tick now comes from signerBoxes.ts `sideTick`).
- scripts/verification/verifyNoNamesToModel.ts: a box held for an address (Form 6's "To", which needs the street) counts
  as held, whatever the address's wording; the check that each form holds the names is unchanged.
- scripts/forms/buildFormSamples.ts and docs/forms/samples/.
- docs/forms/facts-needed.md, docs/forms/wording-needed.md and docs/SOURCING_NOTES.md.

## Owner

Each map owns its form's boxes. The parties come from the case file (`caseFileOf`, through `formContextOf`); no map
keeps its own copy of a party, a side or a name. The side tick has one copy, in signerBoxes.ts (test:form-maps check 21
fails on a second). The reasons beside blank boxes are in FORM_BOX_WHY by id.

## How searched

- `grep -n 'forms: \[[^]]*"\(6\|13A\|15\|15B\|15C\)"' src/lib/content-library/nextStepPractical.ts`: the rows above.
- `grep -n "(Form 6)\|Form 13A\|(Form 15)\|Form 15B\|Form 15C" docs/sources/corpus/family-law-rules.txt`: r. 6 (3) (c),
  r. 13 and r. 15, which name the forms.
- `grep -rn "bringsTheCase" src/lib/case-system/forms`: Form 13.1's `filedBy` and Form 14C's `iAm`, the two side ticks
  before this change.
- `git grep -n "The court file number is not held in the case record yet\|The court office is not held in the case record yet" -- src`:
  the eight maps above with the same words, and the differently worded ones left as they are.
- `grep -rn "FAMILY_FORM_" src/`: the maps are read only through FORM_MAPS (maps/index.ts) and its callers
  (filledFormFor, the filled-form route), as for the other Family forms.
