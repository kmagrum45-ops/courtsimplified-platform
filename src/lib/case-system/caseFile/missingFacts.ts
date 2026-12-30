/**
 * THE ONE ASKER (site owner, 23 Nov 2026: "Every question a person is shown on any screen ... comes from ONE function that
 * takes the case record and returns only the facts still missing. No screen, route or component keeps its own question
 * list or its own 'already answered' logic").
 *
 * Chrome's test of #561 found 32 repeated questions while the C9 check counted 1: each screen kept its own questions and
 * its own idea of what was answered, and a story fact nothing had read into the record counted as nothing. This module is
 * the one place that decides:
 *   heldAnswer(record, field)       whether a box or question is held, and by what (the person's answer, "not sure", or
 *                                   removed): never asked again then. Moved here from intake/asker.ts (deleted there).
 *   missingFacts(record, place, ..) the facts a place may still show: each to ask, or to offer from the story once
 *                                   (Yes / No, that's not right / I'm not sure), never filled in silently.
 * The story is read from the record itself (its storyText), so it is read when it ARRIVES, from any entry, guest or signed
 * in, with no AI (rule-based readers only; names never go to OpenAI).
 *
 * Pure: no React, no network. States no law.
 */
import { SERVED_DATE_QUESTION } from "../situation/situation";
import { heldYourName, SLOT_FACTS, type CaseFile, type SlotFact } from "./caseFile";
import { askedFacts, heldAnswer } from "./heldAnswer";
import { extractNarrativePrefill } from "../intelligence/narrativePrefill";
import { formatForCourt, isRealIsoDate } from "../dates";
import { formatAmount } from "../format/recordedAmount";
import { sentences } from "../sentences";
import { slotStatus } from "./factStatus";
import { choosesOfficeToFile, contextOfFile, factApplies } from "./factRegistry";
import { STATED_EXTRAS, STATED_FACTS, storyReadOf } from "../flow/storyStated";
import type { CaseFact } from "./factsOfQuestion";
import { AMOUNT_PART_QUESTION, COURT_OFFICE_TO_FILE, PUBLICATION_PARTS, SERVED_DAY_QUESTION } from "../copy/flowCopy";
import { amountPartQuestionsOf, claimPartsOf } from "./amounts";
import { NEWSPAPER_QUESTION } from "./readingStated";
import { ESTIMATE_QUESTION } from "./estimateExceeded";
import { LETTER_CANCELLED_QUESTION, START_IN_WRITING_QUESTION, asksLetterCancelled, asksStartInWriting, letterCancelledWords, startInWritingWords } from "./cpaQuestions";
import { otherPartyOf } from "./otherParty";
import { partyName } from "../parties/parties";
import { QUESTION_BANK } from "../intake/questionBank";
/** The story's own words offered beside an answer box: the value to put in it, and the sentence it came from. */
export type OwnClaimOffer = { value: string; quote: string };

export { askedFacts, heldAnswer, type Held } from "./heldAnswer";

/** One fact a place may still show: to ask, or to offer from the story (its value and the story's words). */
export type MissingFact = { field: string; facts: SlotFact[]; status: "ask" | "offer"; value?: string; quote?: string; /** The question's words here, when the record holds part of what the bank's question asks. */ words?: string; /** On the Understood step: shown as read from the story, never offered (a fact not asked of this person; factApplies). */ shownOnly?: boolean; /** On the Questions page: the story's own words for this answer, offered once beside the box (the person's own claim). */ offer?: OwnClaimOffer; /** The court office for the person bringing a Small Claims case before filing: the choice from the official list (round of 10 Dec 2026, Part 4.6). */ toFile?: true };

/** The Small Claims whole form's boxes the story can give, by box (the form's own field names). */
export const STORY_FORM_FIELDS = ["amountClaimed", "timeline", "evidence", "settlementEfforts", "yourEmail", "goal", "otherParty", "yourName"] as const;

