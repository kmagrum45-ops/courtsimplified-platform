/**
 * THE CASE FILE: ONE SLOT PER FACT, AND THE ONE RULE FOR ASKING (Jason, 2026-10-24).
 *
 * The site must always know that it has already asked a question and what the answer
 * was, and never ask the same thing twice -- in the situation questions, the questions
 * one at a time, the Small Claims guided questions, the review, the Family triage, the
 * results page, the step page or the case page -- the same way in Small Claims, civil
 * and Family.
 *
 * Each slot holds:
 *   state      "not-asked", "answered" or "unsure" ("I don't know yet", "not sure", a
 *              skip): unsure is an answer too, and counts as asked;
 *   value      what the person gave (an amount as a number);
 *   source     their own answer (which question) or a story quote;
 *   confirmed  true for their own answer; a story suggestion is never a slot's value
 *              until they confirm it (then it is their answer).
 *
 * The slots are read from every place an answer is kept today (the situation answers,
 * each area's form, the guided answers, the review's answers and its "I don't know
 * yet", the questions skipped one at a time, the Family triage, the saved position),
 * through `freshSections`, so an answer given for an earlier version of the story is not
 * read (the story-version rule): a story edit reopens only story-derived answers, never
 * the situation answers.
 *
 * `nextQuestion` is the one gate: a screen offers its questions in order and gets back
 * the first whose facts are all not asked, or null. A fact the person said they do not know
 * is never asked again, anywhere, by any screen (site owner, 31 Oct; it replaced "offered once
 * more at the end", option 1 of 24 Oct): screens show it as the quiet line "Not answered yet: add
 * it when you know" (flowCopy.ts NOT_KNOWN_YET, "Not known yet", since 30 Nov 2026), and the person adds it through the one change
 * path (withChange) when they know.
 *
 * Pure: no React, no network. States no law.
 */
import type { ReadOtherParty } from "./otherPartiesRead";
import type { StoryEvent } from "./storyEvents";
import type { Checkpoint } from "../intakeCheckpoint";
import { freshSections } from "../storyBasis";
import { isTypedUnsure, isUnsureAnswer } from "./unsureAnswer";
import { locationOf, storyOfMaster } from "../intakeStory";
import { personWordsOnly, withoutGluedAnswers } from "../personWords";
import { userStory } from "../userStory";
import { situationAnswers, situationOf, situationOfCase, firstPageOf, stepFromSituation, SERVED_DATE_QUESTION, JUST_SERVED, nothingFiled, somethingFiled } from "../situation/situation";
import { isKindOfClaim, kindFromStory, storyQuoteFor, wordsInStory } from "../intake/claimKind";
import { CLAIM_TYPES } from "../intake/claimTypes";
import { kindShownName } from "./kindShown";
import { chatQuestionOf, chatSentencesFor, factOfAskedText, factsOfQuestion } from "./factsOfQuestion";
import { formatAmount, parseRecordedAmount } from "../format/recordedAmount";
import { formatForCourt, isRealIsoDate, timeBesideDay } from "../dates";
import { QUESTION_BANK } from "../intake/questionBank";
import { chatMayAsk, dayOfSlot, readFullDay, slotStatus } from "./factStatus";
import { partyName, partyNames, readParties, withHeldOtherName, withHeldYourName, withNameParts, withStartLocation, type PartiesHeld, type ReadPerson } from "../parties/parties";
import { partiesFromOldShapes } from "./oldParties";
import { fitsFactType } from "./factTypes";
import { sideOfParts, sideWordOf, suggestionFromAi, type Side, type SideSource, type SideSuggestion } from "./side";

/** The question each side source is recorded under in the side slot (one place, read by sideSourceOf). */
const SIDE_SOURCE_QUESTION: Record<SideSource, string> = { situation: "situation:started", confirmed: "position:confirmedStage", guided: "guided:role", intake: "intake:yourRole" };
/** Where the side slot's answer came from (the provenance the case record states): the inverse of SIDE_SOURCE_QUESTION. */
export function sideSourceOf(file: CaseFile): SideSource | null {
  const source = file.side.state === "answered" ? file.side.source : null;
  const question = source && source.kind === "answer" ? source.question : null;
  return (Object.entries(SIDE_SOURCE_QUESTION).find(([, asked]) => asked === question)?.[0] as SideSource | undefined) ?? (file.side.state === "answered" ? "intake" : null);
}

// The case file's slots live in their own file, which imports nothing, so a module that reads them as it loads never
// meets this one half-loaded (21 Nov 2026: caseFile -> personWords -> siteQuestions -> guidedFields -> intakeReview ->
// ... -> factRecord read SLOT_FACTS before this file had defined it).
import { SLOT_FACTS, type SlotFact } from "./slotFacts";
import { ANSWERED_ELSEWHERE } from "./answeredElsewhere";
import { OR_OTHER_READING } from "../copy/flowCopy";
import { serviceRulesFor } from "../deadlines/serviceEffectiveDate";
import { claimPartsTotalOf, claimSentenceOf } from "./amounts";
export { SLOT_FACTS, type SlotFact };
export type SlotState = "not-asked" | "answered" | "unsure";
export type SlotSource = { kind: "answer"; question: string } | { kind: "story"; quote: string };
/**
 * `changed`: the value is the person's latest change (the change record, `CASE_FILE_SECTION.changes`).
 * `removed`: the person removed the answer (their latest change): not held, never brought back by an
 * older source, and not asked again by itself (they add it back with "Change").
 * `declined`: the person said the story's value was not right ("No, that's not right"): not known, asked once
 * (factStatus.ts, site owner 11 Nov 2026).
 */
/**
 * `note`: words kept beside a value, never dropped: beside an amount ("plus my costs"; format/recordedAmount.ts
 * amountWithCostsNote), or a person's whole answer beside the Yes or No it opens with (factTypes.ts).
 */
/**
 * `storyPending`: the value is what the AI read from the story, held so it is never asked again, but NOT yet the person's
 * fact (site owner, 9 Dec 2026): shown as "from your story, not yet confirmed" with its quote, it fills no form box and
 * counts no deadline (`confirmedOnly`) until the person confirms it on the one review page ("Your case, together").
 * `workedOut`: a date the reading worked out, not written in its quote ("the day before"). Separate from `confirmed`,
 * which is the asker's "held, never asked again".
 * `otherReading`: the other day its quote's numbers can be ("03/04/2026": March 4 or April 3), shown beside the held day
 * and offered on "Your case, together"; "Yes, this is right" never chooses between them (site owner, 11 Dec 2026).
 */
export type StoryPending = { quote: string; workedOut?: true; otherReading?: string; suggested?: true };
/** Whether a held day is one the story writes outright: not worked out, and not one of two readings. Only such a day may
 * say "If <day> is right, your deadline is …" (stepDeadlines.ts ifRightDeadline); no held day fills a form box. */
export const outrightStoryDay = (mark: StoryPending | undefined): boolean => Boolean(mark) && !mark!.workedOut && !mark!.otherReading;
export type Slot = { state: SlotState; value?: string | number | boolean | string[]; source?: SlotSource; confirmed: boolean; changed?: true; removed?: true; declined?: true; note?: string; storyPending?: StoryPending };
/** `answers`: every answer given to a named question (its id and words), for the step page's dates. */
export type CaseFile = Record<SlotFact, Slot> & {
  answers?: Record<string, string>;
  /** Page 1's answers (by question id) that are the story's and not yet confirmed, each with its quote (`storyPending`):
   * kept out of forms and deadlines (confirmedOnly), shown "from your story, not yet confirmed". */
  storyPendingAnswers?: Record<string, StoryPending>;
  /** Questions answered "I'm not sure" in the review's or the new flow's questions (builder.initialUnknowns), by id: a
   * question whose fact has no slot of its own is settled by this (missingFacts "questions"). Additive. */
  unknownQuestions?: string[];
  /** The new Small Claims flow only (flow/storyStated.ts): a fact with no slot of its own that the story states, not yet
   * confirmed (what was paid, what was tried to settle it). Never set by caseFileOf. Additive. */
  storyStated?: Partial<Record<"paymentHistory" | "settlementEfforts" | "completionDate" | "responseFacts" | "claimAgainst" | "contractPrice" | "amountPaid" | "defenceFiledDate" | "interestFrom" | "interestUnder" | "interestRate", { value: string; quote: string }>>;
  /** Who the other side is when the story gives no name ("your client"), with its story quote (flow/storyStated.ts, set
   * only by withStoryStated). Read only through otherParty.ts otherPartyOf; never a name, never saved as an answer. */
  otherPartyDescribed?: { value: string; quote: string };
  /** The papers the person said are filed, as stored (shown in words with "Anything filed yet"). */
  documents?: string[];
  /**
   * Date questions answered "I don't know yet" that no slot holds (the day a claim was issued):
   * never asked again, folded on the step page like the slots' days (story pack on GitHub, 27 Oct:
   * sc-date-claim-issued asked on the results page and again on the case page).
   */
  unsureDates?: string[];
  /**
   * What an AI reading of the story took the person's side to be: a SUGGESTION with its source (side.ts SideSuggestion), kept
   * BESIDE the side slot and never in it. bringsTheCase, respondsToTheCase and knownSideOf do not read it; suggestedSideOf is
   * its one reader, and gives it only while the person's side is not known. Set by caseFileOf from home.understood and the case
   * reader's picture; never from a person's answer (round 11 (g), 6 Dec 2026).
   */
  sideSuggestion?: SideSuggestion;
  /** The story's words as they are now, for the lines "What we have so far" quotes from it (storyLines.ts); the fact itself is the `story` slot. */
  storyText?: string;
  /**
   * The story the home page showed its reading of ("Here is what we understood"), when it did: the Small Claims chat starts by
   * itself from that same story, never asking for it again (one asker, 23 Nov 2026; Chrome, test of #561, 1.9). Read only.
   */
  storyReadOnHome?: string;
  /** The person's own city and province, given on the home page (intakeStory.ts locationOf): read through heldLocation (C9). */
  /** Where the other person lives (the Family status questions): read through heldOtherPartyCity (C9). */
  otherPartyCity?: string;
  /** Where the children live now (the Family form, the review): read through heldLivingSituation (C9). */
  livingSituation?: string;
  location?: { city: string; province: string };
  /**
   * A kind of claim made by the site, not the person (the guided route's story match or the
   * classifier's suggestion not yet ticked, or an older saved case's unticked match): a PROPOSAL,
   * offered with the story's words, never the claimKind slot's value (site owner, 29 Oct).
   */
  claimKindProposal?: { claimTypeId: string; quote: string | null };
  /** The area the file is for (the checkpoint's court), so readers know whether a Small Claims kind applies. */
  area?: string;
  /** An older saved case with no checkpoint story: the story it saved, read only to word a proposal (claimKindOf). */
  savedStory?: string;
  /** The Small Claims kinds the story reading named as fitting (site owner, 30 Nov 2026, H): offered first on the
   *  Questions page (storyStated.ts kindChoices). A suggestion, never the person's kind. */
  kindsThatFit?: string[];
  /** The facts the AI reading stated, each kept only after caseFile/readingStated.ts checkedStated (design step 5). */
  readStated?: Partial<Record<string, { value: string; quote: string }>>;
  /** The facts the AI reading said the story does not state, or states unclearly: never held from the story (design step 5). */
  readUnclear?: string[];
  /** The story's dated events the AI reading gave, each kept only after caseFile/storyEvents.ts checkedEvents (C4): offered
   *  once on page 2 ("What happened, in order"); the ones the person confirms are saved to the case's events list. */
  readEvents?: StoryEvent[];
  /** The witnesses, experts and contact people the checked reading read from the story (T4 round, item 1b; readingStated.ts
   *  checkedPeople): held for the one confirmation on page 2, never in the parties record until the person confirms. */
  readPeople?: ReadPerson[];
  /** Every other party the checked reading named, each with their own details, when it named two or more (build spec s. 3;
   *  caseFile/otherPartiesRead.ts): held for the Parties step and page 2, never in the parties record until confirmed. */
  readOthers?: ReadOtherParty[];
  /** Every party on the person's own side the checked reading named, when it named two or more (S1's two plaintiffs; the
   *  first is the person): held for page 2's one confirmation, never in the parties record until confirmed. */
  readYours?: ReadOtherParty[];
  /** The person's changes to those events and the ones they removed on page 2 (builder.storyEventsChanged and
   *  builder.storyEventsSetAside), read here once so every page reads the list as they left it (storyEvents.ts eventsAsLeft;
   *  countedFrom.ts: the event a deadline is counted from, owner 16 Dec 2026). Not fact values. */
  storyEventEdits?: { changed: unknown; removed: unknown };
  /** The law-list ids the reading picked for this person (understandCase.ts advice); checked on page 2 (lawAdvice.ts). */
  adviceIds?: string[];
  /** Which of the kind's library items fit the story, and the part of its name the story names (results/storyFit.ts; site
   *  owner, 14 Dec 2026, round 3.5): the checkpoint's flow.storyFit, which page 2 writes through the one writer (useStoryFit.ts) from what /api/case/story-fit read. Read only
   *  through storyFit.ts storyFitOf, which keeps it only for the kind and story the case holds now. */
  storyFit?: unknown;
  /** The drafted reasons the person chose for Form 7A or 9A (A1b; site owner, 23 Dec 2026): the checkpoint's flow.reasonsDraft,
   *  written by POST /api/cases/facts on their "Use these reasons". Read only through forms/reasonsDraft.ts heldReasonsDraft,
   *  which keeps it only while the reasons and the amount are the ones it was drafted for. Not a fact value. */
  reasonsDraft?: unknown;
  /** The drafted reasons last offered for Form 7A or 9A, saved with the case so the same record is never drafted twice (the
   *  owner's decision 2 on #946, 25 Dec 2026): the checkpoint's flow.reasonsDraftOffered, written by POST /api/cases/facts.
   *  Read only through forms/reasonsDraft.ts offeredDraftFor, which reuses it only while the record gives its key. */
  reasonsDraftOffered?: unknown;
  /** Each piece of evidence the person said they have: the checklist item they moved it to and the files uploaded for it (the
   *  owner's items 4 and 5 of 25 Dec 2026): the checkpoint's flow.evidenceItems, written by POST /api/cases/facts. Read only
   *  through evidence/evidenceItemLinks.ts heldEvidenceItemLinks. Not a fact value. */
  evidenceItemLinks?: unknown;
  /** The story's words a ticked suggestion was shown with (kept with the tick). */
  claimKindQuote?: string;
  /**
   * What the person recorded for each element of their kind of claim (the depth questions, the Form 7A
   * section's "I have this" / "I don't have this"), as the saved case keeps it: read by the Form 7A
   * section on every Small Claims route, never rebuilt from a screen's copy (site owner, 30 Oct).
   */
  elementStates?: Record<string, unknown>;
  /** The AI's suggested kind waiting for the person's "That's right" / "Not quite" (the guided route). */
  claimKindPending?: { claimTypeId: string; quote: string | null };
  /** Kinds the person said are not theirs ("Not quite"): never offered again, never sent to an AI as known. */
  claimKindRemoved?: string[];
  /** The facts the person changed or removed with "Change" (the change record), oldest change first. */
  changedFacts?: SlotFact[];
  /**
   * The questions the person answered in the review, as the saved case records them
   * (CASE_FILE_SECTION.answeredInReview): the review keeps each shown, answered, in its place, after a
   * reload, in a second tab and on every screen, never from a list held in the page (fault 1, 31 Oct).
   */
  answeredInReview?: string[];
  /**
   * The parties (site owner, 14 Nov 2026, rules 1 and 2): the person and every other party, each its own entry, from the
   * case record (CASE_FILE_SECTION.parties, written by caseWrite.ts writeParties). An older case with no record: read from
   * what it holds (`recorded: false`), never written back. Every page and form reads the parties here.
   */
  parties: PartiesHeld;
};

/** Where the case file keeps what it adds: the facts answered "not sure", and the questions answered in the review. */
export const CASE_FILE_SECTION = "caseFile";

