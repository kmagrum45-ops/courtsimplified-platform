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
import { findStage, type StageDeadline } from "../stage-map/stageMap";
import { caseDatesFrom, markStoryDates } from "../deadlines/deadlineEvents";
import { computedDeadlinesFor, countFromDate, type ComputedDeadline } from "../../content-library/computedDeadline";
import { keptForNotices, limitPassedState } from "../../content-library/nextStepPractical";
import { userWordsOf } from "../../content-library/forms/formsInText";
import { fileDateAnswers, readCaseRecord } from "../caseRecord";
import { outrightStoryDay, storyPendingFacts, withCaseFileDates, withOutrightStoryDays, type CaseFile } from "./caseFile";
import { dayOfSlot } from "./factStatus";
import { caseFileOfMaster } from "./caseFileOfMaster";
import { fullDayIn, readCasePosition } from "../casePosition";
import { stageLineWords } from "../stage-map/timeRanOut";
import { isRealIsoDate, todayInOntario } from "../dates";
import { ISSUE_DEADLINE, ownClaimStep } from "../results/ownClaimStep";

/** `passed`: has the day gone by, today being Ontario's? limitPassedState, the one test the next-step card uses. */
export type CountedDeadline = { id: string; what: string; date: string; passed: boolean; statutory?: boolean; presumption?: string | null };

/**
 * The person's words and city, for the one notice filter (keptForNotices, the next-step card's own): once a notice fits
 * their words, the notices for other kinds of claim are left out (a Toronto sidewalk fall keeps the City of Toronto notice
 * and drops the Crown, occupier and libel ones). Without them every notice on the step is counted.
 */
export type NoticeWords = { words: string; city: string };

/** The step's time limits a page counts: the notice filter's, over the step's own (all of them without words). */
function stepLimits(stepId: string | null | undefined, notices?: NoticeWords | null): readonly StageDeadline[] {
  const stage = stepId ? findStage(stepId) : null;
  if (!stage) return [];
  return notices ? keptForNotices(stage.deadlines, notices.words, notices.city) : stage.deadlines;
}

export function countedStepDeadlines(stepId: string | null | undefined, dateAnswers: Record<string, string> | null | undefined, today: string = todayInOntario(), notices?: NoticeWords | null): CountedDeadline[] {
  const limits = stepLimits(stepId, notices);
  if (!limits.length || !dateAnswers || !Object.keys(dateAnswers).length) return [];
  return computedDeadlinesFor(limits, caseDatesFrom(dateAnswers), "caseFile").map((entry) => ({
    id: entry.deadlineId,
    what: limits.find((deadline) => deadline.id === entry.deadlineId)?.what ?? "",
    date: entry.date,
    passed: limitPassedState({ date: entry.date, statutory: entry.statutory }, today).passed,
    statutory: entry.statutory,
    // Why the two-year limit counts from the day it happened (deadlineTemplates "presumed-discovery-from-injury"), when it does.
    presumption: entry.presumption,
  })).filter((entry) => entry.what);
}

/**
 * THE ONE SOURCE of the deadlines the case page ("What we have so far") and the case file page ("Deadlines worked out
 * from your dates") show (Chrome check of #544, 6 Nov, F4: the next-step card said 3 March 2028, the case file page
 * "None yet"). The same count the next-step card makes, over the same dates: the step page's dates, with the case
 * file's dates added (withCaseFileDates, as the card's initialDateAnswers). How a deadline is counted is not changed.
 */
export function caseDeadlines(master: unknown, courtPath: string | null, stepId: string | null | undefined): CountedDeadline[] {
  return countedStepDeadlines(stepId, caseDateAnswers(master, courtPath), todayInOntario(), caseNoticeWords(master, courtPath));
}

/**
 * THE OWN CLAIM'S DEADLINE ON THE PAGES THAT LIST DEADLINES (round of 10 Dec 2026, Part 3.7: "its deadline counted from
 * the defence filed date (T2: Dec 22 2026), shown on the Overview and the Timeline"). Counted once, by ownClaimStep (the
 * results card's own count: only after the person's yes, only from a confirmed day the defence was filed); never when the
 * case's own step already counts the same 20 days (defendant:defence-filed's deadline), so one day is never listed twice.
 */