/** The story values for the whole form's boxes, read from the record's story (rule-based, no AI). */
export function storyFormValues(record: CaseFile | null | undefined): { field: string; value: string; quote: string }[] {
  const story = storyOf(record);
  if (!story) return [];
  // The one story reader (intakeReview.ts statedInStory) for the facts it reads: the amount, when it happened (a month and
  // year as written), what they want and the other side (Chrome, test of #561, 1.4: "$5,468.45", "January 2026" and
  // "TEST Fakebuild Contracting Inc." were not read by the form's older reader).
  const read = storyReadOf(record);
  const text = (value: string | string[]) => (Array.isArray(value) ? value.join(", ") : value);
  const byReader: { field: string; value: string; quote: string }[] = (
    [["amountClaimed", read.amount], ["timeline", read.whenHappened && { ...read.whenHappened, value: isRealIsoDate(text(read.whenHappened.value)) ? formatForCourt(text(read.whenHappened.value)) : read.whenHappened.value }], ["goal", read.wants], ["otherParty", read.otherParty]] as const
  ).flatMap(([field, found]) => (found && text(found.value).trim() ? [{ field, value: text(found.value), quote: found.quote }] : []));
  // The older reader for the boxes the one reader does not read (the evidence, settlement efforts, email, own name).
  const rest = extractNarrativePrefill({ narrative: story, courtPath: "small-claims" }).facts
    .filter((fact) => fact.state === "direct" && (STORY_FORM_FIELDS as readonly string[]).includes(fact.field) && !byReader.some((item) => item.field === fact.field))
    .map((fact) => ({ field: fact.field, value: text(fact.value), quote: fact.sourceText }));
  return [...byReader, ...rest];
}

// What the story states, for every page: the one reading, kept with the reader (flow/storyStated.ts storyReadOf).
export { storyReadOf };

const storyOf = (record: CaseFile | null | undefined) => (record?.storyText || record?.savedStory || "").trim();
const empty = (value: unknown) => !(typeof value === "string" ? value.trim() : Array.isArray(value) ? value.length : value);

/**
 * The facts still missing at a place. "sc-form": the Small Claims whole form's story offers ("Found in your description"):
 * each box the story gives, offered while the box is empty and the record holds none of its facts (the person's own name:
 * while the parties hold none). Read from the record's story, so a story from the home page is offered on arrival.
 */
export function missingFacts(record: CaseFile | null | undefined, place: "sc-form" | "reading" | "questions", options: { boxes?: Record<string, unknown>; choices?: Readonly<Record<string, string>> } = {}): MissingFact[] {
  if (place === "reading") return understoodOffers(record);
  if (place === "questions") return flowQuestions(record);
  if (place !== "sc-form") return [];
  const boxes = options.boxes ?? {};
  // An offer the person already answered ("No, that's not right", "I'm not sure"; caseFile/offerChoice.ts, kept under the
  // offer's key "sc-form:<box>") is never offered again: its box asks instead, or is settled.
  const choices = options.choices ?? {};
  return storyFormValues(record).flatMap(({ field, value, quote }) => {
    // The names are offered by the Parties step on the same page (parties.ts storyPartyOffers): the one place for them,
    // so a name is never offered twice on one screen.
    if (field === "otherParty" || field === "yourName") return [];
    if (!empty(boxes[field]) || choices[`sc-form:${field}`]) return [];
    if (field === "yourName" ? Boolean(record && heldYourName(record)) : Boolean(heldAnswer(record, field))) return [];
    return [{ field, facts: askedFacts(field), status: "offer" as const, value, quote }];
  });
}

// ---- The Form 7A checklist, from the record (site owner, 23 Nov 2026, decision 3) --------------------------------------

/** One element of the kind of claim (claimTypes.ts PlaintiffElement): its id and name. */
export type ClaimElement = { id: string; name: string };
/** What the person recorded for an element (depth/elementStateMap.ts ElementRecord), as far as this reads it. */
export type ElementRecordLike = { state?: string; storyDeclined?: boolean };

/**
 * The case-file fact an element is about, when the record keeps one: what was agreed (an element about the agreement),
 * the amount (an element about the amount claimed, never the jurisdiction test, which is not the person's to answer).
 */
export function elementFact(element: ClaimElement): SlotFact | null {
  const words = `${element.id} ${element.name}`;
  if (/jurisdiction/i.test(words)) return null;
  if (/\bagree(?:d|ment)?\b|-agreement-|\bcontract\b|\bunderstanding\b|\barrangement\b/i.test(words) && !/\b(?:breach|broke|not of|quality)\b/i.test(words)) return "agreementTerms";
  if (/\bamount\b|\bhow much\b|\bcost of (?:repair|loss)\b/i.test(words)) return "amount";
  return null;
}

