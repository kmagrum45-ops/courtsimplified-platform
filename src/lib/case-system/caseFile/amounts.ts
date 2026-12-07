/**
 * THE AMOUNT: TWO LABELLED VALUES, ONE OWNER (site owner's memory job, round 20, 7 Dec 2026; places list
 * docs/status/places/fix-amount-one-owner.md).
 *
 * A case can hold more than one claim. A person who brought a claim and was served with the other side's claim holds TWO
 * amounts: their OWN claim and the claim AGAINST them (story 26: "I sued my contractor ... for $3,000 ... I was served with
 * his Defendant's Claim saying I owe him $1,800"). Each is shown with its label wherever the amount is shown, and each is
 * given to the AI with its label, so one is never taken for the other. The person being sued only has the claim against them:
 * that stays the case's amount (the amount slot), as before.
 *
 * The story is read by claimAmount.ts moneyMentions (each dollar figure with its role); this module decides which role is which
 * claim. What the story says is a suggestion the person confirms (CLAUDE.md s. 4); the own claim becomes held when the person
 * answers the amount, and the claim against them is shown beside it as the story states it.
 */
import { moneyMentions, type ClaimAmount } from "../claimAmount";
import type { CaseFile } from "./caseFile";

export const AMOUNT_OWN_LABEL = "Amount";
export const AMOUNT_AGAINST_LABEL = "The claim against you";

/** The attributes every element that renders the amount carries (data-fact="amount" data-claim="own" | "against"). */
export const amountAttrs = (claim: "own" | "against") => ({ "data-fact": "amount", "data-claim": claim }) as const;

export type StoryClaims = { own: ClaimAmount | null; against: ClaimAmount | null };

/**
 * The person's own claim and the claim against them, as the story states them. Own: the one amount the story says the person
 * sues for or wants back ("I sued ... for $3,000"). Against: the one amount the other side claims from them ("saying I owe him
 * $1,800", "is suing me for $2,000"). Two different amounts in the same role: which one is unclear, so none.
 */
export function claimsOfStory(story: string): StoryClaims {
  const mentions = moneyMentions(story);
  const one = (kind: "claim" | "against"): ClaimAmount | null => {
    const said = mentions.filter((mention) => mention.kind === kind);
    return said.length && new Set(said.map((mention) => mention.number)).size === 1 ? { value: said[0].value, quote: said[0].quote } : null;
  };
  return { own: one("claim"), against: one("against") };
}

const digits = (words: string) => Number(words.replace(/[^\d.]/g, ""));

export type HeldClaims = {
  /** The person's own claim, as the case holds it ("" when it holds none). */
  own: string;
  /** The claim against the person as the story states it, only when it is a second amount beside the own claim; else null. */
  against: ClaimAmount | null;
};

/**
 * What the case holds for the amount, as the two labelled values every screen shows. `own` is the amount slot's words. `against` is
 * the story's claim against the person, shown beside the own claim; it is null when the story states none, or when it is the amount
 * the slot already holds (the person being sued: their one amount is the claim against them).
 */
export function claimsOf(file: Pick<CaseFile, "amount" | "storyText"> | null | undefined): HeldClaims {
  if (!file) return { own: "", against: null };
  const slot = file.amount;
  const own = slot.state === "answered" && !slot.removed && (typeof slot.value === "string" || typeof slot.value === "number") ? String(slot.value).trim() : "";
  const against = claimsOfStory(file.storyText ?? "").against;
  if (!against || !own || digits(own) === digits(against.value)) return { own, against: null };
  return { own, against };
}
