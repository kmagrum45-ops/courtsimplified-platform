# Places: the demand's payment deadline is one of the story's events (E5, part 1)

## The fact

The dated events the reading returns from the story. Site owner, round of 18 Dec 2026, E5: "Events: include the
demand's payment deadline (T1 Sep 30: 'Deadline in the demand letter passed, not paid')". T1's story says "I sent him a
demand letter on September 20 asking for $4,500 by September 30 and he never paid"; the reading returned "Demand letter
sent for $4,500" (September 20) and no September 30 event. The instructions already asked for "any day set for
something still to come", read by the model as part of the demand.

Checked before the change (scratch run of `checkedEvents` on T1's story): an event dated 2026-09-30 with the story's
words is kept by the code check, so the gap is the reading, not the check.

Courts: every court (the reading is the same front door).

## Every place

Stored / shown: unchanged. The event, once returned, goes through the one owner of which events are kept
(`src/lib/case-system/caseFile/storyEvents.ts checkedEvents`), is offered once on page 2 ("What happened, in order") and
saved as a case event on "Yes, this is right" (StoryEvents.tsx), like every other.

Worked out (1 place):
- `src/lib/case-system/understanding/understandCase.ts:262` the reading's instructions for `events`: a day the story
  says someone was given to do something by (a payment or reply deadline in a letter or message) is its own event on
  that day, labelled with what the story says happened by then. Not the claim's basis (claimBasis false).

## How searched

- `git grep "any day set for something still to come"` over scripts, src, tests: understandCase.ts:262 only.
- `grep "events" src/lib/case-system/understanding/understandCase.ts`: the instructions (:262), the schema (:225),
  `eventEntries` (:492).

## Owner

`understandCase.ts`, the reading's instructions; `storyEvents.ts checkedEvents` keeps or drops what it returns.
