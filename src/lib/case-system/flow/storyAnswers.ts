/**
 * WHAT THE STORY STATES, HELD UNTIL THE PERSON CONFIRMS IT (site owner, 9 Dec 2026, replacing the 1 Dec 2026 rule that page
 * 1 writes the story's values as the person's answers; docs/PLAN.md "Decisions in force"). Page 1 reads the story once;
 * each fact it states (missingFacts "reading": the rules' and, signed in, the reading's) is held under the question's key
 * so page 1 never asks it, and marked as the story's (builder.storyHeld: its value, its quote, and whether a date was
 * worked out rather than written). While marked it is "from your story, not yet confirmed": it fills no form box and
 * counts no deadline (caseFile.ts confirmedOnly). It becomes the person's answer on the one review page, "Your case,
 * together": its "Yes, this is right" clears the marks, and a Change makes that value theirs. A value the person typed
 * or confirmed is never overwritten (only keys not held are added). A fact not asked of this person (shownOnly: the
 * claim's amount for the person being sued) is not held as theirs.
 *
 * The kind of claim: written only when the reading names exactly one kind; when it names several, page 1 asks, with the
 * reading's kinds offered first (storyStated.ts kindChoices), never blank. B0 part 1 tried "the reading's first kind"
 * (the site owner's design of 8 Dec 2026, "fills every answer the story gives") and the full run on #713 (48231823936)
 * made story 13 WRONG on five pages: two readings each, 9 Dec 2026, gave story 13 ["sc-claim-unpaid-debt-services",
 * "sc-claim-contractor-poor-or-incomplete-work"] (its key, "a homeowner will not pay the contractor", in neither) and
 * story 15 ["sc-claim-unpaid-debt-services", "sc-claim-business-to-business-invoice"] (key: the first), so no rule over
 * the reading's order is right for both. A kind read from several waits for the one review page (B0 part 3), where the
 * person confirms it.
 */
import type { CaseFile } from "../caseFile/caseFile";
import { FLOW_QUESTIONS, missingFacts, storyReadOf } from "../caseFile/missingFacts";
import { courtCityIn } from "../caseFile/courtCity";
import { PAGE_ONE_READING, type HeldAs } from "../caseFile/pageOneReading";
import { dateQuestionsForStep } from "../casePosition";
import { otherPartyOf } from "../caseFile/otherParty";
import { QUESTION_BANK } from "../intake/questionBank";
import { slotStatus } from "../caseFile/factStatus";
import { extraAnswerId, smallClaimsKinds, STATED_EXTRAS, type StatedFact } from "./storyStated";
import { dateWorkedOut, otherReadingOf } from "../caseFile/readingStated";
import { interestSuggestionOf } from "./interestSuggestion";
import { dayOfSlot } from "../caseFile/factStatus";
import { isRealIsoDate } from "../dates";

/**
 * The date questions page 1 asks from the step (intakeReview.ts remainingEssentialQuestions), for the stated facts they ask
 * (round of 10 Dec 2026, Part 2.1): held under that question, the question is not asked. The Small Claims ids only: this
 * flow is Small Claims (factPlaces.ts: conferenceDate is sc-date-settlement-conference there).
 */
const DATE_QUESTION_OF: Readonly<Record<string, string>> = { conferenceDate: "sc-date-settlement-conference" };

/** The key each stated fact is kept under (the Questions list's own question; an extra's own answer id; a date asked from
 *  the step, its question; a fact no question asks, its own id). */
export const storyAnswerKey = (fact: StatedFact | string): string =>
  FLOW_QUESTIONS.find((item) => item.fact === fact)?.question ?? ((STATED_EXTRAS as readonly string[]).includes(fact) ? extraAnswerId(fact as (typeof STATED_EXTRAS)[number]) : DATE_QUESTION_OF[fact] ?? fact);

/** The kind question's key. */
export const KIND_QUESTION = "sc-orient-dispute-category";

/**
 * The Small Claims kind the reading holds: the first it names on the site's list (it names them best first, kindChoices),
 * null when it names none. Held "from your story, not yet confirmed"; the person confirms or changes it (s. 4). Site
 * owner's round of 15 Dec 2026, E6: both tests listed the right kind first but made the person click it. Until then only a
 * single kind was held, because a reading of story 13 put a wrong kind first (run 48231823936); the owner chose the offer.
 */
