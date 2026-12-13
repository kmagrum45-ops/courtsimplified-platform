# Places: fix/fill-from-case (round of 10 Dec 2026, Part 4.2, first of two)

## The fact

Whether a form on a step is offered filled from the person's case, and how. The owner (4.2): each step's form carries a
"Fill in Form <n> from my case" button. It opens the existing filler (FilledForm / FilledForm7A: one filler). The
Overview's current-step card carries the same button. "A different form" (the full catalogue below) gives the button to
every form that has a map. "Answer the questions below…" is deleted where the page asks no questions.

The steps-in-order list ("Your forms, step by step") is the second PR of 4.2. It reuses the button built here.

## Every place

Stored: nothing new. The button reads the case record through the one form reader (formContextOf).

Worked out (4):

1. `src/lib/case-system/forms/maps/index.ts:146` `filledFormFor(court, number, startsTheCase)`: which map fills a form,
   for the side that files it. Unchanged. It is the one owner of "a map exists, for this side".
2. `app/forms/FormsWorkspace.tsx:1442` `ofTheStep`: the catalogue's own rule (only the step's lead forms, and Form 10A
   only after the person said yes, `ownClaimOf`). It is replaced by `fillableMap` (new, `src/lib/case-system/forms/fillable.ts`):
   `filledFormFor`, plus the owner's 28 Nov rule for Form 10A (offered only after "yes"). It is read by every place below.
3. `app/forms/FormsWorkspace.tsx:452` `filledCtx` and `:460` `filledHref`: the case's form context and the links to add a
   missing fact. These move into the one hook `useCaseFill` (FillFromCase.tsx). The case layout reads that hook too, so
   the context is built once per case page.
4. `src/lib/case-system/results/scResults.ts:207` `flowFormsOfStep`: page 2's forms. Unchanged. Page 2 keeps its own
   folded forms (place 9).

Shown (6 changed, 3 unchanged):

5. `app/_components/NextStepPractical.tsx:109`: the step card's form rows. Each row gets `<FillFromCaseButton>`. The
   button shows only inside a case page, where `FillFromCaseContext` is provided, and only when a map exists for the side.
   This one card is drawn on:
   - the Overview: `app/cases/[id]/page.tsx:287` → `app/builder/_components/StageAnswerPanel.tsx:883`. The button shows.
   - the Forms tab: `app/cases/[id]/forms/page.tsx:77`. The button shows.
   - page 1/2 of the builder: `app/builder/page.tsx:2007`, `:2273` → StageAnswerPanel. No context there, so no button:
     page 2 already offers the step's forms in "Your forms" (place 9), and the same fact is not said twice.
   - the results' own-claim card: `app/builder/_flow/ResultsBlocks.tsx:109`. No context, so no button (same reason).
6. `app/cases/[id]/layout.tsx:294`: provides `FillFromCaseContext` around every case tab (new).
7. `app/forms/FormsWorkspace.tsx:1435-1456`: the catalogue card's "Form N filled from your case" fold. It becomes
   `<FillFromCaseButton>`, for every form with a map, not only the step's own forms. The standalone /forms page provides
   the context from the same hook when it has a case.
8. `app/forms/FormsWorkspace.tsx:914`: "Answer the questions below…". It is shown only where the questions are drawn
   (`caseId && !stepFromRecordOnly(path)`, the condition of the "Check which forms apply" section at `:976`). A Small
   Claims case sees "Every official form for this court, with its official source and date." instead.
9. `app/builder/_flow/CaseTogether.tsx:243-261`: page 2's "Your forms" (FORM_SUMMARY folds). Unchanged. It already opens
   the same filler for the step's own form. Part 4.2 names the Forms tab and the Overview card.
10. `app/_components/FilledForm.tsx:8`: the header comment lists where a filled form is offered. Updated.
11. `src/lib/case-system/copy/flowCopy.ts`: `FILL_FROM_CASE(n)`, the button's words, in one place.

Guards updated (the property they assert, not today's value):

- `scripts/verification/verifyFormOneOwner.ts:117-118`: now asserts that the catalogue offers a filled form only through
  `FillFromCaseButton` / `fillableMap` (the side's map, Form 10A only after yes), and that the filled form opens only on
  a click.
- `scripts/verification/verifyFilledFormReachable.ts:64`: the Forms tab offers the filled form through the one button.

## Owner

`src/lib/case-system/forms/fillable.ts` `fillableMap` (which form is offered filled); `app/_components/FillFromCase.tsx`: `useCaseFill` (the case's form context),
and `FillFromCaseButton` (the one button, which opens FilledForm / FilledForm7A).

## How searched

- `grep -rn -E "<FilledForm7A|<FilledForm\b" app src`: 5 renders (CaseTogether ×3, FormsWorkspace ×2).
- `grep -rn "filledFormFor(" app src`: 2 callers (FormsWorkspace:1443, scResults:213).
- `grep -rn "<NextStepPractical" app`: 3 callers (StageAnswerPanel:883, ResultsBlocks:109, forms/page:77). StageAnswerPanel
  is drawn by app/cases/[id]/page.tsx:287 and app/builder/page.tsx:2007, 2273.
- The words: `grep -rn -E "filled from your case|from my case|Download filled Form|FORM_SUMMARY" app src`.
- The tests that read the testids: `grep -rn "forms-tab-filled|forms-for-next-step|next-step-forms" tests scripts`. The
  harness reads `forms-tab-filled[data-form="small-claims/10A"]` to leave the own claim's text out of rule (sued), so the
  opened filled form keeps that testid and data-form.
