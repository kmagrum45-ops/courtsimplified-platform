# Places: the "Needs review" note on a form whose filling is not yet reviewed (round of 15 Dec 2026, B7)

## The fact

Whether the site's filling of a form has been reviewed by the owner, and the note that says it has not ("Needs review: how
the site fills Form 10A has not been reviewed yet. Check every box against the official form.",
src/lib/case-system/copy/flowCopy.ts:187 `FORM_NEEDS_REVIEW`). Today one form: Form 10A (#569, "needs review").

What the owner saw (Chrome test, 15 Dec 2026): the note on Form 10A shows on the results page but not on the Overview for
the same form. Owner's order (B7): one owner, shown the same everywhere.

## Where it is stored

- Nowhere as a fact: one hard-coded line beside 10A on page 2 (below). FIXED: the form map holds it,
  `needsReview: true` on src/lib/case-system/forms/maps/form10A.ts (new optional field of `FormMapDefinition`,
  src/lib/case-system/forms/formMap.ts:101).

## Where it is worked out

- NEW: the form map's `needsReview`, read by one component, app/_components/FormNeedsReview.tsx, which draws
  `FORM_NEEDS_REVIEW` for a map that has it and nothing otherwise.

## Every place

A form is offered or shown to the person in two components; every page reaches them (grep `<FilledForm`,
`FillFromCaseButton`, `NextStepPractical`, `OwnClaimCard`):
1. app/_components/FillFromCase.tsx:48-66 `FillFromCaseButton`: the "Fill in Form N from my case" control on every card that
   names a form: the Overview's next-step card and the own claim's card (app/_components/NextStepPractical.tsx:72, through
   app/_components/OwnClaimCard.tsx:44 on page 2, the case page and the Forms page) and the Forms tab's list
   (app/forms/FormsWorkspace.tsx:1430). No note. FIXED: the note above the button.
2. app/_components/FilledForm.tsx (every filled form: page 2's 9A and 10A, app/builder/_flow/CaseTogether.tsx:267,279;
   Form 7A, app/_components/FilledForm7A.tsx:24; and the opened form inside FillFromCase.tsx:64). No note. FIXED: the
   note at the top, except inside FillFromCase, where the button above already shows it (once on the screen).
3. app/builder/_flow/CaseTogether.tsx:278, page 2's own line beside 10A: the only place it showed. DELETED (FilledForm
   draws it now).

## Owner

The form map's `needsReview` (form10A.ts), drawn only by app/_components/FormNeedsReview.tsx.

## Checks

- A check in `test:form-maps` (or the forms suite that reads FilledForm/FillFromCase): FilledForm and FillFromCaseButton
  draw `FormNeedsReview`; no file in app/ draws `FORM_NEEDS_REVIEW` itself; every map with `needsReview` is listed (today
  10A). Sabotage: the note drawn by CaseTogether again; the note removed from FillFromCaseButton.
- Live (tests/browser/acceptance/evidence-live.spec.ts, T2, whose own claim against Stoneline is seeded since #815): the
  note shows for Form 10A on the Forms tab and on the Overview's own claim card. Page 2's filled form: not reached by the run.

## How searched

- grep `FORM_NEEDS_REVIEW`, `form-needs-review`, `needs review`, `Needs review` in app/, src/, tests/, scripts/.
- grep `<FilledForm`, `FillFromCaseButton`, `<NextStepPractical`, `OwnClaimCard` (every place a form is offered or shown).
