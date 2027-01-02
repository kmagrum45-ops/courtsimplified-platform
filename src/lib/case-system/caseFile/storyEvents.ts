/**
 * WHAT HAPPENED, IN ORDER: THE STORY'S DATED EVENTS (round of 15 Dec 2026, C4; site owner's design, 15 Dec 2026).
 *
 * The checked reading returns each dated thing the story tells (understandCase.ts `events`: a date, a short label and the
 * story's own words). This module is the one owner of which of them are kept and how a kept one is saved:
 *
 *   kept      checkedEvents: the quote is the story's own words, the date is written in or worked out from it by the rule
 *             the reading's date facts are held to (readingStated.ts eventDateRead), and the label shares a word or a figure
 *             with the quote and says nothing about law or fault. Nothing is taken on the model's word.
 *   offered   once, on page 2, as "What happened, in order" (app/builder/_flow/StoryEvents.tsx).
 *   saved     on the person's click, each as one row of the case's events list (case_events through POST /api/cases/events,
 *             source "confirmed-from-narrative", the quote as its basis): the Timeline's "What you have recorded", the
 *             Chronology, the Affidavit outline and the Case file read that list (s. 4: the person confirms each).
 *
 * Why (T1, round of 15 Dec 2026): the story said the contractor stopped on September 5, and neither the Timeline nor the
 * Chronology showed it; the only dated story lines were the record's few date facts.
 *
 * Pure: no React, no network, no AI call. States no law.
 */
import { findDates, findDayMonthWithoutYear, formatForCourt, formatForPerson, isRealIsoDate, MONTH_WORDS_EN, namesMonthWithoutYear } from "../dates";
import { dateWrittenIn, eventDateRead, quoteInStory, sharesWordWith } from "./readingStated";
import { EVENT_ACTS, type EventAct } from "./limitationStart";
import { sentences } from "../sentences";
import { dollarFiguresIn } from "../format/dollarFigures";

export type StoryEvent = {
  /** YYYY-MM-DD, or YYYY-MM when the story gives the month only. */
  date: string;
  /** What happened, in 2 to 8 plain words. */
  label: string;
  /** The story's own words it was read from. */
  quote: string;
  /** The reading marked it as the act or omission the claim is based on (the sale, the statement, the work, the damage):
   *  limitationStart.ts earlierClaimEvent reads it (site owner, 16 Dec 2026). Absent for every other event. */
  claimBasis?: true;
  /** What the event is to the limitation moment (site owner, 20 Dec 2026): the kind of act or omission the claim is based
   *  on, or "found-out", the day the person says they first found out (limitationStart.ts limitationEventOf, laterStartOf).
   *  Absent for every other event, and on events read before 20 Dec 2026. */
  act?: EventAct;
  /** The story gives the day only roughly ("around May 19"): never the moment for unfinished work (owner, 20 Dec 2026). */
  approximate?: true;
};

/** The event's limitation marks, kept only as the rule reads them: an act from the one list, `approximate` exactly true. */
export function eventMarks(entry: { claimBasis?: unknown; act?: unknown; approximate?: unknown }): Pick<StoryEvent, "claimBasis" | "act" | "approximate"> {
  return {
    ...(entry.claimBasis === true ? { claimBasis: true as const } : {}),
    ...(typeof entry.act === "string" && EVENT_ACTS.includes(entry.act) ? { act: entry.act as EventAct } : {}),
    ...(entry.approximate === true ? { approximate: true as const } : {}),
  };
}

/** A month the story gives without its day, as the reading writes it ("2026-09"). */
const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;
/** Words that say what something means in law, never what happened: a label is a fact, not a finding (s. 3). */
const LAW_WORDS = /\b(?:liab(?:le|ility)|breach(?:ed|es)?|negligen\w*|entitled|illegal\w*|unlawful\w*|fault\w*|wrongful\w*|guilty|owes?|owed|must|should)\b/i;

/** The date as the reading wrote it, as words the date rule reads ("September 2026" for "2026-09"), or "" when it is neither. */
function dateWords(date: string): string {
  if (isRealIsoDate(date)) return date;
  return MONTH.test(date) ? formatForCourt(`${date}-01`, "month") : "";
}

/** Whether a quote writes a day: a full date, or a day and month (dates.ts, the one date reader). */
const writesADay = (quote: string): boolean => findDates(quote).some((date) => date.precision === "day") || findDayMonthWithoutYear(quote).length > 0;

/**
 * The days one of the person's sentences writes, as "MM-DD": a full date, or a day and month with no year (dates.ts, the
 * one date reader); never a month alone, a date that reads two ways, or "10/06". Form 7A's reasons start a new paragraph
 * at a sentence naming a new day (forms/claimReasons.ts).
 */
export function daysWrittenIn(sentence: string): Set<string> {
  const pad = (value: number) => String(value).padStart(2, "0");
  const days = new Set<string>();
  for (const date of findDates(sentence)) if (date.precision === "day" && !date.ambiguous) days.add(date.iso.slice(5));
  for (const date of findDayMonthWithoutYear(sentence)) if (!date.numeric) days.add(`${pad(date.month)}-${pad(date.day)}`);
  return days;
}

