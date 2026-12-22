# Places: every list of the case's events oldest first (owner's fix list of 22 Dec 2026, item 12)

## The fact

Site owner, 22 Dec 2026, item 12: "Every list oldest first, everywhere (timeline, log, case file, chronology, exhibits)."
Seen on T5's run 50957001914 (task A item 25): the Timeline's "What you have recorded" newest first, while page 2's "What
happened, in order" is oldest first.

A rule for every court and both sides: the Timeline and the Case file are the same screens for all three courts.

## Every place

The one order of the case's events with the Communication log's entries: `src/lib/case-workspace/communicationLog.ts:204
recordedSteps`. **Was newest day first; now oldest day first, undated last, two on one day in the order they were saved.**
Read by (2): `app/cases/_components/CaseTimeline.tsx:498` (the Timeline's "What you have recorded") and
`app/cases/[id]/case-file/page.tsx:236, :253` (the Case file's "Steps you recorded" and its Communication log section).

Already oldest first (looked at, not changed):
- the Communication log: `communicationLog.ts:239 buildCommunicationLog` (by day, then time, untimed last);
- the Timeline's key dates and documents: `src/lib/case-workspace/timeline.ts:350`;
- page 2's "What happened, in order": `src/lib/case-system/caseFile/storyEvents.ts:112, :177`;
- the Drafts chronology: `app/cases/[id]/drafts/page.tsx:124` (reads the route's rows oldest first) and
  `src/lib/case-system/drafts/caseDrafts.ts:244`;
- the exhibits: `src/lib/case-workspace/exhibitNumbering.ts:118` (dated oldest first, then undated by upload) and the book
  in exhibit order (`exhibitBook.ts:252`); the evidence list (`evidence/evidenceRecord.ts:171`, by exhibit, then date).

Newest first on purpose, not a list of what happened (kept, each named in the guard with its reason):
- `app/api/cases/events/route.ts:348` the events route's rows, newest saved first: data, not a list on screen; the
  suggested dates take the latest record of each kind from it (`casePosition.ts:403 suggestedDatesFromEvents`), and
  recordedSteps orders it for every screen.
- `app/api/cases/chat/route.ts:101` the latest chat messages fetched (shown in order: chat/route.ts:44 sorts them oldest first).
- `app/api/cases/route.ts:250`, `app/dashboard/page.tsx:186` the person's cases, most recently worked on first (a list of
  cases, not of a case's events).
- `src/lib/case-system/drafts/caseDrafts.ts:159` the person's saved drafts, most recently changed first (a list of
  documents being written, not of events).
- `src/lib/supabase/serverAuth.ts:178` the latest row of a lookup.

Given to the AI: none.

## Owner

`recordedSteps`. Guard: `npm run test:communications-recorded` (its check 5, now oldest first) and `npm run test:oldest-first`
(new): recordedSteps lists oldest first with same-day ties in saved order; no other newest-first ordering of dated rows
in app/ or src/ but the ones named above, each with its reason.

## How searched

`grep -rnE "ascending: false|b\.[a-zA-Z_.]*(date|Date|day|At|_at|occurred|On)[a-zA-Z_]*\)?\.localeCompare\(a\.|(day|date|At|_at|On)[a-zA-Z]* < b\.[a-zA-Z_.]* \? 1 : -1|\.reverse\(\)" app src`;
every `.sort(` in `src/lib/case-workspace/`, `src/lib/case-system/evidence/`, the case pages; every reader of
`GET /api/cases/events`; the words "newest" and "oldest".
