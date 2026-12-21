# Places: the exhibit book and exhibit names (BIG TEST 1, Part 2, items 2 and 3)

## The fact

Site owner, "BIG TEST 1, PART 2" of 19 Dec 2026, item 2: "EXHIBIT ORDER AND NAMES (one owner for both): ... Every exhibit
shows its confirmed name everywhere (index, exhibit book, Case file, Chronology, Affidavit), never only its type. Two
exhibits never show the same name; if they would, add the date. If a document has no confirmed name or type, the index shows
"Needs a name" and "Check my case file" lists it."

Item 3: "BUILD THE BOOK (it builds a PDF today but says nothing, and the PDF has these faults): On the site: "Building your
exhibit book…", then "Your exhibit book is ready (N pages)" with "Open" and "Download". Never silent. If it fails, say so in
plain words. After building, the site's index shows the same page numbers as the PDF (today it shows "—"). Cover (today it
says "Untitled case"), top to bottom: "ONTARIO / Superior Court of Justice / Small Claims Court" and the court office (T3:
"Ottawa"); "Claim No.: ________" (filled once the claim number is held); "BETWEEN: <plaintiff(s)> Plaintiff(s) - and -
<defendant(s)> Defendant(s)"; title "EXHIBIT BOOK OF THE PLAINTIFF, <name>" (or DEFENDANT, by the person's side); "Prepared
<date>". No "Untitled case" anywhere on the site or in any output ... Index: exhibit number, confirmed name, date, page.
Page numbers: ... Number every page in the footer ("Page N of M"), cover included; the index page numbers must match the
printed numbers. Exhibit marks: ... Before each document, a tab page reading "EXHIBIT <n>" with the exhibit's name and date;
and "Exhibit <n>" stamped in the top right corner of every page of that document. Same rules for every court, with that
court's heading and party names (Family: "Applicant" / "Respondent"; Civil: "Superior Court of Justice" without "Small
Claims Court")."

