/**
 * WHAT THE STORY STATES, HELD AS ANSWERS (site owner, 1 Dec 2026: two pages; "stated facts are never asked", no "is this
 * right?" step). Page 1 reads the story once; each fact it states (missingFacts "reading": the rules' and, signed in, the
 * reading's) is written as the person's answer under the same key the Understood step's "Yes, all of this is right" wrote,
 * so the questions below never ask it and the forms fill from it. Page 2 lists each one, marked as from the story, with
 * Change (CLAUDE.md s. 4: the person can override every one). A fact not asked of this person (shownOnly: the claim's
 * amount for the person being sued) is not written as theirs.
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
import { smallClaimsKinds, type StatedFact } from "./storyStated";

/** The key each stated fact is kept under (the Questions list's own question; a fact no question asks, its own id). */
export const storyAnswerKey = (fact: StatedFact | string): string => FLOW_QUESTIONS.find((item) => item.fact === fact)?.question ?? fact;

/** The kind question's key. */
export const KIND_QUESTION = "sc-orient-dispute-category";

/** The one Small Claims kind the reading names (on the site's list); null when it names none or several. */
export function onlyKindRead(record: CaseFile | null | undefined): string | null {
  const known = new Set(smallClaimsKinds().map((kind) => kind.id));
  const fit = [...new Set((record?.kindsThatFit ?? []).filter((id) => known.has(id)))];
  return fit.length === 1 ? fit[0] : null;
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
  const kind = onlyKindRead(record);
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

/** The question "did you tell the original contractor about the problem and give them a chance to respond?". */
export const NOTICE_QUESTION = storyAnswerKey("noticeToContractor");
