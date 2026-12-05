# Places list: fix/start-stage-question

Written before any code (`docs/BEFORE_ANY_CHANGE.md` step 3).

## The fact

Where the case is, said from the start answers, before the case's counted days exist. Rows 18 to 20 of
`docs/status/places/fix-stage-line-dates.md` (#649) showed a step's title that states a time, such as "Served with a
claim, time to defend still running" or "Defence period missed, not yet noted in default". That title can disagree with
the card's dates.

**Owner's decision (5 Dec 2026), option (a):** these places show the person's own question for the step instead. It
states no time, so it cannot disagree with the card.

## Every place

7 places: 1 stored, 2 worked out and 4 shown. Of the 4 shown, 3 change and 1 does not.

Stored:
1. The step picked at the start: `src/lib/case-system/situation/situation.ts:352`, `stepFromSituation` →
   `out.stepTitle`. The step id comes from the start answers; only its words change.

Worked out:
2. `src/lib/case-system/situation/situation.ts:352`: `out.stepTitle = findStage(step)?.title`. **This is the copy**: it names
   the step by its title with no counted days to hand.
3. `src/lib/case-system/situation/situation.ts:321` `stageWords`: returns `stepTitle`, or the broad stage.

Shown:
4. The Civil intake "Case stage" box: `app/builder/_components/CivilIntake.tsx:1036`, `{stageWords(fromStart)}`.
5. The Family intake "Case stage" box: `app/builder/_components/FamilyIntake.tsx:1035`, `{stageWords(fromStart)}`.
6. The review list's "Case stage" answer: `src/lib/case-system/intakeReview.ts:149` (`startWords`), shown as its choice
   at `src/lib/case-system/intakeReview.ts:152`.
7. Unchanged: the pages that have the case's counted days already use the dated line from #649, not this.
   - The card: `app/builder/_components/StageAnswerPanel.tsx:625`.
   - The case page: `app/cases/_components/CaseFilePanel.tsx:80`.
   - `src/lib/case-system/caseStep.ts:155`, the timeline, and the AI routes.

## How searched

- Functions: `stageWords(`, `.stepTitle`, `stepTitle:` and `stepTitle?:` in `app/` and `src/` (`.ts` and `.tsx`).
  - `stepTitle` is set only at `situation.ts:352` and read only at `situation.ts:322`.
  - The `stepTitle` callbacks in `app/api/assistant/law/route.ts:127` and `app/api/case/strategy/route.ts:81` are the
    #649 dated line, a different function.
- Words on screen: "Case stage" (CivilIntake.tsx:1034 and FamilyIntake.tsx:1033) and `stage-from-start`.
- Tests that read these words: `scripts/verification/verifyConferenceStages.ts:92` and `:105`, for conference steps, whose
  titles state no time, so they keep their titles. Also `scripts/verification/verifyTimeRanOut.ts`: its not-fixed list
  names situation.ts, and that entry is deleted once fixed.

## Owner

`src/lib/case-system/stage-map/timeRanOut.ts`: a new `stepWordsWithoutDates(stageId)`.
- A step whose title states a time (a step with a time-ran-out link, or the step that link leads to) → the person's own
  question for it (`userQuestion`).
- Any other step → its title.

`src/lib/case-system/situation/situation.ts:352` calls it.

## Changed site files

- `src/lib/case-system/stage-map/timeRanOut.ts`
- `src/lib/case-system/situation/situation.ts`
