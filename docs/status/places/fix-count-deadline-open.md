# Places list: "Count my deadline" shows its working open, and stays after "Open this step"

## The fact

The deadline section of the next-step card ("Count my deadline" and its working: "Counted from ... your last day is ...", with
the possible later start). Owner, R23 (25 Dec item 9; 27 Dec items 6 and 7, a REPEAT): "'Count my deadline' shows its working
open"; "After 'Open this step' ... 'Count my deadline' stays". R97 (29 Dec): "after 'Open this step', the deadline and 'Count
my deadline' still show on Overview, Timeline and Case file". R9 (25 Dec item 2): T5's later-start line (September 30, 2026)
with the deadline; the owner's decision 4 of 29 Dec put the Counted from line (which carries the later start) under "Count my
deadline" only, "so each shows once". Lane B's 96-line regression of 30 Dec 2026, production 53f99672c: T5's working is
closed until the button is pressed (it shows only after a press in this visit); S3, after "Open this step", the section is
gone (the step reached has no date question of its own, though its page keeps the running step's deadline). Small Claims,
Civil and Family (the same card), both sides.

## Every place

Stored: the case's date answers (`caseRecord` dateAnswers; unchanged).

Worked out:
- `src/lib/case-system/casePosition.ts:352` -- `dateQuestionsForStep`, the date questions a step asks; now over
  `deadlinesAtStep` (its own deadlines and a ran-out step's, as counted).
- `src/lib/case-system/casePosition.ts` -- NEW `deadlinesAtStep`, the one owner of "the deadlines a step shows": its own, and
  the running step's whose time ran out into it (the map's whenTimeRunsOut; owner's live test B, 27 Dec item 4).
- `src/lib/case-system/caseFile/stepDeadlines.ts:49` -- `stepLimits`, the counted deadlines (callers :62, :117, :154, :237);
  now `deadlinesAtStep`, its copy of the ran-out rule deleted.
- `src/lib/case-system/caseFile/stepDeadlines.ts:114` -- `stepCountWorking`, the working's lines (unchanged).

Shown:
- `app/builder/_components/StageAnswerPanel.tsx:2082` -- the section is drawn when the stage answer has date questions
  (`app/api/case/stage-answer/route.ts:119`, `:146`).
- `app/builder/_components/StageAnswerPanel.tsx:2415` -- the working; was drawn only after a press in this visit
  (`dateStatus === "saved"`); now whenever the case's dates give a count, except while counting.
- `app/builder/_components/StageAnswerPanel.tsx:1232` -- the card's own date list (same `dateQuestionsForStep`).
- `src/lib/case-system/flow/storyAnswers.ts:122` -- the questions already asked (same function).
- The Timeline (`app/cases/_components/CaseWorkspace.tsx:1355`) and the Case file (`app/cases/[id]/case-file/page.tsx:209`)
  draw the Counted from line from caseDeadlines (stepLimits): unchanged readers of the same list.

## How searched

- `grep -rn "dateQuestionsForStep(" app src scripts` (3 app/src callers, 7 suites).
- `grep -rn "stepLimits(" src` (4 callers, all in stepDeadlines.ts).
- `grep -rn "whenTimeRunsOut" src/lib/case-system` outside stage-map (stepDeadlines.ts:53, flowCopy.ts notes).
- The words on screen: `grep -rn "Count my deadline" app src` (StageAnswerPanel.tsx :2409).
- Lane B's pictures reg2 009/010 (T5) and 033/034/035 (S3).

## Owner

`deadlinesAtStep` (casePosition.ts) owns which deadlines a step shows and asks dates for; `stepCountWorking` owns the working.
