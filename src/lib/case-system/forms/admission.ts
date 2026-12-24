/**
 * WHAT THE PERSON BEING SUED SAYS TO THE CLAIM: the one reader of their answer to "Is there any part of this claim you
 * accept you owe?" (moved here from maps/form9A.ts on 23 Dec 2026, so Form 9A's boxes and its drafted reasons, A1b,
 * forms/claimReasons.ts, read the same answer the same way).
 *
 * Pure. States no law.
 */
import { isUnsureAnswer } from "../caseFile/unsureAnswer";
import { dollarFiguresIn } from "../format/dollarFigures";
import type { FormContext } from "./formMap";
import type { CaseFile } from "../caseFile/caseFile";
import { sentences } from "../sentences";

/**
 * WHAT THE PERSON SAYS TO THE CLAIM (site owner, 1 Dec 2026, finding 6: they said they dispute it, and the form printed
 * "Left blank: The site does not ask yet..."). Read from their own answer to "Is there any part of this claim you accept
 * you owe?" (questionBank.ts sc-defendant-admission-payment, fact "admission"). Only a plain "no" ticks a box: accepting
 * none of the claim is disputing all of it. Any other words tick nothing and are quoted back, with the box to tick by hand,
 * because which box they mean (admit all, admit part) is the person's choice to make on the form. "I'm not sure" ticks
 * nothing and is never asked again; not answered, the dispute box is missing and its Add link goes to that question.
 */
export const ADMISSION_QUESTION = "sc-defendant-admission-payment";
/** "No", "none", "nothing", "no part of it", "I don't owe any of it", "I owe nothing": and no "but", "except" or amount after. */
const NONE_ACCEPTED = /^\s*(?:no|nope|none|nothing|no part|not any|zero|i (?:do not|don't|dont) (?:accept|owe)|i owe (?:\w+ )?nothing|i dispute (?:it|all|the whole|the claim))\b(?![\s\S]*(?:\bbut\b|\bexcept\b|\bapart from\b|\bother than\b|\bonly\b))/i;
/**
 * The person being sued says they owe none of it (site owner, 24 Dec 2026, T2: "What you accept you owe" = "Nothing" when
 * the person denies owing): "I don't owe her anything", "I owe nothing", "if anyone owes her it's Stoneline, not me". Read
 * only with no figure in the sentence ("I don't owe the full $12,000, only $2,000" accepts part). Paid run 51633902872, T2:
 * the reading kept "I think if anyone owes her it's Stoneline, not me" as what they accept they owe.
 */
const DENIES_OWING = /\b(?:i|we)\s+(?:do not|don['’]?t|dont|did not|didn['’]?t|didnt|never)\s+owe\b|\b(?:i|we)\s+owe\s+(?:\w+\s+)?(?:nothing|no money|none of it)\b|\bowe[sd]?\b[^.;]{0,60}\bnot\s+(?:me|us)\b/i;

/** A sentence in which the person being sued says they owe none of it (DENIES_OWING), with no figure in it. */
export function deniesOwing(quote: string): boolean {
  return DENIES_OWING.test(quote) && !dollarFiguresIn(quote).length;
}

/** What the reading holds when a sentence of the story denies owing any of it (deniesOwing; readingStated.ts checkedStated; site owner, 24 Dec 2026). */
export const ADMISSION_NONE = "Nothing";
/** Whether the person's answer accepts none of the claim (a plain "no", with no amount in it). */
const acceptsNone = (words: string): boolean => NONE_ACCEPTED.test(words) && !dollarFiguresIn(words).length;
export type Response = { said: "none" } | { said: "words"; words: string } | { said: "unsure" } | { said: "nothing" };
export function responseOf(ctx: FormContext): Response {
  const words = (ctx.file.answers?.[ADMISSION_QUESTION] ?? "").trim();
  if (ctx.file.unknownQuestions?.includes(ADMISSION_QUESTION) || (words && isUnsureAnswer(words))) return { said: "unsure" };
  if (!words) return { said: "nothing" };
  // An amount anywhere in the answer ("no, but I owe $500") is not a plain "no" (the one figure reader, dollarFigures.ts).
  return acceptsNone(words) ? { said: "none" } : { said: "words", words };
}

/**
 * THE PERSON'S OWN WORDS DENYING IT (site owner, 24 Dec 2026, T2): when the story's sentence denies owing any of it, "What
 * you accept you owe" is "Nothing" (readingStated.ts checkedStated) and that sentence ("I think if anyone owes her it's
 * Stoneline, not me") goes, in their own words, under the points they may raise (page 2, results/scResults.ts
 * raisedInOwnWords) and on Form 9A after what happened (change g, forms/claimReasons.ts). The one reader of it: the answer
 * held is "Nothing", and the sentence is the one its quote holds while it waits on page 2, then the story's sentence the same
 * test (deniesOwing) reads, word for word. Null when the answer now accepts some of it, or no sentence of theirs denies it.
 * `confirmed`: the person confirmed the answer on page 2 (no longer the story's pending one).
 */
export function denialInOwnWords(file: CaseFile | null | undefined): { words: string; confirmed: boolean } | null {
  const answer = (file?.answers?.[ADMISSION_QUESTION] ?? "").trim();
  if (!file || answer !== ADMISSION_NONE) return null;
  const pending = file.storyPendingAnswers?.[ADMISSION_QUESTION]?.quote?.trim();
  const words = pending && deniesOwing(pending) ? pending : sentences(file.storyText || file.savedStory || "").map((each) => each.trim()).find(deniesOwing);
  return words ? { words, confirmed: !pending } : null;
}
