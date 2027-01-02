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
import { computedDeadlineProse, computedDeadlinesFor, countFromDate, type ComputedDeadline } from "../../content-library/computedDeadline";
import type { CaseDates } from "../deadlines/deadlineEvents";
import { keptForNotices, limitPassedState, NO_NOTICES, noticesOfFacts, type CaseNotices } from "../../content-library/nextStepPractical";
import { readingAnswersOf } from "./readingStated";
import { readingOfSections, storyReadOf, withStoryStated } from "../flow/storyStated";
import { readCheckpoint } from "../intakeCheckpoint";
import { fileDateAnswers, readCaseRecord } from "../caseRecord";
import { outrightStoryDay, storyPendingFacts, withCaseFileDates, withOutrightStoryDays, type CaseFile } from "./caseFile";
import { dayOfSlot } from "./factStatus";
import { areaOfMaster, caseFileOfMaster } from "./caseFileOfMaster";
import { deadlinesAtStep, fullDayIn, readCasePosition } from "../casePosition";
import { passedOn, timeRanOutLimit, timeRanOutLine, type TimeRanOutFacts } from "../stage-map/timeRanOut";
import { formatForPerson, isRealIsoDate, todayInOntario } from "../dates";
import { ISSUE_DEADLINE, ownClaimStep } from "../results/ownClaimStep";
import { caseCountedFromOf, countedFromOf, type CountedFrom } from "./countedFrom";
import { isLimitationDeadline } from "../../content-library/periodWords";

/**
 * `passed`: has the day gone by, today being Ontario's? limitPassedState, the one test the next-step card uses.
 * `fromDay`: the day a deadline counted under the s. 5 (2) presumption runs from (the day it happened); `countedFrom`: the
 * story event on that day, for the "Counted from" line (countedFrom.ts; site owner, 16 Dec 2026), on the pages that list
 * a saved case's deadlines (caseDeadlines).
 */
/**
 * THE NOTICES BEFORE SUING THAT APPLY TO THE CASE, for every page (site owner, 1 Jan 2027, item B2): decided by
 * nextStepPractical.ts noticesOfFacts from the case file's checked reading only (readingAnswersOf: each Yes/No kept only
 * when its quote shows it; whereHappened for Toronto). It no longer reads the story's words or home city.
 */
export function caseNoticesOf(file: CaseFile | null | undefined): CaseNotices {
  if (!file) return NO_NOTICES;
  const where = storyReadOf(file).whereHappened?.value;
  return noticesOfFacts(readingAnswersOf(file), typeof where === "string" ? where : null);
}
/**
 * The same for a saved case: its own case file (caseFileOfMaster) with the saved reading's checked facts laid on it
 * (storyStated.ts withStoryStated over readingOfSections, as forms/mapHelpers.ts formStoryReadOf reads the story's facts),
 * never the file as shown with its offers (test:one-case-record check 4). Which notices apply only picks the deadlines and
 * step suggested; no day is counted from the reading.
 */
export function savedCaseNoticesOf(master: unknown, courtPath: string | null | undefined): CaseNotices {
  if (!master || typeof master !== "object") return NO_NOTICES;
  const file = caseFileOfMaster(master, courtPath ?? null);
  const story = file.storyText ?? "";
  if (!story.trim()) return NO_NOTICES;
  const area = areaOfMaster(master, courtPath ?? null);
  const sections = area ? readCheckpoint((master as Record<string, unknown>).intakeCheckpoint, area)?.sections : undefined;
  return caseNoticesOf(withStoryStated(file, { story, reading: readingOfSections(sections as Record<string, unknown> | undefined, story), signedIn: true }));
}

export type CountedDeadline = { id: string; what: string; date: string; passed: boolean; statutory?: boolean; presumption?: string | null; fromDay?: string; countedFrom?: CountedFrom | null; statement?: string };

