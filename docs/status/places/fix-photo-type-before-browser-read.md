# Places list: fix/photo-type-before-browser-read

## The fact

An uploaded picture's suggested type, "Photo or video" (the owner's Chrome test of M-1, 28 Dec 2026, item G: "photos =
\"Photo\" (a photo with no readable words still gets \"Photo\")"). reg6 R74 (31 Dec 2026, M-1): both photos showed "Not set"
with "No text to read" (087); at upload, photo 07 was still "getting ready to read this document…" (086). Cause: a picture
was offered as a photo only once its row held OCR_FAILED_NOTICE, which only the browser reader's "found nothing" report
writes (app/api/workspace/documents/extract/route.ts, "browser-found-nothing"); until then the row keeps the server's
NEEDS_OCR_REASON, so a list opened before the browser reader reports (or after the person left the page, so it never does)
offered nothing. Now: an image the server found no text in ("skipped") is offered as a photo whatever the browser reader's
state; once the browser reads words the row is "done" and the words' own type wins (withPictureType, unchanged).
No new wording.

## Every place

Decided (1 owner): src/lib/case-workspace/documentSuggestions.ts:247 pictureWithNoWriting: CHANGED (no notice condition).
Callers (unchanged): app/api/workspace/organisation/route.ts:144 wantsSuggestions and app/api/workspace/organisation/route.ts:150 suggestionFor, the
Documents list and panel's suggestions.
Shown by (unchanged): app/cases/_components/CaseWorkspace.tsx:545 (the Documents list's type column, shownTypeOf; the panel's
suggestion, Confirm).
Stored: nothing until the person confirms (the one documents PATCH).

Not changed: the labels. Item G's words ("Emails or messages", "Quote or estimate", "Photo") name the catalogue's types
"Email or text message", "Estimate or quote", "Photo or video" (documentTypes.ts, held by a CHECK constraint on the ids);
reg6 087 shows the thread and the quote typed as those. The owner decided on 1 Jan 2027: keep the site's type names.

## How searched

- `grep -rn "pictureWithNoWriting\|withPictureType\|suggestFromPicture" app src scripts`: documentSuggestions.ts, the
  organisation route, verifyDocumentSuggestions.ts, one comment in CaseWorkspace.tsx.
- `grep -rn "OCR_FAILED_NOTICE" app src`: readStatus.ts (the words), the extract route (the only writer), documentSuggestions
  (the old condition, removed).
- reg6 screen texts 086 and 087 (M-1).
- test:document-suggestions: new check (a picture still waiting for the browser's reader is offered as a photo) fails on
  the old rule.

## Owner

The suggestion: documentSuggestions.ts. The type list: documentTypes.ts.
