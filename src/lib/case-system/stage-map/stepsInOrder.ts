/**
 * THE COURT'S STEPS FOR THE PERSON'S SIDE, IN ORDER (round of 10 Dec 2026, Part 4.2: "Your forms, step by step").
 *
 * No new step list: the order is read from the stage sequence (stageSequence.ts), the one owner of how a case moves.
 *   - before: the shortest chain of moves from where the person's side starts (STARTING_POINTS) to their step, through
 *     their own side's steps and the steps both sides share;
 *   - after: the ordinary course from their step. At each step the move the rules lead to in the ordinary course
 *     (USUAL_NEXT) when the map names one, else the first move the map lists that is not time running out, again only
 *     into their own side's or shared steps. It stops at a final step, a step already in the chain, or after MAX_AHEAD.
 *
 * It orders steps only; it decides none. A step's forms, fee and service still come from practicalFor
 * (nextStepPractical.ts), and the person's own step is the one they chose. What else can come up from a step is the step
 * panel's "What can happen next" (nextStepsFor). Checked by test:steps-in-order.
 */
import { ALL_STAGES } from "./stageMap";
import { FINAL_STEPS, STARTING_POINTS, USUAL_NEXT, movesFrom, type StageMove } from "./stageSequence";
import { stepWordsWithoutDates } from "./timeRanOut";

/** How many steps ahead the ordinary course is followed. */
export const MAX_AHEAD = 12;

/** How many steps ahead are shown as what usually comes next; the rest fold (round of 15 Dec 2026, F6). */
export const SOON_AHEAD = 2;

/**
 * The map's judgment and enforcement steps (round of 15 Dec 2026, F6: "judgment and enforcement steps fold ('Later
 * steps') so a person being sued isn't shown 'Judgment being enforced against the debtor' as what comes next"). Each is a
 * step after a judgment or order is made: the judgment itself, its enforcement, and an appeal from it. Steps that only
 * lead towards one (noted in default, no judgment yet; a motion for summary judgment) are not here (test:steps-in-order
 * reads every step whose title names a judgment, enforcement, garnishment or a debtor, and NOT_JUDGMENT_STEPS).
 */
export const JUDGMENT_AND_ENFORCEMENT: readonly string[] = [
  "plaintiff:assessment-of-damages-needed",
  "plaintiff:default-judgment-signed",
  "plaintiff:judgment-in-my-favour-unpaid",
  "plaintiff:debtor-examination",
  "defendant:default-judgment-against-me",
  "defendant:judgment-against-me",
  "defendant:judgment-being-enforced",
  "civil:plaintiff:judgment-unpaid",
  "civil:defendant:default-judgment-against-me",
  "civil:defendant:judgment-being-enforced",
  "civil:both:judgment-given",
  "civil:both:appeal-in-progress",
  "family:both:served-with-notice-of-default-hearing",
  "family:both:served-with-notice-of-garnishment",
  "family:both:served-with-request-for-financial-statement",
  "family:both:served-with-financial-examination-appointment",
  "family:both:served-with-notice-of-appeal",
];

/** Steps whose title names a judgment, enforcement, garnishment or a debtor that are not a judgment or enforcement step, each
 *  with its reason (read by test:steps-in-order, so a new judgment step is placed on purpose, never by accident). */
export const NOT_JUDGMENT_STEPS: Readonly<Record<string, string>> = {
  "plaintiff:defendant-noted-in-default": "noted in default: no judgment yet",
  "defendant:noted-in-default": "noted in default: no judgment yet",
  "civil:plaintiff:defendant-noted-in-default": "noted in default: no judgment yet",
  "civil:defendant:noted-in-default": "noted in default: no judgment yet",
  "civil:both:summary-judgment-motion": "a motion before any judgment",
  "family:both:responding-to-summary-judgment": "a motion before any judgment",
};

