# Places list: fix/one-step-at-a-time (round of 10 Dec 2026, Part 3.8)

## The fact

Which step choices are on screen once the person's step is known. Owner: "the step list (about 30 choices on results, 21
on page 1) is folded behind 'Not right? Choose another step'; only the current step shows." Page 2's card already folds
its list once a step is shown (StageAnswerPanel: the select is hidden while `stageId && !choosingStep`; T2 on the live
run of main 49154067677 showed "Where you are: Settlement conference scheduled" and no list). Page 1's start question
(SituationQuestions `StageQuestion`) drew every step as a button even when the person's step was already set (coming
back through "Change"). All three courts: the same component runs for Small Claims, Civil and Family.

## Every place

Stored (read, not changed):

1. `Situation.stage` (situation/situation.ts), saved by the start questions; read by `StageQuestion`.

Worked out (read, not changed):

2. `src/lib/case-system/situation/situation.ts` `stageChoices`: the step list for the court and side.

Shown:

3. `app/_components/SituationQuestions.tsx:247` `StageQuestion` (page 1's start question): CHANGED. With a step already
   set, only that step shows, pressed, with "Not right? Choose another step", which opens the list. With none set, the
   list shows as before.
4. `app/builder/_components/StageAnswerPanel.tsx:1941` (page 2's and the Overview's card): already folded; its button
   now reads its words from the one copy instead of writing them inline.
5. `src/lib/case-system/copy/flowCopy.ts`: NEW `CHOOSE_ANOTHER_STEP`, the one copy of the words, used by 3 and 4.
6. `app/cases/_components/CaseFilePanel.tsx:144` "(suggested; not right? choose another step)": a note beside a
   suggested step on the case file panel, with no list behind it. Not changed: different words, no list to fold.

Test harness:

7. `tests/browser/harness/situation.ts:89` (the stage question's answerer): opens the list first when the step it must
   pick is not on screen, as a person would.

Count: 7 places; 4 files changed (SituationQuestions.tsx, StageAnswerPanel.tsx, flowCopy.ts, harness/situation.ts).

## Owner

`StageQuestion` (page 1) and the card (page 2) each fold their own list; the words have one owner, `CHOOSE_ANOTHER_STEP`.

## How searched

- `grep -rn -i "choose another step"` over app/, src/, scripts/, tests/.
- `git grep "stageChoices("` for every place the step list is drawn.
- `grep -rn "situation-option"` over tests/ and scripts/ for every test that clicks a step.
- The live run's T2 screens (49154067677) read for page 2's step list.
