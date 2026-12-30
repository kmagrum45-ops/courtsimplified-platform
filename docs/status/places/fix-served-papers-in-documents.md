# Places list: the court papers a person was served, kept in Documents as a court paper, never as evidence

## The fact

The court papers the person responding was served: which papers, their claim number, the court office, the day issued and
the day served. Site owner, decision 3 of 29 Dec 2026 (after the live Chrome test's item 10): "Served court papers: keep the
17 Dec rule (#841): never evidence. Keep them in Documents as a court paper (claim number, dates), not under evidence."
Daniel (S3): "On November 2, 2026, I was handed a Plaintiff's Claim, claim number SC-26-00412, from the Small Claims Court in
Hamilton." His answers: "the served claim is a court paper, not evidence".

Courts: every court whose person responding holds `papers` (Small Claims, Civil, Family). The person bringing the case was
served nothing (their own papers are drafted on the Forms step), so the block is for the person responding.

## Every place

Stored (each already, nothing new):

- `papers` slot (caseFile.ts; its words, "Plaintiff's Claim"), `servedDate` and `claimAgainstYouServedDate` slots, the
  court office (`courtLocation`), the claim number (`courtFileNumber`, caseFile/claimNumber.ts claimNumberOf) and the day
  issued (`claimIssuedDate`): page 1's answers and the reading, in the case file.

Worked out:

- src/lib/case-system/flow/reviewLines.ts:95 `reviewLines`: page 2's lines, each fact in the site's own words.
  **The one owner of the words.** New in the same file: src/lib/case-system/flow/reviewLines.ts:161 `servedPapersOf(record)` (its facts at
  src/lib/case-system/flow/reviewLines.ts:151 and :152), the papers' name and their own lines
  (the facts above) taken from `reviewLines`, for the person responding, confirmed lines only (a line still waiting for
  "Yes, this is right" is not shown as the paper's).
- The evidence list leaves the served papers out already (the 17 Dec rule, #841: the reading's evidence prompt; and
  evidenceCovers.ts confirmedEvidenceItems): unchanged.

Shown:

- app/cases/[id]/documents/page.tsx:26 (read) and app/cases/[id]/documents/page.tsx:40 (drawn): Documents. New block above the evidence items: "Court papers you were served", the
  papers' name, then each line (label and words), then a note that it is a court paper, not evidence, with the upload
  button below for the copy. The general upload card already types a served claim as a court paper (documentSuggestions.ts
  `court-form`).
- Words: new entries in src/lib/case-system/copy/flowCopy.ts:435 (`SERVED_PAPERS_HEADING`) and :436 (`SERVED_PAPERS_NOTE`).
- Page 2 (CaseTogether.tsx) and the Case file panel (CaseFilePanel.tsx) show the same lines under "Court" through
  reviewLines: unchanged.

Count: 1 owner extended (reviewLines.ts), 1 screen changed (documents/page.tsx), 2 words added.

## How searched

- `grep -rn "claimNumberOf(\|courtFileNumber\|claimIssuedDate\|servedDate"` over src and app: the slots and readers above,
  the form maps (mapHelpers.ts), the exhibit book (exhibit-book/route.ts) and the drafts (recordDrafts.ts), which print the
  number on court documents and are unchanged.
- `grep -rn "isCourtPaper\|court-form\|COURT_PAPERS"`: claimNumber.ts, documentSuggestions.ts (an upload typed as a court
  paper), conferenceNotice.ts.
- `grep -rn "Documents" app/cases`: documents/page.tsx (the section), CaseWorkspace.tsx (the uploaded list), layout.tsx.
- The words on screen: "Court papers" appears nowhere on the case page before this change.

## Owner

src/lib/case-system/flow/reviewLines.ts (`reviewLines`, and `servedPapersOf` reading it).
