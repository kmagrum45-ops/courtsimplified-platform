# Places list: fix/exhibit-number-in-details (round of 15 Dec 2026, G4, first half)

## The fact

A document's exhibit number. Owner, G4: "Exhibit number and evidence links can be set in each document's own details
(today only under Exhibit book and on the results page)." Today the number is set only by the Exhibit book tab's numbering
control; the document's own details panel neither shows it nor sets it. Both sides, every court with the Documents tab.

The second half of G4 (the evidence links, which checklist items a document shows) is NOT in this PR: the links are kept in
the case file's element map (`flow.elementStates`, written by the results page's `recordLinkedDocuments`), which the
Documents tab does not read or write today. It is the next PR.

## Every place

Stored (unchanged):
- `workspace_documents.exhibit_number`, `exhibit_suffix`; written only by `app/api/workspace/exhibit-book/route.ts:392`
  (POST, a numbering the person confirmed; the documents PATCH never writes them).

Worked out (one owner, unchanged):
- `src/lib/case-workspace/exhibitNumbering.ts`: `exhibitLabel` (:91, how a number is written), `proposeInYourOrder`
  (:370), `renumberWarning`, `EXHIBIT_NUMBERING_WORDS` (:421, every word of the control); NEW `placeDocumentAt` and
  `inCurrentNumberOrder` (one document's move, from the numbers in use).
- `app/api/workspace/exhibit-book/route.ts` POST: recomputes the proposal and refuses a stale or unacknowledged one.

Set (one control, two places it is drawn):
- `app/cases/_components/CaseWorkspace.tsx` `ExhibitNumbering` (:1446): the Exhibit book tab (:1599), the whole order.
- NEW: the same control in one-document mode in the document's details panel (`DetailPanel`): its number is chosen,
  the others keep their order; the same preview, warning, tick and confirm, the same route.

Shown:
- `app/cases/_components/CaseWorkspace.tsx:511` the documents list's Exhibit column: wrote the number its own way
  (`${number}${suffix}`), now `exhibitLabel`.
- NEW: the details panel's "Exhibit number" line, by `exhibitLabel`.
- Unchanged, already through `exhibitLabel`: `src/lib/case-system/evidence/evidenceRecord.ts:104` (Check my case file, the
  drafts, the results page's document names), `src/lib/case-workspace/timeline.ts:249`, `src/lib/case-workspace/exhibitBook.ts:306`
  (the book's index), the exhibit-book route's own messages (:358, :364 write `${number}${suffix}` inside the route's
  refusal text; left, they are the route's words about the same label).
- Read only, not shown as a number by the screen: `app/cases/[id]/case-file/page.tsx:50` (type),
  `app/api/case/review/route.ts:25`, `app/api/workspace/organisation/route.ts`, `app/api/workspace/documents/route.ts:69`.
- Not this fact: `src/lib/case-system/civilCaseFileCatalogEngine.ts:63`, `civilEvidenceEngine.ts:112`,
  `types/civil-case.ts:109` (the older civil engine's own string field).

Check:
- `scripts/verification/verifyWorkspaceOrganisation.ts` 5b (`test:workspace-organisation`): `placeDocumentAt` moves one
  document and keeps the others' order, `inCurrentNumberOrder` starts from the numbers in use, the details panel draws
  `ExhibitNumbering` with the document's id, a new pick clears the tick, the others it changes are named, no screen writes a
  number its own way, and no screen copies the new words.
- `tests/browser/acceptance/evidence-live.spec.ts`: a document's number set in its own details, seen in the list.

## Owner

`EXHIBIT_NUMBERING_WORDS`, `exhibitLabel` and `proposeInYourOrder` in `src/lib/case-workspace/exhibitNumbering.ts`; the
exhibit-book route's POST writes. The details panel adds no second way to write a number.

## How searched

- `git grep -n "exhibitNumber\|exhibit_number\|exhibitLabel(\|ExhibitNumbering"` in app and src (the list above).
- The words: "Exhibit", "exhibit number" in `app/cases/_components/CaseWorkspace.tsx`.
