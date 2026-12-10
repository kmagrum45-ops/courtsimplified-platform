/**
 * THE READING'S ACKNOWLEDGEMENT, CHECKED (site owner, 9 Dec 2026, "LIST FOR AFTER #715").
 *
 * The one reading of the story (understandCase.ts, the same call: no new one) also writes one or two sentences that
 * acknowledge what the person told us, the way a person would ("I'm sorry this happened. Doing the work and not being paid
 * is stressful, especially after two weeks of waiting. Let's get your claim organized."). It is shown once: in Small Claims
 * at the top of page 1 (CaseQuestions.tsx; the home page's reading card moves straight on to it), in Civil and Family at the
 * top of "Here is what we understood" (CaseUnderstandingCard.tsx). A newer reading of the same story keeps the first one
 * (keptAcknowledgement), so it is never written again after each answer.
 *
 * Why it is not the old voice layer (voiceLayer.ts, "SESSION 48"), problem by problem:
 *   1. The old lead-in was one stateless call PER QUESTION, so it repeated itself ("thank you for sharing" three times on
 *      story L1). This is one field of the one reading, shown in one place, kept once per story.
 *   2. The old lead-in carried no information by construction and said the person's own uncertainty back to them every turn
 *      ("still figuring out some details", five of eight turns on story L5). This one must use a word of the person's own
 *      story, and words of not knowing or not being sure are refused.
 *   3. The old lead-in cost about 29% of a journey's calls. This costs no call: a few more words in a reply already made.
 *
 * HOW IT IS CHECKED: BY WHAT IT MAY SAY, NOT BY WHAT IT MAY NOT. A list of forbidden words never ends (the review of this
 * PR got "You can take her to Small Claims Court", "He has to pay support" and "Let's get that invoice paid" past one). So
 * every word must be either the person's own (their story and their answers, never the site's text) or one of the few
 * plain words of SAYS below (sorry, stressful, together, organized, and the small words a sentence needs). A name, a
 * place, a number, a period or a court the person did not write cannot be said. On top of that, some words are never said
 * even when the person wrote them (NEVER: can, should, must, court, sue, owe, deserve, sure, know...), because with them
 * the person's own word becomes a statement of law, a promise, a verdict or their uncertainty said back.
 *
 * Refused whole (never trimmed into something else; with any fault there is none, and the page shows as it did before).
 * Pure: no AI, no network. States no law.
 */
import { sentences } from "../sentences";
import type { Side } from "../caseFile/side";

/** The owner's "under about 40 words". */
export const MAX_ACKNOWLEDGEMENT_WORDS = 40;
/** The owner's "one or two sentences"; the owner's own example has three short ones. */
export const MAX_ACKNOWLEDGEMENT_SENTENCES = 3;

/**
 * The plain words an acknowledgement may use besides the person's own: the small words a sentence needs, and the words
 * of sympathy and of getting started. No modal, no court word, no number, no name, no period of time.
 */
const SAYS = new Set(`
i i'm me my we we're us our you you're your yours yourself he he's him his she she's her hers they they're them their it it's
its this that that's these those there here what who which when where how
a an the and or but so of to in on at by for from with without about after before since until over through into out up as
than then now still yet even just only also too very really especially much many more most all both each every no not nothing
any some while because if though although again already long longer
is are was were be been being am has have had having do does did doing done get getting let let's go going happen happened
happens happening feel feels felt feeling sound sounds put keep start started help take look wait waiting waited dealing
deal facing carry carrying gone left one
sorry stressful stress difficult frustrating frustrated upsetting upset hard tough worrying worried worry unsettling exhausting
painful heavy lot overwhelming disappointing unexpected alone understandable anyone nobody someone time silence rest
case claim organized organised organize organise together order step steps everything things thing situation matter set ready
place payment
`.trim().split(/\s+/));

/**
 * Never said, even when the person wrote the word: with these the person's own word becomes law ("can", "has to", "court",
 * "sue", "due"), a promise or a verdict ("will", "owe", "deserve", "fair", "right", "back"), or their uncertainty said back
 * ("sure", "know", "wondering"; SESSION 48, story L5).
 */
