# Places: a page-1 answer's label, never an internal name

## The fact

The label a page-1 answer with no slot of its own shows on page 2 ("Your case, together"), the case page and the Case file.
Seen live (Lane B, L-1 desktop, 28 Dec 2026, TL-1-09 and TL-1-10): "letterCancelled — Not known yet" and "startDateWritten
— Not known yet", because FLOW_ANSWER_LABELS had no entry and flowAnswerLines fell back to the fact id. Site owner, 28 Dec
2026, item 1: labels approved ("Start date written in the agreement", "Your letter said you were cancelling"); "Remove the
raw-id fallback (if a label is ever missing, show the question's own words, never an internal name) and add the check that
every page-1 question has a label."

A third question had no label (found by the new check): estimateExceeded (sc-estimate-exceeded). It now shows its question's
own words until the owner approves a short label.

Courts: Small Claims (FLOW_QUESTIONS). Sides: both.

## Every place

Stored (0): a label is not stored.

Worked out (2):
- `src/lib/case-system/caseFile/flowAnswers.ts` flowAnswerLabel (NEW): THE ONE OWNER: the approved label (FLOW_ANSWER_LABELS,
  by fact, then by question), else the question's own words (QUESTION_BANK), never the id. Called by flowAnswerLines
  (`:214`, CHANGED: was `?? fact`).
- `src/lib/case-system/copy/flowCopy.ts:88` FLOW_ANSWER_LABELS (CHANGED: startDateWritten, letterCancelled).

Shown (5), each through flowAnswerLines (not changed):
- Page 2 (`src/lib/case-system/flow/reviewLines.ts:116`, drawn by `app/builder/_flow/CaseTogether.tsx`).
- The case page and the Case file (`src/lib/case-system/caseFile/storyLines.ts:153`, CaseFilePanel / case-file page).
- Page 1's "still to answer" note (`app/builder/_flow/CaseQuestions.tsx:255-262`, CHANGED: its own-claim question's last
  fallback was the field id, and shortLabel (`:261`) read FLOW_ANSWER_LABELS itself; both now call flowAnswerLabel).
- The check: `scripts/verification/verifyPageOneLabels.ts` (NEW, test:page-one-labels): every page-1 question with no slot
  has a label or its question's words; no line falls back to an id; the two approved labels.

Count: 0 stored, 2 worked out (1 new, 1 changed), 5 shown (2 changed). 7 places, 4 changed or new.

## How searched

- `grep -rn "FLOW_ANSWER_LABELS\[" app src`: flowAnswers.ts:214, CaseQuestions.tsx:261.
- `grep -rn "flowAnswerLines" app src`: reviewLines.ts, storyLines.ts, flowAnswers.ts.
- `grep -rn "?? item.field" app src`: CaseQuestions.tsx:255.
- Every FLOW_QUESTIONS entry with no slot and no story extra, checked for a label (3 had none).

## Owner

`src/lib/case-system/caseFile/flowAnswers.ts` flowAnswerLabel.
