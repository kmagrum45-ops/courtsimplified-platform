# Places list: fix/story-contact-tracking

## The fact

The tracking number of a letter the person sent, as their story writes it. The owner's live Chrome test of 29 Dec 2026, item
5: "Communication log: the story's registered mail tracking number (RN 123 456 789 CA) goes into the contact's tracking-number
field and shows in the log."

## Every place

Stored: the event row's `contact_tracking_number` (caseEventAdapter.ts:52, 86). It is written by app/api/cases/events/route.ts:335
from the request's `contact.trackingNumber` (communicationLog.ts:314 parseContact).

Worked out (the one owner): src/lib/case-system/caseFile/storyContacts.ts.

- `storyContactOf` (line 139) set `trackingNumber: null`. It now reads the number its sentence writes after "tracking number",
  "tracking no." or "tracking #": a Canada Post shape ("RN 123 456 789 CA", 2 letters, 9 digits, 2 letters, spaced or not) or a
  run of 10 to 22 digits. Only for a sent letter (registered mail or letter), written as the person wrote it.
- `replyContactOf` (line 106): a reply has no tracking number (null, unchanged).
- `contactRequestOf` (line 146), the body page 2's "Yes, this is right" sends. It dropped the field; it now carries
  `trackingNumber` when there is one.

Shown (unchanged; each reads the saved row):

- app/cases/_components/CaseTimeline.tsx:740 ("Tracking number: ..." on the event) and :137 (the edit form's box).
- app/cases/_components/CaseWorkspace.tsx:1370, the Communication log entry.

Checks: scripts/verification/verifyStoryContacts.ts, new check 6. The owner's sentence gives "RN 123 456 789 CA", sent by
registered mail, and the save body carries it. A bare number with no "tracking" word is never read. Neither is a phone
number. Neither is a received message.

## How searched

- `grep -rni "tracking" src app`: communicationLog.ts (the field, label, parser, row), caseEventAdapter.ts, the events route,
  CaseTimeline.tsx, CaseWorkspace.tsx and storyContacts.ts. The rest are CSS `tracking-` classes and claim-type example
  text.
- `grep -rn "storyContactOf\|contactRequestOf\|storyContacts" src app`: StoryEvents.tsx:27 (page 2) and savedCase.ts (the
  saved-readings check). Both go through storyEventSaveBody, so both get the field.

## Owner

storyContacts.ts `storyContactOf` reads it; `contactRequestOf` sends it.
