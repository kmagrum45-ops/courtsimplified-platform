# Places list: fix/evidence-review-context (site owner, round of 15 Dec 2026, A1 follow-up)

## The fact

The case's evidence (the one record, `evidence/evidenceRecord.ts`, #805), as "Check my case file" knows it. The live run
on #805 (run 49613007408, desktop, T1) showed "Check my case file" asking "You mentioned “replaced the transmission for
$4,350”. If you have something that shows this ..." beside the saved "Mechanic's invoice (Invoice or receipt), September
9, 2026". The model was never told which documents the case holds: it read the person's words only, and the check after
it (`documentCovers`, word overlap) missed an invoice whose label and type share no word with the quote.

## Where it is stored (unchanged)

The record: `workspace_documents` and the element map, read by `evidenceRecordOf` (#805). The held days: `heldDays`
(`caseReview.ts caseFileFromMasterResult`).

## Owner

`src/lib/case-system/evidence/evidenceRecord.ts` (`evidenceLines`), unchanged. The review's model call
(`src/lib/case-system/caseReview/caseReviewModel.ts locateCaseReviewFindings`) now gives the model the record's lines and
the days the case holds, as context it may not quote, and its instructions say not to ask for a document for an event one
of them shows, nor for the exact date of one the case holds. `validateCaseReviewOutput` still drops what `documentCovers`
and `roughDateHeld` catch (a second check, never the only one).

## Every place (before -> after)

1. `src/lib/case-system/caseReview/caseReviewModel.ts:139-150` the instructions: nothing about the documents held ->
   "document-mentioned" not for an event a listed document shows; "date-approximate" not when the case holds the day.
2. `src/lib/case-system/caseReview/caseReviewModel.ts:165` the request: the person's words only -> their words, then the
   documents and days the case holds, marked as context, never quoted (a quote must still be in their words:
   `validateCaseReviewOutput` checks each against `caseFileText`, which holds no document line).
3. `tests/browser/acceptance/evidence-live.spec.ts`: it never opened "Exhibit book" (the Documents tab's sections), so
   nothing was numbered -> it opens it; the invoice's amount is saved as the Edit form saves it.

Not changed: the review route and the record (#805); no other AI call reads the evidence record.

## Checks

- `npm run test:evidence-record`: the request carries the record's lines and held days as context, after the person's
  words; the instructions name both; a quote taken from a document line is dropped.
- Live: `live_spec=evidence` on main, desktop and phone, T1 and T2.

## How searched

- `grep -rn "locateCaseReviewFindings\|caseFileText(" app src` (the review route and caseReviewModel.ts only).
- `grep -rn "evidenceRecordOf\|evidenceLines" app src` (the review, the drafts, the Case file page: #805's readers).
- The words: "You mentioned", "If you have something that shows this" (`caseReview.ts renderAiFinding` only).