/**
 * The sentence with each full day it writes in words written as a court writes it ("August 15 2026" reads "August 15,
 * 2026"); a day with no year, a numeric date and every other word stay as the person wrote them (forms/claimReasons.ts).
 */
export function withCourtDates(sentence: string): string {
  let out = sentence;
  for (const date of findDates(sentence)) {
    if (date.precision !== "day" || date.ambiguous || !/[a-z]/i.test(date.source)) continue;
    out = out.split(date.source).join(formatForCourt(date.iso));
  }
  return out;
}

/**
 * The days a sentence writes (A1b's check, forms/reasonsDraft.ts): each full day as its ISO day ("2026-03-03"), each day
 * written without its year as "MM-DD"; never a month alone, a date that reads two ways, or "10/06".
 */
export function daysWithYearsIn(sentence: string): { full: string[]; noYear: string[] } {
  const pad = (value: number) => String(value).padStart(2, "0");
  return {
    full: [...new Set(findDates(sentence).filter((date) => date.precision === "day" && !date.ambiguous).map((date) => date.iso))],
    noYear: [...new Set(findDayMonthWithoutYear(sentence).filter((date) => !date.numeric).map((date) => `${pad(date.month)}-${pad(date.day)}`))],
  };
}

/**
 * The sentence with each full day as a court writes it (withCourtDates), and each day written without its year given the
 * year of the one confirmed event on that day ("March 3" reads "March 3, 2026" when the case's saved events hold March 3,
 * 2026 and no other March 3; site owner, 23 Dec 2026: "Court-style dates WITH the year, from the confirmed events"). A
 * day no confirmed event holds, or two hold in different years, keeps the words as written.
 */
export function withEventYears(sentence: string, eventDays: readonly string[], unconfirmed?: { allowed: ReadonlySet<string>; writtenNoYear: ReadonlySet<string> }): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  let out = sentence;
  // A year the record does not give is taken off a day the person wrote without one ("March 3, 2026" back to "March 3",
  // when no confirmed event holds March 3, 2026 and the person wrote "March 3"): the day stays, the year is not added.
  if (unconfirmed) {
    for (const date of findDates(out)) {
      if (date.precision !== "day" || date.ambiguous || unconfirmed.allowed.has(date.iso) || !unconfirmed.writtenNoYear.has(date.iso.slice(5))) continue;
      out = out.split(date.source).join(formatForCourt(date.iso).replace(/,\s*\d{4}$/, ""));
    }
  }
  out = withCourtDates(out);
  const found = findDayMonthWithoutYear(out).filter((date) => !date.numeric).sort((a, b) => b.index - a.index);
  for (const date of found) {
    const years = [...new Set(eventDays.filter((day) => isRealIsoDate(day) && day.slice(5) === `${pad(date.month)}-${pad(date.day)}`))];
    if (years.length !== 1) continue;
    out = `${out.slice(0, date.index)}${formatForCourt(years[0])}${out.slice(date.index + date.source.length)}`;
  }
  return out;
}

/** Words that say what something means in law, never what happened (the events' own list): A1b's draft carries none. */
export const lawWordsIn = (text: string): boolean => LAW_WORDS.test(text);

/**
 * Whether the quote writes the day's month and day with no year ("I sent him a demand letter on September 20"), or the
 * month alone ("the patio I built ... in July"), and the story writes its year: a story dates the first thing in full and
 * the rest by month and day (T1, round of 15 Dec 2026: "September 20" is 36 days after "August 15 2026", past the date
 * facts' one-month rule; T2's "in July", with the year "November 13 2026" gives). Read by dates.ts findDayMonthWithoutYear
 * and namesMonthWithoutYear (never "may" the verb, never a name).
 */
export function monthAndDayWritten(day: string, quote: string, story: string): boolean {
  const [year, month, date] = isRealIsoDate(day) ? day.split("-").map(Number) : MONTH.test(day) ? [...day.split("-").map(Number), 0] : [0, 0, 0];
  if (!year) return false;
  const yearWritten = findDates(story).some((found) => found.iso.slice(0, 4) === String(year));
  if (!yearWritten) return false;
  if (!date) return namesMonthWithoutYear(quote, month);
  return findDayMonthWithoutYear(quote).some((found) => !found.numeric && found.month === month && found.day === date);
}

/** The month ("2026-07") a month-only entry's words give ("July 2026", a story event saved as approximate words), or null. */
export function monthKeyOf(words: string | null | undefined): string | null {
  const month = words ? findDates(words).find((found) => found.precision === "month") : undefined;
  return month ? month.iso.slice(0, 7) : null;
}

/** Whether the date is a day (YYYY-MM-DD) and not a month only. */
export const isEventDay = (event: Pick<StoryEvent, "date">): boolean => isRealIsoDate(event.date);

