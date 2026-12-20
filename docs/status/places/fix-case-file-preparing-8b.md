# Places: the Case file page while it loads (BIG TEST 1, item 8b)

## The fact

What the Case file page says before its records arrive. Site owner, round "BIG TEST 1" of 19 Dec 2026, item 8: "Case
file: while loading, show "Preparing your case file…", never "Nothing recorded yet"."

Cause (read in the code): `app/cases/[id]/case-file/page.tsx` fetches the events, the communication log and the documents
after the page draws (`:113` useEffect). Until they arrive, `events` is null, `communications` is `[]` and `documents` is
null, and each section takes its empty branch: "Nothing recorded yet." (steps, `:243`), "Nothing recorded yet."
(communication log, `:259`) and "No documents saved yet." (documents, `:291`). The page already knows when the fetch is done
(`:138` `loaded`, which also turns the print button from "Preparing…" to "Print or save as PDF").

Courts: every court (the Case file page is the same for Small Claims, Civil and Family); either side.

## Every place

Shown (1 page, 3 sections):
- `app/cases/[id]/case-file/page.tsx:243` "Steps you recorded": "Nothing recorded yet." only once loaded; before that
  "Preparing your case file…".
- `app/cases/[id]/case-file/page.tsx:259` the communication log section: the same.
- `app/cases/[id]/case-file/page.tsx:291` "Documents": "No documents saved yet." only once loaded; before that the same
  loading line.
- The court decisions section (`:295`) shows only when there are decisions, so it is not drawn while loading. "Your drafts"
  (`:309`) and "What happened, in your words" read the case record the page already has, not a fetch: unchanged.

Words: `src/lib/case-system/copy/caseWords.ts` CASE_FILE_PREPARING, the owner's words, held once and read by the page.

Not affected (checked): the Timeline tab (`app/cases/_components/CaseTimeline.tsx:265`) shows "Loading…" until its records
arrive, so its "Nothing recorded yet." (`:491`) is never shown while loading; the Overview's Timeline card
(`caseWords.ts` timelineCountWords) already says "What has happened so far, in order" while a count is loading.

## Owner

`caseWords.ts` CASE_FILE_PREPARING holds the words; the page's own `loaded` (one flag for the three fetches, set together)
decides when they show.

## How searched

- `grep -rn "Nothing recorded yet" app src` (5 lines: the Case file page twice, the Timeline twice, caseWords.ts once) and
  `grep -rn "No documents saved yet"` (1 line, the Case file page).
- `grep -rn "Preparing your case file"` (none before this change).
- Read the Case file page's fetch (`:113`-`:136`): all four results are set together after one Promise.all, so `loaded`
  covers the communication log as well.
- Read CaseTimeline.tsx's `loading` state (`:153`, `:265`).
