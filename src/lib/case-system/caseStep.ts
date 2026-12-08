/**
 * THE step a case is at, as every case page shows it: the one the person
 * chose, else the one the Overview's next-step card opens on.
 *
 * WHY (walkthrough, 2026-10-13, R5). A Toronto sidewalk fall: the Overview's
 * card opened on the pre-suit notice step and counted its deadlines from the
 * injury date the person gave, while the printable Case file named "How do I
 * start my action in the Superior Court?" as their step and said "None yet"
 * for deadlines. Three places worked the step out three ways: the card
 * (StageAnswerPanel) put a notice step first; the case layout and the
 * Timeline/Case file deadline route did not, and each read the story slightly
 * differently. A date counted on one step was then looked for on another.
 *
 * This is the card's own order, written once for the pages that cannot
 * render the card:
 *   1. the step the person chose (position.stepId, valid for this court);
 *   2. a notice step their claim and story point to, for someone starting a
 *      case (not family, not responding, stage "starting-case" or none);
 *   3. the step their story's events name (the case reader's picture);
 *   4. the step their confirmed stage points to, or that their words name.
 * Every one but the first is a SUGGESTION, shown as such on the card with a
 * way to choose another step (CLAUDE.md section 4).
 *
 * Pure. Asserted by `npm run test:case-position`.
 */

import { readCasePosition, settledStage, type CasePosition } from "./casePosition";
import { readCaseRecord } from "./caseRecord";
import { kindForAnalysis, knownSideOf, respondsToTheCase } from "./caseFile/caseFile";
import { caseFileOfMaster } from "./caseFile/caseFileOfMaster";
import { caseStageLine } from "./caseFile/stepDeadlines";
import { suggestedNoticeStep } from "./claim-types/noticeStep";
import { readStoredPicture, stepFromPicture } from "./intake/caseReader";
import { findStage, stagesForPathway, type StagePathway } from "./stage-map/stageMap";
import { stepWordsWithoutDates } from "./stage-map/timeRanOut";
import { suggestedStageFor } from "./stage-map/suggestedStep";
import { broadStageOfStep, sideOf, situationOfCase, stageFromSituation, stepFromSituation, type Situation } from "./situation/situation";
import { getStageLabel, type UniversalStage } from "../../../app/builder/_components/builderTypes";

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

/** The words the card reads for the step: the story, then the goal and what is urgent. */
export function stepStoryText(masterResult: unknown, courtPath: StagePathway | null): string {
  const master = asRecord(masterResult);
  const intake = asRecord(master.intakeData);
  const record = readCaseRecord(master, courtPath);
  return [record.story, intake.goal, intake.urgent].filter((part) => typeof part === "string" && part).join("\n");
}

/** The notice step the card puts first, or null (the same call the Overview passes the card). */
export function noticeStepForCase(masterResult: unknown, courtPath: StagePathway | null): string | null {
  if (!courtPath) return null;
  const record = readCaseRecord(asRecord(masterResult), courtPath);
  // The kind the case file holds, else the one it proposes from the story: the notice step is a suggestion too.
  return suggestedNoticeStep({ claimTypeId: kindForAnalysis(record.claimKind), story: record.story, courtPath });
}

/**
 * The step the card would open on with no step chosen. `confirmedStage` may
 * be null (the card puts a notice step first then too).
 */
export function suggestedStepForCase(masterResult: unknown, courtPath: StagePathway, responding: boolean): string {
  const master = asRecord(masterResult);
  const position = readCasePosition(master, courtPath);
  const confirmedStage = position.confirmedStage;
  const notice = noticeStepForCase(master, courtPath);
  const noticeFirst =
    courtPath !== "family" &&
    !responding &&
    (confirmedStage === "starting-case" || !confirmedStage) &&
    Boolean(notice) &&
    stagesForPathway(courtPath).some((stage) => stage.id === notice);
  if (noticeFirst) return notice as string;
  return (
    stepFromPicture(courtPath, readStoredPicture(master.casePicture), responding, knownSideOf(caseFileOfMaster(master, courtPath)) !== null) ||
    suggestedStageFor(courtPath, confirmedStage, responding, stepStoryText(master, courtPath))
  );
}

