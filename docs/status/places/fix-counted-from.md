# Places list: fix/counted-from

## The fact

Which story event the two-year deadline is counted from. Owner, 16 Dec 2026, wording APPROVED:

- while unconfirmed: "Counted from August 15, 2026: Bought used Honda Civic (from your story, not yet confirmed)";
- after "Yes, this is right": "Counted from August 15, 2026: Bought used Honda Civic".

The event's label comes from the story's events list as the person left it on page 2. That is the same list "Yes, this is right" saves as the confirmed events. When the code cross-check (limitationStart.ts earlierClaimEvent) moved the date earlier, the line names that earlier event.

The courts are Small Claims (where the events list exists) and the person suing. A deadline counted under the s. 5 (2) presumption is the one counted from "when it happened" (computedDeadline.ts:297, `presumption`). A deadline without `presumption` gets no line.

## Every place

### Stored (4)

- `src/lib/case-system/caseFile/caseFile.ts:160`: `readEvents`, the story's events kept from the reading. Set once at `src/lib/case-system/flow/storyStated.ts:223`, with `claimBasis` marking the act the claim is based on.
- `src/lib/case-system/caseFile/fieldFacts.ts:124-125`: `builder.storyEventsSetAside` and `builder.storyEventsChanged`, the person's removals and changes, saved in `master.intakeCheckpoint.sections.builder`. Today only `app/builder/_flow/StoryEvents.tsx:70` reads them.
- The case's events list (`case_events` rows, `/api/cases/events`): the events saved by "Yes, this is right", from the same list as left.
- The `whenHappened` slot of the case file: its day and status (story, not confirmed, or the person's confirmed fact).

### Worked out (6)

- `src/lib/case-system/caseFile/storyEvents.ts:148` `eventsAsLeft`: the list as the person left it.
- `src/lib/case-system/caseFile/limitationStart.ts` `earlierClaimEvent`: the cross-check that moves the held day earlier.
- `src/lib/case-system/caseFile/stepDeadlines.ts:199` `ifRightDeadline`: the "If <day> is right" deadline, with `presumption`, while the day is not confirmed.
- `src/lib/case-system/caseFile/stepDeadlines.ts:37` `countedStepDeadlines`, called through `caseDeadlines` (:62), `caseDeadlinesShown` and `upcomingCaseDeadlines`: the counted deadlines once confirmed, with `presumption`.
- `src/lib/case-system/caseFile/stepDeadlines.ts:137` `caseTimelineDeadlines`: the Timeline's computed deadlines, through the organisation route, `app/api/workspace/organisation/route.ts:432`.
- The next-step card's deadlines, from the stage-answer route: `app/builder/_components/StageAnswerPanel.tsx:136` (`presumption`).

### Shown: before "Yes, this is right" (1 component, 6 pages)

`app/_components/IfRightDeadline.tsx:21` `IfRightDeadlineLine`, which is used by:

1. page 1, `app/_components/IntakeRecovery.tsx:854`;
2. the next-step card's dates box, `app/builder/_components/StageAnswerPanel.tsx:1739`;
3. the case header, `app/cases/[id]/layout.tsx:321`;
4. the Case file, `app/cases/[id]/case-file/page.tsx:105`;
5. the dashboard, `app/dashboard/page.tsx:140`;
6. the Timeline's deadlines, `app/cases/_components/CaseWorkspace.tsx:1183`.

### Shown: after "Yes, this is right", as a counted deadline (6 places, the line on 4)

Once a page: the case page shows the counted deadline in the Overview's Deadline row (3) and "Your next step"'s list (4) as well as in the next-step card (1). Live runs 49972401373 and 49972404928 found the line twice on the case page, which breaks rule (f). So the line is the card's there, and (3) and (4) do not draw it. The Forms tab's Deadline row (also CaseFilePanel) says "See your next step" instead.

1. The next-step card's deadline item, `app/builder/_components/StageAnswerPanel.tsx:652` (with the presumption sentence at :656).
2. The Case file's "Deadlines worked out from your dates", `app/cases/[id]/case-file/page.tsx:193`.
3. The Overview's "What we have so far" deadlines, `app/cases/_components/CaseFilePanel.tsx:211`.
4. "Your next step"'s upcoming deadlines, `app/_components/UpcomingDeadlines.tsx:29`.
5. The Timeline's deadline items, `app/cases/_components/CaseWorkspace.tsx:1193` (TimelineItem from `src/lib/case-workspace/timeline.ts:298`).
6. The dashboard's reminder line, `app/dashboard/page.tsx:134` (`reminderLine`, `src/lib/case-workspace/upcomingDeadline.ts:80`).

Prompts and AI fact lists: none. The line is never given to the AI.

Total: 4 stored, 6 worked out, 12 shown (6 pages through one component, plus 6 counted-deadline renderers).

## Owner

- **One function:** `src/lib/case-system/caseFile/countedFrom.ts` `countedFromOf(file, day)`. It returns `{ day, label, confirmed }` or null.
  - The event is taken from `eventsAsLeft(file.readEvents, the person's changes, their removals)` on that day: the event marked `claimBasis` if there is one, else the only event on that day, else none. A day held from the cross-check is that event's day, so the line names it.
  - `confirmed` is the `whenHappened` slot being the person's confirmed fact.
  - For a saved case, the events come from the case file as shown (`caseCountedFromOf` over `shownCaseFileOfMaster`), and only for the label. `stepDeadlines.ts` still counts from `caseFileOfMaster` and never names the shown file (test:one-case-record check 4).
  - The person's changes and removals reach the case file once, in `caseFileOf` (from `sections.builder`). That replaces StoryEvents.tsx reading them on its own.
- **One sentence:** `src/lib/case-system/copy/flowCopy.ts` `COUNTED_FROM`.
- **One component:** `app/_components/CountedFrom.tsx`.
- The deadline types carry the result: `IfRightDeadline.countedFrom` from `ifRightDeadline`, `CountedDeadline.countedFrom` from `caseDeadlines`, and the Timeline's computed item from `caseTimelineDeadlines`. The next-step card asks `countedFromOf` with the file it already holds. Every renderer above shows the one component, and none builds the words.

## How searched

- grep `IfRightDeadlineLine|caseIfRightDeadline|ifRightDeadline(`: 6 pages.
- grep `caseDeadlinesShown|upcomingCaseDeadlines|caseTimelineDeadlines|caseDeadlines(|countedStepDeadlines(`.
- grep for the words `is right, your deadline is`, `counted from` and `Counted from` across app and src.
- grep `\.what\}|deadline\.what|entry\.what` across app: the renderers of counted deadlines.
- grep `presumption`: computedDeadline.ts:297, StageAnswerPanel.tsx:136/656, stepDeadlines.ts.
- grep `readEvents|storyEventsChanged|storyEventsSetAside|eventsAsLeft(`.
- grep `nextCountedDate|reminderLine`: the dashboard.
