/**
 * THE READING'S ACKNOWLEDGEMENT, CHECKED (site owner, 9 Dec 2026, "LIST FOR AFTER #715").
 *
 * The one reading of the story (understandCase.ts, the same call: no new one) also writes one or two sentences that
 * acknowledge what the person told us, the way a person would ("I'm sorry this happened. Doing the work and not being paid
 * is stressful, especially after two weeks of waiting. Let's get your claim organized."). It is shown once, at the top of
 * "Here is what we understood" (CaseUnderstandingCard.tsx), and nowhere else.
 *
 * Why it is not the old voice layer (voiceLayer.ts, "SESSION 48"), problem by problem:
 *   1. The old lead-in was one stateless call PER QUESTION, so it repeated itself ("thank you for sharing" three times on
 *      story L1). This is one field of the one reading, shown in one place, once.
 *   2. The old lead-in carried no information by construction and said the person's own uncertainty back to them every turn
 *      ("still figuring out some details", five of eight turns on story L5). This one must name something from the story
 *      (STOCK words do not count), and any sentence about not knowing or not being sure is refused.
 *   3. The old lead-in cost about 29% of a journey's calls. This costs no call: a few more words in a reply already made.
 *
 * What is refused, whole (an acknowledgement is never trimmed into something else; with any fault there is none, and the
 * card shows as it did before): more than 40 words or three sentences; a question; a bracket (a name label the model kept);
 * a name or a number the story does not give; any word of judging or of how it will turn out (the site's two validators,
 * caseStrengthLanguageValidator.ts and voiceLayer.ts, plus OUTCOME below); the person's uncertainty; thanks for sharing.
 * Law is refused by the reading's own law check (understandCase.ts statesLaw), where it is applied.
 *
 * Pure: no AI, no network. States no law.
 */
import { sentences } from "../sentences";
import { allowedWord } from "../privacy/nameFallback";
import { validateCaseStrengthLanguage } from "../intelligence/caseStrengthLanguageValidator";
import { validateVoiceLayerOutput } from "../intake/voiceLayer";

/** The owner's "under about 40 words". */
export const MAX_ACKNOWLEDGEMENT_WORDS = 40;
/** The owner's "one or two sentences"; the owner's own example has three short ones. */
export const MAX_ACKNOWLEDGEMENT_SENTENCES = 3;

/**
 * How it will turn out, or whether the person is right: refused. The two validators catch "strong", "will win", "likely to
 * succeed"; these are the promises and verdicts a kind sentence slips into ("you'll get your money back", "you deserve to be
 * paid", "she owes you", "that's unfair").
 */