/**
 * Words in a label that state what did not happen or that a day went by ("Payment deadline passed, not paid", "Requested
 * payment date passed without payment"). A label may use one only when its quote says it too (the owner's live test of T5,
 * 24 Dec 2026, item 5: "Never show a fact the story didn't state": "Demand letter payment deadline passed, not paid" was read
 * from "asking them to pay me $8,895 by November 6, 2026").
 */
const STATES_WHAT_DID_NOT_HAPPEN = /\b(?:passed|expired|lapsed|missed|overdue|unpaid|unanswered|without|not|never|no|nothing|none|ignored)\b/i;
const QUOTE_SAYS_IT_DID_NOT_HAPPEN = /\b(?:not|never|no|nothing|none|without|unpaid|unanswered|ignored|refused)\b|n['’]t\b/i;

/**
 * Whether a label states something its quote does not: that a day went by or something did not happen, when the quote says
 * nothing did not happen. T5's "Demand letter payment deadline passed, not paid" from "asking them to pay me $8,895 by
 * November 6, 2026" is dropped (the story never says the day passed unpaid); T1's "Deadline in the demand letter passed, not
 * paid" from "asking for $4,500 by September 30 and he never paid" is kept (round of 18 Dec 2026, E5: the story says it).
 */
export function labelStatesMoreThanQuote(label: string, quote: string): boolean {
  return STATES_WHAT_DID_NOT_HAPPEN.test(label) && !QUOTE_SAYS_IT_DID_NOT_HAPPEN.test(quote);
}

/**
 * A DATE WORKED OUT, NEVER WRITTEN (the owner's live Chrome test of 29 Dec 2026, item 7: "Derived dates are exact or omitted:
 * 'November 2026: Requested payment period passed without payment' (placed before Nov 2)"). The story said "asking them to pay
 * within 15 days. It was signed for on November 4. They never replied": the reading dated the end of the 15 days "November
 * 2026". Whether they count from November 2 or 4 the story does not say, so no day is computed; the event is left out.
 * (1) A label saying a time ran out is an event only on a full day its quote writes (T1's "Deadline in the demand letter
 * passed, not paid" on September 30, from "by September 30 and he never paid", is kept).
 * (2) A month-only event whose quote writes a full day in that same month is a blur of that day, which is its own event
 * already (withStoryDates).
 */
const TIME_RAN_OUT = /\b(?:passed|expired|lapsed|elapsed|went by|ran out|run out)\b/i;
export function dateWorkedOut(day: string, label: string, quote: string, written: boolean): boolean {
  if (TIME_RAN_OUT.test(label) && !(isRealIsoDate(day) && written)) return true;
  if (!MONTH.test(day)) return false;
  const month = Number(day.slice(5, 7));
  const daysWritten = [...findDates(quote).filter((date) => date.precision === "day").map((date) => Number(date.iso.slice(5, 7))),
    ...findDayMonthWithoutYear(quote).filter((found) => !found.numeric).map((found) => found.month)];
  return daysWritten.includes(month);
}

/** Words that put a thing on the day just told ("which I paid that day", "the same day", "that afternoon"). */
const SAME_DAY_WORDS = /\b(?:that|the same) (?:day|morning|afternoon|evening|night)\b/i;
const plainWords = (text: string): string => text.replace(/[‘’‛]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();

/**
 * The day "that day", "the same day" or "that afternoon" in the quote stands for: the last day the story writes before those
 * words, in the same sentence or, back through sentences that write no day, in the same paragraph (the owner's live test of
 * T5, 25 Dec 2026, fix 1: "TEST Capital Towing towed the car ... for $165, which I paid that day." is September 30, 2026, the
 * day of "On Wednesday, September 30, 2026, ... the engine seized", with "My friend ... saw it happen." between them). Null
 * when the paragraph writes no day before the words, when the nearest day written is not a full day with its year (no year is
 * guessed), or when the quote has no such words. Never past a paragraph break. Pure.
 */
export function sameDayOf(quote: string, story: string): string | null {
  const said = plainWords(quote);
  for (const paragraph of story.split(/\n+/)) {
    const lines = sentences(paragraph).map((each) => each.trim()).filter(Boolean);
    for (let at = 0; at < lines.length; at += 1) {
      const line = plainWords(lines[at]);
      if (!said.includes(line) && !line.includes(said)) continue;
      const day = relativeDayAt(lines, at) ?? ownActDayAt(lines, at);
      if (day) return day;
    }
  }
  return null;
}

/**
 * Since 1 Jan 2027 (site owner, items 5 and B3: "'that day'/'the same day'/'the next day' take the date from the previous
 * dated sentence in the story"; "'I took photos' ... get their dates and become events"), sameDayOf also gives:
 *   - "the next day" / "the following day" / "the day after": the day after the last day written before the words;
 *   - the person's own act in a sentence that writes no day ("I paid by credit card and wrote on the invoice ...", "I took
 *     photos."), straight after a sentence in the same paragraph that has a day (written, or stood for by "that day" / "the next
 *     day"): that sentence's day. M-1: "That day they charged me $2,490.00 ..." (September 12), then "I paid by credit card ...";
 *     "On September 13, 2026, I unpacked ...", then "I took photos.". Never an act the sentence says did not happen or happened
 *     again and again ("I never heard back", "I asked him many times") or sums up others (T4: "I paid $8,400 in total."), and never a sentence that writes a day of its own.
 */
const NEXT_DAY_WORDS = /\b(?:the next|the following) (?:day|morning|afternoon|evening|night)\b|\bthe day after\b(?!\s+(?:the|that|my|his|her|their|our|we|he|she|they|I)\b)/i;
const OWN_ACT = /^\s*(?:(?:then|and|so|also),?\s+)?I\s+(?:\w+ly\s+)?(?:\w+ed|took|paid|wrote|sent|bought|went|gave|made|saw|told|got|found|called|met|left|kept|put|said|spoke|brought|came|drove|ran|heard|lost|sold|spent|tore|broke|fell|hit|hurt|felt|began|showed|threw|caught|chose|rode|won|woke)\b/i;
const NOT_ONE_ACT = /\b(?:not|never|no longer|many times|several times|repeatedly|every|always|often|again|in total|altogether|in all|total)\b|n['’]t\b/i;
/** Words placing the act at another time than the sentence before ("the day after the move", "two weeks later"). */
const OTHER_TIME = /\b(?:the day (?:after|before)|later|earlier|afterwards|after|before|since|until|ago|days?|weeks?|months?|years?|tomorrow|yesterday|tonight|morning|afternoon|evening|night)\b/i;

/** The last full day (with its year) the text writes; null when it writes none, or a day without its year comes after it. */
function lastFullDayIn(text: string): { iso: string | null; writes: boolean } {
  const days = findDates(text).filter((date) => date.precision === "day" && isRealIsoDate(date.iso));
  const noYear = findDayMonthWithoutYear(text).filter((found) => !days.some((day) => day.source.includes(found.source)));
  if (!days.length && !noYear.length) return { iso: null, writes: false };
  const last = days.map((date) => ({ iso: date.iso, index: text.lastIndexOf(date.source) })).sort((a, b) => b.index - a.index)[0];
  const lastNoYear = noYear.reduce((most, found) => Math.max(most, found.index), -1);
  return { iso: last && last.index > lastNoYear ? last.iso : null, writes: true };
}

function dayAfter(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}

/** "That day" / "the same day" / "the next day" in the sentence at `at`: the day it stands for, or null. */
function relativeDayAt(lines: readonly string[], at: number): string | null {
  const same = SAME_DAY_WORDS.exec(lines[at]);
  const next = NEXT_DAY_WORDS.exec(lines[at]);
  const words = same && next ? (same.index <= next.index ? same : next) : same ?? next;
  if (!words) return null;
  for (const text of [lines[at].slice(0, words.index), ...lines.slice(0, at).reverse()]) {
    const found = lastFullDayIn(text);
    if (!found.writes) continue;
    return found.iso ? (words === next ? dayAfter(found.iso) : found.iso) : null;
  }
  return null;
}

/** The person's own act in a sentence writing no day, straight after a sentence with a day: that day, or null. */
function ownActDayAt(lines: readonly string[], at: number): string | null {
  const line = lines[at];
  if (at === 0 || !OWN_ACT.test(line) || NOT_ONE_ACT.test(line) || OTHER_TIME.test(line) || lastFullDayIn(line).writes || findDates(line).length) return null;
  const before = lastFullDayIn(lines[at - 1]);
  return before.writes ? before.iso : relativeDayAt(lines, at - 1);
}

/**
 * THE SENTENCE THAT WRITES AN EVENT'S DAY (site owner, 31 Dec 2026, story-proof rule 1). A quote may be up to three sentences
 * (understandCase.ts withSentenceQuotes); an event is judged on the one that writes its day, or dates it by "that day" /
 * "the same day" (sameDayOf), never on its neighbours: reg6's T4 "Deadline to pay passed without reply" on September 18 took
 * its "never" from "He never replied", two sentences after the demand's "by September 18, 2026". The whole quote when no one
 * sentence writes the day. Pure.
 */
export function daySentenceOf(day: string, quote: string, story: string): string {
  const parts = sentences(quote).map((each) => each.trim()).filter(Boolean);
  return parts.find((part) => (isRealIsoDate(day) && (dateWrittenIn(part, day) || sameDayOf(part, story) === day)) || monthAndDayWritten(day, part, story)) ?? quote;
}

/** Words of the person's own demand, and words saying it was not met (with "no later than" taken out first). */
const OWN_DEMAND = /\b(?:demand(?:ed|s|ing)?|asking|asked|requesting|requested|requests?)\b/i;
const SAYS_NOT_MET = /\b(?:never|not|nothing|none|no)\b|n['’]t\b|\bunpaid\b/i;
/**
 * Whether the day is only the day the person's own demand asked to be paid by, in the sentence that writes it ("asking them to
 * pay me $8,895 by November 6, 2026"): not an event (site owner, 31 Dec 2026; reg6 R12, T5's "Nov 6 ... asking them to pay"
 * and T4's "Requested deadline to pay $7,150" on September 18). Unless that same sentence says it was not met: T1's "asking
 * for $4,500 by September 30 and he never paid" is an event (round of 18 Dec 2026, E5). A due day the other side promised
 * ("promising to repay ... by July 31") is not a demand (obligationDates.ts marks it). Pure.
 */
export function demandPayByDay(day: string, sentence: string): boolean {
  if (!isRealIsoDate(day) || !OWN_DEMAND.test(sentence) || SAYS_NOT_MET.test(sentence.replace(/\bno later than\b/gi, ""))) return false;
  const [, month, date] = day.split("-").map(Number);
  const name = MONTH_WORDS_EN[month - 1];
  return new RegExp(`\\b(?:by|before|no later than|until)\\s+(?:\\p{L}+day,?\\s+)?(?:${name}|${name.slice(0, 3)}\\.?)\\s+${date}\\b`, "iu").test(sentence);
}

/**
 * The reading's events kept against the story, in date order, once each (same date and label). Pure.
 *
 * Only what the story states (the owner's live test of T5, 24 Dec 2026, item 5): the event's day is written in its quote, or
 * is the day its "that day" stands for (sameDayOf, 25 Dec 2026, fix 1) (a
 * day "worked out" from it, "the day before", is never an event; every day the story writes is an event already, withStoryDates),
 * and its label states nothing its quote does not (labelStatesMoreThanQuote).
 *
 * An act mark is never lost with its event (item 2): an event dropped for its label (T5, paid run 51633902872: "Brake job and
 * additional work completed", marked work-done, shares no word with "When I picked up the car on Wednesday, September 16, 2026,
 * they charged me $2,140 including HST.") gives its mark to the kept event with the same day and quote that has none, so the
 * deadline still names the event it counts from.
 */
export function checkedEvents(events: unknown, story: string): StoryEvent[] {
  const text = story.trim();
  if (!text || !Array.isArray(events)) return [];
  const kept: StoryEvent[] = [];
  const droppedMarks: { date: string; quote: string; marks: ReturnType<typeof eventMarks> }[] = [];
  for (const entry of events) {
    const { date, label, quote } = (entry ?? {}) as Record<string, unknown>;
    if (typeof date !== "string" || typeof label !== "string" || typeof quote !== "string") continue;
    const day = date.trim();
    const words = label.trim().replace(/\s+/g, " ").replace(/[.;:]+$/, "");
    const said = quote.trim();
    const count = words.split(" ").length;
    const marks = eventMarks((entry ?? {}) as Record<string, unknown>);
    const drop = () => { if (marks.act || marks.claimBasis) droppedMarks.push({ date: day, quote: said, marks }); };
    if (!dateWords(day) || count < 2 || count > 8 || LAW_WORDS.test(words)) { drop(); continue; }
    if (!quoteInStory(said, text) || !sharesWordWith(words, said) || labelStatesMoreThanQuote(words, said)) { drop(); continue; }
    // The day is one the quote writes ("On September 5" is never September 7), or the day its "that day" stands for
    // (sameDayOf), never one worked out from it.
    const written = monthAndDayWritten(day, said, text) || (isRealIsoDate(day) && (dateWrittenIn(said, day) || sameDayOf(said, text) === day));
    if (!written) continue;
    if (dateWorkedOut(day, words, said, written)) { drop(); continue; }
    // Judged on the one sentence that writes the day (daySentenceOf): never the day the person's own demand asked to be paid
    // by (demandPayByDay), and no "not", "never" or "passed" its sentence does not say (site owner, 31 Dec 2026).
    const daySentence = daySentenceOf(day, said, text);
    if (demandPayByDay(day, daySentence) || labelStatesMoreThanQuote(words, daySentence)) { drop(); continue; }
    if (kept.some((event) => event.date === day && event.label.toLowerCase() === words.toLowerCase())) continue;
    kept.push({ date: day, label: words.charAt(0).toUpperCase() + words.slice(1), quote: said, ...marks });
  }
  const same = (a: string, b: string) => a.replace(/\s+/g, " ").trim().toLowerCase() === b.replace(/\s+/g, " ").trim().toLowerCase();
  for (const { date, quote, marks } of droppedMarks) {
    const heir = kept.find((event) => event.date === date && same(event.quote, quote) && !event.act && !event.claimBasis);
    if (heir) Object.assign(heir, marks);
  }
  // One fact is one event (site owner, 30 Dec 2026, R11): two kept events that are the same fact become one, both labels kept.
  const one: StoryEvent[] = [];
  for (const event of kept) {
    const twin = one.findIndex((other) => sameEventFact(other, event) && !(other.act && event.act && other.act !== event.act));
    if (twin >= 0) one[twin] = joinedEvent(one[twin], event);
    else one.push(event);
  }
  // In order: a month before the days in it, then by day (a stable sort keeps the story's order within a date).
  return one.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * ONE FACT IS ONE EVENT (site owner, 30 Dec 2026, R11: "a fact may appear once in each role ... It must never appear twice in
 * the same list ... S3's windstorm and Environment Canada wind warning (same day, same fact) become one event").
 *
 * Two of the story's events are one fact when they hold the same day, the same story words, and labels naming the same thing:
 * a word of four letters or more, written in lower case in the story's words (so never a person's or a company's name), that
 * one label holds and the other holds or begins ("wind" and "windstorm"). Never when either label is about money (a figure,
 * paid, charged): the work and the payment for it are two facts (T5's "Engine replacement completed" and "Paid $6,850 for
 * replacement engine", one sentence). The same label on the same day is one fact too. Every saved reading was run through
 * it (12 stories, 35 readings): it joins S3's windstorm and wind warning and nothing else. Pure; states no law.
 */
const MONEY_LABEL = /[$\d]|\b(?:paid|pay|pays|payment|charged?|cost|costs|refund\w*|deposit)\b/i;
const NOT_A_THING = new Set(["that", "this", "with", "from", "into", "onto", "about", "after", "before", "their", "there", "they", "them", "were", "have", "been", "said", "says", "night", "morning", "afternoon", "evening", "today"]);
/** Whether the story's words write `word` (letters a to z only) in lower case, as a whole word. */
const writtenInLowerCase = (word: string, quote: string): boolean => /^[a-z]+$/.test(word) && new RegExp(`(?:^|[^A-Za-z])${word}(?=[^A-Za-z]|$)`).test(quote);
function thingWordsOf(label: string, quote: string): string[] {
  return label.toLowerCase().replace(/[^a-z\s]+/g, " ").split(/\s+/)
    .filter((word) => word.length >= 4 && !NOT_A_THING.has(word) && writtenInLowerCase(word, quote));
}
export function sameEventFact(a: Pick<StoryEvent, "date" | "label" | "quote">, b: Pick<StoryEvent, "date" | "label" | "quote">): boolean {
  if (a.date !== b.date) return false;
  const plain = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();
  if (plain(a.label) === plain(b.label)) return true;
  if (plain(a.quote) !== plain(b.quote) || MONEY_LABEL.test(a.label) || MONEY_LABEL.test(b.label)) return false;
  const mine = thingWordsOf(a.label, a.quote);
  const theirs = thingWordsOf(b.label, b.quote);
  return mine.some((word) => theirs.some((other) => word === other || word.startsWith(other) || other.startsWith(word)));
}

/** Two events that are one fact, as one: both labels, in the order the story tells them ("Severe windstorm that night;
 *  Environment Canada issued a wind warning"), the second starting in lower case where the story writes its first word so;
 *  the first's quote; each limitation mark either holds. */
function joinedEvent(a: StoryEvent, b: StoryEvent): StoryEvent {
  const told = a.quote.toLowerCase();
  const at = (event: StoryEvent) => Math.min(...thingWordsOf(event.label, event.quote).map((word) => told.indexOf(word)).filter((index) => index >= 0), Infinity);
  const [first, second] = at(b) < at(a) ? [b, a] : [a, b];
  const lead = second.label.split(/\s+/)[0] ?? "";
  const secondWords = lead !== lead.toLowerCase() && writtenInLowerCase(lead.toLowerCase(), a.quote) ? lead.toLowerCase() + second.label.slice(lead.length) : second.label;
  return {
    date: a.date,
    quote: a.quote,
    label: `${first.label}; ${secondWords}`,
    ...(a.act ?? b.act ? { act: a.act ?? b.act } : {}),
    ...(a.claimBasis || b.claimBasis ? { claimBasis: true as const } : {}),
    ...(a.approximate && b.approximate ? { approximate: true as const } : {}),
  };
}

/**
 * EVERY DAY THE STORY WRITES IS AN EVENT (build spec s. 3, site owner, 22 Dec 2026: code reads dates first; "every date as its
 * own event, including due dates, finish dates, deadlines in letters, and dated messages"). F-1's real readings gave no event
 * for "They paid nothing by July 31, 2026" (the day the money was due) or "On Tuesday, August 4, 2026, Brandon texted me",
 * so neither reached page 2, the Timeline or the Chronology. A full day the story writes that no event the reading gave
 * holds is added by code: its quote the whole sentence (a sentence that writes it first, before any other day, when there is
 * one), its label the person's own words beside it (after "On <day>," up to the clause's end, else the clause before the
 * day, without the "by", "on" or "in" that leads into it; at most 12 words, never ending on "on", "and" or the like). It carries no limitation mark (act): that is
 * the reading's to give. Pure; states no law.
 */
const LEADS_INTO_DAY = /\s+(?:on|by|in|at|dated|until|before|from|of)\s*$/i;
/** Words a label never ends on: one that leads into the next words ("... for my wedding on", "... double-booked and"). */
const OPEN_END = /\s+(?:on|by|in|at|dated|until|before|from|of|and|or|but|so|that|to|for|the|a|an)$/i;
/** A clause ends at a comma, colon or semicolon followed by a space ("$2,400" is one figure). */
const CLAUSE_END = /[,;:](?=\s)|\s+-\s+/;
const MOST_LABEL_WORDS = 12;
function labelBesideDay(sentence: string, source: string): string {
  const at = sentence.indexOf(source);
  const lead = sentence.slice(0, at);
  const after = sentence.slice(at + source.length).replace(/^[\s,]+/, "").split(CLAUSE_END)[0] ?? "";
  const before = (lead.split(CLAUSE_END).pop() ?? "").replace(/^\s*\d{4}\b/, "").replace(/^\s*(?:and|but|so|then|which|that|because|when|after|while)\s+/i, "").replace(LEADS_INTO_DAY, "").trim();
  const opensWithDay = /^\s*(?:On\s+)?(?:\p{L}+,\s*)?$/u.test(lead);
  const words = (opensWithDay || !before ? after : before).replace(/[.!?'"‘’“”]+$/g, "").trim().split(/\s+/).filter(Boolean);
  let label = (opensWithDay || !before ? words.slice(0, MOST_LABEL_WORDS) : words.slice(-MOST_LABEL_WORDS)).join(" ");
  while (OPEN_END.test(label)) label = label.replace(OPEN_END, "");
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : "";
}

export function withStoryDates(events: readonly StoryEvent[], story: string): StoryEvent[] {
  const written = new Map<string, { sentence: string; source: string; first: boolean }[]>();
  for (const sentence of sentences(story ?? "").map((each) => each.trim())) {
    const days = findDates(sentence).filter((date) => date.precision === "day" && isRealIsoDate(date.iso));
    days.forEach((date, at) => written.set(date.iso, [...(written.get(date.iso) ?? []), { sentence, source: date.source, first: at === 0 }]));
  }
  const added: StoryEvent[] = [];
  for (const [day, all] of written) {
    if (events.some((event) => event.date === day)) continue;
    // Never a day only the person's own demand asked to be paid by (demandPayByDay; site owner, 31 Dec 2026: reg6's T5 "Nov 6:
    // By email and by registered mail asking them to pay me $8,895" was this code's label for the demand's pay-by day).
    const places = all.filter((each) => !demandPayByDay(day, each.sentence));
    if (!places.length) continue;
    const place = places.find((each) => each.first) ?? places[0];
    const label = labelBesideDay(place.sentence, place.source);
    if (label) added.push({ date: day, label, quote: place.sentence });
  }
  return withSameDayEvents([...events, ...added], story).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * A FIRST-PERSON SENTENCE DATED BY "THAT DAY" OR "THE SAME DAY" IS AN EVENT ON THAT DAY, dated by code (sameDayOf), when the
 * reading gave none for it (site owner, 31 Dec 2026, story-proof rule 1; reg6 R24: T4's "I texted Daniel the same day with
 * photos." had no event; T5's "... for $165, which I paid that day."). Its label is the sentence's own words: the clause the
 * person is in, without "that day" / "the same day" and its "I" ("Texted Daniel with photos"); when that leaves one word, the
 * sentence's figure is added ("Paid $165"). A sentence some event already quotes on that day is left as it is. Pure.
 */
const FIRST_PERSON = /\bI\b/;
export function withSameDayEvents(events: readonly StoryEvent[], story: string): StoryEvent[] {
  const added: StoryEvent[] = [];
  for (const sentence of sentences(story ?? "").map((each) => each.trim())) {
    if (!FIRST_PERSON.test(sentence)) continue;
    const day = sameDayOf(sentence, story);
    if (!day) continue;
    const said = plainWords(sentence);
    if ([...events, ...added].some((event) => event.date === day && plainWords(event.quote).includes(said))) continue;
    const label = sameDayLabel(sentence);
    if (label.split(" ").length >= 2) added.push({ date: day, label, quote: sentence });
  }
  return [...events, ...added];
}
function sameDayLabel(sentence: string): string {
  const clauses = sentence.replace(/[.!?'"‘’“”]+$/g, "").split(CLAUSE_END).map((each) => each.trim()).filter(Boolean);
  const clause = clauses.find((each) => FIRST_PERSON.test(each) && (SAME_DAY_WORDS.test(each) || NEXT_DAY_WORDS.test(each))) ?? clauses.find((each) => FIRST_PERSON.test(each)) ?? "";
  const words = clause.replace(SAME_DAY_WORDS, " ").replace(NEXT_DAY_WORDS, " ").replace(/^\s*(?:and|but|so|then|which|that|because|when|after|while)\s+/i, "").replace(/^\s*I\s+/, "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean).slice(0, MOST_LABEL_WORDS);
  // A long clause of two acts is named by its first ("I paid by credit card and wrote on the invoice that I paid under
  // protest." is "Paid by credit card"), within the eight words a reading's label may have (checkedEvents).
  const and = words.findIndex((word, at) => at >= 2 && word.toLowerCase() === "and");
  let label = (words.length > 8 && and > 0 ? words.slice(0, and) : words).join(" ");
  while (OPEN_END.test(label)) label = label.replace(OPEN_END, "");
  const figure = dollarFiguresIn(sentence)[0]?.text.trim();
  if (label && label.split(" ").length < 2 && figure) label = `${label} ${figure}`;
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : "";
}

/** The words the quote writes the event's day in ("September 5", "August 15 2026"), else the day in the court's words. */
function dayWordsOf(event: StoryEvent): string {
  const [, month, date] = event.date.split("-").map(Number);
  const full = findDates(event.quote).find((found) => found.precision === "day" && found.iso === event.date);
  const partial = findDayMonthWithoutYear(event.quote).find((found) => !found.numeric && found.month === month && found.day === date);
  return (full?.source ?? partial?.source ?? formatForCourt(event.date)).trim();
}

/** The event's date as a person reads it on a screen (dates.ts formatForPerson: a weekday with a day, a month as itself). */
export const eventDateShown = (event: Pick<StoryEvent, "date">): string =>
  isEventDay(event) ? formatForPerson(event.date) : formatForPerson(`${event.date}-01`, "month");

/**
 * The request that saves one confirmed event to the case's events list (POST /api/cases/events): "Something else that
 * happened" (caseEventTypes.ts other-user-described, the one type that is no procedural step), its label as the title, the
 * day as a picked date with the words the quote writes it in (a month as the words it is, approximate), and the story's
 * words as its basis.
 *
 * A day always carries its words: the table refuses a picked date without them (supabase/migrations/
 * 20260913120000_add_case_events.sql, case_events_occurred_raw_present). The first live run of C4 (49852803678) saved T2's
 * months and none of T1's days for want of them.
 */
export function savedEventRequest(caseId: string, event: StoryEvent): Record<string, unknown> {
  const day = isEventDay(event);
  return {
    caseId,
    eventType: "other-user-described",
    title: event.label,
    ...(day ? { occurredAtNormalized: event.date, occurredAtRaw: dayWordsOf(event) } : { occurredAtRaw: formatForCourt(`${event.date}-01`, "month") }),
    dateCertainty: day ? "exact" : "approximate",
    source: "confirmed-from-narrative",
    narrativeBasis: event.quote,
  };
}

/** One event's key on the case (its date and label as read): where the person's change or removal of it is kept. */
export const storyEventKey = (event: Pick<StoryEvent, "date" | "label">): string => `${event.date}|${event.label}`;

/** An event's date the person may give: a real day (YYYY-MM-DD) or a month (YYYY-MM). */
export const isEventDate = (date: string): boolean => isRealIsoDate(date) || /^\d{4}-(0[1-9]|1[0-2])$/.test(date);

/** One event as the person left it on page 2: its key (as read), its date and label (theirs if changed), its story words. */
export type EventAsLeft = StoryEvent & { key: string };

/**
 * The story's events as the person left them on "Your case, together" (site owner, 16 Dec 2026: each row has Change and
 * Remove, and "Yes, this is right" saves them with everything else): the removed ones dropped, a changed date or label
 * the person's (a date that is not a real day or month, or empty words, is ignored), in date order.
 */
export function eventsAsLeft(read: readonly StoryEvent[] | undefined, changed: unknown, removed: unknown): EventAsLeft[] {
  const gone = new Set(Array.isArray(removed) ? removed.filter((key): key is string => typeof key === "string") : []);
  const changes = changed && typeof changed === "object" && !Array.isArray(changed) ? (changed as Record<string, { date?: unknown; label?: unknown }>) : {};
  return (read ?? [])
    .map((event) => {
      const key = storyEventKey(event);
      const change = changes[key] ?? {};
      const date = typeof change.date === "string" && isEventDate(change.date) ? change.date : event.date;
      const label = typeof change.label === "string" && change.label.trim() ? change.label.trim() : event.label;
      // The reading's marks of the act the claim is based on stay with the event (countedFrom.ts names it and its later start).
      return { key, date, label, quote: event.quote, ...eventMarks(event) };
    })
    .filter((event) => !gone.has(event.key))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Whether the case's events list already holds this event (a saved row with its title and its story words): never saved twice. */
export function eventAlreadySaved(event: StoryEvent, rows: readonly { title?: unknown; narrative_basis?: unknown }[]): boolean {
  const same = (a: unknown, b: string) => typeof a === "string" && a.trim().toLowerCase() === b.trim().toLowerCase();
  return rows.some((row) => same(row.title, event.label) && same(row.narrative_basis, event.quote));
}