/** The words of a held fact, as a screen shows them. */
function heldWordsOf(record: CaseFile, fact: SlotFact): string {
  const slot = record[fact];
  if (!slot || slot.state !== "answered" || slot.value === undefined) return "";
  return typeof slot.value === "number" ? formatAmount(slot.value) : String(slot.value);
}

// The words that carry an element's meaning (its name without the filler), for finding the story sentence that says it.
const FILLER = new Set(["the", "a", "an", "was", "were", "is", "are", "of", "or", "and", "to", "it", "its", "that", "this", "by", "for", "with", "what", "how", "did", "do", "not", "reasonably", "acceptable", "claimed", "claim", "calculated"]);
const NEGATED_WORK = /\b(?:not|never|n't)\s+(?:been\s+)?(?:finished|completed|done|delivered|performed|repaired|fixed)\b|\bunfinished\b|\bincomplete\b|\bpoor(?:ly)?\b|\bdefective\b|\bbotched\b/i;

/** The story sentence that says an element, if any: by its fact's story reading, else by its meaning words. */
function storyQuoteFor(element: ClaimElement, story: string, reading: Partial<Record<string, { quote: string }>>): string | null {
  const fact = elementFact(element);
  if (fact) return reading[fact]?.quote ?? null;
  const name = element.name.toLowerCase();
  // The one sentence splitter (sentences.ts; test:shared-behaviour).
  const sentencesOf = sentences(story).map((item) => item.trim()).filter(Boolean);
  // Work not done, not finished or poor: the story's sentence that says so (Chrome 1.14: "The work was not finished").
  if (/\b(?:not finished|unfinished|quality|not performed|not done|incomplete|not delivered|poor)\b/.test(name)) {
    return sentencesOf.find((sentence) => NEGATED_WORK.test(sentence)) ?? null;
  }
  const words = name.replace(/[^a-z\s]/g, " ").split(/\s+/).filter((word) => word.length > 3 && !FILLER.has(word));
  if (words.length < 2) return null;
  return sentencesOf.find((sentence) => words.filter((word) => sentence.toLowerCase().includes(word)).length >= 2) ?? null;
}

/**
 * THE FORM 7A CHECKLIST, FROM THE RECORD. For each element of the person's kind of claim:
 *   held   the record holds its fact (the amount, what was agreed): shown with its value, never "Still to add";
 *   found  the story says it and the person has not answered it yet: offered on ONE screen ("From your story we found:
 *          ... Is this right?"), a single Yes and a "Not right" for each; once "Not right", never offered again;
 *   (the rest) still to add, as before.
 * An element the person already answered (provided, or "I don't have this") is neither held nor found here.
 */
export function form7aFromRecord(record: CaseFile | null | undefined, elements: readonly ClaimElement[], states: Readonly<Record<string, ElementRecordLike | undefined>>): { held: { elementId: string; name: string; value: string }[]; found: { elementId: string; name: string; quote: string }[] } {
  const held: { elementId: string; name: string; value: string }[] = [];
  const found: { elementId: string; name: string; quote: string }[] = [];
  if (!record) return { held, found };
  const story = storyOf(record);
  const reading = story ? (storyReadOf(record) as Partial<Record<string, { quote: string }>>) : {};
  for (const element of elements) {
    const answered = states[element.id]?.state === "provided" || states[element.id]?.state === "cannot-provide";
    if (answered) continue;
    const fact = elementFact(element);
    if (fact && heldAnswer(record, fact)?.held === "answered") {
      held.push({ elementId: element.id, name: element.name, value: heldWordsOf(record, fact) });
      continue;
    }
    if (states[element.id]?.storyDeclined || !story) continue;
    const quote = storyQuoteFor(element, story, reading);
    if (quote) found.push({ elementId: element.id, name: element.name, quote });
  }
  return { held, found };
}

// ---- The new Small Claims flow (SC_FLOW_V2; site owner, 26 Nov 2026) ----------------------------------------------------

/**
 * "reading": the story's facts the Understood step offers once (flow/storyStated.ts wrote them as stated in the story),
 * in its order, each with its value and the story's words. A fact the person confirmed, said "not sure" to, removed or
 * said "not right" to is not offered again. A fact not asked of this person (factRegistry.ts factApplies: the amount, for
 * the person being sued in Small Claims) is shown as read, never offered: no Yes/No, and the Review page lists it with
 * Change (site owner, decision 2, confirmed 1 Dec 2026).
 */
function understoodOffers(record: CaseFile | null | undefined): MissingFact[] {
  if (!record) return [];
  const context = contextOfFile(record);
  const slots: MissingFact[] = STATED_FACTS.flatMap((fact) => {
    const slot = record[fact];
    if (slotStatus(slot) !== "offer" || slot?.declined || slot?.source?.kind !== "story") return [];
    // An amount in the one amount format (heldWordsOf): the story's amount is held as its number (review of 333ba3df: the
    // offer wrote "4200" as page 1's answer and the review panel showed "Answered: 4200").
    const value = Array.isArray(slot.value) ? slot.value.join(", ") : heldWordsOf(record, fact);
    return value.trim() ? [{ field: fact, facts: [fact], status: "offer" as const, value, quote: slot.source.quote, ...(factApplies(fact, context) ? {} : { shownOnly: true }) }] : [];
  });
  // The facts with no slot the story states (what was paid, what was tried to settle it), after the slots.
  const extras: MissingFact[] = STATED_EXTRAS.flatMap((fact) => {
    const found = record.storyStated?.[fact];
    return found?.value.trim() ? [{ field: fact, facts: [], status: "offer" as const, value: found.value, quote: found.quote }] : [];
  });
  return [...slots, ...extras];
}

/**
 * THE QUESTIONS PAGE'S ORDER (Small Claims): each fact, with the question whose words ask it (questionBank.ts keeps the
 * wording only: whether a question is shown is decided here, by the record and the registry). The person bringing the case
 * and the person responding each get their own; a fact that is the other side's does not apply (factRegistry.ts rules).
 * The names and addresses are the Parties step's (parties.ts), on the same page.
 */
export const FLOW_QUESTIONS: readonly { fact: CaseFact; question: string; bringing?: string; responding?: string }[] = [
  { fact: "claimKind", question: "sc-orient-dispute-category" },
  { fact: "whenHappened", question: "sc-orient-when-happened" },
  { fact: "amount", question: "sc-amount-claimed" },
  { fact: "wants", question: "sc-remedy-sought" },
  // What the person being sued wants (A5, round of 18 Dec 2026), asked once here when nothing holds it (factRegistry.ts outcome).
  { fact: "outcome", question: "sc-defendant-outcome" },
  // The court papers, once something is filed (factRegistry papersExist): the review's Confirm needs them answered or
  // "not sure" (intakeReview.ts remainingEssentialQuestions), so the Questions page asks them (26 Nov 2026).
  { fact: "claimServed", question: "sc-defendant-served" },
  { fact: "claimIssuedDate", question: "sc-date-claim-issued" },
  // The day the papers reached the person responding (site owner's live test, 29 Dec 2026, item 9, R56: "the story comes
  // first, and a fact the story gives is never asked"). Asked here, under the story, never in the start questions before
  // it; not asked when the story gives the day (storyAnswers holds it from the reading, pageOneReading.ts) or the case file
  // holds it from anywhere (an older case's start answer included). This page is Small Claims, so it is the Small Claims
  // court's own served-date question (situation.ts SERVED_DATE_QUESTION for its Plaintiff's Claim, the court rule
  // caseFile.ts withCaseFileDates places a held day on); Civil and Family ask it in their own chat after the story
  // (guidedFields.ts servedDate / serviceDetails). A Defendant's Claim's day is the row below (factRegistry.ts).
  { fact: "servedDate", question: SERVED_DATE_QUESTION["small-claims-7A"] },
  // The day the defendant's claim was served on the person, asked only when their step (the map) counts from it (factRegistry.ts).
  { fact: "claimAgainstYouServedDate", question: SERVED_DATE_QUESTION["small-claims-10A"] },
  // Where the claim is filed (finding 5): the one source of the court office on page 2 (courtCity.ts).
  { fact: "courtLocation", question: "sc-court-office" },
  // The claim number, once (B2, 15 Dec 2026): the one source of every form's claim-number boxes (claimNumber.ts).
  { fact: "courtFileNumber", question: "sc-claim-number", bringing: "sc-claim-number-issued" },
  // In the words of the person's own side (Chrome on #580 (I)): the person bringing the case is asked whether the other
  // party has filed one, never "Have you filed a Defence" (situation.ts picks the same two by side).
  { fact: "defenceFiled", question: "sc-defendant-defence-filed", bringing: "sc-defence-filed" },
  { fact: "publication", question: "sc-defamation-publication-details" },
  // Asked when the reading did not keep it (its quote did not show the answer): readingStated.ts YES_NO_SHOWN.
  { fact: "publishedInNewspaperOrBroadcast", question: NEWSPAPER_QUESTION },
  { fact: "completionDate", question: "sc-contractor-completion-date" },
  { fact: "noticeToContractor", question: "sc-contractor-notice-before-replacement" },
  // The other side gave an estimate and charged more than it: the one fact the s. 10 point waits for (BIG TEST 1, item 7).
  { fact: "estimateExceeded", question: ESTIMATE_QUESTION },
  // The start day in writing, and the letter that cancels (items 5 and 6 of L-1, 27 Dec 2026; caseFile/cpaQuestions.ts).
  { fact: "startDateWritten", question: START_IN_WRITING_QUESTION },
  { fact: "letterCancelled", question: LETTER_CANCELLED_QUESTION },
  { fact: "responseFacts", question: "sc-defendant-response-facts" },
  { fact: "admission", question: "sc-defendant-admission-payment" },
  // A claim of the defendant's own is asked once, on the Forms step (results/scResults.ts ownClaimOf; owner, 28 Nov 2026).
  // After a yes, its own facts, each once (site owner, 1 Dec 2026): the person is the claiming party for that claim only,
  // so its amount is its own, never the claim against them. Whom each applies to is the registry's (ownClaim*).
  { fact: "ownClaimAmount", question: "sc-own-claim-amount" },
  { fact: "ownClaimFor", question: "sc-own-claim-for" },
  { fact: "ownClaimAgainst", question: "sc-own-claim-against" },
  { fact: "ownClaimConnection", question: "sc-own-claim-connection" },
  // The evidence, in the words of the person's own side (site owner, 30 Nov 2026, sizing cause 9: the person being sued
  // was asked "What evidence do you have to support your claim?", which the question bank marks role=plaintiff).
  { fact: "evidence", question: "sc-evidence-available", responding: "sc-defendant-response-evidence" },
];

/**
 * The defamation question asks three things (the exact words, who received them, when). Only the parts the story and the
 * record do not give are asked (acceptance stories 3 and 7, 28 Nov 2026: the date and "my father and my uncle" asked
 * again). When it happened has its own line on Understood or its own question above, so it is never asked here too.
 */
/** The story's words offered beside the own claim's amount and reasons (the one story reader), when the story says them. */
function ownClaimOfferFor(record: CaseFile, fact: CaseFact): { offer?: OwnClaimOffer } {
  if (fact !== "ownClaimAmount" && fact !== "ownClaimFor") return {};
  const found = storyReadOf(record)[fact];
  return found ? { offer: { value: Array.isArray(found.value) ? found.value.join(", ") : found.value, quote: found.quote } } : {};
}

/**
 * The s. 10 question with the other side's name in place of "the other side" (site owner, 20 Dec 2026: "Did {the other side}
 * give you an estimate ..."), from the other party's one owner; the bank's own words while no name is held.
 */
function estimateWords(record: CaseFile): { words?: string } {
  const name = otherPartyOf(record).list.map(partyName).find((each) => each.trim());
  const text = QUESTION_BANK.find((question) => question.id === ESTIMATE_QUESTION)?.text;
  return name && text ? { words: text.replace("the other side", name) } : {};
}

function publicationWords(record: CaseFile): string {
  return storyReadOf(record).publicationAudience ? PUBLICATION_PARTS.words : PUBLICATION_PARTS.wordsAndWho;
}

/**
 * "questions": every fact still unknown, on ONE page, in FLOW_QUESTIONS' order (owner's change A, 26 Nov 2026): not held
 * (answered, "not sure", removed), not waiting on the Understood step's confirm (an offer), and applying to this case
 * (factRegistry.ts factApplies: nothing about court papers when nothing is filed; the defence only for the person
 * responding; a kind's own questions only for that kind). A story value said "not right" is asked here.
 */
function flowQuestions(record: CaseFile | null | undefined): MissingFact[] {
  if (!record) return [];
  const context = contextOfFile(record);
  // A part of the claim the story names without a figure: its figure asked once, after the amount (site owner, 29 Dec 2026,
  // item 1; amounts.ts amountPartQuestionsOf), only where the amount itself is asked of this person (factRegistry.ts).
  const partQuestions: MissingFact[] = factApplies("amount", context) ? amountPartQuestionsOf(record).map((part) => ({ field: part.id, facts: [], status: "ask" as const, words: AMOUNT_PART_QUESTION(part.words) })) : [];
  return [...FLOW_QUESTIONS.flatMap(({ fact, question: asked, bringing, responding }) => {
    const question = bringing && context.side === "bringing" ? bringing : responding && context.side === "responding" ? responding : asked;
    if (!factApplies(fact, context)) return [];
    // The day the papers reached the person is asked of the person who got them: the person responding (situation.ts
    // receivedPapers, the side the start questions asked it of). The person bringing the case served their papers; their
    // date questions are the step's (caseFile.ts keeps a plaintiff's service day off servedDate).
    if (fact === "servedDate" && context.side !== "responding") return [];
    // The total is never asked when the claim sentence names its parts: it is their sum (item 1 of 29 Dec 2026; caseFile.ts).
    if (fact === "amount" && claimPartsOf(record.storyText).length) return [];
    // The s. 10 estimate question only when the checked reading kept the other side's own estimate or quote from the story
    // (readingStated.ts estimateFromOtherSide; site owner, 20 Dec 2026, BIG TEST 1 item 7): never asked on a guess.
    // Or when the reading kept the answer itself, the other side's estimate and a charge over it (fix list of 22 Dec 2026,
    // item 5): then storyAnswers holds it from the story, so it shows on page 2 to confirm and is not asked.
    // Only when the story gives cause and does not answer it (cpaQuestions.ts; items 5 and 6 of L-1, 27 Dec 2026).
    if (fact === "startDateWritten" && !asksStartInWriting(record, context.claimKind)) return [];
    if (fact === "letterCancelled" && !asksLetterCancelled(record, context.claimKind)) return [];
    if (fact === "estimateExceeded") {
      const read = storyReadOf(record) as Partial<Record<string, { value?: unknown }>>;
      if (!/^yes$/i.test(String(read.estimateFromOtherSide?.value ?? "")) && !read.estimateExceeded) return [];
    }
    // A fact with no slot of its own (what was published, the defence's facts) is held by its question's answer, or its
    // "not sure", in the record's answers (caseFile.ts file.answers, by question id).
    // Held once answered, said "not sure" to, or emptied (an emptied answer is kept as "", the slot facts' removal: never
    // asked again; site owner, 29 Nov 2026, the fact matrix).
    if (!(SLOT_FACTS as readonly string[]).includes(fact)) return record.answers?.[question] !== undefined || record.unknownQuestions?.includes(question) || (record.storyStated as Partial<Record<string, unknown>> | undefined)?.[fact] ? [] : [{ field: question, facts: [], status: "ask" as const, ...(fact === "publication" ? { words: publicationWords(record) } : {}), ...(fact === "estimateExceeded" ? estimateWords(record) : {}), ...(fact === "startDateWritten" && startInWritingWords(record) ? { words: startInWritingWords(record)! } : {}), ...(fact === "letterCancelled" && letterCancelledWords(record) ? { words: letterCancelledWords(record)! } : {}), ...(fact === "courtLocation" && choosesOfficeToFile(context) ? { words: COURT_OFFICE_TO_FILE.question, toFile: true as const } : {}), ...ownClaimOfferFor(record, fact) }];
    const slotFact = fact as SlotFact;
    const slot = record[slotFact];
    const status = slotStatus(slot);
    if (status === "known" || status === "settled") return [];
    if (status === "offer" && !slot?.declined) return [];
    return [{ field: question, facts: [slotFact], status: "ask" as const, ...(fact === "servedDate" ? { words: SERVED_DAY_QUESTION } : {}) }];
  }), ...partQuestions];
}