/**
 * The notices that apply to the case, for the one notice filter (keptForNotices, the next-step card's own): decided from the
 * case file's checked facts (caseNoticesOf above; site owner, 1 Jan 2027, item B2), never from the
 * story's words. Once a notice applies, the notices for other kinds of claim are left out (a Toronto sidewalk fall keeps
 * the City of Toronto notice and drops the Crown, occupier and libel ones). Without them every notice on the step is counted.
 *
 * The step's time limits a page counts: the notice filter's, over the deadlines the step shows (casePosition.ts
 * deadlinesAtStep: its own, and a running step's whose time ran out into it, owner's live test B, 27 Dec 2026, item 4).
 * Counted the same way, from the same dates; the step reached has no link of its own, so stageAfterTimeRanOut never moves
 * it again.
 */
function stepLimits(stepId: string | null | undefined, notices?: CaseNotices | null): readonly StageDeadline[] {
  const all = deadlinesAtStep(stepId);
  return notices ? keptForNotices(all, notices) : all;
}

/**
 * `fromStory`: the date questions the step page read from the person's story, so the engine's statement says the day came
 * from it (the next-step card's route, B6). `statement`: the engine's reviewed sentence for the counted day.
 */
export function countedStepDeadlines(stepId: string | null | undefined, dateAnswers: Record<string, string> | null | undefined, today: string = todayInOntario(), notices?: CaseNotices | null, fromStory?: readonly string[]): CountedDeadline[] {
  const limits = stepLimits(stepId, notices);
  if (!limits.length || !dateAnswers || !Object.keys(dateAnswers).length) return [];
  const dates = fromStory?.length ? markStoryDates(caseDatesFrom(dateAnswers), dateAnswers, [...fromStory]) : caseDatesFrom(dateAnswers);
  return countedDeadlinesOf(limits, dates, "caseFile", today).map(({ computed: _engine, ...entry }) => entry);
}

/** A counted deadline with the engine's own entry, for the engine's sentences (countedDeadlineProse). */
export type CountedEntry = CountedDeadline & { computed: ComputedDeadline; statement: string; start: string | null };

/**
 * THE ONE COUNT OF A DEADLINE (site owner, 31 Dec 2026: "one owner builds the deadline"). Every deadline a page, card, answer,
 * form or AI prompt shows is counted here, over the stage map's limits and the dates given, by the engine
 * (computedDeadline.ts), with the one test of "passed" (limitPassedState) and the day a presumed count runs from: the step's
 * deadlines on every page (countedStepDeadlines), the own claim's, page 2's Deadlines box, the arrival note, the notice-first
 * warning and the full answer's "Your deadline". Before this each of those called the engine on its own
 * (test:one-deadline-source 4A).
 */
export function countedDeadlinesOf(limits: readonly StageDeadline[], dates: CaseDates, context: string, today: string = todayInOntario()): CountedEntry[] {
  return computedDeadlinesFor(limits, dates, context).flatMap((entry): CountedEntry[] => {
    const limit = limits.find((deadline) => deadline.id === entry.deadlineId);
    if (!limit?.what) return [];
    // The day the count runs from (the stage line's "counted from"); a presumed count's, for the "Counted from" line.
    const start = countFromDate(limit, dates).from ?? null;
    const fromDay = entry.presumption ? start ?? undefined : undefined;
    return [{
      id: entry.deadlineId,
      what: limit.what,
      date: entry.date,
      passed: limitPassedState({ date: entry.date, statutory: entry.statutory }, today).passed,
      statutory: entry.statutory,
      // Why the two-year limit counts from the day it happened (deadlineTemplates "presumed-discovery-from-injury"), when it does.
      presumption: entry.presumption,
      statement: entry.statement,
      ...(fromDay ? { fromDay } : {}),
      start,
      computed: entry,
    }];
  });
}

/** The counted deadlines' sentences, in the engine's own words (the full answer's "Your deadline"). */
export function countedDeadlineProse(list: readonly CountedEntry[], context: string): string {
  return computedDeadlineProse(list.map((entry) => entry.computed), context);
}

