# Places: fix/forms-step-by-step (round of 10 Dec 2026, Part 4.2, second of two)

## The fact

The order of the court's steps for the person's side, on the Forms tab ("Your forms, step by step"). The owner (4.2): the
steps in order, from the one owner (practicalFor / the stage map; no new step list), the current step marked, and each
step's forms with "Fill in Form <n> from my case" (the button of #792).

## Every place

Stored: nothing. The person's step is the case's (`CaseHome.stepId`, `stepOfCase`), unchanged.

Worked out (3):

1. `src/lib/case-system/stage-map/stageSequence.ts:496` `STAGE_MOVES`, `:528` `STARTING_POINTS`, `:579` `USUAL_NEXT`, `:546`
   `movesFrom`, `:499` `FINAL_STEPS`: how a case moves. This is the one owner. Unchanged.
2. `src/lib/case-system/stage-map/stepsInOrder.ts` (new) `stepsInOrder(stepId, responding)`: the order, read from (1).
   - The side's main line is the ordinary course from its starting point: USUAL_NEXT, else the first move the map lists
     that is not time running out.
   - A step on that line: the line before and after it.
   - A step off it: before it, the shortest chain from the side's start; after it, the first listed move that rejoins the
     line or goes into one of the side's own steps.
   - `openEnded` when the list stops before a final step.
   - It sits in the stage map because step ids may only be written there (`test:side-one-owner`).
3. `src/lib/content-library/nextStepPractical.ts` `practicalFor`: each step's forms. This is the one owner. Unchanged, and
   called once per listed step.

Shown (4 changed, 2 unchanged):

4. `app/cases/[id]/forms/page.tsx:61-90`: the Forms tab's "Forms for your next step" section. It becomes "Your forms, step by
   step". The steps behind the person are folded under "Earlier steps (n)". The current step keeps its section (testid
   `forms-for-next-step`, which the acceptance harness reads), now headed "Your step now". The steps that usually come next
   follow, each with its forms. Other steps' rows carry `data-other-step="form"`, never `data-fact`, so the agreement check
   still compares only the person's own step.
5. `app/_components/NextStepPractical.tsx:109-135`: the form row is extracted as `StepFormRow`, the one row every step's
   forms are drawn with. The step card uses it, and so do the steps in order. No change on screen.
6. `src/lib/case-system/copy/flowCopy.ts`: the section's words (heading, "Your step now", "Earlier steps", "Steps that usually
   come next", the open-ended note, the no-form line), in one place.
7. `app/forms/FormsWorkspace.tsx:883`: the embedded catalogue's heading "Court forms for this case" becomes "A different form" (the owner's words, `FORMS_STEPS.otherForm`).
8. `app/builder/_components/StageAnswerPanel.tsx` "What can happen next" (`nextStepsFor`): the step panel's alternatives from
   the person's step. Unchanged; the steps in order do not replace it.
9. The Overview's current-step card (StageAnswerPanel → NextStepPractical): unchanged in this PR. It got the button in #792.

## Owner

`stage-map/stepsInOrder.ts stepsInOrder` for the order (from `stageSequence.ts`); `practicalFor` for each step's forms;
`NextStepPractical.tsx StepFormRow` for the row.

## How searched

- An existing ordered list: `grep -rn -i -E "usualPath|mainPath|happyPath|stepsAhead|roadmap|ordinaryCourse|stepsInOrder|pathOf\(" src app`.
  Nothing found, so the order is derived, not copied.
- Every place a step's forms are drawn: `grep -rn "view.forms.map\|practical.forms\|\.forms.map" app` (NextStepPractical,
  Forms tab), and `grep -rn "<NextStepPractical" app` (StageAnswerPanel:883, ResultsBlocks:109, forms/page:77).
- The words: `grep -rn "Forms for your next step\|What your next step takes" app src tests`.
- The tests reading the section: `grep -rn "forms-for-next-step" tests scripts` (court-office-live.spec.ts:164,
  small-claims-journeys.spec.ts:718-729). The testid stays on the current step's section.
