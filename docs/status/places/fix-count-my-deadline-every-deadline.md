# Places list: the counted line under "Count my deadline", for every deadline, shown once

## The fact

The line saying which day a counted deadline runs from and its last day ("Counted from ... : the last day ..."), on the case
page's next-step card. Site owner, 29 Dec 2026, decision 4 (item 4 of the live Chrome test; R80): "the counted line shows
under 'Count my deadline' for every deadline, and the matching 'Counted from' line comes off the card, so it shows once."
Seen: Priya (M-1) pressed "Count my deadline" and saw only "Saved to your case.". Her only counted deadline is the two-year
limitation, counted from the day it happened, and the working left it out by the 27 Dec "once" rule, because the card showed
it higher up. Daniel (S3), whose defence deadline is counted from the day he was served, saw the working.

## Every place

Worked out:

- src/lib/case-system/caseFile/stepDeadlines.ts:112 `stepCountWorking`: the working under "Count my deadline". It left out a deadline counted from the day it happened. **The one owner.** It now gives one line per counted deadline, the limitation included (its story event by countedFrom.ts `countedFromOf`, else the stage map's own `countFrom` words).
- src/lib/case-system/caseFile/stepDeadlines.ts:99 `stepCountedFrom`: the card's Counted from event. Its only site caller was the card. Kept for its test (verifyLimitationStart.ts:246 reads the same event).
- src/lib/case-system/caseFile/countedFrom.ts:43 `countedFromOf`: the story event on a day. Unchanged.

Shown:

- app/builder/_components/StageAnswerPanel.tsx:637 (NextStepCard `deadlineItem`): `<CountedFromLine found={countedFrom} />` under the limitation's presumption sentence. Removed (comes off the card), along with its prop (:545-549) and the card's call (:1776, :2081).
- app/builder/_components/StageAnswerPanel.tsx:2424: the working under "Count my deadline", now each line.
- Unchanged, and not on the card: the Overview's and Case file's deadline lists (caseDeadlines withCountedFrom: app/cases/_components/CaseWorkspace.tsx, app/cases/[id]/case-file/page.tsx, app/dashboard/page.tsx). Each shows its own deadlines list with the Counted from event, as before; the owner's order names the card.

Count: 1 owner changed (stepDeadlines.ts stepCountWorking), 1 place removed (the card's line), 1 place changed (the working), 3 readers unchanged.

## How searched

- `grep -rn "stepCountedFrom\|stepCountWorking"` over src, app, scripts and tests: StageAnswerPanel.tsx and verifyLimitationStart.ts.
- `grep -rn "countedFrom={"` over app: the one prop at StageAnswerPanel.tsx:2081.
- `grep -rn "counted-from\|dates-working-shown"` over tests and scripts: the journey spec reads the visible Counted from lines after pressing "Count my deadline" (`countedFromOnceRow`, `limitationMomentRows`). Both still find the line.
- The words: flowCopy.ts COUNTED_FROM, drawn only by app/_components/CountedFrom.tsx.

## Owner

src/lib/case-system/caseFile/stepDeadlines.ts `stepCountWorking`.