const isSlot = (fact: string): fact is SlotFact => (SLOT_FACTS as readonly string[]).includes(fact);
const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);

/** An answer that gives nothing but "I don't know": kept as unsure, never as a value (the one test, unsureAnswer.ts). */
export { isUnsureAnswer };

const blank = (value: unknown) =>
  value === undefined || value === null || (typeof value === "string" && !value.trim()) || (Array.isArray(value) && value.length === 0);

export function emptyCaseFile(): CaseFile {
  return { ...Object.fromEntries(SLOT_FACTS.map((fact) => [fact, { state: "not-asked", confirmed: false }])), parties: { list: [], recorded: false } } as unknown as CaseFile;
}

/**
 * "No court date yet", "none", "nothing scheduled": an answer to a court-date question that says there
 * is none, kept as the person's answer, never as a rough day (26 Oct re-test, case 14: "No court date
 * yet (day not given yet)").
 */
export function saysNoDateYet(value: unknown): boolean {
  if (typeof value !== "string") return false;
  return /^\s*(?:no(?:pe)?|none(?: yet)?|not yet|nothing (?:scheduled|set|booked)(?: yet)?|no(?:t)? (?:any )?(?:court |next )?(?:dates?|hearings?|conferences?|appearances?)(?: (?:yet|scheduled|set|booked))*(?: yet)?|there (?:is|are) no (?:court )?(?:dates?|hearings?|conferences?)(?: (?:yet|scheduled|set))*)\s*[.!]?\s*$/i.test(value);
}
/** The slots a "no date yet" answer can close. */
const COURT_DAYS = new Set<SlotFact>(["conferenceDate", "courtDate"]);

/** The facts a box or a chat reply holds as typed words, whose copy can fall behind the record's newest answer (Chrome check of #544, F1 and F3). */
export const NEWEST_TYPED_FACTS = new Set<SlotFact>(["amount", "otherParty", "wants", "whenHappened", "outcome"]);

/** The slots that hold a day. */
const DATED = new Set<SlotFact>(["whenHappened", "servedDate", "claimAgainstYouServedDate", "conferenceDate", "courtDate"]);

// The one full day an answer's words give (readFullDay) and the day a slot holds (dayOfSlot) are factStatus.ts's, so the
// step card's waiting day reads a day the same way the record does (judge readers on c967e204, story 26).
export { dayOfSlot };

/** The next court date is the conference: the same day in both slots (case 16), listed once. */
export function courtDateIsConference(file: CaseFile): boolean {
  const court = dayOfSlot(file.courtDate);
  return court !== null && court === dayOfSlot(file.conferenceDate);
}

/** "We were married in Lisbon, Portugal in 2009": the place named, with the words it came from, or null. */
export function marriedWhereIn(story: string): { place: string; quote: string } | null {
  const match = /\b(?:[Ww]e|I)\s+(?:were|was|got)\s+married\s+in\s+((?:[A-Z][\w'.-]*)(?:[ ,]+(?:[A-Z][\w'.-]*))*)/.exec(story);
  if (!match) return null;
  const place = match[1].replace(/[ ,]+$/, "").trim();
  return place ? { place, quote: match[0] } : null;
}

/** An answer that starts by naming a conference ("Case conference on …", "Conference on …"). */
const LEADS_WITH_CONFERENCE = /^\s*(?:(?:case|settlement|trial management|pre-?trial)\s+)?conference\b/i;

/** Records one answer into the file: the first answer stands; an unsure one never covers a real one. */
export function give(file: CaseFile, fact: string, value: unknown, question: string) {
  // "Next court date" answers one of two slots: the conference date when the answer leads with a
  // conference ("Case conference on November 16, 2026"), else the court date. Conference audit,
  // 2026-10-26: family's box kept a case conference only in the typed words; "Trial on March 3,
  // 2027, set at the settlement conference" stays the court date (reviewer).
  if (/(?:^|:)upcomingCourtDate$/.test(question)) {
    const leads = typeof value === "string" && LEADS_WITH_CONFERENCE.test(value);
    if ((fact === "conferenceDate") !== leads) return;
  }
  if (!isSlot(fact) || blank(value)) return;
  // The side slot holds "bringing" or "responding" and nothing else (side.ts): a form's own word ("plaintiff", "applicant"),
  // the chat's label ("Bringing the claim (plaintiff)") and an older "starting" are normalised here, once, and words that
  // name neither side are not kept. 4 of 282 saved staging cases held such a word (5 Dec 2026).
  if (fact === "side" && !isUnsureAnswer(value)) {
    const side = sideWordOf(value);
    if (!side) return;
    value = side;
  }
  const slot = file[fact];
  if (isUnsureAnswer(value)) {
    if (slot.state === "not-asked") file[fact] = { state: "unsure", source: { kind: "answer", question }, confirmed: true };
    return;
  }
  if (slot.state === "answered") return;
  // "No court date yet" answers the question: there is none (26 Oct re-test, case 14).
  if (COURT_DAYS.has(fact) && saysNoDateYet(value)) {
    file[fact] = { state: "answered", value: String(value).trim(), source: { kind: "answer", question }, confirmed: true };
    return;
  }
  // A rough time ("last summer", "June 2026") is kept as given, but is not the day itself:
  // the fact stays unsure, never asked again; the step page shows it folded (item 12; site owner, 31 Oct).
  // Only a value of the fact's type is kept (factTypes.ts; decision 1, 18 Nov 2026): a sentence is never a yes or no,
  // words are never an amount, a place is never a name. What does not fit is not kept: the fact stays to ask, and the
  // person's words stay in the answer they gave.
  const fits = fitsFactType(fact, value);
  if (!fits.ok) return;
  if (DATED.has(fact) && typeof value === "string" && !isRealIsoDate(value) && !readFullDay(value)) {
    if (slot.state === "not-asked") file[fact] = { state: "unsure", value, source: { kind: "answer", question }, confirmed: true };
    return;
  }
  // An amount is its sum: "$2,400 plus my costs" is 2400, with "plus my costs" kept as its note (finding 10).
  file[fact] = { state: "answered", value: fits.value, source: { kind: "answer", question }, confirmed: true, ...(fits.note ? { note: fits.note } : {}) };
}

/** Marks a fact unsure ("not sure", a skip), unless it was answered. */
function unsure(file: CaseFile, fact: string, question: string) {
  if (isSlot(fact) && file[fact].state === "not-asked") file[fact] = { state: "unsure", source: { kind: "answer", question }, confirmed: true };
}

/** Each element record a depth question answered (elementStateMap.ts): its words, or "not sure", under the question's facts. */
function depthAnswers(file: CaseFile, records: Record<string, unknown>) {
  for (const value of Object.values(records)) {
    const record = object(value);
    if (typeof record.questionId !== "string") continue;
    const words = typeof record.userText === "string" ? record.userText.trim() : "";
    for (const fact of slotsOf(record.questionId)) {
      if (record.state === "provided" && words) give(file, fact, words, record.questionId);
      else if (record.state === "cannot-provide") unsure(file, fact, record.questionId);
    }
  }
}

/**
 * "What kind of dispute is this?" keeps its answer as a code (facts.disputeCategory, the extractor's
 * list): the question's own choice words for it, so the answer is shown as given (26 Oct re-test,
 * case 20: "Unpaid money owed to you" confirmed in the chat, then "Kind of claim: Not sure yet:
 * nothing in your story shows it" and no line in "What we have so far").
 */
export const DISPUTE_CATEGORY_WORDS: Record<string, string> = {
  "unpaid-money": "Unpaid money owed to you",
  "contract-dispute": "A contract or agreement dispute",
  "property-damage": "Property damage",
  "loan-or-debt": "A loan or debt",
  "work-or-services": "Work or a service you paid for (e.g. a contractor)",
  "deposit-refund": "A deposit that wasn't returned",
  "consumer-purchase": "A consumer purchase problem",
  "vehicle-dispute": "A vehicle-related dispute",
  defamation: "Something said about you (defamation)",
  "personal-injury": "A personal injury (a fall, an animal bite, or similar)",
  other: "Something else",
};

/** Every slot an answer to this question gives (its facts that are slots). */
// Whether a slot may still be asked (the one function): used here only for reading; the one asker's is heldAnswer.ts stillToAsk.
const stillOpen = (slot: Slot) => { const status = slotStatus(slot); return status === "ask" || status === "offer"; };
const slotsOf = (questionId: string, surface?: string): SlotFact[] => factsOfQuestion(questionId, surface).filter(isSlot);

/**
 * The case file for an intake checkpoint, and (on the results and case pages) the saved
 * case's master result, which adds the saved position: the dates given on the step page,
 * the stage chosen there, and a kind of claim chosen.
 */
/**
 * The questions this case recorded as asked on the home page, by their words (the story reading's questions and the
 * drafts of them): personWords.ts personWordsOnly removes exactly these, and the site's fixed list, from a story saved
 * the old way (site owner, 14 Nov 2026, item B).
 */
export function askedQuestionsOf(checkpoint: Checkpoint | null | undefined): string[] {
  const home = object(object(checkpoint?.sections).home);
  return [home.understoodAnswers, home.draftAnswers].flatMap((list) => (Array.isArray(list) ? list : []))
    .map((item) => object(item).question)
    .filter((question): question is string => typeof question === "string" && question.trim().length > 0)
    .map((question) => question.trim());
}