/**
 * The "Counted from" event of the step's deadline counted from the day it happened, over a case file a page already holds
 * with its reading's events (the next-step card: its file and its dates), as caseDeadlines gives it on the case pages.
 */
export function stepCountedFrom(stepId: string | null | undefined, file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined, notices?: CaseNotices | null): CountedFrom | null {
  if (!file) return null;
  const presumed = countedStepDeadlines(stepId, fileDateAnswers(file, dateAnswers), todayInOntario(), notices).find((entry) => entry.fromDay);
  return presumed?.fromDay ? countedFromOf(file, presumed.fromDay, presumed) : null;
}

/**
 * THE COUNT'S WORKING UNDER "COUNT MY DEADLINE", ONE LINE PER COUNTED DEADLINE (site owner, 29 Dec 2026, decision 4; item 4
 * of the live Chrome test: Priya pressed it and saw only "Saved to your case."). Every deadline the step counts gets its line:
 * the day it is counted from, named, and its last day, in the approved "Counted from" shape (flowCopy.ts COUNTED_FROM). A
 * deadline counted from the day it happened (the two-year limit) names the story event on that day (countedFrom.ts
 * countedFromOf), else the stage map's own words for the day (`countFrom`); any other (the defence, counted from the day
 * served) names the stage map's words. The next-step card no longer draws its own Counted from line, so each shows once
 * (replacing the 27 Dec night rule, item 2, which left the limitation out here). The same count as every page
 * (countedStepDeadlines); empty when nothing is counted.
 */
export function stepCountWorking(stepId: string | null | undefined, file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined, notices?: CaseNotices | null): CountedFrom[] {
  return stepDeadlinesWithLines(stepId, file, dateAnswers, notices).flatMap((entry) => (entry.countedFrom ? [entry.countedFrom] : []));
}

/**
 * THE STEP'S COUNTED DEADLINES, EACH WITH ITS "COUNTED FROM" LINE, over a case file a page already holds (the next-step card,
 * page 1): the same count as every page (countedStepDeadlines) and the same builder as the saved case's lists (lineOf).
 */
export function stepDeadlinesWithLines(stepId: string | null | undefined, file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined, notices?: CaseNotices | null, today: string = todayInOntario()): CountedDeadline[] {
  const answers = fileDateAnswers(file, dateAnswers);
  return withLines(countedStepDeadlines(stepId, answers, today, notices), stepLimits(stepId, notices), answers, (day, deadline) => countedFromOf(file, day, deadline));
}

/**
 * THE DAY "COUNT MY DEADLINE" CONFIRMS (R80, site owner, 1 Jan 2027: "the confirmation shows the counted date ('Your last day
 * is <date>'), not only 'Saved to your case.'"): of the step's counted deadlines, the earliest not yet passed, the one to act
 * by; when every one has passed, the latest of them. The counted day itself, never a closed-office day after it (earlier is
 * safer). Null when nothing was counted.
 */
export function lastDayOf(list: readonly CountedDeadline[]): CountedDeadline | null {
  const dated = list.filter((entry) => isRealIsoDate(entry.date)).slice().sort((a, b) => a.date.localeCompare(b.date));
  return dated.find((entry) => !entry.passed) ?? dated[dated.length - 1] ?? null;
}

/**
 * THE ONE BUILDER OF A DEADLINE'S "COUNTED FROM" LINE (site owner, 31 Dec 2026: "one owner builds the deadline and its 'counted
 * from' line"). Every counted deadline gets one, ending on its own last day: counted from the day it happened (the two-year
 * limit), the story event on that day (`eventOn`: countedFrom.ts, with a later start where the story gives one), else the stage
 * map's own words for the day (`countFrom`); any other deadline (the defence, counted from the day served) the map's words.
 * Before this, the pages' lists named only a story event and "Count my deadline" had its own fallback: with no event on the
 * day, the Overview's two-year deadline had no line at all (test:one-deadline-source 4D).
 */
export function withDeadlineLines<T extends CountedDeadline>(list: T[], limits: readonly StageDeadline[], answers: Record<string, string>, eventOn: (day: string, deadline: T) => CountedFrom | null): T[] {
  return withLines(list, limits, answers, eventOn);
}

