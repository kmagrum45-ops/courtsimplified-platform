# Places list: Family Forms 8A (Application (Divorce)), 10A (Reply) and 12 (Notice of Withdrawal) filled from the case record (Lane B, 11 Dec 2026)

## The fact

What each box of the official Family Forms 8A, 10A and 12 holds when the site fills it from the case record. Each box
is filled from a case fact or left blank with its reason, as Forms 8 and 10 already are. These are new maps: no box was
filled before, and no existing form changes.

## Every place

**Stored (unchanged).**
- The parties: src/lib/case-system/parties/parties.ts, read through caseFileOf.
- "Married": src/lib/case-system/caseFile/caseFile.ts:541, read by the "Married" tick on 8A, as on Form 8.

**Worked out (new, 4 files).**
- src/lib/case-system/forms/maps/familyForm8A.ts
- src/lib/case-system/forms/maps/familyForm10A.ts
- src/lib/case-system/forms/maps/familyForm12.ts
- src/lib/case-system/forms/maps/familyPartyBlock.ts: the one copy of the older forms' single "Full legal name & address
  for service" box, for 10A and 12. The newer forms keep familyPartyBoxes.ts `familySideBoxes`.

**Worked out (changed, 1).** src/lib/case-system/forms/maps/index.ts gets the three maps in FORM_MAPS and FILED_BY:
- 8A "starts" (r. 8 (1));
- 10A "either": the steps list it for both sides, family:applicant:answer-received and family:respondent:answer-filed;
- 12 "either" (family:both:withdrawing-a-claim).

**Shown (unchanged code).** Any step that lists the form shows its "Fill it for me" download through FilledForm and
POST /api/cases/forms/filled, as for every mapped form:
- 8A: family:before-filing:deciding-where-to-start;
- 10A: family:applicant:answer-received and family:respondent:answer-filed;
- 12: family:both:withdrawing-a-claim.

**Given to the AI.** None.

**Not site files.**
- docs/sources/forms/: the three PDFs, with their sha256, recorded in docs/sources/README.md.
- src/lib/case-system/forms/boxGeometry.json and src/lib/case-system/forms/fontMaps.json, through scripts/forms.
- scripts/verification/verifyFormMapsMore.ts (test:form-maps), and scripts/verification/verifyNoNamesToModel.ts: its Family forms check now allows the other party's name to wait for the address that the 10A and 12 box needs with it, and still requires one form to hold both names.
- scripts/forms/buildFormSamples.ts and docs/forms/samples/.
- docs/forms/facts-needed.md and docs/forms/wording-needed.md.

**Count:** 4 new map files, 1 changed (index.ts), 0 screens changed.

## How searched

- `git grep -n "family/8\"\|family/10\"" -- src app`: FORM_MAPS and FILED_BY in maps/index.ts only. A step reaches a
  map by court and number through `filledFormFor`, so no screen names a map.
- `git grep -n "familySideBoxes" -- src`: Forms 8, 10, 13 and 13.1. Forms 10A and 12 have one box per side for the
  name and address together, so they use the new familyPartyBlock.ts.
- STEP_PRACTICAL (`src/lib/content-library/nextStepPractical.ts`), read by importing it, for the steps that list 8A,
  10A and 12.

## Owner

Each map file owns its form's boxes. maps/index.ts owns which side files each form.
