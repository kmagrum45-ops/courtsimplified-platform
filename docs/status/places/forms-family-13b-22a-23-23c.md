# Places list: Family Forms 13B (Net Family Property Statement), 22A (Response to Request to Admit), 23 (Summons to Witness) and 23C (Affidavit for Uncontested Trial) filled from the case record (Lane B, 12 Dec 2026)

## The fact

What each box of the official Family Forms 13B, 22A, 23 and 23C holds when the site fills it from the case record.
Each box is filled from a case fact or left blank with its reason, as the Family forms already mapped are. These are new
maps: no box was filled before. Form 13C (Comparison of Net Family Property Statements) has no PDF on the official list
(Word only), so it is not mapped (docs/SOURCING_NOTES.md).

## Every place

**Stored (unchanged).**
- The parties: src/lib/case-system/parties/parties.ts, read through caseFileOf (src/lib/case-system/caseFile/caseFile.ts:350).

**Worked out (new, 4 files).**
- src/lib/case-system/forms/maps/familyForm13B.ts
- src/lib/case-system/forms/maps/familyForm22A.ts
- src/lib/case-system/forms/maps/familyForm23.ts
- src/lib/case-system/forms/maps/familyForm23C.ts
- They reuse, unchanged: src/lib/case-system/forms/maps/familyPartyBlock.ts, src/lib/case-system/forms/familyPartyBoxes.ts
  (`municipalityAndProvince`), src/lib/case-system/forms/maps/signerBoxes.ts (`ownNameBox`, `ownNameAddressPhoneBox`,
  `otherSideNamesBox`, `partyBlank`).

**Worked out (changed, 2).**
- src/lib/case-system/forms/maps/index.ts: imports; FORM_MAPS gets the four maps; FILED_BY gets 13B, 22A and 23
  "either" (each party to a property claim, r. 13 (14); the party served with a request to admit, r. 22 (4); a party
  who wants a witness, r. 23 (3)) and 23C "starts" (its paragraph 1 reads "I am the applicant in this case").
- src/lib/case-system/copy/formBoxCopy.ts FORM_BOX_WHY: new ids `netFamilyPropertyByHand`, `admitDenyByHand`,
  `summonsByHand`, `swornByHand`; every other reason is an existing id.

**Shown (unchanged code).** Any step that lists the form shows its "Fill it for me" download through FilledForm and
POST /api/cases/forms/filled, as for every mapped form (src/lib/content-library/nextStepPractical.ts STEP_PRACTICAL):
- 13B and 23: src/lib/content-library/nextStepPractical.ts:1682 family:both:trial-scheduled (1 step);
- 22A: src/lib/content-library/nextStepPractical.ts:1697 family:both:served-with-request-to-admit (1 step);
- 23C: src/lib/content-library/nextStepPractical.ts:1657 family:applicant:no-answer-filed (1 step).

**Given to the AI.** None.

**Not site files.**
- docs/sources/forms/: the four PDFs, with their sha256, recorded in docs/sources/README.md.
- src/lib/case-system/forms/boxGeometry.json and src/lib/case-system/forms/fontMaps.json, through scripts/forms.
- scripts/verification/verifyFormMapsMore.ts and scripts/verification/verifyFormCharacters.ts (test:form-maps; the
  latter reads a box the court marks NoView, but prints, as it prints).
- scripts/forms/buildFormSamples.ts and docs/forms/samples/.
- docs/forms/facts-needed.md, docs/forms/wording-needed.md, docs/SOURCING_NOTES.md.

## Owner

Each map owns its form's boxes. The parties come from the case file (`caseFileOf`, through `formContextOf`); no map
keeps its own copy of a party, a side or a name. The person's own name and address boxes have one copy, in
signerBoxes.ts. The reasons beside blank boxes are in FORM_BOX_WHY by id.

## How searched

- `grep -n '"13B"\|"22A"\|"23C"\|"23"' src/lib/content-library/nextStepPractical.ts`: the rows above (line 1423 names
  Small Claims Form 13B, a different form; line 2852 lists 13B among the married-only forms, unchanged).
- `grep -n "Form 13B\|Form 22A\|Form 23C\|(Form  *23)" docs/sources/corpus/family-law-rules.txt`: r. 1.2 (1) and 13 (14)
  (13B), 22 (4) (22A), 20 (3), 23 (3) and 23 (3.2) (23), 23 (22) (23C).
- `grep -rn "FAMILY_FORM_" src/`: the maps are read only through FORM_MAPS (maps/index.ts) and its callers
  (filledFormFor, the filled-form route), as for the other Family forms.
