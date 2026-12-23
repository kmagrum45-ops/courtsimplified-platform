/**
 * EVERY OTHER PARTY THE READING NAMED, EACH WITH THEIR OWN DETAILS (build spec s. 3, site owner, 22 Dec 2026: "every party
 * and person with their own details ... the AI also says whose each code-found value is").
 *
 * F-1 sues two people: "Brandon's phone is 613-555-0156 and his email is ...", "Kayla's phone is 613-555-0157 and her email
 * is ...", "They both live at 310 TEST Bath Road ...". The checked reading keeps each of the other side's facts once for each
 * party (readingStated.ts EACH_OTHER_PARTY_FACTS); this says whose each one is, by one rule, from the sentence that holds it:
 *  - the sentence names one or more of the parties by a word of the name that is theirs alone ("Brandon", "Kayla"; "Hughes"
 *    names both): theirs;
 *  - it names none of them ("They both live at ...", "They are both over 18"), or every one of them: every party's.
 * A party keeps the first value of each fact that is theirs. Only when the reading names two or more other parties; with one,
 * the reading's facts are that party's as before (otherPartySuggestion.ts readPartyDetails). Pure; states no law.
 */
import { sentenceSpans } from "../sentences";
import type { StatedEntry } from "./readingStated";

export type ReadOtherParty = { name: string; quote: string; facts: Partial<Record<string, { value: string; quote: string }>> };

const normal = (text: string) => text.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
/** A word of a name that names a person on its own: a capital, then two or more letters ("Brandon", not "J." or "Le"). */
const nameWords = (name: string) => name.split(/\s+/).map((word) => word.replace(/[^\p{L}'’-]/gu, "")).filter((word) => /^\p{Lu}\p{L}{2,}/u.test(word));
const writesWord = (text: string, word: string) => new RegExp(`(?<![\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "u").test(text);

/** The sentence of the quote that holds the value (a quote may run over several), or the whole quote. */
function sentenceOfValue(quote: string, value: string): string {
  const wanted = normal(value);
  const found = sentenceSpans(quote).map((span) => quote.slice(span.start, span.end)).find((sentence) => normal(sentence).includes(wanted));
  return found ?? quote;
}

export function otherPartiesRead(entries: readonly StatedEntry[]): ReadOtherParty[] {
  const names = entries.filter((entry) => entry.fact === "otherParty");
  if (names.length < 2) return [];
  const parties: ReadOtherParty[] = names.map((entry) => ({ name: entry.value, quote: entry.quote, facts: {} }));
  const words = parties.map((party) => nameWords(party.name));
  // The words of each name no other party's name has: the words that name that party alone.
  const ownWords = words.map((list, at) => list.filter((word) => !words.some((other, at2) => at2 !== at && other.includes(word))));
  for (const entry of entries) {
    if (entry.fact === "otherParty" || !entry.fact.startsWith("otherParty")) continue;
    const sentence = sentenceOfValue(entry.quote, entry.value);
    const named = parties.map((_, at) => at).filter((at) => ownWords[at].some((word) => writesWord(sentence, word)));
    const owners = named.length ? named : parties.map((_, at) => at);
    for (const at of owners) if (!parties[at].facts[entry.fact]) parties[at].facts[entry.fact] = { value: entry.value, quote: entry.quote };
  }
  return parties;
}
