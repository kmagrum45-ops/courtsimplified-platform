/**
 * THE AI'S KIND OF CLAIM, FROM THE CASE FILE: read from the kind's one owner (caseFile.ts claimKindOf, with its source). Carried
 * since before Round 20; its reading moved here from aiCaseContext.ts in Round 20 (task 8.6), so the builder is
 * the one place an AI call gets the kind from.
 *   - confirmed: the kind the case file holds as the person's (their answer, a ticked suggestion, the issues they picked), with source;
 *   - openSuggestion: a kind made by the site, waiting for the person's answer (the older chat's pending suggestion, else the
 *     owner's proposal from the story), only while nothing is held, never sent as known;
 *   - removed: the kinds the person turned down, to leave out, never known, never offered again.
 * The story and the side an AI call needs come from their own modules (story.ts, side.ts).
 */
import { claimKindOf, type CaseFile, type ClaimKindSource } from "../caseFile";
import { CLAIM_TYPES } from "../../intake/claimTypes";

export const CARRIES = true;

export type KindOfClaimForAi = {
  confirmed: { claimTypeId: string | null; words: string; source: ClaimKindSource } | null;
  openSuggestion: { claimTypeId: string; words: string; quote: string | null } | null;
  removed: string[];
};

/** A pending suggestion's name: the catalogue's own entry (the suggestion carries only its id). */
const suggestionName = (id: string) => CLAIM_TYPES.find((claimType) => claimType.id === id)?.name ?? null;

export function kindOfClaimForAi(file: CaseFile): KindOfClaimForAi {
  const held = claimKindOf(file);
  const removed = [...new Set(file.claimKindRemoved ?? [])];
  const confirmed = held.state === "answered" && held.words && held.source ? { claimTypeId: held.claimTypeId, words: held.words, source: held.source } : null;
  let openSuggestion: KindOfClaimForAi["openSuggestion"] = null;
  if (!confirmed) {
    const pending = file.claimKindPending && !removed.includes(file.claimKindPending.claimTypeId) ? file.claimKindPending : null;
    const pendingName = pending ? suggestionName(pending.claimTypeId) : null;
    if (pending && pendingName) openSuggestion = { claimTypeId: pending.claimTypeId, words: pendingName, quote: pending.quote };
    else if (held.proposal && !removed.includes(held.proposal.claimTypeId)) openSuggestion = { claimTypeId: held.proposal.claimTypeId, words: held.proposal.words, quote: held.proposal.quote };
  }
  return { confirmed, openSuggestion, removed };
}
