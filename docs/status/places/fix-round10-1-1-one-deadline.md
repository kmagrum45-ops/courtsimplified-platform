# fix/round10-1-1-one-deadline: one owner for the deadline on every page (round 1.1)

## The fact

The case's deadline for the step it is at: the counted deadlines (from the person's confirmed dates), and the "If <day> is
right, your deadline is <deadline>" deadline (from a day the story writes and the person has not confirmed yet; site
owner, 9 Dec 2026). Round of 10 Dec 2026, item 1.1: "Timeline 'Deadlines' says 'No deadlines can be worked out yet' while
the Overview and Case file show Aug 15 2028 (T1) … All three read one owner." The owner's decision of 10 Dec 2026:
"stepDeadlines.ts is the one owner, the organisation route's copy is deleted, and a check fails if any page (Overview,
case page, dashboard, Timeline Deadlines, Case file, Forms) shows a different deadline value for the same case."

Courts: Small Claims, Civil and Family (the same code runs for all three: the stage map's deadlines for the case's step).
Both sides.

## Every place

Stored (unchanged): the person's dates, `master_result.position.dateAnswers` (casePosition.ts) and the case file's date
slots (`intakeCheckpoint`, caseFile.ts); the step, `position` / the confirmed stage. No deadline is stored; each is counted.

