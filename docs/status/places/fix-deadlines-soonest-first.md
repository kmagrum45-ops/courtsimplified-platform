# Places: the case's upcoming deadlines, soonest first (round of 15 Dec 2026, C1)

## The fact

The order in which the case's counted deadlines are listed, and whether "Your next step" names every upcoming one.

What the owner saw (Chrome test, 15 Dec 2026, T2): "Your next step" showed the step's January 26 deadline first; the Form
10A deadline of December 22, 2026 (one week away) sat below it, inside the own claim card's legal quote. The Case file
listed January 26 above December 22. Owner's order (C1): "Your next step" shows every upcoming deadline in the case,
soonest first; the same order on the Case file and the Timeline.

Cause: src/lib/case-system/caseFile/stepDeadlines.ts `caseDeadlinesShown` returned the step's deadlines, then the own
claim's appended (`[...step, own.counted]`), never sorted. The Overview's "Your next step" draws the step's card
(StageAnswerPanel) and, under it, the own claim's card (OwnClaimCard), each with its own deadline, so a later deadline of
the step came first.

## Where it is stored

Nowhere new. Each deadline is counted from the case's dates (`caseDateAnswers`) by the deadline engine; nothing stores the
list.

## Where it is worked out

- src/lib/case-system/caseFile/stepDeadlines.ts `caseDeadlinesShown` (the step's and the own claim's counted deadlines).
  FIXED: sorted by date, soonest first (`soonestFirst`).
- src/lib/case-system/caseFile/stepDeadlines.ts `caseTimelineDeadlines` (the Timeline's). FIXED: `computed` sorted the
  same way (the Timeline also sorts its items by date, src/lib/case-workspace/timeline.ts:342).
- NEW src/lib/case-system/caseFile/stepDeadlines.ts `upcomingCaseDeadlines`: `caseDeadlinesShown` without the passed ones.

## Every place

Shown (5):
1. app/cases/[id]/page.tsx:279, the Overview's "Your next step". FIXED: draws app/_components/UpcomingDeadlines.tsx first,
   from `upcomingCaseDeadlines`, when the case has more than one upcoming deadline (with one, the step's card below says
   it). Each line: the date, then what is due. Its heading, "Your deadlines, soonest first", is
   src/lib/case-system/copy/flowCopy.ts `UPCOMING_DEADLINES_HEADING`.
2. app/cases/[id]/case-file/page.tsx:183, the Case file's "Deadlines worked out from your dates" (`caseDeadlinesShown`).
   FIXED by the sort.
3. app/cases/_components/CaseFilePanel.tsx:207, "What we have so far" on the Overview and the Forms tab (CaseFactsPanel.tsx:27,
   `caseDeadlinesShown`). FIXED by the sort.
4. app/cases/_components/CaseWorkspace.tsx:426, the Timeline's Deadlines (from app/api/workspace/organisation/route.ts:429,
   `caseTimelineDeadlines`, through `buildTimeline`, which sorts by date). Already soonest first; the owner now sorted too.
5. app/_components/OwnClaimCard.tsx:31 and the step's card (app/builder/_components/StageAnswerPanel.tsx:651): each card's
   own deadline with its rule, unchanged.

Not covered (said, not fixed): page 2's "Your next step" (app/builder/page.tsx:2007 then ResultsBlocks.tsx:126) has the same
two cards. Its dates are the ones typed on the step this visit (`positionThisVisit`), not yet the saved case that
`caseDeadlinesShown` reads, so it needs its own reader; reported to the owner.

## Owner

src/lib/case-system/caseFile/stepDeadlines.ts (`caseDeadlinesShown`, `upcomingCaseDeadlines`, `caseTimelineDeadlines`),
drawn on "Your next step" by app/_components/UpcomingDeadlines.tsx only.

## Checks

- `test:sc-results-every-kind` (scripts/verification/verifyScResultsEveryKind.ts, item 9), on T2's case (defence filed
  December 2, own claim yes, conference February 9, 2027): the case's deadlines are December 22, 2026, then January 26, 2027;
  the Timeline's are in the same order; `upcomingCaseDeadlines` lists both, and only January 26 once December 22 has
  passed; the Overview draws `UpcomingDeadlines` right after the "Your next step" heading, before the step's card.
  Sabotage: the sort removed fails the first two; restored.
- Live (tests/browser/acceptance/dates-live.spec.ts, "the case's deadlines soonest first"): the same shape, its days
  counted from the day of the run; the Overview's list and the Case file's each hold both deadlines, soonest first.

## How searched

- grep `caseDeadlinesShown`, `caseDeadlines(`, `countedStepDeadlines(`, `caseTimelineDeadlines`, `ownClaimStep(` in app/ and
  src/ (their callers above).
- grep the screen words "Deadlines worked out from your dates", "Deadline", "Your next step" in app/.
