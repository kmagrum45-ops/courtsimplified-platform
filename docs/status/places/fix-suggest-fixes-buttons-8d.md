# Places: the choice on each spelling and wording fix (BIG TEST 1, item 8d)

## The fact

What the person can press on a suggested wording fix, and what it says after. Site owner, round "BIG TEST 1" of 19 Dec
2026, item 8: ""Suggest fixes": two buttons "Use this" / "Keep mine", and show "Changed" after choosing."

Cause (read in the code): `app/builder/_components/TidyWordingReview.tsx:141` offers each fix with the shared suggestion
control (`app/_components/UseSuggestion.tsx`), which draws three buttons ("Yes", "No, that's not right", "I'm not sure";
`src/lib/case-system/copy/suggestionCopy.ts:15` OFFER_CHOICES), and then a fourth of its own, "Keep mine" (`:153`). After a
choice the suggestion vanishes (`:88` resolve filters it out), so nothing says what happened.

Courts: every court (the component is on the Civil intake, the Family intake and the Drafts tab); either side.

## Every place

Shown (1 component, 3 pages that draw it):
- `app/builder/_components/TidyWordingReview.tsx` each suggestion: now "Use this" and "Keep mine" only. After "Use this" the
  suggestion is replaced by its field's label and "Changed" (the field holds the fix). "Keep mine" changes nothing, so the
  suggestion goes as before. Drawn by `app/builder/_components/CivilIntake.tsx:1348`, `app/builder/_components/FamilyIntake.tsx:1397`
  and `app/cases/[id]/drafts/page.tsx:622`; none of them changes.
- Words: `src/lib/case-system/copy/suggestionCopy.ts` WORDING_FIX_CHOICES ("Use this", "Keep mine", "Changed"), the owner's
  words, held once.

Checks that named this place (each line updated, with the owner's 19 Dec words as the reason):
- `scripts/verification/verifySuggestionsOffered.ts:108` SUGGESTION_PLACES listed TidyWordingReview as a place that must
  offer with UseSuggestion, and `:194` NO_FACT its test id: both lines removed; a new check asserts the two buttons and
  "Changed" from WORDING_FIX_CHOICES and no UseSuggestion here.
- `scripts/verification/verifyOfferChoices.ts:86` (a case for the tidy key's recorded choice) and `:145` (its target passed
  to the one control): removed, and "the 11 are all checked" becomes 10. A wording fix records no choice: it is offered only
  while the field still holds the words it was made from (`TidyWordingReview.tsx:81`), so a used fix is never offered
  again, and a kept one may be suggested again on the next "Suggest fixes", as "Keep mine" did before.

Not changed: the route (`app/api/intake/tidy-wording`) and what the model may change (`src/lib/case-system/intake/tidyWording.ts`).

## Owner

`TidyWordingReview.tsx` is the one place wording fixes are offered; `suggestionCopy.ts` WORDING_FIX_CHOICES holds the words.

## How searched

- `grep -rn "Suggest fixes\|Keep mine" app src` (2 lines, both in TidyWordingReview.tsx).
- `grep -rn "TidyWordingReview" app src` (3 pages draw it).
- `grep -rln "TidyWordingReview\|tidy-wording" scripts/verification tests` (10 files): the two above test the control;
  a2iGuardKnown, noticeGateList, verifyA2iGuard, verifyIntakeGuidanceGate, verifyNoNamesToModel, verifyStoryNamesNeverSent
  and verifyFactSources read the route or the gate, not the buttons; all are run.
