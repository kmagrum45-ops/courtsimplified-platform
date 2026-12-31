# Places list: fix/stage-row-same-step

## The fact

Where the case is (the stage), on the case page. Found 2 of Lane B's regression of 30 Dec 2026 (production 53f99672c, and
b89b24738 for L-1): the first page after confirming page 2 said "Where the case is: Starting a case" while its header said
"Where you are: Starting your claim, not filed yet"; every later page said "Starting your claim, not filed yet". Two values
on one page, and the value changed by itself. Seen in L-1, M-1 and T5 (Small Claims, the person suing); the same row and
start answer serve every court and the person sued ("responding": "Served and responding").

Cause: page 1's start question answers the stage slot with a broad value ("starting-case", "responding",
"already-started"). The Case file's stage row shows the header's step (stepOfCase, marked "suggested") only when the slot
is NOT answered, so a broad answer was drawn in its own broad words until a step was saved into the slot.

## Every place

Stored:

- The stage slot of the case file (`src/lib/case-system/caseFile/caseFile.ts:485`, from the start's answer, situation.where):
  a broad value or a step id. Unchanged.

Worked out:

- `src/lib/case-system/caseStep.ts:117` stepOfCase: the step the header and the next-step card stand on (chosen, else
  suggested). Unchanged; the one owner of the step.
- `src/lib/case-system/caseFile/caseFilePanelLines.ts:34` BROAD: the broad answers' words; `shownValue` (line 56) words a
  slot. New beside them: `stageRowShowsStep(slot, step)`, the one rule for when the stage row shows the step instead.
- `src/lib/case-system/caseStep.ts:203` caseStageWords: the chosen step's words, else the stage label; read by the
  dashboard card and the intelligence overview. Not changed here (see Owner).

Shown:

- `app/cases/_components/CaseFilePanel.tsx:116` the stage row: now `stageRowShowsStep`, so a broad answer shows the
  header's step, marked "(suggested)", as an unanswered slot already does. CaseFilePanel draws the Case file, the case
  page's Overview facts (CaseFactsPanel.tsx:32) and the printed Case file (printed), so all three change together.
- `app/cases/[id]/layout.tsx:307`: passes step = stepOfCase to the panel. Unchanged.
- `app/dashboard/page.tsx:97` "Court stage:" on a case card: caseStageWords. Not part of found 2 (Lane B saw the case
  pages); unchanged.
- `src/lib/case-system/caseRecord.ts:274` the AI context's confirmed stage (position.confirmedStage). Unchanged.

Count: 1 slot, 1 step owner, 1 new rule, 1 changed drawing (3 pages through it), 2 other readers unchanged.

## How searched

- `grep -rn "Starting a case\|Starting your claim, not filed yet\|Where the case is" src app`: BROAD
  (caseFilePanelLines.ts:34), the stage map's title (stageMap.ts:881), the label (factLabels.ts:21), Family's stage list
  (flowCopy.ts:48, a different list).
- `grep -rn "stepOfCase(" app src`: 12 callers; the panel gets it from layout.tsx:307 and CaseFactsPanel.tsx:32.
- `grep -rn "caseFilePanelLines\|stageLine" app src`: the panel and its two callers.

## Owner

`stageRowShowsStep` in `src/lib/case-system/caseFile/caseFilePanelLines.ts` decides when the stage row shows the step;
the step itself comes only from `stepOfCase` (caseStep.ts).
