# Places: the Overview's counts agree with the tabs they open (round of 10 Dec 2026, Part 1.3)

## The fact

How much the Timeline and Documents tabs hold, as the Overview's cards say it. The round: "the Timeline card says "0 steps
recorded" and Documents "0 documents" while the tabs show entries. One owner."

Live check `tests/browser/acceptance/counts-live.spec.ts` on this branch (run 48963586224, T2-like seeded case, 2 PDFs
uploaded on the Documents tab), screenshots read by eye:

- Timeline: the card said "0 steps recorded" while the Timeline tab listed 4 key dates (claim issued Nov 6, served Nov 13,
  defence filed Dec 2, settlement conference Feb 9 2027). REPRODUCED. The card counted only the steps recorded on the
  Timeline (`/api/cases/events`); the tab's first list, "Key dates in your case", is the case record's dates, which the
  card never counted.
- Documents: the card said "2 documents" and the tab listed the 2 uploaded. Both read the same payload
  (`/api/workspace/organisation?view=documents`, `counts.total` and its `dated` / `dateNeeded` lists). NOT REPRODUCED
  with uploads on the Documents tab; the owner's "0 documents" is not explained by this run (see Found, not fixed).

## Every place

### Stored

- The key dates: the case record's `dates` (`src/lib/case-system/caseRecord.ts:111` `readCaseRecord`, from
  `fileDateAnswers` at `:185`).
- The recorded steps: the case's events (`/api/cases/events`).
- The documents: `workspace_documents` (`app/api/workspace/organisation/route.ts:195`), counted at `:313-317`.

### Worked out

- The key dates list: `app/cases/[id]/timeline/page.tsx:41` built its own sorted list from `record.dates` (moved to the
  owner).
- The Timeline card's number: `app/cases/[id]/page.tsx:370-375`, `events.events.length` only.
- The documents count: `app/api/workspace/organisation/route.ts:313-317` (one owner already; the card and the tab read it).

### Shown

- `app/cases/[id]/timeline/page.tsx:50` "Key dates in your case" (the Timeline tab).
- `app/cases/_components/CaseTimeline.tsx:476` "What you have recorded" (the recorded steps, the same events the card
  counts).
- `app/cases/[id]/page.tsx:368-376` the Overview's Timeline card.
- `app/cases/[id]/timeline/page.tsx:105-110` "From your documents, and your deadlines" (CaseWorkspace's timeline view,
  `app/api/workspace/organisation/route.ts:324-400`): the documents with a confirmed date (counted by the documents
  payload's `dated`, which the Overview already loads), the rows of `workspace_timeline_events` (no writer anywhere in
  `app/` or `src/`: read and exported only), and the deadlines, on their own "Deadlines" sub-tab and not counted as
  timeline entries.
- `app/cases/[id]/page.tsx:378-383` the Overview's Documents card (`counts.total`).
- `app/cases/_components/CaseWorkspace.tsx:537` the Documents tab's "N dated, N still need a date" (same payload).

## Owner

- `src/lib/case-system/caseRecord.ts` `keyDatesOf(record)`: the case's key dates, in order, read by the Timeline tab
  and counted by the Overview's card.
- `src/lib/case-system/copy/caseWords.ts` `timelineCountWords`: the card's words, naming each thing the tab lists ("4 key
  dates", "2 dated documents", "1 step recorded"), and the tab's own "Nothing recorded yet" when it lists none (Civil and
  Family record no steps, so "0 steps recorded" misled there).

## How searched

- `grep -rn "record.dates" app src`, `grep -rn "steps recorded\|step recorded\|still need a date" app src`.
- `grep -rnE "\.events\.length|counts\.(total|dated|dateNeeded)" app src`: the card and the Documents tab only.
- The live screenshots of the Overview, Timeline and Documents tabs (run 48963586224).

## Found, not fixed

- The owner's "0 documents" beside listed documents was not reproduced with uploads on the Documents tab. The T2 journey
  may add its 12 PDFs another way (the intake); to be checked on the next full T2 run with the Overview read by eye.
- In the seeded case, the next-step card says the 20 days to file a defence have passed while the case holds "Defence has
  been filed" (December 2, 2026). The seed sets the stage "served and responding" by hand, so this may be the seed; it is
  a stage question, not a count, and is listed for Part 2's T2 check.
