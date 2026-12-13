/**
 * GROUPS OF STAGE-MAP STEPS, AND WHETHER A STEP IS PAST THEM (round of 10 Dec 2026, Part 3.2).
 *
 * A step group is a set of this map's own step ids that some help belongs to. Whether the person's step is past a group is
 * read from the stage sequence's moves (stageSequence.ts movesFrom): the step can be reached from the group's steps and is
 * not one of them. Kept here, with the steps, so a step id is written only in the stage map. Used by
 * applicability/stagePast.ts to hide catalogue help for a step already behind the person.
 */
import { movesFrom } from "./stageSequence";

/** The person sued, before their Defence is filed: the 20 days running, or run out and not yet noted in default. */
export const BEFORE_DEFENCE_STEPS: readonly string[] = ["defendant:served-defence-period-running", "defendant:defence-period-expired-not-yet-noted"];

/** Rule 8.10 is raised on a motion to set aside the consequences of default or for more time: before the Defence, and once noted in default or a default judgment is signed. */
export const PAPERS_DID_NOT_REACH_YOU_STEPS: readonly string[] = [...BEFORE_DEFENCE_STEPS, "defendant:noted-in-default", "defendant:default-judgment-against-me"];

/** Whether `stepId` lies past `ownSteps`: reached from them through the stage sequence's moves, and not one of them. */
export function stepIsPast(ownSteps: readonly string[], stepId: string | null | undefined): boolean {
  if (!stepId || ownSteps.includes(stepId)) return false;
  const seen = new Set<string>(ownSteps);
  const queue = [...ownSteps];
  while (queue.length) {
    for (const move of movesFrom(queue.shift() as string)) {
      if (move.to === stepId) return true;
      if (!seen.has(move.to)) { seen.add(move.to); queue.push(move.to); }
    }
  }
  return false;
}
