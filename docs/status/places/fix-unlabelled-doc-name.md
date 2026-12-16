# Places list: the claim-number suggestion names an unlabelled document (fix/unlabelled-doc-name)

Owner, 16 Dec 2026: "Claim-number suggestion from an unlabelled document: 'an uploaded document not labelled yet
(C1-claim-against-you.pdf)'; the file name is allowed here only."

## The fact

The name of the document a claim number was read from, shown with the suggestion under page 1's claim-number question,
when the person has given that document neither a label nor a type.

## Every place

### Stored

- The document row: `workspace_documents.user_label`, `user_type`, `original_name`. Not changed.

### Worked out (2)

| Place | file:line | Change |
|---|---|---|
| `evidenceRecordOf` label fallback "A document (what it is not given yet)" | src/lib/case-system/evidence/evidenceRecord.ts:100 | none: every other list keeps it (the file name is allowed in the suggestion only) |
| The claim-number view's document name | app/api/workspace/organisation/route.ts:282 | an unlabelled, untyped document: the owner's words with its file name |

### Shown (1)

| Place | file:line |
|---|---|
| Page 1's claim-number suggestions | app/builder/_flow/ClaimNumberSuggestions.tsx:46 ("From your documents, not yet confirmed: <document>: it says ...") |

The words: `src/lib/case-system/copy/flowCopy.ts` `UNLABELLED_UPLOAD_NAME` (text by id).

## Owner

The claim-number view in the documents route names each suggestion's document; the words are the copy file's.

## How searched

- `grep -rn "what it is not given yet" src app` (one place, evidenceRecord.ts).
- `grep -rn "claimNumberIn(" src app` (one caller, the route's claim-number view).
- `grep -rn "original_name\|originalName" app src` for the file name reaching a screen elsewhere: the Documents tab lists files by
  name already (its own table); no other suggestion names one.

## Check

`test:suggestions-offered`: the route names an unlabelled, untyped document by `UNLABELLED_UPLOAD_NAME` with its file name,
only then, and no other file imports those words. Live: evidence-live T2 (B2), her claim uploaded with no label, reads the
suggestion's words.

## Not covered

- Other lists that name an unlabelled document keep "A document (what it is not given yet)" (the owner allowed the file
  name here only).
