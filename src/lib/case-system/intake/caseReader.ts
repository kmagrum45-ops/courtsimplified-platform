/**
 * THE CASE READER (master plan Phase 3, 2026-10-08): the AI reads everything
 * the person has written about their case and reports what it says, the way a
 * person reading it would -- and code checks every word of the report before
 * anything uses it.
 *
 * WHY. Site owner, 2026-10-08: "if it was you doing the intake, you would
 * understand someone's basic story and ask the right questions ... mine
 * sounds stupid and unless it gets exact phrases, it screws up." Until now the
 * site read a story with fixed phrase lists ("noted in default", "we were
 * never married", "November 20") and missed anything said another way. The
 * reader understands language; code still owns the law, the arithmetic and
 * the guardrails:
 *
 *   - Every item carries a quote, and the quote must be the PERSON's own
 *     words (the story or their answers -- never our questions), found word
 *     for word. No quote, no item.
 *   - It reports only from fixed lists: the procedural events below, the
 *     site's own date questions, a side, an amount. Code turns those into a
 *     step, a form and a deadline; the reader never names a rule or a form.
 *   - A date's year is kept ONLY if the year is in the quote. Otherwise the
 *     year is null, and the card asks the person which year it was. The
 *     reader cannot guess a year: the check removes it.
 *   - Nothing is applied: the step is suggested, the dates are offered, and
 *     the person confirms (CLAUDE.md s. 4). Nothing grades the case (s. 3).
 *
 * Behind its own switch (CASE_READER=on), off until it has been tested on
 * the walkthrough. With the switch off, or when the call fails, the site
 * behaves exactly as before (the phrase lists stay as the fallback).
 *
 * Pure (no network): the types, the check, and the mapping to steps and date
 * offers, safe for the page to import. The model call is caseReaderModel.ts.
 * Tested offline by test:case-reader (validator and step mapping, with stub
 * model output).
 */

import { dateMentionsIn, yearChoices } from "../dates";
import { isUpcomingDateQuestion } from "../casePosition";
import { isDateQuestionId } from "../casePosition";
import { findStage, type StagePathway } from "../stage-map/stageMap";
import { stepAndQuoteNamedInStory } from "../stage-map/suggestedStep";
import { aiSideOf } from "../caseFile/side";

/** Procedural events a person can describe. Code maps each to a step; the reader only recognises them. */
export const CASE_EVENTS = {
  "thinking-of-suing": "They want to take someone to court and nothing has been filed yet.",
  "claim-filed-not-served": "They filed (started) a claim but it has not been served on the other side yet.",
  "claim-served-on-other-side": "They brought the claim and it has been served on (delivered to) the other side.",
  "served-with-claim": "They were served with (handed, mailed, given) a claim or lawsuit against them.",
  "served-with-application": "Family: they were served with an application started by the other person.",
  "noted-in-default": "They were noted in default (the court recorded that they did not defend in time).",
  "default-judgment-against-them": "A default judgment has been made against them.",
  "other-side-noted-in-default": "They are the claimant and the other side was noted in default.",
  "defence-filed": "A defence (or a family answer) has been filed in their case.",
  "served-with-defendants-claim": "They brought a Small Claims case and were served with a defendant's claim against them.",
  "served-with-counterclaim": "They brought a civil case and were served with a defence and counterclaim.",
  "settlement-conference-scheduled": "A settlement conference date has been set.",
  "case-conference-scheduled": "Family: a case conference date has been set.",
  "trial-scheduled": "A trial date has been set.",
  "motion-scheduled": "A motion is scheduled (someone asked the court for an order in the existing case).",
  "served-with-summary-judgment-motion": "Civil: they were served with a motion for summary judgment.",
  "wants-to-change-final-order": "Family: they want to change a final order or support agreement.",
  "served-with-motion-to-change": "Family: they were served with a motion to change a final order.",
  "judgment-obtained-unpaid": "They won (have a judgment or order) and it has not been paid.",
  "support-order-not-paid": "Family: a support order is not being paid.",
  "judgment-against-them": "A judgment was given against them after a hearing or trial.",
} as const;

export type CaseEvent = keyof typeof CASE_EVENTS;

export type Quoted<T> = { value: T; quote: string };

export type ReadDate = {
  questionId: string;
  /** "YYYY-MM-DD" when the year is in the quote; otherwise null (the card asks for it). */
  date: string | null;
  month: number;
  day: number;
  quote: string;
};

export type CasePicture = {
  side: Quoted<"bringing" | "responding"> | null;
  events: Quoted<CaseEvent>[];
  dates: ReadDate[];
  amount: Quoted<number> | null;
  otherParty: Quoted<string> | null;
  married: Quoted<"yes" | "no"> | null;
  childTogether: Quoted<"yes" | "no"> | null;
};

