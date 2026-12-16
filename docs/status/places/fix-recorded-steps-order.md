# fix/recorded-steps-order: places list (follow-up to #829, C4 part 3)

## The fact

The order of what the person recorded: the case's events and their Communication log entries. #829 put log entries after
the events on the Case file ("Steps you recorded") and the Timeline ("What you have recorded"). The events come newest
saved first (app/api/cases/events/route.ts:348 orders by `created_at`), so T1's September 21 log entry was listed below
August 15 (live run 49920334445). Both lists now read in the order things happened, newest first, undated last.

## Every place

### Stored, 2 places
- `case_events` (read by app/api/cases/events/route.ts:344, ordered by created_at; unchanged).
- `workspace_communications` (read by app/api/workspace/organisation/route.ts:492; unchanged).

### Worked out, 1 place
- src/lib/case-workspace/communicationLog.ts: new `recordedSteps(events, dayOf, entries)`, the one order for a list of
  events and log entries: by the day each happened, newest first, undated last, ties in the order given.

### Shown, 2 places
- app/cases/[id]/case-file/page.tsx:261 "Steps you recorded": reads recordedSteps.
- app/cases/_components/CaseTimeline.tsx:484 "What you have recorded": reads recordedSteps.
- Not changed: the Chronology and Affidavit outline (app/cases/[id]/drafts/page.tsx:133) already order by date
  (recordDrafts.ts draftEntries); the Communication log tab orders its own entries (buildCommunicationLog).

### Checks
- scripts/verification/verifyCommunicationsRecorded.ts (test:communications-recorded): recordedSteps orders a log entry
  between events by day, undated last; both screens list through it.

## Owner

src/lib/case-workspace/communicationLog.ts `recordedSteps`.

## How searched

- `grep -rn "communications.map\|recorded-communication\|case-file-communication" app`: the Case file and the Timeline only.
- `grep -rn "/api/cases/events" app`: CaseTimeline, the drafts page (dated by draftEntries), the case-file page,
  EventCandidateSurface (offers, not a list).
- The words: `grep -rn "Steps you recorded\|What you have recorded" app src`.
