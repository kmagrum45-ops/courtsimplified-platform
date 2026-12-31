# Places list: the upload suggestion reads the document's own words, never the "Needs a name" placeholder

## The fact

The words an uploaded document is matched by when Documents suggests which evidence item it may be ("May be your: ... Use
it", decision 2a of 29 Dec 2026, #1031). Lane B's 96-line regression of 30 Dec 2026 on production 53f99672c (R79): none of
M-1's 8 uploads showed a suggestion. Cause: the Documents route names every document with no label "Needs a name"
(evidenceRecord.ts NEEDS_A_NAME), and CaseWorkspace passed `document.name ?? document.originalName`, so the matcher read the
words "Needs a name" and never the file name. With M-1's saved reading and the run's 8 file names, the matcher itself offers
5 of 8 (the estimate, the repair quote, the TV receipt, the demand letter, the dresser photos). Every story, both sides
(the person sued's evidence uploads go through the same list).

## Every place

Stored: none (a suggestion is worked out each time; only "Use it" saves, through POST /api/cases/facts).

Worked out:
- `src/lib/case-system/evidence/uploadSuggestion.ts:44` -- `evidenceItemForUpload`, the matcher (unchanged).
- `src/lib/case-system/evidence/uploadSuggestion.ts` -- NEW `uploadForMatchOf`, the one place the matcher's input is made
  from a document: the person's own label and the file name, never the shown name.
- `src/lib/case-system/evidence/evidenceRecord.ts:107` -- `NEEDS_A_NAME`, the placeholder the shown name may be.

Shown:
- `app/cases/_components/CaseWorkspace.tsx:246` -- `suggestionFor`, the Documents list's rows (dated rows at :698, date-needed
  rows at :723); now calls `uploadForMatchOf`.
- `app/cases/[id]/documents/page.tsx:43` -- passes the evidence items (`uploadLinks`), unchanged.

## How searched

- `grep -rn "evidenceItemForUpload" app src` (2: the matcher and CaseWorkspace.tsx:246, the one caller).
- `grep -rn "Needs a name" app src` (evidenceRecord.ts NEEDS_A_NAME, the route's documentNamesOf, CaseWorkspace's field note).
- The words on screen: `grep -rn "May be your" app src` (flowCopy.ts UPLOAD_SUGGESTION only).
- Lane B's reg2b picture 013 (Documents): 8 rows "Needs a name" with their file names under, no "May be your".

## Owner

`uploadForMatchOf` (uploadSuggestion.ts) owns what a document is matched by; CaseWorkspace's one caller uses it.
