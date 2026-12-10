# Places list: fix/story-date-if-right (an outright story date not yet confirmed: "If <date> is right, your deadline is <deadline>")

## The fact

The deadline counted for the person's step from a day the story writes outright (not worked out) that the person has not yet
confirmed on "Your case, together". Owner's decision 1 of 9 Dec 2026 (after #715): every page shows "If <date> is right, your
deadline is <deadline> (<n days / tomorrow / today>). Confirm it on Your case, together." with a link; the deadline becomes final
only after confirmation. A worked-out date ("the day before") still shows no deadline until confirmed. Story 26 (served November
20, 2026): "your deadline is December 10, 2026".

Until this PR every page left such a day out of every count (caseFile.ts confirmedOnly / withCaseFileDates), so story 26's pages
said no deadline at all, only the step card's "Once you confirm it under “Your case, together”, we count your deadline from it."

## Every place

Stored (unchanged): the slot's `storyPending` mark ({ quote, workedOut? }) and file.storyPendingAnswers (caseFile.ts:83-96),
set from builder.storyHeld (flow/storyAnswers.ts:79-98, `workedOut` from dateWorkedOut).

Worked out (one count, the same engine every page uses):
- src/lib/case-system/caseFile/caseFile.ts NEW withOutrightStoryDays(file): the file with each outright story day kept as if
  confirmed (its mark taken off), worked-out ones still pending; withCaseFileDates over it gives the "if right" dates.
- src/lib/case-system/caseFile/stepDeadlines.ts NEW ifRightDeadline(stepId, file, dateAnswers, today) and caseIfRightDeadline(master,
  courtPath, stepId, today): the step's deadlines counted (countedStepDeadlines, computedDeadlinesFor) from those dates, keeping only
  one the confirmed count lacks and whose counted-from day is an outright story day; with its days away.
- src/lib/case-system/copy/flowCopy.ts NEW IF_STORY_DATE_RIGHT (the sentence) and STORY_DATE_RIGHT_LINK ("Your case, together").

Shown (one component, app/_components/IfRightDeadline.tsx, the sentence with its link to page 2, pageTwoHref):
- app/builder/_components/StageAnswerPanel.tsx:2091-2096 the step card's dates box (page 2 and the case page's Overview): an
  outright day's waiting line gives the sentence in place of DATE_WAITS_FOR_CONFIRM; a worked-out day keeps DATE_WAITS_FOR_CONFIRM.
- app/_components/IntakeRecovery.tsx:832 SituationInline (page 1, Small Claims): under the top line.
- app/cases/[id]/layout.tsx:302 the case header: under it on every case page but the Overview (whose step card says it) and the
  case file page (whose Deadlines section says it).
- app/cases/[id]/case-file/page.tsx:226 Deadlines worked out from your dates: the sentence in place of "None yet. Give the dates...".
- app/dashboard/page.tsx:125 a case's card: the sentence when no counted reminder shows.

Not changed: forms (forms/formContext.ts reads confirmedOnly; a pending day fills no box), the counted "Where you are" lines
(timeRanOut.ts, stageLineWords), caseDeadlines (the confirmed count), the timeline API.

## How searched

grep `storyDayWaiting`, `DATE_WAITS_FOR_CONFIRM`, `confirmedOnly`, `withCaseFileDates`, `caseStageLine`, `fileStageLine`,
`stageLineWords`, `caseDeadlines`, `countedStepDeadlines`, `reminderLine`, `nextCountedDate`, `<SituationLine`, `deadline for your
step`, `Your case, together`, `pageTwoHref`; read stepDeadlines.ts, timeRanOut.ts, caseFile.ts 75-130 and 1595-1680,
factStatus.ts 140-165, StageAnswerPanel.tsx 1670-1700 and 2080-2105, IntakeRecovery.tsx 770-835, CaseTogether.tsx 1-130.

## Owner

The count: stepDeadlines.ts ifRightDeadline (the deadline engine's computedDeadlinesFor over withCaseFileDates). The words:
flowCopy.ts IF_STORY_DATE_RIGHT. The look and link: IfRightDeadline.tsx.

## The separate review of f35262c9 (four found, four fixed)

1. A statutory counted day on a weekend, gone by while its time may still run to the next open day (limitPassedState's
   runsTo), said "(-1 days)" (civil before-filing:notice-municipality, March 4 to March 14, on March 15). Now no sentence for it
   (stepDeadlines.ts ifRightDeadline). test:if-right-deadline check 7 (PROPERTY over every step's deadlines, 2110 sentences)
   failed without the fix and passes with it.
2. The step card linked a Civil or Family case to the Small Claims builder. Now one address: src/lib/case-system/flow/pageAddress.ts
   NEW togetherHref(at, court), used by StageAnswerPanel.tsx, app/cases/[id]/layout.tsx and app/cases/[id]/case-file/page.tsx.
3. The Overview could show no sentence (a day held as a page 1 answer with no slot, or no dates box: the header leaves it to
   the card). Now the card says it once below its dates box when no dates row did (StageAnswerPanel.tsx, after the dates box).
   test:if-right-deadline check 8 (PROPERTY over every step's deadlines, slot and answer-only days): one count.
4. The suite was not in CI: added to .github/workflows/courtsimplified-ci.yml after test:reading-stated.