export function caseFileOf(checkpoint: Checkpoint | null, master?: unknown): CaseFile {
  const file = emptyCaseFile();
  const sections = checkpoint ? freshSections(checkpoint) : {};
  // The story fit page 2 wrote (flow.storyFit; results/storyFit.ts reads it, for this kind and story only).
  if (object(sections.flow).storyFit !== undefined) file.storyFit = object(sections.flow).storyFit;
  // The drafted reasons the person chose (flow.reasonsDraft; forms/reasonsDraft.ts reads it, for these reasons and amount only).
  if (object(sections.flow).reasonsDraft !== undefined) file.reasonsDraft = object(sections.flow).reasonsDraft;
  // The drafted reasons last offered (flow.reasonsDraftOffered; forms/reasonsDraft.ts offeredDraftFor reuses them for the same input only).
  if (object(sections.flow).reasonsDraftOffered !== undefined) file.reasonsDraftOffered = object(sections.flow).reasonsDraftOffered;
  // Each evidence item's moved link and uploaded files (flow.evidenceItems; evidence/evidenceItemLinks.ts reads it).
  if (object(sections.flow).evidenceItems !== undefined) file.evidenceItemLinks = object(sections.flow).evidenceItems;
  // The person's changes to the story's events and their removals (page 2, C4): the list as they left it (countedFrom.ts).
  const eventEdits = object(sections.builder);
  if (eventEdits.storyEventsChanged !== undefined || eventEdits.storyEventsSetAside !== undefined) file.storyEventEdits = { changed: eventEdits.storyEventsChanged, removed: eventEdits.storyEventsSetAside };
  const court = checkpoint?.courtPath ?? (typeof object(master).courtPath === "string" ? (object(master).courtPath as string) : null);

  // 0. A step the person chose on the step page is their latest answer to "where the case is":
  // it wins over the stage given at the start (reviewer, 2026-10-24: a later correction never won).
  const position = object(object(master).position);
  if (typeof position.stepId === "string" && position.stepId) give(file, "stage", position.stepId, "step");
  // How the papers were served, as the step page recorded it (position.service, per date question): the method in its own
  // words, so no other place asks it again (C9, 23 Nov 2026).
  const serviceCourt = court === "small-claims" || court === "civil" || court === "family" ? court : null;
  for (const [questionId, entry] of Object.entries(object(position.service))) {
    const method = object(entry).method;
    if (typeof method !== "string" || !method) continue;
    const words = serviceCourt ? serviceRulesFor(serviceCourt, questionId).find((rule) => rule.method === method)?.label : undefined;
    give(file, "serviceMethod", words ?? method, "step");
  }
  // Likewise a kind of claim they chose themselves (the overview's list, CLAIM_KIND_QUESTION).
  if (typeof position.claimKind === "string" && (position.claimKind === "not-sure" || isKindOfClaim(position.claimKind))) give(file, "claimKind", position.claimKind, CLAIM_KIND_QUESTION);

  // 1. The situation answers: the person's own, never tied to the story.
  const situation = situationOf(sections);
  // The side: the one owner (side.ts), over every place that holds a copy of it, in its one order. The other places that
  // used to give the slot a word (a form's box, the chat's role) now only fill it when the owner finds none, and then
  // through the same normalising `give`.
  const intakeCopy = object(object(master).intakeData);
  const intakeExtra = object(intakeCopy.extra);
  // A saved case whose checkpoint cannot be read (readCheckpoint refuses it) still has its start answer in the saved data:
  // the side reads it from there, as it always did (sideFromParts read situationOfCase), so a person is not left without one.
  const sideAnswer = sideOfParts({
    situation: checkpoint ? situation : situationOfCase(master),
    confirmedStage: typeof position.confirmedStage === "string" ? position.confirmedStage : null,
    chatRole: object(object(sections.guided).facts).role ?? object(object(master).intakeFacts).role,
    formWords: [object(sections.civil?.input).yourRole, object(sections.family).yourRole, object(sections["small-claims"]?.input).yourRole, intakeExtra.yourRole, object(intakeExtra.civilInput).yourRole, intakeCopy.yourRole, object(intakeExtra.personAnswers).side],
  });
  if (sideAnswer) give(file, "side", sideAnswer.value, SIDE_SOURCE_QUESTION[sideAnswer.source]);
  if (situation.court) give(file, "court", situation.court, "situation:court");
  else if (court) give(file, "court", court, "situation:court");
  // Served: the step they picked since (a conference set, a motion), or responding (conference audit).
  const servedStep = situation.where === "served" ? stepFromSituation(situation, situation.court ?? court) : null;
  if (servedStep) give(file, "stage", servedStep, "situation:stage");
  else if (situation.where === "served") give(file, "stage", "responding", "situation:where");
  if (nothingFiled(situation)) give(file, "stage", "starting-case", "situation:filed");
  if (situation.where === "going" && situation.stage === "not-sure") give(file, "stage", "not-sure", "situation:stage");
  // The step itself, never the raw answer: "I started the case and the other side has made a claim against me" is kept as a
  // token until the court names the step (situation.ts COUNTERCLAIMED).
  else if (situation.where === "going" && stepFromSituation(situation, situation.court ?? court)) give(file, "stage", stepFromSituation(situation, situation.court ?? court), "situation:stage");
  // An older record: "something filed" when starting is a case that has started (stageFromSituation agrees).
  if (somethingFiled(situation)) give(file, "stage", "already-started", "situation:filed");
  // "I want to start a case" says nothing is filed (an older start's "something has been filed" is kept).
  if (situation.where === "starting") give(file, "filed", somethingFiled(situation), "situation:filed");
  if (situation.where === "going" || situation.where === "served") give(file, "filed", true, "situation:where");
  if (situation.papers) give(file, "papers", situation.papers === "not-sure" ? "not-sure" : firstPageOf(situation.papers)?.title ?? situation.papers, "situation:papers");
  // The day the papers were received is the day of THAT document's service: the defendant's claim (Form 10A) is its own event with its
  // own slot, never the day the plaintiff's claim was served (dates job, 7 Dec 2026; the court's own two documents).
  if (situation.receivedOn) give(file, situation.papers === "small-claims-10A" ? "claimAgainstYouServedDate" : "servedDate", situation.receivedOn === "unknown" ? "unknown" : situation.receivedOn, "situation:received");

  // 2. Each area's own form (civil, Family, the Small Claims form).
  // The answers given to the story reading's questions on the home page (HomeLocationGate,
  // home:understoodAnswers): the person's own, so the fact each question asks for is held, by the
  // question's own words (factsOfQuestion.ts factOfAskedText). Before, nothing else knew of them
  // (Charter re-test 27 Oct: "What you want" was offered from a story sentence after the person
  // had answered it, declaration included).
  const homeAnswers = object(sections.home).understoodAnswers;
  for (const item of Array.isArray(homeAnswers) ? homeAnswers : []) {
    const { id, question, answer } = object(item);
    if (typeof question !== "string" || typeof answer !== "string" || !answer.trim()) continue;
    // A site question (questions/factQuestions.ts) by its id: its facts exactly. Only an answer saved before 19 Nov 2026,
    // to a question the model wrote, is read by its words.
    if (typeof id === "string" && id) {
      for (const fact of slotsOf(id)) give(file, fact, answer.trim(), `home:${id}`);
      continue;
    }
    const fact = factOfAskedText(question, { responding: respondsToTheCase(file) });
    if (fact) give(file, fact, answer.trim(), `home:${fact}`);
  }
  // The other party the story reading named, accepted by the person on the home page (understoodOtherParty.ts; B1).
  const homeOtherParty = object(sections.home).otherParty;
  if (typeof homeOtherParty === "string" && homeOtherParty.trim()) give(file, "otherParty", homeOtherParty.trim(), "home:otherParty");

  const forms: [Record<string, unknown>, string][] = [
    [object(sections.civil?.input), "civil"],
    [object(sections.family), "family"],
    [object(sections["small-claims"]?.input), "small-claims"],
  ];
  for (const [values, area] of forms) {
    for (const [key, value] of Object.entries(values)) {
      if (key === "facts") continue;
      // Where the case is, once the start answered it, is the start's answer: a form's stage is then a copy (the
      // form shows the start's answer in place of its own box, so the person gave none there), from the story's
      // guess or from the analysis input read back (caseRecord.ts storedIntakeValues). Read as an answer, it replaced
      // "I'm not sure" given at the start, and the step page asked "Where is your case?" again (founder's Chrome
      // check of #541, 2 Nov, step 2, Small Claims). Every court.
      if (key === "caseStage" && situation.where) continue;
      // Family's "married" is a yes / no / not sure, read with the triage's answer below (one fact, never the word "yes").
      if (area === "family" && key === "married") continue;
      // The Small Claims form starts with "Nothing filed yet" ticked: only an answer the person changed counts.
      if (area === "small-claims" && key === "filedDocuments" && strings(value).join() === "nothing") continue;
      // Words the one asker's fill put in a Small Claims box (asker.ts; "small-claims".filledWords) are a copy of an
      // answer held elsewhere, never an answer of their own: the box follows the newest answer instead (Chrome check
      // of #542, 3 Nov, B3: the box kept "$2,650.00" after the amount was changed to $2,400). Typed over, it counts.
      if (area === "small-claims" && typeof value === "string" && value.trim() && object(sections["small-claims"]?.filledWords)[key] === value) continue;
      // A form's "not sure" is its starting value, never asked by itself: no answer (the
      // questions one at a time record a skip separately, which is a "not sure").
      if (value === "not-sure") continue;
      const list = strings(value);
      if (Array.isArray(value) && list.every((item) => item === "not-sure")) continue;
      const said = Array.isArray(value) ? list.filter((item) => item !== "not-sure") : value;
      // A list of documents also answers whether anything is filed.
      if ((key === "documents" || key === "filedDocuments") && Array.isArray(said) && said.length) give(file, "filed", !(said.length === 1 && said[0] === "nothing"), `${area}:${key}`);
      for (const fact of slotsOf(key)) give(file, fact, said, `${area}:${key}`);
    }
  }
  // Family keeps the day served in its own field or the timeline; the children in one line.
  const family = object(sections.family);
  if (typeof family.servedDate === "string") give(file, "servedDate", family.servedDate, "family:servedDate");

  // 3. Small Claims guided answers (typed, or confirmed from the story's proposals).
  const guided = object(sections.guided);
  const answers: Record<string, string> = {};
  for (const answer of Array.isArray(guided.earlierAnswers) ? guided.earlierAnswers : []) {
    const item = object(answer);
    if (typeof item.questionId === "string" && typeof item.answerText === "string") answers[item.questionId] ??= item.answerText;
    if (typeof item.questionId === "string") for (const fact of slotsOf(item.questionId)) give(file, fact, item.answerText, item.questionId);
  }
  // The depth questions' typed answers are kept in the depth record (guided.depthStateMap: each element's answer, in the
  // person's words, with the question that asked it), not among earlierAnswers: what was agreed comes from there too, so a
  // question in other words (the AI's "What are the specific terms of the contract...?") is never asked after it (C9,
  // 23 Nov 2026). "I don't know" there is "not sure". An older saved case keeps the same record in its analysis copy (below).
  depthAnswers(file, object(guided.depthStateMap));
  const guidedFacts = object(guided.facts);
  for (const id of strings(guided.answeredIds)) {
    for (const fact of slotsOf(id)) {
      if (file[fact].state !== "not-asked") continue;
      // The answer's own words where the question keeps them (its captured field); a dated
      // fact with no words kept is unsure (never asked again; the step page shows it folded).
      const field = QUESTION_BANK.find((question) => question.id === id)?.capturesField;
      const captured = field ? guidedFacts[field] : id === "sc-orient-role" ? guidedFacts.role : id === "sc-orient-dispute-category" && typeof guidedFacts.disputeCategory === "string" ? DISPUTE_CATEGORY_WORDS[guidedFacts.disputeCategory] : undefined;
      if (captured === undefined && DATED.has(fact)) unsure(file, fact, id);
      else if (captured === undefined) file[fact] = { state: "answered", source: { kind: "answer", question: id }, confirmed: true };
      else give(file, fact, captured, id);
    }
  }
  // The guided route's kind: the person's when they ticked it ("That's right"), else a proposal only.
  const matched = object(guided.matchedClaimType);
  if (typeof matched.claimTypeId === "string" && isKindOfClaim(matched.claimTypeId)) {
    if (matched.userConfirmed === true) {
      give(file, "claimKind", matched.claimTypeId, CLAIM_KIND_TICKED);
      if (typeof matched.quote === "string") file.claimKindQuote ??= matched.quote;
    }
    else file.claimKindProposal ??= { claimTypeId: matched.claimTypeId, quote: typeof matched.quote === "string" ? matched.quote : null };
  }
  // The AI's suggestion waiting for an answer, and the kinds the person turned down (aiCaseContext.ts).
  const pending = object(guided.pendingSuggestion);
  if (typeof pending.claimTypeId === "string" && isKindOfClaim(pending.claimTypeId)) file.claimKindPending = { claimTypeId: pending.claimTypeId, quote: typeof pending.quote === "string" ? pending.quote : null };
  const turnedDown = strings(guided.rejectedSuggestionIds);
  if (turnedDown.length) file.claimKindRemoved = turnedDown;

  // 4. The review's answers, and its "I don't know yet".
  const builder = object(sections.builder);
  // An answer page 1 held from the story (builder.storyHeld, its value as written there) is the story's, not yet the
  // person's, while it still holds that value (site owner, 9 Dec 2026): confirmed on "Your case, together", which clears
  // the mark, or changed by the person, whose new value is theirs.
  const storyHeld = object(builder.storyHeld);
  const pendingAnswers: Record<string, StoryPending> = {};
  for (const [id, answer] of Object.entries(object(builder.initialAnswers))) {
    if (typeof answer === "string") answers[id] ??= answer;
    const held = object(storyHeld[id]);
    const pending: StoryPending | null = typeof answer === "string" && held.value === answer ? { quote: typeof held.quote === "string" ? held.quote : "", ...(held.workedOut === true ? { workedOut: true as const } : {}), ...(typeof held.otherReading === "string" && isRealIsoDate(held.otherReading) ? { otherReading: held.otherReading } : {}), ...(held.suggested === true ? { suggested: true as const } : {}) } : null;
    if (pending && answers[id] === answer) pendingAnswers[id] = pending;
    for (const fact of slotsOf(id)) give(file, fact, answer, `review:${id}`);
  }
  // The slots are marked last of all (markStoryPending, after the change and fact records): page 1's write of the same
  // answers is also in the change record, which rebuilds each slot (everywhere review of #715, 9 Dec 2026, finding 1).
  if (Object.keys(pendingAnswers).length) file.storyPendingAnswers = pendingAnswers;
  for (const id of strings(builder.initialUnknowns)) for (const fact of slotsOf(id)) unsure(file, fact, `review:${id}`);
  if (strings(builder.initialUnknowns).length) file.unknownQuestions = [...new Set(strings(builder.initialUnknowns))];
  // Skipped in the questions one at a time (civil, Family).
  for (const key of strings(object(sections["form-chat"]).skipped)) for (const fact of slotsOf(key)) unsure(file, fact, `chat:${key}`);

  // 5. The Family triage.
  const triage = object(object(builder.triageState).record);
  // Where the other person lives, as the person answered it there (C9): read through heldOtherPartyCity.
  if (typeof triage.otherPartyMunicipality === "string" && triage.otherPartyMunicipality.trim() && triage.otherPartyMunicipality !== "not-yet") file.otherPartyCity = triage.otherPartyMunicipality.trim();
  // Where the children live now, as the Family form or the review holds it (C9): read through heldLivingSituation.
  // Else the person's answer to the same question asked in other words (the home page, the chat: ANSWERED_ELSEWHERE).
  const livingElsewhere = answeredInIntake(sections).filter((item) => ANSWERED_ELSEWHERE.currentLivingSituation.test(item.question)).map((item) => item.answer).join("\n");
  const living = object(sections.family).currentLivingSituation ?? object(builder.initialAnswers).currentLivingSituation;
  if (typeof living === "string" && living.trim() && !isUnsureAnswer(living)) file.livingSituation = living.trim();
  else if (livingElsewhere.trim()) file.livingSituation = livingElsewhere.trim();
  const yesNo = (value: unknown) => (value === "yes" ? true : value === "no" ? false : value === "unsure" ? "not-sure" : undefined);
  if (yesNo(triage.marriedToOtherParty) !== undefined) give(file, "married", yesNo(triage.marriedToOtherParty), "married-to-other-party");
  // The same question asked early by the Family questions (guidedFields.ts "married"; Chrome pass 3, S7): one answer, one fact.
  else if (yesNo(object(sections.family).married) !== undefined) give(file, "married", yesNo(object(sections.family).married), "family:married");
  // Where they married, carried from the story's own sentence once the person says they were
  // married (item 12, case 14: a marriage abroad is a fact to carry, never assumed Ontario).
  if (file.married.state === "answered" && file.married.value === true && file.marriedWhere.state === "not-asked") {
    const said = marriedWhereIn(String(object(sections.story).text ?? ""));
    if (said) file.marriedWhere = { state: "answered", value: said.place, source: { kind: "story", quote: said.quote }, confirmed: false };
  }
  if (yesNo(triage.caseInvolvesChildren) !== undefined) give(file, "children", yesNo(triage.caseInvolvesChildren), "case-involves-children");
  else if (yesNo(triage.haveChildTogether) !== undefined) give(file, "children", yesNo(triage.haveChildTogether), "child-together");

  // 6. The case file's own record of "not sure" answers.
  for (const [fact, entry] of Object.entries(object(object(sections[CASE_FILE_SECTION]).unsure))) unsure(file, fact, String(object(entry).question ?? "unsure"));

  // 7. The saved case: dates given on the step page, the stage and kind of claim chosen there.
  // A date the step page kept from the story by itself counts deadlines but is not the person's answer: never read as one
  // ("When it happened" stayed the person's "March 2026"; Chrome check of production c38e69fd, B2).
  const dates = object(position.dateAnswers);
  const keptFromStory = new Set(Array.isArray(position.datesFromStory) ? position.datesFromStory : []);
  // A day given there to work out a deadline never replaces "When it happened" given anywhere else (whenGivenElsewhere).
  // Nor is the day a plaintiff served their own claim the day they got papers (servedDate), question-to-fact audit, 11 Nov.
  for (const [id, value] of Object.entries(dates)) if (!keptFromStory.has(id)) for (const fact of slotsOf(id)) if (!(STEP_DATE_NEVER_REPLACES.has(fact) && givenElsewhere(fact, file[fact])) && !(fact === "servedDate" && bringsTheCase(file))) give(file, fact, value, id);
  // An older saved case (before 29 Oct) kept the kind in the analysis copy (intakeData.extra): read
  // here only, as a fallback: ticked, it is the person's; unticked, a proposal (claim type, rule 3).
  const extra = object(object(object(master).intakeData).extra);
  if (typeof extra.confirmedClaimTypeId === "string" && isKindOfClaim(extra.confirmedClaimTypeId)) {
    if (extra.claimTypeUserConfirmed === true) {
      give(file, "claimKind", extra.confirmedClaimTypeId, CLAIM_KIND_TICKED);
      if (typeof extra.claimTypeQuote === "string") file.claimKindQuote ??= extra.claimTypeQuote;
    }
    else file.claimKindProposal ??= { claimTypeId: extra.confirmedClaimTypeId, quote: typeof extra.claimTypeQuote === "string" ? extra.claimTypeQuote : null };
  }
  // An older saved case with no checkpoint kept the issues picked on a civil or Family form only in its
  // analysis copy: read here only, as a fallback (route-implied, like the form's own answer).
  const savedArea = court ?? object(object(master).intakeData).courtPath;
  if (!checkpoint && (savedArea === "civil" || savedArea === "family") && strings(extra.issues).length) give(file, "claimKind", strings(extra.issues), `${savedArea}:issues`);
  // The element record the analysis saved with the case (the depth phase's answers), for the Form 7A section.
  const savedElementStates = object(extra.elementStateMap);
  // The element map: the analysis copy, then the checkpoint's own over it, element by element: the chat's depth record
  // (guided.depthStateMap) and the new flow's map built when the kind is confirmed (flow.elementStates,
  // flow/elementMapForKind.ts). The checkpoint's was read only for its answers, so a map built or answered there never
  // reached the Form 7A checklist (site owner, 27 Nov 2026, decision 1: a contractor case with no map saved, every "I have
  // this" threw). The new flow's is its own field: a "guided" section means the chat ran (chatRecorded below).
  const elementStates = { ...savedElementStates, ...object(object(sections.guided).depthStateMap), ...object(object(sections.flow).elementStates) };
  if (Object.keys(elementStates).length) file.elementStates = elementStates;
  depthAnswers(file, savedElementStates);
  // The checkpoint keeps the Small Claims chat's own record (its "guided" section, which "Start the questions again" resets).
  const chatRecorded = Boolean(checkpoint && checkpoint.sections.guided);
  for (const answer of Array.isArray(object(master).intakeAnswers) ? (object(master).intakeAnswers as unknown[]) : []) {
    const item = object(answer);
    if (typeof item.questionId === "string" && typeof item.answerText === "string") answers[item.questionId] ??= item.answerText;
    // The saved copy of the guided answers gives a fact only where the checkpoint holds no record of the guided
    // chat (an older saved case, or a reload before the checkpoint caught up: verifyNotSureGoalReview). Where the
    // checkpoint keeps the chat's record, its answers are the one copy, so an answer emptied there (a side change,
    // the story-version rule, "Start the questions again") is not brought back from this copy. It was the kind of
    // claim only: Chrome check of #542 (3 Nov, A3) -- the restart emptied "When it happened", this copy still
    // held it, so the chat never asked it again and, after the next analysis, no screen showed it.
    if (typeof item.questionId === "string" && !chatRecorded) for (const fact of slotsOf(item.questionId)) if (!(fact === "claimKind" && checkpoint)) give(file, fact, item.answerText, item.questionId);
  }
  // A date question answered "I don't know yet", in the review or in words, whatever slot it has or not:
  // only an actual "not sure" marks it, and never once the question or its fact has a real answer from
  // any source read above -- the review after the mark, the chat, the saved copy, the step page's
  // dates, a form's box (latest answer wins; 1 Nov: the mark was kept whatever the answer).
  const realAnswers = new Set<string>();
  const real = (id: unknown, words: unknown) => { if (typeof id === "string" && typeof words === "string" && words.trim() && !isUnsureAnswer(words)) realAnswers.add(id); };
  for (const [id, words] of Object.entries(object(builder.initialAnswers))) real(id, words);
  for (const answer of [...(Array.isArray(guided.earlierAnswers) ? guided.earlierAnswers : []), ...(Array.isArray(object(master).intakeAnswers) ? (object(master).intakeAnswers as unknown[]) : [])]) real(object(answer).questionId, object(answer).answerText);
  for (const [id, value] of Object.entries(dates)) real(id, value);
  // A date offered from the story and answered "I'm not sure" (offerChoice.ts, key "date:<question id>"): that question
  // only, never asked again (site owner, 14 Nov 2026, decision 2).
  // (Read here, not through offerChoice.ts, which imports this module.)
  const offerUnsureDates = Object.entries(object(object(sections[CASE_FILE_SECTION]).offerChoices)).filter(([key, choice]) => choice === "unsure" && key.startsWith("date:")).map(([key]) => key.slice("date:".length));
  const saidUnsure = [...strings(builder.initialUnknowns), ...offerUnsureDates, ...Object.entries(answers).filter(([, words]) => isUnsureAnswer(words)).map(([id]) => id)];
  const unsureDates = saidUnsure.filter((id) => /-date-/.test(id) && !realAnswers.has(id) && !slotsOf(id).some((fact) => file[fact].state === "answered"));
  if (unsureDates.length) file.unsureDates = [...new Set(unsureDates)];
  file.answers = answers;
  // The papers filed, as answered in any area's list (case 16: "the filed application and answer").
  // And the papers named in the situation answers ("I was served with a Plaintiff's Claim"), so "Anything
  // filed yet: Yes" names them in every area, not only where a form listed them (26 Oct re-test).
  const startCourt = situation.court ?? court;
  const startAnswers = startCourt === "small-claims" || startCourt === "civil" || startCourt === "family" ? situationAnswers(startCourt, situation) : null;
  const fromStart = startAnswers?.documents ?? [];
  // The side is worded by the one function (sideWords.ts sideLabelOf) wherever a page shows it; no copy of the words is held here.
  const listed = [...fromStart, ...forms.flatMap(([values]) => [values.documents, values.filedDocuments]).flatMap((value) => strings(value))].filter((item) => item !== "nothing" && item !== "not-sure");
  if (listed.length) file.documents = [...new Set(listed)];
  // The person's story sentences only: a home-page answer glued on before 19 Nov 2026 is not part of it (personWords.ts
  // withoutGluedAnswers; Chrome pass 3 on #550: the answers printed in the Form 7A reasons box). The answer itself is
  // still held, from home.understoodAnswers.
  file.storyText = withoutGluedAnswers(String(object(sections.story).text ?? ""), answeredInIntake(sections).map((item) => item.answer));
  { const home = object(sections.home); if (home.understood && typeof home.readFrom === "string" && home.readFrom.trim()) file.storyReadOnHome = home.readFrom.trim(); }
  // The AI's reading of the side, as a suggestion with its source, beside the side slot (side.ts): the home page's reading of this
  // story first, else the case reader's picture and the words it quoted. Mapped once, through aiSideOf.
  { const home = object(sections.home);
    const fromReading = home.understood && typeof home.readFrom === "string" && home.readFrom.trim() ? suggestionFromAi(object(object(home.understood).understanding).suggestedSide, "story-reading") : null;
    const picture = object(object(master).casePicture).side;
    const fromPicture = suggestionFromAi(object(picture).value, "case-reader", object(picture).quote);
    const suggestion = fromReading ?? fromPicture;
    if (suggestion) file.sideSuggestion = suggestion; }
  file.area = checkpoint?.courtPath ?? court ?? undefined;
  // The story a saved case holds when this checkpoint has none: its saved checkpoint's, else the person's words an older
  // intake kept (userStory.ts: its story field, civil's facts, or the story inside the labelled record), never the raw
  // labelled record ("Court path: ... / Main story: ...") and never "" while the older story field holds the words (Part 1.4,
  // round of 10 Dec 2026: the Case file page said "Not recorded." for a saved story).
  if (!file.storyText.trim() && master) file.savedStory = storyOfMaster({ intakeCheckpoint: object(master).intakeCheckpoint }) || userStory(object(object(master).intakeData)) || undefined;
  // The story is a fact: held once given, here or in the saved case (founder, 1 Nov: the Small Claims chat
  // showed its story box again after the story was sent). Its words stay in storyText / savedStory.
  const storyGiven = file.storyText.trim() || file.savedStory?.trim();
  if (storyGiven) file.story = { state: "answered", value: storyGiven, source: { kind: "answer", question: "story" }, confirmed: true };

  // 8. "Not quite": the kinds the person turned down, kept by the case file itself, so starting the
  // questions again (which resets the guided record) never offers one back (rule 6, 31 Oct).
  const turnedDownKinds = strings(object(object(sections[CASE_FILE_SECTION]).turnedDown).claimKind);
  if (turnedDownKinds.length) file.claimKindRemoved = [...new Set([...(file.claimKindRemoved ?? []), ...turnedDownKinds])];
  // The questions answered in the review (withAnsweredInReview), kept by the case file itself.
  const answeredInReview = strings(object(sections[CASE_FILE_SECTION]).answeredInReview);
  if (answeredInReview.length) file.answeredInReview = [...new Set(answeredInReview)];

  // 9. THE CHANGE RECORD: the person's latest change of each fact wins over every source above
  // (site owner, 31 Oct: "one change path, latest change wins"). Applied last, so nothing older
  // (a guided answer, the overview's pick, a form value, a situation answer, the saved position, the
  // saved copy) brings a changed or removed value back. The overview's own pick saved after the
  // change (position.claimKindAt, stamped by the server) is newer, so it wins in its turn.
  applyChanges(file, changesOf(sections), position);
  // 10. THE FACT RECORD, last of all (option A, 1 Nov): a fact with a server-written record is that record,
  // over every copy above including the change record (applyFactRecords).
  applyFactRecords(file, sections);
  // 11. THIS TAB'S UNSENT EDITS made against the saved answer it shows (G2(b)): the person's newest word, over that
  // saved answer. One made against an older view, or waiting on "Not saved yet", is not (the saved answer shows).
  applyPendingOverRecords(file, changesOf(sections), sections);
  // 11a. WHAT THE STORY GAVE AND THE PERSON HAS NOT CONFIRMED (site owner, 9 Dec 2026), marked on the slots as they now
  // stand: after every record above, so the mark is never rebuilt away.
  markStoryPending(file, storyHeld);
  // 11a'. THE TOTAL IS THE SUM OF THE PARTS (site owner, 29 Dec 2026, item 1 of the live Chrome test): when the claim sentence
  // names a part without a figure and page 1 holds its figure, the held amount is their sum, computed here once (amounts.ts
  // claimPartsTotalOf), whatever figure the reading held (Priya's $640). The slot's source, confirmation and storyPending stay
  // as they are; with none held, the sum is held from the story. A total the person changed with Change is left as typed:
  // asking which part changed is step 2.
  const partsTotal = claimPartsTotalOf(file);
  if (partsTotal !== null && !file.amount?.changed && !file.amount?.removed) {
    // With no total held (the reading gave none, and page 1 does not ask one when the parts are named), the sum is the total,
    // from the story's claim sentence: "from your story, not yet confirmed" while the story waits for "Yes, this is right".
    const quote = claimSentenceOf(file.storyText) ?? "";
    file.amount = file.amount?.state === "answered" ? { ...file.amount, value: partsTotal } : { state: "answered", value: partsTotal, source: { kind: "story", quote }, confirmed: true, ...(Object.keys(storyHeld).length ? { storyPending: { quote } } : {}) };
  }
  // A suggestion waiting for an answer is never one the person turned down or removed.
  if (file.claimKindPending && file.claimKindRemoved?.includes(file.claimKindPending.claimTypeId)) delete file.claimKindPending;
  // 11b. THE PARTIES, from the case record; an older case's from what it holds (read only). With a record, the other party
  // is the first other party's own name: every screen that reads the other party reads the record (rule 1), and a second
  // party is never merged into it (rule 2; Chrome forms test: "Circle K Convenience Stores Ltd. (Test Manager)").
  const partiesRecord = readParties(object(sections[CASE_FILE_SECTION]).parties);
  if (partiesRecord) {
    // The witnesses, experts and contact people the person added (BIG TEST 1, item 6) ride with the record, read here once.
    file.parties = { list: partiesRecord.list, recorded: true, ...(partiesRecord.people ? { people: partiesRecord.people } : {}) };
    const first = partiesRecord.list.find((party) => party.side === "other" && partyName(party));
    if (first) file.otherParty = { state: "answered", value: partyName(first), source: { kind: "answer", question: "parties" }, confirmed: true };
  } else {
    const masterIntake = object(object(master).intakeData);
    file.parties = {
      recorded: false,
      list: partiesFromOldShapes({
        otherPartyName: file.otherParty.state === "answered" && typeof file.otherParty.value === "string" ? file.otherParty.value : undefined,
        otherPartySettled: file.otherParty.removed === true || file.otherParty.state === "unsure",
        boxes: [object(object(sections["small-claims"]).input), masterIntake, object(masterIntake.extra)],
      }),
    };
  }
  // The person's own city and province from the home page (C9): the case file holds it; every place reads heldLocation.
  const startLocation = locationOf(sections as never);
  if (startLocation?.city.trim()) file.location = { city: startLocation.city.trim(), province: startLocation.province };
  // The person's own city and province from the home page, held in their own address (C9): never asked again there.
  file.parties.list = withStartLocation(file.parties.list, { location: locationOf(sections as never), answered: answeredInIntake(sections) });
  // The other side's name the person gave (the chat, the review), held as the one other party's name there (C9).
  // The person's own name typed in the Family form, held in their own entry (C9).
  const familyName = object(sections.family).yourName;
  file.parties.list = withNameParts(withHeldYourName(withHeldOtherName(file.parties.list, heldOtherName(file)), typeof familyName === "string" ? familyName : null));
  // 12. Words built from amounts follow the amount held now (Chrome check of #550, 1.7): read, never saved.
  const heldAmount = file.amount.state === "answered" ? (typeof file.amount.value === "number" ? file.amount.value : parseRecordedAmount(String(file.amount.value ?? ""))) : null;
  // What they want. Never a defendant's own outcome: the amount held for them is the claim against them, and their own
  // claim's amount ("I want my $2,000 back") is not a copy of it (16 Nov 2026).
  for (const fact of ["wants"] as const) {
    const slot = file[fact];
    if (heldAmount === null || slot.state !== "answered" || typeof slot.value !== "string") continue;
    const words = wordsFollowHeldAmount(slot.value, heldAmount);
    if (words !== slot.value) file[fact] = { ...slot, value: words };
  }
  // 13a. "Nothing else yet. I was just served": no defence is filed yet, when nothing the person said holds it (Chrome
  // milestone test of #550, row 37: the review asked "Have you filed a Defence (Form 9A) with the court yet?"). Read
  // last, so an answer of their own, an older case's typed "No" included, is kept as given (test:old-shape-cases).
  if (situation.where === "served" && situation.stage === JUST_SERVED && file.defenceFiled.state === "not-asked") give(file, "defenceFiled", false, "situation:stage");
  // 13. Family's urgent question asks about a safety worry in its own words (guidedFields.ts, asked whole only while
  // safety is not held), so its answer or "not sure" is the safety answer until safety has one of its own (site owner,
  // 14 Nov 2026, 5c: never asked again; carry: the review's "Safety or urgent concerns" box asked after it). Read only.
  if (file.area === "family" && stillOpen(file.safety) && !stillOpen(file.urgent)) file.safety = { state: file.urgent.state, value: file.urgent.value, source: file.urgent.source, confirmed: file.urgent.confirmed };
  return file;
}

