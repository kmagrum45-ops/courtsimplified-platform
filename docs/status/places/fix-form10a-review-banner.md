# Places: Form 10A's "Needs review" note (C1, last part)

## The fact

Whether Form 10A carries the "Needs review: how the site fills Form 10A has not been reviewed yet" note. Site owner,
round of 18 Dec 2026, C1, last sentence: "When Form 10A's labels are clean, remove its "Needs review" banner." Lane B's
labels PR (#885, merged as 4476958e) corrected 10A's three labels the owner named and added the spelling check over every
label (CI green); it left this removal to Lane A.

Courts: Small Claims (Form 10A, the Defendant's Claim, offered to the person being sued who has a claim of their own).

## Every place

Stored: the form map's flag, `src/lib/case-system/forms/maps/form10A.ts:150` (`needsReview: true`, "#569: how the site
fills 10A is not reviewed by the owner yet"). The one owner of the note: `src/lib/case-system/forms/formMap.ts:121`
("Only the owner's review takes it away").

Worked out and shown (unchanged, the mechanism stays for any form the owner flags):
- `app/_components/FormNeedsReview.tsx:11` draws the note only when the map says so;
- `app/_components/FillFromCase.tsx:56` (the fill button: Overview, Forms tab, own claim card) and
  `app/_components/FilledForm.tsx:110` (the filled form) draw it;
- the words: `src/lib/case-system/copy/flowCopy.ts:250` FORM_NEEDS_REVIEW.

Changed: the flag is removed from 10A's map, so 10A shows no note anywhere.

Checks: `scripts/verification/verifyFormMapsMore.ts` 23 (10A is not among the forms flagged; the note is still drawn only
through FormNeedsReview); `scripts/verification/verifyScResults.ts` 9 (name only); live row (B7) becomes "(C1) Form 10A
shows no "Needs review" note" (`tests/browser/acceptance/evidence-live.spec.ts`, plan in
`tests/browser/acceptance/evidenceChecks.ts`), on the Forms tab and the Overview's own claim card.

## Owner

Site owner, round of 18 Dec 2026, C1.

## How searched

`git grep -n "form-needs-review\|FORM_NEEDS_REVIEW\|needsReview\|FormNeedsReview"` over app, src, scripts and tests: one
flag (10A), one component, two drawers, one wording, two suites, one live row.
