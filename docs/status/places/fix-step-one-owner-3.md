# Places list: fix/step-one-owner-3 (step: one step on every page; "Where the case is" read from the owner)

Round 20, stream a1, fact 3 (step). Branch `fix/step-one-owner-3`: the three step commits of `fix/step-one-owner-2` (#688, closed), re-applied on
main 34e34a7d (8 Dec 2026) instead of merging main into a branch stacked on old copies of #683 and #685, which reached main in other forms. The
full step list is `fix-step-one-owner.md` (103 places) and `fact-step.md`; the owner is `src/lib/case-system/caseStep.ts`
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
- app/cases/[id]/layout.tsx:270 and app/cases/_components/CaseFactsPanel.tsx:32 (the two callers; they pass `stepOfCase(master, courtPath)`).
  Main moved the case page's own call (page.tsx:213) into CaseFactsPanel (#682), which the case page and the Forms tab both draw, so the
  step is passed there once and both pages get it; page.tsx is unchanged.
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

Every site file against main (git diff --stat origin/main, 8 Dec 2026):
- app/_components/SituationQuestions.tsx
- app/builder/_components/StageAnswerPanel.tsx
- app/cases/[id]/layout.tsx
- app/cases/_components/CaseFactsPanel.tsx
- app/cases/_components/CaseFilePanel.tsx
- app/forms/FormsWorkspace.tsx
- src/lib/case-system/situation/situation.ts

Re-applied by hand (8 Dec): the forms page's top line keeps main's side words (knownSideOf, #683) with this branch's step part
(situationLineParts, NOW_LEAD/NOW_TAIL, data-fact="step"); the case header keeps main's caseGuidanceReady (intake gate) import.

Lead's decision (7 Dec): the step has ONE wording everywhere, its title from the stage map. The top line's "now: <question>" now says the step's title
(src/lib/case-system/situation/situation.ts `situationLineParts`, the title; `situationLine` is built from it) and the step part carries data-fact="step" in
app/_components/SituationQuestions.tsx (SituationLine), app/cases/[id]/layout.tsx (header; the counted words of caseStageLine when the step has them) and
app/forms/FormsWorkspace.tsx (forms page). The question phrasing stays where the person chooses a step. Site files added: src/lib/case-system/situation/situation.ts,
app/_components/SituationQuestions.tsx, app/forms/FormsWorkspace.tsx.
- src/lib/case-system/situation/situation.ts and app/cases/_components/CaseFilePanel.tsx: a step whose title states a time says its question where the days are not to hand (stepWordsWithoutDates), never 'still running' beside a passed day

Tests that read the top line (CI run 48010927636, browser-regression shard 1, 8 Dec): tests/browser/stage-rule.spec.ts expected the step's
question (userQuestion) in the top line, the wording this branch replaces. It now expects the owners' words: page 1/2 the step words of
situationLineParts (stepWordsWithoutDates, else the map's title); the case header caseStageLine (the counted words), else the same words.
Every other spec that reads situation-line was read: address-opens-chosen-case, items-8-12, retest-471, situation and story-pack check only
the line's head (side, papers, "nothing filed yet"), which is unchanged. For stream c+d (rule 2, not changed here):
tests/browser/acceptance/step-live.spec.ts:87-88 still expects `now: “<userQuestion>”`; it is in no workflow or npm script, but on its next
manual run it should expect the step's title (situationLineParts / caseStageLine).
