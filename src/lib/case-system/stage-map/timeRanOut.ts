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
 * - nothing about what to do next goes in the line: the step card carries it, from reviewed entries.
 * The same shape for every "went wrong" step: each step the map reaches when a running step's time runs out
 * (stageMap.ts whenTimeRunsOut).
 *
 * Procedure comes only from the map (CLAUDE.md s. 2a): the count, its unit and what the time was for (`toDo`, in the
 * deadline rule's own words) are the map's; the date is the deadline engine's (computedDeadlinesFor's `from`). Nothing here
 * counts a day of its own. Checked by test:time-ran-out; on the live screen by rules.ts "(stage line)".
 */
import { ALL_STAGES, findStage, type CaseStage } from "./stageMap";
import { computedDeadlinesFor, countFromDate } from "../../content-library/computedDeadline";
import type { CaseDates } from "../deadlines/deadlineEvents";
import { formatForCourt } from "../dates";
import { TIME_RAN_OUT_COUNTED, TIME_RAN_OUT_NO_DATE } from "../copy/flowCopy";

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
};

/** The running step whose time, once run out, leads to `stageId`; null when no step leads there that way. */
function runningStepInto(stageId: string): CaseStage | null {
  return ALL_STAGES.find((stage) => stage.whenTimeRunsOut?.stage === stageId) ?? null;
}

/** The facts for the card at `stageId`, or null when the step has nothing to do with a time running out. */
export function timeRanOutFacts(stageId: string, dates: CaseDates): TimeRanOutFacts | null {
  const own = findStage(stageId);
  const running = own?.whenTimeRunsOut ? own : runningStepInto(stageId);
  const link = running?.whenTimeRunsOut;
  const deadline = link ? running!.deadlines.find((item) => item.id === link.deadline) : undefined;
  if (!running || !link || !deadline || deadline.length.count <= 0) return null;
  const counted = computedDeadlinesFor([deadline], dates, "timeRanOut").find((item) => item.deadlineId === deadline.id);
  return {
    kind: running === own ? "running" : "reached",
    toDo: link.toDo,
    count: deadline.length.count,
    unit: deadline.length.unit,
    from: counted ? countFromDate(deadline, dates).from ?? null : null,
    date: counted?.date ?? null,
  };
}

/**
 * The line after "Where you are: ", or null to keep the step's own title.
 * - Counted and passed: the count, what it was for, and the date counted from.
 * - At a step that says the time ran out, with the day served not known: "more than N days have passed since you were
 *   served" (nothing counted, no date).
 * - Otherwise null: the time is still running, or not yet counted at a running step, or, at a step that says it ran out,
 *   the engine's own count says it has not (the step's title stays; the card's deadline line shows the counted day).
 */
export function timeRanOutLine(facts: TimeRanOutFacts | null, passed: (date: string) => boolean): string | null {
  if (!facts) return null;
  if (facts.from && facts.date) return passed(facts.date) ? TIME_RAN_OUT_COUNTED(facts.count, facts.unit, facts.toDo, formatForCourt(facts.from)) : null;
  return facts.kind === "reached" ? TIME_RAN_OUT_NO_DATE(facts.count, facts.unit) : null;
}