const OUTCOME =
  /\b(?:win|wins|won|winning|succeed\w*|success\w*|guarantee\w*|promise\w*|recover\w*|deserve\w*|owes?|owed|owing|unfair\w*|fair(?:ly)?|wrong(?:ed|ly)?|in the right|right to|justice|justified|outcome|result|chance|chances|likely|unlikely|surely|certainly|definitely)\b|\b(?:will|'ll|’ll|going to)\s+(?:get|be paid|be fine|be okay|be ok|work out|sort|fix|resolve|make)\b|\bget (?:you|your|the|this) (?:paid|money|back)\b|\bmoney back\b/i;

/** The person's own uncertainty said back to them (SESSION 48, story L5): refused. */
const UNCERTAINTY = /\b(?:not sure|unsure|don[’']?t know|do not know|didn[’']?t know|uncertain\w*|figuring|unclear|not certain|no idea|still working out)\b/i;

/** The old lead-in's empty opener (SESSION 48, story L1): refused. */
const EMPTY_THANKS = /\bthank(?:s| you)\b[^.!]*\b(?:sharing|telling|writing|reaching)\b/i;

/**
 * Words an acknowledgement says whatever the story: they do not make it about this story. At least one other word of four or
 * more letters must come from the story itself.
 */
const STOCK = new Set([
  "sorry", "happened", "happening", "stressful", "stress", "difficult", "frustrating", "frustration", "upsetting", "upset", "hard",
  "worrying", "worry", "situation", "claim", "case", "matter", "organized", "organised", "organize", "organise", "together", "through",
  "help", "this", "that", "these", "those", "with", "your", "yours", "you're", "have", "been", "being", "what", "when", "after", "about",
  "it's", "let's", "lets", "them", "they", "there", "their", "from", "very", "really", "especially", "much", "things", "thing",
  "sounds", "sound", "must", "feel", "feels", "feeling", "know", "start", "started", "next", "step", "steps",
  "take", "taking", "look", "looking", "get", "going", "some", "time",
]);

/** A capitalised word at the start of a sentence that is not a name: "Doing the work…", "Waiting two weeks…". */
const STARTS_ING = /^\p{Lu}\p{Ll}+ing$/u;

const words = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]+(?:[’'][\p{L}]+)*/gu) ?? []);
const storyWords = (story: string) => new Set(words(story).flatMap((word) => [word, word.replace(/[’']s$/, "")]));

/** Every capitalised word of the text, and whether it starts its sentence. */
function capitalised(text: string): { word: string; starts: boolean }[] {
  return sentences(text).flatMap((sentence) =>
    [...sentence.matchAll(/\p{Lu}[\p{L}]*(?:[’'][\p{L}]+)*/gu)].map((match) => ({
      // "I'm" is "I", "Let's" is "Let": the part before the apostrophe is the word.
      word: match[0].split(/[’']/)[0],
      starts: sentence.slice(0, match.index).trim() === "" || /^[“"(]+$/.test(sentence.slice(0, match.index).trim()),
    })),
  );
}

export type AcknowledgementRefusal =
  | "empty" | "too-long" | "too-many-sentences" | "question" | "bracket" | "judging" | "outcome" | "uncertainty" | "empty-thanks"
  | "name-not-in-story" | "number-not-in-story" | "not-about-the-story";

/** Why the text may not be shown, or null when it may. Pure. Law is checked by the caller (understandCase.ts). */
export function acknowledgementRefusal(text: string, story: string): AcknowledgementRefusal | null {
  const said = text.replace(/\s+/g, " ").trim();
  if (!said) return "empty";
  if (said.split(" ").length > MAX_ACKNOWLEDGEMENT_WORDS) return "too-long";
  if (sentences(said).length > MAX_ACKNOWLEDGEMENT_SENTENCES) return "too-many-sentences";
  if (said.includes("?")) return "question";
  if (/[[\]{}<>]/.test(said)) return "bracket";
  if (!validateCaseStrengthLanguage(said).valid || !validateVoiceLayerOutput(said).valid) return "judging";
  if (OUTCOME.test(said)) return "outcome";
  if (UNCERTAINTY.test(said)) return "uncertainty";
  if (EMPTY_THANKS.test(said)) return "empty-thanks";
  const told = storyWords(story);
  for (const { word, starts } of capitalised(said)) {
    const lower = word.toLowerCase();
    if (told.has(lower) || allowedWord(word)) continue;
    if (starts && (STARTS_ING.test(word) || STOCK.has(lower))) continue;
    return "name-not-in-story";
  }
  for (const number of said.match(/\d[\d,.]*\d|\d/g) ?? []) {
    if (!story.replace(/,/g, "").includes(number.replace(/,/g, "").replace(/\.$/, ""))) return "number-not-in-story";
  }
  if (!words(said).some((word) => word.length >= 4 && !STOCK.has(word) && told.has(word))) return "not-about-the-story";
  return null;
}

/** The acknowledgement as it may be shown, or null. Pure. Law is checked by the caller. */
export function checkedAcknowledgement(text: string, story: string): string | null {
  const said = text.replace(/\s+/g, " ").trim();
  return acknowledgementRefusal(said, story) === null ? said : null;
}
