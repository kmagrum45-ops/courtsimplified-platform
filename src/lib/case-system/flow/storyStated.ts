/**
 * THE STORY'S FACTS, INTO THE RECORD AS "STATED IN THE STORY" (site owner, 26 Nov 2026, Small Claims rebuild, step 2).
 *
 * Jason's live test: "Here is what we understood" showed $10,000, the date and the kind, and every later screen asked them
 * again, because nothing the reading found was in the record. Here the story's facts become record slots in the state the
 * record already has for a story value not yet confirmed (caseFile.ts: source "story", confirmed false; factStatus.ts
 * reads it as "offer"). The Understood step offers each once (Yes / No, that's not right / I'm not sure); after that the
 * slot is the person's answer, "not sure", or said not right, and no screen asks it again (missingFacts.ts).
 *
 *   readers       the one story reader (intakeReview.ts statedInStory), for everyone. Signed in, it also reads the AI
 *                 reading's own facts (the amount the reading wrote, checked against the story's words by the reader);
 *                 a guest's reading is never used (guests get no AI, and no name is sent: privacy/nameLabels.ts).
 *   kind          the kind of claim the story shows by its own words (caseFile.ts claimKindOf, the story proposal); signed in, else the
 *                 one kind whose name the reading's matter names, when exactly one does. Otherwise none: it is asked on
 *                 the Questions page (owner's change B, 26 Nov 2026).
 *   never         a slot the person already answered, said "not sure" to, removed, or said "not right" to is left alone.
 *
 * Used only by the new Small Claims flow (behind SC_FLOW_V2): the old screens read the record as before.
 * Pure: no React, no network, no AI call. States no law.
 */
import type { CaseFile, Slot, SlotFact } from "../caseFile/caseFile";
import { slotStatus } from "../caseFile/factStatus";
import { readingFactsOf, type ReadingFact } from "../caseFile/storyOffers";
import { quotesOf, statedInStory } from "../intakeReview";
import { CLAIM_TYPES, type ClaimType } from "../intake/claimTypes";
import { kindsOfClaim, storyQuoteFor } from "../intake/claimKind";
import { claimKindOf } from "../caseFile/caseFile";
import { sentences } from "../sentences";

/** The facts the Understood step can hold from the story, in the order it shows them. */
export const STATED_FACTS = ["claimKind", "amount", "whenHappened", "wants", "otherParty", "agreementTerms", "evidence"] as const satisfies readonly SlotFact[];
/** Facts with no slot of their own the Understood step also offers from the story (the kitchen story's deposit and demand
 * letter, 26 Nov 2026), held as the person's answer under the fact's own id (caseFile.ts file.answers). */
export const STATED_EXTRAS = ["paymentHistory", "settlementEfforts", "completionDate"] as const;
/** The id an extra's answer is kept under: its question's when a question asks it, else the fact's own. */
export const extraAnswerId = (fact: (typeof STATED_EXTRAS)[number]) => (fact === "completionDate" ? "sc-contractor-completion-date" : fact);
export const extraAnswerOf = (record: Pick<CaseFile, "answers">, fact: (typeof STATED_EXTRAS)[number]) => record.answers?.[extraAnswerId(fact)]?.trim() ?? "";
export type StatedFact = (typeof STATED_FACTS)[number] | (typeof STATED_EXTRAS)[number];

/** The key the Understood step keeps a person's "No, that's not right" or "I'm not sure" under (caseFile/offerChoice.ts). */
export const understoodOfferKey = (fact: StatedFact) => `understood:${fact}`;

/** What the home page's AI reading gave (signed in only): its facts and its matters' titles. */
export type FlowReading = { facts: readonly ReadingFact[]; matterTitles: readonly string[] };

/** The Small Claims kinds of claim (the kinds a person may hold: claimKind.ts kindsOfClaim). */
export function smallClaimsKinds(): ClaimType[] {
  return kindsOfClaim(CLAIM_TYPES.filter((type) => type.courtArea === "small-claims"));
}

/** A slot the story may fill: nothing the person said is there (no answer, no "not sure", not removed, not "not right"). */
function open(slot: Slot | undefined): boolean {
  return !slot || (slotStatus(slot) === "ask" && !slot.declined && slot.state === "not-asked");
}

const words = (value: string | string[]) => (Array.isArray(value) ? value.join(", ") : value).trim();

/**
 * The one kind a reading's matter names, by the kind's first word (its name without what is in brackets): only when
 * exactly one kind has that word in a matter's title. "Defamation claim concerning ..." names three kinds
 * (defamation, online or in print, a bad reference), so it names none: the person picks.
 */
export function kindNamedByReading(titles: readonly string[], kinds: readonly ClaimType[] = smallClaimsKinds()): ClaimType | null {
  const lead = (type: ClaimType) => type.name.replace(/\([^)]*\)/g, "").trim().split(/\s+/)[0]?.toLowerCase() ?? "";
  for (const title of titles) {
    const said = title.toLowerCase();
    const named = kinds.filter((type) => lead(type).length >= 5 && new RegExp(`\\b${lead(type).replace(/[^a-z]/g, "")}\\b`).test(said));
    if (named.length === 1) return named[0];
  }
  return null;
}

