/**
 * THE ONE FACT THE CONSUMER PROTECTION ACT s. 10 POINT WAITS FOR (round "BIG TEST 1" of 19 Dec 2026, item 7; site owner,
 * 20 Dec 2026): "Hide the point everywhere until the case holds a confirmed fact "the price the person being sued gave was
 * an estimate, and they charged more than it"." Asked once, on page 1, with the owner's approved words, "only for consumer
 * goods and services kinds where the story or a document mentions an estimate or quote from the person being sued, or a
 * final bill higher than what was quoted. Never ask it when the price was a fixed contract price, and never because of
 * another business's estimate (T3: Ridgeback)."
 *
 * How the pieces fit, each in its own one place:
 *   - whether the point shows: the catalogue's showing conditions (applicability/catalogueConditions.ts, fact
 *     "estimateExceeded", given to each s. 10 item by scripts/content/generateCatalogueConditions.ts), met only by the
 *     person's own answer (readingStated.ts readingAnswersOf);
 *   - whom it is asked of: the fact registry (factRegistry.ts estimateExceeded: the consumer's side in the kind, below);
 *   - when the story gives cause: the checked AI reading (readingStated.ts READ_FACTS.estimateFromOtherSide, kept only
 *     when its quote shows it), read by page 1's asker (missingFacts.ts); never a story pattern (site owner, 10 Dec 2026).
 *
 * Not covered yet: a document that mentions the estimate (the documents' text is not in the case file).
 */
import { isDefendantSideKind } from "../intake/roleView";
import { GENERATED_CONDITIONS } from "../applicability/catalogueConditions.generated";
import { itemKey, type ItemCondition } from "../applicability/catalogueConditions";

/** The question that records the fact (page 1). Its answer is the person's own ("Yes" / "No"), kept in the case's answers. */
export const ESTIMATE_QUESTION = "sc-estimate-exceeded";

/**
 * The kinds the supplier brings, so the consumer is the person sued: the homeowner who won't pay the contractor, and (since
 * every kind that applies the Act carries the point: intake/cpaEstimatePoint.ts, 28 Dec 2026) the family that owes lesson
 * or child-care fees and the member who owes club or association dues.
 */
const CONSUMER_IS_SUED: ReadonlySet<string> = new Set(["sc-claim-homeowner-wont-pay-contractor", "sc-claim-unpaid-lesson-or-childcare-fees", "sc-claim-club-or-association-dues"]);

/**
 * The side the consumer is on in a kind: the person sued in a defence kind or in the contractor's own claim for the bill;
 * otherwise the person bringing it. Which kinds carry the s. 10 point at all is the catalogue's (the registry reads the
 * kind's items through kindCarriesEstimatePoint).
 */
export const consumerSideOf = (kind: string): "bringing" | "responding" => (isDefendantSideKind(kind) || CONSUMER_IS_SUED.has(kind) ? "responding" : "bringing");

/** Whether a showing condition waits on the fact (anywhere inside it). */
export const waitsOnEstimate = (condition: ItemCondition | undefined): boolean => {
  if (!condition) return false;
  if ("all" in condition) return condition.all.some(waitsOnEstimate);
  if ("any" in condition) return condition.any.some(waitsOnEstimate);
  return condition.kind === "fact" && condition.fact === "estimateExceeded";
};

/**
 * Whether a kind's point is the consumer's own s. 10 point and the consumer is the one bringing the kind (site owner, 29 Dec
 * 2026, decision 4): then it is shown under "What you will need to show", never under "What the other side may raise". When
 * the consumer is the one sued it stays the consumer's point to raise (or, for the supplier suing, the other side's).
 */
export const consumerOwnsPointAsPersonSuing = (kind: string, condition: ItemCondition | undefined): boolean => waitsOnEstimate(condition) && consumerSideOf(kind) === "bringing";

/**
 * The same, for one of a kind's considerations by its id: the one test every place uses (the Overview and the Documents page,
 * scResults.ts; the public library page, app/claims/[id]/page.tsx; site owner, 1 Jan 2027, item B7: her own point everywhere).
 */
export const isConsumersOwnPoint = (kind: string, considerationId: string): boolean => consumerOwnsPointAsPersonSuing(kind, GENERATED_CONDITIONS[itemKey(kind, "consideration", considerationId)]);

/** The kinds with an item that waits on the fact, read from the catalogue's own conditions (never a second list). */
const KINDS_WITH_THE_POINT: ReadonlySet<string> = new Set(Object.entries(GENERATED_CONDITIONS).filter(([, condition]) => waitsOnEstimate(condition)).map(([key]) => key.split("|")[0]));

/** Whether the kind carries the s. 10 point (an item waiting on the fact). */
export const kindCarriesEstimatePoint = (kind: string | null | undefined): boolean => typeof kind === "string" && KINDS_WITH_THE_POINT.has(kind);
