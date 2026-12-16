# Places list: the Forms tab's "Missing information" with no step chosen (fix/forms-no-step-panel)

Owner, 16 Dec 2026: "No step chosen: the Forms tab's missing-information panel says 'Choose your step to see which form
boxes are missing' (with the step link), never blank."

## The fact

Whether the case has a step chosen, as the Forms tab knows it (CaseHome `stepId`, caseStep.ts stepOfCase), and so whether
the "Missing information" panel can list the step's forms' blanks.

## Every place

### Stored

- The step: `master_result.position.stepId` (and the confirmed stage), read by `src/lib/case-system/caseStep.ts:113`
  `stepOfCase`. Not changed.

### Worked out (1)

| Place | file:line | Change |
|---|---|---|
| The Forms page's step | app/cases/[id]/forms/page.tsx:30 (`useCaseHome().stepId`) | passes "no step" to the workspace |

### Shown (1)

| Place | file:line | Change |
|---|---|---|
| "Missing information" | app/_components/FormBlanks.tsx (mounted at app/forms/FormsWorkspace.tsx:1153) | with no step: the owner's sentence, "Choose your step" the link to the Overview's "Your next step" (`/cases/<id>#next-heading`, the link CaseFactsPanel.tsx:25 uses) |

The words: `src/lib/case-system/copy/flowCopy.ts` `CHOOSE_STEP_FOR_BLANKS` (text by id).

## Owner

`FormBlanks.tsx` draws the panel, the one place; the Forms page says whether a step is chosen. No copy added.

## How searched

- `grep -rn "<FormBlanks\|FormsWorkspace " app` (one mount; FormsWorkspace's other callers pass no step and keep the panel
  as it is).
- The words on screen: `grep -rn "Missing information" app src`.
- The step link: `grep -rn "next-heading" app` (CaseFactsPanel's stepHref, the case page's heading id).

## Check

`test:filled-form-reachable` check 7 extended: with no step the panel draws the owner's sentence and the step link, never
nothing; with a step, the blanks as before. Sabotage: the no-step branch removed fails it.

## Not covered

- A step chosen whose forms the site does not fill: the panel draws nothing, as before (not this decision).
