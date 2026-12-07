/**
 * THE DEADLINES COUNTED FOR THE STEP A CASE IS AT, FOR "WHAT WE HAVE SO FAR" (Charter re-test 2026-10-26).
 *
 * The same count the next-step card makes (app/api/case/stage-answer: computedDeadlinesFor over the
 * step's own deadlines and the person's dates), so the two can never show different days. Each
 * comes with the stage map's own words for what it is. Nothing is counted without a saved step and
 * a date the person gave.
 *
 * Pure: no React, no network. States no law of its own.
 */
import { findStage } from "../stage-map/stageMap";
import { caseDatesFrom } from "../deadlines/deadlineEvents";
import { computedDeadlinesFor } from "../../content-library/computedDeadline";
import { limitPassedState } from "../../content-library/nextStepPractical";
import { caseFileOf, withCaseFileDates } from "./caseFile";
import { readCheckpoint } from "../intakeCheckpoint";
import { fullDayIn, readCasePosition } from "../casePosition";
import { stageLineWords } from "../stage-map/timeRanOut";
import { todayInOntario } from "../dates";

/** `passed`: has the day gone by, today being Ontario's? limitPassedState, the one test the next-step card uses. */
export type CountedDeadline = { id: string; what: string; date: string; passed: boolean; statutory?: boolean };

export function countedStepDeadlines(stepId: string | null | undefined, dateAnswers: Record<string, string> | null | undefined, today: string = todayInOntario()): CountedDeadline[] {
  const stage = stepId ? findStage(stepId) : null;
  if (!stage || !dateAnswers || !Object.keys(dateAnswers).length) return [];
  return computedDeadlinesFor(stage.deadlines, caseDatesFrom(dateAnswers), "caseFile").map((entry) => ({
    id: entry.deadlineId,
    what: stage.deadlines.find((deadline) => deadline.id === entry.deadlineId)?.what ?? "",
    date: entry.date,
    passed: limitPassedState({ date: entry.date, statutory: entry.statutory }, today).passed,
    statutory: entry.statutory,
  })).filter((entry) => entry.what);
}

/**
 * THE ONE SOURCE of the deadlines the case page ("What we have so far") and the case file page ("Deadlines worked out
 * from your dates") show (Chrome check of #544, 6 Nov, F4: the next-step card said 3 March 2028, the case file page
 * "None yet"). The same count the next-step card makes, over the same dates: the step page's dates, with the case
 * file's dates added (withCaseFileDates, as the card's initialDateAnswers). How a deadline is counted is not changed.
 */
export function caseDeadlines(master: unknown, courtPath: string | null, stepId: string | null | undefined): CountedDeadline[] {
  return countedStepDeadlines(stepId, caseDateAnswers(master, courtPath));
}

/**
 * The case's dates, as every page counts from them: the step page's dates, with the case file's dates added (the
 * next-step card's initialDateAnswers). caseDeadlines counts the step's deadlines from these; caseStageWords and the
 * case page's "Where the case is" say the step from these (timeRanOut.ts stageLineWords, decision 2 of 4 Dec 2026), so
 * the stage line and the deadlines on one page are counted from the same days.
 */
export function caseDateAnswers(master: unknown, courtPath: string | null): Record<string, string> {
  const record = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  const position = readCasePosition(record, court);
  const file = caseFileOf(court ? readCheckpoint(record.intakeCheckpoint, court) : null, record);
  return withCaseFileDates(position.dateAnswers, file, fullDayIn);
}

/** Where the case is, for a step, counted from the case's own dates (null: say the step's title). */
export function caseStageLine(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): string | null {
  return stepId ? stageLineWords(stepId, caseDatesFrom(caseDateAnswers(master, courtPath)), today) : null;
}
