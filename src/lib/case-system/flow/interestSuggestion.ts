/**
 * INTEREST, SUGGESTED WHEN THE STORY ASKS FOR IT AND NAMES NO AGREED RATE: THE ONE OWNER (site owner, 27 Dec 2026, late
 * night, decision 1). When the person bringing a Small Claims claim asks for interest ("I want my $4,500 deposit back, plus
 * interest.") and the story names no agreed rate and no Act, page 1 holds two suggestions, each "from your story, not yet
 * confirmed", which the person confirms or changes on "Your case, together" (s. 4):
 *
 *   - what the interest is claimed under: the Courts of Justice Act. Form 7A's own instructions (Aug. 1, 2022,
 *     docs/sources/forms/scr-7a-aug22-en-fil.pdf): "You and the defendant may have a contract that sets an annual interest
 *     rate. If so, use that rate. If not, claim the Courts of Justice Act interest rate ...";
 *   - the day it runs from: the day the two years count from (the held "when it happened"). Courts of Justice Act, s. 128 (1)
 *     (docs/sources/corpus/cja-courts-of-justice-act.txt): interest "calculated from the date the cause of action arose to
 *     the date of the order".
 *
 * Nothing is suggested to a person being sued (Form 9A has no interest box), or when the story's checked reading already
 * holds what the interest is claimed under or a rate (storyStated.ts, F-1's 5% from the note, S4's "under the Courts of
 * Justice Act"), or when the person has answered either. A day the reading holds for the interest is kept, not replaced.
 *
 * Pure: no React, no network, no AI. States no law itself: the words shown with it are the two quotes (flowCopy.ts
 * INTEREST_SUGGESTED).
 */
import { knownSideOf, type CaseFile, type StoryPending } from "../caseFile/caseFile";
import { storyReadOf } from "./storyStated";
import { sentences } from "../sentences";
import { isRealIsoDate } from "../dates";

/** What the suggestion holds as the answer "Interest claimed under" (forms/mapHelpers.ts interestBoxes ticks the Act on it). */
export const CJA_INTEREST = "Courts of Justice Act";

/**
 * The member of one page-2 line that is this owner's suggestion (marked `suggested` by storyAnswers.ts), or null. A line can
 * hold several facts that share a value or a sentence: L-1's suggested interest day is the held "when it happened", so page 2
 * draws "WHEN IT HAPPENED · INTEREST CLAIMED FROM" as one line, and taking its FIRST pending member (the story's day, no
 * suggestion) drew no source under it (live L-1 on production, 28 Dec 2026, TL-1-09). test:claim-reasons 5f.
 */
export function suggestedMemberOf<T extends { fact: string; pending?: StoryPending | null }>(group: readonly T[]): T | null {
  return group.find((each) => each.pending?.suggested === true) ?? null;
}

/** "plus interest", "with interest", "and pre-judgment and post-judgment interest", "and any interest". */
const ASKS_FOR_INTEREST = /\b(?:plus|with|and|including|also)\s+(?:(?:pre|post)[- ]?judge?ment\s+(?:and\s+(?:pre|post)[- ]?judge?ment\s+)?|any\s+|the\s+|all\s+)?interest\b/i;
/** A sentence in which the person asks for something, first person ("I want ...", "We are claiming ..."). */
const ASKS = /\b(?:i|we)(?:\s+(?:just|only|really|also))?\s+(?:want|would like|'d like|wish|ask|am asking|are asking|seek|am seeking|are seeking|claim|am claiming|are claiming|expect)\b/i;
/** "interest" that asks for none: an interest-free loan, no interest, a conflict of interest, an interest in something. */
const NOT_AN_ASK = /\binterest[- ]free\b|\b(?:no|without|zero)\s+interest\b|\bconflict of interest\b|\binterest(?:ed)? in\b/i;

/**
 * The story's sentence that asks for interest, or null. Private to this owner (test:one-decider, rule 0: no second exported
 * reader of the story); read through interestSuggestionOf, after the checked reading.
 */
function interestAskedIn(story: string): string | null {
  return sentences(story).map((sentence) => sentence.trim()).find((sentence) => /\binterest\b/i.test(sentence) && !NOT_AN_ASK.test(sentence) && (ASKS_FOR_INTEREST.test(sentence) || ASKS.test(sentence))) ?? null;
}

export type InterestSuggestion = {
  /** "Courts of Justice Act". */
  under: string;
  /** The day it runs from (YYYY-MM-DD): the day the two years count from; null when no full day is held, or the reading holds one. */
  from: string | null;
  /** The person's sentence asking for interest. */
  quote: string;
};

/**
 * The suggestion for this record, or null. `day`: the held day the two years count from (the "when it happened" answer).
 */
export function interestSuggestionOf(record: CaseFile | null | undefined, day: string | null | undefined): InterestSuggestion | null {
  if (!record || knownSideOf(record) !== "bringing") return null;
  const story = (record.storyText || record.savedStory || "").trim();
  if (!story) return null;
  const read = storyReadOf(record) as Partial<Record<string, unknown>>;
  const answered = (id: string) => Boolean(record.answers?.[id]?.trim());
  if (read.interestUnder || read.interestRate || answered("interestUnder") || answered("interestRate")) return null;
  const quote = interestAskedIn(story);
  if (!quote) return null;
  const from = !read.interestFrom && !answered("interestFrom") && day && isRealIsoDate(day) ? day : null;
  return { under: CJA_INTEREST, from, quote };
}
