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
import { formatForCourt, formatForPerson, isRealIsoDate } from "../dates";
import { dateWrittenIn, eventDateRead, quoteInStory, sharesWordWith } from "./readingStated";

export type StoryEvent = {
  /** YYYY-MM-DD, or YYYY-MM when the story gives the month only. */
  date: string;
  /** What happened, in 2 to 8 plain words. */
  label: string;
  /** The story's own words it was read from. */
  quote: string;
};

/** A month the story gives without its day, as the reading writes it ("2026-09"). */
const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;
/** Words that say what something means in law, never what happened: a label is a fact, not a finding (s. 3). */
const LAW_WORDS = /\b(?:liab(?:le|ility)|breach(?:ed|es)?|negligen\w*|entitled|illegal\w*|unlawful\w*|fault\w*|wrongful\w*|guilty|owes?|owed|must|should)\b/i;

/** The date as the reading wrote it, as words the date rule reads ("September 2026" for "2026-09"), or "" when it is neither. */
function dateWords(date: string): string {
  if (isRealIsoDate(date)) return date;
  return MONTH.test(date) ? formatForCourt(`${date}-01`, "month") : "";
}

/** A quote that writes a day: a month's name with a day ("September 5", "Sept. 20") or a day in numbers. */
const WRITES_A_DAY = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/i;

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * Whether the quote writes the day's month and day with no year ("I sent him a demand letter on September 20"), and the
 * story writes its year: a story dates the first thing in full and the rest by month and day (T1, round of 15 Dec 2026:
 * "September 20" is 36 days after "August 15 2026", past the date facts' one-month rule).
 */
// A month with no day the same way: "the patio I built ... in July cracked by the end of September" (T2), the year
// "November 13 2026" gives.
function monthAndDayWritten(day: string, quote: string, story: string): boolean {
  const [year, month, date] = isRealIsoDate(day) ? day.split("-").map(Number) : MONTH.test(day) ? [...day.split("-").map(Number), 0] : [0, 0, 0];
  if (!year) return false;
  const name = MONTH_NAMES[month - 1];
  const dayWords = date ? `\\s+${date}(?:st|nd|rd|th)?\\b` : "\\b(?!\\s+\\d)";
  // "May" only as the month's name, never the verb ("I may have to sue"): written with its capital.
  // A short name ("Sept.", "Mar") only with its day: alone it is a word ("mar", "jan").
  const names = date ? `${name}|${name.slice(0, 3)}t?\\.?` : name;
  const written = new RegExp(`\\b(?:${names})${dayWords}(?!\\s*,?\\s*\\d{4})`, name === "May" ? "" : "i");
  return written.test(quote) && new RegExp(`\\b${year}\\b`).test(story);
}

/** Whether the date is a day (YYYY-MM-DD) and not a month only. */
export const isEventDay = (event: Pick<StoryEvent, "date">): boolean => isRealIsoDate(event.date);

/** The reading's events kept against the story, in date order, once each (same date and label). Pure. */
export function checkedEvents(events: unknown, story: string): StoryEvent[] {
  const text = story.trim();
  if (!text || !Array.isArray(events)) return [];
  const kept: StoryEvent[] = [];
  for (const entry of events) {
    const { date, label, quote } = (entry ?? {}) as Record<string, unknown>;
    if (typeof date !== "string" || typeof label !== "string" || typeof quote !== "string") continue;
    const day = date.trim();
    const words = label.trim().replace(/\s+/g, " ").replace(/[.;:]+$/, "");
    const said = quote.trim();
    const count = words.split(" ").length;
    if (!dateWords(day) || count < 2 || count > 8 || LAW_WORDS.test(words)) continue;
    if (!quoteInStory(said, text) || !sharesWordWith(words, said)) continue;
    // A quote that writes a day gives that day and no other ("On September 5" is never September 7): the worked-out rule
    // ("the day before") is for a quote that writes none.
    const written = monthAndDayWritten(day, said, text) || (isRealIsoDate(day) && dateWrittenIn(said, day));
    if (!written && (WRITES_A_DAY.test(said) || !eventDateRead(dateWords(day), said, text))) continue;
    if (kept.some((event) => event.date === day && event.label.toLowerCase() === words.toLowerCase())) continue;
    kept.push({ date: day, label: words.charAt(0).toUpperCase() + words.slice(1), quote: said });
  }
  // In order: a month before the days in it, then by day (a stable sort keeps the story's order within a date).
  return kept.sort((a, b) => a.date.localeCompare(b.date));
}

/** The event's date as a person reads it on a screen (dates.ts formatForPerson: a weekday with a day, a month as itself). */
export const eventDateShown = (event: Pick<StoryEvent, "date">): string =>
  isEventDay(event) ? formatForPerson(event.date) : formatForPerson(`${event.date}-01`, "month");

/**
 * The request that saves one confirmed event to the case's events list (POST /api/cases/events): "Something else that
 * happened" (caseEventTypes.ts other-user-described, the one type that is no procedural step), its label as the title, the
 * day as a picked date (a month as the words it is, approximate), and the story's words as its basis.
 */
export function savedEventRequest(caseId: string, event: StoryEvent): Record<string, unknown> {
  const day = isEventDay(event);
  return {
    caseId,
    eventType: "other-user-described",
    title: event.label,
    ...(day ? { occurredAtNormalized: event.date } : { occurredAtRaw: formatForCourt(`${event.date}-01`, "month") }),
    dateCertainty: day ? "exact" : "approximate",
    source: "confirmed-from-narrative",
    narrativeBasis: event.quote,
  };
}

/** Whether the case's events list already holds this event (a saved row with its title and its story words): never saved twice. */
export function eventAlreadySaved(event: StoryEvent, rows: readonly { title?: unknown; narrative_basis?: unknown }[]): boolean {
  const same = (a: unknown, b: string) => typeof a === "string" && a.trim().toLowerCase() === b.trim().toLowerCase();
  return rows.some((row) => same(row.title, event.label) && same(row.narrative_basis, event.quote));
}