const MONEY_IN_WORDS = /\$\s?\d[\d,]*(?:\.\d{1,2})?/g;

/**
 * Words that name amounts, as the held amount has them now (site owner, 14 Nov 2026: "text built from amounts must be
 * built from the record when it is shown"). Unchanged when an amount in them, or their sum, is the held amount. One
 * amount that is not: replaced where it stands. A breakdown that no longer adds up: the words before it, then the held
 * amount ("Payment of $5,000 for ..., $450 for ... and $18.45 for ..." after a change to $5,100: "Payment of
 * $5,100.00."). Nothing saved is changed; this is how the case is read.
 */
export function wordsFollowHeldAmount(words: string, held: number): string {
  const found = [...words.matchAll(MONEY_IN_WORDS)];
  if (!found.length) return words;
  const values = found.map((match) => parseRecordedAmount(match[0].replace(/\s/g, "")) ?? Number.NaN);
  const same = (value: number) => Math.abs(value - held) < 0.005;
  if (values.some(same) || same(values.reduce((sum, value) => sum + value, 0))) return words;
  const shown = slotText({ state: "answered", value: held, confirmed: true }, (iso) => iso);
  if (found.length === 1) return words.replace(found[0][0], shown);
  const head = words.slice(0, found[0].index).trimEnd();
  return `${head ? `${head} ` : ""}${shown}.`;
}

/** Unsent edits newer than the saved answer they were made against, applied after the fact record (G2(b)). */
function applyPendingOverRecords(file: CaseFile, changes: FactChanges, sections: Record<string, unknown>) {
  const records = object(object(sections[CASE_FILE_SECTION]).facts);
  const ordered = (Object.entries(changes) as [SlotFact, FactChange][]).sort(([, a], [, b]) => a.seq - b.seq);
  for (const [fact, change] of ordered) {
    if (!(fact in records) || change.held || change.seen === undefined) continue;
    if (change.seen < seenSeqOf(sections, fact)) continue;
    applyOne(file, fact, change.state === "answered" ? { state: "answered", value: change.value } : { state: change.state }, change.place ?? CHANGE_QUESTION, !change.place);
  }
}

/** The question id an answer given through "Change" is kept under (the slot's source). */
export const CHANGE_QUESTION = "change";

/** One change of one fact: a new answer, or the answer removed; `seq` orders changes, newest highest. */
export type FactChange = (
  | { state: "answered"; value: string | number | boolean | string[]; at: string; seq: number }
  | { state: "removed"; at: string; seq: number }
  // "I'm not sure" on an offer (offerChoice.ts; site owner, 14 Nov 2026): the fact settled, never asked again.
  | { state: "unsure"; at: string; seq: number }
) & PendingMarks;
/**
 * G2(b), (c): what the tab keeps beside an unsent edit. `seen` is the server's number for that fact as the tab saw
 * it when the edit was made (0: no saved answer); `held` is the newer saved answer the server returned when it
 * refused the edit as made against an older view ("Not saved yet"); `force` marks "Save" pressed on it.
 */
/**
 * `place`: an answer given at a place ("review:sc-amount-claimed", "civil:otherParty"), recorded so the server numbers it
 * (G2, a fact id for every answer), not a change: read as that place's own answer, never marked `changed`. Absent: a
 * change ("Change", or an answer that overrides another place's answer), marked `changed` as before.
 */
export type PendingMarks = { seen?: number; held?: { state: string; value?: unknown; seq: number }; force?: true; place?: string };
export type FactChanges = Partial<Record<SlotFact, FactChange>>;
export type ChangeInput = { state: "answered"; value: string | number | boolean | string[] } | { state: "removed" } | { state: "unsure" };

const changeable = (value: unknown): value is string | number | boolean | string[] =>
  typeof value === "string" || typeof value === "number" || typeof value === "boolean" || Array.isArray(value);

/** The change record a checkpoint's sections hold (CASE_FILE_SECTION.changes): each fact's latest change. */
export function changesOf(sections: Record<string, unknown> | undefined): FactChanges {
  const out: FactChanges = {};
  for (const [fact, raw] of Object.entries(object(object(object(sections)[CASE_FILE_SECTION]).changes))) {
    const entry = object(raw);
    if (!isSlot(fact) || typeof entry.seq !== "number") continue;
    const at = typeof entry.at === "string" ? entry.at : "";
    const held = object(entry.held);
    const marks: PendingMarks = {
      ...(typeof entry.seen === "number" && Number.isInteger(entry.seen) && entry.seen >= 0 ? { seen: entry.seen } : {}),
      ...(typeof held.seq === "number" && typeof held.state === "string" ? { held: { state: held.state, ...(held.value !== undefined ? { value: held.value } : {}), seq: held.seq } } : {}),
      ...(entry.force === true ? { force: true as const } : {}),
      ...(typeof entry.place === "string" && entry.place && entry.place.length <= 200 ? { place: entry.place } : {}),
    };
    if (entry.state === "removed") out[fact] = { state: "removed", at, seq: entry.seq, ...marks };
    else if (entry.state === "unsure") out[fact] = { state: "unsure", at, seq: entry.seq, ...marks };
    else if (entry.state === "answered" && !blank(entry.value) && changeable(entry.value)) out[fact] = { state: "answered", value: Array.isArray(entry.value) ? strings(entry.value) : entry.value, at, seq: entry.seq, ...marks };
  }
  return out;
}

