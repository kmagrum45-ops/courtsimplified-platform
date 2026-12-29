# Places: a story event as page 2 saves it, with its contact

## The fact

A story event that is a contact with the other side (who wrote to whom, and how: T4's "On August 10, 2026, Daniel
emailed me"), saved with the event on page 2's "Yes, this is right" so the Communication log lists it. The site already
saves it (live M-1 run on production a2964f4b, 29 Dec 2026, TM-1-17 Case file page: "Communication log / Monday,
September 14, 2026: Sent by email — Emailed company about damage and overcharge / ... Received by email ... / ... Sent by
registered mail ..."). The story-facts check (test:saved-readings check 12, step A) built the saved events its own way,
`savedEventRequest` alone, without the contact part page 2 adds, so it listed 50 contacts as missed that the site keeps.
Site owner, 29 Dec 2026, memory fix 3 ("contacts with direction").

## Every place

Stored: the case's events (app/api/cases/events/route.ts:331 `contact_direction`, with `contact_methods`), read by the
Communication log (src/lib/case-workspace/communicationLog.ts), the Timeline (app/cases/_components/CaseTimeline.tsx:61,
:124, :703), the Case file page (app/cases/[id]/case-file/page.tsx:51, :241), the Drafts page
(app/cases/[id]/drafts/page.tsx:124) and the organisation route (app/api/workspace/organisation/route.ts:536). Unchanged.

Worked out:
- src/lib/case-system/caseFile/storyContacts.ts:112 storyContactOf (the contact an event's sentence states), :156
  contactSaveOf (what a ticked contact adds). Unchanged.
- THE CHANGE: storyContacts.ts gains the one body page 2 sends, storyEventSaveBody (the event, savedEventRequest, plus
  its contact unless the person unticked it), and contactOfEventAsLeft (the event read as it was read), moved from
  app/builder/_flow/StoryEvents.tsx (asRead, contactInStory, contactPartOf: deleted there).

Sent (the two places that build the saved event; both now call storyEventSaveBody):
- app/builder/_flow/StoryEvents.tsx:110 (page 2's save; was `{ ...savedEventRequest(caseId, event), ...contactPartOf(event) }`).
- scripts/verification/savedReadings/savedCase.ts:244 (the saved-readings model of that save; was `savedEventRequest`
  alone, which is why check 12 missed every contact).

Shown on page 2: StoryEvents.tsx's tick ("A contact with the other side: Sent by email. It goes in your Communication log
too.") reads contactOfEventAsLeft through contactAsRead; words unchanged.

Count: 2 builders of the saved event, both on the one owner; 3 helpers deleted from the page.

## How searched

- grep `savedEventRequest(` over app/, src/ and scripts/ (the definition, StoryEvents.tsx:110, savedCase.ts:244).
- grep `contactSaveOf`, `storyContactOf`, `contact_direction`, `"received"`, `direction: "sent"` over app/ and src/.
- The words on screen: "Communication log", "Sent by", "Received by" in the live M-1 run's screens (TM-1-07 page 2,
  TM-1-17 Case file, TM-1-18 Timeline).

## Owner

src/lib/case-system/caseFile/storyContacts.ts: storyContactOf (the contact), storyEventSaveBody (the event as saved).
