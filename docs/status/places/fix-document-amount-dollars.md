# Places list: fix/document-amount-dollars (round of 15 Dec 2026, G2)

## The fact

How a document's saved amount is written on screen. Owner, G2: "Amounts show as '$9,800' everywhere (they showed '9800'
after saving)." The amount is stored as the text saved from the Documents panel ("9800"); its details showed that text as
stored, and Edit opened with the bare number. All courts, both sides (the Documents panel is the same for every case).

## Every place

Stored (one):
- `workspace_documents.amount`, `numeric(12, 2)` (`supabase/migrations/20260927090000_case_workspace_documents.sql:111`),
  written by the documents PATCH (`app/api/workspace/documents/route.ts:439`) from the panel's Confirm or Edit. Unchanged.
  The database returns it as a JSON number (9800), which the organisation route hands to the panel as it is
  (`app/api/workspace/organisation/route.ts:349`). Its row type said `string | null`; now `number | string | null`
  (`:95`), and the panel's document type too (`app/cases/_components/CaseWorkspace.tsx:104`). The first live runs
  (50093718536, 50093741100) showed the amount as "" because the formatter read only text.

Worked out (one owner):
- `src/lib/case-system/format/recordedAmount.ts:141` `formatRecordedAmount`: "9800" -> "$9,800"; text it cannot read
  as a plain number is shown as typed. Now a saved number too (`:146`): 9800 -> "$9,800" (it returned "" for any
  number). Every one of its 18 callers gets the same: none passes a number on purpose to get "".

Shown:
- `app/cases/_components/CaseWorkspace.tsx:921` the document's details, "Amount": now `formatRecordedAmount`.
- `app/cases/_components/CaseWorkspace.tsx:820` the Edit box opens with the saved amount, or the suggested one, as
  `formatRecordedAmount` writes it ("$9,800"); `amountNumber` reads that back to the same number when saved.
- Not changed, by design: `app/cases/_components/CaseWorkspace.tsx:710-711`, a suggestion's own words from the document
  (a quote of what was read, shown before it is confirmed).
- Not a document amount: `src/lib/case-system/evidence/evidenceRecord.ts:97` turns it into a number for the drafts'
  matching (never shown); `src/lib/case-system/drafts/recordDrafts.ts:152` is the claim amount, already
  `formatRecordedAmount`.

Check:
- `scripts/verification/verifyDocumentSuggestions.ts`: the details and the Edit box write the amount with
  `formatRecordedAmount`, and no `{document.amount` is drawn raw; a saved amount as the database returns it (a number)
  shows as dollars and reads back to the same number (fails without the formatter change).
- `tests/browser/acceptance/evidence-live.spec.ts` (live, T1): an invoice saying "$9800" is uploaded on the Documents
  tab, its suggested amount confirmed with the panel's Confirm; the details must show "$9,800" and the Edit box open
  with "$9,800".

## Owner

`formatRecordedAmount` in `src/lib/case-system/format/recordedAmount.ts`.

## How searched

- `git grep -n "doc\w*\.amount\|document\.amount\|entry\.amount\|item\.amount\|row\.amount"` in app and src: 9 hits
  (CaseWorkspace x3, the organisation route x2, evidenceRecord x2, documentSuggestions, and none else).
- `git grep -n "{[a-zA-Z.?]*\.amount}\|amount ??"` in app: fees (all under $1,000: largest $859), the claim amount
  (already formatted) and CaseWorkspace.tsx:920.
- `git grep -n "formatRecordedAmount("` in app and src: 18 callers.
- The live run's page snapshot (error-context.md of 50093718536): the details' "Amount" row was an empty definition, not
  "None recorded", so the amount was saved and the formatter wrote "".
- The words: "Amount" in the document details (`<dt>` at CaseWorkspace.tsx:919).
