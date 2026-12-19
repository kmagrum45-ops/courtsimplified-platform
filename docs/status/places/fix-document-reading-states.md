# Places list: fix/document-reading-states

## The fact

Where the site is with reading a document the person uploaded: **waiting** (saved, nobody reading it yet), **reading**,
**read**, or **could not read** (the read failed, or the file has no text the site or the browser could read); and, from
that, what a page that offers values from documents says under the question while it waits, once it fails, and when the
read finishes (site owner, 18 Dec 2026: "page 1 must never sit silent while a document is being read or after it fails").

Why now: evidence live run 50429292941 (main, T2 desktop): page 1 never offered the claim number of T2's uploaded claim and
showed nothing at all under the question, for 90 seconds, a reload, and 90 more.

## Every place

### Stored (2)

- `supabase/migrations/20260927090000_case_workspace_documents.sql:114` `workspace_documents.extraction_status`
  (pending, running, done, needs-details, skipped, failed), with `extraction_started_at`, `extraction_attempts`,
  `extraction_notice` (`supabase/migrations/20260927110000_workspace_extraction_progress.sql:54-60`).
- `supabase/migrations/20260927090000_case_workspace_documents.sql:226` `workspace_document_text` (the text read, its
  `extracted_at`, `char_count`, `extraction_method`).

No new column: the state is worked out from these.

### Worked out (7)

- `src/lib/case-workspace/readStatus.ts:65` `fileWasRead`; `:33` `waitsForBrowserReading`; `:49` `extractStep`;
  `:68` `readNote`; `:76` `readChip`. **New here:** `readingStateOf(status, notice)`, the one place that says waiting /
  reading / read / could not read, and `READING_POLL`, how often and how long a page asks again.
- `src/lib/case-workspace/readUpload.ts:92` `notReadYet`; `:41` `readUpload`, the one caller of the extract route.
- `app/api/workspace/documents/extract/route.ts:223-445` the read itself, and the stale take-over (`:51`
  `STALE_AFTER_MS`).
- `app/api/workspace/organisation/route.ts:287-311` the claim-number and conference-date offers: from read documents only
  (`:288`). **Changed here:** it also answers which documents are still being read (their ids, so the page can ask for the
  read) and whether one could not be read, through `readingStateOf`.
- `app/api/workspace/organisation/route.ts:360`, `:390` the Documents tab's rows carry `extractionStatus` (unchanged).

### Shown (5)

- `app/builder/_flow/CourtPaperSuggestions.tsx:33` page 1, under the claim-number question
  (`app/builder/_flow/CaseQuestions.tsx:309`) and the settlement conference question (`CaseQuestions.tsx:310`). It asked
  once, on arrival, and showed nothing while a document was unread or after it failed. **Changed here:** it asks for the
  read of any document still waiting, asks again while one is being read (the offer appears without a reload), and shows
  the shared note.
- `app/cases/_components/CaseWorkspace.tsx:956` the Documents tab's details panel, `document-read-note` (`readNote`), which
  offers the document's type, date, people and amount (`SuggestionBox`, `:736`). **Changed here:** while the document is
  waiting or being read, and when it could not be read, the shared note replaces `readNote`'s two lines for those states;
  the list asks again while a document is being read, so its suggestions appear without a reload.
- `app/cases/_components/CaseWorkspace.tsx:483-495` the list's status chip (`readChip`): unchanged.
- `app/builder/_components/EvidenceUploadCard.tsx:244` the upload card's row ("uploading…", then "added", or the
  photo reader's progress): unchanged.
- **New:** `app/_components/DocumentReadingNote.tsx`, the one component both pages draw the note with. Its words are in
  `src/lib/case-system/copy/flowCopy.ts` (`DOCUMENT_READING`), the owner's own (18 Dec 2026):
  - reading: "Still reading your uploaded document. You can type the answer yourself if you have it."
  - could not read: "We couldn't read this from your document. Please type it in."

Every page that offers values from documents: page 1 (two questions, one component) and the Documents tab (the details
panel). The Forms tab's "suggested from your case" (`app/forms/FormsWorkspace.tsx:1029`) offers values from the case file,
not from a document's text: not a place for this fact.

## Owner

`readingStateOf` in `src/lib/case-workspace/readStatus.ts` decides the state, from the stored status; the organisation
route and the Documents tab both read it. `DocumentReadingNote` is the one place the note is drawn; `DOCUMENT_READING` the
one place its words are.

## How searched

- `grep -rn "readChip\|readNote\|notReadYet\|waitsForBrowserReading\|fileWasRead\|extractionStatus" app src`: the route
  (`:62`, `:142`, `:288`, `:360`, `:390`), the extract route (`:39`, `:223`), `CaseWorkspace.tsx` (`:42`, `:43`, `:106`,
  `:321`, `:484-495`, `:956`); the two knowledge-library hits (`doctrineSeedLibrary.ts:38`, `legalKnowledgeObjects.ts:56`)
  are a different "extraction status" (legal knowledge objects), not documents.
- `grep -rn "readUpload(\|evidence-upload" app src`: the upload card (`EvidenceUploadCard.tsx:199`) and the Documents
  list (`CaseWorkspace.tsx:327`), the only two places that ask for a read; page 1 asked for none.
- `grep -rn "claimNumberIn\|conferenceDayIn\|suggestFromText\|suggestionsWanted\|<UseSuggestion" app src`: the values
  offered from a document's text are only the organisation route's (`:149`, `:302`), drawn by `CourtPaperSuggestions` and
  `SuggestionBox`; every other `UseSuggestion` offers from the story, the case file or the account.
- The words on screen: `grep -rn "Not read yet\|has not read this file\|could not read this file" app src`: only
  `readStatus.ts` (and the extract and OCR modules' notices).

## Checks

- `test:document-reading` (new): `readingStateOf` for every stored status; the route answers the waiting ids and "could
  not read"; page 1's component and the Documents tab draw `DocumentReadingNote` and no words of their own.
- Live: the evidence spec reads the server's record of every document it uploads (upload finished, read state, notice,
  values the reading offered; `tests/browser/acceptance/serverRecord.ts`, written as `server-documents-<story>.md` and
  `.json` beside the story's row), and says which of three it was when page 1 offers nothing (the upload stalled, the
  reading failed or never finished, or the reading offered the value and the page did not show it). Page 1 is no longer
  reloaded before that is judged: the offer must appear without one. Two seeded cases (stories with a claim paper):
  page 1 and the Documents tab say "still reading"; when the reading finishes, the offer appears; when it fails, page 1
  and the Documents tab say "could not read"; neither page reloaded (five `(reading)` checks in `evidenceChecks.ts`).
- The same round (owner, 18 Dec 2026): every wait in the live specs that ended in a silent catch now fails with a plain
  reason (`waitedFor` in `rowLedger.ts`; the journeys spec's `Run.waited`, rule "(wait)"): 64 in 8 files.
  `test:live-rows-never-skip` check 7 fails CI on a silent wait in any file of `tests/browser/acceptance/`; the one wait
  left silent by design is the networkidle settle pause (`SETTLE_WAITS`, with why).
