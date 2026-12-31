# Places list: fix/record-amount-from-case-file

## The fact

The amount the person claims, as the case file holds it. When the story names a part without a figure ("what I paid to
replace my TV") and the person gives the figure on page 1, the case file holds the total as the sum of the parts
(caseFile.ts step 11a', amounts.ts claimPartsTotalOf: M-1's $1,959.99). The case record (caseRecord.ts readCaseRecord)
took its amount from the older intake copy (amountNotes.ts recordedAmountOf) unless the person had used "Change", so it
never saw that sum. The strategy step, the law assistant and the case page's recorded amount read the record, so they
missed the page-1 answer. Lane B, run reg2b, M-1 step 23: the strategy wrote "Your claimed principal is $1,060 plus what
you paid to replace your TV". Every other page showed $899.99 and $1,959.99. The builder page passed the intake copy
the same way.

The same fault was fixed for `storedIntakeValues` on 6 Nov (Chrome check of #544, F1: its comment). `readCaseRecord` and
the builder page were not changed then.

Every court and side: the record is read for Small Claims, Civil and Family alike. The person being sued is never asked
the amount (factRegistry.ts), so their slot is usually not answered and the intake copy still serves, as before.

## Every place

Stored:
1. The case file's amount slot: `src/lib/case-system/caseFile/caseFile.ts:726` (sum of parts, step 11a'), read with
   `heldWordsOf` (`src/lib/case-system/caseFile/caseFileOfMaster.ts:54`). The one owner.
2. The intake copy: `src/lib/case-system/amountNotes.ts:97` `recordedAmountOf` (extra.amountClaimed, civilInput.amountClaimed,
   the "Amount claimed or disputed:" line). A fallback for a case whose file holds no amount.

Worked out, held words or the copy (3 places, one helper after this change):
3. `src/lib/case-system/caseRecord.ts:124,156` `readCaseRecord` amount: used `changedWords` (Change only). Now reads the
   held words.
4. `src/lib/case-system/caseRecord.ts:238` `storedIntakeValues` `latestOf` (amount, wants, urgent): already held words
   first (6 Nov). Now calls the same helper, with no change in behaviour.
5. `app/builder/page.tsx:2263` `recordedAmount={recordedAmountOf(caseData)}`: the intake copy only. Now reads the held words.

Shown or sent (readers of the record's amount, 6):
6. `src/lib/case-system/caseRecord.ts:282` `caseFactsText`, the "Amount:" line sent to the AI by
   `app/api/case/strategy/route.ts:80` (strategy) and `app/api/assistant/law/route.ts:126` (law assistant).
7. `app/cases/[id]/page.tsx:363` `recordedAmount={record.amount}` (the step panel's amount note, StageAnswerPanel.tsx:1793,
   and the stage answer's amount, StageAnswerPanel.tsx:600).
8. `src/lib/case-system/forms/applicabilitySuggestions.ts:134,160` (form applicability: the amount and "You recorded an
   amount").
9. `app/builder/page.tsx:2263` to StageAnswerPanel (same props as 7).

Not changed (they read the case file's amount already): page 2's review lines, the case page's OwnClaimCard and
ResultsBlocks (`shownFile`), Form 7A (`formContextOfFile`), the Case file tab, the checklist. Lane B saw $1,959.99 on all of them.

## How searched

- `grep -rn "recordedAmountOf"` over src and app: amountNotes.ts:97 (the function), caseRecord.ts:156, builder/page.tsx:2263.
- `grep -rn "record\.amount\b"` over src and app, less `file.amount`, `amountAgainst` and `amountFromStory`:
  applicabilitySuggestions.ts:134,160 and cases/[id]/page.tsx:363.
- `grep -rn "readCaseRecord"`: stepDeadlines.ts, caseStep.ts, applicabilitySuggestions.ts, api/assistant/law,
  api/case/strategy, api/cases/form-applicability, api/workspace/documents/decision-help, api/workspace/exhibit-book,
  cases/[id]/layout.tsx. Of these, only caseFactsText's callers and applicabilitySuggestions read `.amount`.
- `grep -rn "caseFactsText("`: strategy route and law route.
- `grep -rn "recordedAmount"` in app: the two page props, StageAnswerPanel's two props, and the format helpers.
- The words on screen: "plus what you paid" is the AI's own wording in the strategy answer, not a site string (no match in src or app).

## Owner

`heldWordsOr(file, fact, copy)` (caseFileOfMaster.ts, beside `heldWordsOf`): the case file's words for the fact whenever
the file holds any (an answer, a removal, "not sure"), else the copy. Places 3, 4 and 5 call it; the inline versions are
deleted. Guard: test:amount-one-owner section 6 asserts that the record built from a saved case with the TV answered says
$1,959.99 in the AI's facts text, and that no reader of the record's amount takes `recordedAmountOf` without the helper.