Worked out:
- `src/lib/case-system/caseFile/stepDeadlines.ts` — the owner: `countedStepDeadlines`, `caseDeadlines`, `caseDateAnswers`,
  `ifRightDeadline`, `caseIfRightDeadline`, `fileIfRightDeadline`. Changed here: it also applies the one notice filter
  (`keptForNotices`, the next-step card's) so every page lists the same deadlines, and gives the Timeline its deadlines
  (`caseTimelineDeadlines`).
- `app/api/workspace/organisation/route.ts:331-455` (view=timeline) — a SECOND count: its own step (`caseStepFor`), its own
  dates (`recordedDateAnswers` + `position.dateAnswers` + `storyHintsForDates`, an unconfirmed story date counted outright,
  against check 21), its own `computedDeadlinesFor`, and no "If … is right" deadline. So for T1 it showed "No deadlines
  can be worked out yet" while the header above it said August 15, 2028. Deleted: it reads `caseTimelineDeadlines` and
  `stepOfCase` (the step every other page uses).
- `app/api/case/stage-answer/route.ts:150-153` `nextStepSummary` — the next-step card's count, over the dates the card posts.
  On the case page those are `withCaseFileDates(position.dateAnswers, caseFile)` (`app/cases/[id]/page.tsx:297`), the
  owner's `caseDateAnswers`; plus story dates the card adds (`withStoryDates`, from `storyHintsForDates`), which is the next
  PR (the second story-date reader, owner's decision of 10 Dec 2026). Not changed here; listed.
- `app/builder/_components/StageAnswerPanel.tsx:1694` — the card's "If … is right" line: the owner's `ifRightDeadline`.
  Changed here: it passes the card's own words and city, so it goes through the same notice filter as every page.
  The card's counted deadlines (`next-step-deadline`, line 651) carry `data-deadline` for the live check.
- Narrower single-deadline counts, not "the case's deadline" (not changed): `StageAnswerPanel.tsx:429` (arrival note),
  `stage-map/timeRanOut.ts:58,69`, `results/scResults.ts:130`, `results/ownClaimStep.ts:75`,
  `content-library/municipalNoticeFirst.ts:109`, `content-library/stageAnswerView.ts:250,403` (the legal answer's text).

Shown:
- Case header on every case tab but the Overview and the Case file (`app/cases/[id]/layout.tsx:317`): `caseIfRightDeadline`.
  Changed here: not on the Timeline either, whose workspace now says it (once per screen, the rule the header already
  follows for the Case file).
- Case page facts, "What we have so far" (`app/cases/_components/CaseFactsPanel.tsx:28`): `caseDeadlines`, drawn by
  `app/cases/_components/CaseFilePanel.tsx:211` (changed: `data-deadline` and `data-deadline-id` on each).
- Case file page (`app/cases/[id]/case-file/page.tsx:115,117,225`): `caseDeadlines`, `caseIfRightDeadline` (changed:
  `data-deadline`/`data-deadline-id` on each, `case-file-no-deadlines` on "None yet").
- Forms page (`app/cases/[id]/forms/page.tsx:48`): `caseDeadlines` (for the step after time ran out).
- Dashboard (`app/dashboard/page.tsx:139`): `caseIfRightDeadline`.
- Page 1 line (`app/_components/IntakeRecovery.tsx:854`): `fileIfRightDeadline`.
- Timeline "Deadlines" (`app/cases/_components/CaseWorkspace.tsx:371,1007-1038`): the organisation route's items. Changed
  here: the workspace shows the "If … is right" line above its chronology and Deadlines (the same `IfRightDeadlineLine`
  the header uses; its link needs the court, passed by `app/cases/[id]/timeline/page.tsx`), the Deadlines view says "No
  deadlines can be worked out yet" only when there is neither, and each item carries `data-deadline`/`data-deadline-id`.

Checked by: a new offline check that every listed page's deadline function gives the same values for the same case,
and that the organisation route counts no deadline of its own; and the live run, whose reader
(`tests/browser/acceptance/agreement.ts:126`) took the FIRST date of a deadline line ("If August 15, 2026 is right, your
deadline is August 15, 2028": T1's Forms page was marked WRONG for showing the right deadline). Changed here: it takes the
date after the deadline words (`scripts/verification/verifyAgreementTable.ts` gains T1's line). And a new live rule (D),
`tests/browser/acceptance/rules.ts` `deadlineProblems` (unit cases in `scripts/verification/verifyAcceptanceRules.ts`):
`small-claims-journeys.spec.ts` reads the deadline marks on page 2, the case page, the Forms page, the Case file, the
Timeline's Deadlines and the dashboard card, and fails when one page says there is none while another shows one, when two
"If … is right" days differ, or when one deadline shows on two days. The offline check is
`scripts/verification/verifyOneDeadlineSource.ts` (test:one-deadline-source).

## Owner

`src/lib/case-system/caseFile/stepDeadlines.ts`.

## How searched

`grep -rn "computedDeadlinesFor|countedStepDeadlines|caseDeadlines|caseIfRightDeadline|fileIfRightDeadline|ifRightDeadline("
app src` (every counter above); `grep -rn "keptForNotices" app src` (the card and the route filter notices,
`caseDeadlines` did not); `grep -rn "No deadlines can be worked out yet" app src` (CaseWorkspace.tsx:1035 only);
`grep -rn "IfRightDeadlineLine" app` (header, card, case file, dashboard); `grep -rn "storyHintsForDates" app src` (the
route, page 2, the case page, guidedFields.ts, municipalNoticeFirst.ts: the next PR).

## Checks that read the old route, rewritten to the property

- `scripts/verification/verifyCasePosition.ts`: "workspace deadlines come from the stored step and dates" now asserts by
  behaviour that the person's step-page date wins over a date the case holds under it, through `caseTimelineDeadlines`;
  the two step checks assert the route reads `stepOfCase` (and no `caseStepFor` of its own).
- `scripts/verification/verifyCaseRecord.ts`: the confirmed-stage fallback, through `stepOfCase`.
- `scripts/verification/verifyChrome545Round.ts` (B6): the story-date mark is now in `stepDeadlines.ts`.
- `scripts/verification/verifyNextStepPractical.ts`: the one notice filter is now in `stepDeadlines.ts`.
- `scripts/verification/caseFileGuardAllowed.json`: three entries for the route's deleted copies removed (its own step,
  `position.dateAnswers` and `storyHintsForDates`); the list only shrinks.
- `SITE_MAP.md`: the Timeline tab's deadlines and where the "If … is right" line shows.

Found, not changed: `test:case-events` fails "the analysis save site writes intakeFacts" on main too (it reads the
builder page, untouched here).

## After the separate review (second commit)

- `app/cases/[id]/case-file/page.tsx`: a second count deleted. Civil and family showed, when `caseDeadlines` counted
  nothing, the full answer's deadline text from the step-answer route over its own dates (`recordedDateAnswers`, every
  notice on the step). And the "If … is right" line now shows beside counted deadlines (it showed only when none was
  counted; every other tab shows it either way, and `ifRightDeadline` already leaves out a counted one).
- `app/api/workspace/organisation/route.ts`: the step from the court column (`courtPathAsPathway`), as the layout and
  dashboard read it, not the record's fallback to the intake's court.
- `app/builder/_components/StageAnswerPanel.tsx:651`: `data-deadline-id` on the card's counted deadlines, so rule (D)
  compares the card's dates with the other pages' by deadline. The card still counts through the step-answer route
  (`nextStepSummary`, over the dates it holds, which may include a date typed and not yet saved); rule (D) and
  `test:one-deadline-source` now see it.
- `app/cases/_components/CaseWorkspace.tsx`: "No deadlines can be worked out yet" not while loading.
- `tests/browser/acceptance/agreement.ts`: a line with its date only before the deadline words still gives it.
- `small-claims-journeys.spec.ts`: the Timeline wait also ends on the "If … is right" line.
- `scripts/verification/caseFileGuardAllowed.json`: two more stale entries removed (the route's record read, the case
  file's own dates).

Left, with reasons: the import cycle stepDeadlines → caseRecord → … → stepDeadlines (every use inside a function, the
suites run it; low risk); the card's own count through the step-answer route (the next PRs: it counts the dates the card
holds, including the story dates `withStoryDates` adds, which is the second story-date reader the owner listed next).
