# Places list: fix/one-fact-per-list

## The fact

No list holds the same fact twice (site owner, 30 Dec 2026, R11): a fact may appear once in each role (event, money paid,
amount claimed, evidence, defence reason), never twice in one list. The repeat found: S3's "What happened, in order" held
"Severe windstorm that night" and "Environment Canada issued a wind warning" as two events, the same day, read from the same
story words (saved reading S3 r2, the owner's own live test of 27 Dec 2026, case 5cd2d7a9; and Lane B's run reg1, S3-p2 and
S3-p2yes). They become one event. Every court and side: the story's events are read the same way for each.

The arborist repeat: every saved S3 reading holds the arborist event once in "What happened, in order"; the arborist was
twice in the evidence list (the person, "Arborist TEST Sam Patel ... who inspected the tree", beside his written
assessment). That is fixed by fix/person-never-evidence (personNotAPaper), queued; this branch's check covers it once merged.

## Every place

Stored:
- src/lib/case-system/caseFile/caseFile.ts:163 `readEvents` (the story's checked events, held in the record).
- The saved events (case_events rows, POST /api/cases/events, `savedEventRequest`, storyEvents.ts:347), saved from page 2.

Worked out (one owner):
- src/lib/case-system/caseFile/storyEvents.ts:248 `checkedEvents`: the one place a reading's events are kept. New:
  `sameEventFact` (the test) and the merge of two events that are one fact. 1 place.
- Called once: src/lib/case-system/flow/storyStated.ts:297 (then `withObligationDates`, `withStoryDates`, which add only
  days no event holds, so they add no repeat). flow/flowCaseFile.ts:28 `eventsBySentence` (eventSentences.ts:118) only
  removes a misdated report event; it never splits one.

Shown (each reads the one list, none rebuilds it):
- app/builder/_flow/StoryEvents.tsx:82 page 2 "What happened, in order" (`eventsAsLeft`).
- The saved events: the Timeline, the Chronology, the Affidavit outline and the Case file (caseEventAdapter.ts
  `eventsOldestFirst`).
- src/lib/case-system/caseFile/countedFrom.ts:49, settlementOnce.ts:25 (`eventsAsLeft`), cpaQuestions.ts:50,
  servedPersonally.ts:33 read `readEvents`; none draws a list of its own.

Checked (new): scripts/verification/verifySavedReadings.ts section 13: for every saved story with every reading and with
none, page 2's events, the saved events, the evidence items (`confirmedEvidenceItems`), the people (`readPeople`) and the
parties list hold no fact twice; 13a plants S3's windstorm and wind warning as two events and requires it named.

## How searched

- grep `checkedEvents\b` in src and app: 1 caller (storyStated.ts:297); the rest are comments.
- grep `readEvents` and `eventsAsLeft(` in src and app: the readers above (7 files).
- grep the words the person sees, "What happened, in order": flowCopy.ts:646 (the heading, the one copy), StoryEvents.tsx.
- Ran the page's own pipeline (`withStoryDates(withObligationDates(checkedEvents(...)))`) on every saved reading (12
  stories, 35 readings) and listed every day with two events: 38 such days. `sameEventFact` joins only S3 r2's
  windstorm and wind warning; it keeps T5's "Engine replacement completed" and "Paid $6,850" (work and payment), T3's crew
  and neighbour (different sentences), M-1's estimate given and signed (different sentences) apart.

## Owner

src/lib/case-system/caseFile/storyEvents.ts `checkedEvents` with `sameEventFact`.
