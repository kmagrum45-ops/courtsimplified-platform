# Places list: fix/served-claim-upload

## The fact

The upload of the court paper the person was served with (the person responding). The owner's line R53 (27 Dec 2026, item
10, S3): "The button reads 'Upload the Plaintiff's Claim you were served with'." Lane B's regression of 30 Dec 2026
(production 53f99672c, S3, reg2 037): the Documents page's "Court papers you were served" said only "Add your copy with the
upload button below." with no button of its own. Every court: the paper's title is the official form's ("Plaintiff's Claim"
in Small Claims; Civil's and Family's own titles).

## Every place

Stored:

- The "papers" fact of the case file: the official title of the paper served (`src/lib/case-system/caseFile/caseFile.ts:449`,
  firstPageOf(situation.papers)?.title, from `src/lib/case-system/situation/situation.ts:70` FIRST_PAGES). Unchanged.
- The uploaded file: a case document (EvidenceUploadCard.tsx addCaseFile, the one upload path) whose type is set to
  "court-form" (one of documentSuggestions.ts:124 COURT_PAPERS), through the documents route's PATCH userType
  (`app/api/workspace/documents/route.ts:364`), so it is a court paper, never evidence (site owner, decision 3 of 29 Dec 2026).

Worked out:

- `src/lib/case-system/flow/reviewLines.ts:161` servedPapersOf: the section's title and lines, for the person responding.
  Unchanged.
- New: `servedPaperUploadLabel(title)` in `src/lib/case-system/copy/flowCopy.ts` (beside SERVED_PAPERS_NOTE, line 436): the
  button's words for an official title, null for another answer ("other").

Shown:

- `app/cases/[id]/documents/page.tsx:61`: the "Court papers you were served" section; now draws the button under its note
  (new `app/cases/_components/ServedPaperUpload.tsx:20`).
- The general upload card and the documents list below show the file once uploaded (unchanged).

Count: 1 fact, 1 upload path, 1 type route, 1 words function, 1 place shown.

## How searched

- `grep -rn "Add your copy with the upload button below\|you were served with\|Upload the Plaintiff" src app`: the note
  (flowCopy.ts:436), read once (documents/page.tsx:61).
- `grep -rn "SERVED_PAPERS_NOTE\|servedPapersOf" app src`: the one section.
- `grep -rn "addCaseFile" app`: the one upload path (EvidenceUploadCard.tsx:111), used by EvidenceItems.tsx too.
- `grep -rn "COURT_PAPERS" src`: the court-paper types (documentSuggestions.ts:124).

## Owner

The words: `servedPaperUploadLabel` (flowCopy.ts). The title: the "papers" fact (caseFile.ts:449). The upload:
`addCaseFile`.
