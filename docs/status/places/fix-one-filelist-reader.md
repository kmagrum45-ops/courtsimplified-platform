# Places list: fix/one-filelist-reader

## The fact

One module reads the files a person chooses (a FileList), and it never reads a file's name
(src/lib/case-system/evidence/evidenceReference.ts; privacy work of 23 Sep 2026, "stop reading file names at all").
`npm run test:no-filenames` checks it and has failed on main since 7 Oct 2026 (18996b81a, the decision upload), unseen
because CI never ran it. It names two places. Every court and side: one upload card and one evidence-links helper.

## Every place

Read a FileList (the one owner, evidenceReference.ts):
- src/lib/case-system/evidence/evidenceReference.ts:63 `readSelectedFiles` (facts only: size, type, date).
- New, same file: `chosenFiles`, the files themselves for an upload (Array.from of the list); it reads no name.

Flagged by the check:
- app/builder/_components/EvidenceUploadCard.tsx:156 `handleDecision` (`files?.[0]`) and :184 `handleFiles`
  (`Array.from(files)`): now `chosenFiles(files)`. The card still shows each file's name in its own upload rows and
  sends it to the upload route as `originalName`, as every document upload does; the name never reaches the AI
  (src/lib/case-workspace/aiAnalysis.ts:144 and 149, FORBIDDEN_IN_PAYLOAD: originalName and fileName).
- src/lib/case-system/evidence/evidenceItemLinks.ts:141 to 149: a variable named `files` holding document ids, not a
  FileList (a false match of `...files`): renamed `documents`.

Not flagged (each hands the list straight to a function, no read of its own): app/builder/_components/CivilIntake.tsx:1118,
app/builder/_components/FamilyIntake.tsx:1089, app/cases/_components/EvidenceItems.tsx:109.

Checked: test:no-filenames now runs in CI (.github/workflows/courtsimplified-ci.yml, beside test:canlii).

## How searched

- Ran `npm run test:no-filenames` on main: "a second FileList reader exists": the 2 files above.
- grep `\.files\b` in app and src (.tsx): 5 inputs, listed above.
- grep `originalName` in app and src: 12 files; the one that builds the AI payload (aiAnalysis.ts) forbids it.

## Owner

src/lib/case-system/evidence/evidenceReference.ts.
