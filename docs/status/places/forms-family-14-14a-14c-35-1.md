# Places list: Family Forms 14A (Affidavit (General)), 14C (Confirmation of Motion) and 35.1 (Affidavit (decision-making responsibility, parenting time, contact)) filled from the case record (Lane B, 11 Dec 2026)

The branch name keeps "14": Form 14 (Notice of Motion) was mapped on this branch and then held back, because French is
drawn blank in 10 of its boxes (docs/SOURCING_NOTES.md, Official form PDFs). It is not in this change.

## The fact

What each box of the official Family Forms 14A, 14C and 35.1 holds when the site fills it from the case record. Each
box is filled from a case fact or left blank with its reason, as Forms 8, 8A, 10, 10A and 12 already are. These are new
maps: no box was filled before, and no existing form changes.

## Every place

**Stored (unchanged).**
- The parties: src/lib/case-system/parties/parties.ts, read through caseFileOf (src/lib/case-system/caseFile/caseFile.ts:350).
- The side: src/lib/case-system/caseFile/caseFile.ts:1150 `bringsTheCase`, read by Form 14C's two ticks, as Form
  13.1's "filed by" ticks already do.

**Worked out (new, 3 files).**
- src/lib/case-system/forms/maps/familyForm14A.ts
- src/lib/case-system/forms/maps/familyForm14C.ts
- src/lib/case-system/forms/maps/familyForm35_1.ts
- They reuse, unchanged: src/lib/case-system/forms/maps/familyPartyBlock.ts:40 `familyPartyBlock` (one box for name and
  address, a street needed); src/lib/case-system/forms/familyPartyBoxes.ts:61 `municipalityAndProvince`;
  src/lib/case-system/forms/maps/signerBoxes.ts:22 `signerBlank`, :24 `partyBlank`, :27 `ownNameBox`. No new helper.

**Worked out (changed, 1).** src/lib/case-system/forms/maps/index.ts:46 FORM_MAPS gets the three maps, and FILED_BY
(src/lib/case-system/forms/maps/index.ts:100-102):
- 14A "either" (the affidavit of either side);
- 14C "either" (r. 14 (11) (e): the party making the motion, from either side);
- 35.1 "either" (r. 35.1 (1): the party making a claim about decision-making responsibility, parenting time or contact,
  in an application, answer or motion to change).

**Shown (unchanged code).** Any step that lists the form shows its "Fill it for me" download through FilledForm and
POST /api/cases/forms/filled, as for every mapped form (src/lib/content-library/nextStepPractical.ts STEP_PRACTICAL):
- 14A: nextStepPractical.ts:1657 family:applicant:no-answer-filed, :1666 family:respondent:answer-time-missed, :1676
  family:both:bringing-a-motion, :1677 family:both:responding-to-a-motion, :1689
  family:both:responding-to-summary-judgment, :1690 family:both:served-with-contempt-motion (6 steps);
- 14C: nextStepPractical.ts:1676 family:both:bringing-a-motion (1 step);
- 35.1: nextStepPractical.ts:1665 family:respondent:served-time-to-answer-running (1 step).

**Given to the AI.** None.

**Not site files.**
- docs/sources/forms/: the three PDFs, with their sha256, recorded in docs/sources/README.md.
- src/lib/case-system/forms/boxGeometry.json and src/lib/case-system/forms/fontMaps.json, through scripts/forms.
- scripts/verification/verifyFormMapsMore.ts (test:form-maps), and scripts/verification/verifyNoNamesToModel.ts: its
  Family forms check now lets either name wait for the address its box needs (Form 14A has no other box for the person),
  and still requires one form to hold both names.
- scripts/forms/buildFormSamples.ts and docs/forms/samples/.
- docs/forms/facts-needed.md and docs/forms/wording-needed.md; docs/SOURCING_NOTES.md (the Family forms list, PDF default
  text, and Form 14's French).

## Owner

Each map owns its form's boxes. The parties come from the case file (`caseFileOf`, through `formContextOf`); no map
keeps its own copy of a party, a side or a name.

## How searched

- `grep -rn '"14A"\|"14C"\|"35.1"' src/lib/content-library/nextStepPractical.ts`: the 8 family step rows above.
- `grep -n "(Form 14A)\|(Form 14C)\|Form 35.1" docs/sources/corpus/family-law-rules.txt`: r. 14 (9), (11), (11.2),
  r. 35.1 (1), (3) and the others that name Form 14A.
- `grep -rn "FAMILY_FORM_" src/`: the maps are read only through FORM_MAPS (maps/index.ts) and its callers
  (filledFormFor, the filled-form route), as for the other Family forms.