export const EMPTY_PICTURE: CasePicture = {
  side: null,
  events: [],
  dates: [],
  amount: null,
  otherParty: null,
  married: null,
  childTogether: null,
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

const isQuote = (value: unknown, words: string): value is string => {
  if (typeof value !== "string") return false;
  const quote = normalize(value);
  return quote.length >= 3 && words.includes(quote);
};

/**
 * The code-side check. Pure, so it runs offline. Everything that fails a
 * check is dropped, never repaired, so a dropped item means the site asks.
 */
export function validateCasePicture(raw: unknown, personsWords: string): CasePicture {
  const words = normalize(personsWords);
  const picture: CasePicture = { ...EMPTY_PICTURE, events: [], dates: [] };
  if (!raw || typeof raw !== "object") return picture;
  const input = raw as Record<string, unknown>;
  const record = (value: unknown) => (value && typeof value === "object" ? (value as Record<string, unknown>) : null);

  const side = record(input.side);
  const readSide = side ? aiSideOf(side.value) : null;
  if (side && readSide && isQuote(side.quote, words)) {
    picture.side = { value: readSide, quote: String(side.quote).trim() };
  }

  if (Array.isArray(input.events)) {
    const seen = new Set<string>();
    for (const item of input.events) {
      const event = record(item);
      if (!event || typeof event.value !== "string" || !(event.value in CASE_EVENTS) || seen.has(event.value)) continue;
      if (!isQuote(event.quote, words)) continue;
      seen.add(event.value);
      picture.events.push({ value: event.value as CaseEvent, quote: String(event.quote).trim() });
    }
  }

  if (Array.isArray(input.dates)) {
    const seen = new Set<string>();
    for (const item of input.dates) {
      const date = record(item);
      if (!date || typeof date.questionId !== "string" || !isDateQuestionId(date.questionId) || seen.has(date.questionId)) continue;
      const month = Number(date.month);
      const day = Number(date.day);
      if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day) || day < 1 || day > 31) continue;
      if (!isQuote(date.quote, words)) continue;
      const quote = String(date.quote).trim();
      // The quote is read by the shared reader (dates.ts), and the model's month and day
      // must be a date the person wrote there: a day that exists, the month in words or
      // ISO or all numbers with one reading ("03/15/2026"; a two-reading "10/06/2026" is
      // asked, never settled by the model: dates.ts oneReadingDay), and the
      // year only when the person wrote it (step 1 reviewer: "In October 2026 I paid $6"
      // read as October 6, and "February 30 2026" was offered).
      const written = dateMentionsIn(quote).find((mention) => mention.month === month && mention.day === day);
      if (!written) continue;
      const iso = written.iso;
      seen.add(date.questionId);
      picture.dates.push({ questionId: date.questionId, date: iso, month, day, quote });
    }
  }

  const amount = record(input.amount);
  if (amount && typeof amount.value === "number" && amount.value > 0 && amount.value < 100_000_000 && isQuote(amount.quote, words)) {
    // The number must be in the quote (with or without separators).
    const digits = String(Math.round(amount.value));
    if (normalize(String(amount.quote)).replace(/[,\s$]/g, "").includes(digits)) {
      picture.amount = { value: amount.value, quote: String(amount.quote).trim() };
    }
  }

  const other = record(input.otherParty);
  if (other && typeof other.value === "string" && other.value.trim() && other.value.length <= 120 && isQuote(other.quote, words)) {
    picture.otherParty = { value: other.value.trim(), quote: String(other.quote).trim() };
  }

  for (const key of ["married", "childTogether"] as const) {
    const fact = record(input[key]);
    if (fact && (fact.value === "yes" || fact.value === "no") && isQuote(fact.quote, words)) {
      picture[key] = { value: fact.value, quote: String(fact.quote).trim() };
    }
  }

  return picture;
}

/**
 * The step the person's own described events point to, by court and side.
 * Later events win over earlier ones (noted in default is past being
 * served), so the table is read most-advanced first. Every id is checked to
 * exist in the stage map by the suite. "" when nothing they described names
 * a step, so the stage they confirmed decides, as before.
 */
