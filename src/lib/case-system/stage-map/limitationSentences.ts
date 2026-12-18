/**
 * THE LIMITATION TEXT'S SENTENCES THAT DEPEND ON THE PERSON'S CASE, AND THE ONE CHOICE OF THEM (site owner, 17 Dec 2026,
 * F4, approved against the whole of Limitations Act, 2002, s. 13).
 *
 *   example      "For example, a claim based on a sexual assault has no limitation period." (s. 16 (1) (h)) shows only for
 *                the kinds a sexual-assault claim is sorted into (the two assault kinds: no kind is for sexual assault
 *                alone). "This applies unless the Limitations Act, 2002 provides otherwise." (s. 4) stays for every kind.
 *   made to whom "It must be made to you or your agent." (s. 13 (9)); the full sentence naming an official receiver or a
 *                trustee under the Bankruptcy and Insolvency Act (Canada) shows when the story mentions a bankruptcy (the
 *                checked AI reading: caseFile/limitationReader.ts).
 *   s. 13 (8)    "An admission of a fixed sum counts even if they refuse, or do not promise, to pay." (owner's words of 17 Dec
 *                2026, standing on its own), after the fixed-sum part-payment sentence, in every copy of the admission text
 *                (not s. 13 (2): owner).
 *   no time limit The published answers' other sexual-assault sentences ("For example, there is no time limit for a claim
 *                based on a sexual assault." and three more): for a kind other than the two assault kinds, "Some claims have
 *                no time limit at all (Limitations Act, 2002, s. 16)." (owner, 17 Dec 2026: same rule, same owner).
 *   (h.1), (h.2) "There is also none for other sexual misconduct ..." and the four sentences after it: shown only for the two
 *                assault kinds, left out for every other kind (owner, 18 Dec 2026: same rule as the example, same owner).
 *
 * The step map and the published answers hold the full text once (these constants); limitationSentencesFor takes out what
 * does not apply to this person, and the stage-answer route is the one place it is applied (test:limitation-sentences).
 * Pure. No AI.
 */

/** s. 13 (8): an acknowledgment of a liquidated sum counts even though the person refuses or does not promise to pay. */
export const ACK_EVEN_IF_REFUSED = "An admission of a fixed sum counts even if they refuse, or do not promise, to pay.";

/** The example sentences, as each court's text words them (Small Claims; Civil). */
export const SEXUAL_ASSAULT_EXAMPLES = [
  "For example, a claim based on a sexual assault has no limitation period.",
  "For example, a claim based on a sexual assault has no time limit.",
] as const;

/** The sentence shown, for a kind other than the assault kinds, in place of each other sexual-assault sentence (s. 16). */
export const SOME_CLAIMS_NO_TIME_LIMIT = "Some claims have no time limit at all (Limitations Act, 2002, s. 16).";

/** The published answers' other sentences naming a sexual assault (s. 16 (1) (h)), each replaced by SOME_CLAIMS_NO_TIME_LIMIT. */
export const SEXUAL_ASSAULT_OTHER_SENTENCES = [
  "For example, there is no time limit for a claim based on a sexual assault.",
  "Some claims have no time limit at all, such as a claim based on a sexual assault.",
  "This limit does not cover claims with no limitation period, such as a case to enforce a court order or one based on a sexual assault.",
] as const;

/**
 * The published answers' s. 16 (1) (h.1) and (h.2) sentences (other sexual misconduct; assault), shown only for the two
 * assault kinds and left out for every other kind (owner, 18 Dec 2026: "same rule as the example ... Same owner"). Each of
 * the six published copies holds all five, in this order, straight after the sexual-assault sentence.
 */
export const SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES = [
  "There is also none for other sexual misconduct if, at the time, the person was a minor.",
  "The same applies if the other person had charge of them or was in a position of trust or authority over them.",
  "It also applies if the person depended on the other person in some way.",
  "There is no time limit for a claim based on an assault if, at the time, the person was a minor.",
  "The same applies if the two had an intimate relationship, or the person depended on the other person in some way.",
] as const;

/** Each "made to whom" sentence in full (s. 13 (9)), with the sentence shown when the story mentions no bankruptcy. */
export const ACK_MADE_TO = [
  {
    full: "It must be made to you, your agent, or an official receiver or trustee under the Bankruptcy and Insolvency Act (Canada).",
    short: "It must be made to you or your agent.",
  },
  {
    full: "It must also have been made to you, your agent, or an official receiver or trustee under the Bankruptcy and Insolvency Act (Canada).",
    short: "It must also have been made to you or your agent.",
  },
  {
    full: "It must happen before time runs out, and an admission must go to you, your agent or a bankruptcy trustee.",
    short: "It must happen before time runs out, and an admission must go to you or your agent.",
  },
] as const;

/** The kinds a sexual-assault claim is sorted into (intake/moreClaimTypes gaps-3.ts, gaps-4.ts). */
export const SEXUAL_ASSAULT_KINDS: ReadonlySet<string> = new Set(["sc-claim-minor-assault-or-battery", "civil-claim-assault-and-battery"]);

/** What the choice reads about the person: the kind they hold, and whether the checked reading found a bankruptcy. */
export type LimitationReader = { kindId: string | null; bankruptcy: boolean };

/** Nothing known: no kind, no bankruptcy (the example is left out and the short sentence shown). */
export const NO_READER: LimitationReader = { kindId: null, bankruptcy: false };

/** The text as this person reads it: the example only for an assault kind, the full "made to whom" only with a bankruptcy. */
export function limitationSentencesFor(text: string, reader: LimitationReader): string {
  let out = text;
  if (!SEXUAL_ASSAULT_KINDS.has(reader.kindId ?? "")) {
    for (const example of [...SEXUAL_ASSAULT_EXAMPLES, ...SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES]) out = out.split(` ${example}`).join("").split(`${example} `).join("").split(example).join("");
    for (const sentence of SEXUAL_ASSAULT_OTHER_SENTENCES) out = out.split(sentence).join(SOME_CLAIMS_NO_TIME_LIMIT);
  }
  if (!reader.bankruptcy) {
    for (const { full, short } of ACK_MADE_TO) out = out.split(full).join(short);
  }
  return out;
}

/** The reader as the stage-answer route receives it: anything else is "nothing known". */
export function limitationReaderFrom(value: unknown): LimitationReader {
  if (!value || typeof value !== "object") return NO_READER;
  const { kindId, bankruptcy } = value as { kindId?: unknown; bankruptcy?: unknown };
  return { kindId: typeof kindId === "string" && kindId.length <= 120 ? kindId : null, bankruptcy: bankruptcy === true };
}
