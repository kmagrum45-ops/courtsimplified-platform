/**
 * THE FACTS THE AI READ, CHECKED BY RULES (site owner, 2 Dec 2026, combined prompt for Lane A, design step 5: "One AI
 * reading call returns a structured result: the kind of claim, the side, every fact it can read, each tagged 'stated in
 * story'; the facts still missing or unclear ... Rules code is only a checker").
 *
 * The reading (understanding/understandCase.ts) returns `stated`: [{ fact, value, quote }], one entry for each fact of
 * READ_FACTS the story states, with the story's own words. Nothing is taken on the model's word. An entry is kept only
 * when:
 *   fact     it is one of READ_FACTS (the page 1 facts by their registry id; never a name: names stay with the local
 *            reader and never reach the model, privacy/nameLabels.ts);
 *   quote    its words are in the story, word for word (spacing, quote marks and case aside), and at least three words;
 *   value    the quote holds it: an amount's digits; a date the quote writes (a day, or a month and year); "Yes" or "No"
 *            for a yes/no fact; for words, every content word of the value is in the quote (the value adds nothing the
 *            story does not say).
 * The first kept entry of a fact is the fact's. Every entry not kept is listed with its reason, for the run's table, never
 * shown to the person. Pure. States no law. No model call.
 */
import { findDates, isRealIsoDate } from "../dates";
import { courtCityIn, writesCity } from "./courtCity";
import type { CaseFact } from "./factsOfQuestion";
import { sentences } from "../sentences";

/** The facts the reading reads, by registry id, each with its value type (factTypes.ts) and what it means for the model. */
export const READ_FACTS = {
  amount: { type: "amount", means: "the amount of money claimed (by the person, or against them if they are being sued)" },
  whenHappened: { type: "date", means: "when the events the claim is about happened" },
  wants: { type: "words", means: "what the person wants (their outcome)" },
  agreementTerms: { type: "words", means: "what was agreed between the parties" },
  evidence: { type: "words", means: "the evidence the person says they have (documents, photos, messages, witnesses)" },
  paymentHistory: { type: "words", means: "what has been paid, and what has not" },
  settlementEfforts: { type: "words", means: "what the person did to settle or ask for payment before going to court" },
  defenceFiled: { type: "yes-no", means: "whether a defence has been filed in the case" },
  noticeToContractor: { type: "yes-no", means: "whether the person told the contractor about the problem and asked them to fix, finish or refund" },
  completionDate: { type: "date", means: "the date the work was to be finished by" },
  claimIssuedDate: { type: "date", means: "the date on the issued claim" },
  publication: { type: "words", means: "for words said or written about someone: what was said and who heard or read it" },
  ownClaimAmount: { type: "amount", means: "for the person being sued: the amount of their own claim against the other side" },
  ownClaimFor: { type: "words", means: "for the person being sued: what their own claim is for" },
  // The court office (finding 5, 2 Dec 2026): where the claim was filed, and where the court said it belongs.
  courtLocation: { type: "words", means: "if a claim was filed or served: the city of the Small Claims court office it was filed at" },
  rightCourtLocation: { type: "words", means: "if the story says the claim was filed in the wrong place: the city of the court office where it should be filed" },
  // The Libel and Slander Act's notice and time limit apply only to newspapers and broadcasts (s. 7; owner, 2 Dec 2026).
  publishedInNewspaperOrBroadcast: { type: "yes-no", means: "for words said or written about someone: Yes when they were printed in a newspaper or broadcast on radio or television, No when they were said, texted, emailed or posted some other way" },
  // (The facts are the registry's, plus one applicability fact the catalogue's conditions read: catalogueConditions.ts.)
} as const satisfies Partial<Record<CaseFact | "publishedInNewspaperOrBroadcast" | "rightCourtLocation", { type: "amount" | "date" | "words" | "yes-no"; means: string }>>;
export type ReadFact = keyof typeof READ_FACTS;

export type StatedEntry = { fact: ReadFact; value: string; quote: string };
export type StatedRejection = { fact: string; why: "not a fact the reading reads" | "no words" | "quote not in the story" | "value not in the quote" | "fact already read" };
export type StatedCheck = { kept: StatedEntry[]; rejected: StatedRejection[] };

/** The reading's "missing" ids that are facts of the list, once each (anything else is dropped). */
export function readFactIds(ids: unknown): ReadFact[] {
  return Array.isArray(ids) ? [...new Set(ids.filter((id): id is ReadFact => typeof id === "string" && id in READ_FACTS))] : [];
}

/** The applicability answers the reading gives (catalogueConditions.ts): the checked yes/no facts it stated. */
export function readingAnswersOf(record: { readStated?: Partial<Record<string, { value: string }>>; readUnclear?: string[] } | null | undefined): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  const said = record?.readStated?.publishedInNewspaperOrBroadcast?.value;
  if (said && !record?.readUnclear?.includes("publishedInNewspaperOrBroadcast")) out.publishedInNewspaperOrBroadcast = /^yes$/i.test(said);
  return out;
}

/** The list the reading is given: one fact a line, its id and what it means. */
export function readFactsCatalogue(): string {
  return Object.entries(READ_FACTS).map(([fact, { means }]) => `${fact}: ${means}`).join("\n");
}