/**
 * The case's step: chosen, else suggested. With `requireConfirmedStage`, a
 * case whose stage is not confirmed has no suggested step (the case pages'
 * own rule: the card is shown only once a stage is confirmed).
 */
export function caseStepFor(
  masterResult: unknown,
  courtPath: StagePathway | null,
  responding: boolean,
  options: { requireConfirmedStage?: boolean } = {},
): string {
  if (!courtPath) return "";
  const position = readCasePosition(asRecord(masterResult), courtPath);
  if (position.stepId) return position.stepId;
  // A step picked in the start answers is chosen too, and needs no confirmed stage.
  const picked = startStep(masterResult, courtPath);
  if (picked) return picked;
  if (options.requireConfirmedStage && !settledStage(position) && !caseStageOf(masterResult, courtPath)) return "";
  return suggestedStepForCase(masterResult, courtPath, responding);
}

/**
 * The step the person picked themselves: on the step page, else in their start answers (a case
 * already going, or served and something has happened since). Conference audit, 2026-10-26:
 * case 16 picked "Case conference scheduled" at the start and the case pages showed only
 * "Conference stage", or "Starting a new case".
 */
/**
 * THE STEP THE NEXT-STEP CARD OPENS ON for a saved case, worked out the card's way: the chosen step (chosenStepIn), else the step
 * the confirmed stage suggests (caseStepFor with requireConfirmedStage), the side from the case file. The case home's `stepId`, the
 * case page's top line ("now: ...") and the forms page's top line all take it from here, so the page never names two steps
 * (owner, round 10, 6 Dec 2026). "" when there is none.
 */
export function stepOfCase(masterResult: unknown, courtPath: StagePathway | null): string {
  if (!courtPath) return "";
  const master = asRecord(masterResult);
  return caseStepFor(master, courtPath, respondsToTheCase(caseFileOfMaster(master, courtPath)), { requireConfirmedStage: true });
}

export function chosenStepFor(masterResult: unknown, courtPath: StagePathway | null): string | null {
  if (!courtPath) return null;
  const master = asRecord(masterResult);
  return chosenStepIn(readCasePosition(master, courtPath), situationOfCase(master), courtPath);
}

/**
 * THE ONE RULE for "the step the person picked" (site owner's step fact, 5 Dec 2026): the step page's, else the start answers'
 * step while it agrees with any stage confirmed since. chosenStepFor reads it from a saved case; the builder passes its live
 * start answers. Written once: the case page and the builder each had it by hand without the agreement check, so after
 * "Case conference scheduled" at the start and "A trial is coming up" later, the card kept the conference step.
 */
export function chosenStepIn(position: Pick<CasePosition, "stepId" | "confirmedStage" | "confirmedStageFrom">, situation: Situation, courtPath: StagePathway): string | null {
  if (position.stepId) return position.stepId;
  const picked = stepFromSituation(situation, courtPath);
  if (!picked) return null;
  const settled = settledStage(position);
  return !settled || settled === broadStageOfStep(picked) ? picked : null;
}

/**
 * The step picked in the start answers, while it agrees with any stage confirmed since: a later
 * confirmation ("trial" after a case conference was picked) wins (reviewer, 2026-10-26).
 */
function startStep(masterResult: unknown, courtPath: StagePathway): string | null {
  const master = asRecord(masterResult);
  return chosenStepIn({ ...readCasePosition(master, courtPath), stepId: null }, situationOfCase(master), courtPath);
}

/**
 * THE STAGE EVERY PAGE STANDS THE CASE ON (Chrome check of #544 on 9b960f7, F12): the one saved on the case, else
 * what the person's start answers settle (a step picked there, served, or starting with nothing filed). The case
 * page's next step fell back to the start answers and the case file and its "Deadline" line did not, so one case
 * showed a deadline on one page and "Not confirmed yet." / "None yet" on the other. One function, so they agree.
 */
