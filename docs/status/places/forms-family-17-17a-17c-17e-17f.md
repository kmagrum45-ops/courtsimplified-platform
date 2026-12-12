# Places list: Family Forms 17 (Conference Notice), 17A (Case Conference Brief), 17C (Settlement Conference Brief), 17E (Trial Management Conference Brief) and 17F (Confirmation of Conference) filled from the case record (Lane B, 12 Dec 2026)

## The fact

What each box of the official Family Forms 17, 17A, 17C, 17E and 17F holds when the site fills it from the case record.
Each box is filled from a case fact or left blank with its reason, as the Family forms already mapped are. These are new
maps: no box was filled before.

## Every place

**Stored (unchanged).**
- The parties: src/lib/case-system/parties/parties.ts, read through caseFileOf (src/lib/case-system/caseFile/caseFile.ts:350).
- The side: read only by the shared side tick (src/lib/case-system/forms/maps/signerBoxes.ts `sideTick`).

**Worked out (new, 5 files).**
- src/lib/case-system/forms/maps/familyForm17.ts
- src/lib/case-system/forms/maps/familyForm17A.ts
- src/lib/case-system/forms/maps/familyForm17C.ts
- src/lib/case-system/forms/maps/familyForm17E.ts
- src/lib/case-system/forms/maps/familyForm17F.ts
- They reuse, unchanged: src/lib/case-system/forms/maps/familyPartyBlock.ts, src/lib/case-system/forms/familyPartyBoxes.ts,
  src/lib/case-system/forms/maps/signerBoxes.ts.

**Worked out (changed, 6).** Two copies are removed on the way, with no change to what any form fills:
- src/lib/case-system/forms/maps/signerBoxes.ts:46 `marriedTick` (the "Married" tick, ticked when the person recorded
  they were married to the other party): Forms 8 and 8A each kept their own; now
  src/lib/case-system/forms/maps/familyForm8.ts:88, src/lib/case-system/forms/maps/familyForm8A.ts:99,
  src/lib/case-system/forms/maps/familyForm17A.ts:84 and src/lib/case-system/forms/maps/familyForm17C.ts:86 call it.
  `git grep 'ctx.file.married.state === "answered"' -- src` finds the one copy.
- src/lib/case-system/forms/maps/signerBoxes.ts:64 `otherSideNamesBox` (the other side's names): Form 15 kept its own;
  now src/lib/case-system/forms/maps/familyForm15.ts:259 and src/lib/case-system/forms/maps/familyForm17.ts:66 call it.
- src/lib/case-system/forms/maps/index.ts:51-55 (imports), :57 FORM_MAPS gets the five maps; :120-124 FILED_BY gets
  each, "either" (each party files a brief and a confirmation; either may ask for a case conference).
- src/lib/case-system/copy/formBoxCopy.ts:70 FORM_BOX_WHY `issuesInYourWords`; every other reason is an existing id.

**Shown (unchanged code).** Any step that lists the form shows its "Fill it for me" download through FilledForm and
POST /api/cases/forms/filled, as for every mapped form (src/lib/content-library/nextStepPractical.ts STEP_PRACTICAL):
- 17: src/lib/content-library/nextStepPractical.ts:1658 family:applicant:answer-received and
  src/lib/content-library/nextStepPractical.ts:1667 family:respondent:answer-filed (2 steps);
- 17A: src/lib/content-library/nextStepPractical.ts:1671 family:both:case-conference-scheduled (1 step);
- 17C: src/lib/content-library/nextStepPractical.ts:1672 family:both:settlement-conference-scheduled (1 step);
- 17E: src/lib/content-library/nextStepPractical.ts:1673 family:both:trial-management-conference-scheduled (1 step);
- 17F: src/lib/content-library/nextStepPractical.ts:1671, 1672 and 1673, the three conference steps (3 steps).

**Given to the AI.** None.

**Not site files.**
- docs/sources/forms/: the five PDFs, with their sha256, recorded in docs/sources/README.md.
- src/lib/case-system/forms/boxGeometry.json and src/lib/case-system/forms/fontMaps.json, through scripts/forms.
- scripts/verification/verifyFormMapsMore.ts (test:form-maps).
- scripts/forms/buildFormSamples.ts and docs/forms/samples/.
- docs/forms/facts-needed.md, docs/forms/wording-needed.md.

## Owner

Each map owns its form's boxes. The parties come from the case file (`caseFileOf`, through `formContextOf`); no map
keeps its own copy of a party, a side or a name. The side tick has one copy, in signerBoxes.ts. The reasons beside blank
boxes are in FORM_BOX_WHY by id.

## How searched

- `grep -n 'forms: \[[^]]*"17[ACEF]\?"' src/lib/content-library/nextStepPractical.ts`: the rows above.
- `grep -n "(Form  *17[A-F]\?)" docs/sources/corpus/family-law-rules.txt`: r. 17 (4.1) (Form 17), r. 17 (13) (17A, 17C,
  17E) and r. 17 (14) (17F), which name the forms.
- `grep -rn "FAMILY_FORM_" src/`: the maps are read only through FORM_MAPS (maps/index.ts) and its callers
  (filledFormFor, the filled-form route), as for the other Family forms.
