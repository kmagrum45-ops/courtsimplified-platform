/**
 * THE ONE TEXT OF THE PART "The amount claimed is accurate and remains unpaid", shared by every kind that carries it: the
 * original part on sc-claim-unpaid-debt-services (verified 2026-09-30) and the parts added from it in batch 1 of the amount
 * parts (the owner's decision 4 on #946; batch approved 26 Dec 2026). One copy, so it cannot drift between kinds.
 *
 * Quotes Ontario's Small Claims Court guide, "Making a claim" (docs/sources/corpus/guide-making-a-claim.txt, lines 33, 57, 58
 * and 60). A quote that starts mid-sentence shows its changed first letter in square brackets ("[f]ill", "[c]alculate"; owner,
 * 26 Dec 2026), so the quoted words stay the guide's. Each kind's part has its own verification record
 * (docs/sources/catalogue-verification.json), checked by test:catalogue-verified. No imports: claimTypes.ts and the
 * moreClaimTypes files both read it without an import cycle.
 */
export const AMOUNT_PART_NAME = "The amount claimed is accurate and remains unpaid";

export const AMOUNT_PART_SOURCE = "https://www.ontario.ca/document/guide-procedures-small-claims-court/making-claim";

export const AMOUNT_PART_EXPLANATION =
  "Ontario's Small Claims Court guide says to \"[f]ill in the amount that you are claiming\" and, " +
  "in the reasons, to \"[c]alculate and explain the amount of money and any interest you are " +
  "claiming.\" Interest is asked for in the claim itself: the claim form has a place for the " +
  "pre-judgment interest rate claimed and the amount due up to the date the claim is filed. The " +
  "$50,000 limit does not count interest and costs such as court fees. This part of the " +
  "checklist is about the amount owed, how it is calculated, and what has not been paid.";