export function caseStageOf(masterResult: unknown, courtPath: StagePathway | string | null | undefined): UniversalStage | null {
  if (!courtPath) return null;
  const master = asRecord(masterResult);
  const settled = settledStage(readCasePosition(master, courtPath));
  if (settled) return settled;
  // The start answers, read as the case page reads them (its stage from the start answers, with no other
  // answers): the step of a case already going, "already started" when not sure, else served or nothing filed.
  const situation = situationOfCase(master);
  if ((situation.where === "going" || situation.where === "served") && situation.stage) {
    const step = stepFromSituation(situation, courtPath as StagePathway);
    if (step) return broadStageOfStep(step);
    if (situation.where === "going" && situation.stage === "not-sure") return "already-started";
  }
  return stageFromSituation(situation)?.stage ?? null;
}

/**
 * THE PARTS OF A SAVED CASE THE STEP IS WORKED OUT FROM (stepOfCase: the saved position, the intake checkpoint whose
 * sections hold the start answers and the case file, and the reading's case picture). A page that reads a trimmed record
 * (the dashboard, a timeout fix of 14 Oct 2026) selects exactly these (STEP_READ_SELECT) and passes them on
 * (stepReadOf), so its step is every other page's (owner's correction 2, 8 Dec 2026; test:step-one-owner checks it).
 */
export const STEP_READ_KEYS = ["position", "intakeCheckpoint", "casePicture"] as const;
export const STEP_READ_SELECT = STEP_READ_KEYS.map((key) => `${key}:master_result->${key}`).join(",");
export function stepReadOf(row: Record<string, unknown>): Record<string, unknown> {
  const parts: Record<string, unknown> = {};
  for (const key of STEP_READ_KEYS) if (row[key] !== null && row[key] !== undefined) parts[key] = row[key];
  if (!parts.intakeCheckpoint || typeof parts.intakeCheckpoint !== "object") parts.intakeCheckpoint = { sections: {} };
  return parts;
}

/** The words before the step on every page (Round 22 B1, 8 Dec 2026: "Where you are", "Where the case is", "Stage recorded" and "Current stage" were four labels for one fact). */
export const STEP_LABEL = "Where you are";

/**
 * THE STEP'S WORDS (Round 22 B1, 8 Dec 2026): the one wording of a step, for every page, heading, card and list that
 * says it. Its counted line when the case's days count it ("The 20 days to serve and file a defence have passed ..."),
 * else the step's words without dates (a title that states a time, "time to defend still running", says its question
 * instead: there are no days to count it from; B6), else its title. The owner's Chrome run of 8 Dec saw three wordings in
 * every story: "Starting your claim, not filed yet" (page 2's title), "Starting a case" (the case page's own table of broad
 * stages) and "I have not filed anything yet" (the start answer's label). Rendered by app/_components/StepWords.tsx.
 */
export function stepWords(stepId: string | null | undefined, countedLine?: string | null): string | null {
  if (!stepId || !findStage(stepId)) return null;
  return countedLine ?? stepWordsWithoutDates(stepId) ?? findStage(stepId)!.title;
}

/**
 * A saved stage value in words: a step id in stepWords, a broad stage ("starting-case") in the stage's one label
 * (getStageLabel, the same fallback caseStageWords uses). The case page's list kept its own table of broad stages
 * ("Starting a case", "Served and responding"), a fourth wording (Round 22 B1); it reads this instead.
 */
export function savedStageWords(value: string, countedLine?: string | null): string | null {
  const step = stepWords(value, countedLine);
  if (step) return step;
  const label = getStageLabel(value as UniversalStage);
  return label && label !== value ? label : null;
}

/**
 * Where the case is, in words, for every page that says it: the step every page stands on (stepOfCase: chosen, else
 * suggested), in stepWords, counted from the same days the page's deadlines are counted from (stepDeadlines.ts
 * caseStageLine; decision 2 of 4 Dec 2026: story 17's case page said "time to defend still running" beside "served
 * November 2, 2026", when the 20 days had ended November 23). With no step at all, the case's broad stage.
 */
export function caseStageWords(masterResult: unknown, courtPath: StagePathway | null, today?: string): string | null {
  const step = stepOfCase(masterResult, courtPath);
  const words = stepWords(step, step ? caseStageLine(masterResult, courtPath, step, today) : null);
  if (words) return words;
  const stage = caseStageOf(masterResult, courtPath);
  return stage ? getStageLabel(stage) : null;
}