export function kindRead(record: CaseFile | null | undefined): string | null {
  const known = new Set(smallClaimsKinds().map((kind) => kind.id));
  return (record?.kindsThatFit ?? []).find((id) => known.has(id)) ?? null;
}

/**
 * A fact not asked of this person that is still held from the story, so page 2's Yes keeps it in the record: the amount,
 * for the person being sued (it is the claim against them, amounts.ts amountShownOf). Not asked (factRegistry.ts, site
 * owner 30 Nov 2026, decision 2), but kept (site owner, 29 Dec 2026, memory fix 1: "the amount claimed against the person
 * sued, kept in the record"): before this it was shown on every page and the record the forms read held no amount (T2's
 * $12,000, S3's $3,200: savedReadings/storyFactsMisses.json). `wants` is not: the person being sued says what they want in
 * their own answer, `outcome` (A5, 20 Dec 2026).
 */
const keptThoughNotAsked = (fact: string): boolean => fact === "amount";

/**
 * The answers to add from the story: every stated fact not yet held, plus the one kind read. Empty when the record holds
 * them all already (so writing it twice changes nothing).
 */
export function storyAnswers(record: CaseFile | null | undefined, held: Readonly<Record<string, unknown>> = {}): Record<string, string> {
  if (!record) return {};
  const out: Record<string, string> = {};
  for (const item of missingFacts(record, "reading")) {
    if (!item.value?.trim() || (item.shownOnly && !keptThoughNotAsked(item.field))) continue;
    const key = storyAnswerKey(item.field);
    if (held[key] === undefined) out[key] = item.value;
  }
  const kind = kindRead(record);
  const kindHeld = ["known", "settled"].includes(slotStatus(record.claimKind));
  if (kind && !kindHeld && held[KIND_QUESTION] === undefined) out[KIND_QUESTION] = kind;
  // Every other question page 1 is asking that a reading fact answers (fix list of 22 Dec 2026, item 5; the one map,
  // caseFile/pageOneReading.ts): held as the story answers it, under the question asked, so it is not asked. Before this,
  // only the contractor told first, the newspaper or broadcast and the court office were held (2 Dec 2026), and T5's s. 10
  // estimate question was asked though the story answers it.
  const story = (record.storyText || record.savedStory || "").trim();
  if (!story) return out;
  const read = storyReadOf(record) as Partial<Record<string, { value: string | string[]; quote: string }>>;
  for (const { question, fact, held: as } of readingQuestionsAsked(record)) {
    if (held[question] !== undefined || out[question] !== undefined) continue;
    const found = read[fact];
    const answer = found ? heldAnswerOf(as, found.value, record, read) : null;
    if (answer) out[question] = answer;
  }
  // The interest the person asks for, with no agreed rate named: the Courts of Justice Act, from the day the two years count
  // from (site owner, 27 Dec 2026, late night, decision 1; flow/interestSuggestion.ts, the one owner).
  const interest = interestSuggestionOf(record, countedDayOf(record, { ...held, ...out }));
  if (interest && held[INTEREST_UNDER] === undefined && out[INTEREST_UNDER] === undefined) {
    out[INTEREST_UNDER] = interest.under;
    if (interest.from && held[INTEREST_FROM] === undefined && out[INTEREST_FROM] === undefined) out[INTEREST_FROM] = interest.from;
  }
  return out;
}

const INTEREST_UNDER = extraAnswerId("interestUnder");
const INTEREST_FROM = extraAnswerId("interestFrom");
const WHEN_HAPPENED = storyAnswerKey("whenHappened");

/** The full day the two years count from as page 1 holds it: the "when it happened" answer, else its slot's day. */
function countedDayOf(record: CaseFile, answers: Readonly<Record<string, unknown>>): string | null {
  const answer = answers[WHEN_HAPPENED];
  if (typeof answer === "string" && isRealIsoDate(answer.trim())) return answer.trim();
  return record.whenHappened ? dayOfSlot(record.whenHappened) : null;
}

/** The questions page 1 is asking now (its list, and the step's date questions) that a reading fact answers (the map). */
function readingQuestionsAsked(record: CaseFile): { question: string; fact: string; held: HeldAs }[] {
  const asked = new Set([...missingFacts(record, "questions").map((item) => item.field), ...dateQuestionsForStep(record.stage?.value as string | undefined).map((item) => item.id)]);
  return Object.entries(PAGE_ONE_READING).flatMap(([question, answer]) => (answer.by === "reading" && asked.has(question) ? [{ question, fact: answer.fact, held: answer.held }] : []));
}