function withLines<T extends CountedDeadline>(list: T[], limits: readonly StageDeadline[], answers: Record<string, string>, eventOn: (day: string, deadline: T) => CountedFrom | null): T[] {
  const dates = caseDatesFrom(answers);
  return list.map((entry) => {
    const limit = limits.find((deadline) => deadline.id === entry.id);
    const found = lineOf(entry, limit, dates, eventOn);
    return found ? { ...entry, countedFrom: found } : entry;
  });
}

function lineOf<T extends CountedDeadline>(entry: T, limit: StageDeadline | undefined, dates: ReturnType<typeof caseDatesFrom>, eventOn: (day: string, deadline: T) => CountedFrom | null): CountedFrom | null {
  const lastDay = { date: entry.date, statutory: Boolean(entry.statutory) };
  const event = entry.fromDay ? eventOn(entry.fromDay, entry) : null;
  if (event?.label) return event;
  const from = entry.fromDay ?? (limit ? countFromDate(limit, dates).from : undefined);
  const mapLine = from && limit?.countFrom ? { day: from, label: limit.countFrom, confirmed: true, lastDay } : null;
  // No event to name on the day (countedFrom.ts gives label "" when the day holds several events and none is the act, M-1's
  // September 12): the map's words name it, with the story's later start kept under it. Before, the line was the later start
  // alone, with no day counted from and no last day (reg6 R80: "Count my deadline" showed only "Saved to your case.").
  if (mapLine) return event?.laterStart ? { ...mapLine, laterStart: event.laterStart } : mapLine;
  return event;
}

/**
 * THE ONE SOURCE of the deadlines the case page ("What we have so far") and the case file page ("Deadlines worked out
 * from your dates") show (Chrome check of #544, 6 Nov, F4: the next-step card said 3 March 2028, the case file page
 * "None yet"). The same count the next-step card makes, over the same dates: the step page's dates, with the case
 * file's dates added (withCaseFileDates, as the card's initialDateAnswers). How a deadline is counted is not changed.
 */
export function caseDeadlines(master: unknown, courtPath: string | null, stepId: string | null | undefined): CountedDeadline[] {
  const answers = caseDateAnswers(master, courtPath);
  const notices = savedCaseNoticesOf(master, courtPath);
  return withLines(countedStepDeadlines(stepId, answers, todayInOntario(), notices), stepLimits(stepId, notices), answers, (day, deadline) => caseCountedFromOf(master, courtPath, day, deadline));
}

/**
 * THE STEP'S LIMITATION DEADLINE, FOR THE PREPARATION BAR (site owner, 20 Dec 2026: "(d) the limitation deadline: done = counted
 * from a confirmed date"): whether the step carries the basic two-year limitation (the stage map's own
 * "deadline:basic-limitation" deadlines, Small Claims and Civil; Family steps have none), and whether caseDeadlines counts it,
 * which it does only from dates the person confirmed. The deadline itself, its rule and its date stay the map's and the engine's.
 */
/** A limitation deadline, as the case check and the preparation bar count it: the stage map's basic limitation deadlines. */
export { isLimitationDeadline };

