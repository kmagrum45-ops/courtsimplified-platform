# Places list: fix/step-from-story-case-page (the step the story gives, on the case page's next-step card as on page 2)

## The fact

The step of a Small Claims case already going whose person answered "not sure" where it is, when their story names the step
(story 21: "He was served on October 28, 2026" -> "Served, defence period running"). Page 2's next-step card opens on that step
with "From your story: ..." (site owner, 3 Dec 2026, cause A). The case page's card said "Where is your case: Not known yet. Add it"
and showed no step, so no form, while the same page's header and "Where the case is" named the step (stepOfCase, #697).
Full live run of #697 (48011096155, screens-21.json T21-07): the case page's form MISSING in story 21, the last form cell.

## Every place

Stored: master_result.casePicture (the case reader's checked reading; written by builder page.tsx readAndStoreCasePicture,
updateMasterResult at :1456); master_result.position.stepId (a step the person chose); the case file's `stage` slot ("settled" for
"not sure" at the start, caseFile.ts).

Worked out:
- src/lib/case-system/intake/caseReader.ts:254 stepAndQuoteFromPicture (the reading's step and its quote).
- src/lib/case-system/stage-map/suggestedStep.ts:87 stepAndQuoteNamedInStory (the step the story names in words, with its words).
- app/builder/page.tsx:1344-1345 page 2's own two lines combining them (scV2Read, scV2FromStory) -- the copy this PR removes:
  both pages call one function, stepAndQuoteFromStory (caseReader.ts), the reading first, else the story's words.
- src/lib/case-system/caseStep.ts:62 suggestedStepForCase (stepFromPicture, else suggestedStageFor): the header's step (stepOfCase);
  unchanged.

Shown:
- app/builder/page.tsx:2008-2015 page 2's StageAnswerPanel: initialStepId, storyQuote, stepNotSure from the story step (unchanged
  behaviour; now from the one function).
- app/cases/[id]/page.tsx:273-285 the case page's StageAnswerPanel: now the same three, from the same function (Small Claims, a stage
  "not sure" at the start, as on page 2), the reading stored with the case (readStoredPicture(master.casePicture)) and the story text
  the case holds (stepStoryText).
- app/builder/_components/StageAnswerPanel.tsx:1554 startingStep, :1897 the "Not known yet" line, :1947 "From your story": unchanged;
  they read the props above.
- app/builder/page.tsx:2276 the civil and Family panel: unchanged (page 2 gives no story step there either).

## How searched

grep `stepNotSure=`, `stepAndQuoteFromPicture`, `stepAndQuoteNamedInStory`, `storyQuote`, `casePicture`, `storedPictureFor`, the words
"Where is your case", "From your story"; read builder page.tsx 1330-1365 and 2000-2025, cases/[id]/page.tsx 268-292, caseStep.ts 62-117.

## Owner

src/lib/case-system/intake/caseReader.ts stepAndQuoteFromStory (the step and quote the story gives); the header's step stays
caseStep.ts stepOfCase.

## Built (8 Dec 2026)

- caseReader.ts `stepAndQuoteFromStory` (new, the owner): page 2's two inline lines moved here, unchanged in what they return.
- app/builder/page.tsx: scV2FromStory = stepAndQuoteFromStory(...) (was scV2Read + stepAndQuoteNamedInStory by hand).
- app/cases/[id]/page.tsx: `fromStory` from the same function when the case's stage owner says "already-started" (caseStep.ts
  caseStageOf: a case already going, stage not sure, nothing confirmed since -- read there, not again here, so the side guard's
  start-answer readers do not grow); initialStepId = chosen step, else the story's step; storyQuote; stepNotSure only when the
  story gives no step.

Guards: test:step-one-owner (3 new checks: the function's result; both pages call it; no page combines the two by hand -- proven to
fail with the old case page); test:case-reader's pinned-text check of page 2 replaced by what the function returns (the reading wins;
the words only without one; page 2 calls it).

Suites that read the changed files and fail on main 529824ae too, unchanged here (run on main in this worktree): verifyCaseEvents
("the analysis save site writes intakeFacts"), verifyCaseLoadRestore ("stores the completed intake as master_result.intakeData"),
verifyMountConditions ("the intake section is hidden by a named value"), verifyNoStaleIntake ("starting a new case clears the story").
