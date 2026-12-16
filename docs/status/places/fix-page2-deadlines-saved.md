# Places list: page 2's "Your next step" lists the saved case's deadlines, soonest first (fix/page2-deadlines-saved)

Owner, 16 Dec 2026 (part of C1): "Page 2's 'Your next step' reads the saved case through the one owner (part of C1), not
the dates typed on that visit."

## The fact

The case's deadlines still to come, soonest first, as the saved case counts them (C1: "'Your next step' shows every
upcoming deadline in the case, soonest first").

## Every place

### Stored

- The saved case's dates and step (`master_result`: the case file's dates, `position.stepId`, the own claim). Not changed.
- Page 2's working copy of the visit's typed dates (`StageAnswerPanel` `dateAnswers`, sent to `/api/case/stage-answer`):
  the step card's own explanation of its deadlines. Not a list of the case's deadlines; unchanged.

### Worked out (1)

| Place | file:line | Change |
|---|---|---|
| `upcomingCaseDeadlines` (THE OWNER) | src/lib/case-system/caseFile/stepDeadlines.ts:113 | none; page 2 now calls it |
| `stepOfCase` (the step the Overview counts from) | src/lib/case-system/caseStep.ts:113 | none; page 2 now calls it |

### Shown (3)

| Place | file:line | Reads |
|---|---|---|
| The Overview, under "Your next step" | app/cases/[id]/page.tsx:287 | `upcomingCaseDeadlines(master, courtPath, stepOfCase)` (C1, #818) |
| Page 2, Small Claims, under "Your next step" | app/builder/page.tsx (sc-results, after `TOGETHER_HEADINGS.next`) | NEW: the same call over the saved case (`recovery.getSavedMaster()`) |
| Page 2, Civil and Family, before the step card | app/builder/page.tsx (the `confirmedStage` StageAnswerPanel) | NEW: the same call over the saved case |

All three draw `app/_components/UpcomingDeadlines.tsx` (one component, `data-testid="upcoming-deadlines"`), which draws
nothing with fewer than two.

## Owner

`stepDeadlines.ts upcomingCaseDeadlines` over the saved case, at `caseStep.ts stepOfCase`'s step. No copy added.

## How searched

- `grep -rn "caseDeadlinesShown\|upcomingCaseDeadlines\|caseTimelineDeadlines\|UpcomingDeadlines" app src`.
- The words on screen: `grep -rn "Your next step\|TOGETHER_HEADINGS.next" app` (page 2's heading in app/builder/page.tsx;
  the card's own label in StageAnswerPanel.tsx:677).
- `grep -rn "<StageAnswerPanel" app`: page 2 has two (Small Claims, Civil and Family), the case page one.

## Check

`test:sc-results-every-kind` item 9 (C1) is extended: page 2's code draws `UpcomingDeadlines` from
`upcomingCaseDeadlines` over the saved case (`getSavedMaster`) at `stepOfCase`, never from the visit's `dateAnswers`.
Live: `dates-live` "the case's deadlines soonest first" also opens page 2 and reads the list's order.

## Not covered

- A date typed on page 2 in this visit shows in the list once the case is saved (the list reads the saved case, as the
  owner decided).