/**
 * THE ONE WRITE PATH for a changed or removed answer (site owner, 31 Oct): the change record after
 * the person's change of one fact, as the newest change. Every "Change" control saves through this
 * (recovery.put(CASE_FILE_SECTION, "changes", ...), a touched answer from the review), and
 * materialFacts reads the record, so the change counts as a change of a confirmed fact.
 */
export function withChange(changes: unknown, fact: SlotFact, change: ChangeInput, now: Date = new Date(), seen?: number): FactChanges {
  const current = changesOf({ [CASE_FILE_SECTION]: { changes } });
  const seq = Math.max(0, ...Object.values(current).map((entry) => entry?.seq ?? 0)) + 1;
  return { ...current, [fact]: { ...change, at: now.toISOString(), seq, ...(seen !== undefined ? { seen } : {}) } as FactChange };
}

/** The server's number for a fact in the record a checkpoint's sections hold (0: none), for an edit's `seen` (G2(b)). */
export function seenSeqOf(sections: Record<string, unknown> | undefined, fact: SlotFact): number {
  const seq = object(object(object(object(sections)[CASE_FILE_SECTION]).facts)[fact]).seq;
  return typeof seq === "number" && Number.isInteger(seq) ? seq : 0;
}

/**
 * THE NEWEST ANSWER WINS, ONCE, FOR EVERY PLACE (founder, 1 Nov). An answer the person gives in a form or a
 * question (a whole form, the review's question or its summary box, the questions one at a time) is recorded
 * in the change record, with the time it was given, when it answers a fact that is already under the record,
 * or that the case file already holds (`held`) with a DIFFERENT value from another place. The change record
 * is applied last (applyChanges), so the later answer wins whichever place gave the earlier one: `give`
 * keeps the first answer it reads, and the order caseFileOf reads its sources in is not the order the person
 * answered (Chrome check of #536, round 2: the review's summary box changed the amount to $2,650 while the
 * list and the case page kept $2,400).
 *
 * The time decides, from the browser's clock (`now`); in G2(b) the server's sequence number for the write
 * replaces it, so two tabs or devices cannot disagree.
 *
 * Returns the new change record, or null when the write is no newer answer: only the keys the write changed
 * count (a form re-saving its other answers is no answer); "not sure" or an emptied box is no answer; a first
 * answer to a fact nobody gave, or the same value again, records nothing.
 */
/** The facts the start questions give and change (side, court, stage, papers): never recorded from a form or a question. */
const START_FACTS: ReadonlySet<string> = new Set(["side", "court", "stage", "papers"]);

/** Whether a value is the answer a fact already holds, as the case file reads it (an amount "$2,400" is 2400). */
export function sameAnswer(fact: SlotFact, heldValue: unknown, given: unknown): boolean {
  const read = emptyCaseFile();
  give(read, fact, given, "compare");
  return JSON.stringify(read[fact].value ?? given) === JSON.stringify(heldValue);
}

/**
 * What a form box for `fact` must show to follow the newest saved answer (rule 3, site owner 6 Nov; Chrome check of
 * #544, step 14), or null to leave it as it is. `place`: the box's own place ("small-claims:amountClaimed"). Left as
 * it is: a fact never answered (no state), or one only read from the story; a box whose own edit in this tab is not
 * saved yet (`ownEditWaiting`: typed and on its way, or refused as "Not saved yet"); a box already saying the same
 * answer; a "not sure" typed in the box. Otherwise: the newest answer's words, or empty when it was removed or is "not
 * sure". The newest answer coming from this same box is no reason to leave it: another tab may have typed it there
 * (fact-two-tabs.spec.ts, 10 Nov: tab 1 kept 6000 after tab 2's newer 7000 from the same box, its own stored copy
 * shown on reload; test:box-follows-other-tab).
 */
export function followWords(file: CaseFile, fact: SlotFact, place: string, boxValue: unknown, formatDay: (iso: string) => string, ownEditWaiting = false): string | null {
  if (START_FACTS.has(fact) || fact === "story") return null;
  const slot = file[fact];
  if (!slot.confirmed) return null;
  if (ownEditWaiting) return null;
  const now = boxValue === undefined || boxValue === null ? "" : String(boxValue);
  if (slot.removed || slot.state === "unsure") return now.trim() && !isUnsureAnswer(now) ? "" : null;
  if (slot.state !== "answered") return null;
  if (now.trim() && sameAnswer(fact, slot.value, now)) return null;
  const words = slotText(slot, formatDay);
  return words.trim() && words !== now ? words : null;
}

/**
 * Does a recorded fact (a saved record or an unsent edit) say what the intake's own answers already say? `own` is
 * the case file read from the answers alone (caseFileOf with no fact records). Only the person's answers count, not
 * a reading of the story. Used by the confirmation rule (intakeReview.ts materialFacts): a late save that repeats an
 * answer is not a new fact (item 1, 6 Nov; founder's Chrome check of #543, other problem 1).
 */
export function repeatsAnswer(own: CaseFile, fact: string, recorded: { state: string; value?: unknown }): boolean {
  // Only an answer can repeat an answer. A removal or a "not sure" always counts: what it takes away may be held
  // where `own` does not look (the saved copy; test:change-path case 4).
  if (!isSlot(fact) || recorded.state !== "answered") return false;
  const slot = own[fact];
  return slot.state === "answered" && slot.source?.kind === "answer" && sameAnswer(fact, slot.value, recorded.value);
}

export function followAnswer(sections: Record<string, unknown>, section: string, key: string, before: unknown, after: unknown, now: Date = new Date(), held?: CaseFile): FactChanges | null {
  const changes = changesOf(sections);
  if (!Object.keys(changes).length && !held) return null;
  const keyed = ((section === "civil" || section === "small-claims") && key === "input") || (section === "builder" && key === "initialAnswers") || (section === "guided" && key === "facts");
  const pairs: [string, unknown, unknown][] = keyed
    ? Object.keys({ ...object(before), ...object(after) }).map((id) => [id, object(before)[id], object(after)[id]])
    : section === "family" ? [[key, before, after]] : [];
  let next: FactChanges | null = null;
  for (const [id, was, given] of pairs) {
    if (JSON.stringify(was) === JSON.stringify(given) || given === "not-sure" || isUnsureAnswer(given)) continue;
    const value = Array.isArray(given) ? strings(given).filter((item) => item !== "not-sure") : given;
    // NEWEST WINS, INCLUDING REMOVAL (carry runs 41382392877 / 41382400851): a box emptied for a fact the change record
    // holds is the person removing it, so the removal is recorded too; otherwise the earlier recorded answer was
    // applied last and came back ("Jordan Testwood" after the other party box was emptied, every court).
    // G2(d), founder 2 Nov: "an emptied box is always a removal" -- also when the case file holds the fact from ANOTHER
    // place (the chat, the review's question, the home page's reading, the saved copy), which otherwise was read again
    // (test:cleared-unrecorded; carry runs 41392514035 / 41392521029, caseFile.ts:530). Only a box the person emptied
    // (its key still there, blank): a key dropped from a whole object a route replaced is no one clearing a box.
    if (blank(value) && !blank(was)) {
      for (const fact of slotsOf(id)) {
        if (fact === "story" || START_FACTS.has(fact)) continue;
        const recorded = (next ?? changes)[fact];
        const heldAnswered = given !== undefined && held !== undefined && held[fact].state === "answered";
        if (recorded ? recorded.state === "answered" : heldAnswered) next = withChange(next ?? changes, fact, { state: "removed" }, now, seenSeqOf(sections, fact));
      }
      continue;
    }
    if (blank(value) || !changeable(value)) continue;
    for (const fact of slotsOf(id)) {
      // The story has its own path (the story box, storyBasis.ts): never a change-record answer.
      if (fact === "story") continue;
      const underRecord = Boolean((next ?? changes)[fact]);
      // Held with another value FROM ANOTHER PLACE: this later answer is the newer one. The same place again (a box typed
      // key by key, a form re-saved) is that place's own answer, read as before, never a change: recording each key
      // filled the change record with the box's own value, so emptying the box later brought it back (carry runs
      // 41382392877 / 41382400851, "Jordan Testwood" in every court). The start answers (side, court, stage, papers)
      // change only with the start questions, never here.
      const place = section === "builder" ? `review:${id}` : section === "family" ? `family:${key}` : `${section}:${id}`;
      const heldSource = held?.[fact].source;
      const samePlace = heldSource?.kind === "answer" && (heldSource.question === place || heldSource.question === id);
      const heldOther = held !== undefined && !START_FACTS.has(fact) && held[fact].state === "answered" && !samePlace && !sameAnswer(fact, held[fact].value, value);
      // A fact the person changed or removed before (the change record or the saved fact record, G2): any new answer is newer.
      const heldChanged = held !== undefined && !START_FACTS.has(fact) && held[fact].changed === true && !(held[fact].state === "answered" && sameAnswer(fact, held[fact].value, value));
      if (underRecord || heldOther || heldChanged) next = withChange(next ?? changes, fact, { state: "answered", value }, now, seenSeqOf(sections, fact));
    }
  }
  return next;
}

/**
 * For a screen that still shows a fact from its own copy (the overview's amount, parties and outcome
 * read the analysis copy): the person's change of it, in words, which the screen shows instead.
 * `undefined`: not changed (the screen keeps its own); `null`: removed (the screen shows nothing).
 */
export function changedWords(file: CaseFile | null | undefined, fact: SlotFact, formatDay: (iso: string) => string = (iso) => iso): string | null | undefined {
  const slot = file?.[fact];
  if (!slot?.changed) return undefined;
  if (slot.removed || slot.state === "not-asked") return null;
  return slotText(slot, formatDay);
}

/**
 * What a screen that still keeps its own copy of a fact (the overview's amount, parties and outcome read the analysis
 * copy) shows: the record's answer whenever the record holds the person's own answer, from any place, not only one
 * given with "Change" (Chrome check of #544, 6 Nov: a newer answer from the whole form left the older copy on screen).
 * `undefined`: the record holds no answer of the person's (the screen keeps its own copy); `null`: removed (nothing shown).
 */
export function recordWords(file: CaseFile | null | undefined, fact: SlotFact, formatDay: (iso: string) => string = (iso) => iso): string | null | undefined {
  const slot = file?.[fact];
  if (!slot) return undefined;
  if (slot.removed) return null;
  if (slot.changed) return changedWords(file, fact, formatDay);
  if (slot.state !== "answered" || !slot.confirmed || slot.value === undefined || isTypedUnsure(slot.value)) return undefined;
  return slotText(slot, formatDay);
}

/**
 * What a screen that REPEATS AN ANSWER BACK shows for a question now ("Got it: ..." in the questions one at a
 * time, "Confirmed from my story" in the Small Claims chat): the person's latest change of the question's fact
 * (the change record, newest wins) over the screen's own copy, `own`. `{ removed: true }` when that change
 * removed it. A question that answers more than one fact keeps its own copy (no one fact speaks for it).
 * Founder's Chrome check of #536, 1 Nov: "Got it: Contract / agreement dispute." stayed after the kind was
 * changed in the review, on a reload too.
 */
export function answerNow(file: CaseFile | null | undefined, questionId: string, own: unknown): { value: unknown; changed: boolean; removed: boolean } {
  const facts = slotsOf(questionId);
  const slot = facts.length === 1 ? file?.[facts[0]] : undefined;
  // The Small Claims chat's questions (sc-*): a newer answer given in another place without "Change" (the whole form's
  // box typed over its copy) is the newest too, so the chat says it under the reply (Chrome check of #544, 6 Nov, F3:
  // no "You changed this answer: $7,250"). Typed facts only; a day written another way is the same day. The civil and
  // Family questions (field keys) are unchanged here.
  if (slot && !slot.changed && questionId.startsWith("sc-") && NEWEST_TYPED_FACTS.has(facts[0]) && typeof own === "string" && own.trim() && !isUnsureAnswer(own)) {
    if (slot.removed) return { value: undefined, changed: true, removed: true };
    const fact = facts[0];
    const ownDay = DATED.has(fact) ? readFullDay(own) : null;
    const sameDay = ownDay !== null && ownDay === dayOfSlot(slot);
    if (slot.state === "answered" && slot.value !== undefined && !sameDay && !sameAnswer(fact, slot.value, own)) return { value: typeof slot.value === "number" ? slotText(slot, (iso) => iso) : slot.value, changed: true, removed: false };
  }
  if (!slot?.changed) return { value: own, changed: false, removed: false };
  if (slot.removed || slot.state !== "answered") return { value: undefined, changed: true, removed: true };
  return { value: typeof slot.value === "number" ? slotText(slot, (iso) => iso) : slot.value, changed: true, removed: false };
}

/** The kinds the case file keeps as turned down ("Not quite"), with one more. */
export function withTurnedDown(section: unknown, fact: "claimKind", value: string): Record<string, string[]> {
  const current = object(object(section).turnedDown);
  return { ...Object.fromEntries(Object.entries(current).map(([key, list]) => [key, strings(list)])), [fact]: [...new Set([...strings(current[fact]), value])] };
}

/** The catalogue kind a held claimKind slot names (an sc-claim-* id, or a one-to-one dispute category), or null. */
function heldKindId(slot: Slot): string | null {
  if (slot.state !== "answered" || typeof slot.value !== "string") return null;
  if (isKindOfClaim(slot.value)) return slot.value;
  return DISPUTE_KIND[slot.value] ?? DISPUTE_KIND[DISPUTE_CATEGORY_WORDS[slot.value] ?? ""] ?? null;
}

/**
 * Marks each slot page 1 holds from the story, still at the story's value, `storyPending` (its quote; whether the date was
 * worked out). Read from the slot as it finally stands: its answer is page 1's question for it (`review:<id>`) and its
 * value is the one the story gave, as that question writes it. A value the person changed is theirs and is not marked.
 */
function markStoryPending(file: CaseFile, storyHeld: Record<string, unknown>) {
  for (const [id, pending] of Object.entries(file.storyPendingAnswers ?? {})) {
    const held = object(storyHeld[id]);
    const slots = slotsOf(id);
    let marked = false;
    for (const fact of slots) {
      const slot = file[fact];
      if (slot.state !== "answered" || slot.source?.kind !== "answer" || slot.source.question !== `review:${id}`) continue;
      const story = emptyCaseFile();
      give(story, fact, held.value, `review:${id}`);
      if (JSON.stringify(story[fact].value) === JSON.stringify(slot.value)) { file[fact] = { ...slot, storyPending: pending }; marked = true; }
    }
    // A slot's answer the person changed another way (page 2's Change, a form) is theirs: its id is not pending either
    // (second review of #715, finding 6).
    if (slots.length && !marked) delete file.storyPendingAnswers![id];
  }
  if (file.storyPendingAnswers && !Object.keys(file.storyPendingAnswers).length) delete file.storyPendingAnswers;
}

function applyChanges(file: CaseFile, changes: FactChanges, position: Record<string, unknown>) {
  // In the order the tab numbered them (G2(b)): the browser's clock orders nothing. The tab's number orders only
  // its own unsent edits; the server's number orders saved answers (applyFactRecords).
  const ordered = (Object.entries(changes) as [SlotFact, FactChange][]).sort(([, a], [, b]) => a.seq - b.seq);
  if (!ordered.length) return;
  const pickedAt = typeof position.claimKindAt === "string" ? position.claimKindAt : "";
  for (const [fact, change] of ordered) {
    // The overview's own pick of a kind, saved after this change, is the newer answer.
    if (fact === "claimKind" && pickedAt && change.at && pickedAt > change.at && file.claimKind.source?.kind === "answer" && file.claimKind.source.question === CLAIM_KIND_QUESTION) continue;
    applyOne(file, fact, change, change.place ?? CHANGE_QUESTION, !change.place);
  }
  file.changedFacts = ordered.map(([fact]) => fact);
}

