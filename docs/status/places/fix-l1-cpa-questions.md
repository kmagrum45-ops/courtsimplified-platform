# Places list: the start date in writing, and the letter that cancels (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

## The fact

- Item 5: "Never invent a source or a fact ... Because it matters in law (CPA 2002 s. 26(1)(b) ... s. 26(2) if not
  specified), ASK: 'Was the October 1 start date written in the quote?' (yes / no / I'm not sure)."
- Item 6: "Laura never said she cancelled. ASK whether her November 10 letter said she was cancelling the agreement; the proof
  for cancelling is that letter (if yes), not the texts. The November 10 letter is proof of the demand for the refund, never
  proof of the agreement. Each document's purpose comes from what the story says it is."

Courts and sides: Small Claims, the consumer bringing a claim in a kind whose checklist carries CPA s. 26 (the deposit and
contractor kinds); the person sued is never asked. Seen on L-1.

Two facts, each held once, as the answer to its own page-1 question (the record's answers by question id, as every fact with
no slot: missingFacts.ts flowQuestions):
- `startDateWritten` ("sc-start-date-in-writing"): whether the work's start day the story gives was written in the
  agreement. Asked only when the story gives a start day (the code's work-due event) and a written agreement, and the start
  day's own sentence does not already name the agreement (then the story answers it: obligationDates.ts agreementOf).
- `letterCancelled` ("sc-letter-cancelled"): whether the person's own dated letter or email said they were cancelling.
  Asked only when the kind's checklist has a cancellation item, the evidence the story gives holds a dated letter or email,
  and the story never says "cancel" (then the story answers it).

## Every place

**Stored:** `sections.answers` by question id and `unknownQuestions` (read as `file.answers` / `file.unknownQuestions`,
[src/lib/case-system/caseFile/caseFile.ts](src/lib/case-system/caseFile/caseFile.ts)); no slot, no second store.

**Worked out (one owner, new):** [src/lib/case-system/caseFile/cpaQuestions.ts](src/lib/case-system/caseFile/cpaQuestions.ts):
whether each question applies to the kind, the start day and the paper, the letter, whether the story already answers, the
question's words, and the answer as read.

**Registered (the existing fact tables, each one line, as estimateExceeded):**
- [src/lib/case-system/caseFile/missingFacts.ts](src/lib/case-system/caseFile/missingFacts.ts) FLOW_QUESTIONS and flowQuestions (when page 1 asks, and its words).
- [src/lib/case-system/caseFile/factRegistry.ts](src/lib/case-system/caseFile/factRegistry.ts) (whom: the consumer bringing it, a kind with s. 26).
- [src/lib/case-system/caseFile/factsOfQuestion.ts](src/lib/case-system/caseFile/factsOfQuestion.ts), [factRecord.ts](src/lib/case-system/caseFile/factRecord.ts), [factTypes.ts](src/lib/case-system/caseFile/factTypes.ts), [factMeanings.ts](src/lib/case-system/caseFile/factMeanings.ts), [factPlaces.ts](src/lib/case-system/caseFile/factPlaces.ts), [reviewGroups.ts](src/lib/case-system/caseFile/reviewGroups.ts), [pageOneReading.ts](src/lib/case-system/caseFile/pageOneReading.ts) (a new "code" answer: the story's own words, read by code).
- [src/lib/case-system/intake/questionBank.ts](src/lib/case-system/intake/questionBank.ts) (the two questions).

**Used (item 6, which evidence proves the cancellation):** [src/lib/case-system/results/evidenceCovers.ts](src/lib/case-system/results/evidenceCovers.ts)
`evidenceLinksOf`: a checklist item whose name says the agreement was cancelled takes only evidence whose own words say
cancel, or the letter the person said cancelled (Yes); [src/lib/case-system/results/scResults.ts](src/lib/case-system/results/scResults.ts) passes the answer.

**Shown:** page 1's questions (CaseQuestions.tsx, through FLOW_QUESTIONS, no change of its own); page 2 "Your case,
together" (the answer as a confirmed line, through reviewGroups); the Overview's checklist "covered by" list and the
Documents page's "Shows" line (both read evidenceLinksOf through scResults); the preparation bar (caseCheck.ts, through the
same links).

**By file:line (bundle 2's tree; 22 places):**
- src/lib/case-system/caseFile/cpaQuestions.ts:22-23 (the two question ids), :79 asksStartInWriting, :85 asksLetterCancelled, :91 startInWritingWords, :96 letterCancelledWords, :102 answerOf, :108 cancellingLetterOf (owner).
- src/lib/case-system/caseFile/missingFacts.ts:232-233 (FLOW_QUESTIONS rows), :291-292 (when page 1 asks).
- src/lib/case-system/caseFile/factRegistry.ts:118-119.
- src/lib/case-system/caseFile/factsOfQuestion.ts:27-28, :193-194.
- src/lib/case-system/caseFile/factRecord.ts:48 (FACT_IDS).
- src/lib/case-system/caseFile/factTypes.ts:100-101.
- src/lib/case-system/caseFile/factMeanings.ts:64-65.
- src/lib/case-system/caseFile/factPlaces.ts:214-215.
- src/lib/case-system/caseFile/reviewGroups.ts:18.
- src/lib/case-system/caseFile/pageOneReading.ts:60-61 (the "code" route).
- src/lib/case-system/intake/questionBank.ts:745, :760.
- src/lib/case-system/results/evidenceCovers.ts:123 evidenceLinksOf, :139 (the cancellation item takes only the cancelling letter).
- src/lib/case-system/results/scResults.ts:25, :392 (passes cancellingLetterOf).

## How searched

- `grep -rn "estimateExceeded\|ESTIMATE_QUESTION"` over src and scripts/verification (every table a page-1 yes/no fact is in:
  the list above).
- `grep -rn "evidenceLinksOf("` (one caller, scResults.ts:384) and `grep -rn "cancel"` in evidenceCovers.ts (none before).
- The words on screen: "The work did not start, and the agreement was cancelled" (sc-goods-and-services-1.ts, the kind's own
  item; not changed), "The cancellation notice".

## Owner

cpaQuestions.ts for both facts; evidenceLinksOf for which item a piece of evidence proves.
