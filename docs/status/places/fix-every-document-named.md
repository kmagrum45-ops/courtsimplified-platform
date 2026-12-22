# Places: "Evidence you have" holds every document the story names (owner's fix list of 22 Dec 2026, item 6c)

## The fact

The case's `evidence` fact, "Evidence you have" (`copy/factLabels.ts:43`): what the person has to show their case, read
from the story. Site owner, item 6 (c): "\"Your evidence\" lists every document or record the story names (T5: estimate,
invoice and card record, tow receipt, rental receipt, diagnosis and engine invoice, demand letter and Canada Post record,
Kevin's Oct 26 email)." T5's page 2 (run 50957001914, task A item 10) held one sentence, the demand letter.

A rule for every story and every court that reads the story (the Small Claims flow; Civil and Family hold the person's own
typed answer, unchanged).

## Why it held one sentence (the cause, in code)

- The reading asks for `evidence` as ONE words fact, "as one list in the story's order" (`readingStated.ts:57`, E2 of
  15 Dec 2026, #841).
- The reading writes sentence numbers, and code puts back one stretch of the story as the quote: "one sentence, or a run
  of at most three in a row ... otherwise the first" (`understandCase.ts withSentenceQuotes`, 21 Dec 2026). T5's documents
  are in sentences 7 to 15, so the quote was the first of them only, and the list could hold only what that one sentence
  says.
- `checkedStated` refuses a second entry of a fact ("fact already read", `readingStated.ts:912`), so the reading could not
  give the items one by one either.

## Every place

### Stored

- The record's `evidence` slot (`caseFile.ts`, `slotFacts.ts:8`): value (a string, or a list), source `{kind: "story",
  quote}`, `confirmed`. Written by `flow/storyStated.ts withStoryStated` (`:261-277`, the loop over the stated facts).
- `record.readStated.evidence` (the checked reading's kept facts, `storyStated.ts:220` and `:243`).
- Saved with the case in its record (no column of its own).

### Worked out

1. `caseFile/readingStated.ts:57` READ_FACTS.evidence.means: what the reading is asked for. **Changed: one entry for each
   piece, each with the sentence that names it.**
2. `understanding/understandCase.ts withSentenceQuotes`: the quote of each entry (unchanged; each item now has its own).
3. `understanding/understandCase.ts statedEntries`: at most 60 entries. **Changed to 80**, so a story with many documents
   does not push other facts out.
4. `caseFile/readingStated.ts checkedStated` (`:845`): each entry checked (quote in the story, value in the quote, not the
   opposite of its line). **Changed: `evidence` may come more than once; each entry is checked on its own; the same item
   twice is refused; at most 12.**
5. `caseFile/readingStated.ts heldValueOf` (`:577`): each item's held words (unchanged).
6. `flow/storyStated.ts withStoryStated` (`:220`): the kept facts by id. **Changed: the kept evidence items are held as one
   value, in the story's order, joined with "; ", with the first item's quote as its source. One fact, stored once.**
7. `caseFile/storyFacts.ts:282 evidenceIn` via `storyReader.ts:235` (the rules reader, Small Claims): the first "I have"
   sentence. Used only where the reading kept no evidence (`storyStated.ts storyReadOf`: the reading wins). Unchanged;
   no new pattern (owner's design of 10 Dec 2026).

### Shown (all read the one slot, unchanged)

- Page 2, "Your case, together", group "Your evidence" (`app/builder/_flow/CaseTogether.tsx:335`, `reviewIn("evidence")`).
- The case page's facts list, "Evidence you have" (`app/cases/_components/CaseFilePanel.tsx`).
- The evidence record's `told` (`evidence/evidenceRecord.ts:79`), read by "Check my case file" (`caseReview.ts:178`,
  `caseReviewModel.ts:111`, `:161`), the drafts (`drafts/recordDrafts.ts`) and "Things to sort out".
- Family's start values (`caseFile.ts:1433`).
- `caseFile/storyLines.ts:124` (an extra line joins the slot holding the same sentence: a list is no one sentence, so it
  joins nothing).

## How searched

`git grep -n -E "(record|file|next|read|readStated|merged|kept)\??\.evidence\b|\"evidence\""` over src and app (34 lines,
the old Civil and Family analyse routes and masterCase types are other stores of a typed answer, not this slot);
`git grep -n "evidenceIn"`; `git grep -n "checkedStated("` (2: the definition and `storyStated.ts:218`); the words
"Evidence you have" and "Your evidence" (`factLabels.ts:43`, `flowCopy.ts:473`, `storyLines.ts:47`, `intakeReview.ts:72`,
and the Civil and Family intake boxes, which are the person's own answer).

## Owner

`checkedStated` decides which items are kept; `withStoryStated` holds them in the one `evidence` slot. Every screen reads
the slot.

## Check

`test:reading-stated` check 33 (T5's nine pieces, each with its own sentence): every piece kept; the same piece twice kept
once; a piece not in its sentence refused; at most 12; through `withStoryStated` the one slot holds all nine in the story's
order, from the story, not yet confirmed. On the old code 7 of its 9 checks fail.
