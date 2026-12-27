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

/**
 * THE ONE DAMAGES TEXT: the part "The amount claimed and how it is shown", for kinds whose amount is damages rather than a
 * debt that "remains unpaid" (owner, 26 Dec 2026: approved as drafted, with its name; batches applied in tens; batch 7, the
 * first, approved 27 Dec 2026). Quotes Ontario's Small Claims Court guide: "Getting ready for court"
 * (docs/sources/corpus/guide-getting-ready-for-court.txt, lines 300, 66, 226 and 227) and "Making a claim"
 * (guide-making-a-claim.txt, line 60). Our own words are only the name, the joining words ("Ontario's Small Claims Court
 * guide says:", "It says to", "It also says:", "It says that", "and gives") and the last sentence; none states law.
 */
export const DAMAGES_PART_NAME = "The amount claimed and how it is shown";

export const DAMAGES_PART_SOURCE = "https://www.ontario.ca/document/guide-procedures-small-claims-court/getting-ready-court";

/** The second page the text quotes (line 60, "[c]alculate and explain ..."): every part using the text cites it in alsoCites. */
export const DAMAGES_PART_ALSO_CITES = [{ sourceUrl: AMOUNT_PART_SOURCE, pinpoint: "Making a claim -- How to fill out the claim form (\"Calculate and explain the amount of money and any interest you are claiming.\")" }];

export const DAMAGES_PART_EXPLANATION =
  "Ontario's Small Claims Court guide says: \"A non-liquidated claim is a claim where the amount in dispute is not " +
  "fixed under a clear and distinctly stated agreement (for example, damage to property or a personal injury).\" " +
  "It says to \"[c]alculate and explain the amount of money and any interest you are claiming.\" It also says: \"You " +
  "have to prove the amount owing. For example, it is not enough to prove that the dry cleaner ruined your suit. " +
  "You have to prove what the suit was worth, or what it cost to repair the damage.\" It says that \"[e]vidence " +
  "that may help prove your case at trial might include: documents, records (including audio or visual records), " +
  "or written statements,\" and gives \"[e]xamples of documents which might be used as evidence\": \"hospital " +
  "records, medical reports, financial records, receipts, bills, estimates, photographs identified by the person " +
  "who took them, and other documents that show the party’s loss or property damage.\" This part of the checklist " +
  "is about the amount claimed and how it is shown.";

/**
 * Guide line 66, with its joining words. Left out on the two defamation kinds, harassment and privacy (owner, 27 Dec 2026: "use
 * the approved shared damages text WITHOUT guide line 66 ... because those kinds' own parts say damage is presumed and a
 * reader would see a contradiction. No new words: the sentence is only left out for those four kinds").
 */
const GUIDE_LINE_66 =
  " It also says: \"You have to prove the amount owing. For example, it is not enough to prove that the dry cleaner ruined your suit. You have to prove what the suit was worth, or what it cost to repair the damage.\"";

/** The same text without guide line 66: made from the one text by leaving out that one sentence, so the two cannot drift. */
export const DAMAGES_PART_EXPLANATION_WITHOUT_LINE_66 = DAMAGES_PART_EXPLANATION.replace(GUIDE_LINE_66, "");
