# Places list: fix/later-start-timeline

## The fact

A counted deadline's "Counted from" line, with the story's later start under it (R9, owner 25 Dec 2026: "show the approved
later-start line with it wherever the deadline appears"). reg6 (31 Dec 2026, 22:19 UTC, after #1081 "one Counted from line"
was live) found it missing on the Timeline (012-T5-timeline: the September 16, 2028 deadline with no "Counted from" line and
no "first saw the problem" line). Cause: the Timeline tab's list (CaseWorkspace.tsx TimelineView) draws the counted deadline
itself (date, title, source, notes) and never the one deadline line; the Deadlines tab (DeadlinesView) does. The route gives
both the same `countedFrom` (organisation route -> caseTimelineDeadlines `lines` -> timeline.ts item.countedFrom). Now the
Timeline list draws a counted item through the one deadline line (CountedFrom.tsx CountedDeadline), as the Deadlines tab
does. No new wording.

## Every place

Drawn (every place a counted deadline shows, searched below):
- app/cases/_components/CaseWorkspace.tsx TimelineView: CHANGED (counted items through CountedDeadline).
- app/cases/_components/CaseWorkspace.tsx DeadlinesView: already CountedDeadline (unchanged).
- app/cases/_components/CaseFilePanel.tsx:95 (the case page "What we have so far" Deadline row): CountedDeadline with
  `lineOnCard`, unchanged ON PURPOSE: the owner's decision of 27 Dec 2026, night, item 2 ("the limitation sentence once on
  the case page: the next-step card keeps it"). reg6 009/010/011/023 show the later-start line once on that page, on the
  next-step card. Lane B's R9 FAIL on that row conflicts with the later decision; reported, not changed.
- app/cases/[id]/case-file/page.tsx:208 (Case file tab): CountedDeadline (unchanged; reg6 020 shows the line).
- app/builder/_components/StageAnswerPanel.tsx:633 (next-step card, page 2 and the case page): CountedDeadline (unchanged).
- app/dashboard/page.tsx:130 (the dashboard reminder): CountedDeadline (unchanged).

Worked out (1 owner, unchanged): src/lib/case-system/caseFile/stepDeadlines.ts withLines / lineOf.
Carried (unchanged): app/api/workspace/organisation/route.ts (deadlineRules countedFrom) -> src/lib/case-workspace/timeline.ts
(item.countedFrom).
Shown by: app/_components/CountedFrom.tsx (CountedDeadline, CountedFromLine).
Stored: nothing (worked out each request).

## How searched

- `grep -rn "kind === \"computed\"" app src`: CaseWorkspace.tsx (TimelineView via the whole list, DeadlinesView),
  case-file/page.tsx, timeline.ts (count), upcomingDeadline.ts (dashboard).
- `grep -rn "CountedDeadline\|CountedFromLine" app`: CaseFilePanel, case-file page, CaseWorkspace (DeadlinesView),
  StageAnswerPanel, IfRightDeadline, dashboard.
- reg6 screen texts 009, 010, 011, 012, 020, 023 (T5): "first saw the problem" on every one except 012.
- New check (test:one-deadline-source 4G): every component that lists TimelineItems draws them through CountedDeadline.

## Owner

The one deadline line: app/_components/CountedFrom.tsx. The one builder: stepDeadlines.ts.
