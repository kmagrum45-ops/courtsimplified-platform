# Places list: fix/side-finish (side, finished)

Round 9, item 2 (site owner). Branch `fix/side-finish`, from main 6edcf84b. The fact is the person's SIDE (bringing or
responding). The full 133-place list is `fix-side-one-owner.md`; this branch finishes it: the guard `verifySideOneOwner.ts`
is extended to see the places an independent review found that the old guard could not, and each place the extended guard
finds is moved to the one owner (`src/lib/case-system/caseFile/side.ts`) or declared with a reason.

## Every place

Each entry is a site file this branch changes and its first site (file:line, at main 6edcf84b).

- app/_components/IntakeReviewPanel.tsx:479 the Small Claims form's side box written from the chat answer by `includes`.
- app/_components/IntakeRecovery.tsx:847 the story cross-check's own map from a word to a side.
- app/api/case/resolve-stage/route.ts:86 `roleFrom`, an own check of the two role words.

- app/_components/StrategyPanel.tsx:27 a side that is not known was sent to the strategy route as the plaintiff.
- app/builder/_components/guidedFields.ts:165 (and :175, :274) questions shown by the side box, compared with "respondent" / "defendant" by words.
- app/builder/_components/FamilyIntake.tsx:302 (and :877, :995, :1013) the Family form's saved side read by its own words.
- app/builder/_components/CivilIntake.tsx:1084 the Civil box's own words for the side shown to the person.
- app/builder/_components/stageFromAnswers.ts:80 (and :88, :91, :190) the saved side and the chat answer read by its own role words.
- app/builder/page.tsx:2100 the Family child-support gate read the saved role by "respondent".
- src/lib/case-system/caseFile/side.ts:34 the owner: "suing me" / "sued me" read as responding (a form's word "suing" alone is still bringing).
- src/lib/case-system/intake/caseStageDerivation.ts:90 the stage from the chat's role, by "defendant".
- src/lib/case-system/intake/orchestrateIntakeTurn.ts:438 (and :468, :471) the chat's kind of claim by the role "defendant".
- src/lib/case-system/intakeReview.ts:188 (and :721, :756) the review's role copies read by words, and an unknown answer written as "plaintiff".
- src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:263 (and :284) the role box read by `includes`.
- src/lib/case-system/situation/situation.ts:364 the court's words for a side written again (now sideWordsOf).

Every other site the extended guard finds (142 sites in 48 files after this branch; 180 in 58 files on main 6edcf84b) is DECLARED in
scripts/verification/verifySideOneOwner.ts with its count and why (a story reader that only offers, a step id, a document id, a court's party
label, a PDF field name, the AI layer's own token, an older engine). No file other than those named above is changed in app/ or src/.

### The 38 places the reviewer found "strictly their own way" (rows of fix-side-one-owner.md), at the end of this branch

- Moved to the owner and the copy deleted (14): 8, 9, 12, 42, 43, 44, 47, 64, 77, 82, 96, 98, 117, 132.
- Moved in part, the rest declared (2): 65 (the role box now goes through sideWordOf; two story phrases stay), 100 (the box words; SMALL_CLAIMS_ROLE_WORDS is a label table).
- Not moved (22): story readers that only offer a side (38, 39, 40, 67, 71, 66), the AI reading's own token set (15, 16, 62), stored
  copies the guard cannot see (6, 7, 10, 11), the chat's question bank and options (78, 99, 128, 129, 131), the home card's fact rows (115),
  and the two that need an owner decision (69 the Forms page's stage order, 86 and 114 the generated PDF, which always puts the person in the plaintiff's boxes).

## How searched

Ran the extended guard with `SIDE_GUARD_LIST=1 node --import tsx scripts/verification/verifySideOneOwner.ts` (it prints every
site by file and shape); grep of the owner's function names (`sideWordOf`, `sideOfParts`, `retrievalSideOf`,
`bringsTheCase`, `respondsToTheCase`, `sideWordsOf`) and of the words on screen; the reviewer's findings
(`side-reviewer.md`, 25 places the old guard missed, 38 of 133 places strictly their own way).

## Owner

`src/lib/case-system/caseFile/side.ts`: `sideWordOf` (any word to bringing / responding / nothing), `sideOfParts` (the
order), `retrievalSideOf` (the AI's two tokens). Read through `bringsTheCase` / `respondsToTheCase` (caseFile.ts). The
court's own words for a side: `sideWordsOf` (sideWords.ts).
