# Places: one record of events (BIG TEST 1, item 4) — the code

## The fact

Site owner, round "BIG TEST 1" of 19 Dec 2026, item 4: "ONE RECORD OF EVENTS (Timeline + Communication log): A contact with
the other side is an event. One entry form ("Add something that happened") with an optional "This was a contact with the
other side" section (sent/received, who, how: email, text, phone, letter, registered mail, in person, something else;
tracking number; document). Communication log = a filtered view of those events. Delete the separate log store and form;
migrate existing log rows into events ... Chronology and Affidavit list each event once. Every list on every page is oldest
first: page 2 events, Timeline, log, Case file, Chronology, Affidavit, exhibits. "When, in your words" is shown with the
event when given. Unanswered calls read "Phoned Derek Holloway (613-555-0188). No answer.", not "Sent to … by phone call".
Each entry has Change and Remove."

Site owner, 21 Dec 2026 (no-credit build order, item 1b): "one events record (Timeline + communication log), with its
migration on its own branch, NOT applied."

This branch is stacked on `db/one-events-record` (PR #927, the migration) and needs that migration applied before it can run:
it reads and writes the new `case_events` columns. Courts: all three (Small Claims, Civil, Family); both sides.

## Every place

Stored (after #927): `case_events` only. Before: `case_events` + `workspace_communications` (the log) +
`workspace_timeline_events` (written by nothing). 3 stores -> 1.

Worked out (each now one owner):
1. Which events are live and in what order: `src/lib/case-system/events/caseEventAdapter.ts:114` eventsOldestFirst (new),
   given by `app/api/cases/events/route.ts:461` to every screen. Replaces `communicationLog.ts` recordedSteps (deleted)
   and the drafts page's `.reverse()`.
2. A contact's line: `src/lib/case-workspace/communicationLog.ts` toEntry, with `:123` NO_ANSWER_HEADLINE for an
   unanswered call; `:339` contactRowOf (an event as a log row); `:303` parseContact (the one check).
3. "When, in your words": `caseEventAdapter.ts:96` whenInYourWords (new).
4. The removal: `src/lib/case-system/events/caseEventRequest.ts:184` parseRemoval (new), `app/api/cases/events/route.ts:367`
   PATCH (new).
5. Matching a story event to a log entry (`sameCommunication`, `recordedSteps`' "both"): deleted; nothing to match.

Written (2 places -> 1):
- `app/api/cases/events/route.ts` POST: now takes the contact section and time (`ALLOWED_KEYS`), all three courts for
  "Something else that happened" (`:226`), the linked document checked as this case's own upload and never a court
  decision (`:266`), `court_path: courtPath` (`:317`).
- `app/api/workspace/communications/route.ts`: DELETED (the log's own save route).
- `app/builder/page.tsx:943` (story events from page 2): unchanged; already writes `case_events`.

Shown (7 places):
- `app/cases/_components/CaseTimeline.tsx`: the one form with the contact section (`:509`), the type list for the court
  (`:218`), each event once with its log line (`:383`), Change and Remove (`:742`, `:743`), "When, in your words".
- `app/cases/[id]/timeline/page.tsx:80`: every court records on the Timeline (court-step suggestions stay Small Claims).
- `app/cases/_components/CaseWorkspace.tsx:1337` CommunicationsView: the log's own form DELETED; its list stays (the filter
  of the events), with a link to the one form (`:1357`).
- `app/api/workspace/organisation/route.ts:527` (view=communications): the log built from the case's contact events, read
  through `getAuthenticatedOwnedCaseEvents`; `:510` the broken `workspace_timeline_events` read deleted (it always returned
  nothing).
- `app/cases/[id]/case-file/page.tsx:240`: "Steps you recorded" lists the events that are not contacts; the Communication
  log section lists the contacts (each event once); "When, in your words".
- `app/cases/[id]/drafts/page.tsx:124`: Chronology and Affidavit outline list each event once, a contact as its log line
  in the first person; oldest first from the route.
- `app/api/workspace/export/route.ts:58-59`: unchanged; still exports the two old tables while they hold rows (the person's
  data until the owner drops them).

AI: no prompt or fact list given to the AI reads events or the log (`storyDataRegistry.ts:74` marked the log table
"not-story").
- `src/lib/case-system/storage/storyDataRegistry.ts:74`: the log table's line is deleted, because nothing writes it now
  (`test:story-data-registry`: "every listed one is still used").
- `SITE_MAP.md` Case file and Timeline paragraphs: rewritten for the one record (no `recordedSteps`, no log store).

## The change

- One store: a contact is an event (`other-user-described` with `contact_direction` set).
- The log's own form, route, words (`COMMUNICATION_ADD_WORDS`) and check (`parseNewCommunication`) deleted; the contact
  section's words are `CONTACT_WORDS`, by id.
- Unanswered call: "Phoned Derek Holloway (613-555-0188). No answer." (owner's words); first person in the affidavit
  outline: "I phoned Derek Holloway (613-555-0188). No answer."
- Every list oldest first: events (route), log (buildCommunicationLog), Case file, Chronology, Affidavit outline.
- Change = a correction (`supersedesEventId`); Remove = withdrawn (`retracted_at` + "Removed by the person."), both kept in
  "corrections and withdrawn entries".

Suites changed: verifyCommunicationsRecorded (rewritten for one record: sections 4, 5, 7, 8, 9), verifyWorkspaceOrganisation
(5b: the one form), verifyIntakeGuidanceGate (the removal refuses anyone not signed in; the deleted route dropped),
verifyCaseFileDetails (each event once). Browser: small-claims-journeys (T1 adds its contact on the Timeline; date order
oldest first), evidence-live (G5 adds its contact with a document on the Timeline).

## Not covered yet

- Page 2's events and the exhibits' order (owner's "every list ... oldest first"): page 2 already lists in date order
  (`storyEvents.ts` eventsAsLeft); exhibits are item 1c (Part 2 items 2, 3 and 6).
- New on-screen words not yet approved by the owner: the contact labels (reused from the log's form: "Sent or received",
  "I sent it", "I received it", "Who it was with", "How", "Time (if you know it)", "A document that goes with it (if
  any)"), and new: "The number or address used (if any)", "Tracking number (if any)", "Nobody answered", the log's pointer
  "To add to the log, add something that happened on your Timeline and tick "This was a contact with the other side".",
  "Change", "Remove", "Removing…", the removal question, "Removed by the person.".
- Dropping the two old tables: a later migration.
- Live run: owed when credit is back (T1 adds a contact; evidence-live G5).

## Owner

`case_events`; in code `caseEventAdapter.ts` (order, words) and `communicationLog.ts` (a contact's line), read through the
events route and `getAuthenticatedOwnedCaseEvents`.

## How searched

grep -rn "workspace_communications|\"case_events\"|/api/workspace/communications|view=communications|recordedSteps(|
sameCommunication(|communicationTimeline(|buildCommunicationLog(" app src (13 places, listed above);
grep -rln "communication-|workspace/communications|recordedSteps|sameCommunication|COMMUNICATION_ADD_WORDS|
parseNewCommunication|buildCommunicationLog|view=communications" tests scripts app src (17 files);
grep -rn "workspace_timeline_events" app src scripts; grep -rn "retracted_at" app src (no writer before this branch);
grep -rn "<CaseTimeline" app; the words "Add something that happened", "Communication log", "No answer", "Phoned".
