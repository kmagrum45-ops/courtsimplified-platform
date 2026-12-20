# Places: the court office question's words, by the case's stage (BIG TEST 1, item 6)

## The fact

The words page 1 asks the court office in. Site owner, round "BIG TEST 1" of 19 Dec 2026, item 6: ""Update your story": the
court-office question uses the stage wording. Before filing: "Which Small Claims court office will you file your claim at?"
Only after filing: "Which court office is the claim filed at? It is named at the top of the claim.""

Cause (read in the code): `app/builder/_flow/CaseQuestions.tsx:328` chose the before-filing words only while the question was
being asked (`item?.toFile`, from `src/lib/case-system/caseFile/missingFacts.ts:268`) or when the words first shown on this
visit were those (`wordsRef`). On "Update your story", a case whose office is already answered has no asked item and no words
from this visit, so the page fell back to the bank's after-filing words (`src/lib/case-system/intake/questionBank.ts:900`)
for a case not filed yet, and drew the chooser in filed mode (no suggestions, no plain line, no r. 6.01 (1)).

Courts: Small Claims only (the question is Small Claims'); the person bringing a case before filing gets the before-filing
words; the person sued, and a case already filed, the after-filing words.

## Every place

Worked out (1 owner, already there): `src/lib/case-system/caseFile/factRegistry.ts:61` choosesOfficeToFile(context), read
from the case file by contextOfFile (`:199`). It already decides the question's words where it is asked
(`missingFacts.ts:268`) and the answer's label on page 2 and the case page (`src/lib/case-system/caseFile/flowAnswers.ts:198`,
"Court office you will file at").

Shown:
- `app/builder/_flow/CaseQuestions.tsx:328` page 1: `toFile` now comes from choosesOfficeToFile(contextOfFile(record)), so the
  words, the "why we ask" line and the chooser's mode follow the case's stage whether the office is asked or already held.
  The `wordsRef` comparison for this question goes.
- `src/lib/case-system/intake/questionBank.ts:900` sc-court-office's text, the after-filing words: now the owner's exactly,
  "Which court office is the claim filed at? It is named at the top of the claim." (it said "Which Small Claims court office
  is the claim filed at? …").
- Before-filing words: `src/lib/case-system/copy/flowCopy.ts:446` COURT_OFFICE_TO_FILE.question, already the owner's (13 Dec).

Read elsewhere (checked, unchanged): page 2 and the case page label the answer through flowAnswers.ts (by the same
choosesOfficeToFile); the forms' court boxes through mapHelpers.ts; `src/lib/case-system/caseFile/courtCity.ts:7` quotes the
old words in a comment (updated).

Tests that quote the after-filing words: `scripts/verification/verifyAcceptanceRules.ts:94` (the live rules' "asks where it
was filed" pattern, still matched by the new words: updated to them) and `tests/browser/acceptance/court-office-live.spec.ts:6`
(a comment: updated).

## Owner

`factRegistry.ts` choosesOfficeToFile decides the stage; `flowCopy.ts` COURT_OFFICE_TO_FILE.question and `questionBank.ts`
sc-court-office hold the two wordings.

## How searched

- `grep -rn "court office is the claim filed at"` (questionBank.ts, courtCity.ts comment, verifyAcceptanceRules.ts,
  court-office-live.spec.ts comment).
- `grep -rn "COURT_OFFICE_TO_FILE.question\|COURT_OFFICE_QUESTION"` (CaseQuestions.tsx draws the question; the rest read
  the answer).
- `grep -rn "toFile"` (missingFacts.ts sets it; CaseQuestions.tsx reads it).
