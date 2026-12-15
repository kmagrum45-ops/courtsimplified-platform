# Places list: fix/evidence-one-record (site owner, round of 15 Dec 2026, A1)

## The fact

The case's evidence: the documents saved to the case with the details the person confirmed (what it is, its date or
range, its exhibit number), the checklist items each is linked to, the items they said "I have this" for, and what they
told us they have in their own words. Owner's Chrome tests of 15 Dec 2026: "Check my case file" said "No evidence is
recorded in your case file yet" with 5 (T1) and 7 (T2) documents uploaded, dated, numbered and linked, then asked for
proof of things those documents show, and asked T2 for the exact date of "in July" with July 20, 2026 saved; the Form 7A
draft said "Evidence to review: Nothing listed yet".

## Where it is stored (unchanged)

- The documents: table `workspace_documents` (`user_label`, `user_type`, `user_date`, `user_date_precision`,
  `user_date_end`, `exhibit_number`, `exhibit_suffix`, `amount`), read by `app/api/workspace/organisation/route.ts`
  (view=documents, `shape`) and `app/api/workspace/documents/route.ts` (GET).
- The links and "I have this": the case's element map, `flow.elementStates` (`ElementRecord.state`, `documentIds`),
  read into the case file as `file.elementStates` (`caseFile.ts:588-593`); written by
  `intake/depth/elementStateMap.ts` (`recordLinkedDocuments`, `recordCannotProvide`, ...).
- The person's own words: the `evidence` fact (`file.evidence`).

## Owner

`src/lib/case-system/evidence/evidenceRecord.ts` (new): `evidenceRecordOf(file, documents)` gives the one record;
`evidenceLines`, `documentLine`, `hasRecordedEvidence`, `documentCovers`, `roughDateHeld` read it. A document is named by
its label, else its type, never its file name.

## Every place it is read (before -> after)

- "Check my case file" (the review, shown inside "Things to sort out" on the case page, `CaseReviewPanel`):
  - `src/lib/case-system/caseReview/caseReview.ts:166` `no-evidence-recorded` read `file.evidenceText` only (the typed
    answer) -> reads the record (`hasRecordedEvidence`).
  - `src/lib/case-system/caseReview/caseReviewModel.ts` `validateCaseReviewOutput`: a `document-mentioned` finding a
    document covers is dropped (`documentCovers`); a `date-approximate` finding whose month the case holds as a day is
    dropped (`roughDateHeld`; the days: the case file's date facts and the documents' dates).
  - `app/api/case/review/route.ts:48`: loads the case's documents (same columns and filters as the documents list) and
    passes them.
- The Form 7A draft: `src/lib/case-system/drafts/recordDrafts.ts:104-110` "Evidence to review" read
  `intake.evidence` (the old intake copy) -> `evidenceLines`.
- The "Your story" draft: `recordDrafts.ts:118-123` "What you have to show it" read `intake.evidence` -> `evidenceLines`.
- The drafts page: `app/cases/[id]/drafts/page.tsx:105-133` already loads the documents list; passes it to the drafts.
- The Case file page: `app/cases/[id]/case-file/page.tsx:259-282` lists the documents (its own lines) -> each line from
  `documentLine` (label, type, date, exhibit, linked items).
- "Things to sort out" (`app/cases/[id]/page.tsx:186-207`): its lines are the timeline's inconsistencies and the
  documents' counts (no date; none saved), from the same documents list; its evidence finding is the review's (above).
  Unchanged.
- The Exhibit book (`app/api/workspace/exhibit-book/route.ts`, `src/lib/case-workspace/exhibitBook.ts`): reads the same
  table rows and their confirmed label, date and exhibit number. Unchanged here; the linked items on its index are
  item D2 (the Case file) / A2.

Not in this item (their own items in the round): the chronology and affidavit outline (A2), the person being sued's
checklist (A4).

## Checks

- `scripts/verification/verifyEvidenceRecord.ts` (new, `test:evidence-record`): the record from synthetic documents and
  element maps; the review's no-evidence finding absent with a document, an "I have this" or the person's words; a
  covered document-mentioned finding dropped and an uncovered one kept; "in July" dropped with July 20 held and kept
  without; the 7A draft lists the documents by label and exhibit, never a file name; the source reads (every reader
  calls the owner, no reader reads `intake.evidence` for the drafts).

## How searched

- The words on screen: `grep -rn "No evidence is recorded\|Evidence to review\|Things to sort out\|Exhibit book"`.
- `grep -rn "caseFileFromMasterResult\|evidenceText" app src`: the review route, caseReviewModel, the intake question
  bank, civil engines (not Small Claims readers of this record).
- `grep -rn "documentIds\|linkedDocuments" src app`: elementStateMap.ts, scResults.ts (`linkedFor`, `linkedNow`,
  `linkedCount`), ResultsBlocks.tsx (writes the links), analyse route.
- `grep -rln 'from("workspace_documents")' app src`: 9 routes; the readers of the confirmed details for a person are the
  organisation route and the documents route (the rest read one document, write, or build the exhibit book).
- `grep -n "intake.evidence\|given.intake" src/lib/case-system/drafts/recordDrafts.ts`.