const normal = (text: string) => text.replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();
/** Words naming a newspaper or a broadcast (radio, television, a station). */
const MEDIUM = /\b(?:newspapers?|broadcast\w*|radio|television|tv|station)\b/i;
/** "$4,000", "$ 4000.50", and "10000 dollars" (acceptance story 3 writes its amount with no "$"). */
const AMOUNT = /\$\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)|(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(?:dollars|bucks)\b/gi;
const cents = (digits: string) => Math.round(Number(digits.replace(/[$,\s]/g, "")) * 100);
const STOP = new Set(["the", "and", "that", "with", "for", "from", "this", "they", "them", "their", "have", "has", "had", "was", "were", "will", "would", "about", "into", "then", "than", "what", "when", "your", "you", "our", "my", "me", "his", "her", "him", "she", "not", "did", "does"]);
const contentWords = (text: string) => normal(text).replace(/[^a-z0-9$.,' -]/g, " ").split(/[\s,.]+/).filter((word) => word.length >= 3 && !STOP.has(word));

/** Whether the quote holds the value, by the fact's type. */
function valueInQuote(type: (typeof READ_FACTS)[ReadFact]["type"], value: string, quote: string): boolean {
  if (type === "yes-no") return /^(?:yes|no)$/i.test(value.trim());
  if (type === "amount") {
    const wanted = cents(value);
    return Number.isFinite(wanted) && wanted > 0 && [...quote.matchAll(AMOUNT)].some((found) => cents(found[1] ?? found[2]) === wanted);
  }
  if (type === "date") {
    const dates = findDates(quote);
    const given = value.trim();
    if (isRealIsoDate(given)) return dates.some((date) => date.iso === given || date.ambiguous?.monthFirst === given || date.ambiguous?.dayFirst === given);
    // A month and year as written ("January 2026"): the quote writes the same month and year.
    return dates.some((date) => date.precision === "month" && normal(date.source) === normal(given)) || normal(quote).includes(normal(given));
  }
  const words = contentWords(value);
  const inQuote = new Set(contentWords(quote));
  return words.length > 0 && words.every((word) => inQuote.has(word));
}

/** Each entry the reading returned, checked against the story; the first kept entry of a fact is the fact's. */
/**
 * SAME STORY, SAME WORDS (site owner, 2 Dec 2026, item 1, rule (r)): a words fact is shown in the story's own sentence where the
 * reading's quote begins, never the model's own wording of it. Three readings of one story worded the same fact three ways
 * ("signed a contract", "a contract"; "$12,500 deposit by e-transfer", the whole sentence) while quoting the same sentence;
 * the reasoning model takes no temperature, so the words shown come from the story. Null when no sentence holds the quote.
 */
function sentenceHolding(quote: string, story: string): string | null {
  const start = normal(quote).split(" ").slice(0, 4).join(" ");
  if (!start) return null;
  return sentences(story).map((sentence) => sentence.trim()).find((sentence) => normal(sentence).includes(start)) ?? null;
}

/** The value a kept entry is held as: a words fact in its story sentence (sentenceHolding), any other as checked. */
export function heldValueOf(entry: StatedEntry, story: string): string {
  // A court office keeps its checked city: the sentence that names it may name another city too ("filed in Ottawa, but it
  // should have been filed in Kingston"; test:sc-flow-core 13c caught it).
  const city = entry.fact === "courtLocation" || entry.fact === "rightCourtLocation";
  return READ_FACTS[entry.fact].type === "words" && !city ? sentenceHolding(entry.quote, story) ?? entry.value : entry.value;
}

export function checkedStated(stated: unknown, story: string): StatedCheck {
  const kept: StatedEntry[] = [];
  const rejected: StatedRejection[] = [];
  const whole = normal(story);
  for (const entry of Array.isArray(stated) ? stated : []) {
    const { fact, value, quote } = (entry ?? {}) as Record<string, unknown>;
    const id = typeof fact === "string" ? fact : "";
    if (!(id in READ_FACTS)) { rejected.push({ fact: id, why: "not a fact the reading reads" }); continue; }
    const words = typeof value === "string" ? value.trim() : "";
    const said = typeof quote === "string" ? quote.trim() : "";
    if (!words || said.split(/\s+/).length < 3) { rejected.push({ fact: id, why: "no words" }); continue; }
    if (!whole.includes(normal(said))) { rejected.push({ fact: id, why: "quote not in the story" }); continue; }
    if (!valueInQuote(READ_FACTS[id as ReadFact].type, words, said)) { rejected.push({ fact: id, why: "value not in the quote" }); continue; }
    // A court office only as a saved Small Claims court city the quote writes (courtCity.ts).
    if ((id === "courtLocation" || id === "rightCourtLocation") && !writesCity(said, courtCityIn(words) ?? "")) { rejected.push({ fact: id, why: "value not in the quote" }); continue; }
    // A newspaper or broadcast only when the quote names one (a "Yes" the story's words do not show is never kept).
    if (id === "publishedInNewspaperOrBroadcast" && /^yes$/i.test(words) && !MEDIUM.test(said)) { rejected.push({ fact: id, why: "value not in the quote" }); continue; }
    if (kept.some((item) => item.fact === id)) { rejected.push({ fact: id, why: "fact already read" }); continue; }
    kept.push({ fact: id as ReadFact, value: words, quote: said });
  }
  return { kept, rejected };
}