const NEVER = new Set(`
can can't cannot could couldn't should shouldn't would wouldn't must may might will won't shall ought need needs needed
we'll you'll they'll she'll he'll it'll i'll
entitled allowed legal legally illegal law laws lawful unlawful rule rules court courts tribunal board judge judges sue
lawsuit prove proof evidence right rights wrong wrongly deadline due limit limits period within owe owes owed owing
deserve deserves deserved win wins won winning succeed success successful guarantee guaranteed promise fair unfair justice
chance chances likely unlikely back
sure unsure know knowing knew known wonder wondering wondered uncertain uncertainty confused confusing figure figuring idea
`.trim().split(/\s+/));

/**
 * Phrases that state an obligation or promise an outcome from allowed words ("has to pay", "she still has $4,500 to pay you",
 * "get that invoice paid"). A sum of money is never said at all: the amount is what the two sides dispute (second review).
 */
const NEVER_PHRASES = /\b(?:ha(?:s|ve|d)\b[^.!]{0,40}\bto (?:pay|repay|give|return|refund|cover)|ha(?:s|ve|d) to|get(?:ting)?\b[^.!]*\bpaid|what (?:to do|comes next|happens next|to expect))\b|\$|\bdollars?\b/i;

/** The old lead-in's empty opener (SESSION 48, story L1). */
const EMPTY_THANKS = /\bthank(?:s| you)\b/i;

/** A few past forms that do not end in -ed, so "paid" matches the person's "pay". */
const IRREGULAR: Readonly<Record<string, string>> = {
  paid: "pay", left: "leave", told: "tell", sent: "send", lent: "lend", took: "take", taken: "take", gave: "give", given: "give",
  got: "get", kept: "keep", sold: "sell", bought: "buy", spent: "spend", built: "build", made: "make", said: "say", broke: "break",
  broken: "break", stole: "steal", stolen: "steal", hit: "hit", fell: "fall", lost: "lose", moved: "move", quit: "quit",
  sued: "sue", suing: "sue",
};

/**
 * The word reduced so "waiting" meets "waited" and "wait", "moving" meets "moved" and "move", "losing" meets "lost",
 * "invoices" meets "invoice", "kitchen's" meets "kitchen". An irregular form is reduced the same way after it is mapped.
 */
