# Places list: Family Forms 14 (Notice of Motion), 15B (Response to Motion to Change) and 15C (Consent Motion to Change) filled from the case record (Lane B, 12 Dec 2026)

## The fact

What each box of the official Family Forms 14, 15B and 15C holds when the site fills it from the case record. Each box is
filled from a case fact or left blank with its reason, as Forms 6, 8, 8A, 10, 10A, 12, 13A, 14A, 14C, 15 and 35.1
already are. These are new maps: no box was filled before. They were written in #752 (Form 14) and #754 (15B, 15C) and
held back because accented names drew blank on them; Lane A's filler fix (#755) is merged, and the site owner said on
12 Dec 2026 to ship Form 14 then, with its sample rebuilt from an accented TEST name.

The reasons beside their blank boxes go into FORM_BOX_WHY by id: five new ids, and the existing court reasons where the
words are the same. No other map changes.

## Every place

**Stored (unchanged).**
- The parties: src/lib/case-system/parties/parties.ts, read through caseFileOf (src/lib/case-system/caseFile/caseFile.ts:350).

**Worked out (new, 3 files).**
- src/lib/case-system/forms/maps/familyForm14.ts
- src/lib/case-system/forms/maps/familyForm15B.ts
- src/lib/case-system/forms/maps/familyForm15C.ts
- They reuse, unchanged: src/lib/case-system/forms/maps/familyPartyBlock.ts (Form 14's party blocks),
  src/lib/case-system/forms/familyPartyBoxes.ts `familySideBoxes` and `municipalityAndProvince`,
  src/lib/case-system/forms/maps/signerBoxes.ts `ownNameBox`, `ownNameAddressPhoneBox`, `partyBlank`, `you`.

**Worked out (changed, 2).**
- src/lib/case-system/copy/formBoxCopy.ts:63-68 FORM_BOX_WHY: new ids `fileNumberFromMotionToChange`,
  `courtOfficeFromMotionToChange`, `radioByHand`, `signedByLawyer`, `signedWitnessedByHand`. Form 14 uses the existing
  `fileNumberFromApplication` / `courtOfficeFromApplication`, Form 15C `fileNumberFromOrder` / `courtOfficeFromOrder`,
  and 15B's checklist the existing `ownChecklist` (Form 15's words for the same checklist).
- src/lib/case-system/forms/maps/index.ts:48-50 (imports), :52 FORM_MAPS gets the three maps; :112-114 FILED_BY gets
  14, 15B and 15C, each "either" (a motion, and a motion to change, can come from either party).

**Shown (unchanged code).** Any step that lists the form shows its "Fill it for me" download through FilledForm and
POST /api/cases/forms/filled, as for every mapped form (src/lib/content-library/nextStepPractical.ts STEP_PRACTICAL):
- 14: src/lib/content-library/nextStepPractical.ts:1666 family:respondent:answer-time-missed and
  src/lib/content-library/nextStepPractical.ts:1676 family:both:bringing-a-motion (2 steps);
- 15C: src/lib/content-library/nextStepPractical.ts:1679 family:both:asking-to-change-final-order (1 step);
- 15B: src/lib/content-library/nextStepPractical.ts:1680 family:both:served-with-motion-to-change (1 step).

**Given to the AI.** None.

**Not site files.**
- docs/sources/forms/: the three PDFs, with their sha256, recorded in docs/sources/README.md.
- src/lib/case-system/forms/boxGeometry.json and src/lib/case-system/forms/fontMaps.json, through scripts/forms.
- scripts/verification/verifyFormMapsMore.ts (test:form-maps); test:form-accented-names reads FORM_MAPS and so covers
  the three maps with no change.
- scripts/forms/buildFormSamples.ts and docs/forms/samples/.
- docs/forms/facts-needed.md, docs/forms/wording-needed.md and docs/SOURCING_NOTES.md.

## Owner

Each map owns its form's boxes. The parties come from the case file (`caseFileOf`, through `formContextOf`); no map
keeps its own copy of a party, a side or a name. The reasons beside blank boxes are in FORM_BOX_WHY by id.

## How searched

- `grep -n 'forms: \[[^]]*"\(14\|15B\|15C\)"' src/lib/content-library/nextStepPractical.ts`: the rows above (the
  Small Claims rows name 14A to 14D, not 14).
- `grep -rn "FAMILY_FORM_" src/`: the maps are read only through FORM_MAPS (maps/index.ts) and its callers
  (filledFormFor, the filled-form route), as for the other Family forms.
- `grep -n 'blank("' ` over the three maps: every literal reason, each moved to a FORM_BOX_WHY id.