/**
 * The story's own words for a value: the reader's quote when the story holds it; else (a date the story writes its own way,
 * "sept 14 2025", read as 2025-09-14) the story's sentence that holds the value's year; an amount, the sentence that holds
 * its figure. Never a sentence that does not hold the value: a signed-in reading's amount carries the reading's own label
 * ("Amount claimed: $12,500") and was shown as quoted from the story's first sentence (28 Nov 2026). "" when none does.
 */
function storyWords(story: string, quote: string, value: string): string {
  if (quote && story.includes(quote)) return quote;
  const year = /(?:^|\D)(\d{4})(?:\D|$)/.exec(value)?.[1];
  const all = sentences(story).map((item) => item.trim()).filter(Boolean);
  if (year) { const held = all.find((sentence) => sentence.includes(year)); if (held) return held; }
  const figure = /^\$?\s?([\d,]+)(?:\.00)?$/.exec(value.trim())?.[1]?.replace(/,/g, "");
  if (figure) return all.find((sentence) => (sentence.match(/\d[\d,]*/g) ?? []).some((number) => number.replace(/,/g, "") === figure)) ?? "";
  return all.find((sentence) => sentence.toLowerCase().includes(value.trim().toLowerCase())) ?? (year ? all[0] ?? story : "");
}

/** The story's sentence a kind named by the reading rests on: its own signal phrase, else the story's first sentence. */
function quoteForKind(story: string, kind: ClaimType): string {
  return storyQuoteFor(story, kind) ?? sentences(story).map((item) => item.trim()).find(Boolean) ?? story.trim();
}

/**
 * The record with the story's facts added as stated in the story (offers), where the record holds nothing from the person.
 * `signedIn`: whether the AI reading may be used (never for a guest).
 */
export function withStoryStated(record: CaseFile, input: { story: string; reading?: FlowReading | null; signedIn: boolean; choices?: Readonly<Record<string, string>> }): CaseFile {
  const story = input.story.trim();
  if (!story) return record;
  const reading = input.signedIn ? input.reading ?? null : null;
  const next: CaseFile = { ...record };
  // "No, that's not right" on the Understood step: the story's value is never offered again; the Questions page asks it.
  const saidNo = new Set(STATED_FACTS.filter((fact) => input.choices?.[understoodOfferKey(fact)] === "no"));
  for (const fact of saidNo) if (open(record[fact])) next[fact] = { ...(record[fact] ?? { state: "not-asked", confirmed: false }), declined: true };
  const read = quotesOf(statedInStory(story, reading?.facts ?? [], "small-claims")) as Partial<Record<SlotFact, { value: string | string[]; quote: string }>>;
  for (const fact of ["amount", "whenHappened", "wants", "otherParty", "agreementTerms", "evidence"] as const) {
    const found = read[fact];
    if (!found || !words(found.value) || !open(record[fact]) || saidNo.has(fact)) continue;
    next[fact] = { state: "answered", value: words(found.value), source: { kind: "story", quote: storyWords(story, found.quote, words(found.value)) }, confirmed: false };
  }
  // The facts with no slot: offered until the person answers, says "not sure" or says it is not right (any choice made).
  const extras: NonNullable<CaseFile["storyStated"]> = {};
  for (const fact of STATED_EXTRAS) {
    const found = (read as Partial<Record<string, { value: string | string[]; quote: string }>>)[fact];
    if (!found || !words(found.value) || extraAnswerOf(record, fact) || record.unknownQuestions?.includes(extraAnswerId(fact)) || input.choices?.[understoodOfferKey(fact)]) continue;
    extras[fact] = { value: words(found.value), quote: storyWords(story, found.quote, words(found.value)) };
  }
  if (Object.keys(extras).length) next.storyStated = extras;
  if (open(record.claimKind) && !saidNo.has("claimKind")) {
    const kinds = smallClaimsKinds();
    // The kind the story shows by its own words, as the case file reads it (caseFile.ts claimKindOf: never a kind the
    // person turned down or removed).
    const proposed = claimKindOf(record).proposal;
    const byStory = proposed ? { claimType: kinds.find((type) => type.id === proposed.claimTypeId) ?? null, quote: proposed.quote } : null;
    const byReading = !byStory?.claimType && reading ? kindNamedByReading(reading.matterTitles, kinds) : null;
    const kind = byStory?.claimType ?? byReading;
    if (kind) next.claimKind = { state: "answered", value: kind.id, source: { kind: "story", quote: (byStory?.claimType ? byStory.quote : null) ?? quoteForKind(story, kind) }, confirmed: false };
  }
  return next;
}

/**
 * The home page's AI reading kept with the case (home.understood), only when it is the reading of this story (the same
 * rule as storyOffers.ts readingFactsOf: home.readFrom is the story the person wrote). Null otherwise.
 */
export function readingOfSections(sections: Record<string, unknown> | undefined, story: string): FlowReading | null {
  const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
  const facts = readingFactsOf(sections, story);
  const home = object(object(sections).home);
  const readFrom = typeof home.readFrom === "string" ? home.readFrom.trim() : "";
  if (!readFrom || !story.trim().startsWith(readFrom)) return null;
  const matters = object(object(home.understood).understanding).matters;
  const matterTitles = (Array.isArray(matters) ? matters : []).flatMap((matter) => { const title = object(matter).title; return typeof title === "string" ? [title] : []; });
  return { facts, matterTitles };
}
