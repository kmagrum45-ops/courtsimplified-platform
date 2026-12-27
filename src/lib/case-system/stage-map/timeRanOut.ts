/**
 * WHERE YOU ARE, ONCE A STEP'S OWN TIME HAS RUN OUT (site owner, 4 Dec 2026, item 3).
 *
 * Story 17's card read "Your step: I have been sued — what do I have to do, and by when?" with "Where you are: Defence
 * period missed, not yet noted in default" under it. The person's own question stays the heading; the line under it is
 * the plain fact and the date it was counted from:
 *
 *   "Where you are: the 20 days to serve and file a defence have passed (counted from November 2, 2026, the day you were
 *    served)"
 *
 * Rules (the owner's):
 * - the counted line never shows without the date it was counted from;
 * - with the day served not known: "more than 20 days have passed since you were served", no date, nothing counted;
 * - nothing about what to do next goes in the line: the step card carries it, from reviewed entries;
 * - (decision 2, 4 Dec 2026) when the counted last day has not passed, the chosen step stays and the line gives the
 *   dates: "you were served on November 2, 2026. The 20 days end on November 23, 2026." Never the old title with no
 *   line, and never a line that disagrees with the card's own dates.
 * The same shape for every "went wrong" step: each step the map reaches when a running step's time runs out
 * (stageMap.ts whenTimeRunsOut).
 *
 * Procedure comes only from the map (CLAUDE.md s. 2a): the count, its unit and what the time was for (`toDo`, in the
 * deadline rule's own words) are the map's; the date is the deadline engine's (computedDeadlinesFor's `from`). Nothing here
 * counts a day of its own. Checked by test:time-ran-out; on the live screen by rules.ts "(stage line)".
 */
import { ALL_STAGES, findStage, type CaseStage } from "./stageMap";
import { computedDeadlinesFor, countFromDate } from "../../content-library/computedDeadline";
import { DEADLINE_EVENTS, type CaseDates } from "../deadlines/deadlineEvents";
import { formatForPerson } from "../dates";
import { TIME_ENDED, TIME_RAN_OUT_COUNTED, TIME_RAN_OUT_DATES, TIME_RAN_OUT_NO_DATE } from "../copy/flowCopy";
import type { RuleCitation } from "./citations";

/** The facts the card needs: which kind of step it is, the map's count and words, the engine's dates (null: not known). */
export type TimeRanOutFacts = {
  /** "running": the time is still running at this step until `date` passes. "reached": this step is where the person is
   *  once that time has run out (the step itself says so). */
  kind: "running" | "reached";
  toDo: string;
  count: number;
  unit: string;
  /** The day the engine counted from (ISO), or null when it is not known. */
  from: string | null;
  /** The counted last day (ISO), or null when it is not known. */
  date: string | null;
  /** What can still be done once the time has run out, quoted (the map's whenTimeRunsOut.stillPossible); empty when none. */
  stillPossible?: readonly RuleCitation[];
};

/** The running step whose time, once run out, leads to `stageId`; null when no step leads there that way. */
function runningStepInto(stageId: string): CaseStage | null {
  return ALL_STAGES.find((stage) => stage.whenTimeRunsOut?.stage === stageId) ?? null;
}

/**
 * A step whose own deadline counts from the day the claim against the person was served (the stage map lists that date for the step: the
 * plaintiff served with the defendant's claim) says its dates the same way a running step does: "you were served on <date>. The N days end on <date>."
 * Read from the map's deadline and the engine's count; nothing is counted here. It has no "time ran out" words of its own, so a passed day still says the dates.
 */
function servedWithClaimAgainstYou(stageId: string, own: CaseStage | undefined, dates: CaseDates): TimeRanOutFacts | null {
  const deadline = own?.deadlines.find((item) => item.length.count > 0 && (DEADLINE_EVENTS as Record<string, { questionId?: string } | undefined>)[item.countFromEvent as string]?.questionId === "sc-date-defendants-claim-served");
  if (!own || !deadline) return null;
  const counted = computedDeadlinesFor([deadline], dates, "timeRanOut").find((item) => item.deadlineId === deadline.id);
  return { kind: "running", toDo: "", count: deadline.length.count, unit: deadline.length.unit, from: counted ? countFromDate(deadline, dates).from ?? null : null, date: counted?.date ?? null };
}

