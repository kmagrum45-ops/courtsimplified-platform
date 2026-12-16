# fix/communications-recorded: places list (C4 part 3; site owner's design, 15 Dec 2026)

## The fact

What the person recorded in their Communication log (who said what to whom, when). The owner (15 Dec 2026): the
Timeline's "What you have recorded", the Chronology, the Affidavit outline and the Case file read the case's events list
"+ 'Add something that happened' entries + Communication log entries". Today only the Communication log tab shows them.

## Every place

### Stored, 1 place
- The `workspace_communications` table (supabase/migrations/20260927090000_case_workspace_documents.sql), written by
  app/api/workspace/communications/route.ts:89 (unchanged).

### Worked out, 2 places
- src/lib/case-workspace/communicationLog.ts:94 toEntry (headline, displayDate, noDocumentNote) and :132
  buildCommunicationLog (date and time order). New here: `communicationTimeline`, the one function that gives each entry as
  a timeline entry (its day, its time in the court's words, the headline, the person's words). `timelineWorthy` (:77, :115)
  is read nowhere and is deleted: every entry is listed, as the owner's decision says.
- app/api/workspace/organisation/route.ts:492 view=communications: the log, read by every screen below (unchanged).

### Shown, 5 places
- app/cases/_components/CaseWorkspace.tsx:418 the Communication log tab (unchanged).
- app/cases/_components/CaseTimeline.tsx:358 "What you have recorded" (its rows at :489, its empty line at :481): adds the
  log's entries, each marked "Communication log" (the tab's own name).
- app/cases/[id]/drafts/page.tsx:129 the Chronology's and Affidavit outline's timeline (recordDrafts.ts draftEntries and
  affidavitOutlineOfRecord read `given.timeline`): adds communicationTimeline.
- app/cases/[id]/case-file/page.tsx:256 "Steps you recorded": adds the log's entries.
- app/api/workspace/export/route.ts:59: the export of the person's data (unchanged; it already includes the table).

### Checks
- scripts/verification/verifyCommunicationsRecorded.ts (new): communicationTimeline over a sent and a received entry, with
  and without a time; each screen reads the log through it (or its entries) and none builds its own copy.

## Owner

src/lib/case-workspace/communicationLog.ts: `toEntry` for the words, `communicationTimeline` for the timeline entry.

## How searched

- `grep -rn "communications\|CommunicationEntry\|buildCommunicationLog\|timelineWorthy\|toEntry(" app src`: the save route, the
  organisation route, the export route and CaseWorkspace only; `timelineWorthy` nowhere outside its module.
- `grep -rn "/api/cases/events" app`: CaseTimeline, the drafts page, the case-file page, EventCandidateSurface (offers, not a list).
- The words the person sees: `grep -rn "What you have recorded\|Steps you recorded\|Communication log" app src`.

## Not covered

- Nothing by court: the Timeline tab (app/cases/[id]/timeline/page.tsx:97) shows in every court, and only recording a step
  is Small Claims only (:77); the log, the drafts page and the Case file serve every court, so log entries show in all three.
- The Drafts tab's Chronology button still says "from your timeline and dated documents" (drafts/page.tsx:360): new words
  for it are a draft for the owner.
