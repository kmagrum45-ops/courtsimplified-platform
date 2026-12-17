# Places list: fix/change-opens-filled

## The fact

"Change" on an answer the case already holds opens with the current value filled in (owner's round of 15 Dec 2026, E4). T1's "Evidence you have" and T2's date and evidence lines opened empty on page 2.

Cause: the one change control, `app/_components/ChangeAnswer.tsx`, starts its text box with `useState("")` whatever the held value is. Its choice, multi and yes/no kinds already show the held answer; only the typed kind did not.

This applies in every court, to both sides: ChangeAnswer is used on page 2, the review, and the case page's "Change" (through the review's `?change=<fact>`).

## Every place

### Stored (1)

- The slot's value (`caseFile.ts` `Slot.value`), passed in as `current` by each caller below.

### Worked out (2)

- `src/lib/case-system/caseFile/caseFile.ts:1564` `slotText`: a held value in plain words (a day, an amount as "$4,500", a list joined, a month as written). The box text comes from it, with the court format for a day ("August 15, 2026", the box's own example format).
- `app/_components/ChangeAnswer.tsx:81` (the box's starting text) and `:116` (`saveUnsent`: an unchanged box is no change, so a Confirm pressed with it open never turns a story value into the person's answer).

### Shown (4 callers, 1 control)

- Page 2 "Your case, together": `app/builder/_flow/CaseTogether.tsx:222` (`current={line.value}`). `WordsChange` (`:103`) already opens filled (`setDraft(current)`).
- The review (also reached from the case page's and Case file's "Change"): `app/_components/IntakeReviewPanel.tsx:384` (`current={slot.value}`).
- "Add it" on a fact not answered yet: `app/_components/NotAnsweredYet.tsx:28` (`adding`, nothing held, so the box stays empty).
- Page 1's chosen answer: `app/builder/_flow/CaseQuestions.tsx:266`. Change shows the same select with the value chosen. Already filled; not changed.

Not changed, by design: the step card's "No, change it" on a story date (`app/builder/_components/StageAnswerPanel.tsx:2211`). It is the person's No to the story's day, and filling the box with the day they refused would count it if they pressed Count. A plain "Change" there already opens with the entered day (`:2201`).

Count: 1 stored, 2 worked out, 4 shown (7).

## Owner

`ChangeAnswer.tsx` is the one change control (its header: "THE ONE CONTROL FOR CHANGING OR REMOVING AN ANSWER ALREADY GIVEN"). The text comes from `slotText`, the case file's one value-to-words function.

## How searched

- `grep -rn "<ChangeAnswer\b" app`: CaseTogether.tsx:222, IntakeReviewPanel.tsx:384, NotAnsweredYet.tsx:28.
- `grep -rn "REVIEW_CHANGE\|>Change<\|\"Change\"" app`: the other Change controls (CaseQuestions, CourtOfficeChoice, StageAnswerPanel, CaseFilePanel links to the review, FamilyIntake's name). Each was read; the ones that open a box already fill it, except the story-day No above.
- `grep -rn "change-answer-text" tests`: every browser test clears the box (`fill`) before typing, so a filled box changes none of them.
