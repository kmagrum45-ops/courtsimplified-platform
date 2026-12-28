# Places: a story event that is a contact with the other side, logged when the person confirms (option A)

## The fact

Whether one of the story's dated events is a contact with the other side (sent or received; by text, email, phone, letter,
registered mail or in person). Site owner, 27 Dec 2026 (late night), story contacts, option A: code pre-ticks an event as a
contact on plain wording. The tick is visible and the person can untick it. "Yes, this is right" saves each ticked event as a
Communication log entry (an event with its contact fields). No change to the AI reading.

Courts: Small Claims. The events list is Small Claims' only (POST /api/cases/events refuses another court; StoryEvents.tsx
`active`). Sides: both (the person suing and the person sued).

## Every place

Stored (2):
- `case_events` rows: `contact_direction`, `contact_methods`, `contact_person` (migration 20261221090000). Written by POST
  `/api/cases/events` (`app/api/cases/events/route.ts:331-336`), parsed by `src/lib/case-system/events/caseEventRequest.ts:117`
  through `communicationLog.ts` `parseContact` (`src/lib/case-workspace/communicationLog.ts:303`). Not changed.
- `builder.storyEventsNotContact` (NEW): the keys of events the person unticked, beside `builder.storyEventsSetAside` and
  `builder.storyEventsChanged` (`src/lib/case-system/caseFile/fieldFacts.ts:127-128`).

Worked out (3):
- `src/lib/case-system/caseFile/storyContacts.ts` (NEW) `storyContactOf`: THE ONE OWNER of whether an event reads as a
  contact, and its direction and method; `contactRequestOf`, the shape the events route takes ("no answer" as `noAnswer`).
- `app/builder/_flow/StoryEvents.tsx` `requestOf`: the save adds `contactRequestOf` to `savedEventRequest` when the tick is on (CHANGED).
  `src/lib/case-system/caseFile/storyEvents.ts:326` `savedEventRequest` is a paid-run key file and is NOT changed.
- `src/lib/case-workspace/communicationLog.ts` `isContact` / the log's filter (`events/caseEventAdapter.ts:110`): reads the
  saved rows (not changed).

Shown (5):
- Page 2, "What happened, in order": each event row (`app/builder/_flow/StoryEvents.tsx:157-165`) gains the tick and its words
  (CHANGED; words in `src/lib/case-system/copy/flowCopy.ts` `STORY_EVENTS_COPY`).
- The Communication log (`app/cases/_components/CaseWorkspace.tsx`, Documents tab): lists the saved contacts (not changed).
- The Timeline's "What you have recorded" (`app/cases/_components/CaseTimeline.tsx`): marks a contact row (not changed).
- The Case file page's Communication log section (`app/cases/[id]/case-file/page.tsx`) and the Chronology
  (`app/cases/[id]/drafts/page.tsx`): read the saved rows (not changed).
- The checks: `scripts/verification/verifyStoryContacts.ts` (NEW, `test:story-contacts`, in CI) and the live check `tests/browser/acceptance/small-claims-journeys.spec.ts` (CHANGED: L-1's three texts ticked on page 2; after "Yes, this is right", in the Case file's Communication log; the story
  contact is in the Communication log), rows in `tests/browser/acceptance/journeyRows.ts` (CHANGED).

Count: 2 stored (1 new), 3 worked out (1 new, 1 changed), 5 shown (2 changed). 10 places, 4 changed or new.

## How searched

- `grep -rn "contact_direction\|contactDirection" app src`: the adapter, the route, the timeline, the case file, the drafts,
  the organisation route and communicationLog.ts.
- `grep -rn "savedEventRequest\|storyEventsSetAside\|storyEventsChanged" app src`: StoryEvents.tsx, storyEvents.ts,
  caseFile.ts, fieldFacts.ts.
- The words the person sees: `grep -rn "Communication log\|This was a contact with the other side" app src`.
- The event sentences of every saved story (scripts/verification/fixtures/saved-readings, 11 stories, 84 events), read one by
  one for how contacts are worded.

## Owner

`src/lib/case-system/caseFile/storyContacts.ts` `storyContactOf` decides. StoryEvents.tsx shows the tick and sends the
contact with the save. `communicationLog.ts` `parseContact` stays the one check of a contact's fields.