/** The question id an answer from the fact record is kept under (the slot's source). */
export const FACT_RECORD_QUESTION = "fact-record";

/** One person's latest word on one fact, over everything older: a new answer, "not sure", or removed. */
/** `changed`: false for an answer given at a place (G2 `place`), which is that place's own answer, not a change. */
function applyOne(file: CaseFile, fact: SlotFact, change: { state: "removed" } | { state: "unsure" } | { state: "answered"; value: string | number | boolean | string[] }, question: string, changed = true) {
  const was = file[fact];
  // A typed answer beats "not sure" for the same fact; only "removed" takes an answer away (site owner, 15 Nov 2026;
  // offerChoice.ts answeredIn is the same rule at the write).
  if (change.state === "unsure" && was.state === "answered" && was.source?.kind === "answer") return;
  if (change.state === "removed") {
    // A removed kind is never offered back as the story's or the classifier's proposal either.
    const kind = fact === "claimKind" ? heldKindId(was) ?? file.claimKindProposal?.claimTypeId ?? null : null;
    if (kind) file.claimKindRemoved = [...new Set([...(file.claimKindRemoved ?? []), kind])];
    file[fact] = { state: "not-asked", confirmed: true, removed: true, changed: true, source: { kind: "answer", question } };
  } else if (change.state === "unsure") {
    file[fact] = { state: "unsure", confirmed: true, changed: true, source: { kind: "answer", question } };
  } else {
    const fresh = emptyCaseFile();
    give(fresh, fact, change.value, question);
    file[fact] = changed ? { ...fresh[fact], changed: true } : { ...fresh[fact], confirmed: true };
  }
  // Nothing older keeps the fact another way: its answers by question (the step page's dates), a
  // day not known yet, a ticked suggestion's quote, the papers named, the place married from the story.
  if (file.answers) for (const id of Object.keys(file.answers)) if (slotsOf(id).includes(fact)) delete file.answers[id];
  if (file.unsureDates && DATED.has(fact)) file.unsureDates = file.unsureDates.filter((id) => !slotsOf(id).includes(fact));
  if (fact === "claimKind") { delete file.claimKindQuote; delete file.claimKindPending; }
  if (fact === "filed" && change.state === "removed") delete file.documents;
  if (fact === "married" && !(file.married.state === "answered" && file.married.value === true) && file.marriedWhere.source?.kind === "story") file.marriedWhere = { state: "not-asked", confirmed: false };
}

/**
 * THE FACT RECORD, APPLIED LAST (case core option A, 1 Nov; CASE_CORE_DESIGN.md §1, §11, §12).
 * `caseFile.facts[fact]` is written only by the server (POST /api/cases/facts, factRecord.ts), which
 * gives each save the next seq. The rule:
 *   - once a fact has a record there, the record wins over every older copy of that fact -- the forms,
 *     the guided answers, the review's answers, the saved position, the analysis copy, AND the change
 *     record (`caseFile.changes`). The two records' seqs are never compared: the change record's seq is
 *     set in the browser, the fact record's on the server (two seq records until G2 folds `changes` in);
 *   - among fact records, the highest seq is applied last; a removal is a record too, so it wins;
 *   - a fact with no record keeps today's order: the change record last, over the older copies.
 * Only the case file's slots are read here (the record's other facts have no slot yet). Read directly
 * from the section, not through factRecord.ts, which imports this module.
 */
/**
 * Whether the place an answer was saved from (G2 `place`) still holds an answer in these (fresh) sections: false only when
 * the place is there and emptied (its answer set aside by a story change, or emptied by "Start the questions again");
 * undefined when the place is not there at all, or kept outside the checkpoint (the case position), or not known here.
 */
function placeHolds(sections: Record<string, unknown>, place: string): boolean | undefined {
  const colon = place.indexOf(":");
  if (colon < 1) return undefined;
  const [area, id] = [place.slice(0, colon), place.slice(colon + 1)];
  // The place's container ("Start the questions again" empties a whole one: builder.initialAnswers becomes {}).
  const [section, field] = area === "review" ? ["builder", "initialAnswers"] : area === "civil" || area === "small-claims" ? [area, "input"] : area === "family" && id !== "servedDate" ? ["family", id] : [null, null];
  if (!section || !field) return undefined;
  const held = object(sections[section]);
  if (!(field in held)) return undefined;
  return !blank(area === "family" ? held[field] : object(held[field])[id]);
}

function applyFactRecords(file: CaseFile, sections: Record<string, unknown>) {
  const records: [SlotFact, Record<string, unknown>][] = [];
  for (const [fact, raw] of Object.entries(object(object(sections[CASE_FILE_SECTION]).facts))) {
    const entry = object(raw);
    if (!isSlot(fact) || typeof entry.seq !== "number" || !Number.isInteger(entry.seq)) continue;
    if (entry.state === "removed" || entry.state === "unsure" || (entry.state === "answered" && !blank(entry.value) && changeable(entry.value))) records.push([fact, entry]);
  }
  records.sort(([, a], [, b]) => (a.seq as number) - (b.seq as number));
  for (const [fact, entry] of records) {
    const value = entry.value as string | number | boolean | string[];
    const question = typeof entry.question === "string" && entry.question ? entry.question : FACT_RECORD_QUESTION;
    // A record of "unsure" with words (a rough time, "July 2026") is read from its words, which the case file holds as unsure
    // with them ("July 2026 (day not given yet)"); applied as bare "unsure", the words were lost (round 0.4, 10 Dec 2026).
    // Words that only say "I don't know" are no rough time: "not sure" as before (slotText's same test).
    const words = entry.state === "unsure" && typeof value === "string" && !blank(value) && !isUnsureAnswer(value) ? value : null;
    // An answer saved from a place (G2: "review:...", "civil:...", "position:...") is that place's own answer, not a change;
    // a rough time saved there too, so it follows the same rules as that place's day (the PR #723 review).
    const fromPlace = (entry.state === "answered" || words !== null) && question !== CHANGE_QUESTION && question !== FACT_RECORD_QUESTION;
    // That place's answer set aside since (a story change, "Start the questions again": the fresh sections hold nothing
    // there) is not brought back by its numbered copy. A box the person emptied records a removal instead (newer, no place).
    if (fromPlace && placeHolds(sections, question) === false) continue;
    // A day the step page saved to work out a deadline never replaces "When it happened" the person gave elsewhere.
    if (STEP_DATE_NEVER_REPLACES.has(fact) && fromCasePosition(question) && givenElsewhere(fact, file[fact])) continue;
    applyOne(file, fact, entry.state === "answered" || words ? { state: "answered", value: words ?? (Array.isArray(value) ? strings(value) : value) } : { state: entry.state as "removed" | "unsure" }, question, !fromPlace);
  }
  if (records.length) file.changedFacts = [...new Set([...(file.changedFacts ?? []), ...records.map(([fact]) => fact)])];
}

/** The question id the overview's "Which kind of claim is this?" list answers (saved as position.claimKind). */
export const CLAIM_KIND_QUESTION = "claim-kind";
/** The start of the question a step-page date is recorded under in the fact record ("position:<stage-map question id>"). */
export const POSITION_PLACE = "position:";
/**
 * Whether a fact record was saved from the case position (the step page's dates, the overview's kind): that page's own
 * answer, never an answer of the intake, so it never cancels the confirmed intake (the owner's D1 rule, 29 Oct).
 */
export function fromCasePosition(question: unknown): boolean {
  return typeof question === "string" && (question === CLAIM_KIND_QUESTION || question.startsWith(POSITION_PLACE));
}
/**
 * Whether "When it happened" holds an answer given somewhere other than the step page: a day or a rough time ("March
 * 2026"), from the review, the chat, a form, Change or the story. The step page's "Work out your dates" asks for a day only
 * to count a deadline (`case-date-act-or-omission`); that day is kept in the saved position for the deadline, and fills
 * "When it happened" only when nothing else does (Chrome re-check of #545 at dc909096, 10 Nov 2026: "March 2026" became
 * "May 15, 2026", the day typed there). Each question writes only its own fact.
 */
/** The person is bringing the case (the plaintiff or applicant): papers they serve are not papers they got. */
export function bringsTheCase(file: CaseFile): boolean {
  return file.side.state === "answered" && file.side.value === "bringing";
}

/** The person is responding to a case someone else started (being sued): the view for their side (roleView.ts). */
/** The person is the one being sued, from the record: the case file's side, else the role the intake holds. */
export function respondingFromRecord(file: CaseFile | null | undefined, role?: unknown): boolean {
  if (file?.side?.state === "answered") return respondsToTheCase(file);
  return sideWordOf(role) === "responding";
}

export function respondsToTheCase(file: CaseFile): boolean {
  return file.side.state === "answered" && file.side.value === "responding";
}

/** The side the case file holds, or null while it is not answered: the one reader of "is the side known" (side.ts order). */
export function knownSideOf(file: CaseFile): Side | null {
  return respondsToTheCase(file) ? "responding" : bringsTheCase(file) ? "bringing" : null;
}

/**
 * The AI's reading of the person's side, as a SUGGESTION with its source, only while the person's side is not known: the one
 * reader of file.sideSuggestion. Never the person's answer: nothing that decides a form, a step, a deadline or a party label
 * reads it. The page that shows it says "we read your story as ..." and lets the person answer the start question.
 */
export function suggestedSideOf(file: CaseFile | null | undefined): SideSuggestion | null {
  if (!file || knownSideOf(file) !== null) return null;
  return file.sideSuggestion ?? null;
}

export function whenGivenElsewhere(slot: Slot): boolean {
  return givenElsewhere("whenHappened", slot);
}

/**
 * Facts a step-page date may fill but never replace: the step page asks for a day to count a deadline, and the person's
 * own answer elsewhere means something wider ("When it happened"; "the next court date", which a trial date must not
 * replace: question-to-fact audit, 11 Nov). Each is kept from the review, the chat, a form, Change or the story.
 */
export const STEP_DATE_NEVER_REPLACES: ReadonlySet<SlotFact> = new Set<SlotFact>(["whenHappened", "courtDate"]);

/** Whether `fact` holds an answer given somewhere other than the step page (a day, or a rough time kept as words). */
export function givenElsewhere(fact: SlotFact, slot: Slot): boolean {
  const held = slot.state === "answered" || (slot.state === "unsure" && !blank(slot.value));
  const question = slot.source?.kind === "answer" ? slot.source.question : undefined;
  return held && !(fromCasePosition(question) || (typeof question === "string" && (DATE_QUESTIONS_OF[fact] ?? []).includes(question)));
}

/** A kind the site suggested and the person ticked ("That's right"): theirs from then on. */
export const CLAIM_KIND_TICKED = "claim-kind-suggestion";

/**
 * The kind of claim the analysis follows, as the analysis engine's input field: the case file's kind
 * (claimKindOf), else the one it proposes from the story (the overview then labels its cards "this
 * matches"). The one place that field is filled from, on every route (site owner, 29 Oct).
 */
export function kindForAnalysis(held: ClaimKindHeld): string | null {
  return held.claimTypeId ?? held.proposal?.claimTypeId ?? null;
}
/** The analysis input's field for a kind of claim the case file gave (kindForAnalysis), or nothing. */
export function analysisClaimType(claimTypeId: string | null): { confirmedClaimTypeId?: string } {
  return claimTypeId ? { confirmedClaimTypeId: claimTypeId } : {};
}

/** The patch that keeps the person's pick from the overview's list with the saved case (read first by caseFileOf). */
export function claimKindAnswer(value: string): { claimKind: string } {
  return { claimKind: value };
}

/**
 * Where the kind of claim the file holds came from (site owner, 29 Oct: "one fact with a source"):
 *   person-said    their own answer ("What kind of dispute is this?", the overview's list, a form);
 *   confirmed      a kind the site suggested from the story, ticked by the person;
 *   route-implied  the issues they picked on an area's form (Family, civil), which choose the route.
 * A kind read from the story, or by the classifier, and not ticked is a `proposal`, never the fact.
 */
export type ClaimKindSource = "person-said" | "confirmed" | "route-implied";
export type ClaimKindHeld = {
  /** The claimKind slot's state: answered, unsure ("not sure"), or not asked. */
  state: SlotState;
  /** The catalogue's kind of claim (an sc-claim-* id) the answer names, or null (a kind in words only). */
  claimTypeId: string | null;
  /** What every screen shows for it: the person's words, or the catalogue's name for a kind they picked. */
  words: string | null;
  /**
   * The same kind in the words sent to the AI: `words`, except that a kind the person picked is named by its library name
   * (or the part the story names), never its display-only neutral name (site owner, 12 Dec 2026: "display only"; separate
   * review of #771). Read by every AI prompt: aiCaseContext.ts, aiContext/kindOfClaim.ts, caseRecord.ts caseFactsText.
   */
  aiWords: string | null;
  source: ClaimKindSource | null;
  /** The question the answer was given to (CLAIM_KIND_QUESTION for the overview's list), or null. */
  askedBy: string | null;
  /** For a suggestion the person ticked: the story's words it was shown with (checked to be in the story), else null. */
  quote: string | null;
  /** A kind made by the site and not ticked: offered with the story's words, never counted as held. */
  proposal: { claimTypeId: string; words: string; aiWords: string; quote: string } | null;
};

/**
 * Answers to "What kind of dispute is this?" that name exactly one kind of claim in the catalogue,
 * so the claim's own checklists can follow the answer. Only a one-to-one name: "Property damage"
 * or "A vehicle-related dispute" cover several kinds and stay words (the person picks the kind).
 */
const DISPUTE_KIND: Record<string, string> = {
  defamation: "sc-claim-defamation-libel-slander",
  [DISPUTE_CATEGORY_WORDS.defamation]: "sc-claim-defamation-libel-slander",
};

/**
 * THE ANSWERS TO "WHAT KIND OF CASE IS THIS?" THAT LEAD TO NO KIND OF CLAIM, AND WHY (coverage audit, 11 Nov 2026).
 *
 * An answer that names exactly one kind in the catalogue brings that kind's checklist with it (caseFile.ts claimKindOf,
 * DISPUTE_KIND). Every other answer is listed here with the reason it brings none, so a gap is said, never silent (CLAUDE.md
 * s. 2a: "a step the map lacks shows as not covered yet"). The screens already say so ("your answer does not name one of
 * them yet"). test:answer-coverage fails on an answer neither mapped nor listed, and on a listed one that has since gained
 * a kind (delete its line then). Filling these needs sourced checklists or a reviewed mapping: REVIEW_CHAT_ADDITIONS.md.
 */
export type CoverageCourt = "small-claims" | "civil" | "family";

const SEVERAL = "covers several kinds of claim in the catalogue; the person picks the kind, none is assumed";
const AREA = "an area of law the person picks on the form, not a kind in the catalogue; the case file holds Small Claims kinds only (claimKindOf)";

export const ANSWERS_WITH_NO_KIND: Record<CoverageCourt, Record<string, string>> = {
  "small-claims": {
    "unpaid-money": SEVERAL,
    "contract-dispute": SEVERAL,
    "property-damage": SEVERAL,
    "loan-or-debt": `${SEVERAL} (a personal loan, a co-signed loan, a settlement agreement, unpaid services; Chrome check of #547, G2)`,
    "work-or-services": SEVERAL,
    "deposit-refund": SEVERAL,
    "consumer-purchase": SEVERAL,
    "vehicle-dispute": SEVERAL,
    "personal-injury": SEVERAL,
    other: "names no kind by design",
  },
  civil: Object.fromEntries(
    ["contract", "negligence", "institutional-negligence", "professional-negligence", "human-rights", "disability-accommodation", "employment-human-rights",
      "housing-human-rights", "education-human-rights", "charter", "government-public-authority", "police-conduct", "judicial-review", "tribunal-overlap",
      "defamation", "privacy", "property", "debt", "employment", "fraud-misrepresentation", "intentional-tort", "injunction", "estate", "motion", "appeal",
      "enforcement", "other"].map((value) => [value, AREA]),
  ),
  family: Object.fromEntries(
    ["decision-making-responsibility", "parenting-time", "child-support", "spousal-support", "divorce", "property-division", "sale-of-home", "matrimonial-home",
      "safety-concerns", "relocation", "disclosure", "enforcement", "adoption", "other"].map((value) => [value, AREA]),
  ),
};

