/**
 * THE ONE OWNER OF WHICH SIDE THE PERSON IS ON (site owner, 5 Dec 2026; places list docs/status/places/fix-side-one-owner.md).
 *
 * The answer is only ever "bringing" (the plaintiff, the applicant: the one who starts the case) or "responding" (the
 * defendant, the respondent: the one answering it). Nothing else is kept, and nothing else is read: the case file's side
 * slot holds one of the two (caseFile.ts `give` normalises every word through `sideWordOf`), and every page reads it
 * through `bringsTheCase` / `respondsToTheCase` (caseFile.ts). There is no other reader of the person's side.
 *
 * Why it exists: the site worked side out again in five other ways and stored four more copies (the 4 Dec places list).
 * The case file's slot kept a form's own word ("plaintiff", "applicant"), which `respondsToTheCase` did not recognise, so the
 * Parties step, the drafts and the filled forms put the person's name in the other side's box. On staging, 4 of 282 saved
 * cases held such a word. `sideFromParts` (caseRecord.ts) and the builder's `userIsResponding` each read a different set
 * of copies in a different order, so one page could show the opposite side to another.
 *
 * The ORDER (kept from sideFromParts, which this replaces):
 *   1. the person's own start answer (situation.ts `sideOf`);
 *   2. a confirmed stage of "responding";
 *   3. the Small Claims chat's role;
 *   4. the words of a form's side box;
 *   5. a confirmed stage of "starting-case".
 * A confirmed "responding" beats the form's box because the Civil box starts with a default the person may never have
 * touched (CivilIntake.tsx), which would otherwise turn a person who confirmed "I was served" into a plaintiff.
 *
 * Words for each side ("Plaintiff", "Applicant", ...) come only from parties.ts `sideWordsOf`.
 *
 * Pure.
 */
import { sideOf as sideOfStartAnswer, type Situation } from "../situation/situation";

// The side in words on every page, and a step id's own side: one function each, owned here (sideWords.ts, sideOfStep.ts).
export { sideLabelOf, sideWordsOf } from "./sideWords";
export { stepIdAnswersPapers, stepIsAnsweringPapers, stepIsRespondingStep } from "./sideOfStep";

export type Side = "bringing" | "responding";

/** Words that say the person starts the case: the plaintiff, the applicant, the moving party, "I'm starting it". */
const BRINGING_WORDS = /\b(?:bring(?:ing)?|plaintiff|applicant|claimant|moving|starting|suing(?! me))\b/i;
/** Words that say the person answers a case: the defendant, the respondent, "responding", "being sued". */
const RESPONDING_WORDS = /\b(?:respond(?:ing|ent)?|defend(?:ant|ing)?|being sued|(?:sued|suing) me)\b/i;

/**
 * One side from any word a form, the chat or the AI uses for it ("plaintiff", "Responding to a claim (defendant)",
 * "moving-party", "starting"). Null when the words name neither side, or both ("not sure" included).
 */
export function sideWordOf(word: unknown): Side | null {
  if (typeof word !== "string") return null;
  const bringing = BRINGING_WORDS.test(word);
  const responding = RESPONDING_WORDS.test(word);
  if (bringing === responding) return null;
  return bringing ? "bringing" : "responding";
}

/** Where a side answer came from, in the order it was read. */
export type SideSource = "situation" | "confirmed" | "guided" | "intake";
export type SideAnswer = { value: Side; source: SideSource };

export type SideParts = {
  /** The person's own start answers (situation.ts): read first. */
  situation: Situation | null;
  /** The broad stage the person confirmed ("responding" or "starting-case"). */
  confirmedStage?: string | null;
  /** The Small Claims chat's role (guided facts.role). */
  chatRole?: unknown;
  /** The words of a form's side box, in the order they should be read (Civil, Family, the analysis copy). */
  formWords?: readonly unknown[];
};

/** The side the person's answers give, in the order above, or null when nothing says. */
export function sideOfParts(parts: SideParts): SideAnswer | null {
  const answered = parts.situation ? sideOfStartAnswer(parts.situation) : null;
  if (answered) return { value: answered, source: "situation" };
  if (parts.confirmedStage === "responding") return { value: "responding", source: "confirmed" };
  const chat = sideWordOf(parts.chatRole);
  if (chat) return { value: chat, source: "guided" };
  for (const word of parts.formWords ?? []) {
    const form = sideWordOf(word);
    if (form) return { value: form, source: "intake" };
  }
  if (parts.confirmedStage === "starting-case") return { value: "bringing", source: "confirmed" };
  return null;
}

