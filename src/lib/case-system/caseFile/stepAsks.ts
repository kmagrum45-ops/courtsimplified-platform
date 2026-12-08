/**
 * WHICH DATE A STEP ASKS, FROM THE MAP (dates job, 7 Dec 2026; CLAUDE.md s. 2a: procedure comes only from the stage map).
 * A step's date questions are the ones its deadlines count from (stage-map deadlines -> deadlineEvents.ts questionId). The case file
 * asks a date on page 1 only when the person's step asks it, so story 26 (a plaintiff served with the defendant's claim, step
 * "plaintiff:served-with-defendants-claim") is asked the day THAT claim was served, not the day their own claim was. No law here: it
 * only reads what the map already lists. Pure.
 */
import { findStage } from "../stage-map/stageMap";
import { DEADLINE_EVENTS } from "../deadlines/deadlineEvents";

export function stepAsksDateQuestion(stepId: unknown, questionId: string): boolean {
  const stage = typeof stepId === "string" && stepId ? findStage(stepId) : undefined;
  if (!stage) return false;
  return stage.deadlines.some((deadline) => deadline.length.count !== 0 && (DEADLINE_EVENTS as Record<string, { questionId?: string } | undefined>)[deadline.countFromEvent as string]?.questionId === questionId);
}
