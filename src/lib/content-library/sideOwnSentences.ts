/**
 * THE OTHER SIDE'S OWN STEP, LEFT OUT FOR THE PERSON WHO STARTED THE CASE (site owner, 30 Nov 2026; acceptance story 6,
 * rule (u)).
 *
 * An either-side step's published answer is written for both sides. On "filed in the wrong place" its "What to do next"
 * opened with "A defendant who disputes the claim must still serve and file a Defence (Form 9A) within 20 days of being
 * served." The person who filed the claim in the wrong place read the defendant's own step as theirs.
 *
 * For the person who started the case, by their own answer (the situation's side, `sideKnown`), a sentence that is the
 * defendant's own step ("A defendant who ...") is left out of an either-side step's answer. Nothing is reworded and
 * nothing is added: every sentence shown is the published one, checked against its rule. The defendant, and anyone whose
 * side is not known, reads the whole answer. A one-side step is never changed.
 *
 * Measured on 30 Nov 2026 over all 126 published answers: the only such sentence on an either-side step is the
 * wrong-place one; the civil either-side sentences naming "the plaintiff" are general rules about each party, kept.
 */
import { findStage } from "../case-system/stage-map/stageMap";
import { sentences } from "../case-system/sentences";
import { feesWithheldFor } from "./nextStepPractical";

/** The defendant's own step, as an either-side answer writes it: "A defendant who ...", and what their defence can raise
 *  ("The defence can raise the place of trial.", story 6, review of 3 Dec 2026: the defendant's procedure on the page of
 *  the person suing). */
const DEFENDANTS_OWN_STEP = /^(?:A defendant who|The defence can)\b/;

/** A sentence quoting one of these dollar amounts. */
const quotesAmount = (sentence: string, amounts: readonly number[]) => amounts.some((amount) => new RegExp(`\\$\\s?${amount}(?![\\d,])`).test(sentence));

/** The text without the defendant's own step sentences, and without a sentence quoting a fee the step keeps for the other
 *  side (feesOnlyFor: owner's key, story 6, "quote no fee for moving it"), paragraph by paragraph. */
function withoutDefendantsStep(text: string, withheld: readonly number[] = []): string {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => sentences(paragraph).filter((sentence) => !DEFENDANTS_OWN_STEP.test(sentence.trim()) && !quotesAmount(sentence, withheld)).map((sentence) => sentence.trim()).join(" "))
    .filter((paragraph) => paragraph.trim())
    .join("\n\n");
}

/** The answer as the person's side reads it (the same shape as marriedOnly.ts withoutMarriedOnlyAnswer). */
export function withoutOtherSidesStep<T extends object>(result: T | null, stageId: string, { responding, sideKnown }: { responding: boolean; sideKnown: boolean }): T | null {
  const answer = result && "answer" in result ? (result as { answer?: { sections?: { heading: string; text: string }[] } | null }).answer : null;
  if (!answer?.sections || responding || !sideKnown || findStage(stageId)?.side !== "both") return result;
  const withheld = feesWithheldFor(stageId, responding, sideKnown);
  return { ...result, answer: { ...answer, sections: answer.sections.map((section) => ({ ...section, text: withoutDefendantsStep(section.text, withheld) })) } } as T;
}
