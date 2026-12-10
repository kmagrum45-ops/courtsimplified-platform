/**
 * THE READING'S ACKNOWLEDGEMENT (site owner, 9 Dec 2026, "LIST FOR AFTER #715"; design chosen 10 Dec 2026).
 *
 * The person is acknowledged once, at the top of the reading: "I’m sorry you’re dealing with your kitchen renovation. We’ll
 * go through it together, one step at a time." The sentence is the site's own (copy/acknowledgementCopy.ts). The one reading
 * of the story (understandCase.ts, the same call: no new one) adds at most a short phrase copied word for word from the
 * story ("my kitchen renovation"), checked here. With no phrase that passes, the sentence reads "this".
 *
 * Why the AI no longer writes the sentence (the review of #722, 10 Dec 2026): a free sentence checked word by word, even
 * one made only of the person's own words and a few plain ones, still said "You have two years from the accident", "Let's
 * take him to Small Claims together", "Let's get your deposit returned" and "The crash was not your fault". A phrase that
 * fills one gap in a fixed sentence cannot state law, a deadline, a court, a promise or a verdict.
 *
 * Why it is not the old voice layer (voiceLayer.ts, "SESSION 48"), problem by problem:
 *   1. The old lead-in was one stateless call PER QUESTION, so it repeated itself ("thank you for sharing" three times on
 *      story L1). This is one field of the one reading, shown in one place per court, kept once per story
 *      (keptAcknowledgement), and dropped when the reading is carried to a new case after the card showed it.
 *   2. The old lead-in carried no information and said the person's own uncertainty back to them ("still figuring out some
 *      details", five of eight turns on story L5). The phrase is words of the story itself, and words of not knowing are
 *      refused.
 *   3. The old lead-in cost about 29% of a journey's calls. This costs no call: a few more words in a reply already made.
 *
 * Pure: no AI, no network. States no law.
 */
import { ACKNOWLEDGEMENT_PLAIN, ACKNOWLEDGEMENT_WITH_PHRASE } from "../copy/acknowledgementCopy";

/** What the reading keeps: the phrase as the model copied it from the story, or null for "this". */
export type StoryAcknowledgement = { phrase: string | null };

export const MIN_PHRASE_WORDS = 2;
export const MAX_PHRASE_WORDS = 6;

/** A phrase starts as a person names a thing of theirs or a thing that happened: "my …", "the …", "a …". */
const OPENERS = new Set(["my", "our", "the", "a", "an", "his", "her", "their"]);

/** "my" and "our" are said back as "your". Any other word of the person about themselves is refused (no verb to agree). */
const SAID_AS_YOUR = new Set(["my", "our"]);
const FIRST_PERSON = new Set(["i", "i'm", "i've", "i'd", "i'll", "me", "mine", "myself", "we", "we're", "we've", "we'd", "we'll", "us", "ours", "ourselves"]);

/**
 * Never in the phrase, even when the story says it: words of law and courts and their steps (the map decides procedure,
 * CLAUDE.md s. 2a), of fault and what is owed (s. 3), of money, and of not knowing (SESSION 48, story L5). A word that
 * starts with "law" or holds "legal" is refused too (lawyer, paralegal).
 */
const NEVER = new Set(`
court courts tribunal board judge judges justice sue sued suing claim claims case cases action actions application motion
defence defense hearing trial settlement judgment judgement order orders deadline deadlines limit limits limitation form
forms fee fees file filed filing served serve service summons
fault liable liability responsible responsibility negligent negligence breach breached breaching owe owes owed owing debt
debts right rights wrong wrongly wrongful fair unfair entitled deserve deserved deserves guilty damages compensation
dollar dollars bucks cents thousand hundred grand million
sure unsure certain uncertain uncertainty unclear know known knowing confused confusing wondering figuring idea
`.trim().split(/\s+/));

