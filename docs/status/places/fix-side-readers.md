# Places list: fix/side-readers (the story readers of side, and the question tables)

Round 11 (site owner, 6 Dec 2026), decisions (d) and (e). Branch `fix/side-readers`, from main 728f2061. The fact is the
person's SIDE (bringing or responding). The 133-place list is `fix-side-one-owner.md`; the row-by-row state is
`fix-side-finish.md`. This branch moves rows 38, 39, 40, 66, 67, 71, 72, 117 (story readers) and row 78 (the question
tables) to one reader and the one owner (`src/lib/case-system/caseFile/side.ts`).

## Every place

Each entry is a site file this branch changes and its first site (file:line, at main 728f2061).

(d) The story readers of side.

- app/builder/_components/storyAnswers.ts:142-163 `civilRoleFromStory` / `familyRoleFromStory` (row 38): kept, renamed `sideFromStory`, answers in the owner's tokens.
- src/lib/case-system/caseFile/storyReader.ts:199 the one story reader's call of it (row 38).
- app/builder/_components/guidedFields.ts:101 and :230 the chat's offer of "Your side" from the story (row 38 consumer).
- app/_components/IntakeRecovery.tsx:846 the story cross-check (row 96 consumer; reads the reader's side through sideWordOf).
- src/lib/case-system/familyStoryReading.ts:58 `respondingInFamilyStory` (row 39): deleted.
- app/builder/_components/FamilyStatusTriage.tsx:179 (row 71) and :122-124 its re-export of that reader.
- app/builder/_components/FamilyIntake.tsx:995 (row 117) and :55.
- app/builder/page.tsx:1385 (row 72) and :61.
- app/builder/_components/motionToChange.ts:282 a comment naming it.
- src/lib/case-system/intakeReview.ts:773 and :832 `SIDE_CUES` (row 40): deleted.
- src/lib/case-system/intelligence/narrativePrefill.ts:160-180 (row 67) story phrases for the person's side.
- src/lib/case-system/familyAiIntakeNormalizer.ts:253-285 `normalizeRole` phrase lists (row 66).

(e) The question tables (row 78).

- src/lib/case-system/intake/selectQuestions.ts:56 `evaluateFactCondition`: a `role` condition is read through `sideWordOf` (side.ts).
- src/lib/case-system/intake/questionBank.ts:231-738 (24 `appliesWhen` role entries): the value is "bringing" / "responding".
- src/lib/case-system/intake/educationTopics.ts:193-342 (5 `surfacedWhen` role entries): the same.

## How searched

`grep -rnE "civilRoleFromStory|familyRoleFromStory|respondingInFamilyStory|SIDE_CUES"` over app, src, scripts, tests;
`grep -rn 'field: "role"'` over app, src, scripts, tests; `grep -rn evaluateFactCondition`; `grep -rn appliesWhen`; the
guard's own list (`SIDE_GUARD_LIST=1 node --import tsx scripts/verification/verifySideOneOwner.ts`); the words on screen
("Your story says", "From what you told us"). Readers compared on every story with an answer key in
`scripts/verification/storyReview/stories.ts`, `tests/browser/storyPackMore.ts`, `tests/browser/matrix/matrixStories.ts`
and `docs/acceptance/small-claims-journeys.md` (the table is in the PR text).

## Owner

`src/lib/case-system/caseFile/side.ts` (`Side`, `sideWordOf`, `sideOfParts`, `retrievalSideOf`). The one story reader of
side: `sideFromStory` in `app/builder/_components/storyAnswers.ts`, called only by the one story reader
(`caseFile/storyReader.ts`, through `statedInStory`) and by the narrative prefill and the Family normaliser, never
written into the case file's side slot (a suggestion the person confirms, s. 4).

## Own-way counts (rows of fix-side-finish.md)

Before (main 728f2061): 42 still own-way. After: see the end of this file, written when the branch is finished.
