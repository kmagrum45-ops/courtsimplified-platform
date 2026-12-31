# fix/deadline-one-owner

## The fact

A counted deadline and its "Counted from" line (the day it is counted from, what happened that day, its last day, and a
later start where the story gives one). Site owner, 31 Dec 2026: "one owner builds the deadline and its 'counted from'
line, and every page shows that one (R9, R80, R97, R60)"; "delete every second copy ... shrink the allowed lists to zero
for that fact and lock it". Lane B's full run reg5 on 7ed4b8cc0: R9 (T5: the Overview and the next-step card showed
September 16, 2028 without the later-start line naming September 30, 2026), R80 (M-1: "Count my deadline" showed "Saved
to your case." only), R97 (S3: the Timeline and the Case file showed the deadline without "Count my deadline"), R60 (L-1:
the limitation sentence also in "Work out your dates"). Every court and side: the stage map's deadlines are Small Claims,
Civil and Family; the limitation is Small Claims and Civil.

## Every place

The one owner: `src/lib/case-system/caseFile/stepDeadlines.ts` (the count, over the engine
`content-library/computedDeadline.ts`), with `caseFile/countedFrom.ts` (the event) and `app/_components/CountedFrom.tsx`
(the line's one look; words `copy/flowCopy.ts` COUNTED_FROM, LATER_START).

Counted outside the owner (guard 4A, 7 today):
- `app/api/case/stage-answer/route.ts:172` nextStepSummary: the next-step card's deadlines, `computedDeadlinesFor(stage.deadlines, ...)`
- `app/builder/_components/StageAnswerPanel.tsx:397` the arrival count (a copy reached your home)
- `src/lib/case-system/results/ownClaimStep.ts:77` the own claim's deadline
- `src/lib/case-system/results/scResults.ts:259` page 2's Deadlines box
- `src/lib/case-system/stage-map/timeRanOut.ts:61,62,72,78` time ran out
- `src/lib/content-library/municipalNoticeFirst.ts:111` the notice-first warning
- `src/lib/content-library/stageAnswerView.ts:275,328,429,438` the full answer's "Your deadline"

Drawn outside the one look (guard 4B, 7 today):
- `app/builder/_components/StageAnswerPanel.tsx:627` next-step card list, `:658` time-ran-out line
- `app/builder/_flow/ResultsBlocks.tsx:179` page 2 results deadlines
- `app/cases/[id]/case-file/page.tsx:206` Case file "Deadlines worked out from your dates"
- `app/cases/_components/CaseFilePanel.tsx:92` Overview "What we have so far" (no Counted from line: R9)
- `app/cases/_components/CaseWorkspace.tsx:1351` Timeline Deadlines
- `app/_components/OwnClaimCard.tsx:40` the own claim card
- `app/_components/UpcomingDeadlines.tsx:28` "Your next step"'s list (no Counted from line: R9)

Worded outside flowCopy.ts (guard 4C, 2 today):
- `app/builder/_components/StageAnswerPanel.tsx:779-780` "Counted from the day you gave: "
- `src/lib/case-workspace/upcomingDeadline.ts:85` "the date counted from what you gave"

Given to a page without its line (guard 4D, 1 today): `stepDeadlines.ts:131` caseDeadlines attaches countedFrom only
when a story event falls on the day; stepCountWorking (`:107`) falls back to the map's own words. Two builders.

Passed on to a page: `app/api/workspace/organisation/route.ts:475,501` (the Timeline route: one line per counted deadline
from caseTimelineDeadlines). Words: `src/lib/case-system/copy/flowCopy.ts` COUNTED_FROM, LATER_START, and now the arrival
note's and the reminder's words (ARRIVAL_COUNTED_LEAD, REMINDER_PASSED, REMINDER_COMING).

Also showing a counted day, not marked (found by `grep -rnE "reminderLine|timeRanOutLine|countedDeadlineProse|counted\.statement" app`):
- `app/dashboard/page.tsx:129-137` the dashboard reminder (nextCountedDate + its CountedFromLine, drawn by hand)
- `app/builder/_components/MunicipalNoticeFirst.tsx:123-126` the notice-first box's counted day
- `app/builder/_components/StageAnswerPanel.tsx:1024-1032` the full answer's "Your deadline" (`src/lib/content-library/stageAnswerView.ts:331`
  countedDeadlineProse), a second showing of the card's deadlines, with their working, in the box under the card
