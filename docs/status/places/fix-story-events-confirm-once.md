# fix/story-events-confirm-once: places list (C4, owner's review of #826, 16 Dec 2026)

## The fact

When the story's dated events become the person's. The owner (16 Dec 2026): once, by "Yes, this is right" on "Your case,
together", with everything else; each row has "Change" and "Remove"; no per-event "Add to my timeline", "Add all to my
timeline" or "Not right". #826 added each event on its own click: that broke the one-confirmation rule (15 Dec 2026).

## Every place

### Worked out, 3 places
- src/lib/case-system/caseFile/storyEvents.ts:72 checkedEvents (unchanged), :118 savedEventRequest (unchanged), :132
  eventAlreadySaved (unchanged). New here: the list as the person left it (their changes and removals applied).
- app/builder/_flow/StoryEvents.tsx:41 the per-event `add` (DELETED) and :55 `notRight` (becomes Remove).
- app/builder/_flow/CaseTogether.tsx:157 confirmStory, the one "Yes, this is right": now also saves the events.

### Stored, 4 places
- src/lib/case-system/caseFile/caseFile.ts `readEvents`: the checked events, held, never the person's (unchanged).
- src/lib/case-system/caseFile/fieldFacts.ts:124 `builder.storyEventsSetAside`: now the events the person removed.
- src/lib/case-system/caseFile/fieldFacts.ts (new) `builder.storyEventsChanged`: an event's date and words as the person changed them.
- The `case_events` table, through POST /api/cases/events (unchanged), on "Yes, this is right" only.

### Shown, 6 places
- app/builder/_flow/CaseTogether.tsx:245 WhatWeHave: "What happened, in order" moves inside "What we have", above "Yes,
  this is right", and the button shows while an event is not saved (:152 `waiting`).
- app/builder/_flow/StoryEvents.tsx: each row with Change and Remove while not saved; "from your story, not yet
  confirmed" through the page's notes (src/lib/case-system/flow/storyNotes.ts pending), and the story's words after
  (`says`) once saved, as every other line.
- src/lib/case-system/copy/flowCopy.ts:305 STORY_EVENTS_COPY: the owner's intro, Change, Remove, the failure line;
  "Saving…"; add, addAll, notRight, added and adding deleted.
- app/cases/_components/CaseTimeline.tsx "What you have recorded" (unchanged; it reads the saved list, and corrects a saved event).
- app/cases/[id]/drafts/page.tsx with src/lib/case-system/drafts/caseDrafts.ts: the Chronology and the Affidavit outline (unchanged).
- src/lib/case-system/drafts/recordDrafts.ts:271 draftEntries: each moment once. After "Yes, this is right" the record holds the
  confirmed dates too, and T2's Chronology listed the conference and July 2026 twice (live run 49900388546): a court day
  held with its time on an event's day now gives that event its time; a month-only date in an event's month is not added.
- app/cases/[id]/case-file/page.tsx: the Case file's "Steps you recorded" (unchanged).

### Checks
- scripts/verification/verifyStoryEvents.ts 7: no per-event add, saved only from confirmStory.
- scripts/verification/verifyDraftsFromRecord.ts 14: each moment once (fails on the old draftEntries).
- tests/browser/acceptance/small-claims-journeys.spec.ts addStoryEvents: presses "Yes, this is right" and nothing else
  (T1 September 5, T2 February 9, 2027), then the Timeline and the Chronology.

## Owner

src/lib/case-system/caseFile/storyEvents.ts owns which events are kept and how each is saved; CaseTogether.tsx confirmStory
is the one moment they are saved.

## How searched

- `grep -rn "savedEventRequest\|story-event-add\|story-events-add-all\|STORY_EVENTS_COPY" app src tests scripts`.
- `grep -rn "storyEventsSetAside" app src scripts`.
- `grep -rn "Add to my timeline\|Add all to my timeline\|Not right\|On your timeline" app src tests`: the words the person saw.
- `grep -rn "story-confirm-yes\|STORY_CONFIRM_YES" app src tests`: the one confirmation.

## Not covered

- A saved event is changed on the Timeline (CaseTimeline's correction), not on page 2; the table has no delete route, so
  "Remove" applies before "Yes, this is right".
