# Places list: the document type "Registered mail or courier record"

## The fact

The list of document types a person can give an upload. Site owner, decision 2 of 29 Dec 2026, part (b): add "Registered
mail or courier record" (a demand letter's delivery proof, such as T4's and T5's "Canada Post delivery confirmation", had no
type of its own and was typed "Something else" or "Invoice or receipt"). Part (a), the upload-to-item suggestion, merged in
#1031.

**This PR carries a migration and is held until the owner says yes to applying it** to staging, then production, before
it is merged: the picker offers the new type, and a database without it refuses the write.

## Every place

Stored:

- `workspace_documents.user_type`, its CHECK `workspace_documents_type_in_catalogue`: new migration
  supabase/migrations/20261230090000_mail_or_courier_document_type.sql redefines it with `mail-or-courier-record` added
  (last defined in supabase/migrations/20261212180000_document_types_and_date_range.sql:28).

Worked out:

- src/lib/case-workspace/documentTypes.ts:42 (`DocumentTypeId`) and src/lib/case-workspace/documentTypes.ts:55
  (`DOCUMENT_TYPES`): the new entry, label "Registered mail or courier record" (the owner's words) and its hint (ours).
  **The one owner of the list.** test:workspace-catalogue checks it equals the latest migration's CHECK.
- src/lib/case-workspace/documentSuggestions.ts:91 `SELF_NAMES`: a document naming itself as a delivery record ("delivery
  confirmation", "proof of delivery", "tracking number", "registered mail receipt") is suggested as the new type, after the
  letter pattern (:103), so a demand letter "sent by registered mail" stays a letter. A suggestion the person confirms.
- src/lib/case-system/evidence/evidenceRecord.ts:203 `TYPE_WORDS`: the words naming the type ("registered", "courier",
  "delivery", "tracking"), read by "Check my case file" (documentCovers) and by the upload suggestion (#1031).

Shown (each reads DOCUMENT_TYPES; none has its own list):

- app/cases/_components/CaseWorkspace.tsx:1133 (the type picker) and app/cases/_components/CaseWorkspace.tsx:201 (the
  label on a document's row).
- app/api/workspace/organisation/route.ts:430 (the types handed to the organisation step).

Count: 1 migration, 1 owner entry, 2 readers' words (SELF_NAMES, TYPE_WORDS), 3 places shown, unchanged.

## How searched

- `grep -rn "insurance-document"` over src, app and scripts (a type id every list must carry): documentTypes.ts,
  documentSuggestions.ts, evidenceRecord.ts, one suite's sentence (verifyCourtOfficeOneOwner.ts, unrelated).
- `grep -rn "DOCUMENT_TYPES"` over app and src: CaseWorkspace.tsx and the organisation route.
- `grep -l "workspace_documents_type_in_catalogue" supabase/migrations`: three migrations define the CHECK; the latest is
  20261212180000.
- The words on screen: "courier" and "Registered mail" appear in no type label before this change.

## Owner

src/lib/case-workspace/documentTypes.ts (`DOCUMENT_TYPES`), kept equal to the latest migration's CHECK.
