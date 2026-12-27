# Places: one record of events (BIG TEST 1, item 4) — the migration

## The fact

Site owner, round "BIG TEST 1" of 19 Dec 2026, item 4: "ONE RECORD OF EVENTS (Timeline + Communication log): A contact with
the other side is an event. One entry form ("Add something that happened") with an optional "This was a contact with the
other side" section (sent/received, who, how: email, text, phone, letter, registered mail, in person, something else;
tracking number; document). Communication log = a filtered view of those events. Delete the separate log store and form;
migrate existing log rows into events (database migration on its own branch, NOT applied; report SQL and check query for the
owner, as with D1). Chronology and Affidavit list each event once. Every list on every page is oldest first ... "When, in
your words" is shown with the event when given. Unanswered calls read "Phoned Derek Holloway (613-555-0188). No answer.",
not "Sent to … by phone call". Each entry has Change and Remove."

Site owner, 21 Dec 2026 (no-credit build order, item 1b): "one events record (Timeline + communication log), with its
migration on its own branch, NOT applied (report the SQL and check query)."

This branch is the migration only. It changes no site code. The code that reads the new columns is a separate PR that waits
for this migration to be applied (as #907 waits for D1).

Courts: all three. `case_events.court_path` widens from Small Claims only to Small Claims, Civil and Family, the values
`cases.court_path` accepts.

## Every place

Stored today, in three tables (all three become one):
1. `case_events` (supabase/migrations/20260913120000_add_case_events.sql): court steps and confirmed story events. Small
   Claims only. Its `related_document_id` points at the OLD `case_documents` table, and no code writes it.
2. `workspace_communications` (supabase/migrations/20260927090000_case_workspace_documents.sql:315): the Communication log.
3. `workspace_timeline_events` (same file :263). No code writes it. Its one read, `app/api/workspace/organisation/route.ts:441`
   (view=timeline), selects `title` and `event_date_precision`, which the table does not have. The error is dropped, so the
   view has always received an empty list.

Writers:
- `app/api/cases/events/route.ts:241`, `:281`, `:345` (case_events: read for collisions, insert, supersede/retract); `:226`
  refuses every court but Small Claims.
- `app/api/workspace/communications/route.ts:89` (the log's insert), sent by `app/cases/_components/CaseWorkspace.tsx:1385`
  (the log's own form).
- `app/builder/page.tsx:943` (story events saved by "Yes, this is right").

Readers:
- `src/lib/supabase/serverAuth.ts:175` getAuthenticatedOwnedCaseEvents (the one allowed server read of case_events).
- `app/api/cases/event-candidates/route.ts:124`.
- `app/api/workspace/organisation/route.ts:525` (view=communications), `:549` buildCommunicationLog.
- `app/api/workspace/export/route.ts:59` (the log in the person's export), `:58` (the timeline table).
- `app/cases/_components/CaseTimeline.tsx:180`, `:498` (events and the log merged by recordedSteps).
- `app/cases/[id]/case-file/page.tsx:129`, `:236`, `:253` (events and the log as two lists).
- `app/cases/[id]/drafts/page.tsx:115`, `:127`, `:145` (its own merge: sameCommunication + communicationTimeline).
- `src/lib/case-workspace/communicationLog.ts:190` sameCommunication, `:209` recordedSteps (the matching that exists only
  because the two stores are separate).
- `src/lib/case-system/storage/storyDataRegistry.ts:74` (the registry's entry for the log table).

## The change

`supabase/migrations/20261221090000_one_events_record.sql`, NOT applied:
1. `case_events` gains `occurred_at_time`, `contact_direction`, `contact_person`, `contact_methods` (one or more of the seven
   methods, registered mail included), `contact_details` (the number or address used), `contact_tracking_number` and
   `contact_answered` (false only when the person said nobody answered; never inferred). A contact is an event of the type
   "Something else that happened" (`other-user-described`, the one type that is no court step, so no new legal source is
   needed) whose `contact_direction` is set. The Communication log is the live events whose `contact_direction` is set.
   Constraints: methods required on a contact; no contact field on a non-contact; only the seven methods.
2. `related_document_id` points at `workspace_documents` (the documents people upload), with the owner-only composite key of
   20261002090000_close_rls_gaps.sql. If any row holds a link that is not its owner's upload, the file stops with an error
   and changes nothing; it never clears a value.
3. `court_path` accepts small-claims, civil and family.
4. Every `workspace_communications` row is copied into `case_events` with the same id (`ON CONFLICT (id) DO NOTHING`), so a
   second run copies nothing. It reads #860's `methods` column when that exists, else the single `method`.
5. Every confirmed, person-entered `workspace_timeline_events` row is copied the same way. Unconfirmed suggestions and
   computed deadline rows are not copied (CLAUDE.md s. 4).
6. Nothing is deleted. Both old tables stay until the owner has run the check query; dropping them is a later migration.

`scripts/verification/rls/rlsManifest.mjs`: `related_document_id`'s parent is now `workspace_documents`, so
test:rls-matrix attacks the right parent.

Tested on a throwaway PGlite database built from the real `case_events` and workspace migrations (not in the repository,
because PGlite is not a dependency): first run copies 3 log rows and 2 timeline rows; a second run copies nothing; titles,
day words, times, people, methods, documents and courts are right; the check query reads 0 missing and 0 different, with 2
timeline rows left out by design; the constraints refuse a contact with no method, a contact field on a non-contact, an
unknown method, a fourth court and a document that is not an upload; an unanswered call with its number saves; an
old-table document link stops the file and changes nothing. Run with and without #860's `methods` column. CI's
test:rls-matrix applies the file to a private Postgres.

The code PR that follows (after the owner applies this): one events read; the Communication log as a filter of it; one entry
form with the contact section; the log's own form, route and the drafts page's merge deleted; "Phoned X (number). No
answer." from the fields; every list oldest first; "When, in your words" (`occurred_at_raw`) shown with the event; Change and
Remove on every entry (supersede and retract, as today); the timeline table's broken read deleted; Chronology and Affidavit
listing each event once.

## Not covered yet

- Dropping `workspace_communications` and `workspace_timeline_events`: a later migration, after the owner's check.
- A log entry written by the old site between this migration and the code PR's deploy: run the file's section 4 again (it
  copies only what is new); the check query's "missing" column shows any such row.
- PR #860 is the owner's decision: this file carries the same seven methods on the event, so #860 is no longer needed once
  this is applied.
- The procedural event types outside Small Claims stay refused by the events route until their vocabulary is sourced.

## Owner

`case_events` (one table). In code, after the code PR: `getAuthenticatedOwnedCaseEvents` (serverAuth.ts) reads it, and
communicationLog.ts words a contact.

## How searched

grep -rn "workspace_communications|\"case_events\"|'case_events'|/api/workspace/communications|view=communications|
recordedSteps(|sameCommunication(|communicationTimeline(|buildCommunicationLog(" app src;
grep -rn "workspace_timeline_events" app src scripts; grep -rn "event_date_precision" supabase/ (none: the timeline view's
columns do not exist); grep -rln "supabase/migrations" scripts/verification (suites that read migrations: anon-grants,
case-rls-contract, a2i-guard, rls-matrix, document-link(s), story-events; all pass but rls-matrix, which needs a local
Postgres and runs in CI); read 20260913120000_add_case_events.sql, 20260927090000_case_workspace_documents.sql,
20261002090000_close_rls_gaps.sql, and #860's 20261217190000_communication_methods.sql.