/**
 * The two words the AI retrieval layer takes for a side ("THEY ARE: the person bringing the case"): its own tokens, from
 * the one owner. A route reading a client's side word, or a saved case's side, goes through here; none keeps its own map
 * (the law chat, the strategy step and the sourced questions each had one, with different words).
 */
export type RetrievalSide = "plaintiff" | "defendant";
export function retrievalSideOf(side: Side | null | undefined): RetrievalSide | null {
  return side === "bringing" ? "plaintiff" : side === "responding" ? "defendant" : null;
}

/**
 * The broad stage a side gives ("starting-case" for the one bringing the case, "responding" for the one answering it), or
 * null when the side is not known. The forms page reads the stage through here, after the side the owner's order gives, and
 * never from a stage of its own read first (6 Dec 2026, places list fix-side-forms.md, row 69).
 */
export function stageOfSide(side: Side | null | undefined): "starting-case" | "responding" | null {
  return side === "bringing" ? "starting-case" : side === "responding" ? "responding" : null;
}

/**
 * THE ONE ENTRY FOR WHAT A MODEL SAYS ABOUT THE PERSON'S SIDE (site owner, round 11 (g), 6 Dec 2026; places list
 * docs/status/places/fix-side-ai.md).
 *
 * The AI reads a story and answers with a word of its own: "starting" / "responding" / "unclear" (the home reading), "plaintiff"
 * / "defendant" (the chat's fact reading), "bringing" / "responding" (the case reader). Every place that parses a model's output
 * maps that word here, once, to "bringing", "responding" or null, and keeps the result; no other file keeps or compares the
 * model's own word. An unclear or unknown word is null: the side stays unknown, never "plaintiff".
 *
 * What comes out is only ever a SUGGESTION (CLAUDE.md s. 4): `SideSuggestion` carries its source, the case file keeps it beside
 * the side slot and never in it (caseFile.ts `suggestedSideOf`), and `bringsTheCase` / `respondsToTheCase` / `knownSideOf` do not
 * read it. The person's answer (the start question, or a confirmation) is what a form, a step, a deadline or a party label follows.
 */
export function aiSideOf(word: unknown): Side | null {
  return sideWordOf(word);
}

/** Where a suggested side came from: the home page's reading of the story, or the case reader's picture (with the person's own words it quoted). */
export type SideSuggestionSource = "story-reading" | "case-reader";
export type SideSuggestion = { value: Side; source: SideSuggestionSource; quote?: string };

/** A suggestion from a model's word and its source, or null when the word names neither side. */
export function suggestionFromAi(word: unknown, source: SideSuggestionSource, quote?: unknown): SideSuggestion | null {
  const value = aiSideOf(word);
  if (!value) return null;
  return { value, source, ...(typeof quote === "string" && quote.trim() ? { quote: quote.trim() } : {}) };
}

/** "we read your story as ..." (the words a page uses to show a suggestion; never the person's own answer). */
export function suggestionWords(suggestion: SideSuggestion): string {
  return suggestion.value === "bringing" ? "you are the one bringing the case" : "you are responding to a case someone else started";
}

/**
 * The side an AI is TOLD ("User role: plaintiff" in an analysis's account of the case), from the person's own side box or answer
 * through this owner, in the retrieval layer's two words, or null when no side is known (the line says nothing, or "not entered").
 * A form's free word ("Responding to a claim (defendant)") is never passed on as it was typed, and a model's own suggestion
 * (SideSuggestion) is never given back to a model as the person's fact.
 */
export function sideToldToAi(role: unknown): RetrievalSide | null {
  return retrievalSideOf(sideWordOf(role));
}

/**
 * The side from a confirmed stage and a role word (an analysis's account of the case: its stage, and its "User role:" line), in the
 * owner's order (sideOfParts), or null when neither says. For a reader that holds only those two (the brain's research input).
 */
export function sideOfStageAndRole(stage: unknown, role: unknown): Side | null {
  return sideOfParts({ situation: null, confirmedStage: typeof stage === "string" ? stage : null, chatRole: role })?.value ?? null;
}
