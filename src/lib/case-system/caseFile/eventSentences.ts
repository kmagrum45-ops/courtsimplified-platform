/**
 * WHICH EVENT A SENTENCE BELONGS TO (the owner's live tests of 27 Dec 2026, item 1: "a sentence belongs to the event it
 * describes, not to every date it mentions"; "A sentence starting with It/They/He/She/This stays with the sentence before
 * it"; "Within a paragraph keep the person's order"; "What a document or person says happened is reported as what they
 * said, dated when they said it").
 *
 * T5, live case of 27 Dec 2026 (production e801296): the reading gave "Oil change with drain plug left loose", September 16,
 * from "It says the oil drain plug was left loose after the oil change on September 16, ...", a sentence of the October 6
 * paragraph that reports what the diagnosis says. The Timeline showed "September 16: Oil change with drain plug left loose",
 * the affidavit outline put the sentence under September 16, and A1b's checker sorted it into September 16 (reasonsDraft.ts
 * inDateOrder takes the earliest event whose words hold a sentence). S3, the same day: "She claims $3,200 because a branch
 * ... fell on her garage roof on August 14, 2026." is what the plaintiff's claim says, told in the paragraph of the day the
 * person was handed it.
 *
 * The rules, for every story and both sides (this module is their one owner):
 *   - A sentence's own day: the day it is told on. One that opens with It, They, He, She or This (OPENS_WITH_PRONOUN) has the
 *     day of the sentence before it; so does one that writes no full day; the first full day a sentence writes is its own
 *     otherwise. Never past a paragraph break (sentenceDays).
 *   - A reported sentence ("It says ...", "She claims ...", REPORTS) that opens with one of those words is told on the day of
 *     the sentence before it. An event read from it on another day is that report, misdated: it joins the event of the day it
 *     was said (the event on that day whose words hold the sentence before, else the first event on that day), whose words
 *     gain the sentence when they lack it; the misdated event goes. A reported sentence is taken out of the words of every
 *     event on another day too, so no page writes it under that day.
 *   - A report is misdated only when the story tells the event's day in a sentence of its own (one that is not a report): the
 *     owner's retest of test B, 27 Dec 2026, item 4, "every dated event the story gives is in the events list (S3: the branch
 *     falling on August 14, 2026 was missing)". S3 writes August 14 only in "She claims ... fell on her garage roof on August
 *     14, 2026.", so the branch falling stays an event, with its damage mark; T5's September 16 is told in the person's own
 *     sentences, so "It says the oil drain plug was left loose after the oil change on September 16" still joins October 6.
 *   - Every day the story writes stays an event (build spec s. 3): a misdated report that is its day's only event stays as read.
 *   - An act mark (limitationStart.ts) is never lost or moved to another day: a misdated report that carries one gives it to
 *     the first event of its own day, in the story's order, that has none; with no such event, the report stays as read.
 *   - In date order, and within a day in the story's order (the place of the sentence each event describes).
 *
 * Applied once, to the case file every screen reads (flow/flowCaseFile.ts flowCaseFileOf), after the reading's checks
 * (storyEvents.ts checkedEvents) and after "When it happened" is set from them (flow/storyStated.ts): it moves no day an act
 * mark gives, so the held day and the deadlines are unchanged.
 *
 * `storySaysEachSentence` is the one test of "these words are the story's own": each sentence of them is in the story
 * (spacing, case and curly or straight quotes aside). An event's words may join two story sentences that are not next to each
 * other (a report joining the event of the day it was said); the events list keeps a row confirmed from the story by this
 * test (events/caseEventAdapter.ts eventsForStory), so "Yes, this is right" confirms it (retest of test B, item 1). Page 2's list, the events "Yes, this is right" saves, the
 * Timeline, the Chronology, the affidavit outline and A1b's input (the saved events) all come from it.
 *
 * Pure. States no law and judges nothing.
 */
import { findDates, isRealIsoDate } from "../dates";
import { sentences } from "../sentences";
import type { StoryEvent } from "./storyEvents";

