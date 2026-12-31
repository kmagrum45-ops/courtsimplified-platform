# Places list: fix/case-file-tracking-number

## The fact

A sent letter's tracking number, in the Communication log. The owner's line R81 (29 Dec 2026, items 5 and P6): "The
Communication log's registered-mail row shows 'RN 123 456 789 CA'." Lane B's regression of 30 Dec 2026 (production
53f99672c, M-1, reg2b 016): the Case file's Communication log row read "Monday, November 2, 2026: Sent by registered mail —
Sent demand letter by registered mail", with no number. The story's sentence holds it, and page 2 showed the contact. The
reader (storyContacts.ts trackingNumberIn, #862b2bbc5) was already live. Every court, both sides: the log is the same for
all.

Cause: the Case file page draws its own Communication log row (headline, summary, document) and never drew the tracking
number. The workspace's log and the Timeline each wrote their own "Tracking number:" line.

## Every place

Stored: the event row's `contact_tracking_number`, mapped to `CommunicationEntry.trackingNumber`
(`src/lib/case-workspace/communicationLog.ts:355`). Unchanged.

Worked out: `src/lib/case-system/caseFile/storyContacts.ts:150` trackingNumberIn reads it from the story; unchanged.

Words: `src/lib/case-workspace/communicationLog.ts:272` CONTACT_WORDS.trackingNumber ("Tracking number (if any)"). New
beside it: `trackingLineOf(number)`, the shown line ("Tracking number: RN 123 456 789 CA"), or null.

Shown (3, each now calls trackingLineOf):

- `app/cases/[id]/case-file/page.tsx:268` the Case file's Communication log row: drew none; now draws the line.
- `app/cases/_components/CaseWorkspace.tsx:1410` the workspace's Communication log entry: its own copy, replaced.
- `app/cases/_components/CaseTimeline.tsx:740` the Timeline event's contact: its own copy, replaced.
- `app/cases/_components/CaseTimeline.tsx:606` the edit form's box label (CONTACT_WORDS.trackingNumber, "(if any)"):
  a label, not the line; unchanged.

Count: 1 stored field, 1 reader, 1 words owner, 3 places shown (1 added, 2 copies replaced).

## How searched

- `grep -rn "contact_tracking_number\|trackingNumber" app src`: the store, the reader, the route, the two drawn copies and
  the edit form.
- `grep -rn "CONTACT_WORDS.trackingNumber" app src`: 3 (two drawn lines, one label).
- `grep -rn "Communication log\|communications" "app/cases/[id]/case-file/page.tsx"`: the Case file's own row (line 268).
- Lane B's reg2b page text: the Case file row's words, quoted above.

## Owner

`trackingLineOf` in `src/lib/case-workspace/communicationLog.ts`, from the entry's one stored field.
