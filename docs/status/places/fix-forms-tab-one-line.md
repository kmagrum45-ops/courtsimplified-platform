# Places: the Forms tab, one line per form, one open at a time (fix list of 22 Dec 2026, item 3)

## The fact

What the case's Forms tab shows. Site owner, item 3: "Forms tab: one line per form ('Form 7A: Plaintiff's Claim, 25 boxes
filled, 3 to fill by hand' + 'Open'), one form open at a time". Owner's answer of 22 Dec 2026: the case's forms (the
current step's forms first, then the next steps'), one line each with Open; the whole court catalogue stays at the bottom,
folded behind "All court forms".

## Every place

### The Forms tab today (shown), `app/cases/[id]/forms/page.tsx` (1 page)

- `:59` the "Your case details" link (#935; kept).
- `:63-117` "Your forms, step by step" (`FORMS_STEPS`): earlier steps folded, the current step (`forms-step-now` or
  `forms-for-next-step` with the whole `NextStepPractical` card: form, fee, where to file, how to serve, the step repeated
  from the Overview), the next steps (`forms-steps-next`), later steps folded; each form a `StepFormRow`
  (`app/_components/NextStepPractical.tsx:51`: number, title, PDF and Word links, note, `FillFromCaseButton`).
- `:122` `OwnClaimCard` (Form 10A's card, after the person's yes).
- `:125` `FormsWorkspace` (the whole court catalogue, embedded, `app/forms/FormsWorkspace.tsx`).

### How a form is filled and counted (worked out)

- `src/lib/case-system/forms/fillable.ts fillableMap` (which forms the case fills: the side's own form with a map, 10A
  after the yes), `forms/formMap.ts fillForm` (each box: filled, missing, not-given, blank).
- `app/_components/FillFromCase.tsx FillFromCaseButton` (opens `FilledForm` / `FilledForm7A`; the case's form context
  from `FillFromCaseContext`, provided by the case layout).
- `app/_components/FilledForm.tsx` (the filled form: download, each box; its own count line, "N boxes still need
  something from you").

### Other pages that list a step's forms (not changed here)

- The Overview's next-step card (`StageAnswerPanel` -> `NextStepPractical`, with its fee, office and service lines).
- `app/_components/OwnClaimCard.tsx` on the Overview.

### The header line (site owner, 22 Dec 2026)

- Side, other party, amount and court office on the Forms tab: ONE line, `app/cases/[id]/forms/page.tsx` `forms-case-line`,
  from `src/lib/case-system/caseFile/formsHeader.ts formsHeaderOf` (owners: `caseFile.ts knownSideOf`, `otherParty.ts
  otherPartyOf`, `amounts.ts claimsOf`, `casePractical.ts casePracticalOf` courtCity), words `caseWords.ts FORMS_HEADER`;
  each part marked as the agreement check reads it (`data-fact` side, otherParty with `data-party-name`, amount, courtOffice).
- The facts list itself: the Overview only (`CaseFactsPanel`); the printed Case file keeps its list (owner's answer 4).
- The case layout's own top line (`situation.ts situationLine`, "You're suing in Small Claims Court · ... now: ...") is
  the court and the step, not these facts; unchanged.

## How searched

- `git grep` for `FORMS_STEPS`, `StepFormRow`, `NextStepPractical`, `FillFromCaseButton`, `fillableMap`, `fillForm(`,
  `forms-step`, `forms-for-next-step`, `OwnClaimCard`, `FormsWorkspace`.
- The words on screen: "Your forms, step by step", "Your step now", "Steps that usually come next", "Fill in Form",
  "boxes still need".

## Owner

- The Forms tab's layout: `app/cases/[id]/forms/page.tsx`.
- A form's line and its count: one component (`app/cases/_components/CaseFormLines.tsx`) and one count function
  (`forms/boxCounts.ts`), over `fillableMap` and `fillForm`.

## Found and not decided here

- Kept, not removed: the owner's 7 Dec 2026 rule (`tests/browser/acceptance/agreement.ts REQUIRED_FACTS`, "the forms page
  shows side, other party, amount, court office, form(s) and fee") and the 15 Dec 2026 fee decision ("$108 on the Forms page
  too"). The step's card and the own claim's card stay under the lines, with the listed forms left out (`listedKeys`), so
  each form is one line and the fee, filing, court office and service still show here. Reported to the owner as a choice
  they may change.