const kindName = (id: string) => CLAIM_TYPES.find((claimType) => claimType.id === id)?.name ?? null;
/**
 * The kind's name as this person reads it: for a person being sued, the name of the view their side is shown
 * (roleView.ts kindForSide: the defendant-side kind, or the generic view for a person who has been served), never the
 * name written for the person suing ("A homeowner will not pay the contractor"; site owner, 14 Nov 2026). A combined kind
 * by the part the story names (kindShown.ts kindShownName, the one owner of the shown name; site owner, 10 Dec 2026).
 */
const kindNameForSide = (file: CaseFile, id: string, neutral = true) => kindShownName(file, id, true, neutral) ?? kindName(id);

/**
 * THE KIND OF CLAIM, AS THE CASE FILE HOLDS IT: every screen, card, checklist and AI prompt that
 * needs the kind of claim reads it here (site owner, 29 Oct). A separate "confirmed" flag never
 * blocks it: the person's own answer counts as soon as it is given.
 */
/** The person recorded they were never married to the other person (the Family card's "married": No). One reader, for
 * every place a step's forms are decided: no Application (Divorce), Form 8A (Chrome check of #545, 3.5). */
export function neverMarried(file: CaseFile): boolean {
  return file.married.state === "answered" && file.married.value === false;
}

export function claimKindOf(file: CaseFile, listWords: (codes: string[]) => string = (codes) => codes.join(", ")): ClaimKindHeld {
  const slot = file.claimKind;
  const question = slot.source?.kind === "answer" ? slot.source.question : "";
  const source: ClaimKindSource | null = slot.state === "not-asked" ? null : question === CLAIM_KIND_TICKED ? "confirmed" : /^(?:civil|family):issues$/.test(question) ? "route-implied" : "person-said";
  let claimTypeId: string | null = null;
  let words: string | null = null;
  let aiWords: string | null = null;
  if (slot.state === "answered") {
    const value = slot.value;
    if (typeof value === "string" && isKindOfClaim(value)) {
      claimTypeId = kindName(value) ? value : null;
      words = kindNameForSide(file, value) ?? value;
      aiWords = kindNameForSide(file, value, false) ?? value;
    } else if (typeof value === "string" && value.trim()) {
      words = DISPUTE_CATEGORY_WORDS[value] ?? value.trim();
      claimTypeId = DISPUTE_KIND[value] ?? DISPUTE_KIND[words] ?? null;
    } else if (Array.isArray(value) && value.length) {
      words = listWords(value.filter((item): item is string => typeof item === "string"));
    }
  }
  const story = storyOfFile(file);
  // A ticked suggestion keeps the story's words it was shown with, as its source (checked to be in the story).
  const tickedKind = source === "confirmed" && claimTypeId ? CLAIM_TYPES.find((claimType) => claimType.id === claimTypeId) : undefined;
  const quote = tickedKind ? (file.claimKindQuote ? wordsInStory(story, file.claimKindQuote) : null) ?? storyQuoteFor(story, tickedKind) : null;
  // A proposal is offered only while nothing is held: it never covers the person's answer (rule 4).
  let proposal: ClaimKindHeld["proposal"] = null;
  // A kind the person turned down ("Not quite") or removed is never proposed again (rule 6, 31 Oct).
  const removed = new Set(file.claimKindRemoved ?? []);
  if (slot.state === "not-asked" && (file.area === "small-claims" || file.area === undefined)) {
    const stored = file.claimKindProposal;
    const name = stored ? kindNameForSide(file, stored.claimTypeId) : null;
    if (stored && removed.has(stored.claimTypeId)) {
      // Turned down: nothing is proposed in its place from the same story.
    } else if (stored && name) {
      const kind = CLAIM_TYPES.find((claimType) => claimType.id === stored.claimTypeId)!;
      // The story's own words for it: the words recorded with it, checked to be in the story, or its signal phrase.
      const quote = (stored.quote ? wordsInStory(story, stored.quote) : null) ?? storyQuoteFor(story, kind);
      if (quote) proposal = { claimTypeId: stored.claimTypeId, words: name, aiWords: kindNameForSide(file, stored.claimTypeId, false) ?? name, quote };
    } else if (!stored && story.trim()) {
      const read = kindFromStory(story, CLAIM_TYPES);
      if (read && !removed.has(read.claimType.id)) proposal = { claimTypeId: read.claimType.id, words: kindNameForSide(file, read.claimType.id) ?? read.claimType.name, aiWords: kindNameForSide(file, read.claimType.id, false) ?? read.claimType.name, quote: read.quote };
    }
  }
  return { state: slot.state, claimTypeId, words, aiWords: aiWords ?? words, source, askedBy: question || null, quote, proposal };
}

/**
 * The other side's name the case holds as the person's own answer, from a place other than the Parties step (the chat, the
 * review): the one reading the Parties step and the case file share (C9). Empty when there is none.
 */
export function heldOtherName(file: CaseFile): string {
  const slot = file.otherParty;
  return slot.state === "answered" && typeof slot.value === "string" && slot.source?.kind === "answer" && slot.source.question !== "parties" && !slot.removed ? slot.value.trim() : "";
}

/**
 * How the papers were served, in the person's words, as another place holds it (the Small Claims chat, its form, the civil
 * chat): the step page reads it as its chosen method (C9). Empty for the step page's own answer, or none.
 */
export function heldServiceWords(file: CaseFile | null | undefined): string {
  const slot = file?.serviceMethod;
  if (!slot || slot.state !== "answered" || !slot.confirmed || slot.removed) return "";
  if (slot.source?.kind === "answer" && slot.source.question === "step") return "";
  return typeof slot.value === "string" ? slot.value.trim() : "";
}

/** The papers the person said are filed (the civil and Family forms and chats), or none (C9): never asked again elsewhere. */
export function heldDocuments(file: CaseFile | null | undefined): string[] {
  return file?.documents ?? [];
}

/** Where the other person lives, as the person said in the Family status questions, or "" (C9). */
export function heldOtherPartyCity(file: CaseFile | null | undefined): string {
  return file?.otherPartyCity ?? "";
}

/** Where the children live now, as the Family form or the review holds it, or "" (C9). */
export function heldLivingSituation(file: CaseFile | null | undefined): string {
  return file?.livingSituation ?? "";
}

/**
 * What the child support builder starts from (C9, 23 Nov 2026): every value through the case file's one reader first (the
 * person's name from the parties, the other side's name, the children, where they live, the evidence, where the other
 * parent lives), the Family form's saved copy only where the case file holds nothing. So a fact given anywhere is never
 * asked again there.
 */
export function childSupportStartFrom<T extends { yourName: string; otherParty: string; childrenInfo: string; currentLivingSituation: string; evidence: string; story: string }>(file: CaseFile | null | undefined, recorded: T): T & { otherPartyCity: string } {
  const held = (fact: SlotFact) => (file && slotStatus(file[fact]) === "known" ? slotText(file[fact], (iso) => iso) : "");
  return {
    ...recorded,
    yourName: (file && heldYourName(file)) || recorded.yourName,
    otherParty: held("otherParty") || recorded.otherParty,
    childrenInfo: held("children") || recorded.childrenInfo,
    currentLivingSituation: heldLivingSituation(file) || recorded.currentLivingSituation,
    evidence: held("evidence") || recorded.evidence,
    otherPartyCity: heldOtherPartyCity(file),
  };
}

/** The person's own city and province the case holds (the home page's), or null (C9): never asked again in another place. */
export function heldLocation(file: CaseFile | null | undefined): { city: string; province: string } | null {
  return file?.location ?? null;
}

/**
 * The person's own name the case holds (the parties in the case file, written by the Parties step), or "" (C9): every place
 * that would ask or offer the person's name reads it here, so a name given once is never asked again.
 */
export function heldYourName(file: CaseFile): string {
  return partyNames(file.parties.list).you.trim();
}

/**
 * Every question the person answered in the intake, with their own words: the home page's reading (home.understoodAnswers)
 * and the Small Claims chat (guided.earlierAnswers, worded from the question bank). For details given there that another
 * step asks for (the Parties step: an address typed as an answer; Chrome milestone pass 2, finding 3).
 */
export function answeredInIntake(sections: Record<string, unknown> | undefined): { question: string; answer: string }[] {
  const out: { question: string; answer: string }[] = [];
  const all = object(sections);
  for (const item of Array.isArray(object(all.home).understoodAnswers) ? (object(all.home).understoodAnswers as unknown[]) : []) {
    const { question, answer } = object(item);
    if (typeof question === "string" && typeof answer === "string" && answer.trim()) out.push({ question, answer: answer.trim() });
  }
  for (const item of Array.isArray(object(all.guided).earlierAnswers) ? (object(all.guided).earlierAnswers as unknown[]) : []) {
    const { questionId, answerText } = object(item);
    const question = typeof questionId === "string" ? QUESTION_BANK.find((entry) => entry.id === questionId)?.text : undefined;
    if (question && typeof answerText === "string" && answerText.trim()) out.push({ question, answer: answerText.trim() });
  }
  return out;
}

/** The story the case file holds: the checkpoint's, else (an older saved case) the story it saved. */
export function storyOfFile(file: CaseFile): string {
  return file.storyText?.trim() ? file.storyText : file.savedStory ?? "";
}

/**
 * THE PERSON'S OWN WORDS OF THE STORY, for showing it back, for the drafts and for the case record the AI routes read (Part
 * 1.4): storyOfFile with any question of the site's taken out (personWords.ts personWordsOnly: a question saved inside the
 * story the old way, before 19 Nov 2026, and the follow-up block), as userStory.ts does for an older intake. A reader that
 * matches quotes against the story (the readers, the parties offers) reads storyOfFile, the text as saved.
 */
export function storyWordsOfFile(file: CaseFile): string {
  return personWordsOnly(storyOfFile(file));
}

/**
 * The Form 7A draft's fields, from the case file only (site owner, 30 Oct: the section is drawn on
 * every Small Claims route, never from one route's own copy): the story, and the amount and what they
 * want as the case file words them (slotText). Party names and addresses are never filled in here:
 * the person types them in the section, so an empty one stays empty and the draft says "[... to be
 * confirmed]".
 */
/**
 * The fields the Form 7A draft engine reads, as plain words (the same shape as statementOfClaimDraftEngine.ts
 * StatementOfClaimDraftInput). Declared here, not imported: the case file is read by routes that never call a model, and
 * importing the engine reached the AI client through its own imports (test:no-names-to-model, 14 Nov 2026).
 */
export type Form7ADraftFields = { yourName: string; yourAddress: string; otherParty: string; defendantAddress: string; amountClaimed: string; facts: string; timeline: string; goal: string };

export function form7ADraftFields(file: CaseFile, formatDay: (iso: string) => string): Form7ADraftFields {
  const said = (fact: "amount" | "wants") => (file[fact].state === "answered" ? slotText(file[fact], formatDay) : "");
  return { yourName: "", yourAddress: "", otherParty: "", defendantAddress: "", amountClaimed: said("amount"), facts: storyOfFile(file), timeline: "", goal: said("wants") };
}

/**
 * The one line every screen shows for the kind of claim (the overview, the case file panel, the
 * Form 7A section): its label by source, the words, the catalogue kind its checklists follow, and
 * whether it is held (the person's) or only proposed. Null when there is neither: the screen asks.
 */
export function claimKindLine(held: ClaimKindHeld): { label: string; words: string; claimTypeId: string | null; quote: string | null; held: boolean } | null {
  if (held.state === "answered" && held.words) {
    const label = held.askedBy === CLAIM_KIND_QUESTION ? "Kind of claim you chose" : held.source === "confirmed" ? "Kind of claim you confirmed" : held.source === "route-implied" ? "Kind of dispute (from what you picked)" : "Kind of dispute (your answer)";
    return { label, words: held.words, claimTypeId: held.claimTypeId, quote: held.quote, held: true };
  }
  if (held.proposal) return { label: "Kind of claim this matches", words: held.proposal.words, claimTypeId: held.proposal.claimTypeId, quote: held.proposal.quote, held: false };
  return null;
}

/** THE GATE FOR EVERY CHAT: the one function's (factStatus.ts chatMayAsk), re-exported for its callers. */
export { chatMayAsk };

/** One turn of a chat's own conversation: the chat's message (with its question id, where it has one) or the person's. */
export type ChatTurn = { role: string; text: string; questionId?: string };

/**
 * THE CONVERSATION CHECK (site owner, 29 Oct; CI story pack m19-laptop-repair: the follow-up chat
 * asked "What proof do you already have...?", the person replied, and a later reply asked it again).
 * Whether this chat already asked the question in this conversation and the person replied after
 * it: by its question id where it has one (a turn's questionId, or the chat id its words ask by, so
 * the same fact in other words counts), else by its exact words. Asked and not replied to (nothing
 * from the person after it), it may be asked again. A person's reply is not saved to the case file,
 * so the case file cannot know; every chat checks its own conversation with this.
 */
export function askedAndReplied(conversation: readonly ChatTurn[], words: string): boolean {
  if (!conversation.length) return false;
  const key = chatQuestionOf(words).asks;
  const shown = [...new Set([words, ...chatSentencesFor(key)])].map((item) => item.trim().toLowerCase()).filter(Boolean);
  return conversation.some((turn, index) =>
    turn.role === "assistant" &&
    (turn.questionId === words || turn.questionId === key || shown.some((item) => turn.text.toLowerCase().includes(item))) &&
    conversation.slice(index + 1).some((later) => later.role === "user"),
  );
}

/** The case file section after the person answers "not sure" to a question: each of its facts kept as unsure. */
export function withUnsure(section: Record<string, unknown> | undefined, questionId: string, surface?: string): Record<string, unknown> {
  const current = object(section);
  const kept = { ...object(current.unsure) };
  for (const fact of slotsOf(questionId, surface)) kept[fact] = { question: questionId };
  return { ...current, unsure: kept };
}

/**
 * The case file section after the person answered a question in the review: recorded in the saved case,
 * so the review shows it answered, in its place, after a reload and in any tab (fault 1, 31 Oct).
 */
export function withAnsweredInReview(section: Record<string, unknown> | undefined, questionId: string): Record<string, unknown> {
  const current = object(section);
  return { ...current, answeredInReview: [...new Set([...strings(current.answeredInReview), questionId])] };
}

/** The slots a review box or question holds (its facts that are slots). */
export function slotsOfQuestion(questionId: string, surface?: string): SlotFact[] {
  return slotsOf(questionId, surface);
}

/**
 * Whether a slot holds a rough time without its day ("March 2026", "last summer"), shown "March 2026 (day not given yet)":
 * THE ONE RULE, read by slotText and by page 2's fact line, which asks the exact day (site owner, 8 Dec 2026, decision 1;
 * 21 Dec 2026, decision 1: "When it happened: March 2026. Which day?").
 */
export function dayNotGiven(slot: Slot | undefined): boolean {
  return Boolean(slot) && (slot!.state === "unsure" || isTypedUnsure(slot!.value)) && typeof slot!.value === "string" && Boolean(slot!.value.trim()) && !isUnsureAnswer(slot!.value);
}