/** The words a sentence opens with that point back to the sentence before it (the owner's list, 27 Dec 2026). */
export const OPENS_WITH_PRONOUN = /^\s*["“']?(?:It|They|He|She|This)\b/;
/** Such a sentence reporting what a document or person says, wrote, showed or claims. */
const REPORTS = /^\s*["“']?(?:It|They|He|She|This)\s+(?:\w+ly\s+)?(?:says|said|states|stated|shows|showed|writes|wrote|claims|claimed|tells|told|reports|reported|confirms|confirmed|notes|noted|alleges|alleged)\b/;

const plain = (text: string): string => text.replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();

/** Whether a sentence opens with It, They, He, She or This: it stays with the sentence before it. */
export const opensWithPronoun = (sentence: string): boolean => OPENS_WITH_PRONOUN.test(sentence);
/** Whether a sentence reports what a document or person says ("It says ...", "She claims ..."). */
export const reportsWhatWasSaid = (sentence: string): boolean => REPORTS.test(sentence);

type Told = { at: number; paragraph: number; words: string; key: string; day: string | null };

/**
 * A text's sentences in order, each with the day it is told on (see the header): text work, reading no case fact (the callers
 * pass the story as written). Pure.
 */
export function sentenceDays(text: string): Told[] {
  const out: Told[] = [];
  (text ?? "").split(/\n+/).forEach((paragraph, index) => {
    let before: string | null = null;
    for (const words of sentences(paragraph).map((each) => each.trim()).filter(Boolean)) {
      const own = findDates(words).find((date) => date.precision === "day" && isRealIsoDate(date.iso))?.iso ?? null;
      const day: string | null = opensWithPronoun(words) || !own ? before : own;
      out.push({ at: out.length, paragraph: index, words, key: plain(words), day });
      before = day;
    }
  });
  return out;
}

/** The story sentence a piece of an event's words is, by its words (spacing, case and quotes aside), or null. */
function placeOf(told: readonly Told[], piece: string): Told | null {
  const key = plain(piece);
  if (!key) return null;
  return told.find((each) => each.key === key) ?? told.find((each) => each.key.includes(key) || key.includes(each.key)) ?? null;
}

const stem = (word: string): string => word.toLowerCase().replace(/(?:ing|ed|es|s)$/, "");
const wordsOf = (text: string): string[] => (text.match(/[A-Za-z0-9$][A-Za-z0-9$,'.-]*/g) ?? []).map((word) => word.replace(/[,.]+$/, "")).filter((word) => word.length > 2).map(stem);

/**
 * The sentence of the event's words its label describes: the one sharing most of the label's words; the first on a tie; null
 * when no sentence shares a word with the label (S3, paid run of 23 Dec 2026: "Severe windstorm that night" quoting only "She
 * claims $3,200 because a branch ... fell ..." describes no sentence of its words, and is never taken for that report).
 */
function describedBy(told: readonly Told[], event: StoryEvent): Told | null {
  const label = new Set(wordsOf(event.label));
  let best: Told | null = null;
  let most = 0;
  for (const piece of sentences(event.quote)) {
    const place = placeOf(told, piece);
    if (!place) continue;
    const shared = wordsOf(piece).filter((word) => label.has(word)).length;
    if (shared > most) { most = shared; best = place; }
  }
  return best;
}

/** Whether each sentence of `words` is in the story (spacing, case and curly or straight quotes aside): the story's own words. */
export function storySaysEachSentence(words: string, story: string): boolean {
  const told = plain(story ?? "");
  const pieces = sentences(words ?? "").map(plain).filter(Boolean);
  return pieces.length > 0 && pieces.every((piece) => told.includes(piece));
}

/** The events with each sentence under the event it belongs to (see the header). Pure; the input is never changed. */
export function eventsBySentence(events: readonly StoryEvent[] | undefined, story: string | null | undefined): StoryEvent[] {
  const list = (events ?? []).map((event) => ({ ...event }));
  const told = sentenceDays(story ?? "");
  if (!list.length || !told.length) return list;
  // A day the story tells in a sentence of its own (not a report): only then is a report dated to it misdated (item 4).
  const toldOn = (day: string) => told.some((each) => each.day === day && !reportsWhatWasSaid(each.words));
  const misdatedReport = (place: Told | null, day: string): boolean => Boolean(place && place.day && isRealIsoDate(day) && place.day !== day && reportsWhatWasSaid(place.words) && toldOn(day));
  const hostOf = (place: Told, day: string, except: StoryEvent): StoryEvent | undefined => {
    const anchor = [...told].reverse().find((each) => each.at < place.at && each.paragraph === place.paragraph && each.day === day && !opensWithPronoun(each.words));
    const onDay = list.filter((event) => event !== except && event.date === day);
    return onDay.find((event) => anchor && sentences(event.quote).some((piece) => placeOf(told, piece)?.at === anchor.at)) ?? onDay[0];
  };
  const gone = new Set<StoryEvent>();
  for (const event of list) {
    const place = describedBy(told, event);
    if (!place || !misdatedReport(place, event.date)) continue;
    const host = hostOf(place, place.day as string, event);
    if (!host) continue;
    // Every day the story writes stays an event (storyEvents.ts withStoryDates; build spec s. 3): a report that is its day's
    // only event stays as read (S3 with no reading: "She claims ... on August 14, 2026" is the one sentence writing August 14).
    if (!list.some((other) => other !== event && !gone.has(other) && other.date === event.date)) continue;
    if (event.act || event.claimBasis) {
      const heir = list
        .filter((other) => other !== event && !gone.has(other) && other.date === event.date && !other.act && !other.claimBasis && !misdatedReport(describedBy(told, other), other.date))
        .sort((a, b) => (describedBy(told, a)?.at ?? Infinity) - (describedBy(told, b)?.at ?? Infinity))[0];
      if (!heir) continue;
      if (event.act) heir.act = event.act;
      if (event.claimBasis) heir.claimBasis = true;
    }
    if (!sentences(host.quote).some((piece) => placeOf(told, piece)?.at === place.at)) host.quote = `${host.quote.trim()} ${place.words}`;
    gone.add(event);
  }
  const kept = list.filter((event) => !gone.has(event));
  // A reported sentence told on another day is taken out of an event's words; an event whose words would be left empty keeps them.
  for (const event of kept) {
    const pieces = sentences(event.quote).map((piece) => piece.trim()).filter(Boolean);
    const own = pieces.filter((piece) => !misdatedReport(placeOf(told, piece), event.date));
    if (own.length && own.length < pieces.length) event.quote = own.join(" ");
  }
  const order = (event: StoryEvent) => describedBy(told, event)?.at ?? Number.MAX_SAFE_INTEGER;
  return kept.map((event, index) => ({ event, index })).sort((a, b) => a.event.date.localeCompare(b.event.date) || order(a.event) - order(b.event) || a.index - b.index).map(({ event }) => event);
}