const STEP_BY_EVENT: Record<StagePathway, { event: CaseEvent; side?: "bringing" | "responding"; step: string }[]> = {
  "small-claims": [
    { event: "judgment-against-them", step: "defendant:judgment-against-me" },
    { event: "judgment-obtained-unpaid", step: "plaintiff:judgment-in-my-favour-unpaid" },
    { event: "default-judgment-against-them", step: "defendant:default-judgment-against-me" },
    { event: "noted-in-default", step: "defendant:noted-in-default" },
    { event: "other-side-noted-in-default", step: "plaintiff:defendant-noted-in-default" },
    { event: "trial-scheduled", side: "responding", step: "defendant:trial-date-set" },
    { event: "trial-scheduled", step: "plaintiff:trial-date-set" },
    { event: "settlement-conference-scheduled", side: "responding", step: "defendant:awaiting-settlement-conference" },
    { event: "settlement-conference-scheduled", step: "plaintiff:awaiting-settlement-conference" },
    { event: "served-with-defendants-claim", step: "plaintiff:served-with-defendants-claim" },
    { event: "served-with-claim", step: "defendant:served-defence-period-running" },
    { event: "defence-filed", side: "responding", step: "defendant:defence-filed" },
    { event: "defence-filed", step: "plaintiff:defence-filed" },
    // Their claim served on the other side, no defence described (owner, 3 Dec 2026, cause A: story 21).
    { event: "claim-served-on-other-side", side: "bringing", step: "plaintiff:served-awaiting-defence" },
    { event: "claim-filed-not-served", step: "plaintiff:claim-issued-not-served" },
  ],
  civil: [
    { event: "judgment-against-them", step: "civil:both:judgment-given" },
    { event: "judgment-obtained-unpaid", step: "civil:plaintiff:judgment-unpaid" },
    { event: "default-judgment-against-them", step: "civil:defendant:default-judgment-against-me" },
    { event: "noted-in-default", step: "civil:defendant:noted-in-default" },
    { event: "other-side-noted-in-default", step: "civil:plaintiff:defendant-noted-in-default" },
    { event: "served-with-summary-judgment-motion", step: "civil:both:summary-judgment-motion" },
    { event: "trial-scheduled", step: "civil:both:trial-date-set" },
    { event: "motion-scheduled", step: "civil:both:motion-scheduled" },
    { event: "served-with-counterclaim", step: "civil:plaintiff:served-with-counterclaim" },
    { event: "served-with-claim", step: "civil:defendant:served-defence-period-running" },
    { event: "defence-filed", side: "bringing", step: "civil:plaintiff:defence-received" },
    { event: "claim-served-on-other-side", side: "bringing", step: "civil:plaintiff:served-awaiting-defence" },
    { event: "claim-filed-not-served", step: "civil:plaintiff:claim-issued-not-served" },
  ],
  family: [
    { event: "support-order-not-paid", step: "family:both:support-order-not-paid" },
    { event: "served-with-motion-to-change", step: "family:both:served-with-motion-to-change" },
    { event: "wants-to-change-final-order", step: "family:both:asking-to-change-final-order" },
    { event: "trial-scheduled", step: "family:both:trial-scheduled" },
    { event: "settlement-conference-scheduled", step: "family:both:settlement-conference-scheduled" },
    { event: "case-conference-scheduled", step: "family:both:case-conference-scheduled" },
    { event: "motion-scheduled", side: "responding", step: "family:both:responding-to-a-motion" },
    { event: "motion-scheduled", step: "family:both:bringing-a-motion" },
    { event: "served-with-application", step: "family:respondent:served-time-to-answer-running" },
  ],
};

/**
 * `sideFromRecord`: `responding` comes from the person's situation answer (situation.ts),
 * which then wins over the story's reading of the side (step 2: the story is a cross-check).
 */
export function stepFromPicture(court: StagePathway, picture: CasePicture | null | undefined, responding: boolean, sideFromRecord = false): string {
  return stepAndQuoteFromPicture(court, picture, responding, sideFromRecord).step;
}

/** The same step, with the person's own words that described its event (shown with the step: "From your story"). */
export function stepAndQuoteFromPicture(court: StagePathway, picture: CasePicture | null | undefined, responding: boolean, sideFromRecord = false): { step: string; quote: string } {
  if (!picture || picture.events.length === 0) return { step: "", quote: "" };
  // The person's side only: from their answer. The picture's own side is the reader's suggestion (with the words it quoted) and
  // never picks a step; while the side is not known, an event whose step depends on the side is left to the person's answer, and
  // none is taken for the side that brings the case (round 11 (g), 6 Dec 2026, row 16).
  const side = sideFromRecord ? (responding ? "responding" : "bringing") : null;
  for (const row of STEP_BY_EVENT[court]) {
    const event = picture.events.find((item) => item.value === row.event);
    if (!event) continue;
    if (row.side && row.side !== side) continue;
    if (!side && STEP_BY_EVENT[court].some((other) => other.event === row.event && other.side)) continue;
    return findStage(row.step) ? { step: row.step, quote: event.quote } : { step: "", quote: "" };
  }
  return { step: "", quote: "" };
}

