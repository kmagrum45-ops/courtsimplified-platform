# Places list: "Check my case file" shows its result; a step is "your answer at the start" only when it was; later steps say what brings them (owner's retest of test B, 27 Dec 2026, items 5, 7 and 9)

## The fact

- Item 5: "Check my case file" shows nothing after running (empty under "Check again"), as in earlier tests.
- Item 7: after "Open this step", a stage is labelled "(your answer at the start)" when the person never gave it.
- Item 9: "Steps that usually come next" lists "Noted in default" as if it happened; later steps must read as possible
  ("may come next if…").

Courts and sides: all three courts, both sides (item 5: every case page; item 7: every step saved by "Open this step" or the
step picker; item 9: every later step on the Forms tab; the noting step itself is Small Claims, the person sued).

**Causes (read in the code and run on the live-B reading, free):**
- Item 5: on the case page the panel is mounted with `checkShown` (the page lists the check above it, "Things to sort out"),
  keeps only what the AI located, and draws `null` when the AI kept nothing and the check has items: nearly every case. The
  fresh check the route returns was thrown away, so "Things to sort out" did not change either.
- Item 7: `StageConfirmation` adds "(your answer at the start)" whenever it is given the step's words with no quoted basis;
  both pages give it the step `chosenStepIn` returns, which is the step saved by "Open this step" first (S3: "I missed the 20
  days — is it too late to defend myself?", never Daniel's start answer: his start situation gives no step).
- Item 9: the Forms tab lists `stepsInOrder`'s `soon` and `later` by title only; the map move that brings each (its `when`,
  in the map's own words, quoting its rule) was never shown there.

**The fix:**
- Item 5: the case layout's one check (`CaseCheckContext`) gains `refresh`; the panel calls it after a run, so "Things to
  sort out" redraws from the fresh check, and the panel always shows its result: what the AI located, or, on the case page,
  a line saying the full read found nothing more than the list above (`REVIEW_NOTHING_MORE`, ours, no law), or the existing
  "Nothing missing, unclear or mismatched was found." when that is true.
- Item 7: one function, `chosenStepWithSource` (caseStep.ts), returns the step and whether it is the start answers' step;
  both pages pass `fromStart`, and the label shows only then.
- Item 9: one function, `howStepsCome` (stepsInOrder.ts), gives each later step the map move that brings it from the step
  before; the Forms tab writes "May come next if: {the move's when}" under each (the owner's words "may come next if";
  the `when` is the map's own, already shown in "What can happen next").

## Every place

(Line numbers are before the edit.)

**Item 5**
- [app/builder/_components/CaseReviewPanel.tsx:112](app/builder/_components/CaseReviewPanel.tsx#L112): the `null` when the AI kept nothing; `runReview` at :34.
- [app/cases/[id]/page.tsx:400](app/cases/[id]/page.tsx#L400): the panel on the case page, with `checkShown`; "Things to sort out" at :398.
- [app/cases/[id]/layout.tsx:226](app/cases/[id]/layout.tsx#L226): `useCaseCheck`, the one check every case page reads.
- [app/cases/_components/CaseHomeContext.tsx:49](app/cases/_components/CaseHomeContext.tsx#L49): `CaseCheckContext`'s type.
- [app/builder/page.tsx:2301](app/builder/page.tsx#L2301): the builder's panel (no `checkShown`; lists the check itself), unchanged.
- [src/lib/case-system/copy/caseWords.ts:154](src/lib/case-system/copy/caseWords.ts#L154): `REVIEW_NOTHING_FOUND`; `REVIEW_NOTHING_MORE` beside it.

**Item 7**
- [app/builder/_components/StageConfirmation.tsx:134](app/builder/_components/StageConfirmation.tsx#L134): the label.
- [app/cases/[id]/page.tsx:277](app/cases/[id]/page.tsx#L277), [app/builder/page.tsx:2208](app/builder/page.tsx#L2208): the two callers.
- [src/lib/case-system/caseStep.ts:135](src/lib/case-system/caseStep.ts#L135): `chosenStepIn`; `chosenStepWithSource` beside it.

**Item 9**
- [app/cases/[id]/forms/page.tsx:54](app/cases/[id]/forms/page.tsx#L54): `otherStep`, each later step's row; the lists at :121-131.
- [src/lib/case-system/stage-map/stepsInOrder.ts:109](src/lib/case-system/stage-map/stepsInOrder.ts#L109): `stepsInOrder`; `howStepsCome` beside it.
- [src/lib/case-system/copy/flowCopy.ts:638](src/lib/case-system/copy/flowCopy.ts#L638): `FORMS_STEPS.mayComeIf`.
- [app/_components/WhatComesNext.tsx:125](app/_components/WhatComesNext.tsx#L125): the same `when` words already shown, unchanged.

**Checks**
- `test:case-check` (verifyCaseCheck.ts): the panel never draws nothing after a run; the run refreshes the layout's check.
- `test:step-one-owner` (verifyStepOneOwner.ts): a saved step with a start situation that gives none is not from the start; the label shows only from the start.
- `test:steps-in-order` (verifyStepsInOrder.ts): every later step has its map move; the Forms tab writes each one's condition.

## How searched

- Item 5: `grep -rn "Check again\|Check my case file"` (the panel, its one copy); `grep -rn "CaseCheckContext\|useCaseCheck"` (the layout, the case page, the Forms workspace's own check, unchanged).
- Item 7: `grep -rn "your answer at the start"` (one place, StageConfirmation.tsx); `grep -rn "stepWords="` (the two callers).
- Item 9: `grep -rn "FORMS_STEPS.next\|Steps that usually come next\|order.soon\|order.later"` (the Forms tab only).

## Owner

Item 5: the layout's `CaseCheckContext` for the check, the panel for the run's result. Item 7: `chosenStepWithSource`.
Item 9: `howStepsCome`, reading the map (stageSequence.ts `movesFrom`), never its own words.