/**
 * A reading fact as its question's answer: a yes/no as the story answers it (a "No" stays "No"); a court office as the saved
 * court city it names; whom the own claim is against as "Someone else" when the story names someone other than the other
 * side (parties/ownClaimParty.ts ownClaimPartyFromStory is the name's owner); the rest as read. Null when it gives none.
 */
function heldAnswerOf(as: HeldAs, value: string | string[], record: CaseFile, read: Partial<Record<string, { value: string | string[] }>>): string | null {
  const words = (Array.isArray(value) ? value.join(", ") : value).trim();
  if (!words) return null;
  if (as === "yes-no") return /^no$/i.test(words) ? "No" : "Yes";
  if (as === "office") return courtCityIn(words);
  if (as === "own-claim-party") {
    const otherSide = [...otherPartyOf(record).names, ...(typeof read.otherParty?.value === "string" ? [read.otherParty.value] : [])];
    const someoneElse = QUESTION_BANK.find((question) => question.id === "sc-own-claim-against")?.choices?.[1];
    return someoneElse && !otherSide.some((name) => name.trim().toLowerCase() === words.toLowerCase()) ? someoneElse : null;
  }
  return words;
}

/**
 * The mark on one answer held from the story (builder.storyHeld): the value as held, its quote, a worked-out date.
 * `suggested`: the code's suggestion, not a value the story states (the interest, flow/interestSuggestion.ts): page 2 shows
 * its source under it.
 */
export type StoryHeldMark = { value: string; quote: string; workedOut?: true; otherReading?: string; suggested?: true };

/**
 * The marks for the answers storyAnswers adds: each one's quote (the reading's, the kind's, or the yes/no or office
 * fact's), and `workedOut` for a day its quote does not write ("we signed a contract the day before": site owner,
 * 9 Dec 2026, shown "worked out from" and never counted from until confirmed). `otherReading`: the other day a quote's
 * two-reading date can be ("03/04/2026"), both offered on page 2 (readingStated.ts otherReadingOf; site owner, 11 Dec 2026).
 */
export function storyHeldOf(record: CaseFile | null | undefined, added: Readonly<Record<string, string>>): Record<string, StoryHeldMark> {
  if (!record) return {};
  const quotes = new Map<string, string>();
  for (const item of missingFacts(record, "reading")) if (item.quote) quotes.set(storyAnswerKey(item.field), item.quote);
  const read = (record.storyText || record.savedStory || "").trim() ? (storyReadOf(record) as Partial<Record<string, { quote: string }>>) : {};
  // Each question held from a reading fact (the one map, caseFile/pageOneReading.ts), with that fact's quote.
  for (const [question, answer] of Object.entries(PAGE_ONE_READING)) if (answer.by === "reading" && !quotes.has(question)) quotes.set(question, read[answer.fact]?.quote ?? "");
  quotes.set(KIND_QUESTION, record.claimKindQuote ?? "");
  const out: Record<string, StoryHeldMark> = {};
  // The interest suggestion's two answers (storyAnswers): what it is claimed under, quoting the person's sentence asking for
  // interest; the day, worked out from the day the two years count from, quoting that day's sentence.
  const interest = added[INTEREST_UNDER] !== undefined ? interestSuggestionOf(record, typeof added[INTEREST_FROM] === "string" ? added[INTEREST_FROM] : null) : null;
  if (interest && added[INTEREST_UNDER] === interest.under) out[INTEREST_UNDER] = { value: interest.under, quote: interest.quote, suggested: true };
  if (interest?.from && added[INTEREST_FROM] === interest.from) out[INTEREST_FROM] = { value: interest.from, quote: (quotes.get(WHEN_HAPPENED) ?? "").trim(), workedOut: true, suggested: true };
  for (const [key, value] of Object.entries(added)) {
    if (out[key]) continue;
    const quote = (quotes.get(key) ?? "").trim();
    const otherReading = otherReadingOf(value, quote);
    out[key] = { value, quote, ...(dateWorkedOut(value, quote) ? { workedOut: true as const } : {}), ...(otherReading ? { otherReading } : {}) };
  }
  return out;
}

/** The question "did you tell the original contractor about the problem and give them a chance to respond?". */
export const NOTICE_QUESTION = storyAnswerKey("noticeToContractor");
