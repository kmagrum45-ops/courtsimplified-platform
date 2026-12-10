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
import { computedDeadlinesFor, countFromDate } from "../../content-library/computedDeadline";
import { limitPassedState } from "../../content-library/nextStepPractical";
import { caseFileOf, storyPendingFacts, withCaseFileDates, withOutrightStoryDays, type CaseFile } from "./caseFile";
import { dayOfSlot } from "./factStatus";
import { readCheckpoint } from "../intakeCheckpoint";
import { fullDayIn, readCasePosition } from "../casePosition";
import { stageLineWords } from "../stage-map/timeRanOut";
import { isRealIsoDate, todayInOntario } from "../dates";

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
  return fileDateAnswers(file, position.dateAnswers);
}

/** The same dates from a case file already in hand (the page's live one), with the step page's dates. */
function fileDateAnswers(file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined): Record<string, string> {
  return file ? withCaseFileDates(dateAnswers ?? {}, file, fullDayIn) : { ...(dateAnswers ?? {}) };
}

/** Where the case is, for a step, counted from the case's own dates (null: say the step's title). */
export function caseStageLine(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): string | null {
  return countedStageLine(stepId, caseDateAnswers(master, courtPath), today);
}

/**
 * The same line from the case file a page already holds (page 1 and page 2's top line, which may run ahead of the saved
 * case), with the step page's dates: one count with caseStageLine, so the top line and the case header agree (situation.ts
 * situationLineParts: "where the case's days are to hand the page says the counted line instead"; story 26, 8 Dec 2026).
 */
export function fileStageLine(stepId: string | null | undefined, file: CaseFile | null | undefined, savedMaster?: unknown, courtPath?: string | null, today: string = todayInOntario()): string | null {
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  const dateAnswers = savedMaster && court ? readCasePosition(savedMaster as Record<string, unknown>, court).dateAnswers : null;
  return countedStageLine(stepId, fileDateAnswers(file, dateAnswers), today);
}

/**
 * "IF <DATE> IS RIGHT, YOUR DEADLINE IS <DEADLINE>" (site owner, 9 Dec 2026, decision 1 after #715). A day the story writes
 * outright and the person has not yet confirmed counts no deadline (caseFile.ts confirmedOnly); every page instead says the
 * deadline it would give, as conditional, until "Yes, this is right" on "Your case, together". The same count as every
 * other deadline (countedStepDeadlines over withCaseFileDates), over the file with its outright story days kept
 * (withOutrightStoryDays). Only a deadline the confirmed count does not already give, counted from one of those days; a
 * worked-out day ("the day before") gives none. The nearest still to come, else the latest passed. Null: nothing to say.
 */
export type IfRightDeadline = { day: string; deadline: string; daysAway: number; passed: boolean };

export function ifRightDeadline(stepId: string | null | undefined, file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined, today: string = todayInOntario()): IfRightDeadline | null {
  const stage = stepId ? findStage(stepId) : null;
  if (!stage || !file) return null;
  const outright = new Set<string>();
  for (const fact of storyPendingFacts(file)) {
    const day = file[fact].storyPending?.workedOut || file[fact].removed ? null : dayOfSlot(file[fact]);
    if (day) outright.add(day);
  }
  for (const [id, mark] of Object.entries(file.storyPendingAnswers ?? {})) {
    const words = file.answers?.[id];
    const day = mark.workedOut || !words ? null : isRealIsoDate(words) ? words : fullDayIn(words);
    if (day) outright.add(day);
  }
  if (!outright.size) return null;
  const already = new Set(countedStepDeadlines(stepId, fileDateAnswers(file, dateAnswers), today).map((entry) => entry.id));
  const answers = withCaseFileDates(dateAnswers ?? {}, withOutrightStoryDays(file), fullDayIn);
  const dates = caseDatesFrom(answers);
  const found = countedStepDeadlines(stepId, answers, today)
    .filter((entry) => !already.has(entry.id))
    .map((entry) => {
      const deadline = stage.deadlines.find((item) => item.id === entry.id);
      const from = deadline ? countFromDate(deadline, dates).from : undefined;
      const daysAway = daysBetween(today, entry.date);
      // A statutory counted day gone by whose time may still run to the next open day (limitPassedState's runsTo) is neither
      // "N days" away nor passed: no sentence for it (review of f35262c9: "(-1 days)").
      if (daysAway < 0 && !entry.passed) return null;
      return from && outright.has(from) ? { day: from, deadline: entry.date, daysAway, passed: entry.passed } : null;
    })
    .filter((entry): entry is IfRightDeadline => entry !== null);
  const coming = found.filter((entry) => !entry.passed).sort((a, b) => a.daysAway - b.daysAway);
  return coming[0] ?? found.sort((a, b) => b.daysAway - a.daysAway)[0] ?? null;
}

/** The same from a saved case (the case pages and the dashboard): its case file and the step page's dates. */
export function caseIfRightDeadline(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): IfRightDeadline | null {
  const record = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  const file = caseFileOf(court ? readCheckpoint(record.intakeCheckpoint, court) : null, record);
  return ifRightDeadline(stepId, file, readCasePosition(record, court).dateAnswers, today);
}

/** The same from a case file a page already holds (page 1), with the saved case's step page dates (as fileStageLine). */
export function fileIfRightDeadline(stepId: string | null | undefined, file: CaseFile | null | undefined, savedMaster?: unknown, courtPath?: string | null, today: string = todayInOntario()): IfRightDeadline | null {
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  const dateAnswers = savedMaster && court ? readCasePosition(savedMaster as Record<string, unknown>, court).dateAnswers : null;
  return ifRightDeadline(stepId, file, dateAnswers, today);
}

/** Whole days from one ISO day to another (negative once it has gone by). */
function daysBetween(from: string, to: string): number {
  const day = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86_400_000); };
  return day(to) - day(from);
}

function countedStageLine(stepId: string | null | undefined, answers: Record<string, string>, today: string): string | null {
  return stepId ? stageLineWords(stepId, caseDatesFrom(answers), today) : null;
}
