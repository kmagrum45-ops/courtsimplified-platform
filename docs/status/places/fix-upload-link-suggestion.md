# Places list: an upload is offered for the piece of evidence it fits; the person links it with one press

## The fact

Which of the person's evidence items an uploaded document is. Site owner, decision 2 of 29 Dec 2026 (after the live Chrome
test's item 3, "evidence links by document type"): "the suggestion version is approved. Suggest a checklist item per upload
from its type and words; the person confirms with one press; nothing is marked 'I have this' automatically." Until now an
upload through the general card linked to nothing: only the item's own upload button, or the person moving a link, did.

This PR is part (a). Part (b), the document type "Registered mail or courier record", needs a database migration (the type
list is a CHECK constraint, documentTypes.ts) and waits for the owner's go-ahead to apply it.

## Every place

Stored (unchanged; the press writes through the existing path):

- The case file's evidence-item links (`file.evidenceItemLinks`, src/lib/case-system/evidence/evidenceItemLinks.ts:83 `heldEvidenceItemLinks`: each item's element and its
  documentIds), written by POST /api/cases/facts `evidenceItems` (app/api/cases/facts/route.ts:100; the same change the item's own upload button sends,
  app/cases/_components/EvidenceItems.tsx:40 saveChange: `{ item, documentId, linkTo }`).

Worked out:

- New src/lib/case-system/evidence/uploadSuggestion.ts:44 `evidenceItemForUpload`: for one uploaded document (its name, the
  type the person confirmed, its notes), the one evidence item whose words and numbers it shares and whose words name what
  its type is (a photo for "Photos of the damaged TV"), or none when two fit as well or nothing fits enough. An item that
  already has a document is open only when it names more than one ("Photos ..."). A court paper or an uploaded decision is
  never offered as evidence (#841). **The one owner of the suggestion.** Pure.
- It reads, rather than copies, the two lists that already say what a type is: src/lib/case-system/evidence/evidenceRecord.ts:203
  `TYPE_WORDS` (the words naming each type, which "Check my case file" reads) and src/lib/case-workspace/documentSuggestions.ts:120
  `COURT_PAPERS` (the court case's own papers). Each is now exported; neither changes.
- The evidence items and their checklist items: results/scResults.ts evidenceLinks (documents/page.tsx), unchanged.

Shown:

- app/cases/[id]/documents/page.tsx:32 (the links held) and :74 (`uploadLinks`): passes the evidence items, which already have a document, and which documents are
  already linked, to the documents list.
- app/cases/_components/CaseWorkspace.tsx:246 `suggestionFor`, :247 `useSuggestion` (the press's save), `DocumentRow` (:529, the
  line at :563): under an unlinked document's name, "May be your: <item>"
  with "Use it" (one press). Nothing is linked or marked until the person presses (CLAUDE.md s. 4).
- Words: new entries in src/lib/case-system/copy/flowCopy.ts:441 (`UPLOAD_SUGGESTION`).

Count: 1 owner added (uploadSuggestion.ts), 2 lists exported unchanged (evidenceRecord.ts, documentSuggestions.ts), 2 screens
changed (documents/page.tsx, CaseWorkspace.tsx), 0 write paths added.

## How searched

- `grep -rn "documentIds\|evidenceItemLinks\|heldEvidenceItemLinks"` over src and app: the facts route (the write),
  ResultsBlocks.tsx (the checklist's own link control), caseCheckOfCase.ts and scResults.ts (readers), evidenceItemLinks.ts.
- `grep -rn "addCaseFile\|EvidenceUploadCard"`: the general upload card (documents/page.tsx) and EvidenceItems.tsx (each
  item's own button, which links as it uploads).
- `grep -rn "suggestFromText"`: documentSuggestions.ts (the type and date read from a document's words; the person
  confirms the type), unchanged.
- `grep -rn "proof-of-service\"\|TYPE_WORDS"`: the court-paper set (documentSuggestions.ts; claimNumber.ts keeps its own
  copy of four, unchanged here) and the type-word table (evidenceRecord.ts), reused.
- The words on screen: "May be your" appears nowhere before this change.

## Owner

src/lib/case-system/evidence/uploadSuggestion.ts (`evidenceItemForUpload`).