/** The facts for the card at `stageId`, or null when the step has nothing to do with a time running out. */
export function timeRanOutFacts(stageId: string, dates: CaseDates): TimeRanOutFacts | null {
  const own = findStage(stageId);
  const running = own?.whenTimeRunsOut ? own : runningStepInto(stageId);
  const link = running?.whenTimeRunsOut;
  const deadline = link ? running!.deadlines.find((item) => item.id === link.deadline) : undefined;
  if (!running || !link || !deadline || deadline.length.count <= 0) return servedWithClaimAgainstYou(stageId, own, dates);
  const counted = computedDeadlinesFor([deadline], dates, "timeRanOut").find((item) => item.deadlineId === deadline.id);
  return {
    kind: running === own ? "running" : "reached",
    toDo: link.toDo,
    count: deadline.length.count,
    unit: deadline.length.unit,
    from: counted ? countFromDate(deadline, dates).from ?? null : null,
    date: counted?.date ?? null,
    stillPossible: link.stillPossible ?? [],
  };
}

/**
 * THE CARD'S FIRST SENTENCE ONCE THE TIME HAS ENDED (owner's live test B, 27 Dec 2026, item 4: "When the defence deadline has
 * passed, the next-step card says first: 'The 20 days to file your Defence ended on Monday, November 23, 2026.'"). Only
 * when the day was counted and has passed, at the running step or the step it leads to; null otherwise, so a running time
 * is never said to have ended and an uncounted one is never given a day.
 */
export function timeEndedLine(facts: TimeRanOutFacts | null, passed: (date: string) => boolean): string | null {
  if (!facts?.from || !facts.date || !facts.toDo || !passed(facts.date)) return null;
  return TIME_ENDED(facts.count, facts.unit, facts.toDo, formatForPerson(facts.date));
}

/**
 * The line after "Where you are: ", or null to keep the step's own title.
 * - Counted and passed: the count, what it was for, and the date counted from.
 * - Counted and not passed (site owner, 4 Dec 2026, decision 2): the two dates, "you were served on <date>. The N days end
 *   on <date>." The person's chosen step stays theirs; the line never says the time ran out when the count says it has
 *   not, and is never left out for it. The same at the running step, whose time it is.
 * - At a step that says the time ran out, with the day served not known: "more than N days have passed since you were
 *   served" (nothing counted, no date).
 * - Otherwise null: at a running step with the day served not known, nothing is counted and the step's title stays.
 */
export function timeRanOutLine(facts: TimeRanOutFacts | null, passed: (date: string) => boolean): string | null {
  if (!facts) return null;
  if (facts.from && facts.date) {
    return passed(facts.date) && facts.toDo
      ? TIME_RAN_OUT_COUNTED(facts.count, facts.unit, facts.toDo, formatForPerson(facts.from))
      : TIME_RAN_OUT_DATES(facts.count, facts.unit, formatForPerson(facts.from), formatForPerson(facts.date));
  }
  return facts.kind === "reached" ? TIME_RAN_OUT_NO_DATE(facts.count, facts.unit) : null;
}

/**
 * Has a counted last day passed, as every page says it: a rules-regime date is already moved past weekends and holidays
 * by the engine, so it has passed from the day after it (nextStepPractical.ts limitPassedState, for a limit that is not
 * statutory; every whenTimeRunsOut deadline is a court rule's).
 */
export const passedOn = (today: string) => (date: string): boolean => date < today;

/**
 * WHERE THE CASE IS, IN WORDS, ON EVERY PAGE (decision 2, 4 Dec 2026: "no page ever shows a stage line that disagrees
 * with the dates on the same page"). The next-step card's "Where you are", the case page's "Where the case is", the
 * printable case file, the dashboard and the overview all say a step through here: the time-ran-out line when the step's
 * time is counted (or, at a time-missed step, is known to be past), else null and the page shows the step's own title.
 * The line starts with a capital where it stands alone ("The 20 days to ..."); after "Where you are: " the card keeps it as
 * the owner wrote it.
 */
/**
 * A step's words where the case's counted days are not to hand (the start answers: the Civil and Family intake "Case
 * stage" box and the review list). A step whose title states a time ("time to defend still running", "Defence period
 * missed") is said by the person's own question for it, which states no time and so cannot disagree with the card's
 * dates. That is the site owner's option (a) of 5 Dec 2026, for rows 18 to 20 of #649's places list. Any other step keeps
 * its title.
 */
export function stepWordsWithoutDates(stageId: string): string | undefined {
  const stage = findStage(stageId);
  if (!stage) return undefined;
  return timeRanOutFacts(stageId, {}) ? stage.userQuestion : stage.title;
}

export function stageLineWords(stageId: string, dates: CaseDates, today: string): string | null {
  const line = timeRanOutLine(timeRanOutFacts(stageId, dates), passedOn(today));
  return line ? line[0].toUpperCase() + line.slice(1) : null;
}
