/**
 * EVERY PARTY THE READING NAMED ON ONE SIDE, EACH WITH THEIR OWN DETAILS (build spec s. 3, site owner, 22 Dec 2026: "every
 * party and person with their own details ... the AI also says whose each code-found value is").
 *
 * F-1 sues two people: "Brandon's phone is 613-555-0156 and his email is ...", "Kayla's phone is 613-555-0157 and her email
 * is ...", "They both live at 310 TEST Bath Road ...". S1 is brought by two: "We are TEST James Porter and TEST Linda Porter,
 * a married couple living at 22 TEST Maple Drive ... (James 905-555-0131, james.porter@...; Linda 905-555-0132, ...)". The
 * checked reading keeps each side's facts once for each party (readingStated.ts EACH_OTHER_PARTY_FACTS, EACH_OWN_PARTY_FACTS);
 * this says whose each one is, by one rule, read at the value in its sentence. A party is named by a word of their name
 * that is theirs alone ("Brandon", "Linda"; "Hughes" and "Porter" name both):
 *   1. the nearest such word before the value, with only other details, punctuation and the words that label a detail
 *      ("phone", "email", "is", "'s") between them: theirs ("Brandon's phone is 613-...", "(James 905-..., james@...");
 *   2. else, a word for more than one ("they", "both", "we", "couple" ...) between the nearest name and the value, or no name
 *      before it: every party's ("They both live at ...", "a married couple living at ...");
 *   3. else, the nearest name before it: theirs ("... and her email is ..." after "Kayla's phone is ...").
 *   A value its sentence does not write (a kind, "Yes"): the parties its sentence names, or every party.
 * A party keeps the first value of each fact that is theirs. Only when the reading names two or more parties on that side;
 * with one, the reading's facts are that party's as before (otherPartySuggestion.ts readPartyDetails). Pure; states no law.
 */
import { sentenceSpans } from "../sentences";
import type { StatedEntry } from "./readingStated";

export type ReadOtherParty = { name: string; quote: string; facts: Partial<Record<string, { value: string; quote: string }>> };

const normal = (text: string) => text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
/** A word of a name that names a person on its own: a capital, then two or more letters ("Brandon", not "J." or "Le"). */
const nameWords = (name: string) => name.split(/\s+/).map((word) => word.replace(/[^\p{L}'’-]/gu, "")).filter((word) => /^\p{Lu}\p{L}{2,}/u.test(word));
const bare = (token: string) => token.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "").replace(/['’]s$/i, "");
/** Words that label a detail, between a name and its value ("Brandon's phone is", "Linda: cell"). */
const LABEL_WORD = /^(?:phone|telephone|tel|cell|mobile|email|e-mail|address|is|was|number|no|at|:)$/i;
/** Words for more than one person or company. */
const MANY_WORD = /^(?:they|them|their|both|we|us|our|couple|together|each|all)$/i;
const DETAIL_TOKEN = /\d|@/;

/** The sentence of the quote that holds the value (a quote may run over several), or the whole quote. */
function sentenceOfValue(quote: string, value: string): string {
  const wanted = normal(value);
  const found = sentenceSpans(quote).map((span) => quote.slice(span.start, span.end)).find((sentence) => normal(sentence).includes(wanted));
  return found ?? quote;
}

function ownersOf(sentence: string, value: string, ownWords: readonly string[][]): number[] {
  const all = ownWords.map((_, at) => at);
  const namedIn = (text: string) => all.filter((at) => ownWords[at].some((word) => new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, "u").test(text)));
  const at = normal(sentence).indexOf(normal(value));
  if (at < 0) { const named = namedIn(sentence); return named.length ? named : all; }
  const before = sentence.slice(0, at).split(/\s+/).filter(Boolean).reverse();
  const partyOf = (token: string) => all.find((party) => ownWords[party].includes(bare(token)));
  const nearest = before.findIndex((token) => partyOf(token) !== undefined);
  if (nearest < 0) return all;
  const between = before.slice(0, nearest);
  const party = partyOf(before[nearest]) as number;
  if (between.every((token) => DETAIL_TOKEN.test(token) || !bare(token) || LABEL_WORD.test(bare(token)))) return [party];
  if (between.some((token) => MANY_WORD.test(bare(token)))) return all;
  return [party];
}

/** Every party of one side the reading named, each with their own details: `nameFact` names them ("otherParty",
 *  "yourName"); `prefix` starts each of that side's detail facts ("otherParty", "your"). Empty with fewer than two. */
export function partiesRead(entries: readonly StatedEntry[], nameFact: string, prefix: string): ReadOtherParty[] {
  const names = entries.filter((entry) => entry.fact === nameFact);
  if (names.length < 2) return [];
  const parties: ReadOtherParty[] = names.map((entry) => ({ name: entry.value, quote: entry.quote, facts: {} }));
  const words = parties.map((party) => nameWords(party.name));
  // The words of each name no other party's name has: the words that name that party alone.
  const ownWords = words.map((list, at) => list.filter((word) => !words.some((other, at2) => at2 !== at && other.includes(word))));
  for (const entry of entries) {
    if (entry.fact === nameFact || !entry.fact.startsWith(prefix)) continue;
    const sentence = sentenceOfValue(entry.quote, entry.value);
    for (const at of ownersOf(sentence, entry.value, ownWords)) if (!parties[at].facts[entry.fact]) parties[at].facts[entry.fact] = { value: entry.value, quote: entry.quote };
  }
  return parties;
}

/** Every other party the reading named (F-1's two defendants). */
export const otherPartiesRead = (entries: readonly StatedEntry[]): ReadOtherParty[] => partiesRead(entries, "otherParty", "otherParty");
/** Every party on the person's own side the reading named (S1's two plaintiffs): the first is the person. */
export const ownPartiesRead = (entries: readonly StatedEntry[]): ReadOtherParty[] => partiesRead(entries, "yourName", "your");
