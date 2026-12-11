# Places list: samples for Small Claims Forms 7A, 8A, 9A and 10A (Lane B, 11 Dec 2026)

## The fact

What the real filler puts in each box of Forms 7A, 8A, 9A and 10A for the test stories T1 and T2, shown as samples
(`docs/forms/samples/`). No filled value changes on the site. One site file changes, and only in a comment: the header of
`form10A.ts` said the "Defendant by Defendant's Claim" boxes stay blank, while the code has filled them with the case's
other party since 7 Dec 2026 (a3's finding, noted at that entry). The header now says so.

## Every place

**Changed (1 site file, a comment only).**

- src/lib/case-system/forms/maps/form10A.ts:12: the header's second decision, brought in line with
  src/lib/case-system/forms/maps/form10A.ts:85 (the entry that fills the boxes from `otherPartyOf`).

**Worked out (unchanged).** src/lib/case-system/forms/maps/form7A.ts:80, src/lib/case-system/forms/maps/form9A.ts:138
(the reasons boxes, from the person's story), src/lib/case-system/forms/maps/form10A.ts:88 (the other party), filled by
`filledFormPdf` in src/lib/case-system/forms/officialPdf.ts, as the download does.

**Shown (unchanged).** The filled PDF the person downloads (POST /api/cases/forms/filled). The samples are documents for
review, not site pages.

**Not site files.** `scripts/forms/buildFormSamples.ts` (four SAMPLES entries; the sample stories carry TEST names; a
continuation box's line in the summary), `docs/forms/samples/` (the four samples and their INDEX rows).

**Given to the AI.** None.

**Count:** 1 site file changed (comment), 0 behaviour changes, 4 samples added.

## How searched

- `git grep -n "Defendant by Defendant's Claim\|otherPartyOf" -- src/lib/case-system/forms`: the 10A map only.
- `git grep -n 'what: ""' -- src/lib/case-system/forms/maps`: the empty "what" is used by ticks (always filled) and by
  the reasons "continued" boxes of 7A, 9A and 10A, so the sample summary words that case.

## Owner

src/lib/case-system/forms/maps/form10A.ts owns the 10A boxes; scripts/forms/buildFormSamples.ts owns the samples.
