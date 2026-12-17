# Places list: fix/document-amount-dollars (round of 15 Dec 2026, G2)

## The fact

How a document's saved amount is written on screen. Owner, G2: "Amounts show as '$9,800' everywhere (they showed '9800'
after saving)." The amount is stored as the text saved from the Documents panel ("9800"); its details showed that text as
stored, and Edit opened with the bare number. All courts, both sides (the Documents panel is the same for every case).

## Every place

Stored (one):
- `case_evidence_documents.amount` (text), written by the documents PATCH (`app/api/workspace/organisation/route.ts:348`)
  from the panel's Confirm or Edit. Unchanged: the number is still saved as read by `amountNumber`.

Worked out (one owner, unchanged):
- `src/lib/case-system/format/recordedAmount.ts:141` `formatRecordedAmount`: "9800" -> "$9,800"; text it cannot read
  as a plain number is shown as typed.

Shown:
- `app/cases/_components/CaseWorkspace.tsx:920` the document's details, "Amount": now `formatRecordedAmount`.
- `app/cases/_components/CaseWorkspace.tsx:819` the Edit box opens with the saved amount, or the suggested one, as
  `formatRecordedAmount` writes it ("$9,800"); `amountNumber` reads that back to the same number when saved.
- Not changed, by design: `app/cases/_components/CaseWorkspace.tsx:710-711`, a suggestion's own words from the document
  (a quote of what was read, shown before it is confirmed).
- Not a document amount: `src/lib/case-system/evidence/evidenceRecord.ts:97` turns it into a number for the drafts'
  matching (never shown); `src/lib/case-system/drafts/recordDrafts.ts:152` is the claim amount, already
  `formatRecordedAmount`.

Check:
- `scripts/verification/verifyDocumentSuggestions.ts`: the details and the Edit box write the amount with
  `formatRecordedAmount`, and no `{document.amount` is drawn raw.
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
- The words: "Amount" in the document details (`<dt>` at CaseWorkspace.tsx:919).
