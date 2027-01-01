# Places list: fix/events-proven

## The fact

The story's dated events. An event is shown only when the sentence that writes its day proves it: never the day the person's
own demand asked to be paid by, unless that same sentence says it was not paid (T1's "by September 30 and he never paid" kept,
round of 18 Dec 2026, E5); a label's "not", "never", "passed" only when that same sentence says it; and a first-person sentence
dated by "that day" / "the same day" is an event on that day (owner, 31 Dec 2026, story-proof rule 1; reg6 R12: T5 "Nov 6 ...
asking them to pay", T4 "Deadline to pay passed"; R24: T4 "I texted Daniel the same day" with no event).

## Every place

Worked out (1 call, 3 functions, all in src/lib/case-system/caseFile/storyEvents.ts): src/lib/case-system/flow/storyStated.ts:299
`withStoryDates(withObligationDates(checkedEvents(reading.events, story), story), story)`:
- storyEvents.ts:277 checkedEvents (the AI's events)
- storyEvents.ts:397 withStoryDates (code's event for every full day written; now also the "that day" sentences)
- caseFile/obligationDates.ts:105 withObligationDates (due days; already never the person's own demand; unchanged)

Stored (1, unchanged): readEvents on the record (re-derived each render); after "Yes, this is right", case_events rows saved
from page 2's list as the person left it (StoryEvents.tsx:88, storyEvents.ts savedEventRequest).

Shown (all from readEvents or the saved rows, unchanged): page 2's "What happened, in order" (StoryEvents.tsx:82), the
Timeline, the Chronology, the affidavit outline, the reasons draft, the "first saw the problem" line (limitationStart.ts
laterStartOf via caseFile/countedFrom.ts), cpaQuestions, servedPersonally.

## How searched

grep checkedEvents( / withStoryDates( / withObligationDates( (one call, storyStated.ts:299); grep readEvents readers; the
saved-readings replay (test:story-proof check 1 and 2) over every story and reading.

## Owner

src/lib/case-system/caseFile/storyEvents.ts (checkedEvents and withStoryDates, through the new demandPayByDay, daySentenceOf
and withSameDayEvents).
