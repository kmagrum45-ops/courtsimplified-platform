# Places: what the step's forms still need, on the Forms tab (round of 15 Dec 2026, B8)

## The fact

Which boxes of the forms the person files at their step are still empty because the case does not hold what they need,
as the Forms tab's "Missing information" shows it.

What the owner saw (Chrome test, 15 Dec 2026): the Forms tab said "No missing form information is currently flagged"
while the claim number and Form 10A's court office were missing. Owner's order (B8): it reads the forms' real blanks.

Cause: app/forms/FormsWorkspace.tsx read `masterResult.missingInformation`, a list an old analysis once stored, never the
filled forms. A case whose analysis stored no such list (every Small Claims case today) always showed the "nothing flagged"
line, whatever the forms said.

## Where it is stored

Nowhere new. A box is missing when the filler (src/lib/case-system/forms/formMap.ts `fillForm`) finds no value for it in
the case file and the box is not optional or "not sure" (`state: "missing"`, with `what` and `addAt` from the map).

## Where it is worked out

- NEW src/lib/case-system/forms/formBlanks.ts `formBlanksOf(ctx, court, numbers)`: for each form given that the case is
  offered filled (src/lib/case-system/forms/fillable.ts `fillableMap`), the missing boxes from `fillForm`, each `what` named
  once per form (the claim number is on three pages of Form 9A).
- The forms given: the step's lead forms (the `leadForms` the Forms tab already gets from nextStepPractical.ts
  `practicalFor`, which includes Form 10A at the defence step, "Optional: your own claim"). Form 10A counts only after the
  person's yes (`fillableMap`).

## Every place

Shown (2):
1. app/forms/FormsWorkspace.tsx:1153, the Forms tab's (and /forms page's) "Missing information". FIXED: draws
   app/_components/FormBlanks.tsx with the case's fill context and the step's lead forms. DELETED: the panel's read of
   `masterResult.missingInformation` (FormsWorkspace.tsx: the `MasterResult.missingInformation` field, the
   `UnifiedFormSignals.missingInformation` field, its line in `extractUnifiedFormSignals`) and the line "No missing form
   information is currently flagged". With no form of the step filled from the case (the /forms page without a case, a
   step whose forms have no map), nothing is drawn rather than a claim that nothing is missing.
2. app/_components/FilledForm.tsx:99-102, each filled form's own "Missing: …" rows. Unchanged in what it says; its `addWords`
   is now exported so the tab's rows use the same "Add it" words, each missing row carries `data-what`, and the "Every box
   the site fills is filled from your case." line moved to src/lib/case-system/copy/flowCopy.ts `ALL_BOXES_FILLED`, used by
   both.

Not this fact (checked, left alone): `missingInformation` in app/builder/_components/builderTypes.ts, civilAnalysis.ts,
familyAnalysis.ts, CivilIntake.tsx, IntelligenceOverviewPanel.tsx and
src/lib/case-system/architecture/masterCaseSchema.ts is the old Civil/Family analysis's list of questions to ask, not the
forms' boxes; it is not shown on the Forms tab.

Not covered (said, not fixed): a case with no step chosen (no step card on the Forms tab, no lead forms) shows no "Missing
information": the list names the step's forms only (branch runs 49735269256 and 49738831904, T1 and T2 seeded without a
step; the evidence run now seeds the step, as a case past page 2 has). And a person past the defence step whose own claim is still to be filed sees Form 10A's blanks
on the own claim card's filled form, not in this list (the list covers the step's lead forms only).

## Owner

src/lib/case-system/forms/formBlanks.ts `formBlanksOf`, reading the one filler (`fillForm`) and the one offer rule
(`fillableMap`); drawn by app/_components/FormBlanks.tsx only.

## Checks

- `test:filled-form-reachable` check 7 (scripts/verification/verifyFilledFormReachable.ts): for a defence with no claim
  number, the list names exactly the boxes Form 9A's filler says are missing, once each; Form 7A (the other side's) and
  Form 10A (before the yes) are not listed; with the side unknown nothing is listed; the Forms tab draws `FormBlanks` and
  reads no `missingInformation`; the old line is nowhere in app/ or src/. Sabotage: the once-per-form rule removed (fails
  the first); the tab back to the old list (fails two).
- Live (tests/browser/acceptance/evidence-live.spec.ts), T1 and T2: on the Forms tab, for each form the list covers
  (`data-forms`), the list's `data-what` equals the opened filled form's missing boxes; the old line is absent.

## How searched

- grep `missingInformation` and "No missing form information" in app/ and src/ (25 files hold the word; the Forms tab is the
  only one drawing form boxes from it).
- grep `state === "missing"` in app/ (FilledForm.tsx the only screen drawing a form's missing boxes).
- Read app/cases/[id]/forms/page.tsx for the forms the tab names (`practical.leadForms`) and
  src/lib/content-library/nextStepPractical.ts for Form 10A in them.
