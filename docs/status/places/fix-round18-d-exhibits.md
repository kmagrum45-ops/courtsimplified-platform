# Places list: fix/round18-d-exhibits

## The fact

How a document is named and numbered (owner's round of 18 Dec 2026):

- **A3.** The Chronology and drafts name each document by the person's label and description ("Exhibit 2: Contract with
  Grace Whitfield, June 3, 2026"), never by its type alone ("Exhibit 2: Contract or agreement").
- **D5.** The Communication log names its attached document by exhibit and label ("Exhibit 3: Emails with Grace"), not by
  the file name.
- **D4.** Exhibit numbers are always suggested in date order (T2 got upload order).
- **D6.** "Confirm" disappears after confirming (it still showed on T1's A4 and A5).

## Why (read from the code)

- **A3.** `evidenceRecordOf` named an unlabelled document by its type. **D5.** The log route built its own name (label,
  else file name), and so did the Timeline, the exhibit book, its index and the log's document picker.
- **D4.** A document's own number control started from the numbers in use (`inCurrentNumberOrder`), so each new document
  was offered the next number: upload order.
- **D6.** A picked amount (`chosenAmount`, page state) kept Confirm drawn after Confirm saved it.

## Every place

### Stored (2)

- `workspace_documents.user_label`, `.notes`, `.user_type`, `.exhibit_number`, `.exhibit_suffix`. Read, never written
  here.
- `workspace_communications.document_id`. Unchanged.

### Worked out (5)

- `src/lib/case-system/evidence/evidenceRecord.ts:91` `documentNameOf` (new, the one name): the label, else the first sentence
  of the description, else the type, never the file name. `documentName` (`:97`, new) adds "Exhibit N: ". `evidenceRecordOf` (`:123`) and
  `documentLine` call them. `evidenceDocumentOfRow` carries `notes`.
- `src/lib/case-workspace/exhibitNumbering.ts`: `inCurrentNumberOrder` deleted (its one caller now takes the date-order
  proposal).
- `src/lib/case-workspace/timeline.ts:228` `buildTimeline`: a document's title is its given `name` (was label, else file name).
- `src/lib/case-workspace/exhibitBook.ts:111` `describe`: calls `documentNameOf` (was label, else file name).
- `src/lib/case-system/drafts/recordDrafts.ts:274` `draftEntries`: the Chronology's document title is `documentName` (was its
  own template).

### Shown (7)

- The Communication log entry and the Case file's log step: `app/api/workspace/organisation/route.ts:531` (communications
  view: `names` by `documentName`).
- The exhibits index: `app/api/workspace/organisation/route.ts:561` (`describe` by `documentNameOf`).
- The Timeline tab: `app/api/workspace/organisation/route.ts:483` passes `name` to `buildTimeline`.
- The exhibit book PDF and its numbering names: `app/api/workspace/exhibit-book/route.ts:304` (`nameOf`, the rows' `notes`).
- The log's document picker: `app/cases/_components/CaseWorkspace.tsx:1451` (`documentName`).
- A document's number control: `app/cases/_components/CaseWorkspace.tsx:1595` `ExhibitNumbering` `suggest` (date order, D4).
- The document's Confirm button: `app/cases/_components/CaseWorkspace.tsx:1151` (D6).
- The drafts and the review read the record: `app/api/case/review/route.ts:25` (selects `notes`).

**Count: 2 stored, 5 worked out, 8 shown. All through `documentNameOf` / `documentName`.**

## Owner

- A document's name: `documentNameOf` and `documentName` in `src/lib/case-system/evidence/evidenceRecord.ts`.
- The suggested numbers: `proposeRenumberFromOne` in `src/lib/case-workspace/exhibitNumbering.ts`, for the whole list
  and for one document.

## How searched

- `grep -rn "user_label?.trim() || \|userLabel?.trim() || \|label || document.originalName\|label || row.original"` over
  `app src`: six places, all now call the owner.
- A wider pattern (a label, then `||`, then `original_name`/`originalName` on one line), now a check in
  `test:evidence-record`: it found the Documents tab's own list and details title (three lines in `CaseWorkspace.tsx`).
  They are declared: there the file name tells two uploads apart (the one place a file name is shown, owner 16 Dec 2026).
  Court decisions, named by case name first, are not documents.
- `grep -rn "Exhibit \${"`: `recordDrafts.ts:274` and `evidenceRecord.ts:127`, now `documentName`.
- `grep -rn "inCurrentNumberOrder"`: its one caller and its suite.
- `grep -n "document-confirm"`: one button.

## Checks

- `test:evidence-record` 7: the name's order (label, description, type); "Exhibit 3: Emails with Grace"; no file names a
  document "label, else file name" beyond the declared three.
- `test:workspace-organisation`: one document's suggestion is the date-order proposal (D4); Confirm is gone once a picked
  amount is saved (D6).
- `test:document-suggestions`, `test:communications-recorded`, `test:printable-everywhere`: changed to the new owner.
- Live (evidence spec): "(D4) Number offered in date order", "(D6) Confirm after a picked amount is saved", and "(D5)" on
  the log entry.

## Not fixed here

- The Documents tab's own list and details title keep the file name for an unlabelled upload (declared, above).
- A3's description fallback is not reached by the live run: the live test documents carry labels.
