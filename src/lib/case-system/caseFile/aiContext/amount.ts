/**
 * THE AI'S AMOUNT, FROM THE CASE FILE: read from the amount's one owner (caseFile/amounts.ts claimsOf), as TWO LABELLED VALUES when the
 * case holds two claims (round 20, 7 Dec 2026): the person's own claim and the claim against them, so the AI never takes one for the other.
 * `confirmed` says whether the person confirmed the claim against them or it is still the story's figure (a suggestion with its source);
 * `ownFromStory` that their own amount is read from the story and not yet confirmed (caseFile.ts storyPending; site owner, 9 Dec 2026).
 */
import type { CaseFile } from "../caseFile";
import { claimsOf } from "../amounts";

export const CARRIES = true;

export type AmountForAi = { own: string; ownFromStory?: true; against: { value: string; confirmed: boolean } | null };

export function amountForAi(file: CaseFile): AmountForAi {
  const claims = claimsOf(file);
  return { own: claims.own, ...(claims.own && file.amount?.storyPending ? { ownFromStory: true as const } : {}), against: claims.against ? { value: claims.against.value, confirmed: claims.against.confirmed } : null };
}
