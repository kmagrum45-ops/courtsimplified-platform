# Places list: fix/derived-dates-exact

## The fact

A story event's date. It is a day or month the story writes for that event, never one worked out from another date. The
owner's live Chrome test of 29 Dec 2026, item 7: "Derived dates are exact or omitted: 'November 2026: Requested payment period
passed without payment' (placed before Nov 2). 15 days from Nov 2 = November 17, 2026, computed by code, or leave it out."
It repeats item 5 of the owner's T5 test of 24 Dec ("Never show a fact the story didn't state").

Omitted, not computed. The story says "asking them to pay within 15 days. It was signed for on November 4". The 15 days can
count from November 2 (sent) or November 4 (received), and the story does not say which. Any day code chose would be a
guess.

## Every place

Worked out (the one owner):

- src/lib/case-system/caseFile/storyEvents.ts:218 `checkedEvents`, the one gate every reading's events pass through before
  they are stored or shown. Two new rules:
  1. A label saying a time ran out ("passed", "expired", "lapsed", "went by", "elapsed", "ran out") is kept only on a full
     day its quote writes (T1's "Deadline in the demand letter passed, not paid" on September 30, written in its quote, is
     kept).
  2. A month-only event whose quote writes a full day in that same month is dropped. The month is a blur of a day the story
     gives, and that day is already its own event (withStoryDates).

Callers (each gets the rule with no change of its own, count 2 in app code):

- src/lib/case-system/flow/storyStated.ts:298, page 2's events, then saved to the case file (storyEvents). Shown by the
  Timeline, the Case file, the Overview's events, the drafted reasons' event days and the chronology. Each reads the saved
  events, so none keeps its own copy.
- scripts/eval/whenHappenedStability.ts:99 (eval, billed, not run).

Checks:

- scripts/verification/verifyStoryEvents.ts: new check 11, M-1 of 29 Dec. The month event is dropped; the November 2 and
  November 4 events stay; T1's written deadline event stays. Negative control: the same label on a written day is kept.

## How searched

- `grep -rn "checkedEvents(" src app scripts`: 1 app caller, plus the eval and 4 verification suites (verifyStoryEvents,
  verifyLimitationStart, verifySavedReadings).
- `grep -rn -i "passed without\|deadline passed\|derived event" src app`: only storyEvents.ts and the comment in
  readingStated.ts:677 (E5 history, not a writer).
- `withObligationDates` (obligationDates.ts:105) and `withStoryDates` (storyEvents.ts) add only days the story writes; they
  never make a month or a worked-out day.
- The words on screen: "Requested payment period passed without payment" is the reading's label, not in any code.

## Owner

storyEvents.ts `checkedEvents`.