export function stepLimitationOf(master: unknown, courtPath: string | null, stepId: string | null | undefined): { applies: boolean; counted: boolean } {
  const applies = stepLimits(stepId).some((deadline) => isLimitationDeadline(deadline.id));
  return { applies, counted: applies && caseDeadlines(master, courtPath, stepId).some((deadline) => isLimitationDeadline(deadline.id)) };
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
  const view = ownClaimStep(caseFileOfMaster(record, "small-claims"), today, stepId ?? null, "", caseDateAnswers(master, courtPath));
  if (!view) return null;
  // Counted once, by ownClaimStep (site owner, 31 Dec 2026: "the own-claim deadline counted in one place only"), from the days
  // every deadline on these pages counts from (caseDateAnswers), so a defence day typed on the step page counts here as it does
  // for the step's own deadlines (review of Part 3.7). This list no longer recounts it.
  const entry = view.deadline.counted;
  if (!entry?.date) return null;
  const counted: CountedDeadline = { id: entry.id, what: view.deadline.what, date: entry.date, passed: entry.passed, statutory: entry.statutory, ...(view.deadline.countedFrom ? { countedFrom: view.deadline.countedFrom } : {}) };
  return { counted, computed: entry.computed, limit: view.deadline.limit };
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
 * THE TIMELINE'S DEADLINES (round of 10 Dec 2026, item 1.1; site owner: "stepDeadlines.ts is the one owner, the
 * organisation route's copy is deleted"). T1's header said "If August 15, 2026 is right, your deadline is August 15, 2028"
 * while the Timeline said "No deadlines can be worked out yet": its route counted with its own step, its own dates (a story
 * day not yet confirmed counted outright) and no conditional deadline. Here: the same counted deadlines as caseDeadlines
 * (same dates, same notice filter), in the engine's own entries the Timeline lists with their rules, the step's
 * limits they were counted from, and the same "If … is right" deadline as caseIfRightDeadline. The step is the caller's
 * (caseStep.ts stepOfCase, as the header and the dashboard).
 */
export type TimelineDeadlines = {
  computed: ComputedDeadline[];
  limits: readonly StageDeadline[];
  ifRight: IfRightDeadline | null;
  /** Each counted deadline's "Counted from" line by its id, from the one builder (withLines; site owner, 31 Dec 2026). */
  lines: Record<string, CountedFrom>;
};

export function caseTimelineDeadlines(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): TimelineDeadlines {
  const notices = savedCaseNoticesOf(master, courtPath);
  const limits = stepLimits(stepId, notices);
  const answers = caseDateAnswers(master, courtPath);
  const record = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  // A date the step page kept from the story (and the person saved there) says so, as on the next-step card.
  const kept = readCasePosition(record, court).datesFromStory ?? [];
  const countedList = countedStepDeadlines(stepId, answers, today, notices);
  const counted = new Set(countedList.map((entry) => entry.id));
  const lined = withLines(countedList, limits, answers, (day, deadline) => caseCountedFromOf(master, courtPath, day, deadline));
  const computed = limits.length && Object.keys(answers).length
    ? countedDeadlinesOf(limits, markStoryDates(caseDatesFrom(answers), answers, kept), "workspace", today).map((entry) => entry.computed).filter((entry) => counted.has(entry.deadlineId))
    : [];
  // The own claim's deadline, with the limit it was counted from (Part 3.7), as the Overview lists it.
  const own = ownClaimDeadline(master, courtPath, stepId, computed.map((entry) => entry.deadlineId), today);
  return {
    computed: soonestFirst(own ? [...computed, own.computed] : computed),
    limits: own ? [...limits, own.limit] : limits,
    ifRight: caseIfRightDeadline(master, courtPath, stepId, today),
    lines: Object.fromEntries([...lined, ...(own ? [own.counted] : [])].flatMap((entry) => (entry.countedFrom ? [[entry.id, entry.countedFrom] as const] : []))),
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


/**
 * The time-ran-out facts at a step: the map's limit (timeRanOut.ts timeRanOutLimit) counted here, once, by countedDeadlinesOf
 * (site owner, 31 Dec 2026: "no second way to count"). The stage line ("Where you are", "Where the case is") and the card's
 * ended line say these.
 */
export function timeRanOutFacts(stageId: string, dates: CaseDates): TimeRanOutFacts | null {
  const limit = timeRanOutLimit(stageId);
  if (!limit) return null;
  const { deadline, ...facts } = limit;
  const counted = countedDeadlinesOf([deadline], dates, "timeRanOut")[0];
  return { ...facts, from: counted ? counted.start : null, date: counted?.date ?? null };
}

/** A step's stage line from the case's dates, with a capital where it stands alone (null: say the step's title). */
export function stageLineWords(stageId: string, dates: CaseDates, today: string): string | null {
  const line = timeRanOutLine(timeRanOutFacts(stageId, dates), passedOn(today));
  return line ? line[0].toUpperCase() + line.slice(1) : null;
}

/** Where the case is, for a step, counted from the case's own dates (null: say the step's title). */
export function caseStageLine(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): string | null {
  return countedStageLine(stepId, caseDateAnswers(master, courtPath), today);
}

/**
 * THE COUNTED DEADLINES AS THE AI IS GIVEN THEM (owner's live test B, 27 Dec 2026, item 4: "never 'already passed' and 'have
 * not run out' for the same deadline (the AI answer must use the computed deadline)"). The same deadlines the Overview and
 * the Case file list (caseDeadlinesShown), each with the engine's day and whether it has passed, for caseFactsText. Words for
 * the model only; no page shows them.
 */
export function caseDeadlineFacts(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): string[] {
  return caseDeadlinesShown(master, courtPath, stepId, today).map(
    (entry) => `Deadline counted by the site for their step: ${entry.what}: ${formatForPerson(entry.date)} (${entry.passed ? "this day has passed" : "still to come"})`,
  );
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
export type IfRightDeadline = { day: string; deadline: string; daysAway: number; passed: boolean; presumption: string | null; countedFrom: CountedFrom | null };

/** `countedFrom`: from the file given (page 1 and the next-step card hold the shown file, with the reading's events); a saved
 *  case's is set by caseIfRightDeadline from its shown file. */
export function ifRightDeadline(stepId: string | null | undefined, file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined, today: string = todayInOntario(), notices?: CaseNotices | null): IfRightDeadline | null {
  const found = ifRightCount(stepId, file, dateAnswers, today, notices);
  // A deadline counted from the day it happened names the story event on that day (site owner, 16 Dec 2026).
  return found ? { ...found, countedFrom: found.presumption ? countedFromOf(file, found.day) : null } : null;
}

function ifRightCount(stepId: string | null | undefined, file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined, today: string, notices?: CaseNotices | null): Omit<IfRightDeadline, "countedFrom"> | null {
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
    .filter((entry): entry is Omit<IfRightDeadline, "countedFrom"> => entry !== null);
  const coming = found.filter((entry) => !entry.passed).sort((a, b) => a.daysAway - b.daysAway);
  return coming[0] ?? found.sort((a, b) => b.daysAway - a.daysAway)[0] ?? null;
}

/** The same from a saved case (the case pages and the dashboard): its case file and the step page's dates. */
export function caseIfRightDeadline(master: unknown, courtPath: string | null, stepId: string | null | undefined, today: string = todayInOntario()): IfRightDeadline | null {
  const record = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  const file = caseFileOfMaster(record, court);
  const found = ifRightDeadline(stepId, file, readCasePosition(record, court).dateAnswers, today, savedCaseNoticesOf(master, courtPath));
  return found?.presumption ? { ...found, countedFrom: caseCountedFromOf(master, courtPath, found.day) } : found;
}

/** The same from a case file a page already holds (page 1), with the saved case's step page dates (as fileStageLine). */
export function fileIfRightDeadline(stepId: string | null | undefined, file: CaseFile | null | undefined, savedMaster?: unknown, courtPath?: string | null, today: string = todayInOntario()): IfRightDeadline | null {
  const court = courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
  const dateAnswers = savedMaster && court ? readCasePosition(savedMaster as Record<string, unknown>, court).dateAnswers : null;
  return ifRightDeadline(stepId, file, dateAnswers, today, savedMaster ? savedCaseNoticesOf(savedMaster, courtPath ?? null) : null);
}

/** Whole days from one ISO day to another (negative once it has gone by). */
function daysBetween(from: string, to: string): number {
  const day = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86_400_000); };
  return day(to) - day(from);
}

function countedStageLine(stepId: string | null | undefined, answers: Record<string, string>, today: string): string | null {
  return stepId ? stageLineWords(stepId, caseDatesFrom(answers), today) : null;
}
