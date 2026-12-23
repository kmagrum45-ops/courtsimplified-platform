/**
 * THE CLAIM NUMBER: ONE OWNER (round of 15 Dec 2026, B2; places list docs/status/places/fix-claim-number-one-owner.md).
 *
 * The claim number (court file number) the clerk gave the claim when it was issued. One number for the whole case: the
 * published stage answers quote O. Reg. 258/98, "On receiving the defendant's claim, the clerk shall immediately issue it
 * by dating, signing and sealing it, shall assign it the same court file number as the plaintiff's claim and shall file
 * it in the court file." So every Small Claims form's claim-number box reads this owner, Form 10A's too
 * (forms/mapHelpers.ts claimNumberBox).
 *
 * It comes from one answer: page 1's question, asked once papers exist (factRegistry.ts courtFileNumber), in the person's
 * own side's words (missingFacts.ts FLOW_QUESTIONS): the person served is asked for the number on the claim they were
 * served with (the owner's words, 15 Dec 2026), the person suing for the number on their issued claim.
 *
 * `claimNumberIn` reads a number from a court document's own text, by code, as a suggestion only: page 1 offers it under
 * the question and nothing is saved until the person uses it (CLAUDE.md s. 4). Pure. States no law.
 */
import { isUnsureAnswer } from "./unsureAnswer";
import { sentences } from "../sentences";

/** Page 1's question for the person served with a claim (the owner's words). */
export const CLAIM_NUMBER_QUESTION = "sc-claim-number";
/** Page 1's question for the person suing, once their claim is issued. */
export const CLAIM_NUMBER_ISSUED_QUESTION = "sc-claim-number-issued";
/** Both questions: whichever the person's side was asked holds the answer. */
export const CLAIM_NUMBER_QUESTIONS = [CLAIM_NUMBER_QUESTION, CLAIM_NUMBER_ISSUED_QUESTION] as const;

type NumberFile = { answers?: Readonly<Record<string, string>>; unknownQuestions?: readonly string[] };

/** `question`: the question that holds the answer (each side is asked its own), so a Change opens that one. */
export type ClaimNumberHeld = { held: boolean; notKnown: boolean; words: string; question: string };

/** The claim number the case holds: the person's answer, "not known" for "not sure", nothing when it was not asked. */
export function claimNumberOf(file: NumberFile | null | undefined): ClaimNumberHeld {
  if (!file) return { held: false, notKnown: false, words: "", question: CLAIM_NUMBER_QUESTION };
  const id = CLAIM_NUMBER_QUESTIONS.find((question) => file.answers?.[question] !== undefined || file.unknownQuestions?.includes(question));
  if (!id) return { held: false, notKnown: false, words: "", question: CLAIM_NUMBER_QUESTION };
  const typed = (file.answers?.[id] ?? "").trim();
  if (file.unknownQuestions?.includes(id) || !typed || isUnsureAnswer(typed)) return { held: true, notKnown: true, words: "", question: id };
  return { held: true, notKnown: false, words: typed, question: id };
}

/** The document types that are court papers (case-workspace/documentTypes.ts). */
const COURT_TYPES = new Set(["court-form", "court-notice", "court-order-endorsement", "proof-of-service"]);
/** A document whose own words make it a Small Claims court paper: the court's name, or an official form's number (each
 *  Small Claims form names itself "Form 7A", "Form 9A" ... and "Superior Court of Justice"). No side's word is read here:
 *  the side has its own owner (test:side-one-owner). */
const NAMES_A_COURT_PAPER = /small claims court|superior court of justice|\bform\s+\d{1,2}[A-Z]\b/i;
/** The label a court paper writes before its number, then the number: letters, digits and dashes with a digit in them. */
const NUMBER_AFTER_LABEL = /\b(?:claim\s+(?:no\b\.?|number)|court\s+file\s+(?:no\b\.?|number))\s*[:#.]?\s*([A-Z0-9][A-Z0-9\-/]*\d[A-Z0-9\-/]*)/gi;

/**
 * The claim number the story itself writes, read by code (build spec s. 3, order of reading 1; Appendix A, S3: "On November 2,
 * 2026, I was handed a Plaintiff's Claim, claim number SC-26-00412, from the Small Claims Court in Hamilton." was asked again
 * on page 1). Only from a sentence that names a court paper (NAMES_A_COURT_PAPER), after its label, and only when the story
 * gives one number: two different numbers hold none.
 */
function claimNumberNamedIn(story: string): { value: string; quote: string } | null {
  const found = sentences(story).flatMap((sentence) => (NAMES_A_COURT_PAPER.test(sentence) ? [...sentence.matchAll(NUMBER_AFTER_LABEL)].map((match) => ({ value: match[1].replace(/[-/]+$/, ""), quote: sentence.trim() })) : []));
  return new Set(found.map((item) => item.value.toUpperCase())).size === 1 ? found[0] : null;
}

/** The rules layer's facts with the claim number the story writes added where they hold none (claimNumberNamedIn). Called
 *  only by flow/storyStated.ts storyReadOf, the one place (the reading's claim number wins over it there). */
export function withClaimNumberNamed<T extends Record<string, unknown>>(facts: T, story: string): T & { courtFileNumber?: { value: string; quote: string } } {
  if (facts.courtFileNumber) return facts;
  const number = claimNumberNamedIn(story);
  return number ? { ...facts, courtFileNumber: number } : facts;
}

/** Whether a document is a court paper, by its saved type or its own words. */
export function isCourtPaper(type: string | null | undefined, text: string | null | undefined): boolean {
  return (type ? COURT_TYPES.has(type) : false) || NAMES_A_COURT_PAPER.test(text ?? "");
}

/**
 * The claim numbers a court paper's text gives, each once, with the words it was read from ("Claim No. SC-26-0822").
 * None from a document that is not a court paper: an insurance letter's "claim number" is not the court's.
 */
export function claimNumberIn(text: string | null | undefined, type: string | null = null): { value: string; words: string }[] {
  const body = text ?? "";
  if (!isCourtPaper(type, body)) return [];
  const found = new Map<string, { value: string; words: string }>();
  for (const match of body.matchAll(NUMBER_AFTER_LABEL)) {
    const value = match[1].replace(/[-/]+$/, "");
    if (!found.has(value.toUpperCase())) found.set(value.toUpperCase(), { value, words: match[0].replace(/\s+/g, " ").trim() });
  }
  return [...found.values()];
}
