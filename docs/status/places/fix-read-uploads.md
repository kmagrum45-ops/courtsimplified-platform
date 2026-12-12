# Places: an uploaded document is read (round of 10 Dec 2026, Part 2.2, first half)

## The fact

Whether the site has read an uploaded document's text (`extraction_status`). The round: "uploads stayed "Not read yet"
after 10 minutes and a reload (both tests). app/api/workspace/documents/extract exists: find why it never ran and fix it."

The cause: nothing calls the extract route. `src/lib/case-workspace/readStatus.ts:5` says so ("the extract route has no
caller"), and `grep -rn "documents/extract" app src` finds no caller outside the route itself. The upload card stores the
file and registers it, then stops; every document stays `pending`, shown "Not read yet". Live: run 48964943640 (the
counts check) shows both uploaded PDFs "Not read yet" on the Documents tab.

The extract route calls no model (its header: "Extraction is local parsing and a regex scan"); it stores the text in
`workspace_document_text` for this case only.

## Every place

### Stored

- `workspace_documents.extraction_status` (and `extraction_started_at`, `extraction_attempts`), written only by
  `app/api/workspace/documents/extract/route.ts`.
- `workspace_document_text.extracted_text`, written by the same route.

### Worked out

- `app/api/workspace/documents/extract/route.ts:166` `POST` (local parsing, `src/lib/case-workspace/extractText.ts`).
- `app/api/workspace/documents/decision-help/route.ts:91-103` reads the stored text of a court decision, and extracts it
  itself when none is stored, on the person's click (unchanged).

### Called from (the fix)

- THE ONE READER (new): `src/lib/case-workspace/readUpload.ts` `readUpload(caseId, documentId, headers)` posts to the
  extract route; `notReadYet(status)` (pending, running or none).
- `app/builder/_components/EvidenceUploadCard.tsx:172` `handleFiles`: saves every file, refreshes the list, then asks
  `readUpload` for each saved file (`:195`) and refreshes again, so the upload never waits on a read. Court decisions
  (`handleDecision`, `:144`) are NOT read at upload: their text is read only on the person's click, as before
  (CLAUDE.md, CanLII: AI help with a decision runs only on their click).
- `app/cases/_components/CaseWorkspace.tsx:257-267`: when the Documents list opens, a document still not read (a read
  that never finished: the tab closed, or the function stopped) is asked for once per visit. The list's `dated` and
  `dateNeeded` only: court decisions are kept apart in `decisions` (`app/api/workspace/organisation/route.ts:216-217`).
  The route's own stale-takeover and three-attempt cap stop a file that kills the function from running for ever.
- The card is shown on `app/cases/[id]/documents/page.tsx:18` (the Documents tab) and `app/builder/page.tsx:2336` (the
  builder, after the step is confirmed): both read through the same `handleFiles`.

### Shown

- `src/lib/case-workspace/readStatus.ts:22` `readChip` ("Not read yet", "Text read", "No text to read", ...) at
  `app/cases/_components/CaseWorkspace.tsx:431` (the Documents list's status chip).
- `src/lib/case-workspace/readStatus.ts:15` `readNote` at `app/cases/_components/CaseWorkspace.tsx:812` (the document's
  details). Its "read" sentence said "Read from the document itself on this device"; the file is read on the server, so
  it now says "The site read the text of this file. It stays with your case. No AI analysis has run on it."
  (`scripts/verification/verifyCharterRetest.ts` checks the new words and that no screen words it itself).

## Owner

`app/api/workspace/documents/extract/route.ts` (the one reader of a document's text); the upload card is its one
caller for ordinary uploads.

## How searched

- `grep -rn "documents/extract" app src scripts tests`: no caller in `app/` or `src/`; one suite names the route
  (`verifyIntakeGuidanceGate.ts`, anonymous refusal).
- `grep -rn "<EvidenceUploadCard" app`: the two places above. `grep -rn "readChip\|readNote\|fileWasRead" app src`.
- `grep -rln "workspace/documents" app`: `EvidenceUploadCard.tsx`, `CaseWorkspace.tsx` (PATCH and reads only),
  `CourtDecisionPanel.tsx` (decision help).

## Found, not fixed

- A file uploaded as an ordinary document and later given the type "Court decision" in its details was already read
  (local parsing, no AI; the text stays in that case, and decisions are kept out of the organised views). Listed for the
  owner; the decision button itself never reads at upload.

- A photo or a scanned PDF has no text layer: the route reports it "No text to read" (`skipped`). Reading it in the
  browser (`src/lib/case-workspace/clientOcr.ts`, tesseract, which the route accepts as `clientOcr`) has no caller either;
  that is a separate decision (size and time in the browser) and is listed for the owner.
- Turning the read text into suggestions (type, date or range, people, amounts, the case's own facts) is Part 2.2's
  second half, its own PR.
