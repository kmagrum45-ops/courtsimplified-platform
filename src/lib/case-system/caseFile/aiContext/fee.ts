/**
 * THE AI'S FEE, FROM THE CASE FILE (owner's Round 20, rule R5, 7 Dec 2026): one file per fact, so each fact job fills its
 * own and no two jobs edit the same file; the index (index.ts) assembles them. WIRED (round 20, fact fee): the fees are READ from the one owner (practicalFor through stepPractical.ts), never worked out here. An AI call that needs the fee
 * reads it from caseContextForAi(), so the page and the AI get the same fact at the same time.
 */
import type { CaseFile } from "../caseFile";
import { practicalOfFile } from "../stepPractical";

/** True once this module returns the fee read from the fact's one owner. The index counts it ("facts the builder carries"). */
export const CARRIES = true;

/** The fees of the person's step, as the owner lists them (practicalFor), or null when the step is not known yet. */
export type FeeForAi = { label: string; amount: number }[] | null;

export function feeForAi(file: CaseFile): FeeForAi {
  const view = practicalOfFile(file);
  // A fee only some people pay is named as one, as the card folds it under "Other fees" (round of 15 Dec 2026, F5).
  return view ? [...view.fees.map((fee) => ({ label: fee.label, amount: fee.amount })), ...view.otherFees.map((fee) => ({ label: `Other fees: ${fee.label}`, amount: fee.amount }))] : null;
}
