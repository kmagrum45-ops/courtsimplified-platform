# Places list: an event confirmed on page 2 stays confirmed, and every dated event the story gives stays in the list (owner's retest B, 27 Dec 2026, items 1 and 4a; item 0's live check)

## The fact

Page 2's "What happened, in order" holds every dated event the story gives, each quoting the story's own words; "Yes, this
is right" saves each one once, and a saved one reads as confirmed.

The owner's retest of test B (S3, Daniel) on production 4b8b298:
- Item 1: "Handed a Plaintiff's Claim" stayed "not yet confirmed" after three presses, a reload and Change + Save, with no
  message; only Remove cleared it.
- Item 4: "every dated event the story gives is in the events list (S3: the branch falling on August 14, 2026 was
  missing)".

**Cause (both items, reproduced on the live-B reading, free):** `eventsBySentence` (#954) took a "reported" sentence ("She
claims $3,200 because a branch ... fell on her garage roof on August 14, 2026.") as told on the day of the sentence before
it, removed the August 14 event read from it, gave its damage mark to "Environment Canada issued a wind warning", and
appended the sentence to the November 2 event's words. A sentence ("The plaintiff is my neighbour ...") sits between the
two, so the November 2 quote was no longer one piece of the story. "Yes" saved it (201), but GET /api/cases/events keeps a
story row only while its whole quote is in the story (`eventsForStory`), so the row was dropped on every read and the line
never read as saved; each press inserted another hidden row. A second trigger: `eventsForStory` compared curly and straight
quotes as different, while the page's own reading check (readingStated.ts quoteInStory) treats them as the same.

**The fix:**
1. `eventsBySentence` treats a report as misdated only when the story tells the event's day in a sentence of its own (not a
   report). S3 writes August 14 only in "She claims ...", so the branch falling stays an event, with its damage mark (item
   4); T5's September 16 is told in the person's own sentences, so its "It says ..." still joins October 6 (the owner's
   item 1 of the first 27 Dec round stays as he decided it). Checked over every saved reading: only S3 live-B changes.
2. One owner for "these words are the story's own, sentence by sentence": `storySaysEachSentence` (eventSentences.ts),
   curly and straight quotes alike. `eventsForStory` uses it instead of its own whole-quote copy.
3. Page 2 says plainly when an event pressed with "Yes" still does not read as saved, naming it, instead of staying silent
   (STORY_EVENTS_COPY.notKept, ours, no law).

## Every place

(Line numbers are before the edit.)

**Worked out**
- [src/lib/case-system/caseFile/eventSentences.ts:105](src/lib/case-system/caseFile/eventSentences.ts#L105): `eventsBySentence`'s `misdatedReport`, held to a day the story tells in a sentence of its own; `storySaysEachSentence` added (the one owner).
- [src/lib/case-system/events/caseEventAdapter.ts:112](src/lib/case-system/events/caseEventAdapter.ts#L112): `eventsForStory`, its private `words` copy replaced by `storySaysEachSentence`.

**Stored**
- `case_events` rows, `narrative_basis` = the event's quote: written by [app/api/cases/events/route.ts:296](app/api/cases/events/route.ts#L296) from `savedEventRequest` (storyEvents.ts); unchanged.
- `builder.storyEventsChanged`, `builder.storyEventsSetAside` (Change and Remove): unchanged.

**Read**
- [src/lib/case-system/flow/flowCaseFile.ts:28](src/lib/case-system/flow/flowCaseFile.ts#L28): applies `eventsBySentence` to the case file every screen reads (page 2's list, the events "Yes" saves, the Timeline, the Chronology, the affidavit outline, A1b's input).
- [app/api/cases/events/route.ts:356](app/api/cases/events/route.ts#L356): GET filters by `eventsForStory`.
- [app/api/small-claims/analyze/route.ts:368](app/api/small-claims/analyze/route.ts#L368): the analysis filters by `eventsForStory` (the same fix reaches it).
- [src/lib/case-system/caseFile/storyEvents.ts:370](src/lib/case-system/caseFile/storyEvents.ts#L370): `eventAlreadySaved` (a ten-run key file, unchanged).

**Shown**
- [app/builder/_flow/StoryEvents.tsx:80](app/builder/_flow/StoryEvents.tsx#L80): `save`, the message when an event still does not read as saved.
- [src/lib/case-system/copy/flowCopy.ts:546](src/lib/case-system/copy/flowCopy.ts#L546): `STORY_EVENTS_COPY.notKept`.

**Checks**
- [scripts/verification/verifySavedReadings.ts](scripts/verification/verifySavedReadings.ts): check 6 follows the rule; new check 8 over every saved reading: every page-2 event, saved as "Yes" saves it and read back through GET's filter, reads as saved; 8a no event is removed whose day the story writes only in a report; 8b live S3 keeps the August 14 branch event with its damage mark, and live T5 still has no September 16 "drain plug" event; 8c the joined quote and a curly apostrophe read as saved. On main's two files, 8, 8a, 8b and 8c fail (negative control).
- [scripts/verification/verifyStoryDataRegistry.ts:140](scripts/verification/verifyStoryDataRegistry.ts#L140): `eventsForStory`'s existing checks, unchanged, still pass.

**Item 0 (the live check on production)**
- [tests/browser/harness/prodTestAccount.ts](tests/browser/harness/prodTestAccount.ts): the owner's test account, read from ~/.courtsimplified/.env.test.local, typed into the sign-in page; production only.
- [tests/browser/acceptance/small-claims-journeys.spec.ts:2192](tests/browser/acceptance/small-claims-journeys.spec.ts#L2192): LIVE_PROD=1 signs in with it and deletes no account.
- [scripts/browser/prodRun.sh](scripts/browser/prodRun.sh): runs the named stories on courtsimplified.com.

## How searched

- `grep -rn "eventsBySentence\|eventsForStory("` over src, app and scripts: the callers above (2 and 2, plus the checks and the mutation test's text).
- `grep -rn "narrative_basis\|narrativeBasis"` in StoryEvents.tsx and the events route: the one save and the one read.
- The words on screen: "not yet confirmed" (flowCopy.ts STORY_NOT_CONFIRMED) and "What happened, in order" (STORY_EVENTS_COPY.heading): the one list, StoryEvents.tsx.
- The other quote checks: readingStated.ts quoteInStory (a ten-run key file; already curly-safe, unchanged), storyEvents.ts plainWords (a ten-run key file, unchanged).

## Owner

`storySaysEachSentence` (eventSentences.ts) for "these are the story's words"; `eventsBySentence` for which events and words
every screen gets.