/** A slot's value in plain words, as the person gave it: a day as the court writes it, Yes or No, a list joined. */
export function slotText(slot: Slot, formatDay: (iso: string) => string): string {
  // A rough time given ("July 2026", "last summer") is shown as given: the day is what is not known yet
  // (#477 re-test, item 6: "When it happened" showed "Not sure yet" after a date was given).
  // Typed "I do not know yet" held as a value is not an answer to show (the one reader, unsureAnswer.ts).
  if (slot.state === "unsure" || isTypedUnsure(slot.value)) return dayNotGiven(slot) ? `${String(slot.value).trim()} (day not given yet)` : "Not sure yet";
  const value = slot.value;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  // An amount as every screen writes it, cents only when there are cents: "$2,500" (#477 re-test: "twenty five hundred";
  // full review of 3 Dec 2026, I: "$12,500.00" beside "$3,200").
  if (typeof value === "number") return `${formatAmount(value)}${slot.note ? ` ${slot.note}` : ""}`;
  if (Array.isArray(value)) return value.join(", ");
  // A held day whose quote's numbers have two readings shows both, neither chosen ("March 4, 2026 or April 3, 2026"; site
  // owner, 11 Dec 2026, story 15), on every page that shows the slot.
  if (typeof value === "string" && isRealIsoDate(value)) return slot.storyPending?.otherReading ? `${formatDay(value)} ${OR_OTHER_READING} ${formatDay(slot.storyPending.otherReading)}` : formatDay(value);
  if (typeof value === "string") {
    const heldDay = courtDayHeld(slot);
    // A court day held in the court's words, with the time beside it ("February 9, 2027 at 1:30": readingStated.ts; "at
    // 1:30 p.m." after a Change), in the caller's format with its time (round of 15 Dec 2026, C3: "Tuesday, February 9,
    // 2027 at 1:30 p.m." on a screen). A caller asking for the stored value (iso => iso) gets the words as stored.
    if (heldDay && formatDay(heldDay.day) !== heldDay.day) return heldDay.time ? `${formatDay(heldDay.day)} at ${heldDay.time}` : formatDay(heldDay.day);
  }
  return typeof value === "string" ? value : "";
}

/** A slot's words that are only a day in the court's words, with or without the time beside it: that day and time. */
function courtDayHeld(slot: Slot): { day: string; time: string | null } | null {
  const day = dayOfSlot(slot);
  if (!day || typeof slot.value !== "string") return null;
  const words = slot.value.trim();
  const time = slotTime(slot);
  if (words === formatForCourt(day)) return { day, time: null };
  return time && words === `${formatForCourt(day)} at ${time}` ? { day, time } : null;
}

/**
 * The step page's date questions for each dated slot: a day the person already gave for
 * that moment is their answer there, never asked again (when it happened, the day they
 * were served, the conference or court date).
 */
const DATE_QUESTIONS_OF: Partial<Record<SlotFact, readonly string[]>> = {
  whenHappened: ["case-date-act-or-omission"],
  servedDate: [],
  claimAgainstYouServedDate: ["sc-date-defendants-claim-served"],
  // A conference date of no named kind; one whose kind is known goes to that conference's question only (conferenceQuestions).
  conferenceDate: ["sc-date-settlement-conference", "case-date-case-conference-date"],
  courtDate: ["case-date-trial-date"],
};

/** Date questions that ask for the same moment under different ids (the Small Claims and the civil step maps). */
const SAME_MOMENT: readonly (readonly string[])[] = [
  ["sc-date-defence-filed", "case-date-own-defence-delivered"],
];

/** The date questions asking for the same moment as `id` (itself included). */
export function sameMomentAs(id: string): readonly string[] {
  return SAME_MOMENT.find((group) => group.includes(id)) ?? [id];
}

/**
 * The date answers with each moment once (a list of the case's dates names the day once). Of twin questions holding the
 * same day, the one the person saved on the step page (`saved`) is kept, else the court's own (the Small Claims map's
 * "sc-" question in Small Claims, the other court's question elsewhere: a civil defence date was listed under the Small
 * Claims question and lost its "saved" mark, review of Part 1.2), else the first. Twins holding different days are both kept.
 */
export function oneMoment(answers: Readonly<Record<string, string>>, court: string | null, saved: Readonly<Record<string, string>> = {}): Record<string, string> {
  const out = { ...answers };
  const courtsOwn = (id: string) => (court === "small-claims") === id.startsWith("sc-");
  for (const group of SAME_MOMENT) {
    const present = group.filter((id) => out[id]);
    const keep = present.find((id) => id in saved) ?? present.find(courtsOwn) ?? present[0];
    if (keep) for (const id of present) if (id !== keep && out[id] === out[keep]) delete out[id];
  }
  return out;
}

/** The step page's date questions for each day the person said they do not know: never asked again, shown folded as "Not answered yet: add it when you know" with "Add it" (StageAnswerPanel laterDates; site owner, 31 Oct). */
export function unsureDateQuestions(file: CaseFile): string[] {
  const ids: Record<string, readonly string[]> = {
    servedDate: ["sc-date-claim-served", "case-date-served-with-application", "case-date-served-with-motion-to-change"],
    claimAgainstYouServedDate: ["sc-date-defendants-claim-served"],
    whenHappened: DATE_QUESTIONS_OF.whenHappened ?? [],
    conferenceDate: DATE_QUESTIONS_OF.conferenceDate ?? [],
    courtDate: DATE_QUESTIONS_OF.courtDate ?? [],
  };
  return [...new Set([...Object.entries(ids).flatMap(([fact, list]) => (file[fact as SlotFact].state === "unsure" && slotStatus(file[fact as SlotFact]) === "settled" ? [...list] : [])), ...(file.unsureDates ?? [])])];
}

/**
 * Each conference's date questions on the step page, by the conference's name as the deadline
 * events name it (deadlineEvents.ts). Conference audit, 2026-10-26: every conference date was one
 * "Conference date", so a trial management conference's day answered the case conference question.
 */
const CONFERENCE_QUESTIONS: readonly { kind: string; ids: readonly string[]; words: RegExp }[] = [
  { kind: "Trial management conference", ids: ["case-date-trial-management-conference-date"], words: /\btrial management conference\b/i },
  { kind: "Pre-trial conference", ids: ["case-date-pre-trial-conference-date"], words: /\bpre-?trial conference\b/i },
  { kind: "Settlement conference", ids: ["sc-date-settlement-conference", "case-date-family-settlement-conference-date"], words: /\bsettlement conference\b/i },
  { kind: "Case conference", ids: ["case-date-case-conference-date"], words: /\bcase conference\b/i },
];

/** Which conference a conference date is for: by the question answered, else by the words quoted. Null when not said. */
export function conferenceKind(slot: Slot): string | null {
  const source = slot.source;
  if (!source) return null;
  const words = source.kind === "answer" ? (typeof slot.value === "string" ? slot.value : "") : source.quote;
  if (source.kind === "answer") {
    const id = source.question.replace(/^[a-z-]+:/, "");
    const asked = CONFERENCE_QUESTIONS.find((entry) => entry.ids.includes(id));
    if (asked) return asked.kind;
  }
  // Otherwise the conference the words name ("Case conference on November 16, 2026").
  return CONFERENCE_QUESTIONS.find((entry) => entry.words.test(words))?.kind ?? null;
}

/** The step page's questions a conference date answers: its own conference's, else the unnamed default. */
function conferenceQuestions(slot: Slot, court: string): readonly string[] {
  const kind = conferenceKind(slot);
  const named = CONFERENCE_QUESTIONS.find((entry) => entry.kind === kind)?.ids;
  // Each named conference's questions, for this court's map only (a family settlement conference
  // never answers the Small Claims question); one of no named kind, the court's own default.
  const ownCourt = (id: string) => (court === "small-claims" ? id.startsWith("sc-") : court ? !id.startsWith("sc-") : true);
  return (named ?? DATE_QUESTIONS_OF.conferenceDate ?? []).filter(ownCourt);
}

/** The one full day (with its year) a slot holds, as YYYY-MM-DD, or null. */
export function slotDay(slot: Slot, readDay: (text: string) => string | null): string | null {
  if (slot.state !== "answered" || typeof slot.value !== "string") return null;
  if (isRealIsoDate(slot.value)) return slot.value;
  return readDay(slot.value);
}

/**
 * THE PERSON'S OWN FACTS ONLY (site owner, 9 Dec 2026): the file with every fact the AI read from the story and the person
 * has not yet confirmed (`storyPending`) taken out, as if not asked, and their answers with it. Every form box
 * (forms/formContext.ts formContextOfFile) and every deadline (withCaseFileDates) reads this, never the file as held.
 */
export function confirmedOnly(file: CaseFile): CaseFile {
  const pending = SLOT_FACTS.filter((fact) => file[fact]?.storyPending);
  const pendingIds = Object.keys(file.storyPendingAnswers ?? {});
  if (!pending.length && !pendingIds.length) return file;
  const out = { ...file } as CaseFile;
  for (const fact of pending) out[fact] = { state: "not-asked", confirmed: false };
  if (file.answers && pendingIds.length) out.answers = Object.fromEntries(Object.entries(file.answers).filter(([id]) => !pendingIds.includes(id)));
  delete out.storyPendingAnswers;
  return out;
}

/**
 * THE FILE AS IT WOULD BE IF THE STORY'S OUTRIGHT DAYS ARE RIGHT (site owner, 9 Dec 2026, decision 1 after #715): each fact
 * the story writes outright, not yet confirmed, kept as if confirmed (its mark taken off); a day the reading worked out
 * ("the day before") stays pending, so confirmedOnly still takes it out. Read only to say "If <date> is right, your deadline
 * is <deadline>" (stepDeadlines.ts ifRightDeadline); never by a form box, and never as the deadline itself.
 */
export function withOutrightStoryDays(file: CaseFile): CaseFile {
  const out = { ...file } as CaseFile;
  for (const fact of SLOT_FACTS) {
    const slot = file[fact];
    if (outrightStoryDay(slot?.storyPending)) {
      const kept: Slot = { ...slot };
      delete kept.storyPending;
      out[fact] = kept;
    }
  }
  if (file.storyPendingAnswers) out.storyPendingAnswers = Object.fromEntries(Object.entries(file.storyPendingAnswers).filter(([, mark]) => !outrightStoryDay(mark)));
  return out;
}

/** The facts held from the story and not yet confirmed (shown "from your story, not yet confirmed"). */
export const storyPendingFacts = (file: CaseFile | null | undefined): SlotFact[] => (file ? SLOT_FACTS.filter((fact) => file[fact]?.storyPending) : []);

/**
 * The date answers the case file gives the step page, keyed by date question, under the
 * person's own answers there (`answered`), which win. `readDay` reads one full day from an
 * answer's words (a day with no year gives none: it is asked, never guessed).
 */
export function withCaseFileDates(answered: Record<string, string>, fileAsHeld: CaseFile, readDay: (text: string) => string | null): Record<string, string> {
  // Only the person's own facts are counted from: a day the AI read from the story, worked out or written, waits for
  // their confirmation on "Your case, together" (site owner, 9 Dec 2026).
  const file = confirmedOnly(fileAsHeld);
  const out = { ...answered };
  for (const fact of Object.keys(DATE_QUESTIONS_OF) as SlotFact[]) {
    const day = slotDay(file[fact], readDay);
    if (day) for (const id of placedQuestions(file, fact)) if (!out[id]) out[id] = day;
  }
  // The day served, given anywhere but the situation questions (whose day withSituationDates
  // places by the papers picked): only the court's own first served-date question (reviewer 2).
  const served = file.servedDate;
  // A day from the situation questions is placed there by the papers picked; with the papers not named ("not sure") it is
  // placed on no question, so the court's own served-date question reads it too, unless some served-date question already
  // holds that day (ask-once story sc-served-kitchen-home, 14 Nov: the case page asked the served day the header showed).
  const fromSituation = served.source?.kind === "answer" && served.source.question.startsWith("situation:");
  const situationDay = fromSituation ? slotDay(served, readDay) : null;
  const placedBySituation = situationDay !== null && Object.values(SERVED_DATE_QUESTION).some((id) => out[id] === situationDay);
  const servedDay = served.source?.kind === "answer" && (!fromSituation || !placedBySituation) ? slotDay(served, readDay) : null;
  const court = typeof file.court.value === "string" ? file.court.value : "";
  const servedId = court === "family" ? "case-date-served-with-application" : court === "small-claims" || court === "civil" ? "sc-date-claim-served" : null;
  if (servedDay && servedId && !out[servedId]) out[servedId] = servedDay;
  // A date question answered in the questions or the review is answered on the step page too,
  // and so is its twin there (the same moment asked under another id, w4/w5 in the story pack).
  for (const [id, words] of Object.entries(file.answers ?? {})) {
    if (!/-date-/.test(id) || out[id]) continue;
    const day = isRealIsoDate(words) ? words : readDay(words);
    if (day) out[id] = day;
  }
  for (const group of SAME_MOMENT) {
    const day = group.map((id) => out[id]).find(Boolean);
    if (day) for (const id of group) if (!out[id]) out[id] = day;
  }
  return out;
}

/** The date questions a held day is placed on: a conference's own conference's (conferenceQuestions), the trial's only when
 *  the court date's words name a trial (a motion hearing first pre-filled the trial question: question-to-fact audit, 11 Nov). */
function placedQuestions(file: CaseFile, fact: SlotFact): readonly string[] {
  if (fact === "conferenceDate") return conferenceQuestions(file.conferenceDate, typeof file.court.value === "string" ? file.court.value : "");
  if (fact === "courtDate" && !(typeof file.courtDate.value === "string" && /\btrial\b/i.test(file.courtDate.value))) return [];
  return DATE_QUESTIONS_OF[fact] ?? [];
}

/** The date questions a court day answers: every conference's and the trial's. */
const COURT_DAY_QUESTIONS = new Set<string>([
  ...CONFERENCE_QUESTIONS.flatMap((entry) => entry.ids),
  ...(DATE_QUESTIONS_OF.conferenceDate ?? []),
  ...(DATE_QUESTIONS_OF.courtDate ?? []),
]);

/** The court days a slot can hold with a time (the conference date, the next court date). */
const TIMED = ["conferenceDate", "courtDate"] as const satisfies readonly SlotFact[];

/** A held court day's time, written beside its day in the person's words (dates.ts timeBesideDay), or null. */
export function slotTime(slot: Slot): string | null {
  const day = dayOfSlot(slot);
  return day && slot.state === "answered" && typeof slot.value === "string" ? timeBesideDay(slot.value, day) : null;
}

/**
 * THE TIME A COURT DAY WAS GIVEN WITH (round of 10 Dec 2026, Part 1.2: "Hold the conference time and show it"; T2's
 * settlement conference is "February 9, 2027 at 1:30 p.m."): "1:30 p.m." by date question, for each conference or trial
 * question whose day in `days` (the case's dates, fileDateAnswers) has a time written beside it (dates.ts timeBesideDay):
 * in that question's own answer, else in the conference or court date held, only on the questions that slot's day is
 * placed on (placedQuestions: a motion hearing's time never lands on the trial). A day changed since (the step page holds
 * days only) carries no time. The person's own facts only, as the days (confirmedOnly).
 */
export function caseFileTimes(days: Record<string, string>, fileAsHeld: CaseFile): Record<string, string> {
  const file = confirmedOnly(fileAsHeld);
  const out: Record<string, string> = {};
  for (const [id, words] of Object.entries(file.answers ?? {})) {
    const time = COURT_DAY_QUESTIONS.has(id) && days[id] && typeof words === "string" ? timeBesideDay(words, days[id]) : null;
    if (time) out[id] = time;
  }
  for (const fact of TIMED) {
    const slot = file[fact];
    if (slot.state !== "answered" || typeof slot.value !== "string") continue;
    for (const id of placedQuestions(file, fact)) {
      const time = !out[id] && days[id] ? timeBesideDay(slot.value, days[id]) : null;
      if (time) out[id] = time;
    }
  }
  return out;
}

/** The date answers to keep on a saved position: none that only repeats a day the case file holds elsewhere. */
export function withoutCaseFileDates(answers: Record<string, string>, before: Record<string, string>, file: CaseFile, readDay: (text: string) => string | null): Record<string, string> {
  const given = withCaseFileDates({}, file, readDay);
  return Object.fromEntries(Object.entries(answers).filter(([id, value]) => before[id] !== undefined || given[id] !== value));
}