Site owner, 21 Dec 2026 (no-credit build order, item 1c): "Part 2 items 2, 3 and 6: exhibit order and names, the exhibit
book (cover, page numbers, tab pages, stamps, the site saying it's ready), drafts that update." This branch is items 2
(names) and 3; item 6 (drafts) and item 2's event-based order are separate PRs (the order rule's "first entry linked to an
event" and "same date: follow the confirmed events order" need events linked to documents, which comes with PR #927).

Courts: all three; both sides (the title follows the person's side).

## Every place

Stored: nothing new. Names come from `workspace_documents` (user_label, notes, user_type); the book is built on request.

Worked out:
1. A document's name: `src/lib/case-system/evidence/evidenceRecord.ts:93` documentNameOf (one document alone; falls back
   to "A document (what it is not given yet)"), `:115` evidenceRecordOf (every document's label). No place makes two names
   unique today.
2. The book: `src/lib/case-workspace/exhibitBook.ts` buildExhibitBook: `:112` describe (documentNameOf per document), `:210`
   the cover ("Court File No." `:224`, "EXHIBIT BOOK" + the case title `:265`), `:357` each exhibit's start page; no footer,
   no tab pages, no stamp.
3. The book's case details: `app/api/workspace/exhibit-book/route.ts:171` (title "Untitled case"), `:178` courtName always
   null, `:181` side words; `:304` nameOf for the numbering view (documentNameOf per row).

Shown:
- `app/cases/_components/CaseWorkspace.tsx:1769` ExhibitBookView: "Build the book" / "Building…" (`:1799`), the download
  (`:1780`), the index table with "—" for every page.
- `app/api/workspace/organisation/route.ts:498`, `:576`: names for the timeline view's documents and for the log's
  attached documents (documentNameOf per row).
- `app/cases/_components/CaseWorkspace.tsx:1476`: the log form's document list (documentName/documentNameOf).
- The Case file, Chronology and Affidavit outline name documents through evidenceRecordOf (`recordDrafts.ts:155`, `:316`,
  `:363`; `app/cases/[id]/case-file/page.tsx:279`), as do the review (`caseReview.ts:289`) and page 2's documents
  (`ResultsBlocks.tsx:84`).
- `app/cases/_components/CaseWorkspace.tsx:538`, `:724`, `:922`, `:926`, `:953`, `:957`: the Documents tab's list and details
  title, the person's label else the FILE NAME (declared in `verifyEvidenceRecord.ts` check 7 as 3 lines).
- `app/api/workspace/organisation/route.ts:306`: the claim-number and conference suggestions name each read document among
  the read documents only; `:551`: the log's attached documents named among the attached only.
- `tests/browser/acceptance/evidence-live.spec.ts:617`: reads the old fallback words.
- `src/lib/case-workspace/fileFetch.ts:24` fetchFileWithRetry: the book's download returned the file only (no headers, so
  no page count), and any refusal as a bare failure.
- `src/lib/case-workspace/exhibitBookWords.ts` (new): the site's words about the book and the page-number header, kept
  apart from exhibitBook.ts so the screen does not load the PDF library.
- `scripts/verification/verifyPrintableEverywhere.ts:134`, `verifyWorkspaceOrganisation.ts:663`: suites that build a book.

"Untitled": `app/api/workspace/exhibit-book/route.ts:171` is the only output that prints "Untitled case". The stored
placeholder "Untitled CourtSimplified case" (`app/api/cases/route.ts:106`, `:164`) is never shown: caseTitle.ts
isGeneratedTitle treats it as no title.

## The change

- `evidenceRecord.ts`: `NEEDS_A_NAME` ("Needs a name") is documentNameOf's fallback; new `documentNamesOf` names every
  document of a case uniquely (two that would match each get their date, always in the court's words, so the name is the
  same on every screen; "Needs a name" is a gap and never gets a date); evidenceRecordOf's labels come from it.
- Every place above calls it: the organisation route names all documents once at the top (`uniqueNames`, and
  `shownDocuments` from evidenceRecordOf over all of them) and every view looks names up there (documents, timeline, log,
  exhibits, claim-number); the documents view sends `name`, which the Documents tab's list, details title and the log
  form's picker show, with the file name beneath; the exhibit-book route names over all documents (not only the numbered),
  for the book and for the numbering messages. Declared label-else-file-name lines: 3 to 0.
- `exhibitBook.ts`: the cover by court (`exhibitBookHeading`: Small Claims, Civil, Family; "Claim No." / "Court File No."
  with a line until held), the court office (`courtCity.ts courtCityOf`, never guessed), BETWEEN with the court's party
  words, the title by side (`exhibitBookTitle`), "Prepared <date>"; no case title, so no "Untitled case"; a tab page per
  exhibit (the index's page), "Exhibit <n>" stamped top right on each of its pages, "Page N of M" on every page; the index
  lists number, name, date, page (no type in brackets).
- `app/api/workspace/exhibit-book/route.ts`: passes court, office, side and the person's name; sends the page count and each
  exhibit's page as headers (`exhibitBookWords.ts`, numbers and labels only).
- `exhibitBookWords.ts` (new, no PDF library, for the screen): the site's words by id and the header helpers.
- `fileFetch.ts`: a fetched file comes with its headers; the site's own refusal words come back as `message`; a 4xx with
  words is not asked again.
- `CaseWorkspace.tsx` ExhibitBookView: "Building your exhibit book…", then "Your exhibit book is ready (N pages)" with Open
  and Download (kept in the page only), the route's own words or "Your exhibit book could not be built. Please try
  again." on failure, and the index shows the built PDF's pages.

## Not covered yet

- Item 2's order rule (first entry linked to an event; same date follows the events order): needs events linked to
  documents (PR #927, then the 1b code). The numbering still proposes by date, as before.
- "Check my case file" listing a document with no name or type: done in PR #926 (`document-without-type-or-name`); with
  this PR its line reads "Needs a name: no type or name is saved for this document yet."
- Item 6 (drafts that update): a separate PR.
- New words, not yet approved by the owner: "Your exhibit book could not be built. Please try again.", "Needs a name" as
  the Documents tab's heading for a document with nothing given, "Court File No." for Civil and Family, Family's cover
  with "ONTARIO" alone (no family court name is held).
- Live run on T3: owed when credit is back.

## Owner

`evidenceRecord.ts`: one function names every document of a case (unique, "Needs a name"); `exhibitBook.ts` draws the
book from those names.

## How searched

grep -rn "documentNameOf(|what it is not given yet" app src (5 places outside the owner); grep -rn "Untitled" app src;
grep -rn "buildExhibitBook(" app src scripts; grep -rn "exhibit-book" app/cases/_components/CaseWorkspace.tsx; grep
-rn "export function held[A-Za-z]*Office|courtCityOf" src/lib (the court office: caseFile/courtCity.ts courtCityOf, every
court); grep -rn "familyCourtName|Ontario Court of Justice" src/lib/case-system/caseFile (no held family court name: the
Family cover prints "ONTARIO" and the office, no invented court line).
