# Places: test/step-own-way-counter (the step's OWN-WAY counter)

Owner's note of 8 Dec 2026, item 3: "the step has no counter: build one". This file is the step's places table,
counted by `npm run test:step-one-owner` ("OWN-WAY PLACES: N of M", M = every row but GONE and NOT-STEP; the ceiling may only
shrink, and the count may never rise above origin/main's). Each row's state was read at its line in today's code by a
separate agent; two OWN-WAY rows (27, 92) were re-read by the author of this PR. This PR changes no site code: it only counts.

Files changed: scripts/verification/verifyStepOneOwner.ts (the counter), this file. File count of src/lib/case-system: unchanged.

Date: 2026-12-08. Read-only audit of the worktree `C:/Users/kmagr/cs-step` at `629aa4eb` (main, #704) plus one unrelated
working-tree change (`app/builder/_components/StageAnswerPanel.tsx`, a `data-question-id` attribute on the held-date line).
Nothing was edited or run except searches.

## The owner

`src/lib/case-system/caseStep.ts`. Exports: `stepStoryText` (:43), `noticeStepForCase` (:51), `suggestedStepForCase` (:62),
`caseStepFor` (:85), `stepOfCase` (:113), `chosenStepFor` (:119), `chosenStepIn` (:131), `caseStageOf` (:154),
`caseStageWords` (:176). Private: `startStep` (:143).

## States

- OWNER: inside caseStep.ts. CALLS: gets the case's step (or stage, or words) from a caseStep.ts export, directly or as a
  value a caller got from one (for example `useCaseHome().stepId`, which is `stepOfCase`, layout.tsx:192).
- OWN-WAY: decides or words the case's step/stage by itself. A place that only renders a value decided at another OWN-WAY
  row is OWN-WAY too ("inherits row N"), because it does not read the owner; fixing the row it inherits fixes it.
  "(unreached)" marks own-way code no page reaches today (no caller, or its output blanked); it still counts.
- STORE: where the step/stage is saved (fields, columns, browser storage, page memory). Not counted as own-way.
- NOT-STEP: not the case's step: the stage map itself, a helper that reads ONE input (the start answer, the story, the
  case reader, the claim kind) and that the owner itself calls (its other callers are counted at their own rows), a label,
  a control, a different fact (side, a date, the person's own-claim step).
- GONE: the code no longer exists.

## How searched

1. Every place in `docs/status/places/fix-step-one-owner.md` (103 places; `fact-step.md` is the same 103-place text) and
   `fix-step-one-owner-3.md`, each found again in today's code by name and read at the line.
2. Fresh grep over `app/` and `src/` (`*.ts`, `*.tsx`):
   `deriveCaseStage`, `caseStageFromEvents`, `deriveCaseStageWithEvents`, `stepFromRecordOnly`, `resolveCasePosition`,
   `position\??\.stepId`, `\.stepId\b`, `confirmedStage`, `currentStage`, `current_stage`, `caseStage\b`, `Where the case is`,
   `Where you are`, `Current stage`, `data-fact="step"`; the caseStep exports and their callers
   (`\b(stepOfCase|chosenStepIn|chosenStepFor|caseStageWords|caseStepFor|caseStageOf|suggestedStepForCase|noticeStepForCase|stepStoryText)\(`);
   the helper callers (`\b(stepFromSituation|stepFromPicture|stepAndQuoteFromStory|stepAndQuoteFromPicture|stepNamedInStory|stepAndQuoteNamedInStory|suggestedStageFor|suggestedNoticeStep|stageFromSituation|broadStageOfStep|settledStage|lienStepFor)\(`).
   Reachability checked for the AI analysis modules (`/api/civil/analyze` and `/api/family/analyze` are fetched by
   CivilIntake/FamilyIntake; `/api/small-claims/analyze` has no page caller).

## The table

| n | STATE | file:line | what it does with the step | evidence (the expression, quoted) |
|---|---|---|---|---|
| 1 | STORE | src/lib/case-system/casePosition.ts:71 | `position.stepId`, the step the person chose (or a suggested one saved with a date, row 13) | `stepId: string \| null;` |
| 2 | STORE | src/lib/case-system/casePosition.ts:54-63 | `confirmedStage`, `confirmedStageAt`, `confirmedStageFrom` | `confirmedStage: ConfirmableStage \| null;` |
| 3 | STORE | src/lib/case-system/casePosition.ts:281-291 | `applyPositionPatch`: the check before a step is saved | `} else if (!isStepForCourt(patch.stepId, courtPath)) {` |
| 4 | STORE | app/api/cases/position/route.ts:85-97 | the one route that writes `position` | `applyPositionPatch(readCasePosition(master, ownedCase.court_path), patch, ownedCase.court_path, new Date())` |
| 5 | STORE | src/lib/case-system/situation/situation.ts:56 (read by `situationOfCase` :511) | `situation.stage`, the step picked in the start answers | `stage?: string;` |
| 6 | STORE | app/_components/IntakeRecovery.tsx:717-749 | the intake store's copy of the start answers | `const [situation, setSituation] = useSituation();` |
| 7 | STORE | app/builder/page.tsx:2287-2290 | a step chosen on the builder card written back into `situation.stage` ("going" only) | `const next = answerSituation(situation, "stage", saved.stepId);` |
| 8 | STORE | app/api/case/read/route.ts:64 | `master_result.casePicture`, the case reader's events | `({ ...current, casePicture: picture })` |
| 9 | STORE | app/builder/page.tsx:1052; app/api/cases/route.ts:173-176; src/lib/case-system/intakeCheckpoint.ts:187 | `cases.current_stage` column | `current_stage: stage,` |
| 10 | STORE | app/builder/page.tsx:866-870; app/api/cases/route.ts:113-116 | `persistedRecord.stage` | `stage: body.stage \|\| persistedRecord.stage \|\| existing.stage \|\|` |
| 11 | STORE | app/builder/_components/CivilIntake.tsx:810; FamilyIntake.tsx:296, 704 | the intake forms' own `caseStage` field, saved | `caseStage: input.caseStage,` |
| 12 | STORE | master_result `stage` / `proceduralStage` / `currentStage` (read at formsStage.ts:26, generate-form/route.ts:668) | older keys, no writer in app/src | `for (const key of ["stage", "proceduralStage", "currentStage"])` |
| 13 | STORE | app/builder/_components/StageAnswerPanel.tsx:1828-1834 | giving a date saves the step shown, even a suggested one | `stepId: stageId \|\| null,` |
| 14 | STORE | app/builder/_components/StageAnswerPanel.tsx:1715-1716 | choosing a step saves it | `if (caseId) void savePosition(caseId, { stepId: id \|\| null });` |
| 15 | STORE | app/builder/_components/positionSave.ts:414-434 | `savedParts`, this page's memory of what was saved | `const savedParts = new Map<string, SavedParts>();` |
| 16 | STORE | src/lib/case-system/storage/pendingPositionSaves.ts:50; intakeStorageKeys.ts:457 | a step save on its way, in session storage | `PENDING_POSITION_SAVE_KEY = "courtSimplifiedPendingPositionSave:"` |
| 17 | STORE | app/builder/page.tsx:279, 283, 424, 1292 | builder memory: `confirmedStage`, `lastConfirmedRef`, `positionThisVisit`, `scV2ShownStep` | `const [positionThisVisit, setPositionThisVisit] = useState<{` |
| 18 | STORE | app/builder/_components/StageAnswerPanel.tsx:1565, 1572 | card memory: `stageId`, `chosenHere` | `const [stageId, setStageId] = useState(startingStep);` |
| 19 | STORE | app/builder/page.tsx:1032 | the saved stage and step wiped when the facts change | `confirmedStage: null, confirmedStageAt: null, confirmedStageFrom: null, stepId: null, stepChosenAt: null` |
| 20 | NOT-STEP | src/lib/case-system/stage-map/stageMap.ts:2696-2705 | the stage map: `findStage`, `pathwayOf`, `stagesForPathway` | `export function findStage(id: string): CaseStage \| undefined {` |
| 21 | NOT-STEP | src/lib/case-system/stage-map/stageSequence.ts:546 | the map's order of steps | `export function movesFrom(stageId: string): StageMove[] {` |
| 22 | OWNER | src/lib/case-system/caseStep.ts:85 | `caseStepFor`: chosen, else start step, else suggested | `if (position.stepId) return position.stepId;` |
| 23 | OWNER | src/lib/case-system/caseStep.ts:119 | `chosenStepFor` | `return chosenStepIn(readCasePosition(master, courtPath), situationOfCase(master), courtPath);` |
| 24 | OWNER | src/lib/case-system/caseStep.ts:143 | `startStep` | `chosenStepIn({ ...readCasePosition(master, courtPath), stepId: null }, ...)` |
| 25 | OWNER | src/lib/case-system/caseStep.ts:62 | `suggestedStepForCase`: notice, else case reader, else the stage's default | `suggestedStageFor(courtPath, confirmedStage, responding, stepStoryText(master, courtPath))` |
| 26 | OWNER | src/lib/case-system/caseStep.ts:154 | `caseStageOf`, the broad stage | `const settled = settledStage(readCasePosition(master, courtPath));` |
| 27 | OWN-WAY | src/lib/case-system/caseRecord.ts:249-252 | `startStepOf`: a second copy of `startStep` / `chosenStepIn` | `const picked = courtPath ? stepFromSituation(situationOfCase(master), courtPath) : null; ... settled === broadStageOfStep(picked)` |
| 28 | OWN-WAY | app/builder/_components/StageAnswerPanel.tsx:1530-1539, 1563-1564 | the card's own suggestion order (copy of `suggestedStepForCase`) and starting step | `const suggested = noticeFirst ? (noticeStepId as string) : readStep \|\| stepFromPicture(courtPath, picture, responding, sideFromRecord) \|\| suggestedStageFor(courtPath, confirmedStage, responding, storyText);` |
| 29 | STORE | app/builder/_components/StageAnswerPanel.tsx:1699 | `chooseStep`: the person's pick | `function chooseStep(id: string) {` |
| 30 | NOT-STEP | app/builder/_components/StageAnswerPanel.tsx:480 | `stageAfterTimeRanOut`: the map's `whenTimeRunsOut` step | `export function stageAfterTimeRanOut(stepId: string, deadlines: ...` |
| 31 | NOT-STEP | src/lib/case-system/situation/situation.ts:202 | `stepFromSituation`: helper, the start answer's step (the owner calls it) | `export function stepFromSituation(situation: Situation, court: ...)` |
| 32 | NOT-STEP | src/lib/case-system/situation/situation.ts:214 | `broadStageOfStep`: helper, a step id's broad stage (the owner calls it) | `if (/conference\|pretrial\|mediation\|dispute-resolution/.test(id)) return "conference";` |
| 33 | NOT-STEP | src/lib/case-system/situation/situation.ts:458 | `settledBySmallClaimsStep`: what a step settles (served, defence) | `export function settledBySmallClaimsStep(stepId: string)` |
| 34 | NOT-STEP | src/lib/case-system/situation/situation.ts:491 | `stageFromSituation`: helper (the owner calls it) | `if (situation.where === "served") return { stage: "responding", ...` |
| 35 | OWN-WAY | src/lib/case-system/situation/situation.ts:382-395 | `situationAnswers`: the case stage and step title from the start answers alone (no agreement with a later stage) | `const step = stepFromSituation(situation, court); out.caseStage = ... step ? broadStageOfStep(step) : "responding" ...; if (step) out.stepTitle = stepWordsWithoutDates(step);` |
| 36 | NOT-STEP | src/lib/case-system/situation/situation.ts:168 | `stageChoices`: the steps offered at the start | `export function stageChoices(situation: Situation): CaseStage[] {` |
| 37 | OWN-WAY | app/builder/_components/stageFromAnswers.ts:124-139, 225-231 | `stageRecordedFromAnswers` / `stageOfCaseGoing`: a second copy of `caseStageOf` | `const fromSituation = situation ? stageOfCaseGoing(courtPath, situation) ?? stageFromSituation(situation) : null;` |
| 38 | OWN-WAY | app/builder/_components/stageFromAnswers.ts:221-223 | `suggestionForSide`: its own rule for the suggested stage | `return responding && (stage === "already-started" \|\| stage === "not-sure") ? "responding" : stage;` |
| 39 | NOT-STEP | src/lib/case-system/stage-map/suggestedStep.ts:94 | `suggestedStageFor`: helper, a stage's default step (the owner calls it) | `export function suggestedStageFor(` |
| 40 | NOT-STEP | src/lib/case-system/stage-map/suggestedStep.ts:27, 87 | `stepNamedInStory` / `stepAndQuoteNamedInStory`: helper, fixed phrases | `export function stepNamedInStory(courtPath, responding, story): string` |
| 41 | NOT-STEP | src/lib/case-system/intake/caseReader.ts:250, 278 (`STEP_BY_EVENT`) | `stepFromPicture` / `stepAndQuoteFromStory`: helper, the case reader's step | `export function stepFromPicture(court: StagePathway, picture: ...` |
| 42 | NOT-STEP | src/lib/case-system/claim-types/noticeStep.ts:41 | `suggestedNoticeStep`: helper (the owner calls it via `noticeStepForCase`) | `export function suggestedNoticeStep(args: {` |
| 43 | OWN-WAY | src/lib/case-system/caseFile/caseFile.ts:345, 377-386 | the case file's "stage" slot: its own order, never the confirmed stage | `if (typeof position.stepId === "string" && position.stepId) give(file, "stage", position.stepId, "step");` and `give(file, "stage", stepFromSituation(situation, situation.court ?? court), "situation:stage")` |
| 44 | OWN-WAY | src/lib/case-system/caseFile/caseFile.ts:431 | a form's `caseStage` fills the slot unless the start answered | `if (key === "caseStage" && situation.where) continue;` |
| 45 | OWN-WAY | src/lib/case-system/caseFile/stageHeld.ts:20-27 | `stageHeldElsewhere`: the stage from the slot | `const slot = file?.stage; ... return slot.value === "not-sure" ? { kind: "settled" } : { kind: "known", stage: slot.value };` |
| 46 | OWN-WAY | src/lib/case-system/caseFile/situationHeld.ts:67-71 | the slot fills the start's stage question | `const stage = heldElsewhere(file.stage); ... else if (stageChoices(out).some((step) => step.id === value)) out.stage = value;` |
| 47 | OWN-WAY | app/builder/page.tsx:1293 | `scV2Stage`, the Small Claims results stage | `const scV2Stage = scV2Results ? stageRecordedFromAnswers(courtPath, null, "not-sure", situation)?.stage ?? null : null;` |
| 48 | OWN-WAY | app/builder/page.tsx:1345 | `scV2FromStory`, the Small Claims results' story-read step | `stepAndQuoteFromStory("small-claims", casePicture, respondingSide, sideIsKnown, builderCaseFile.storyText \|\| ...)` |
| 49 | OWN-WAY | app/builder/page.tsx:1238-1270 | the builder's confirmed stage after a run | `storedPositionOnCase?.confirmedStage && storedPositionOnCase.confirmedStageFrom !== "answers" ? ...`; `const settledStage = stored ?? fromAnswers?.stage ?? null;` |
| 50 | OWN-WAY | app/builder/page.tsx:163-171, 313-318 | `getStageForPersistence` / `detectedStage`: the AI analysis's stage offered as the suggestion | `analysis?.intelligence?.proceduralPosture?.stage \|\| caseData?.caseStage \|\| analysis?.caseStage \|\| "not-sure"` |
| 51 | OWN-WAY | app/builder/page.tsx:1396-1402 | `respondingStep`: its own step order (no start step), for the draft offer and motion mover | `positionThisVisit.stepId \|\| readCasePosition(existingMasterResult, courtPath).stepId \|\| stepFromPicture(...) \|\| stepNamedInStory(...)` |
| 52 | OWN-WAY | app/cases/[id]/page.tsx:124-127 | the case page's suggested stage | `(unsettledFromAnswers ? null : position.confirmedStage) ?? suggestionForSide(asConfirmable(events?.stage.stage) ?? asConfirmable(caseRecord.current_stage) ?? "not-sure", responding)` |
| 53 | OWN-WAY | app/cases/[id]/page.tsx:132-133 | the case page's confirmed stage (copy of `caseStageOf`) | `const confirmed = (unsettledFromAnswers ? null : position.confirmedStage) ?? fromSituation?.stage ?? null;` |
| 54 | CALLS | app/cases/[id]/page.tsx:134 | the case page's chosen step | `const chosenStep = courtPath ? chosenStepIn(position, situation, courtPath) : null;` |
| 55 | OWN-WAY | app/api/cases/events/route.ts:365; src/lib/case-system/events/caseStageFromEvents.ts:123; src/lib/case-system/intake/caseStageDerivation.ts:77 | a broad stage from recorded events | `const stage = deriveCaseStageWithEvents(intakeFacts as never, rows);` |
| 56 | GONE | app/api/case/resolve-stage/route.ts | the resolver route | deleted 7 Dec 2026 (app/api/case/stage-answer/route.ts:9: "had no caller and was deleted") |
| 57 | OWN-WAY | src/lib/case-system/stage-map/resolveCasePosition.ts:182, 205; resolveStage.ts:180 (prompt) | (unreached: no caller in app/src, eval scripts only) an AI or the lien rule picks one step id | `stage: { kind: "suggested", stageId: lienStepFor(story, side), confidence: 0.8, ... }` |
| 58 | OWN-WAY | src/lib/case-system/understanding/understandCase.ts:365, 429-436 | (unreached: blanked at :692 for the only route, intakeOnly) the home reading's step | `: lienStepFor(story, understanding.side)` |
| 59 | NOT-STEP | app/builder/_components/StageAnswerPanel.tsx:1905 | heading "What happens next at your exact step" | static text |
| 60 | OWN-WAY | app/builder/_components/StageAnswerPanel.tsx:1931-1935 | "Suggested step:" or "Your step:": its own chosen-or-suggested rule | `stageId === suggested && stageId !== savedStep && stageId !== chosenHere && !fromOwnAnswers ? "Suggested step: " : "Your step: "` |
| 61 | STORE | app/builder/_components/StageAnswerPanel.tsx:1937-1941 | "Use the suggestion" saves the step | `onUse={() => chooseStep(stageId)}` |
| 62 | NOT-STEP | app/builder/_components/StageAnswerPanel.tsx:1954 | "Not right? Choose another step" (a control) | static text |
| 63 | NOT-STEP | app/builder/_components/StageAnswerPanel.tsx:1963-1968 | "Where is your case?" list of the map's steps | `onChange={(event) => chooseStep(event.target.value)}` |
| 64 | OWN-WAY | app/builder/_components/StageAnswerPanel.tsx:1909-1912, 1564 | "Where is your case: Not known yet", from the slot's "not sure" (callers builder :2017, :2281, case page :295) | `const startingStep = savedStep \|\| (stepNotSure ? "" : suggested);` with `stepNotSure={factStatus(builderCaseFile, "stage") === "settled" && ...}` |
| 65 | OWN-WAY | app/builder/_components/StageAnswerPanel.tsx:1917 | the line saying the step is a notice step | `noticeFirst && suggested === stageId` |
| 66 | OWN-WAY | app/builder/_components/StageAnswerPanel.tsx:1959-1960 | "From your story:" quote under a story-read step (inherits rows 48, 71) | `storyQuote && stageId && stageId === initialStepId && !choosingStep` |
| 67 | OWN-WAY | app/builder/_components/StageAnswerPanel.tsx:681 | "Where you are:" the card's step (inherits row 28 when nothing is chosen) | `Where you are: <span data-fact="step">{timeRanOutWords ?? summary.title}</span>` |
| 68 | OWN-WAY | app/builder/_components/StageAnswerPanel.tsx:675 | "Where you are:" once time ran out (inherits row 28) | `<span data-fact="step">{timeRanOutWords ?? ranOut.title}</span>` |
| 69 | OWN-WAY | app/builder/page.tsx:1999-2027 | the Small Claims results card: story-read step first, its own stage, no notice step, "Your step" | `initialStepId={savedPosition.stepId ?? (scV2FromStory.step \|\| chosenStepIn(savedPosition, situation, courtPath))}`, `confirmedStage={scV2Stage}`, `fromOwnAnswers` |
| 70 | CALLS | app/builder/page.tsx:2264-2272 | the Civil and Family results card's starting step (its stage is row 49's) | `initialStepId={savedPosition.stepId ?? chosenStepIn(savedPosition, situation, courtPath)}` |
| 71 | OWN-WAY | app/cases/[id]/page.tsx:140-142, 281-295 | the case page card's starting step: the story-read step when none is chosen | `initialStepId={chosenStep ?? (fromStory.step \|\| null)}` with `fromStory = ... stepAndQuoteFromStory("small-claims", ...)` |
| 72 | CALLS | app/builder/_components/StageConfirmation.tsx:131-150 | the stage line (was "Stage recorded:"): the step the page passes, in StepWords (B1, fix/b1-step-words) | `stepLine(confirmedStage)` renders `<StepWords label stepId={shownStep} ... />`; the case page passes stepOfCase (homeStepId), the results page the card's shown step |
| 73 | OWN-WAY | app/builder/_components/StageConfirmation.tsx:112-117 | "Stage recorded:" for a stage held in the slot (row 45) | `held?.kind === "known" ? stepWords ?? findStage(held.stage)?.userQuestion ?? (... labelFor(held.stage as UniversalStage ...` |
| 74 | CALLS | app/builder/page.tsx:2241 | results page "Stage recorded" step words | `findStage(savedPosition.stepId ?? chosenStepIn(savedPosition, situation, courtPath) ?? "")?.userQuestion` |
| 75 | CALLS | app/cases/[id]/page.tsx:233 | case page "Stage recorded" step words | `findStage(chosenStep ?? "")?.userQuestion` (chosenStep = `chosenStepIn`, row 54) |
| 76 | NOT-STEP | app/cases/[id]/page.tsx:247-248 | "You confirmed this on ..." (a date) | `formatDate(position.confirmedStageAt)` |
| 77 | OWN-WAY | app/cases/[id]/page.tsx:256-259 | "What your records say:" the events stage (row 55) | `What your records say: {getStageLabel(events.stage.stage as UniversalStage)}` |
| 78 | CALLS | app/cases/_components/CaseFilePanel.tsx:85, :155 | "Where you are" on the case page and Forms tab: StepWords on stepOfCase; the saved value in savedStageWords (its own BROAD table deleted, B1) | `<StepWords stepId={step} countedLine={stageLine?.(step) ?? null} />`; `savedStageWords(slot.value, ...)` |
| 79 | CALLS | app/cases/_components/CaseFilePanel.tsx:155-158 | NEW (from the -3 list): the suggested step when the slot is empty | `fact === "stage" && slot.state !== "answered" && step && findStage(step)` with `step={stepOfCase(master, courtPath) \|\| null}` (CaseFactsPanel.tsx:32) |
| 80 | CALLS | app/cases/[id]/case-file/page.tsx:189-191 | printable step section: StepWords on the saved case (the "Exact step" line and the raw confirmed-stage fallback deleted, B1) | `<StepWords master={caseRecord.master_result} courtPath={...} />` |
| 81 | CALLS | app/cases/[id]/case-file/page.tsx:97, 192 | printable "Exact step:" | `const step = stepId ? findStage(stepId) : undefined;` (stepId = layout `stepOfCase`) |
| 82 | CALLS | app/dashboard/page.tsx:117 | the dashboard card's step: StepWords on the saved case; the read now carries the checkpoint's sections, intakeData, intakeFacts, intakeAnswers and casePicture, so stepOfCase sees what the case page sees; its own "Court stage" function deleted (B1, correction 2 of 8 Dec 2026) | `<StepWords label master={record.master_result} courtPath={record.court_path} />` |
| 83 | CALLS | app/cases/[id]/page.tsx:406 | case page overview "Current stage" | `stageWords={caseStageWords(master, courtPath)}` |
| 84 | CALLS | app/builder/page.tsx:2326 | results page overview "Current stage" (map title, without the counted dates line) | `stageWords={findStage(chosenStepIn(savedPosition, situation, courtPath) ?? "")?.title ?? null}` |
| 85 | OWN-WAY | app/builder/_components/IntelligenceOverviewPanel.tsx:148, 394 | "Current stage" falls back to the AI analysis's stage in its own words | `const caseStage = (confirmedStage \|\| analysis.caseStage)`; `["Current stage", stageWords ?? displayStage(caseStage)]` |
| 86 | OWN-WAY | app/builder/_components/IntelligenceOverviewPanel.tsx:156, 449 | "Where your case is now: Claim already filed and served" from the analysis's documents | `documents.includes("plaintiffs-claim") && documents.includes("affidavit-service")` |
| 87 | OWN-WAY | app/cases/[id]/timeline/page.tsx:105-106; app/cases/_components/CaseTimeline.tsx:298-308 | "Your step" (owner's step, CALLS) else the raw confirmed stage, else the events stage | `: confirmedStage ? stageLabel(confirmedStage) : stageLabel(data?.stage.stage ?? "unknown")` with `confirmedStage={readCasePosition(caseRecord.master_result, courtPath).confirmedStage}` |
| 88 | CALLS | app/cases/[id]/layout.tsx:248 | the gate page's top line | `situationLine(situationOfCase(caseRecord.master_result), stepOfCase(caseRecord.master_result, ...) \|\| null)` |
| 89 | CALLS | app/cases/[id]/layout.tsx:296-297 | the case header "now:" (data-fact="step") | `caseStageLine(record.master_result, record.court_path, stepOfCase(record.master_result, home.courtPath))` |
| 90 | CALLS | app/forms/FormsWorkspace.tsx:904-905 | the forms page's top line (data-fact="step") | `situationLineParts(situationOfCase(masterResult), stepOfCase(masterResult, path) \|\| null)` |
| 91 | OWN-WAY | app/_components/SituationQuestions.tsx:227-234 (drawn at IntakeRecovery.tsx:775, 800, 824) | page 1 / page 2 top line "now:": the start answer's step, though the saved case is passed in | `const line = situationLineParts(situation);` (no chosen step; `savedMaster` is at hand) |
| 92 | OWN-WAY | src/lib/case-system/situation/situation.ts:298 | the top line's fallback step when no step is passed | `const step = chosenStep === undefined ? stepFromSituation(situation, situation.court) : chosenStep;` |
| 93 | STORE | app/_components/SituationQuestions.tsx:150, 243-250 | the start's "What has happened in the case so far?" pick | `onPick={(value) => save("stage", value)}` |
| 94 | OWN-WAY | app/builder/_components/CivilIntake.tsx:1031-1033; FamilyIntake.tsx:1030-1032 | "Case stage" box (inherits row 35) | `{stageWords(fromStart)}` |
| 95 | OWN-WAY | app/builder/_components/CivilIntake.tsx:550; FamilyIntake.tsx:317 | the forms' case stage: start answers, else its own "going" rule | `fromStart.caseStage ?? (situation.where === "going" && storedInput.caseStage === "starting-case" ? "already-started" : storedInput.caseStage)` |
| 96 | OWN-WAY | src/lib/case-system/intakeReview.ts:138, 154 | review list "Case stage" (inherits row 35) | `key === "caseStage" ? stageWords(fromStart) ?? undefined` |
| 97 | OWN-WAY | src/lib/case-system/forms/applicabilitySuggestions.ts:206 | Forms reasons: "the step the person picked" read as `position.stepId` only (a start step is not chosen) | `const stepAnswer = record.position.stepId ? STEP_ANSWERS[last]?.[record.position.stepId] : undefined;` |
| 98 | CALLS | src/lib/case-system/forms/applicabilitySuggestions.ts:217 | Forms reasons: "The step shown for your case is" | `caseStepFor(master, pathway, record.side?.value === "responding", { requireConfirmedStage: true })` |
| 99 | OWN-WAY | src/lib/case-system/forms/applicabilitySuggestions.ts:236 | NEW: notice-of-action answer from the raw confirmed stage | `record.position.confirmedStage === "starting-case" && side !== "responding"` |
| 100 | NOT-STEP | app/_components/ChangeAnswer.tsx:41 | the label "Where the case is" | `stage: "Where the case is",` |
| 101 | OWN-WAY | app/_components/CaseUnderstandingCard.tsx:144-148 | (unreached: `stage` blanked, understandCase.ts:692) "Where it stands:" in the AI's words | `<span ...>Where it stands: </span>{understanding.stage}` |
| 102 | CALLS | app/cases/_components/CaseFactsPanel.tsx:27 | deadlines on the case page and Forms tab, for the step | `deadlines={caseDeadlines(master, courtPath, stepId \|\| null)}` (stepId from `useCaseHome`) |
| 103 | CALLS | app/cases/[id]/case-file/page.tsx:106-138 | printable deadlines for the step | `const counted = caseDeadlines(master, courtPath, stepId \|\| null);` |
| 104 | CALLS | app/api/workspace/organisation/route.ts:366 | workspace / printable deadlines | `caseStepFor(ownedCase.master_result, record.courtPath, responding, { requireConfirmedStage: true })` |
| 105 | CALLS | app/cases/[id]/forms/page.tsx:25, 37, 47-50 | Forms tab: the step's forms (no longer waits on `position.confirmedStage`) | `const { caseRecord, courtPath, stepId, record, responding } = useCaseHome();` and `noticeStepForCase(...)` |
| 106 | CALLS | app/cases/[id]/drafts/page.tsx:238 | Drafts tab: a responding draft still due | `respondingDocumentStillDue(stepId)` |
| 107 | OWN-WAY | app/builder/_components/respondingSide.ts:46-47 (callers drafts/page.tsx:226, builder/page.tsx:1414) | NEW: "case already started" from the raw confirmed stage or the form's stage | `if (args.confirmedStage && STARTED_STAGES.has(args.confirmedStage)) return true; if (args.caseData?.caseStage && STARTED_STAGES.has(args.caseData.caseStage)) return true;` |
| 108 | OWN-WAY | app/builder/page.tsx:2194-2198 | `confirmedStep` to EventCandidateSurface: only `position.stepId`, always "chosen" | `confirmedStage && savedPosition.stepId && findStage(savedPosition.stepId) ? { id: savedPosition.stepId, ..., chosen: true }` |
| 109 | OWN-WAY | app/cases/[id]/timeline/page.tsx:78, 93-94 | `confirmedStep` on the Timeline: its own "chosen" rule (start step without the agreement check) | `const situationStep = stepFromSituation(situationOfCase(caseRecord.master_result), courtPath);` `chosen: Boolean(record.position.stepId \|\| situationStep === stepId)` |
| 110 | OWN-WAY | app/builder/page.tsx:2031-2032 | `shownStepId` to TogetherForms / ResultsBlocks: the SC card's step (inherits row 69) | `shownStepId={scV2Stage ? scV2ShownStep : null}` |
| 111 | OWN-WAY | src/lib/case-system/forms/formsStage.ts:20-27 | `formsStageOf`: the Forms broad stage from the side, else the older keys | `const side = stageOfSide(knownSideOf(caseFileOfMaster(master, area))); ... for (const key of ["stage", "proceduralStage", "currentStage"])` |
| 112 | OWN-WAY | app/forms/FormsWorkspace.tsx:707 | which forms apply (inherits row 111) | `const mappingStage = formsStageOf(masterResult, path);` |
| 113 | OWN-WAY | app/api/cases/form-applicability/route.ts:150, 172 | which forms apply (inherits row 111) | `const stage = formsStageOf(masterResult, area);` |
| 114 | OWN-WAY | app/builder/page.tsx:2351, 2359 | ProcedureAuthorityDisplay stage (Family temporary motion) | `procedureStage={getStageForPersistence(analysis, caseData)}` |
| 115 | NOT-STEP | src/lib/case-system/caseFile/factPlaces.ts:134, 293-304, 363 | the when-and-where table (data about where the stage is asked) | `{ fact: "stage", kind: "ask", courts: ALL, gate: FILE }` |
| 116 | OWN-WAY | app/builder/page.tsx:2304-2309 | the Civil/Family card's notice step, worked out here (not `noticeStepForCase`) | `noticeStepId={suggestedNoticeStep({ claimTypeId: kindForAnalysis(heldClaimKind), story: userStory(caseData), courtPath })}` |
| 117 | OWN-WAY | src/lib/case-system/caseRecord.ts:225 | AI facts "Where the case is": raw confirmed stage, labelled confirmed | `` if (record.position.confirmedStage) lines.push(`Where the case is: ${record.position.confirmedStage} (confirmed by the person)`); `` |
| 118 | OWN-WAY | src/lib/case-system/caseRecord.ts:226-227 | AI facts "Their exact step" (uses row 27) | `const stepId = record.position.stepId ?? record.startStepId;` |
| 119 | OWN-WAY | app/api/assistant/law/route.ts:123-124 | the chat's facts (inherits rows 117-118; words via caseStageLine) | `facts: caseFactsText(record, { stepTitle: (id) => caseStageLine(master, ..., id) ?? findStage(id)?.title` |
| 120 | OWN-WAY | app/api/case/strategy/route.ts:76 | the strategy step's facts (inherits rows 117-118) | `facts: caseFactsText(record, { stepTitle: (id) => caseStageLine(...) ?? findStage(id)?.title, ...` |
| 121 | OWN-WAY | app/api/guided-assistant/route.ts:136 | `courtContext.stage` to the guided chat | `stage: readCasePosition(master, owned.court_path).confirmedStage ?? String(intake.caseStage ?? "not-sure")` |
| 122 | OWN-WAY | src/lib/case-system/guided-assistant/guidedAssistantOrchestrator.ts:455-473, 498 | the guided chat's stage: its own list of sources | `stage: firstCaseStage([input.courtContext?.stage, getNestedValue(memory, ["masterResult", "masterCase", "stage"]), ...` |
| 123 | OWN-WAY | app/builder/page.tsx:2469 | the results chat's `proceduralStage` | `proceduralStage={analysis?.intelligence?.proceduralPosture?.stage \|\| caseData?.caseStage \|\| existingCaseStage}` |
| 124 | OWN-WAY | app/builder/_components/CivilIntake.tsx:245, 453 | the Civil analysis prompt "Stage:" (from row 95) | `` `Stage: ${getStageLabel(input.caseStage)}` `` |
| 125 | OWN-WAY | app/builder/_components/FamilyIntake.tsx:563 | the Family analysis prompt "Stage:" (from row 95) | `` `Stage: ${getStageLabel(caseStage)}` `` |
| 126 | OWN-WAY | src/lib/case-system/intelligence/courtSimplifiedBrain.ts:961 (from :1657) | "Stage recorded:" from the analysis's own stage | `` if (context.stage) lines.push(`Stage recorded: ${context.stage}.`); `` with `stage: args.intelligence.proceduralPosture.stage` |
| 127 | OWN-WAY | src/lib/case-system/understanding/understandCase.ts:707 | (unreached: returns at :692 for intakeOnly) prompt "Where it stands:" | `` understanding.stage ? `Where it stands: ${understanding.stage}` : "" `` |
| 128 | OWNER | src/lib/case-system/caseStep.ts:113 | NEW: `stepOfCase`, the step the card opens on | `caseStepFor(master, courtPath, respondsToTheCase(caseFileOfMaster(master, courtPath)), { requireConfirmedStage: true })` |
| 129 | OWNER | src/lib/case-system/caseStep.ts:131 | NEW: `chosenStepIn`, the one rule for the picked step | `return !settled \|\| settled === broadStageOfStep(picked) ? picked : null;` |
| 130 | OWNER | src/lib/case-system/caseStep.ts:176 | NEW: `caseStageWords`, where the case is in words | `if (title) return caseStageLine(masterResult, courtPath, step, today) ?? title;` |
| 131 | OWNER | src/lib/case-system/caseStep.ts:43, 51 | NEW: `stepStoryText`, `noticeStepForCase` | `return suggestedNoticeStep({ claimTypeId: kindForAnalysis(record.claimKind), story: record.story, courtPath });` |
| 132 | CALLS | app/cases/[id]/layout.tsx:192 | NEW: the case home's `stepId`, read by every case tab | `stepId: stepOfCase(master, courtPath),` |
| 133 | CALLS | app/cases/[id]/layout.tsx:262-270 | NEW: the gate page's CaseFilePanel suggested step | `step={stepOfCase(caseRecord.master_result, caseRecord.court_path as ...) \|\| null}` |
| 134 | OWN-WAY | src/lib/case-system/caseRecord.ts:196 | NEW: `storedIntakeValues` case stage, the intake forms' prefill | `caseStage: pick(position.confirmedStage, intake.caseStage, civil.caseStage),` |
| 135 | OWN-WAY | app/dashboard/page.tsx:52 | NEW: which cases get a deadline reminder: raw `settledStage`, not `caseStageOf` (start answers ignored) | `records.filter((record) => settledStage(readCasePosition(record.master_result, record.court_path)))` |
| 136 | OWN-WAY | app/api/generate-form/route.ts:664-668 | NEW: the stage given to form drafting | `proceduralStage: safe(extra.proceduralStage \|\| extra.stage \|\| deepPick(allSources, ["proceduralStage", "currentStage", "stage"]))` |
| 137 | OWN-WAY | src/lib/case-system/familyAiIntakeNormalizer.ts:280-292, 352 | NEW: a Family stage by keyword reading of the stage and the story | `if (includesAny(stage, ["settlement conference", "sc brief"])) return "settlement-conference";` with `normalizeStage(input.caseStage, allText)` |
| 138 | OWN-WAY | src/lib/case-system/orchestration/familyIntakeCanonicalAdapter.ts:57, 68, 191 | NEW: Family analysis prompt "Stage:" | `` `Stage: ${normalizeStage(input.caseStage)}` `` |
| 139 | OWN-WAY | src/lib/case-system/orchestration/civilIntakeCanonicalAdapter.ts:189, 298-346 | NEW: Civil analysis prompt "Stage:" and canonical stage | `` `Stage: ${input.caseStage}` `` |
| 140 | OWN-WAY | src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts:279-283, 308 | NEW (unreached: no page calls /api/small-claims/analyze) Small Claims analysis stage and prompt | `return input.caseStage \|\| "not-sure";` and `` `Stage selected: ${getStageLabel(input.caseStage)}` `` |
| 141 | OWN-WAY | src/lib/case-system/intelligence/narrativePrefill.ts:136, 177 | NEW: the forms' case stage prefilled from a regex on the story | `addDirect(facts, "caseStage", "already-started", service[0]);` |
| 142 | STORE | src/lib/case-system/caseReview/caseReview.ts:265 | NEW: a copy of the form's stage in the review's case file (no reader found) | `stage: str(intake.caseStage),` |
| 143 | STORE | src/lib/case-system/caseFile/caseFileOfMaster.ts:32-35 | NEW: the builder's unsaved confirmed stage laid over the case | `return { ...record, position: { ...object(record.position), confirmedStage: stage } };` |
| 144 | STORE | src/lib/case-system/familyMasterCaseEngine.ts:501 | NEW: the Family analysis record's stage | `currentStage: normalized.stage,` |
| 145 | NOT-STEP | src/lib/case-system/caseFile/side.ts:72, 79 | NEW: confirmed stage read for the side (the side fact) | `if (parts.confirmedStage === "responding") return { value: "responding", source: "confirmed" };` |
| 146 | NOT-STEP | src/lib/case-system/intelligence/answeredQuestions.ts:207; caseFile/heldAnswer.ts:128 | NEW: whether filing questions are answered (a given stage is input) | `return Boolean(stepWords) \|\| (Boolean(caseStage) && caseStage !== "not-sure" && caseStage !== "urgent");` |
| 147 | NOT-STEP | src/lib/case-system/flow/stepFromRecord.ts:12 | NEW: `stepFromRecordOnly`, a court switch (Small Claims) | `return on && court === "small-claims";` |
| 148 | NOT-STEP | app/builder/_flow/ResultsBlocks.tsx:36, 55 | NEW: the defendant's own-claim step (a different step) | `const ownClaim = ownClaimStep(record, todayInOntario(), shownStepId, city);` |
| 149 | NOT-STEP | app/builder/_flow/CaseQuestions.tsx:55 | NEW: question label "Where you are with this" | `const SITUATION_LABEL = "Where you are with this";` |
| 150 | NOT-STEP | app/builder/_components/motionToChange.ts:405-406 | NEW: a UI gate on the builder's stage state | `return Boolean(lead) && choice === null && !confirmedStage;` |

## Totals

Counted from the table with `grep -oE "^\| [0-9]+ \| [A-Z-]+ \|"` (150 rows, numbers 1-150, none repeated):

- OWNER: 9
- CALLS: 20
- OWN-WAY: 71 (5 of them unreached today: rows 57, 58, 101, 127, 140)
- STORE: 25
- NOT-STEP: 24
- GONE: 1

OWN-WAY PLACES: 71 of 125

(M = 150 rows minus 1 GONE minus 24 NOT-STEP = 125.)

## OWN-WAY rows by file, with the smallest change that would make each CALLS

app/builder/page.tsx (11: rows 47, 48, 49, 50, 51, 69, 108, 110, 114, 116, 123; it also feeds rows 64 and 66 through the card's props)
- 47 `scV2Stage`: take `caseStageOf(withConfirmedStage(master, ...), courtPath)` instead of `stageRecordedFromAnswers`.
- 48 `scV2FromStory`: drop it; the card's suggestion comes from `suggestedStepForCase` (row 69).
- 49 confirmed stage after a run: read `caseStageOf` for the saved part; keep only this visit's click on top.
- 50 `getStageForPersistence`/`detectedStage`: suggest the stage from `caseStageOf`, the analysis's stage only when it is null.
- 51 `respondingStep`: `positionThisVisit.stepId ?? caseStepFor(master, courtPath, respondingSide)`.
- 69 SC card: `initialStepId={chosenStepIn(...) ?? suggestedStepForCase(...)}` and pass `noticeStepForCase`.
- 108 `confirmedStep`: `chosenStepFor(master, courtPath)` for `chosen`, `stepOfCase` for the id.
- 110 `shownStepId`: follows row 69 once the card takes the owner's step.
- 114 ProcedureAuthorityDisplay: `caseStageOf(master, courtPath) ?? getStageForPersistence(...)`.
- 116 notice step: `noticeStepForCase(master, courtPath)` (with the live claim kind passed in).
- 123 `proceduralStage`: `caseStageOf(master, courtPath)` first.

app/builder/_components/StageAnswerPanel.tsx (7: rows 28, 60, 64, 65, 66, 67, 68)
- 28: take the starting step and the suggestion from props the caller gets from `stepOfCase` / `suggestedStepForCase`; delete the copy.
- 60, 65: take "chosen or suggested" from a `chosenStep` prop (`chosenStepIn`), not `stageId === suggested && ...`.
- 64: `stepNotSure` from `stepOfCase(...) === ""` instead of the slot's status.
- 66, 67, 68: follow row 28 (no own change; they word the card's step from the map).

src/lib/case-system/caseRecord.ts (4: rows 27, 117, 118, 134; rows 119 and 120 in the law and strategy routes inherit)
- 27 `startStepOf`: delete; `chosenStepFor(master, courtPath)`.
- 117: `caseStageOf(...)` (settled only), labelled by `confirmedStageFrom`.
- 118: `chosenStepFor(master, courtPath)`.
- 134: `caseStageOf(master, courtPath) ?? intake.caseStage`.

app/cases/[id]/page.tsx (4: rows 52, 53, 71, 77)
- 52: suggested stage from `caseStageOf` before the events / `current_stage` guess.
- 53: `const confirmed = caseStageOf(master, courtPath)`.
- 71: `initialStepId={stepOfCase(master, courtPath) \|\| null}` (drop `fromStory`).
- 77: drop "What your records say" or show it only beside `caseStageOf`'s stage.

src/lib/case-system/caseFile/* (4: rows 43, 44, 45, 46)
- 43, 44: the "stage" slot reads `chosenStepFor` (and `caseStageOf` for the broad stage).
- 45: `stageHeldElsewhere` follows row 43.
- 46: `situationHeld` follows row 43.

app/builder/_components/stageFromAnswers.ts (2: rows 37, 38)
- 37: `stageRecordedFromAnswers` returns `caseStageOf` (keep the answers-only reading for the unsaved builder).
- 38: `suggestionForSide`: move into caseStep (a `suggestedStageFor(side)` export).

src/lib/case-system/situation/situation.ts (2: rows 35, 92)
- 35: `situationAnswers` takes a `chosenStep` argument (from `chosenStepIn`) for `caseStage` / `stepTitle`.
- 92: make `chosenStep` required (callers pass `chosenStepIn`).

src/lib/case-system/forms/* (3: rows 97, 99, 111; plus 112, 113 inherit)
- 97: `chosenStepFor(master, pathway)` for "the step the person picked".
- 99: `caseStageOf(master, pathway) === "starting-case"`.
- 111: `formsStageOf` falls back to `caseStageOf` before the older keys.

app/builder/_components/IntelligenceOverviewPanel.tsx (2: rows 85, 86)
- 85: drop `analysis.caseStage`; callers pass `caseStageWords`.
- 86: drop the card or word it from `caseStageWords`.

app/builder/_components/StageConfirmation.tsx (2: rows 72, 73)
- 72: show `caseStageWords` (or `getStageLabel`) instead of `labelFor`.
- 73: `held` from `caseStageOf` instead of the slot.

app/builder/_components/CivilIntake.tsx, FamilyIntake.tsx, src/lib/case-system/intakeReview.ts (5 rows: 94, 95, 96, 124, 125; CivilIntake.tsx alone holds 3)
- 95: `caseStageOf(master, court)` for a saved case before the form's own rule; 94, 96, 124, 125 follow 95 and 35.

app/cases/[id]/timeline/page.tsx, CaseTimeline.tsx (2: rows 87, 109)
- 87: pass `caseStageWords(master, courtPath)` instead of the raw `confirmedStage`.
- 109: `chosen: chosenStepFor(master, courtPath) === stepId`.

app/cases/[id]/case-file/page.tsx (1: row 80)
- 80: drop the raw `position.confirmedStage` fallback (or use `caseStageOf`).

app/cases/_components/CaseFilePanel.tsx (1: row 78)
- 78: show `stepOfCase` words for the stage row always; drop `BROAD`.

app/_components/SituationQuestions.tsx (1: row 91)
- 91: pass `chosenStepFor(savedMaster, court)` to `situationLineParts` when a saved case is given.

app/builder/_components/respondingSide.ts (1: row 107)
- 107: callers pass `caseStageOf(master, courtPath)` for `confirmedStage`.

app/dashboard/page.tsx (1: row 135)
- 135: filter on `caseStageOf(record.master_result, record.court_path)`.

app/api/cases/events/route.ts (+ caseStageFromEvents, caseStageDerivation) (1: row 55)
- 55: return `caseStageOf` beside the events stage, or retire the events stage from screens.

app/api/guided-assistant/route.ts, guidedAssistantOrchestrator.ts (2: rows 121, 122)
- 121: `caseStageOf(master, owned.court_path)`.
- 122: put `input.courtContext.stage` (row 121, fixed) first and drop the other sources.

app/api/generate-form/route.ts (1: row 136)
- 136: `caseStageOf(master, courtPath)` before `deepPick`.

AI analysis modules (5: rows 126, 137, 138, 139, 141)
- 126: pass `caseStageOf` as `context.stage`.
- 137: `normalizeStage` takes the form's stage only (no story keyword reading), the form's stage from row 95.
- 138, 139: follow row 95.
- 141: drop the story regex for `caseStage` (the start answers own it).

Unreached (5: rows 57, 58, 101, 127, 140)
- 57: delete `resolveCasePosition` (eval only) or move the eval onto `caseStepFor`.
- 58, 101, 127: delete the blanked `step` / `stage` of the home reading.
- 140: delete or route through `caseStageOf` if `/api/small-claims/analyze` is ever called again.

## Unsure

- Helpers the owner itself calls (`stepFromSituation`, `broadStageOfStep`, `stageFromSituation`, `suggestedStageFor`,
  `stepNamedInStory`, `stepFromPicture`, `suggestedNoticeStep`) are NOT-STEP here; `broadStageOfStep` is a regex over step
  ids, and a stricter reading would count it OWN-WAY (it belongs in the stage map).
- "Inherits" rows (66-68, 94, 96, 110, 112, 113, 119, 120, 124, 125, 138, 139) are counted OWN-WAY; counting only the
  deciding row would give 57.
- Row 82 (dashboard) is CALLS though it calls the owner on a trimmed record (`sections: {}`), so its answer can differ.
- Row 111 (`formsStageOf`) derives the forms' stage from the side owner; it may be judged the side fact, not the step.
- Unreached rows (57, 58, 101, 127, 140) are counted; dropping them gives 66.
