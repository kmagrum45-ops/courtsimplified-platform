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
export type Response = { said: "none" } | { said: "words"; words: string } | { said: "unsure" } | { said: "nothing" };
export function responseOf(ctx: FormContext): Response {
  const words = (ctx.file.answers?.[ADMISSION_QUESTION] ?? "").trim();
  if (ctx.file.unknownQuestions?.includes(ADMISSION_QUESTION) || (words && isUnsureAnswer(words))) return { said: "unsure" };
  if (!words) return { said: "nothing" };
  // An amount anywhere in the answer ("no, but I owe $500") is not a plain "no" (the one figure reader, dollarFigures.ts).
  return NONE_ACCEPTED.test(words) && !dollarFiguresIn(words).length ? { said: "none" } : { said: "words", words };
}
