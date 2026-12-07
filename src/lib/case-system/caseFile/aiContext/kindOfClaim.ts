/**
 * THE AI'S KIND OF CLAIM, FROM THE CASE FILE: what the person gave or confirmed (with its source), one open suggestion, and the kinds
 * turned down, read through the case file's own reader (aiCaseContext.ts claimKindAiContext). Carried since before Round 20.
 */
import type { CaseFile } from "../caseFile";
import { claimKindAiContext, type ClaimKindAiContext } from "../aiCaseContext";

export const CARRIES = true;

export type KindOfClaimForAi = Pick<ClaimKindAiContext, "confirmed" | "openSuggestion" | "removed">;

export function kindOfClaimForAi(file: CaseFile): KindOfClaimForAi {
  const { confirmed, openSuggestion, removed } = claimKindAiContext(file);
  return { confirmed, openSuggestion, removed };
}
