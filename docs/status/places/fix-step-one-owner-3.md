# Places list: fix/step-one-owner-2 (step: one step on every page; "Where the case is" read from the owner)

Round 20, stream a1, fact 3 (step). Branch `fix/step-one-owner-2`, stacked on `fix/dates-one-owner-2` (PR #685), itself stacked on `fix/side-finish-2`
(#683). The full step list is `fix-step-one-owner.md` (103 places) and `fact-step.md`; the owner is `src/lib/case-system/caseStep.ts`
(`stepOfCase`, `chosenStepIn`, `chosenStepFor`, `caseStageWords`).

## The fact

The step the case is at: one stage-map step id, from the stage map (stageMap.ts, civilStages.ts, familyStages.ts). The person's choice is
`position.stepId`; while none is chosen, the step the card suggests is `stepOfCase` (chosen, else suggested). Procedure (form, deadline, fee) comes
only from the stage map; nothing here writes a step.

## What the live run of main (b96a4fcf) showed

Story 21 ("other side writing a defence"), agreement check on main (agree-main3): the case page's "Where the case is" says "Not known yet. Add it"
while page 2 says "Served, defence period running" and the case page's own header says now: "They have been served - how long do I have to wait to hear back?".
Cause by file and line: the header (app/cases/[id]/layout.tsx:295) reads `stepOfCase` (chosen, else suggested); the "What we have so far" row
(app/cases/_components/CaseFilePanel.tsx `shownValue` "stage") reads only the case file's `stage` slot, which holds the step only when it is
chosen (caseFile.ts:345 `give(file, "stage", position.stepId, "step")`) or given at the start; a step that is only suggested, or "not sure" at the start, left the row empty.

## Every place

Stored: master_result.position.stepId and confirmedStage (casePosition.ts:54-71); the case file's `stage` slot (caseFile.ts:345, :378-386).
Worked out: src/lib/case-system/caseStep.ts stepOfCase (:113), chosenStepIn (:131), caseStageWords (:176).
Shown (each now reads stepOfCase, or the slot with stepOfCase beside it):
- app/cases/_components/CaseFilePanel.tsx "Where the case is" (this branch: shows `step` when the slot is not answered, marked suggested; data-fact="step").
- app/cases/[id]/layout.tsx:263 and app/cases/[id]/page.tsx:213 (the two callers; they pass `stepOfCase(master, courtPath)`).
- app/cases/[id]/layout.tsx:295 the header's top line (data-fact="step", from the side branch).
- app/forms/FormsWorkspace.tsx:898 the forms page's top line (data-fact="step", side branch).
- app/_components/SituationQuestions.tsx:219 page 1 / page 2's top line (data-fact="step", side branch).
- app/builder/_components/StageAnswerPanel.tsx:671, :677 "Where you are: ..." on the next-step card (this branch: data-fact="step").
- app/builder/_components/IntelligenceOverviewPanel.tsx "Current stage" row (data-fact="step", side branch).

## How searched

grep `stepOfCase`, `chosenStepFor`, `caseStageWords`, "Where the case is", "Where you are", `data-fact`; the agreement check's rows for the "Where you are" column on main; image T21-07 of the main run.

## Owner

`src/lib/case-system/caseStep.ts` (`stepOfCase`).

## Site files this branch changes

app/cases/_components/CaseFilePanel.tsx, app/cases/[id]/layout.tsx, app/cases/[id]/page.tsx, app/builder/_components/StageAnswerPanel.tsx.

Every site file against main (this branch is stacked; the earlier branches' files are in fix-side-finish-2.md and fix-dates-one-owner-2.md):
- app/_components/AskedField.tsx
- app/_components/ChangeAnswer.tsx
- app/_components/IntakeReviewPanel.tsx
- app/_components/SituationQuestions.tsx
- app/builder/_components/CivilIntake.tsx
- app/builder/_components/FamilyIntake.tsx
- app/builder/_components/GuidedFormChat.tsx
- app/builder/_components/IntelligenceOverviewPanel.tsx
- app/builder/_components/StageAnswerPanel.tsx
- app/builder/_components/stageFromAnswers.ts
- app/builder/_flow/CaseTogether.tsx
- app/builder/page.tsx
- app/cases/[id]/layout.tsx
- app/cases/[id]/page.tsx
- app/cases/_components/CaseFilePanel.tsx
- app/forms/FormsWorkspace.tsx
- src/lib/case-system/caseFile/caseFile.ts
- src/lib/case-system/caseFile/dateSlots.ts
- src/lib/case-system/caseFile/factMeanings.ts
- src/lib/case-system/caseFile/factPlaces.ts
- src/lib/case-system/caseFile/factRegistry.ts
- src/lib/case-system/caseFile/factTypes.ts
- src/lib/case-system/caseFile/factsOfQuestion.ts
- src/lib/case-system/caseFile/side.ts
- src/lib/case-system/caseFile/sideOfStep.ts
- src/lib/case-system/caseFile/sideWords.ts
- src/lib/case-system/caseFile/slotFacts.ts
- src/lib/case-system/copy/caseWords.ts
- src/lib/case-system/flow/reviewLines.ts
- src/lib/case-system/guided-assistant/conversationIntelligenceEngine.ts
- src/lib/case-system/intakeReview.ts
- src/lib/case-system/intelligence/narrativePrefill.ts
- src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts
- src/lib/case-system/situation/situation.ts
- src/lib/case-system/understanding/understandCase.ts
- src/lib/content-library/nextStepPractical.ts
- app/cases/_components/CaseFilePanel.tsx

Lead's decision (7 Dec): the step has ONE wording everywhere, its title from the stage map. The top line's "now: <question>" now says the step's title
(src/lib/case-system/situation/situation.ts `situationLineParts`, the title; `situationLine` is built from it) and the step part carries data-fact="step" in
app/_components/SituationQuestions.tsx (SituationLine), app/cases/[id]/layout.tsx (header; the counted words of caseStageLine when the step has them) and
app/forms/FormsWorkspace.tsx (forms page). The question phrasing stays where the person chooses a step. Site files added: src/lib/case-system/situation/situation.ts,
app/_components/SituationQuestions.tsx, app/forms/FormsWorkspace.tsx.
- src/lib/case-system/situation/situation.ts and app/cases/_components/CaseFilePanel.tsx: a step whose title states a time says its question where the days are not to hand (stepWordsWithoutDates), never 'still running' beside a passed day