const LETTERS_ONLY = /^[\p{L}'’\- ]+$/u;
const norm = (text: string) => text.replace(/’/g, "'").replace(/\s+/g, " ").trim();
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const trimmed = (raw: string) => norm(raw).replace(/[.,;:!]+$/, "");

export type PhraseRefusal = "empty" | "not-letters" | "length" | "opener" | "about-themselves" | "never-said" | "not-in-story" | "a-name";

/**
 * Why the phrase may not fill the sentence, or null when it may. It must be 2 to 6 words of letters, start with my, our,
 * the, a, an, his, her or their, appear word for word in the person's story, hold no capitalised word after its first (a
 * name, a place, a court), and none of NEVER. Pure.
 */
export function phraseRefusal(raw: string, story: string): PhraseRefusal | null {
  const phrase = trimmed(raw);
  if (!phrase) return "empty";
  if (!LETTERS_ONLY.test(phrase)) return "not-letters";
  const words = phrase.split(" ");
  if (words.length < MIN_PHRASE_WORDS || words.length > MAX_PHRASE_WORDS) return "length";
  const lower = words.map((word) => word.toLowerCase());
  if (!OPENERS.has(lower[0])) return "opener";
  if (lower.some((word) => FIRST_PERSON.has(word))) return "about-themselves";
  if (lower.some((word) => NEVER.has(word) || word.startsWith("law") || word.includes("legal"))) return "never-said";
  const found = storySlice(phrase, story);
  if (!found) return "not-in-story";
  if (found.split(" ").slice(1).some((word) => /^\p{Lu}/u.test(word))) return "a-name";
  return null;
}

/** The phrase as the story writes it (its own capitals), found word for word, or null. */
function storySlice(phrase: string, story: string): string | null {
  const match = new RegExp(`(?<![\\p{L}\\p{N}'])${escape(phrase)}(?![\\p{L}\\p{N}])`, "iu").exec(norm(story));
  return match ? match[0] : null;
}

/** The phrase as it is said back ("my kitchen renovation" -> "your kitchen renovation"), or null when it is refused. Pure. */
export function phraseSaidBack(raw: string, story: string): string | null {
  if (phraseRefusal(raw, story) !== null) return null;
  const slice = storySlice(trimmed(raw), story) ?? "";
  return slice.split(" ").map((word, index) => (SAID_AS_YOUR.has(word.toLowerCase()) ? "your" : index === 0 ? word.toLowerCase() : word)).join(" ");
}

/** The model's phrase as the reading keeps it: the phrase when it passes against the story, otherwise null ("this"). */
export function acknowledgementOf(raw: unknown, story: string): StoryAcknowledgement {
  return { phrase: typeof raw === "string" && phraseSaidBack(raw, story) !== null ? trimmed(raw) : null };
}

/** The sentence a page shows for a kept acknowledgement, checked again against the story; null when there is none. Pure. */
export function acknowledgementText(acknowledgement: unknown, story: string): string | null {
  if (!acknowledgement || typeof acknowledgement !== "object" || Array.isArray(acknowledgement)) return null;
  const phrase = (acknowledgement as { phrase?: unknown }).phrase;
  const said = typeof phrase === "string" ? phraseSaidBack(phrase, story) : null;
  return said ? ACKNOWLEDGEMENT_WITH_PHRASE(said) : ACKNOWLEDGEMENT_PLAIN;
}

/**
 * A newer reading of the same story keeps exactly what the first one had: its phrase (or "this" when that phrase no longer
 * passes), or nothing when it had none. Never the new reading's own, so the person is acknowledged once per story, never
 * again after each answer or "Check again" (SESSION 48's repetition, by another route; review of #722, finding 3). A new
 * story gets the new reading's own.
 */
export function keptAcknowledgement<T extends { acknowledgement?: StoryAcknowledgement }>(
  next: T,
  previous: { understanding: { acknowledgement?: unknown }; story: string } | null,
  story: string,
): T {
  if (!previous || previous.story.trim() !== story.trim()) return next;
  const { acknowledgement: _dropped, ...rest } = next;
  void _dropped;
  const before = previous.understanding.acknowledgement;
  if (!before || typeof before !== "object" || Array.isArray(before)) return rest as T;
  const phrase = (before as { phrase?: unknown }).phrase;
  return { ...rest, acknowledgement: { phrase: typeof phrase === "string" && phraseSaidBack(phrase, story) !== null ? phrase : null } } as T;
}

/**
 * The reading carried to a new case, without its acknowledgement: the card on the home page already showed it (Civil and
 * Family show it there), so page 1 of the new Small Claims case does not say it again (review of #722, finding 2).
 */
export function withoutAcknowledgement<T extends { acknowledgement?: unknown }>(understanding: T): Omit<T, "acknowledgement"> {
  const { acknowledgement: _dropped, ...rest } = understanding;
  void _dropped;
  return rest;
}

const objectOf = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

/**
 * Page 1's acknowledgement (home.understood), only when the saved reading is the reading of this story (the same rule as
 * flow/storyStated.ts readingOfSections: home.readFrom is the story the person wrote), checked again against the story.
 * Null otherwise.
 */
export function acknowledgementOfSections(sections: Record<string, unknown> | undefined, story: string): string | null {
  const home = objectOf(objectOf(sections).home);
  const readFrom = typeof home.readFrom === "string" ? home.readFrom.trim() : "";
  if (!readFrom || !story.trim().startsWith(readFrom)) return null;
  return acknowledgementText(objectOf(objectOf(home.understood).understanding).acknowledgement, story);
}