/**
 * `openEnded`: the list stops before a final step, because what comes next depends on what happens in the case.
 * `after` is the whole ordinary course ahead; `soon` is what is shown as usually coming next (at most SOON_AHEAD steps,
 * stopping before the first judgment or enforcement step unless the person's own step is one), `later` the rest, folded.
 */
export type StepsInOrder = { before: string[]; current: string; after: string[]; soon: string[]; later: string[]; openEnded: boolean };

const courtOf = (id: string) => (id.startsWith("civil:") ? "civil" : id.startsWith("family:") ? "family" : "small-claims");
const sideOf = (id: string) => ALL_STAGES.find((stage) => stage.id === id)?.side ?? "both";

/** The ordinary next step from `at`: the move the rules lead to in the ordinary course (USUAL_NEXT) when the map names one,
 *  else the first move the map lists that is not time running out; never a step already in the chain or of another court. */
function ordinaryNext(at: string, seen: ReadonlySet<string>, court: string): string | null {
  const moves = movesFrom(at).filter((move) => courtOf(move.to) === court && !seen.has(move.to));
  const usual = (USUAL_NEXT[at] ?? []).find((to) => moves.some((move) => move.to === to));
  return usual ?? moves.find((move) => move.by !== "time")?.to ?? null;
}

/** The side's main line: the ordinary course from where the side starts (its first starting point in the map). It can pass
 *  through a step the map gives the other side, where the case has no copy for this side (Civil: ready to set down). */
export function mainLine(court: string, responding: boolean): string[] {
  const start = STARTING_POINTS.map((point) => point.stage).find((id) => courtOf(id) === court && (responding ? RESPONDING_SIDES : STARTING_SIDES).includes(sideOf(id)));
  if (!start) return [];
  const line = [start];
  const seen = new Set(line);
  for (let at = start; line.length <= MAX_AHEAD && !FINAL_STEPS.some((final) => final.stage === at); ) {
    const next = ordinaryNext(at, seen, court);
    if (!next) break;
    line.push(next);
    seen.add(next);
    at = next;
  }
  return line;
}

const STARTING_SIDES = ["plaintiff", "applicant"];
const RESPONDING_SIDES = ["defendant", "respondent"];

/**
 * The steps for the person's side around `stepId`, in order. Null for a step the map does not have.
 *   - a step on the side's main line: the main line before it and after it;
 *   - a step off it (noted in default, an offer to settle, a motion): before it, the shortest chain of moves from where the
 *     side starts, through its own and shared steps; after it, the ordinary next step the map names (USUAL_NEXT), else the
 *     first move the map lists, that rejoins the main line or goes into one of the side's own steps, until the main line is reached. Where neither exists the list stops: what
 *     comes next depends on the case (`openEnded`).
 */
export function stepsInOrder(stepId: string | null | undefined, responding: boolean): StepsInOrder | null {
  const order = ordinaryOrder(stepId, responding);
  return order ? { ...order, ...soonAndLater(order.current, order.after) } : null;
}

/**
 * How each step after the person's comes: the map's move into it from the step before it in `after` (the person's own step
 * for the first), never time running out when another move leads there. The Forms tab writes each one's `when` under its title,
 * so a later step reads as possible, never as if it happened (the owner's retest of test B, 27 Dec 2026, item 9: "Noted in
 * default" was listed under "Steps that usually come next" with nothing saying what brings it). The words are the map's own.
 */
export function howStepsCome(order: Pick<StepsInOrder, "current" | "after">): Record<string, StageMove | undefined> {
  const out: Record<string, StageMove | undefined> = {};
  order.after.forEach((id, index) => {
    const from = index === 0 ? order.current : order.after[index - 1];
    const into = movesFrom(from).filter((move) => move.to === id);
    out[id] = into.find((move) => move.by !== "time") ?? into[0];
  });
  return out;
}

/** What is shown as usually coming next, and the rest (F6): at most SOON_AHEAD steps, stopping before the first judgment or
 *  enforcement step, unless the person's own step is one (then what follows it is what comes next for them). */
