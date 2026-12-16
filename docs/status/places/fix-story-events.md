# fix/story-events: places list (C4 part 2, round of 15 Dec 2026)

Owner's design (15 Dec 2026): the checked reading returns dated events (date, short label, quote); they are confirmed once on
page 2 as "What happened, in order"; they are saved as the case's events list; the Timeline's "What you have recorded", the
Chronology, the Affidavit outline and the Case file read that list.

## Every place

### Where the events are read from the story (the one owner)
- `src/lib/case-system/understanding/understandCase.ts`: the reading's prompt asks for `events`; the parser keeps them as strings (eventEntries).
- `src/lib/case-system/caseFile/storyEvents.ts` (new): checkedEvents, the one check (quote in the story, date written in or worked out from the quote, label sharing a word with the quote), and the request each confirmed event is saved with.
- `src/lib/case-system/caseFile/readingStated.ts`: exports the date rule checkedStated already uses, so events use the same one.
- `src/lib/case-system/caseFile/caseFile.ts`: the record's `readEvents`, the checked events.
- `src/lib/case-system/flow/storyStated.ts`: readingOfSections carries `events`; withStoryStated keeps the checked ones as `readEvents`.

### Where they are confirmed (once)
- `app/builder/_flow/StoryEvents.tsx` (new): page 2's "What happened, in order"; each event saved to the case's events list (case_events, source "confirmed-from-narrative", the quote as its basis) on the person's click.
- `app/builder/page.tsx`: page 2 shows it after "What we have".
- `src/lib/case-system/copy/flowCopy.ts`: its words, by id.

### Where the saved list is read (unchanged readers, all from case_events)
- `app/cases/_components/CaseTimeline.tsx`: "What you have recorded" (GET /api/cases/events).
- `app/cases/[id]/drafts/page.tsx` and `src/lib/case-system/drafts/recordDrafts.ts`: the Chronology and the Affidavit outline (draftEntries).
- `app/cases/[id]/case-file/page.tsx`: the Case file's events.
- `app/builder/_components/EventCandidateSurface.tsx`: the Timeline's story-sentence candidates; a sentence holding a confirmed event's quote is not offered again (ask once).

### Checks
- `scripts/verification/verifyStoryEvents.ts` (new), `tests/browser/acceptance/dates-live.spec.ts`.

## Owner

`src/lib/case-system/caseFile/storyEvents.ts` owns which story events are kept and how each is saved; `case_events` holds the
saved list, read by every screen above.

## How searched

- `grep -rn "/api/cases/events" app src`: CaseTimeline, EventCandidateSurface, case-file page, drafts page, Overview (stage only).
- `grep -rn "buildTimeline(" app src`: the organisation route's timeline view (documents and deadlines; workspace_timeline_events).
- `grep -rn "readStated" app src`: the record's checked facts, the pattern events follow.
- `grep -rn "home.understood\|understood:" app`: HomeLocationGate saves the whole understanding, so `events` travels with it.