function ownClaimDeadline(master: unknown, courtPath: string | null, stepId: string | null | undefined, stepIds: readonly string[], today: string) {
  if (courtPath !== "small-claims") return null;
  if (stepIds.some((id) => id.startsWith(ISSUE_DEADLINE))) return null;
  const record = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const view = ownClaimStep(caseFileOfMaster(record, "small-claims"), today, stepId ?? null);
  if (!view) return null;
  // Counted from the days every deadline on these pages counts from (caseDateAnswers: the step page's, with the case file's
  // confirmed days added), so a defence day typed on the step page counts here as it does for the step's own deadlines
  // (review of Part 3.7). The results card (ownClaimStep) reads the case file alone: the step page's day is not a case-file
  // fact yet (applyFactRecords keeps slots only), and the case-file guard forbids reading it there; reported to the owner.
  const computed = computedDeadlinesFor([view.deadline.limit], caseDatesFrom(caseDateAnswers(master, courtPath)), "caseFile")[0];
  if (!computed?.date) return null;
  const counted: CountedDeadline = { id: computed.deadlineId, what: view.deadline.what, date: computed.date, passed: limitPassedState({ date: computed.date, statutory: computed.statutory }, today).passed, statutory: computed.statutory };
  return { counted, computed, limit: view.deadline.limit };
}

/**
 * What the Overview ("What we have so far") and the case file page list: the step's own deadlines (caseDeadlines) and the
 * own claim's (Part 3.7). caseDeadlines stays the step's alone: the forms page moves the step when its own time runs out
 * (stageAfterTimeRanOut), and another step's deadline must never move it.
 */
export function caseDeadlinesShown(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): CountedDeadline[] {
  const step = caseDeadlines(master, courtPath, stepId);
  const own = ownClaimDeadline(master, courtPath, stepId, step.map((entry) => entry.id), today);
  return soonestFirst(own ? [...step, own.counted] : step);
}

/**
 * Every list of the case's deadlines is soonest first (round of 15 Dec 2026, C1: T2's Form 10A deadline of December 22 was
 * listed below the settlement conference's January 26 disclosure deadline, on the Overview and the Case file). The order
 * of two on the same day is kept.
 */
function soonestFirst<T extends { date: string }>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? -1 : 1));
}

/**
 * The case's deadlines still to come, soonest first: what "Your next step" lists above its cards (round of 15 Dec 2026, C1:
 * "shows every upcoming deadline in the case, soonest first"). The same deadlines as caseDeadlinesShown, without the
 * passed ones (each card says a passed one, with what the rule allows).
 */
export function upcomingCaseDeadlines(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): CountedDeadline[] {
  return caseDeadlinesShown(master, courtPath, stepId, today).filter((entry) => !entry.passed);
}

/**
 * A saved case's words and city for the notice filter, as the next-step card on the case page is given them
 * (app/cases/[id]/page.tsx: userWords = userWordsOf(intakeData), city = the case record's city).
 */
export function caseNoticeWords(master: unknown, courtPath: string | null): NoticeWords {
  const record = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  return { words: userWordsOf(record.intakeData), city: readCaseRecord(record, courtPath).city };
}

/**
 * THE TIMELINE'S DEADLINES (round of 10 Dec 2026, item 1.1; site owner: "stepDeadlines.ts is the one owner, the
 * organisation route's copy is deleted"). T1's header said "If August 15, 2026 is right, your deadline is August 15, 2028"
 * while the Timeline said "No deadlines can be worked out yet": its route counted with its own step, its own dates (a story
 * day not yet confirmed counted outright) and no conditional deadline. Here: the same counted deadlines as caseDeadlines
 * (same dates, same notice filter), in the engine's own entries the Timeline lists with their rules, the step's
 * limits they were counted from, and the same "If … is right" deadline as caseIfRightDeadline. The step is the caller's
 * (caseStep.ts stepOfCase, as the header and the dashboard).
 */
export type TimelineDeadlines = { computed: ComputedDeadline[]; limits: readonly StageDeadline[]; ifRight: IfRightDeadline | null };

