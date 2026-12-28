# Places: a reply from the other side is a contact (received, by the method of the message it answers)

## The fact

Whether a story event that is the other side's reply is a contact with the other side, and how it came (site owner, 28 Dec
2026, after the batch round, decision (b): "a reply from the other side is a contact, direction 'received', with the same
method as the message it answers unless the story says otherwise (L-1: Oct 8, received by text message). Pre-ticked like
the others; in the Communication log after 'Yes, this is right'.").

Live L-1 (Lane B's round on 688b7fa8b, TL-1-09, TL-1-23): "He replied once, on October 8, saying 'next week for sure,'"
was an event with no contact tick, so the Communication log held only the person's four messages.

Cause: `storyContactOf` (caseFile/storyContacts.ts) reads a contact only from a sent/written verb and a method stated in
the event's own sentence; a reply that does not say how it came was never a contact (written so on 27 Dec, option A).

The rule now: the other side's reply ("replied", "answered", "responded", "wrote back", "got back to me"), not negated
("never replied", "no reply"), nearer the event's day than any other contact verb, is received; its method is the one its
own sentence states, else the method of the latest message the person sent on or before that day (the message it
answers), else it is not a contact (the log needs a method). Saved stories it adds: L-1 October 8 (received by text
message), S1 June 3 ("Gary replied on June 3", received by email, answering the June 1 email).

Courts: Small Claims (page 2's events are Small Claims only today). Sides: both.

Also in this PR (tests only, no site code): the live journeys' dashboard step opens "Your other cases" when the run's
card is folded there (proven on production, 28 Dec 2026: with two stories running at once, the other run's case was the
newer, so this run's card sat in the closed fold and the wait for a visible card timed out; the cases load in about 0.2 s).

## Every place

Worked out (1, THE ONE OWNER, CHANGED):
- `src/lib/case-system/caseFile/storyContacts.ts:73` storyContactOf, now given the other events (for the message a reply
  answers).

Shown and saved (1, CHANGED):
- `app/builder/_flow/StoryEvents.tsx:37` contactAsRead: page 2's tick ("A contact with the other side: Received by text
  message ...") and the contact saved with the event by "Yes, this is right" (`StoryEvents.tsx:96`), now passing every
  event as read.

Shown after saving (3, not changed: they read the saved contact): the Case file's Communication log, the Timeline's
"What you have recorded" (`data-contact`), the case page's recorded events.

Checked:
- `scripts/verification/verifyStoryContacts.ts` (CHANGED): L-1 October 8 and S1 June 3 received; a negated reply, a reply
  with no earlier message, and the person's own reply are not.
- `tests/browser/acceptance/small-claims-journeys.spec.ts:661` storyContactTicks and `:2258` the log rows (CHANGED): L-1's
  October 8 reply ticked "Received by text message" on page 2 and in the Communication log; `:2303` the dashboard step.

## How searched

- `grep -rn "storyContactOf\|contactRequestOf" app src scripts tests`: page 2's StoryEvents.tsx and test:story-contacts;
  no other place decides a story contact.
- Every saved story's events whose label or quote says replied, responded, answered, wrote back or got back (T3, T4, T5,
  S1, S4, L-1), each read with storyContactOf before and after.

## Owner

Lane A (this branch).
