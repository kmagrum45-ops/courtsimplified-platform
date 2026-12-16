# fix/story-events: places list (C4 part 2, round of 15 Dec 2026)

## The fact

What happened in the person's story, on which day. The owner's design (15 Dec 2026):
- the checked reading returns dated events (a date, a short label and the story's words);
- they are confirmed once on page 2 as "What happened, in order";
- the confirmed ones are saved as the case's events list;
- the Timeline's "What you have recorded", the Chronology, the Affidavit outline and the Case file read that list.

## Every place

### Worked out: read from the story (the one owner and its inputs), 6 places
- src/lib/case-system/understanding/understandCase.ts:131 (the type), :225 (the prompt's JSON shape), :492 (eventEntries parses the reading's events as strings).
- src/lib/case-system/caseFile/storyEvents.ts:71 checkedEvents (the one check) and :104 savedEventRequest (the saved row). New file; the one owner.
- src/lib/case-system/caseFile/readingStated.ts:434 eventDateRead, quoteInStory and sharesWordWith: the date facts' own rules, exported for events.
- src/lib/case-system/flow/storyStated.ts:318 readingOfSections carries `events`; :225 withStoryStated keeps the checked ones.

### Stored, 3 places
- src/lib/case-system/caseFile/caseFile.ts:160 `readEvents`: the checked events. It is held in the record and never saved as the person's.
- src/lib/case-system/caseFile/fieldFacts.ts:124 `builder.storyEventsSetAside`: the events the person said are not right.
- The `case_events` table, through POST /api/cases/events (unchanged): each confirmed event, as "other-user-described", source "confirmed-from-narrative", with the quote as narrative_basis.

### Shown, 6 places
- app/builder/page.tsx:2006 page 2 gives "What we have" its court; app/builder/_flow/CaseTogether.tsx:245 WhatWeHave draws app/builder/_flow/StoryEvents.tsx (new) after its lines, each quote through the page's story notes (src/lib/case-system/flow/storyNotes.ts quote) so a sentence is quoted once: "What happened, in order"; its words are by id in src/lib/case-system/copy/flowCopy.ts:305 STORY_EVENTS_COPY.
- app/cases/_components/CaseTimeline.tsx:358 "What you have recorded", rows at :489 (unchanged; GET /api/cases/events).
- app/cases/[id]/drafts/page.tsx:118 (the saved events read oldest first, so same-day events keep their order) with src/lib/case-system/drafts/recordDrafts.ts draftEntries (a court day held with its time kept beside an added event that day) and src/lib/case-system/drafts/caseDrafts.ts:207 orderTimeline (a month-only event at the start of its month): the Chronology and the Affidavit outline.
- app/cases/[id]/case-file/page.tsx:142: the Case file's "Steps you recorded" (unchanged).
- src/lib/case-system/events/caseEventCandidates.ts:167 resolveCandidates: the Timeline's story-sentence candidates. A sentence that holds a confirmed event's words counts as answered (ask once).

### Checks
- scripts/verification/verifyStoryEvents.ts (new).
- tests/browser/acceptance/small-claims-journeys.spec.ts (C4: T1's September 5 and T2's February 9, 2027, on page 2, the Timeline and the Chronology).

## Owner

src/lib/case-system/caseFile/storyEvents.ts owns which story events are kept and how each is saved. `case_events` holds the saved list, and every screen above reads it.

## How searched

- `grep -rn "/api/cases/events" app src`: CaseTimeline, EventCandidateSurface, the case-file page, the drafts page, and the Overview (which reads only the stage).
- `grep -rn "buildTimeline(" app src`: the organisation route's timeline view (documents, deadlines and workspace_timeline_events; not this list).
- `grep -rn "readStated" app src`: the record's checked facts, the pattern events follow.
- `grep -rn "home.understood\|understood:" app`: HomeLocationGate saves the whole understanding, so `events` travels with it.
- The words the person sees: `grep -rn "What you have recorded\|What happened, in order" app src`.

## Not covered

- The Communication log's entries in "What you have recorded" (owner, 15 Dec): its own PR next.
- Civil and Family: the case's events list is Small Claims only (POST /api/cases/events refuses another court).
