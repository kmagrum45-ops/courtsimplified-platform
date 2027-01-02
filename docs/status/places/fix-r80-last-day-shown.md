# R80: "Count my deadline" confirms the counted date (owner, 1 Jan 2027, item B4)

"After 'Count my deadline', the confirmation shows the counted date ('Your last day is <date>'), not only 'Saved to your case.'"

## Every place

- app/builder/_components/StageAnswerPanel.tsx:1789 — the one builder's list (stepDeadlinesWithLines) is kept, not only its lines, so the confirmation reads the same count the card draws.
- app/builder/_components/StageAnswerPanel.tsx:2431 — the confirmation beside the button: "Your last day is <date>." from that list; "Saved to your case." only when no day was counted.
- src/lib/case-system/caseFile/stepDeadlines.ts — new `lastDayOf(list)`: the earliest counted day not yet passed, else the latest passed one.
- src/lib/case-system/copy/flowCopy.ts:264 — `YOUR_LAST_DAY(day, passed)`, the words by id beside COUNT_MY_DEADLINE.
- scripts/verification/verifyOneDeadlineSource.ts — check 4G: the confirmation reads lastDayOf over the builder's list and that lastDayOf picks the right day.

Not changed: the Timeline and the Case file tab (app/cases/[id]/timeline/page.tsx:62, CaseFilePanel) have no button; they link to the card's dates box (CountedFrom.tsx countHref, R97). The per-date "Saved to your case. Used for: ..." label (StageAnswerPanel.tsx:2204) labels a saved date, not the count.

## Owner

stepDeadlines.ts stepDeadlinesWithLines owns the counted deadlines; lastDayOf reads only its list.

## How searched

`grep -rn 'Saved to your case\|Count my deadline\|COUNT_MY_DEADLINE' app src`: the one button is in StageAnswerPanel.tsx; every other page links to it. System map entry "procedure: the step, its forms, fees and deadlines" (stepDeadlines.ts caseDeadlinesShown; Overview, Case file, Next step).
