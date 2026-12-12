# Places list: Family Forms 29E (Dispute, payor), 30B (Default Dispute) and 36 (Affidavit for Divorce) filled from the case record (Lane B, 12 Dec 2026)

## The fact

What each box of the official Family Forms 29E, 30B and 36 holds when the site fills it from the case record. Each box
is filled from a case fact or left blank with its reason, as the Family forms already mapped are. These are new maps: no
box was filled before. Forms 38, 43B and 43C have no PDF on the official list (Word only), so they are not mapped
(docs/SOURCING_NOTES.md); the branch keeps its first name.

## Every place

**Stored (unchanged).**
- The parties: src/lib/case-system/parties/parties.ts, read through caseFileOf (src/lib/case-system/caseFile/caseFile.ts:350).

**Worked out (new, 3 files).**
- src/lib/case-system/forms/maps/familyForm29E.ts
- src/lib/case-system/forms/maps/familyForm30B.ts
- src/lib/case-system/forms/maps/familyForm36.ts
- They reuse, unchanged: src/lib/case-system/forms/maps/familyPartyBlock.ts, src/lib/case-system/forms/familyPartyBoxes.ts
  (`municipalityAndProvince`), src/lib/case-system/forms/maps/signerBoxes.ts (`ownNameBox`, `partyBlank`, `you`).

**Worked out (changed, 2).**
- src/lib/case-system/forms/maps/index.ts: imports; FORM_MAPS gets the three maps; FILED_BY gets 29E and 30B "either"
  (the payor files them, whichever side they are, r. 29 (16), r. 30 (3)) and 36 "starts" (r. 36 (5.1): the applicant,
  or the applicants on a joint application).
- src/lib/case-system/copy/formBoxCopy.ts FORM_BOX_WHY: one new id, `swearOrAffirmByHand`; every other reason is an
  existing id.

**Shown (unchanged code).** Any step that lists the form shows its "Fill it for me" download through FilledForm and
POST /api/cases/forms/filled, as for every mapped form (src/lib/content-library/nextStepPractical.ts STEP_PRACTICAL):
- 29E: src/lib/content-library/nextStepPractical.ts:1695 family:both:served-with-notice-of-garnishment (1 step);
- 30B: src/lib/content-library/nextStepPractical.ts:1688 family:both:served-with-notice-of-default-hearing (1 step);
- 36: src/lib/content-library/nextStepPractical.ts:1659 family:applicant:uncontested-or-joint-divorce (1 step).

**Given to the AI.** None.

**Not site files.**
- docs/sources/forms/: the three PDFs, with their sha256, recorded in docs/sources/README.md.
- src/lib/case-system/forms/boxGeometry.json and src/lib/case-system/forms/fontMaps.json, through scripts/forms.
- scripts/verification/verifyFormMapsMore.ts (test:form-maps).
- scripts/forms/buildFormSamples.ts and docs/forms/samples/.
- docs/forms/facts-needed.md, docs/forms/wording-needed.md, docs/SOURCING_NOTES.md.

## Owner

Each map owns its form's boxes. The parties come from the case file (`caseFileOf`, through `formContextOf`); no map
keeps its own copy of a party, a side or a name. The person's own name has one copy, in signerBoxes.ts. On 29E and 30B
the payor is the person (the form's paragraph 1, "I am the payor"), so the payor's box is the person's own side and the
recipient's the other side. The reasons beside blank boxes are in FORM_BOX_WHY by id.

## How searched

- `grep -n '"29E"\|"30B"\|"36"' src/lib/content-library/nextStepPractical.ts`: the rows above (line 2852 lists 36
  among the married-only forms, unchanged).
- `grep -n "Form 29E\|Form 30B\|Form  *36" docs/sources/corpus/family-law-rules.txt`: r. 29 (16) (29E), r. 30 (3) (30B),
  r. 36 (5) and (5.1) (36).
- `grep -rn "FAMILY_FORM_" src/`: the maps are read only through FORM_MAPS (maps/index.ts) and its callers
  (filledFormFor, the filled-form route), as for the other Family forms.
- `grep -n '"38"\|"43B"\|"43C"' src/lib/content-library/forms/officialFormLinks.json` context: their "pdf" is null.
