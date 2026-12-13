# Places: a document's type and its date or date range (round of 10 Dec 2026, Part 2.2)

## The fact

What a document is (its type, from the catalogue) and when it is dated: one day, a month or a year, or now a range of
whole days (T1's texts, August 10 to September 10). New types: "Bill of sale", "Advertisement", "Notice from the court".
"Photos of the work or damage" is the existing "Photo or video" ("A picture of damage, a place, an object, or a screen"),
so no new value is added for it (the round: "check the list first, add only what's missing").

## Every place

Stored:
- supabase/migrations/20261212180000_document_types_and_date_range.sql: the type CHECK (three new values) and the new
  column `user_date_end` with its range CHECK. The site owner applies it (staging, then production). (1)
- workspace_documents.user_type, user_date, user_date_precision, user_date_end. (4 columns)

The catalogue (types):
- src/lib/case-workspace/documentTypes.ts `DOCUMENT_TYPES` / `DOCUMENT_TYPE_IDS`: the picker's list and the routes'
  check. (1)

Written:
- app/api/workspace/documents/route.ts PATCH: validates the type and the date; now the end day too (a real day, not
  before the start, whole-day dates only, always written with the start so a stale end never outlives a new start). (1)

Read:
- app/api/workspace/documents/route.ts:69 select. (1)
- app/api/workspace/organisation/route.ts:68 select, :250 `shape` (the list and the detail panel), :376 the Timeline's
  documents. (3)
- app/api/workspace/exhibit-book/route.ts:76 select, :97 and :180 rows. (3)

Worded (the date a person sees), before: three copies of `formatForCourt(user_date, precision)`:
- app/api/workspace/organisation/route.ts:258 (Documents list and detail). (1)
- src/lib/case-workspace/timeline.ts:232 (Timeline; :271 is an event the person typed, not a document, and keeps
  formatForCourt). (1)
- src/lib/case-workspace/exhibitBook.ts:298 (exhibit book index). (1)
Now: one owner, `documentDateWords` (src/lib/case-workspace/documentDate.ts); the three call it.

Shown / edited:
- app/cases/_components/CaseWorkspace.tsx:476 (list row), :823 (detail), :863 (edit form: now a "to" day), :936
  (Confirm: now sends the end day). (4)
- Exhibit book PDF index (exhibitBook.ts:413): the date now wraps within its column (INDEX_DATE_MAX_WIDTH) so a range
  no longer runs into the page number (review of 13 Dec 2026). (1)
- app/cases/[id]/drafts/page.tsx:128, the Drafts page chronology and affidavit: it read the organisation route's day and
  worded it itself, so a range showed only its first day (found by the review of 13 Dec 2026). It now passes the
  route's `displayDate` as `shown`, and src/lib/case-system/drafts/caseDrafts.ts:184 `formatEntryDate` says it as given. (2)

Ordering (unchanged, by the start day): exhibitNumbering.ts:110, :221, :234. (3)

Not a document's date (same field name): src/lib/case-workspace/communicationLog.ts:113, a communication's own day. (1)

Total: 29 places; one owner of the words (`documentDateWords`), one of the types (`DOCUMENT_TYPES`).

## Owner

Types: documentTypes.ts. A document's date in words: documentDate.ts `documentDateWords`. Writes: the documents PATCH.

## How searched

- `grep -rn "user_date\b\|user_date_precision\|userDate\b\|userDatePrecision"` over app and src.
- `grep -rn "formatForCourt("` in the document routes and case-workspace files.
- `grep -rln "DOCUMENT_TYPES\|type_in_catalogue"` over src, app, scripts.
- verifyWorkspaceDates section 10 now finds every app/src file that reads a document's date (user_date, userDate,
  dateConfirmedByUser, displayDate) instead of listing three; that search found the Drafts page and communicationLog.ts.
- The words a person sees: "Not set yet", "Date", the type labels.