function soonAndLater(current: string, after: string[]): { soon: string[]; later: string[] } {
  const atJudgment = JUDGMENT_AND_ENFORCEMENT.includes(current);
  const stop = after.findIndex((id, index) => index >= SOON_AHEAD || (!atJudgment && JUDGMENT_AND_ENFORCEMENT.includes(id)));
  const cut = stop < 0 ? after.length : stop;
  return { soon: after.slice(0, cut), later: after.slice(cut) };
}

function ordinaryOrder(stepId: string | null | undefined, responding: boolean): Omit<StepsInOrder, "soon" | "later"> | null {
  if (!stepId || !ALL_STAGES.some((stage) => stage.id === stepId)) return null;
  const court = courtOf(stepId);
  const line = mainLine(court, responding);
  const onLine = line.indexOf(stepId);
  if (onLine >= 0) return { before: line.slice(0, onLine), current: stepId, after: line.slice(onLine + 1), openEnded: !FINAL_STEPS.some((final) => final.stage === line[line.length - 1]) };

  // Off the main line. Before: breadth-first from the side's starting points, through its own and shared steps.
  const otherSides = responding ? STARTING_SIDES : RESPONDING_SIDES;
  const ours = (id: string) => id === stepId || (courtOf(id) === court && !otherSides.includes(sideOf(id)));
  const starts = STARTING_POINTS.map((point) => point.stage).filter(ours);
  const before: string[] = [];
  if (!starts.includes(stepId)) {
    const cameFrom = new Map<string, string | null>(starts.map((start) => [start, null]));
    const queue = [...starts];
    while (queue.length && !cameFrom.has(stepId)) {
      const at = queue.shift() as string;
      for (const move of movesFrom(at)) {
        if (!ours(move.to) || cameFrom.has(move.to)) continue;
        cameFrom.set(move.to, at);
        queue.push(move.to);
      }
    }
    for (let at = cameFrom.get(stepId) ?? null; at; at = cameFrom.get(at) ?? null) before.unshift(at);
  }

  // After: the main-line step furthest behind the person marks where rejoining may start.
  const behind = Math.max(-1, ...before.map((id) => line.indexOf(id)));
  const after: string[] = [];
  const seen = new Set<string>([...before, stepId]);
  for (let at = stepId; after.length < MAX_AHEAD; ) {
    const moves = movesFrom(at).filter((move) => move.by !== "time" && !seen.has(move.to));
    // The first move the map lists that rejoins the main line ahead of what is behind the person, or goes into one of the
    // side's own steps (never a shared side trip such as a motion, never the other side's step).
    const fits = (to: string) => line.indexOf(to) > behind || (courtOf(to) === court && sideOf(to) !== "both" && !otherSides.includes(sideOf(to)));
    // The ordinary next step the map names (USUAL_NEXT) first, as on the main line (a notice before suing: the claim, not leave).
    const next = (USUAL_NEXT[at] ?? []).find((to) => moves.some((move) => move.to === to) && fits(to)) ?? moves.find((move) => fits(move.to))?.to;
    if (!next) break;
    if (line.indexOf(next) > behind) { after.push(...line.slice(line.indexOf(next))); return { before, current: stepId, after, openEnded: !FINAL_STEPS.some((final) => final.stage === line[line.length - 1]) }; }
    const own = next;
    after.push(own);
    seen.add(own);
    at = own;
  }
  return { before, current: stepId, after, openEnded: !FINAL_STEPS.some((final) => final.stage === (after[after.length - 1] ?? stepId)) };
}

/** A step's words where no date is counted (a step listed before or after the person's): its title, or, when the title states a
 *  time ("time to defend still running"), its own question, which states none (timeRanOut.ts stepWordsWithoutDates, the one
 *  owner; the live run of #794 found the Forms tab saying the time was still running 33 days after the person was served). */
export const stepTitleOf = (id: string): string => stepWordsWithoutDates(id) ?? id;
