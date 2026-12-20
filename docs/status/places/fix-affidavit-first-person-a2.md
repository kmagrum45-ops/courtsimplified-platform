# Places: the affidavit outline's "What happened" (A2)

## The fact

The numbered statements of the Drafts tab's affidavit outline. Site owner, round of 18 Dec 2026, A2: "Affidavit outline:
first person throughout ("I was handed the claim…", not "Claim handed to you"); "What happened" includes the confirmed
events AND the dated documents; fix garbled lines (T2: "Received from TEST Grace Whitfield by email Grace emailed…")."

Courts: every court the Drafts tab serves (the outline is the same builder for Small Claims, Civil and Family; the record
dates part is Small Claims').

Causes (read in the code):
- `src/lib/case-system/drafts/caseDrafts.ts:232` wrote each statement as `${title} ${detail}`: a log entry's headline
  ("Received from TEST Grace Whitfield by email") and its summary ("Grace emailed …") ran together with a space.
- The titles are labels, not statements: a story event's label is the reading's ("Claim handed to you"), a record date's is
  its fact label ("Day you got the papers"), a log entry's is its headline. Each story event keeps the story's own
  sentence it was read from (case_events.narrative_basis), which is in the first person: never used by the outline.
- `src/lib/case-system/drafts/recordDrafts.ts:304` built the outline from the timeline alone (`given.timeline`), while the
  Chronology uses `draftEntries` (the timeline, the dated documents and the record's dates).

## Every place

Stored (unchanged): case_events.narrative_basis (the story's sentence of a confirmed event); the log's direction, method,
other party and summary (communication_log); the record dates' story quote (slot source).

Worked out:
- `src/lib/case-system/drafts/caseDrafts.ts:176` TimelineEntry gains `said` (the person's own words for what happened, in
  the first person); `affidavitStatement` (new, the one rule): `said`, else the title and detail joined with ": ";
  `affidavitOutlineDraft:229` numbers those.
- `src/lib/case-workspace/communicationLog.ts:146` communicationTimeline: each entry's `said` ("I received this from TEST
  Grace Whitfield by email: …"), from the new `firstPersonLine` beside the headline it restates (`toEntry:103`).
- `src/lib/case-system/drafts/recordDrafts.ts:120` recordDates: `said` is the story's sentence when it gave the date, else
  the fact's first-person words (`src/lib/case-system/copy/flowCopy.ts:252` AFFIDAVIT_SAYS, the one copy) where the label is in the second person.
- `src/lib/case-system/drafts/recordDrafts.ts:302` affidavitOutlineOfRecord: built from `draftEntries` (events, dated
  documents, record dates, log entries), as the Chronology.

Shown on: `app/cases/[id]/drafts/page.tsx:261` and `:374` (the affidavit outline). The page builds each event's entry
(`:121`) and now passes its `narrative_basis` as `said`.

Not this fact: the Chronology and "Your story" (they show the title and detail as before; `said` is the affidavit's).

## Owner

`caseDrafts.ts affidavitStatement` is the one rule for an outline statement; each source gives its first-person words
from its own owner (the event's stored sentence, communicationLog.ts, recordDrafts.ts recordDates).

## How searched

- `git grep "affidavitOutlineDraft\|affidavitOutlineOfRecord\|communicationTimeline("` over app, src, scripts: the drafts
  page (`:133`, `:261`, `:374`), recordDrafts.ts, and suites verifyCaseDrafts.ts, verifyDraftsFromRecord.ts,
  verifyCommunicationsRecorded.ts.
- `git grep "narrative_basis"` over app and src: storyEvents.ts, caseEventAdapter.ts (the select includes it),
  caseEventCandidates.ts, the events route.
- The words on screen ("What happened", "Affidavit outline"): caseDrafts.ts only.

## Added: BIG TEST 1, item 8e (20 Dec 2026)

Owner's round "BIG TEST 1" of 19 Dec 2026, item 8: "Affidavit outline: each line is "<date>: <title>." then the details as
a separate sentence; never run together." The one place a statement is written is `src/lib/case-system/drafts/caseDrafts.ts`
affidavitStatement (read by affidavitOutlineDraft, the outline's only builder, and so by affidavitOutlineOfRecord and the
Drafts tab). A title and its details were joined with a colon ("Patio finished: Grace walked it with me"); now the title is
its own sentence and the details a separate one ("Patio finished. Grace walked it with me."). A statement held in the
person's own first-person words (A2) stays that one sentence: the title there is a headline that speaks to the person
("Claim handed to you"), which A2 keeps out of a first-person statement. Searched: `grep -rn "affidavitStatement"` (the
function, its one caller, two comments) and `grep -rn ": \${detail}"` (no other affidavit line).