export function caseTimelineDeadlines(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): TimelineDeadlines {
  const notices = caseNoticeWords(master, courtPath);
  const limits = stepLimits(stepId, notices);
  const answers = caseDateAnswers(master, courtPath);
  const record = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  // A date the step page kept from the story (and the person saved there) says so, as on the next-step card.
  const kept = readCasePosition(record, court).datesFromStory ?? [];
  const counted = new Set(countedStepDeadlines(stepId, answers, today, notices).map((entry) => entry.id));
  const computed = limits.length && Object.keys(answers).length
    ? computedDeadlinesFor(limits, markStoryDates(caseDatesFrom(answers), answers, kept), "workspace").filter((entry) => counted.has(entry.deadlineId))
    : [];
  // The own claim's deadline, with the limit it was counted from (Part 3.7), as the Overview lists it.
  const own = ownClaimDeadline(master, courtPath, stepId, computed.map((entry) => entry.deadlineId), today);
  return {
    computed: soonestFirst(own ? [...computed, own.computed] : computed),
    limits: own ? [...limits, own.limit] : limits,
    ifRight: caseIfRightDeadline(master, courtPath, stepId, today),
  };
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
  const file = caseFileOfMaster(record, court);
  return fileDateAnswers(file, position.dateAnswers);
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
export type IfRightDeadline = { day: string; deadline: string; daysAway: number; passed: boolean; presumption: string | null };

export function ifRightDeadline(stepId: string | null | undefined, file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined, today: string = todayInOntario(), notices?: NoticeWords | null): IfRightDeadline | null {
  const stage = stepId ? findStage(stepId) : null;
  if (!stage || !file) return null;
  const outright = new Set<string>();
  for (const fact of storyPendingFacts(file)) {
    const day = !outrightStoryDay(file[fact].storyPending) || file[fact].removed ? null : dayOfSlot(file[fact]);
    if (day) outright.add(day);
  }
  for (const [id, mark] of Object.entries(file.storyPendingAnswers ?? {})) {
    const words = file.answers?.[id];
    const day = !outrightStoryDay(mark) || !words ? null : isRealIsoDate(words) ? words : fullDayIn(words);
    if (day) outright.add(day);
  }
  if (!outright.size) return null;
  const already = new Set(countedStepDeadlines(stepId, fileDateAnswers(file, dateAnswers), today, notices).map((entry) => entry.id));
  const answers = withCaseFileDates(dateAnswers ?? {}, withOutrightStoryDays(file), fullDayIn);
  const dates = caseDatesFrom(answers);
  const found = countedStepDeadlines(stepId, answers, today, notices)
    .filter((entry) => !already.has(entry.id))
    .map((entry) => {
      const deadline = stage.deadlines.find((item) => item.id === entry.id);
      const from = deadline ? countFromDate(deadline, dates).from : undefined;
      const daysAway = daysBetween(today, entry.date);
      // A statutory counted day gone by whose time may still run to the next open day (limitPassedState's runsTo) is neither
      // "N days" away nor passed: no sentence for it (review of f35262c9: "(-1 days)").
      if (daysAway < 0 && !entry.passed) return null;
      return from && outright.has(from) ? { day: from, deadline: entry.date, daysAway, passed: entry.passed, presumption: entry.presumption ?? null } : null;
    })
    .filter((entry): entry is IfRightDeadline => entry !== null);
  const coming = found.filter((entry) => !entry.passed).sort((a, b) => a.daysAway - b.daysAway);
  return coming[0] ?? found.sort((a, b) => b.daysAway - a.daysAway)[0] ?? null;
}

/** The same from a saved case (the case pages and the dashboard): its case file and the step page's dates. */
export function caseIfRightDeadline(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): IfRightDeadline | null {
  const record = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  const file = caseFileOfMaster(record, court);
  return ifRightDeadline(stepId, file, readCasePosition(record, court).dateAnswers, today, caseNoticeWords(master, courtPath));
}

/** The same from a case file a page already holds (page 1), with the saved case's step page dates (as fileStageLine). */
export function fileIfRightDeadline(stepId: string | null | undefined, file: CaseFile | null | undefined, savedMaster?: unknown, courtPath?: string | null, today: string = todayInOntario()): IfRightDeadline | null {
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  const dateAnswers = savedMaster && court ? readCasePosition(savedMaster as Record<string, unknown>, court).dateAnswers : null;
  return ifRightDeadline(stepId, file, dateAnswers, today, savedMaster ? caseNoticeWords(savedMaster, courtPath ?? null) : null);
}

/** Whole days from one ISO day to another (negative once it has gone by). */
function daysBetween(from: string, to: string): number {
  const day = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86_400_000); };
  return day(to) - day(from);
}

function countedStageLine(stepId: string | null | undefined, answers: Record<string, string>, today: string): string | null {
  return stepId ? stageLineWords(stepId, caseDatesFrom(answers), today) : null;
}
