# Places list: fix/value-contradicts-quote

## The fact

A story value must not say the opposite of its own line (owner's round of 15 Dec 2026, E1). In T1, "What was paid" held "The seller has not paid the requested $4,500" (what was NOT paid). The grounding check refuses a value when the value or its quote names the line's act only in the negative (not / never / unpaid / refused).

The lines whose label names an act:

- "What was paid" (`paymentHistory`) and "Amount paid" (`amountPaid`): the act is paying.
- "Evidence you have" (`evidence`): the act is having it.

This applies in every court and to both sides. The reading (understandCase.ts) is the one source of these values for page 2 and every page after it: `paymentHistory` and `amountPaid` are reading-only (storyStated.ts:72 `READING_ONLY_FACTS`).

## Every place

### Stored (2)

- `src/lib/case-system/caseFile/caseFile.ts:109`: `storyStated` (the extras `paymentHistory` and `amountPaid`), set at `src/lib/case-system/flow/storyStated.ts:283`.
- `readStated` (the kept reading entries, `evidence` among them), set in `withStoryStated` (storyStated.ts:202) from `checkedStated`'s kept list.

### Worked out (1, the one owner)

- `src/lib/case-system/caseFile/readingStated.ts:574` `checkedStated`: every reading entry is kept or refused here. This is the one owner. The new refusal goes here, so every page gets it.

### Shown (5, all reading the stored values above; none re-reads the story for these lines)

- Page 2 "Your case, together", the "What we have" lines: `src/lib/case-system/caseFile/storyLines.ts:117` (`reviewLines`).
- Page 1's missing facts: `src/lib/case-system/caseFile/missingFacts.ts:187`, `:268`.
- The flow answers (the questions pages): `src/lib/case-system/caseFile/flowAnswers.ts:15`, `:180`, `:184`.
- The amounts (amount paid toward it): `src/lib/case-system/caseFile/amounts.ts:57`, `:67`, `:68`.
- The case page's Case file panel: `app/cases/_components/CaseFilePanel.tsx:97`.

Count: 2 stored, 1 worked out, 5 shown (10 lines).

## Owner

`checkedStated` (readingStated.ts). Nothing else decides whether a reading's value is kept, so no screen keeps its own copy of this check.

## How searched

- `grep -rn "checkedStated"` across src, app and scripts: callers are caseFile.ts, storyOffers.ts, dates.ts, storyStated.ts, otherPartySuggestion.ts and understandCase.ts, all through the one function.
- `grep -rn "paymentHistory\|amountPaid"` across src and app: the regex reader `storyReader.ts:100` `paymentHistoryOf` exists, but `paymentHistory` is in `READING_ONLY_FACTS` (storyStated.ts:72), so `storyReadOf` drops the pattern reader's value. The older intelligence engine fields (`smallClaimsIntelligenceEngine.ts`, `app/api/small-claims/analyze`) are the old intake's form fields, not the reading.
- The words on screen: `grep -rn "What was paid"` finds only `flowCopy.ts:57` `UNDERSTOOD_EXTRA_LABELS`. Its readers are listed above.
