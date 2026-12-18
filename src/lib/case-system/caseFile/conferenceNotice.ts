/**
 * THE SETTLEMENT CONFERENCE DAY AND TIME, READ FROM THE PERSON'S OWN NOTICE (round of 15 Dec 2026, G1b; owner, 17 Dec
 * 2026: "Offer the date AND time read from the person's Notice of Settlement Conference under page 1's settlement
 * conference question, naming the document, with the same Yes / No / Not sure control and single save"; places list
 * docs/status/places/feat-conference-date-offer-g1b.md).
 *
 * `conferenceDayIn` reads, by code and never by AI, each day a court paper gives for a settlement conference: a sentence
 * that says "settlement conference" and a full day, with the time written beside that day (dates.ts timeBesideDay, the
 * one time reader). "A settlement conference will be held on Tuesday, February 9, 2027, at 1:30 p.m." gives "February 9,
 * 2027 at 1:30 p.m."; "Received by the defendant on December 8, 2026." gives nothing. A paper that is not a court paper
 * (claimNumber.ts isCourtPaper) gives nothing.
 *
 * Page 1 offers what this finds under its settlement conference question as a suggestion: nothing is saved until the
 * person presses Yes, which saves the words as their answer (CLAUDE.md s. 4). Pure. States no law.
 */
import { findDates, formatForCourt, timeBesideDay } from "../dates";
import { isCourtPaper } from "./claimNumber";
import { sentences } from "../sentences";

/** Page 1's settlement conference question (caseFile.ts DATE_QUESTIONS_OF.conferenceDate, Small Claims). */
export const SETTLEMENT_CONFERENCE_QUESTION = "sc-date-settlement-conference";

const SAYS_SETTLEMENT_CONFERENCE = /\bsettlement\s+conference\b/i;

export type ConferenceDayFound = {
  /** The answer Yes saves: "February 9, 2027 at 1:30 p.m.", or the day alone when no time is written beside it. */
  value: string;
  /** The sentence it was read from. */
  words: string;
  /** The day, ISO. */
  day: string;
  /** The time beside the day, as dates.ts timeBesideDay gives it, or null. */
  time: string | null;
};

/** Each settlement conference day (with its time) a court paper's text gives, each day once. Sentences come from the one
 *  splitter (sentences.ts): each line, and each sentence in it. */
export function conferenceDayIn(text: string | null | undefined, type: string | null = null): ConferenceDayFound[] {
  const body = text ?? "";
  if (!isCourtPaper(type, body) || !SAYS_SETTLEMENT_CONFERENCE.test(body)) return [];
  const found = new Map<string, ConferenceDayFound>();
  for (const sentence of sentences(body).map((each) => each.replace(/\s+/g, " ").trim())) {
    if (!SAYS_SETTLEMENT_CONFERENCE.test(sentence)) continue;
    for (const mention of findDates(sentence)) {
      if (mention.precision !== "day" || found.has(mention.iso)) continue;
      const time = timeBesideDay(sentence, mention.iso);
      found.set(mention.iso, { value: time ? `${formatForCourt(mention.iso)} at ${time}` : formatForCourt(mention.iso), words: sentence, day: mention.iso, time });
    }
  }
  return [...found.values()];
}

/** Whether the person's answer already says this day and this time (in any words): then it is not offered again. */
export function answerHolds(answer: string, offer: Pick<ConferenceDayFound, "day" | "time">): boolean {
  const said = findDates(answer).some((mention) => mention.precision === "day" && mention.iso === offer.day);
  if (!said) return false;
  return offer.time === null || timeBesideDay(answer, offer.day) === offer.time;
}