- `src/lib/case-system/stage-map/timeRanOut.ts:72,78` the stage line's own count ("Where you are", "Where the case is")
- checked, not a deadline: `app/builder/page.tsx:2404` responding-draft-deadline-note (no date); `nextStepPractical.ts`
  deadlineLineFor (the card's words for a date the owner counted, no count of its own)

Shown via the owner already, with the line: `app/_components/IfRightDeadline.tsx` (header `app/cases/[id]/layout.tsx`,
dashboard `app/dashboard/page.tsx`, page 1 `app/_components/IntakeRecovery.tsx`, Case file, Timeline). AI facts:
`caseDeadlineFacts` (`app/api/assistant/law/route.ts`, `app/api/case/strategy/route.ts`).

## How searched

- `grep -rnE "\b(computedDeadlinesFor|countFromDate|computedDeadlineProse|countedStepDeadlines)\(" app src`
- every importer of stepDeadlines.ts exports (caseDeadlines, caseDeadlinesShown, upcomingCaseDeadlines,
  caseTimelineDeadlines, caseIfRightDeadline, fileIfRightDeadline, ifRightDeadline, stepCountWorking, caseStageLine,
  caseDeadlineFacts) and of upcomingDeadline.ts nextCountedDate
- the words on screen: `grep -rnE "Counted from|counted from|Count my deadline" app src`
- every element drawn as a deadline: `grep -rnE "data-deadline=|data-testid=\"[a-z-]+-deadline\"" app`
- now a guard: `npm run test:one-deadline-source` section 4, list `scripts/verification/deadlineOneOwnerAllowed.json`

## Owner

`stepDeadlines.ts` builds each deadline with its Counted from line (one builder for every list); `CountedFrom.tsx` draws
it; `flowCopy.ts` words it.

## What this PR does, and what it found but did not fix

Done: one count (`stepDeadlines.ts` countedDeadlinesOf, used by the card's route, the arrival note, the own claim, page 2's
box, the notice-first warning and the full answer); one builder of the line (withLines: every counted deadline gets one);
one look (`CountedFrom.tsx` CountedDeadline, on the card, the Case file, the Timeline, page 2, the own claim card, and with
`lineOnCard` on "What we have so far" and "Your next step"'s list); the words in `flowCopy.ts`. Guard section 4: 17 on
main, 0 here, list empty.

Changed on screen: the card's deadline items carry their Counted from line (R9); the working list under "Count my deadline"
is gone, so the line shows once (R60; it was decision 4 of 29 Dec's place); "Work out your dates" drops "with the working
shown below"; the card counts a running step's deadline whose time ran out into this step, the date it already asked for
(R80, not proven on M-1's case until the live rerun); the Timeline gives every counted deadline its line, not only the one
counted from the day it happened.

Then, on the site owner's word of 31 Dec 2026 ("Deadlines are done only when there's no second way to count or show a
deadline anywhere"):
- the own claim's deadline is counted once, by `results/ownClaimStep.ts`; `stepDeadlines.ts` ownClaimDeadline takes its
  count and line and hands it the case's days (caseDateAnswers), so a defence day typed on the step page still counts on
  the Overview, case file page and Timeline (test:sc-results-every-kind). Guard 4E.
- the arrival note's days are each drawn by CountedDeadline (`next-step-arrival-deadline`), with the owner's "passed".
- the dashboard reminder is drawn by CountedDeadline (its line inside it), and guard 4B now also flags a hand-drawn
  `<CountedFromLine`.
- the notice-first box's day is drawn by CountedDeadline (`municipal-notice-deadline`, its "if the injury day is right"
  line above being its counted-from line).
- the stage line's count moved into the owner: `timeRanOut.ts` keeps the map's limit (timeRanOutLimit) and the words;
  `stepDeadlines.ts` timeRanOutFacts and stageLineWords count it with countedDeadlinesOf. `timeRanOut.ts` is no longer an
  engine owner in guard 4A.
- the full answer's "Your deadline" leaves out its counted days where the card above shows every one of those deadlines
  with its line (`cardLimits().kept`); where the card does not (no card, or a deadline the card left out), they stay. No new
  words. Small Claims' new flow shows no full answer.

Found, not fixed: the own claim card on page 2 (`OwnClaimCard.tsx`) holds the case file alone, so a defence day kept only
on the step page is not counted there until the dates are case-file facts (the dates PR); the Overview counts it.
