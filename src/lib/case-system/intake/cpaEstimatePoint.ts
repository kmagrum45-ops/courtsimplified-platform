/**
 * THE CONSUMER PROTECTION ACT s. 10 POINT, ONE COPY, ON EVERY CONSUMER KIND (the owner's Chrome test of M-1, 28 Dec 2026,
 * item A: "The CPA s. 10 estimate point shows on ANY consumer case whose confirmed facts hold a written estimate and a
 * higher charge"). Until then only the six kinds whose own catalogue carried an s. 10 item had it; M-1, a moving company
 * that charged $2,490 on a $1,850 written estimate, was never asked and never shown it.
 *
 * Which kinds: every Small Claims kind whose own verified text applies the Act (cites it, and never says it does not apply
 * to that kind: business to business and franchises, "none of whom is a consumer"; real property, s. 2 (2) (f); regulated
 * health services, s. 2 (2) (e); investments, s. 2 (2)). A kind that already carries an s. 10 item keeps its own.
 *
 * When it shows is unchanged and is the person's own: only on their Yes to the estimate question (estimateExceeded.ts; the
 * catalogue's showing condition, generated from the item's text by scripts/content/generateCatalogueConditions.ts), asked
 * only when the checked reading found the other side's own estimate (missingFacts.ts).
 *
 * The item's words are sc-goods-and-services-3.ts estimate-exceeded-dmg's, verified 2026-10-07 against the vendored Act
 * (docs/sources/corpus/consumer-protection-act-2002.txt, s. 10 (1), (2), (3)); each kind it joins has its record in
 * docs/sources/catalogue-verification/cpa-estimate-point.json (test:catalogue-verified).
 */
import type { ClaimType, DefendantConsideration } from "./claimTypes";

const CPA = "https://www.ontario.ca/laws/docs/02c30_e.doc";

export const CPA_ESTIMATE_POINT: DefendantConsideration = {
  id: "estimate-exceeded-cpa",
  name: "The business charges more than its estimate",
  plainExplanation:
    "Under s. 10(1) of the Consumer Protection Act, 2002, if a consumer agreement includes an " +
    "estimate, the supplier shall not charge the consumer an amount that exceeds the estimate by " +
    "more than 10 per cent. If the supplier does, the consumer may require that the supplier " +
    "provide the goods or services at the estimated price (s. 10(2)). Under s. 10(3), nothing in " +
    "that section prevents the consumer and the supplier from agreeing to amend the estimate or " +
    "price if the consumer requires additional or different goods or services.",
  whenThisComesUp: "When the bill for the work is more than the estimate the customer was given.",
  sourceUrl: CPA,
  verifiedAt: "2026-10-07",
  consolidationPeriod: "2025-12-11",
};

/** An item that is the s. 10 estimate point, by its own words (the same three the s. 10 suite and the generator read). */
const SAYS_S10 = (text: string) => /Consumer Protection Act/.test(text) && /\bs\. ?10 ?\(\d\)/.test(text) && /\bestimate/.test(text);

/** A kind's own text saying the Act does not apply to it (read from the verified catalogue, never a list of kinds). */
const ACT_DOES_NOT_APPLY = /does not apply|none of whom is a consumer|exempt from the application/i;

/** Each sentence of a kind's text that names the Act. */
const mentionsOfTheAct = (kind: ClaimType): string[] =>
  [...JSON.stringify(kind).matchAll(/[^."]{0,200}Consumer Protection Act[^."]{0,200}/g)].map((match) => match[0]);

/** Whether a Small Claims kind applies the Act to a consumer agreement, by its own verified text. */
export const kindAppliesTheAct = (kind: ClaimType): boolean => {
  if (kind.courtArea !== "small-claims") return false;
  const mentions = mentionsOfTheAct(kind);
  return mentions.length > 0 && !mentions.some((mention) => ACT_DOES_NOT_APPLY.test(mention));
};

/** Whether a kind already carries an s. 10 item of its own (element, consideration or note). */
export const kindHasOwnEstimatePoint = (kind: ClaimType): boolean =>
  kind.defendantConsiderations.some((item) => SAYS_S10(`${item.name} ${item.plainExplanation}`)) ||
  kind.proceduralNotes.some((note) => SAYS_S10(note.note));

/** The catalogue with the s. 10 point on every kind that applies the Act and lacks one. */
export const withEstimatePoint = (kinds: ClaimType[]): ClaimType[] =>
  kinds.map((kind) => (kindAppliesTheAct(kind) && !kindHasOwnEstimatePoint(kind) ? { ...kind, defendantConsiderations: [...kind.defendantConsiderations, CPA_ESTIMATE_POINT] } : kind));
