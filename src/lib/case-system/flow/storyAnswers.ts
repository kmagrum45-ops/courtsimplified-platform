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
import { COURT_OFFICE_QUESTION, courtCityIn } from "../caseFile/courtCity";
import { factsOfQuestion } from "../caseFile/factsOfQuestion";
import { slotStatus } from "../caseFile/factStatus";
import { extraAnswerId, smallClaimsKinds, STATED_EXTRAS, type StatedFact } from "./storyStated";
import { dateWorkedOut, otherReadingOf } from "../caseFile/readingStated";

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
 * The answers to add from the story: every stated fact not yet held, plus the one kind read. Empty when the record holds
 * them all already (so writing it twice changes nothing).
 */
export function storyAnswers(record: CaseFile | null | undefined, held: Readonly<Record<string, unknown>> = {}): Record<string, string> {
  if (!record) return {};
  const out: Record<string, string> = {};
  for (const item of missingFacts(record, "reading")) {
    if (item.shownOnly || !item.value?.trim()) continue;
    const key = storyAnswerKey(item.field);
    if (held[key] === undefined) out[key] = item.value;
  }
  const kind = kindRead(record);
  const kindHeld = ["known", "settled"].includes(slotStatus(record.claimKind));
  if (kind && !kindHeld && held[KIND_QUESTION] === undefined) out[KIND_QUESTION] = kind;
  // The contractor told first (site owner's decision, 2 Dec 2026, "hold it from the story"): when the story says the person
  // asked the contractor to finish, fix, refund or pay back, and the question applies to this case (it is on page 1's list).
  const story = (record.storyText || record.savedStory || "").trim();
  // Each yes/no fact the story answers, as the story answers it (a "No" stays "No"; it was written as "Yes" whatever the
  // story said until 2 Dec 2026), when its question is on page 1's list.
  const read = story ? storyReadOf(record) : {};
  const asking = missingFacts(record, "questions");
  for (const [fact, question] of [["noticeToContractor", NOTICE_QUESTION], ["publishedInNewspaperOrBroadcast", storyAnswerKey("publishedInNewspaperOrBroadcast")]] as const) {
    const found = (read as Partial<Record<string, { value: string | string[] }>>)[fact];
    const value = Array.isArray(found?.value) ? found?.value[0] : found?.value;
    const answer = /^no$/i.test(String(value ?? "").trim()) ? "No" : found ? "Yes" : null;
    if (answer && held[question] === undefined && asking.some((item) => item.field === question)) out[question] = answer;
  }
  // Where the claim is filed (finding 5, 2 Dec 2026): the city the AI reading stated, kept by readingStated.ts only when it is
  // a saved Small Claims court city written in its quote. Held as the court office question's answer, so it is never asked.
  const office = story ? storyReadOf(record)[factsOfQuestion(COURT_OFFICE_QUESTION)[0] ?? ""] : undefined;
  const city = office ? courtCityIn(Array.isArray(office.value) ? office.value.join(" ") : office.value) : null;
  if (city && held[COURT_OFFICE_QUESTION] === undefined && missingFacts(record, "questions").some((item) => item.field === COURT_OFFICE_QUESTION)) out[COURT_OFFICE_QUESTION] = city;
  return out;
}

/** The mark on one answer held from the story (builder.storyHeld): the value as held, its quote, a worked-out date. */
export type StoryHeldMark = { value: string; quote: string; workedOut?: true; otherReading?: string };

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
  quotes.set(NOTICE_QUESTION, read.noticeToContractor?.quote ?? "");
  quotes.set(storyAnswerKey("publishedInNewspaperOrBroadcast"), read.publishedInNewspaperOrBroadcast?.quote ?? "");
  quotes.set(COURT_OFFICE_QUESTION, read[factsOfQuestion(COURT_OFFICE_QUESTION)[0] ?? ""]?.quote ?? "");
  quotes.set(KIND_QUESTION, record.claimKindQuote ?? "");
  const out: Record<string, StoryHeldMark> = {};
  for (const [key, value] of Object.entries(added)) {
    const quote = (quotes.get(key) ?? "").trim();
    const otherReading = otherReadingOf(value, quote);
    out[key] = { value, quote, ...(dateWorkedOut(value, quote) ? { workedOut: true as const } : {}), ...(otherReading ? { otherReading } : {}) };
  }
  return out;
}

/** The question "did you tell the original contractor about the problem and give them a chance to respond?". */
export const NOTICE_QUESTION = storyAnswerKey("noticeToContractor");
