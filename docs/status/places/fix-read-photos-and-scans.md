# Places: photos and scans are read (Part 2.2, second half, first PR)

## The fact

Whether the site reads the text of an uploaded photo or scanned PDF.

Owner, 12 Dec 2026: "call the text reader for images and scanned PDFs, so a phone picture of a claim is read too. A
photo that can't be read says so, and its details stay 'Not set' for the person to fill."

What happens on main:
- The server cannot read an image or a PDF with no text layer. `extractText.ts` returns `skipped` with
  NEEDS_OCR_REASON (`src/lib/case-workspace/extractText.ts:115, :196, :382`).
- The in-browser reader exists (`src/lib/case-workspace/clientOcr.ts`, tesseract.js), but nothing calls it.
- So every photo and scan shows "No text to read".

## Every place

### Stored

- `workspace_documents.extraction_status` and `extraction_notice`. `workspace_document_text.extracted_text`,
  `extraction_method` ('client-ocr') and `extraction_confidence`. All of these exist; no migration is needed.

### Worked out (the one owner of each step)

- **The server reading:** `app/api/workspace/documents/extract/route.ts`. Changes:
  - A `skipped` row whose notice is NEEDS_OCR_REASON is no longer terminal when the browser brings its reading.
    `needs-details` already had the same exception (:212-216).
  - It says `needsOcr` (and the stored mime) when a file needs the browser's reading.
  - It records an OCR failure with the site's own notice, so the file says it could not be read and is not tried
    again on every visit.
- **The skip reason:** NEEDS_OCR_REASON moves from `extractText.ts:115` to `src/lib/case-workspace/readStatus.ts`.
  That module is safe for the browser, so the Documents list can tell "needs the browser's reading" from any other
  skip. extractText imports it from there.
- **Asking for a read:** `src/lib/case-workspace/readUpload.ts`, the one browser caller of the extract route. It
  gains the second step: when the route says `needsOcr`, it gets the file, runs `runClientOcr`, and sends the text or
  the failure.
- **The in-browser reader:** `src/lib/case-workspace/clientOcr.ts:211`. Its worker, engine and English and French
  language data are now served from this site (`/ocr/`), not fetched by the person's browser from cdn.jsdelivr.net,
  tesseract's default (`node_modules/tesseract.js/src/worker/browser/defaultOptions.js:11`,
  `worker-script/index.js:130`, `worker-script/browser/getCore.js:14`). They are copied from node_modules at build
  time by `scripts/build/copyOcrAssets.mjs` (prebuild and predev) into `public/ocr/`, which git ignores. The
  language data comes from the `@tesseract.js-data/eng` and `/fra` packages (4.0.0_best_int, about 3 MB each).

### Callers of the read (both ask through readUpload)

- `app/builder/_components/EvidenceUploadCard.tsx:172-198` `handleFiles`: passes each saved `File`. The row says
  "reading the text…" while the reader runs.
- `app/cases/_components/CaseWorkspace.tsx:257-268` `askedToRead`, once per visit: passes a getter that fetches the
  person's own file through the signed link (`/api/workspace/documents/link`, `fetchFileWithRetry`). It now also asks
  for a `skipped` document whose notice is NEEDS_OCR_REASON, so a photo uploaded before this change is read too.
- Never a court decision: `handleDecision` (EvidenceUploadCard.tsx:144) and `decisions` are untouched.

### Shown

- `src/lib/case-workspace/readStatus.ts:15-25` readNote and readChip: "Text read" or "Needs your details" after a
  reading. A photo that cannot be read keeps "No text to read" and shows the reader's notice.
- `app/cases/_components/CaseWorkspace.tsx:851-853`: the notice.
- The details ("What it is", "Date", people, amount, description) are not filled by this PR. They stay "Not set" /
  "None recorded" (CaseWorkspace.tsx:818-847). Suggestions from the text are the next PR.

## Owner

- `readUpload.ts`: the one browser caller.
- The extract route: the one writer of the read status.
- `clientOcr.ts`: the one reader of images.

## How searched

- `grep -rn "clientOcr\|runClientOcr\|browserCanRunOcr" app src`: no caller on main, only the route's comments.
- `grep -rn "readUpload\|EXTRACT_ROUTE" app src scripts`: 2 callers (the upload card and the Documents list), plus
  the suites test:workspace-extraction and test:notice-gate.
- `grep -rn "NEEDS_OCR_REASON\|No text to read" app src scripts`: extractText.ts (3 uses) and readStatus.ts:24.
- The CDN defaults: read in node_modules/tesseract.js. `grep -rn "jsdelivr\|langPath\|workerPath\|corePath"
  src/lib/case-workspace/clientOcr.ts`: none set on main.
- Content-Security-Policy: `grep -rln "Content-Security-Policy" .` (not node_modules): none, so nothing blocks
  `/ocr/`. middleware.ts:78 gates `/ocr/*` behind the site password like every page. The person on the case page has
  the cookie, and a same-origin worker fetch sends it.

## Proof

- `test:workspace-ocr` section 8: the reader is called through readUpload only, after the route says `needsOcr`. Both
  callers give it the file. The route takes the reader's text on a waiting row and records a failure in its own words.
  The reader is served from this site (copy plan, build hooks, dependencies, `.gitignore`). On main's code it fails
  with 17 problems.
- `tests/browser/acceptance/counts-live.spec.ts` (live, `live_spec=counts`) uploads a third file, a PNG photo of a
  printed line. It must end "Text read" or "Needs your details", never "No text to read" or "Not read yet". Locally the
  same engine and English data read that image exactly, at confidence 95 (tesseract.js in Node, 12 Dec 2026).

## Side change

- `npm install` merged a duplicate `test:source-links` key in package.json. JSON keeps the later value, and npm kept
  that same value (`checkSourceLinks.ts --offline`), so the script that runs is unchanged.

## Found, not fixed

- clientOcr.ts's header says "What reaches the server is the text, which the user can see before it is sent." With
  this PR the text is sent once read; the person sees it afterwards with its notice ("may contain mistakes"). The
  header is corrected to say so.

## Separate review (G8), and what changed after it

- Blocking, fixed: every reader error (a missing /ocr file, a dropped connection, no memory) was stored as "could not read" and the photo was never tried again. Now only a reader that ran and found no text is reported (clientOcr.ts `kind: "no-text"`); one that could not run stores nothing, and the next visit tries again (readUpload.ts).
- Fixed: the browser's text for a waiting photo re-downloaded and re-read the file on the server and counted an attempt, so a slow request could leave the photo re-read on every visit with nothing stored. Now that request skips the server read and counts no attempt (route.ts `fromBrowser`).
- Fixed: the upload card and the Documents list could run two readers on one file in one tab. readUpload.ts reads one document at a time.
- Fixed: the route's decision is one pure function, `extractStep` (readStatus.ts), tested over 13 cases in verifyWorkspaceOcr.ts section 8; the copy plan is checked against the engine files tesseract's getCore.js asks for.
- Nit, fixed: the "found nothing" update writes only a row still waiting, and its error is checked.
- Nits, not fixed: the list shows no progress while it reads a photo in the background (the chip says "No text to read" until it is read); upload card rows are matched by file name.
