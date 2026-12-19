# Places: one entry when a story event and a log entry are the same thing on the same day (E5, part 2)

## The fact

The list of what the person recorded: the case's events (story events confirmed on page 2) and the Communication log's
entries. Site owner, round of 18 Dec 2026, E5: "one entry when a story event and a log entry are the same thing on the
same day (T1 Sep 20), naming both sources." T1's story event "Demand letter sent for $4,500" (September 20) and a log
entry "Sent to Jordan Pell by letter" on September 20 were two entries.

The same thing, by one rule (`src/lib/case-workspace/communicationLog.ts sameCommunication`): the same day, the event
from the story (it has the story's words), its label naming the entry's way (letter, email, text, call, in person; never
"something else") and its direction (sent, received). Nothing else is merged.

Courts: every court (the Timeline, the Chronology and the Case file are the same for all three).

E5's first part (the demand's payment deadline as an event) is a change to the reading's instructions
(understandCase.ts), not made here: see the PR.

## Every place

Stored: nothing changes. Each stays where it is (case_events; the Communication log's rows).

Worked out (1 owner):
- `src/lib/case-workspace/communicationLog.ts:162 recordedSteps`: with the event's label and source given (`about`), an
  event and a log entry that are the same thing become one step, `kind: "both"`, at the event's place in the order.
- `src/lib/case-workspace/communicationLog.ts sameCommunication` (new): the rule above. Pure.

Shown (3 screens):
- `app/cases/_components/CaseTimeline.tsx:497` "What you have recorded": a "both" step is one entry, the event's title
  and day, "From what you wrote: ..." and the log's line ("Communication log: Sent to ... by letter", its document line).
- `app/cases/[id]/drafts/page.tsx:120-133` the Chronology and Affidavit outline's entries: a log entry that is the same
  thing as an event is not listed again; the event's line says it is also in the Communication log.
- `app/cases/[id]/case-file/page.tsx:235/251`: unchanged. "Steps you recorded" and the "Communication log" are separate
  sections there (owner, round of 18 Dec 2026, E7: "a Communication log section"), and a log lists every entry.

## How searched

- `git grep "recordedSteps(\|communicationTimeline("` over app and src: CaseTimeline.tsx:497, case-file/page.tsx:235/251,
  drafts/page.tsx:133.
- `grep "COMMUNICATION_LOG_NAME\|recorded-communication\|recorded-event"` in app/ and tests/.

## Owner

`communicationLog.ts recordedSteps` with `sameCommunication`.