function stem(word: string): string {
  const lower = word.toLowerCase().replace(/[’']s$/, "").replace(/’/g, "'");
  const plain = IRREGULAR[lower] ?? lower;
  const cut = plain.replace(/ies$/, "y").replace(/(?:ing|ed|es|s)$/, "");
  return cut.length >= 3 ? cut.replace(/([^aeiou])\1$/, "$1").replace(/(.{3,})e$/, "$1") : plain;
}

/** A capitalised word that is not a sentence's first word (a name, a business, a place) or a word "I" starts. */
function capitalisedInside(text: string): string[] {
  return sentences(text).flatMap((sentence) => (sentence.match(WORD) ?? []).slice(1).filter((word) => /^\p{Lu}/u.test(word) && !/^I(?:[’'].*)?$/.test(word)));
}

const WORD = /[\p{L}\p{N}]+(?:[’'][\p{L}]+)*/gu;
const wordsOf = (text: string) => text.match(WORD) ?? [];

export type AcknowledgementRefusal =
  | "empty" | "too-long" | "too-many-sentences" | "question" | "bracket" | "never-said" | "empty-thanks" | "your-claim"
  | "not-the-persons-word" | "number-not-the-persons" | "not-about-the-story";

/**
 * Why the text may not be shown, or null when it may. `personWords` is what the person wrote (their story and their
 * answers), never the site's own text. `side` is the person's own side: "your claim" only for the one bringing it. Pure.
 */
export function acknowledgementRefusal(text: string, personWords: string, side?: Side | null): AcknowledgementRefusal | null {
  const said = text.replace(/\s+/g, " ").trim();
  if (!said) return "empty";
  const words = wordsOf(said);
  if (words.length > MAX_ACKNOWLEDGEMENT_WORDS) return "too-long";
  if (sentences(said).length > MAX_ACKNOWLEDGEMENT_SENTENCES) return "too-many-sentences";
  if (said.includes("?")) return "question";
  if (/[[\]{}<>]/.test(said)) return "bracket";
  if (words.some((word) => NEVER.has(word.toLowerCase().replace(/’/g, "'"))) || NEVER_PHRASES.test(said)) return "never-said";
  if (EMPTY_THANKS.test(said)) return "empty-thanks";
  if (/\byour claim\b/i.test(said) && side !== "bringing") return "your-claim";
  const theirs = new Set(wordsOf(personWords).map(stem));
  const theirNumbers = new Set(wordsOf(personWords.replace(/(\d),(\d)/g, "$1$2")).filter((word) => /\d/.test(word)));
  for (const word of wordsOf(said.replace(/(\d),(\d)/g, "$1$2"))) {
    if (/\d/.test(word)) {
      if (!theirNumbers.has(word)) return "number-not-the-persons";
      continue;
    }
    if (!SAYS.has(word.toLowerCase().replace(/’/g, "'")) && !theirs.has(stem(word))) return "not-the-persons-word";
  }
  // A name is said only as the person capitalised it: "Whitlock Renovations" is not made from "Dana Whitlock" and "renovation".
  const theirNames = new Set((personWords.match(WORD) ?? []).filter((word) => /^\p{Lu}/u.test(word)).map(stem));
  if (capitalisedInside(said).some((word) => !theirNames.has(stem(word)))) return "not-the-persons-word";
  if (!words.some((word) => word.length >= 4 && !SAYS.has(word.toLowerCase().replace(/’/g, "'")) && theirs.has(stem(word)))) return "not-about-the-story";
  return null;
}

/** The acknowledgement as it may be shown, or null. Pure. */
export function checkedAcknowledgement(text: string, personWords: string, side?: Side | null): string | null {
  const said = text.replace(/\s+/g, " ").trim();
  return acknowledgementRefusal(said, personWords, side) === null ? said : null;
}

/**
 * A newer reading of the same story keeps the acknowledgement the first one had, or none if it had none: the person is
 * acknowledged once per story, never again after each answer or "Check again" (SESSION 48's repetition, by another route).
 * A new story gets the new reading's own. The kept one is checked again against the story now and the person's own side
 * (`next.side`, theirs, never the model's): the home page can mark a story read with no reading of it (the tribunal and
 * classifier paths set readFrom too; second review), and an acknowledgement of a story the person replaced is never kept.
 */
export function keptAcknowledgement<T extends { acknowledgement?: string; side?: Side | null }>(
  next: T,
  previous: { understanding: { acknowledgement?: string }; story: string } | null,
  story: string,
): T {
  if (!previous || previous.story.trim() !== story.trim()) return next;
  const before = previous.understanding.acknowledgement;
  if (before && checkedAcknowledgement(before, story, next.side ?? null) === null) return next;
  const { acknowledgement: _dropped, ...rest } = next;
  void _dropped;
  return (before ? { ...rest, acknowledgement: before } : rest) as T;
}

const objectOf = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

/**
 * The saved reading's acknowledgement for page 1 (home.understood), only when it is the reading of this story (the same rule
 * as storyStated.ts readingOfSections: home.readFrom is the story the person wrote), checked again against the story and the
 * person's own side (the case file's, caseFile.ts knownSideOf, given by the page) before it is shown. Null otherwise.
 */
export function acknowledgementOfSections(sections: Record<string, unknown> | undefined, story: string, side: Side | null): string | null {
  const home = objectOf(objectOf(sections).home);
  const readFrom = typeof home.readFrom === "string" ? home.readFrom.trim() : "";
  if (!readFrom || !story.trim().startsWith(readFrom)) return null;
  const understanding = objectOf(objectOf(home.understood).understanding);
  const said = typeof understanding.acknowledgement === "string" ? understanding.acknowledgement : "";
  if (!said) return null;
  return checkedAcknowledgement(said, story, side);
}