/**
 * THE STEP THE STORY GIVES, with its words, for a case already going whose person said "not sure" where it is (site owner,
 * 3 Dec 2026, cause A): the case reader's checked reading first, else the step the story names in its own words
 * (suggestedStep.ts). Page 2 and the case page both open their next-step card on it with "From your story", and say "Not
 * known yet" only when it is empty: one rule (fix/step-from-story-case-page; the case page said "Not known yet" in story 21
 * while its header named the step).
 */
export function stepAndQuoteFromStory(court: StagePathway, picture: CasePicture | null | undefined, responding: boolean, sideFromRecord: boolean, story: string): { step: string; quote: string } {
  const read = stepAndQuoteFromPicture(court, picture, responding, sideFromRecord);
  return read.step ? read : stepAndQuoteNamedInStory(court, responding, story);
}

/** Every step the table can name, for the suite. */
export function stepsNamedByEvents(): string[] {
  return Object.values(STEP_BY_EVENT).flatMap((rows) => rows.map((row) => row.step));
}

/**
 * The read dates as the card's offers: a full date is a one-click suggestion;
 * a month and day without a year is offered for the person to choose the year.
 */
export function datesFromPicture(
  picture: CasePicture | null | undefined,
  now: Date = new Date(),
): Record<string, { value: string; basis: string; yearAssumed?: boolean }> {
  const offers: Record<string, { value: string; basis: string; yearAssumed?: boolean }> = {};
  if (!picture) return offers;
  for (const date of picture.dates) {
    if (date.date) {
      offers[date.questionId] = { value: date.date, basis: `You wrote: “${date.quote}”` };
      continue;
    }
    // No year in their words: the two years it can mean, nearest first (dates.ts);
    // nothing is counted until they pick one.
    const nearest = yearChoices(Number(date.month), Number(date.day), { now, upcoming: isUpcomingDateQuestion(date.questionId) })[0];
    if (!nearest) continue;
    offers[date.questionId] = { value: nearest, basis: `You wrote: “${date.quote}”`, yearAssumed: true };
  }
  return offers;
}

/**
 * The reading stored on the case, only when it was read from the intake the case holds now (the inputRevision kept with
 * it): a reload uses it instead of reading the story again. Live run of #644, story 11: page 2's address carries the
 * intake, not the case, so a reload read the story a second time, that reading found no step, and the card lost its
 * forms, fees, filing and service. A reading of an earlier story, or one stored without its revision, is not used.
 */
export function storedPictureFor(master: unknown, inputRevision: string | null | undefined): CasePicture | null {
  const stored = master && typeof master === "object" ? (master as Record<string, unknown>).casePicture : null;
  if (!inputRevision || !stored || typeof stored !== "object" || (stored as Record<string, unknown>).inputRevision !== inputRevision) return null;
  return readStoredPicture(stored);
}

/**
 * A picture stored on the case (master_result.casePicture), re-checked for
 * shape before any page uses it: a missing or malformed one is null, and the
 * page behaves as if the reader were off.
 */
export function readStoredPicture(value: unknown): CasePicture | null {
  if (!value || typeof value !== "object") return null;
  const stored = value as Record<string, unknown>;
  if (!Array.isArray(stored.events) || !Array.isArray(stored.dates)) return null;
  const events = stored.events.filter(
    (event): event is Quoted<CaseEvent> =>
      !!event && typeof event === "object" && typeof (event as Quoted<string>).value === "string" && (event as Quoted<string>).value in CASE_EVENTS,
  );
  const dates = stored.dates.filter(
    (date): date is ReadDate =>
      !!date &&
      typeof date === "object" &&
      isDateQuestionId(String((date as ReadDate).questionId)) &&
      Number.isInteger((date as ReadDate).month) &&
      Number.isInteger((date as ReadDate).day) &&
      ((date as ReadDate).date === null || typeof (date as ReadDate).date === "string"),
  );
  const side = stored.side as CasePicture["side"];
  const storedSide = side ? aiSideOf(side.value) : null;
  return {
    ...EMPTY_PICTURE,
    side: side && storedSide ? { ...side, value: storedSide } : null,
    events,
    dates,
    amount: (stored.amount as CasePicture["amount"]) ?? null,
    otherParty: (stored.otherParty as CasePicture["otherParty"]) ?? null,
    married: (stored.married as CasePicture["married"]) ?? null,
    childTogether: (stored.childTogether as CasePicture["childTogether"]) ?? null,
  };
}
