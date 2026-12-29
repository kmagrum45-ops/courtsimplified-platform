/**
 * UNDERSTAND THE CASE, THEN SAY ONLY WHAT IS CHECKED (site owner, 2026-10-14).
 *
 * Why this exists. Until now no step on the site read a person's whole story
 * and worked out their case. The front door labelled the story with topic
 * kinds and showed fixed cards for the labels, so "she never responded so i
 * noted her in default which the court accepted" showed a card on issue
 * estoppel ("When something has already been decided") and offered Family
 * for a slander claim. The owner's direction: the site should read and reason
 * the way Claude does in conversation, and verify what it says, not react to
 * words.
 *
 * Two halves, kept apart on purpose:
 *
 *   1. THINK (one call, the strongest model, high effort). The model reads the
 *      whole story the way an experienced Ontario litigator reads a client's
 *      first email: who is who, which side the person is on, what happened,
 *      where the matter stands now, which court it belongs in, what the next
 *      step is, and what it still needs to know. It writes:
 *        - a plain restatement of the person's facts (no law), for them to confirm;
 *        - the questions whose answers change the next step or the court;
 *        - the legal points that apply, next step first, each citing the Act,
 *          regulation or rule section behind it.
 *
 *   2. SAY ONLY WHAT IS CHECKED. The legal points go through the checked-answer
 *      engine (retrieval/checkedAnswer.ts) unchanged: each is matched against
 *      the official text in the library, a separate check must quote the words
 *      that support it, and code confirms the quote is really there. A point
 *      that cannot be confirmed is not shown; its topic is listed instead. A
 *      second look adds what a complete answer still needs, checked the same way.
 *
 * Nothing here selects a fixed card from words in the story. The model's
 * reasoning decides what to look up; the official text decides what is said.
 *
 * Standing rules: never judges the case (CLAUDE.md s. 3: the draft is told
 * not to, and statementRejection refuses outcome wording); everything is a
 * suggestion the person confirms (s. 4); every legal statement shown carries
 * its official source and quote (s. 2). Never throws.
 */

import { sentences as sharedSentences, wholeSentences } from "../sentences";
import { acknowledgementOf, type StoryAcknowledgement } from "./acknowledgement";
import { ACKNOWLEDGEMENT_WITH_PHRASE } from "../copy/acknowledgementCopy";
import { checkedAnswer, type CheckedAnswer, type CheckedAnswerDeps } from "../retrieval/checkedAnswer";
import type { RetrievalCourt } from "../retrieval/storyRetrieval";
import { exclusiveTribunalFor, fixedRegimeFor, lienStepFor, tribunalNoticeView, type ExclusiveTribunal, type FixedRegimeId, type TribunalNoticeView } from "../intelligence/fixedRegimes";
export { tribunalNoticeView, type TribunalNoticeView } from "../intelligence/fixedRegimes";
import { isMapOwnedInstruction, isMapOwnedProcedure } from "../procedureOwnership";
import { homeQuestionsFor } from "../caseFile/factQuestions";
import { aiSideOf, retrievalSideOf, sideWordOf, type Side } from "../caseFile/side";
import { ALL_STAGES, findStage, isSpecialStage, pathwayOf, type StagePathway } from "../stage-map/stageMap";
import { CLAIM_TYPES } from "../intake/claimTypes";
import { kindsOfClaim } from "../intake/claimKind";
import { quoteInStory, readFactsCatalogue, sharesWordWith } from "../caseFile/readingStated";
import { eventMarks } from "../caseFile/storyEvents";
import { adviceCatalogue, isAdviceId, MAX_ADVICE } from "../results/lawAdvice";
import { todayInOntario } from "../dates";
import { factLinesForAi, savedCaseContextForAi } from "../caseFile/aiContext/savedCase";

// ------------------------------------------------------------------ types

export type UnderstoodCourt = "small-claims" | "civil" | "family" | "tribunal" | "outside-ontario" | "unclear";

export type UnderstoodMatter = {
  /** A few plain words naming it ("Your slander claim against your uncle's ex-girlfriend"). */
  title: string;
  court: UnderstoodCourt;
  /** The tribunal or other body, when court is "tribunal". */
  forum?: string;
};

/** A question the site asks, in its own fixed words, by its id (questions/factQuestions.ts); never written by the model. */
export type UnderstoodQuestion = { id?: string; question: string; why?: string };

export type CaseUnderstanding = {
  /** The person's own facts, restated plainly in the second person. No law. */
  summary: string;
  /**
   * The acknowledgement shown once at the top of the reading (site owner, 9 Dec 2026; design of 10 Dec 2026): the site's own
   * sentence (copy/acknowledgementCopy.ts) with at most a short phrase copied word for word from the story, checked by
   * acknowledgement.ts (null: the sentence reads "this"). Absent when a carried or newer reading must not say it again.
   */
  acknowledgement?: StoryAcknowledgement;
  /** Key facts as label/value pairs ("Your side": "Bringing the claim"). No law. */
  facts: { label: string; value: string }[];
  /** Usually one. More only when the law would need separate proceedings. */
  matters: UnderstoodMatter[];
  /** The court the main matter belongs in, for the next screen. */
  mainCourt: UnderstoodCourt;
  /**
   * The PERSON'S side, from their own start answers only (withSituation), or null while they have not given it. Never the model's
   * reading: it decides the questions, the lien step and the side the checked answer is told (round 11 (g), 6 Dec 2026).
   */
  side: Side | null;
  /**
   * What the model read the side to be, from the story: a SUGGESTION, mapped once from the model's word (side.ts aiSideOf; null
   * when the model said "unclear"), shown labelled as a suggestion while `side` is null, and never used as the person's side.
   */
  suggestedSide: Side | null;
  /** Where the matter stands now, in plain words. */
  stage: string;
  /** What the site needs to know next, most important first. */
  questions: UnderstoodQuestion[];
  /** The person asked whether they will win, or similar. The site does not judge that. */
  asksForPrediction: boolean;
  /**
   * The step in the stage map the reading places them at, for mainCourt
   * (CLAUDE.md s. 2a): the next step, its form and deadline are shown from the
   * map for this step, never written by the model. A suggestion the person
   * confirms or changes (s. 4). Null when no step fits or the court has no map.
   */
  step: string | null;
  /**
   * The Small Claims kinds of claim that fit the story, best first, from the site's own list (site owner, 30 Nov 2026,
   * H): the Questions page offers these first, and every kind behind "Show all kinds". Never a kind the list does not
   * hold, at most five, and none when the main matter is not in the Small Claims Court. The person picks (s. 4).
   */
  kinds?: string[];
  /**
   * Every fact of the site's fact list (caseFile/readingStated.ts READ_FACTS) the story states, with its value and the
   * story's own words (site owner, 2 Dec 2026, design step 5). Nothing is taken on the model's word: page 1 keeps an entry
   * only when checkedStated finds its quote in the story and its value in the quote.
   */
  stated?: { fact: string; value: string; quote: string }[];
  /** The ids of the fact list the story does not state, or states unclearly: page 1 asks them (design step 5). */
  missing?: string[];
  /**
   * What happened, each dated thing the story tells, with a short label and the story's own words (site owner, 15 Dec
   * 2026, C4). Nothing is taken on the model's word: caseFile/storyEvents.ts checkedEvents keeps an event only when its
   * quote is in the story and its date is written in, or worked out from, the quote; page 2 offers the kept ones once.
   */
  events?: { date: string; label: string; quote: string }[];
  /**
   * The witnesses, experts and contact people the story names (T4 round of 20 Dec 2026, item 1), as the model wrote them:
   * caseFile/readingStated.ts checkedPeople keeps a person only when their name is in the quote and the quote in the story,
   * and each detail only when the quote writes it.
   */
  people?: PersonEntry[];
  /**
   * The entries of the site's checked law list (docs/law-map/small-claims.json) that apply to this person now, best first
   * (site owner, 2 Dec 2026: "The AI picks advice by id"). Ids only: page 2 shows each entry's own reviewed words, after
   * results/lawAdvice.ts checkedAdvice checks them against the stage map, the deadline engine and the fee list. None when
   * the main matter is not in the Small Claims Court.
   */
  advice?: string[];
  /** The legal points this person needs that no entry of the checked law list covers: for the gap list, never shown (owner, 2 Dec 2026). */
  gaps?: string[];
  /**
   * A court fixed by law decided in code (intelligence/fixedRegimes.ts), with
   * the sourced reason. `ownProcedure`: the statute has its own procedure the
   * map does not cover yet, so no ordinary steps are shown for it.
   */
  regime: { id: FixedRegimeId; reasoning: string; ownProcedure: boolean } | null;
  /**
   * The tribunal the code rule names from the person's first message (fixedRegimes.ts exclusiveTribunalFor), shown
   * first with its own sourced redirectMessage (C1, 9 Nov 2026). On a confident match the reading asks no follow-up
   * question; `ended` (a former tenancy) keeps the reading and its questions under the notice.
   */
  tribunal?: TribunalNoticeView | null;
};



export type UnderstandResult =
  | {
      status: "understood";
      understanding: CaseUnderstanding;
      /** The legal points, each checked against the official text. */
      answer: CheckedAnswer;
      /** Internal: the points the reasoning step drafted, before checking (for evals; never shown). */
      drafted?: { text: string; cites: string[] }[];
    }
  /** No reading. `cause: "service"`: the AI service itself could not answer (openaiClient.ts isServiceUnavailableError). */
  | { status: "unavailable"; cause?: "service" };

export type UnderstandInput = {
  story: string;
  /** The nine facts as the one builder words them (aiContext/savedCase.ts factLinesForAi): set when the input is built from the saved case. */
  caseFacts?: string[];
  city?: string;
  /** Earlier questions the site asked and the person's answers. */
  answers?: { question: string; answer: string }[];
  /** The court the person chose from the menu before writing; a guess, not a fact. */
  chosenCourt?: RetrievalCourt | null;
  /**
   * The person's own situation answers, given before their story (situation.ts): their
   * side, and the day they were served. Told to the reasoning as their answers, and the
   * side read from the story never replaces them (step 2).
   */
  situation?: { side?: Side; servedOn?: string; filed?: boolean; /** The start screen holds what has happened in the case so far. */ stageGiven?: true };
};

// ------------------------------------------------------------------ limits

const MAX_QUESTIONS = 4;
const MAX_FACTS = 10;
/** The most dated events the reading returns (each checked against the story before it is offered: storyEvents.ts). */
export const MAX_EVENTS = 20;
/** A fact row the reading labels for the person's side ("Your side", "Role"): dropped at parse, the side is `side` / `suggestedSide`. */
const SIDE_LABEL = /^\s*(?:your|their|the person'?s)?\s*(?:side|role|position)\s*:?\s*$/i;
const MAX_POINTS = 12;
/** At most this many kinds of claim are kept from a reading (H). */
export const MAX_KINDS = 5;
/**
 * The reasoning call. At "high" effort it ran past 110 s on 2 of 5 stories
 * (2026-10-14 comparison) and the person got nothing; at the deep tier's
 * "medium" it reasons fully and finishes. AI_EFFORT_UNDERSTAND overrides.
 */
export const UNDERSTAND_TIME_MS = 140_000;
/** The checking that follows it. Together they stay inside Vercel's 300 s limit. */
export const CHECK_TIME_MS = 140_000;
/**
 * Page 1's intake reading (app/api/case/understand, intakeOnly): one model call, no check after it, so it may use most of the
 * route's 300 s. Page 1 waits up to 240 s for it (site owner, 20 Dec 2026; app/_components/usualWait.ts READING_LAST_WAIT_MS):
 * at the 140 s above a slow reading ended on the server before the page stopped waiting. test:usual-wait-agrees checks
 * that this is at least the page's wait and under the route's limit.
 */
export const INTAKE_READING_TIME_MS = 250_000;

// ------------------------------------------------------------------ the prompt

export const UNDERSTAND_SYSTEM_PROMPT = `You are an experienced Ontario litigator. A person who is representing themselves has written to you about their situation, in their own words, often with typos and missing details. Read it the way you would read a new client's first email: work out what actually happened, who is who, which side they are on, where things stand right now, which court or tribunal it belongs in, what their next step is, and what you still need to ask them.

Think it through carefully before you write. Read past typos and shorthand ("sueing by uncles ex" means suing my uncle's ex). Do not react to single words: "the court accepted" after "noted her in default" means the clerk noted the defendant in default, not that the claim has been decided. A procedural step is not a decision on the merits.

Return JSON:
{
 "acknowledgementPhrase": string,
 "summary": [{"sentence": string, "quote": string}],
 "facts": [{"label": string, "value": string}],
 "matters": [{"title": string, "court": "small-claims"|"civil"|"family"|"tribunal"|"outside-ontario"|"unclear", "forum": string}],
 "side": "starting"|"responding"|"unclear",
 "stage": string,
 "questions": [{"question": string, "why": string}],
 "asksForPrediction": boolean,
 "step": string,
 "kinds": [string],
 "stated": [{"fact": string, "value": string, "quote": string}],
 "missing": [string],
 "events": [{"date": string, "label": string, "quote": string, "act": "sale" | "statement" | "loan" | "work-done" | "work-due" | "work-stopped" | "damage" | "payment-due" | "found-out" | "", "approximate": boolean}],
 "people": [{"role": "witness" | "expert" | "contact" | "involved", "name": string, "organisation": string, "title": string, "street": string, "city": string, "province": string, "postalCode": string, "phone": string, "email": string, "did": string, "quote": string}],
 "advice": [string],
 "gaps": [string],
 "points": [{"text": string, "cites": [string]}]
}

acknowledgementPhrase: the site will say to the person "${ACKNOWLEDGEMENT_WITH_PHRASE("___")}" Fill the blank with 2 to 6 words copied exactly, word for word, from their story, naming the work or money the person themselves wants paid, returned or done (never money already paid and not in dispute: a contractor owed the balance is not "dealing with a deposit" the client paid) (a renovation, repairs, construction, an installation, a deposit, rent, a loan, an invoice, a bill, a payment, a refund, tuition), starting with "my", "our", "the", "a" or "an", ending on that word (for example "my kitchen renovation", "the roof repairs", "the car repair", "my security deposit", "the loan"). Never a person, a name, an event (a flood, damage, an accident), an animal, a job, a number, a date or an amount, never what anyone did or felt, never a word about law, courts, claims or fault. Write "" when the story names no such thing (for example most family stories).

summary: two to four plain sentences restating what the person told you, in the second person ("You lent...", "You were served..."), each with "quote": the words of their story that say it, copied exactly, word for word (at least three words). A sentence says only what its quote says: never put what one thing said (an ad, a letter, a text) in the mouth of another. Name each person and business by the name the story gives them (a bracketed label such as [the other party] is a name: copy it as written), never "the other party" when the story names them. Only their facts. No law, no rules, no advice, no opinion on their case.

facts: up to ${MAX_FACTS} short label/value pairs of facts they gave or that follow plainly from what they said (who the other party is, by role; dates; amounts; what has been filed or served; where they are). Write "Not given" for an important fact they did not give. No law.

matters: usually ONE. List more than one only when the law would need separate proceedings in different places (for example, wages owed and a human rights complaint). A procedural event inside one case (default, a motion, a judgment, an appeal) is NOT a separate matter. court:
- "small-claims": a claim for money or property up to $50,000 in the Small Claims Court, including defamation (libel or slander) claims for money.
- "civil": the Superior Court of Justice for claims over $50,000 or remedies Small Claims cannot give.
- "family": separation, divorce, children, support, property between spouses.
- "tribunal": a tribunal or board (Landlord and Tenant Board, Human Rights Tribunal, WSIB, Employment Standards, etc.); name it in "forum".
- "outside-ontario" or "unclear" only when they truly are.
When the amount is not given and decides the court, choose the likelier court and ask for the amount.
When a case has already been started, its court is the court where it was started: the person has to take their next step there, even if you think it belongs somewhere else (say that in a point instead, for example as a defence the person can raise).

side: "starting" if they are bringing it (plaintiff, applicant), "responding" if they are defending it (defendant, respondent).

stage: one plain sentence on where the matter stands now ("You have started your claim and the defendant has been noted in default; damages have not yet been assessed.").

questions: up to ${MAX_QUESTIONS}, only questions whose answers change the court, the next step, a deadline, or what they must prepare. Most important first. Plain words, one thing per question. When a deadline runs from service, ask how the papers were served (handed to them, mailed, left at their home, emailed), since that changes the day it starts. Ask for the facts the claim or defence turns on (for example what exactly was said and to whom, the exact date of an injury, who owns a property). "why" says in one short sentence why it matters, without stating a rule. Never ask something they already told you.

asksForPrediction: true if they ask whether they will win, how strong their case is, their chances, or what a judge will decide.

step: the id of the step in the site's step map, from the list in the message, that matches where their matter stands now in the court you chose for the main matter. Choose from that court's list only. Use "" when no step fits or the matter belongs to a tribunal or outside Ontario. The site shows their next step, its form, its deadline, where to file, the fee and what comes after from that step, checked against the official rules, so choosing the right step is the most important thing you do. Read carefully which side they are on and what has actually happened: a step that has not happened (they have not been sued, nothing has been served) is not their step.

kinds: when the main matter is in the Small Claims Court, the ids of up to ${MAX_KINDS} kinds of claim from the list in the message that fit what happened, best fit first. Choose only from that list, and only kinds their facts actually describe. Use [] for any other court, or when none fits.

stated: every fact from the site's fact list in the message that the story gives, read as a careful person reading it would understand it: what it says outright, and what it plainly means (an amount still owed worked out from the figures it gives; a date fixed by "the day before" or "last Tuesday" from the dates it gives and today's date; what the person wants when they say they are owed money and not paid). "fact" is its id from that list, "value" its value in plain words, and "quote" the exact words of the story it comes from, copied word for word (a whole sentence or clause), so the person can see where it came from. Never a fact the story does not support. For a yes/no fact, value is "Yes" or "No". For an amount, the figure (for example "4000"). For a date, YYYY-MM-DD when the day can be known, otherwise the month and year. Use [] when the story gives none.

missing: the ids from the site's fact list that matter to this person's matter and that the story does not state, or states unclearly (for example, two amounts and it is not clear which one is claimed, or a date that could be either of two events). A fact you put in "stated" is not also in "missing" unless what the story says about it is unclear. Only ids from that list.

people: each person the story names who is not a party but may help the case: a witness (saw or heard what happened), an expert (examined something and reported on it, for example a technician who wrote a diagnosis, or a contractor who inspected the work and wrote a report on it) and a contact person at a company party (for example its president or manager). A person or business that only provided a service in the story (towed, rented, stored, sold or repaired something) and did not see or hear what the case is about, or examine and report on it, is "involved", never a witness or an expert. A business that only wrote a quote or an estimate (for a repair, a replacement or the work) is "involved", never an expert: its quote is a document. For each: role, name exactly as written (a label in square brackets such as [name 1] is a name: copy it exactly), and only what the story gives of their organisation, title, street address, city, province, postal code, phone and email (copy a label in square brackets exactly), and what they did, in a few words; quote the sentence of the story that names them. Their address, phone or email may be in another sentence that names them ("Natalie Gagnon's address is ..."): give those too. Leave out a field the story does not give. Never a party, and never the person.
events: each thing that happened in the story on a day or in a month the story gives or plainly fixes, in the order it happened, at most ${MAX_EVENTS}: what was agreed, paid, done, sent, received, served or filed, and any day set for something still to come. A day someone was given to do something by (a payment or a reply asked for "by September 30" in a letter or message) is its own event on that day, apart from the letter or message, labelled with what the story says happened by then ("Deadline in the demand letter passed, not paid"). One sentence can give two events: "I emailed her on March 2 asking for the deposit back by March 16 and she never replied" gives the email on March 2 AND the deadline on March 16. Never leave such a day out, and never fold it into the letter's or message's event; its "quote" is the whole sentence that gives that day, copied exactly, and its label uses words from that sentence. "date" is YYYY-MM-DD when the day can be known (a date fixed by "the day before" or "last Tuesday" from the dates it gives and today's date), otherwise the month and year as YYYY-MM. "label" is 2 to 8 plain words saying what happened, in the story's words where it can ("Contract signed", "Deposit of $2,000 paid", "Work stopped"), never a word about law, fault or what it means. "quote" is the exact words of the story it comes from, copied word for word. "act" says what the event is to the claim, by what the claim is based on: "sale" (the day of a sale the claim is about), "statement" (something said at or before a sale), "loan" (the day money was lent), "work-done" (the day work done badly was finished or handed over, not the day it started), "work-due" (a firm day unfinished work was due and not done), "work-stopped" (the day a contractor stopped coming or left the job), "damage" (the day damage or injury was caused), "payment-due" (the day money owed was due and not paid), "found-out" (the first day the person saw or found out about the problem, when that is later than the act: the day something they bought or had built first broke, failed, leaked or fell is "found-out", not "damage"). "" for everything else: a later consequence after that first day (a repair, a bill, a removal), a message, a demand, a payment made, and anything served, filed or set by a court. "approximate" is true when the story gives the day only roughly ("around", "about", "approximately"), false otherwise. One event per thing that happened. Use [] when the story dates nothing.

advice: when the main matter is in the Small Claims Court, the ids of up to ${MAX_ADVICE} entries from the site's checked law list in the message that apply to THIS person now (what they must show, the limits and time limits that apply to them, the options the law gives them, a step people miss), most important first. Choose only ids from that list, and only entries their facts actually raise. You write nothing for them: the site shows each entry's own checked words. Use [] for any other court, or when none applies.

gaps: the legal points this person needs to know now that no entry in the site's checked law list covers, each a short plain description of the point (for example "how to move a claim filed in the wrong court office"), not the law itself. These are never shown to the person; the site's editors use them to add checked entries. Use [] when the list covers what they need.

points: up to ${MAX_POINTS} statements of the law that applies to THIS person now, most important first. The site already shows the next step, its form and its deadline from its checked step map, so do NOT write those: no form numbers, no response deadlines in days or weeks, no "your next step is", no "file / serve / deliver" instructions. Write, as they apply:
- which court, named exactly (for example "the Small Claims Court", "the Superior Court of Justice", "the Ontario Court of Justice"), and why; when an amount is over a court's limit, say the limit and that they may sue in the lower court only by giving up the amount over it;
- what they must show, and the main facts a court looks at;
- every limitation period or notice period that is close or may have passed (for example the general two-year limitation period), what starts it, and any exception the law gives;
- required steps people miss that come from a statute (for example a notice that must be given before suing);
- other routes the law gives them, including ways to resolve it without going to court where the law provides them.
Each point is one or two plain sentences a non-lawyer understands, applied to their facts.
- Each point cites the exact statute, regulation or court rule and section behind it, with the full name: "Rules of the Small Claims Court, O. Reg. 258/98, r. 11.03", "Limitations Act, 2002, s. 4", "Family Law Act, s. 31". A leading court decision may be cited by name and neutral citation.
- Never invent a section number. If unsure of the number, cite the Act or rule and describe the rule.
- Use the forms, figures and procedures in force now.
- Do not compute calendar dates. State the period and what starts it ("within 20 days after you were served").
- Never say or suggest whether they will win, whether their case is strong or weak, their chances, or what a judge will think. Never say they have or do not have a case.
- If the matter belongs to a tribunal or outside Ontario courts, say where it belongs and what that body's first step is.`;

// ------------------------------------------------------------------ parsing (pure)

const str = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");

const COURTS: readonly UnderstoodCourt[] = ["small-claims", "civil", "family", "tribunal", "outside-ontario", "unclear"];

/**
 * A sentence in the facts or the questions that states law. The reasoning
 * step is told to keep law out of these; this catches the times it does not,
 * because anything here is shown without the official-text check. Deliberately
 * narrower than groundedCognition's LEGAL_SIGNAL: a restatement of the person's
 * own facts says "served" and "default" ("you noted her in default") and those
 * are their facts, not law. What is caught is the language of rules: a section
 * or rule number, an Act, a form number, or an obligation or entitlement.
 */
const STATES_LAW =
  /\b(?:r\.\s*\d|s\.\s*\d|rule\s+\d|section\s+\d|subsection|act\b|regulation|o\.\s*reg|form\s+\d|must|shall|is required|are required|entitled|deadline|(?:is|are|will be)\s+due\b(?!\s+to\b)|time limit|limitation period|within\s+\d+\s+days|the law (?:says|requires|allows))\b/i;

/**
 * Drops a sentence that instructs a court step, form or deadline, too
 * (procedureOwnership.ts). Not a bare period: these lines restate the person's
 * own past ("I was served 20 days after the accident"), and a period in a past
 * fact is theirs (review, 2026-10-14).
 */
function statesLaw(sentence: string): boolean {
  return STATES_LAW.test(sentence) || isMapOwnedInstruction(sentence);
}

/** A section, rule, regulation, form number or Act named in a question. */
const CITES_LAW = {
  test: (text: string) =>
    /\b(?:s|ss|r|rr)\.\s*\d|\b(?:section|subsection|rule|regulation|form)\s+\d|\bo\.\s*reg\b/i.test(text) || /\b[A-Z][\w']+(?:\s+[A-Z][\w']+)*\s+Act\b/.test(text),
};

/** Drops the sentences of `text` that state law. Pure. */
export function withoutLaw(text: string): string {
  return sharedSentences(text)
    .filter((sentence) => sentence.trim() && !statesLaw(sentence))
    .join(" ")
    .trim();
}

export type ParsedUnderstanding = {
  understanding: CaseUnderstanding;
  points: { text: string; cites: string[] }[];
  /** The model's acknowledgement phrase, not yet checked against the story (understandCase does that: acknowledgement.ts). */
  acknowledgementPhraseDraft?: string;
  /**
   * The summary's sentences, each with the story's words the model gave for it, not yet checked against the story
   * (understandCase does that: groundedSummary). Absent when the reply's summary was one string, with no quotes.
   */
  summaryLines?: SummaryLine[];
};

export type SummaryLine = { sentence: string; quote: string };

/** The reply's summary sentences with their quotes, each through the law screen; null when it is not a list. */
function summaryLinesOf(value: unknown): SummaryLine[] | null {
  if (!Array.isArray(value)) return null;
  return value.flatMap((entry) => {
    const { sentence, quote } = (entry ?? {}) as Record<string, unknown>;
    const said = withoutLaw(str(sentence, 400));
    return said ? [{ sentence: said, quote: str(quote, 600) }] : [];
  }).slice(0, 6);
}

/**
 * "Here is what we understood", held to the story (site owner, round of 18 Dec 2026, A6: "every sentence must be backed
 * by the story's own words ... Same grounding check as the facts; a sentence that fails is dropped"; T1's reading said the
 * texts called the transmission fine). A sentence is kept when its quote is the story's own words and it shares a word or
 * a figure with that quote (readingStated.ts quoteInStory and sharesWordWith, the facts' and the events' check). A reply
 * whose summary has no quotes keeps no sentence.
 */
export function groundedSummary(lines: readonly SummaryLine[] | undefined, story: string): string {
  return (lines ?? []).filter((line) => quoteInStory(line.quote, story) && sharesWordWith(line.sentence, line.quote)).map((line) => line.sentence).join(" ");
}

/** The model's questions, dropped: none reaches a screen (site owner, 19 Nov 2026). Kept as a call so the reason is in one place. */
function modelQuestionsNeverShown(_questions: UnderstoodQuestion[]): UnderstoodQuestion[] {
  return [];
}

export function parseUnderstanding(raw: string): ParsedUnderstanding | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const record = parsed as Record<string, unknown>;

  // The sentences with their quotes (A6), shown only once grounded in understandCase; the whole for now, so a reading is
  // still a reading here. An older reply's one string is read as before (the parser's own callers and suites).
  const summaryLines = summaryLinesOf(record.summary);
  const summary = summaryLines ? summaryLines.map((line) => line.sentence).join(" ") : withoutLaw(str(record.summary, 1200));
  const facts = (Array.isArray(record.facts) ? record.facts : [])
    .map((item) => {
      const value = (item ?? {}) as Record<string, unknown>;
      return { label: str(value.label, 60), value: withoutLaw(str(value.value, 240)) };
    })
    // The person's side is never a row of the reading's own words (row 115, side finish 2): `side` and `suggestedSide` carry it, in the
    // owner's words, and a page shows it through sideLabelOf. A row labelled for the side is dropped here, once.
    .filter((fact) => fact.label && fact.value && !SIDE_LABEL.test(fact.label))
    .slice(0, MAX_FACTS);
  const matters = (Array.isArray(record.matters) ? record.matters : [])
    .map((item) => {
      const value = (item ?? {}) as Record<string, unknown>;
      const court = COURTS.includes(value.court as UnderstoodCourt) ? (value.court as UnderstoodCourt) : "unclear";
      const forum = str(value.forum, 120);
      return { title: withoutLaw(str(value.title, 160)) || "Your matter", court, ...(forum && court === "tribunal" ? { forum } : {}) };
    })
    .slice(0, 4);
  const questions = (Array.isArray(record.questions) ? record.questions : [])
    .map((item) => {
      const value = (item ?? {}) as Record<string, unknown>;
      const question = str(value.question, 300);
      const why = withoutLaw(str(value.why, 300));
      // A question asks; its "why" is screened like the facts. The question
      // itself is shown without the official-text check, so it may not cite a
      // provision or a form: a model-written citation in a question reached
      // people once (Toronto notice, walkthrough C3, 2026-10-13).
      return { question, ...(why ? { why } : {}) };
    })
    .filter((item): item is UnderstoodQuestion => Boolean(item && item.question.length >= 8))
    .filter((item) => !CITES_LAW.test(item.question))
    .slice(0, MAX_QUESTIONS);
  const points = (Array.isArray(record.points) ? record.points : [])
    .map((item) => {
      const value = (item ?? {}) as Record<string, unknown>;
      return {
        text: str(value.text, 600),
        cites: (Array.isArray(value.cites) ? value.cites : []).map((cite) => str(cite, 200)).filter(Boolean).slice(0, 3),
      };
    })
    .filter((point) => point.text.length >= 10)
    .slice(0, MAX_POINTS);

  // A reading with no summary left (withoutLaw drops a sentence with "due" or "must": "The remaining $4,000 is due and she
  // refuses to pay.") is still a reading when it states facts: its `stated` facts are kept (audit of 9 Dec 2026).
  if (!summary && points.length === 0 && !(Array.isArray(record.stated) && record.stated.length)) return null;
  const suggestedSide = aiSideOf(record.side);
  const allMatters = matters.length ? matters : [{ title: "Your matter", court: "unclear" as const }];
  const step = validStep(str(record.step, 160), allMatters[0].court);
  const kinds = validKinds(record.kinds, allMatters[0].court);
  const stated = statedEntries(record.stated);
  const events = eventEntries(record.events);
  const people = peopleEntries(record.people);
  const missing = Array.isArray(record.missing) ? [...new Set(record.missing.filter((id): id is string => typeof id === "string"))].slice(0, 30) : [];
  const advice = validAdvice(record.advice, allMatters[0].court);
  const gaps = Array.isArray(record.gaps) ? record.gaps.filter((gap): gap is string => typeof gap === "string" && gap.trim().length > 0).map((gap) => gap.trim().slice(0, 200)).slice(0, 8) : [];
  const acknowledgementPhraseDraft = str(record.acknowledgementPhrase, 120);
  return {
    ...(acknowledgementPhraseDraft ? { acknowledgementPhraseDraft } : {}),
    ...(summaryLines ? { summaryLines } : {}),
    understanding: {
      summary,
      facts,
      matters: allMatters,
      mainCourt: allMatters[0].court,
      side: null,
      suggestedSide,
      stage: withoutLaw(str(record.stage, 400)),
      // The model's own questions are read (to screen them) but never kept: the site asks its fixed ones (factQuestions.ts).
      questions: modelQuestionsNeverShown(questions),
      asksForPrediction: record.asksForPrediction === true,
      step,
      kinds,
      stated,
      missing,
      ...(events.length ? { events } : {}),
      ...(people.length ? { people } : {}),
      advice,
      gaps,
      regime: null,
    },
    // A point stating a step, form or deadline is the map's (s. 2a); the
    // reasoning was told not to write one, and code holds it to that.
    points: points.filter((point) => !isMapOwnedProcedure(point.text)),
  };
}

const MAP_COURTS: readonly string[] = ["small-claims", "civil", "family"];

/** A real, non-special step of `court`'s map, or null. Pure. */
export function validStep(id: string, court: UnderstoodCourt): string | null {
  if (!id || !MAP_COURTS.includes(court)) return null;
  const stage = findStage(id);
  if (!stage || isSpecialStage(id) || pathwayOf(stage) !== (court as StagePathway)) return null;
  return id;
}

// Lives in its own runtime-import-free file so the client card can import it
// without pulling this module's node:fs graph into the browser bundle.
export { betterDestinationKnown } from "./betterDestination";

/**
 * A court fixed by law wins over the reading (CLAUDE.md s. 2a). A construction
 * lien is a Superior Court action with its own procedure: the court becomes
 * civil and only the map's lien steps are suggested, never the ordinary ones. A
 * claimed amount over $50,000 moves a Small Claims reading to civil, and the
 * step is dropped because it was chosen from the wrong court's map. Pure.
 */
export function withFixedRegime(understanding: CaseUnderstanding, story: string): CaseUnderstanding {
  const regime = fixedRegimeFor(story);
  if (!regime) return understanding;
  const applies =
    regime.id === "construction-lien" || understanding.mainCourt === "small-claims" || understanding.mainCourt === "unclear";
  if (!applies) return understanding;
  const matters = understanding.matters.map((matter, index) => (index === 0 ? { ...matter, court: regime.court } : matter));
  return {
    ...understanding,
    matters,
    mainCourt: regime.court,
    step: regime.stages
      ? // The regime's own steps only: the reading's step if it chose one of
        // them, otherwise the likeliest one, for the person to confirm.
        understanding.step && regime.stages.includes(understanding.step)
        ? understanding.step
        : lienStepFor(story, understanding.side)
      : regime.ownProcedure || understanding.mainCourt !== regime.court
        ? null
        : understanding.step,
    // Kinds are Small Claims kinds: a court fixed by law here is the Superior Court, so none are kept.
    kinds: [],
    advice: [],
    regime: { id: regime.id, reasoning: regime.reasoning, ownProcedure: regime.ownProcedure },
  };
}

/**
 * The reading's stated facts as it wrote them: strings only, at most 80 (60 until the fix list of 22 Dec 2026, item 6c: each
 * piece of evidence is now its own entry, up to 12) (T4 round of 20 Dec 2026: T4's story gives about
 * 40 facts once every party detail is read), each checked on page 1 (caseFile/readingStated.ts).
 * (The part of a combined kind is no longer one of them: the story fit reads it, results/storyFit.ts, 14 Dec 2026.) Pure.
 */
export function statedEntries(stated: unknown): { fact: string; value: string; quote: string }[] {
  if (!Array.isArray(stated)) return [];
  const all = stated.flatMap((entry) => {
    const { fact, value, quote } = (entry ?? {}) as Record<string, unknown>;
    return typeof fact === "string" && typeof value === "string" && typeof quote === "string" ? [{ fact: fact.slice(0, 60), value: value.slice(0, 400), quote: quote.slice(0, 600) }] : [];
  });
  return all.slice(0, 80);
}

/** One person the story names who is not a party, as the model wrote them (strings only). */
export type PersonEntry = { role: string; name: string; organisation?: string; title?: string; street?: string; city?: string; province?: string; postalCode?: string; phone?: string; email?: string; did?: string; quote: string };
const PERSON_ENTRY_FIELDS = ["organisation", "title", "street", "city", "province", "postalCode", "phone", "email", "did"] as const;

/** The reading's people as it wrote them: strings only, at most 12, each checked on page 1 (readingStated.ts checkedPeople). Pure. */
export function peopleEntries(people: unknown): PersonEntry[] {
  if (!Array.isArray(people)) return [];
  return people.flatMap((entry) => {
    const item = (entry ?? {}) as Record<string, unknown>;
    if (typeof item.role !== "string" || typeof item.name !== "string" || typeof item.quote !== "string") return [];
    const extra = Object.fromEntries(PERSON_ENTRY_FIELDS.flatMap((field) => (typeof item[field] === "string" && (item[field] as string).trim() ? [[field, (item[field] as string).trim().slice(0, 200)]] : [])));
    return [{ role: item.role.trim().slice(0, 20), name: item.name.trim().slice(0, 120), quote: item.quote.trim().slice(0, 600), ...extra }];
  }).slice(0, 12);
}

/** The reading's events as it wrote them: strings only, at most MAX_EVENTS, each checked on page 2 (caseFile/storyEvents.ts). Pure. */
export function eventEntries(events: unknown): ({ date: string; label: string; quote: string } & ReturnType<typeof eventMarks>)[] {
  if (!Array.isArray(events)) return [];
  return events.flatMap((entry) => {
    const { date, label, quote } = (entry ?? {}) as Record<string, unknown>;
    return typeof date === "string" && typeof label === "string" && typeof quote === "string" ? [{ date: date.trim().slice(0, 20), label: label.trim().slice(0, 120), quote: quote.trim().slice(0, 600), ...eventMarks((entry ?? {}) as Record<string, unknown>) }] : [];
  }).slice(0, MAX_EVENTS);
}

/** The reading's law-list ids kept: ids the Small Claims law map holds, once each, at most MAX_ADVICE; none for another
 * court. Each is checked again on page 2 (results/lawAdvice.ts checkedAdvice) before anything is shown. Pure. */
export function validAdvice(advice: unknown, court: UnderstoodCourt): string[] {
  if (court !== "small-claims" || !Array.isArray(advice)) return [];
  return [...new Set(advice.filter(isAdviceId))].slice(0, MAX_ADVICE);
}

/** The Small Claims kinds of claim a reading may name: the kinds a person may hold (claimKind.ts kindsOfClaim). Pure. */
export function kindCatalogueIds(): string[] {
  return kindsOfClaim(CLAIM_TYPES.filter((type) => type.courtArea === "small-claims")).map((type) => type.id);
}
/** The list the reasoning chooses "kinds" from, one kind a line, by id and name. Pure. */
export function kindCatalogue(): string {
  const ids = new Set(kindCatalogueIds());
  return CLAIM_TYPES.filter((type) => ids.has(type.id)).map((type) => "- " + type.id + ": " + type.name).join(String.fromCharCode(10));
}
/** The reading's kinds kept: real Small Claims kinds of claim, once each, at most MAX_KINDS; none for another court. Pure. */
export function validKinds(kinds: unknown, court: UnderstoodCourt): string[] {
  if (court !== "small-claims" || !Array.isArray(kinds)) return [];
  const allowed = new Set(kindCatalogueIds());
  return [...new Set(kinds.filter((id): id is string => typeof id === "string" && allowed.has(id)))].slice(0, MAX_KINDS);
}

/** The step lists the reasoning chooses from, one per court. Pure. */
export function stepCatalogue(): string {
  const lines: Record<StagePathway, string[]> = { "small-claims": [], civil: [], family: [] };
  for (const stage of ALL_STAGES) {
    if (isSpecialStage(stage.id)) continue;
    const side = stage.side === "both" ? "either side" : stage.side;
    lines[pathwayOf(stage)].push(`- ${stage.id} (${side}): ${stage.userQuestion}`);
  }
  return (["small-claims", "civil", "family"] as const)
    .map((court) => `${court.toUpperCase()} STEPS:\n${lines[court].join("\n")}`)
    .join("\n\n");
}

/** Which court's procedure the checker reads: the main matter's, or the person's own choice. Pure. */
export function retrievalCourtFor(understanding: CaseUnderstanding, chosen?: RetrievalCourt | null): RetrievalCourt {
  const court = understanding.mainCourt;
  if (court === "small-claims" || court === "civil" || court === "family") return court;
  return chosen ?? "civil";
}

/** The person's story with the answers they gave since, as one text. Pure. */
export function storyWithAnswers(input: UnderstandInput): string {
  const answered = (input.answers ?? []).filter((item) => item.answer.trim());
  return [
    input.story.trim(),
    input.city?.trim() ? `I live in ${input.city.trim()}, Ontario.` : "",
    // Built from the saved case (understandInputOfSavedCase): the nine facts from the one builder, each "not known yet" until its
    // module carries it, in place of the situation lines below.
    ...(input.caseFacts ? [`WHAT THE SITE'S RECORD OF THEIR CASE HOLDS (their own answers; "not known yet" means the record does not hold it yet, so take it from their words only if they give it):\n${input.caseFacts.join("\n")}`] : [
      input.situation?.side ? (input.situation.side === "responding" ? "I am responding to this case: the other side started it." : "I am the one bringing this case.") : "",
      input.situation?.servedOn ? `I was served on ${input.situation.servedOn}.` : "",
      // Their own answer at the start, so the reading does not guess it from the story (26 Oct re-test,
      // cases 19 and 20: "Existing court case: You say you sued him" after "No, nothing yet").
      input.situation?.filed === false ? "Nothing has been filed with a court yet." : input.situation?.filed === true ? "A court case has already been started." : "",
    ]),
    ...answered.map((item) => `Q: ${item.question.trim()}\nA: ${item.answer.trim()}`),
  ]
    .filter(Boolean)
    .join("\n\n");
}

/**
 * The reading's input from the SAVED CASE ONLY (rule R5, 7 Dec 2026): the story, the person's city and home answers, the court and the
 * nine facts, all read on the server from the row through the one builder (aiContext/savedCase.ts), never from the browser. The side
 * the builder carries is the person's own and wins over the reading (withSituation); a fact its module does not carry yet is told as
 * "not known yet". Null when the saved case holds no story to read.
 */
export function understandInputOfSavedCase(master: unknown, courtPath?: string | null): UnderstandInput | null {
  const saved = savedCaseContextForAi(master, courtPath);
  if (!saved.context.story.trim()) return null;
  // The builder's side word back to the owner's two values, through the owner (side.ts sideWordOf), never a map of its own.
  const side = sideWordOf(saved.context.side);
  return {
    story: saved.context.story,
    caseFacts: factLinesForAi(saved.context),
    ...(saved.city ? { city: saved.city } : {}),
    ...(saved.homeAnswers.length ? { answers: saved.homeAnswers } : {}),
    ...(saved.area ? { chosenCourt: saved.area } : {}),
    ...(side ? { situation: { side } } : {}),
  };
}

// ------------------------------------------------------------------ the pipeline

export type UnderstandDeps = {
  /** Initial intake reads facts and categories only; legal research follows confirmation. */
  intakeOnly?: boolean;
  signal?: AbortSignal;
  /** The reasoning call; returns the model's JSON text. */
  reason?: (story: string, chosenCourt?: RetrievalCourt | null) => Promise<string>;
  /** Passed through to the checked-answer engine (tests inject fakes). */
  check?: CheckedAnswerDeps;
  understandMs?: number;
  checkMs?: number;
};

/** Resolves to `fallback` when `promise` has not settled within `ms`. */
function within<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([promise.catch(() => fallback), new Promise<T>((resolve) => { timer = setTimeout(() => resolve(fallback), ms); })])
    .finally(() => clearTimeout(timer));
}

/** "Have you already started a court claim about this repair?", "Has anything been filed yet?" */
export const askedWhetherFiled = (question: string) =>
  /\b(?:already|yet)\b[^?]*\b(?:start(?:ed)?|file[ds]?|issued?|begun|brought|commenced)\b|\b(?:start(?:ed)?|file[ds]?|issued?|begun|brought|commenced)\b[^?]*\b(?:already|yet)\b|\b(?:have|has) (?:you|anyone|anything|either of you)\b[^?]*\b(?:started|filed|issued|commenced)\b[^?]*\b(?:claim|case|lawsuit|action|application|court)\b/i.test(question);
/**
 * Whether a court case exists, asked or stated another way: "Which court, if any, has issued your
 * claim?", a row "Existing court case: You say you sued him" or "Repair claim already started: Not
 * given" (26 Oct re-test, cases 19 and 20). The situation answers own this once given.
 */
export const aboutWhetherFiled = (text: string) =>
  !aboutOneDocument(text) &&
  (askedWhetherFiled(text) ||
  // Reviewer, 26 Oct: "Has your ex filed an application with the court?", "Did the landlord file
  // anything with the court?", "Has the other side started a court case?", "Is there a court case open
  // about this?", "Have you been served with any court papers?", a row "Lawsuit status: Not given".
  /\b(?:filed?|started|start|issued|brought|opened)\b[^?]{0,60}\b(?:with|in|at) (?:the )?court\b|\b(?:started|opened|brought|filed)\b[^?]{0,20}\b(?:a |an |any )?(?:court )?(?:case|claim|lawsuit|action|application|proceeding)\b|\bis there (?:a|an|any) (?:open |current |existing )?(?:court )?(?:case|claim|lawsuit|action|proceeding)\b|\b(?:been|were|was) served\b[^?]{0,30}\b(?:papers|claim|application|documents)\b|\b(?:lawsuit|case|claim|court|filing|action)\s+status\b/i.test(text) ||
  /\bwhich court\b[^?]*\b(?:issued|filed|started|has|have)\b|\bcourt file (?:number|no\.?)|\b(?:existing|current|ongoing|pending) (?:court )?(?:case|claim|lawsuit|action|proceeding)\b|\b(?:claim|case|lawsuit|action|application)\b[^:?]{0,30}\b(?:already )?(?:started|filed|issued|commenced)\b|\balready (?:started|filed|issued|commenced)\b/i.test(text) ||
  // (a2), the recorded S1 readings: a row "Court filing: Nothing filed" (r1, r3) was kept and shown beside the answer.
  /\bcourt filings?\b|\bnothing (?:has been |was |is )?(?:yet )?filed\b|\bnot (?:yet )?(?:been )?filed\b/i.test(text));

/**
 * A row or question about one named court document ("Defence: not yet filed", "Answer: not filed yet", "Financial
 * statement (Form 13.1): not filed", "Has your Reply been filed yet?") is about that document, not about whether a case
 * exists: the situation answers do not settle it, so it is never dropped for them ((a2) review, 22 Nov 2026; on main
 * "already/yet ... filed" alone dropped such rows once "filed" was answered, in all three courts). For a row, only its
 * label is read, so "Lawsuit status: defence filed" is still a status row.
 */
const ONE_DOCUMENT = /\b(?:statement of defen[cs]e|defen[cs]e|reply|financial statement|affidavit|notice of motion|motion|factum|offer to settle|form \d+[a-z]?(?:\.\d+)?)\b|^\s*(?:your |the |an? )?answer\b|\b(?:your|the|an?) answer\b/i;
const aboutOneDocument = (text: string) => ONE_DOCUMENT.test(text.includes(":") ? text.slice(0, text.indexOf(":")) : text);

/** A part of a row that says anything about a court, a filing or service: never kept from a row about whether a case is filed. */
const FILING_WORDS = /\b(?:filed?|filing|court|started|issued|commenced|served|lawsuit|proceeding|nothing yet)\b/i;
const HOLDS_AMOUNT = /\$\s?\d/;
/** "Total claim and court status" -> "Total claim"; "Filing status and amount" -> "amount". */
/** A status label's own words ("Court status", "Lawsuit status"): read from the model's text, never shown. */
const STATUS_LABEL = /\b(?:court|filing|case|claim|lawsuit)\s+status\b/.source;
const withoutStatusWords = (label: string) =>
  label
    .replace(new RegExp(String.raw`\s*(?:,|and|&|\/|\+)\s*(?:the\s+)?${STATUS_LABEL}`, "gi"), "")
    .replace(new RegExp(String.raw`^\s*${STATUS_LABEL}\s*(?:,|and|&|\/|\+)\s*`, "i"), "")
    .trim();

/**
 * A reading row about whether a case is filed, once the person has answered that (withSituation): the row goes, but an
 * amount it also states stays, under its label without the status words ((a2), 22 Nov 2026: the recorded S1 readings r1
 * and r2 wrote "Total claim and court status: $5,468.45; nothing filed", and dropping the whole row dropped the total, so
 * the home page asked the amount cold). Only parts holding a dollar amount and no court or filing words are kept, so the
 * filing-status words are never shown (the rule this row was dropped for); a row with no such part goes whole, as before.
 */
export function withoutFilingStatus(fact: { label: string; value: string }): { label: string; value: string } | null {
  if (!aboutWhetherFiled(`${fact.label}: ${fact.value}`)) return fact;
  const label = withoutStatusWords(fact.label);
  const kept = fact.value.split(/\s*(?:;|,\s|\s[-–—]\s)\s*/).map((part) => part.trim()).filter((part) => HOLDS_AMOUNT.test(part) && !FILING_WORDS.test(part));
  if (!label || FILING_WORDS.test(label) || /\bstatus\b/i.test(label) || kept.length === 0) return null;
  const value = kept.join("; ");
  return aboutWhetherFiled(`${label}: ${value}`) ? null : { label, value };
}

/** "Has anything (else) happened in the case since you were served?", "Where is the case now?" */
export const askedWhatHappenedSoFar = (question: string) =>
  /\b(?:has|have) anything(?: else)? (?:happened|been done)\b[^?]*\b(?:case|court|claim|since)\b|\bsince you (?:were served|received|got)\b[^?]*\b(?:anything|happened)\b|\bwhat (?:has happened|stage)\b[^?]*\b(?:case|claim)\b|\bwhere (?:is|does) (?:the|your) (?:court )?case\b/i.test(question);

/** "Are you suing, or is someone suing you?" */
export const askedSide = (question: string) => /\b(?:are you|is (?:someone|anyone|the other)[^?]*)\b[^?]*\b(?:suing|being sued|sued|the (?:plaintiff|defendant|applicant|respondent))\b/i.test(question);

/**
 * The person's situation answers over the reading: their side, never the model's, and
 * no question asking when they were served once they have said (step 2).
 */
function withSituation(understanding: CaseUnderstanding, situation: UnderstandInput["situation"]): CaseUnderstanding {
  if (!situation) return understanding;
  const askedWhenServed = (question: string) => /\b(?:when|what (?:day|date))\b[^?]*\bserved\b|\bserved\b[^?]*\bwhen\b/i.test(question);
  return {
    ...understanding,
    ...(situation.side ? { side: situation.side } : {}),
    questions: understanding.questions.filter((item) =>
      !(situation.servedOn && askedWhenServed(item.question)) &&
      // Whether a case is started, and their side, are the situation answers' own (#477 re-test,
      // case 19: "Have you already started a court claim?" after "No, nothing yet"; 26 Oct: "Which
      // court, if any, has issued your claim?").
      !(situation.filed !== undefined && aboutWhetherFiled(item.question)) &&
      // What has happened in the case so far is the start screen's own answer (Chrome check of #550, 5b: "Has anything
      // happened in the court case since you received the claim?" after it was answered).
      !(situation.stageGiven && askedWhatHappenedSoFar(item.question)) &&
      !(situation.side && askedSide(item.question))),
    // And the reading's own rows about it go too: the person's answer stands, shown at the top. An amount on the same
    // row stays ((a2): "Total claim and court status: $5,468.45; nothing filed" keeps "Total claim: $5,468.45").
    facts: situation.filed !== undefined ? understanding.facts.flatMap((fact) => withoutFilingStatus(fact) ?? []) : understanding.facts,
  };
}

/** The reading for a story the code rule gives to a tribunal: the notice and nothing to answer first (no model call). */
function tribunalFirstUnderstanding(found: ExclusiveTribunal, situation: UnderstandInput["situation"]): CaseUnderstanding {
  return {
    summary: "",
    facts: [],
    matters: [{ title: "Your matter", court: "tribunal", forum: found.forum.name }],
    mainCourt: "tribunal",
    side: situation?.side ?? null,
    suggestedSide: null,
    stage: "",
    questions: [],
    asksForPrediction: false,
    step: null,
    regime: null,
    tribunal: tribunalNoticeView(found),
  };
}

const NO_CHECKED_ANSWER: CheckedAnswer = { status: "unavailable", statements: [], notConfirmed: [], declinedToJudge: false, missingLaw: [] };

export async function understandCase(input: UnderstandInput, deps: UnderstandDeps = {}): Promise<UnderstandResult> {
  try {
    const story = storyWithAnswers(input);
    if (!input.story.trim()) return { status: "unavailable" };
    deps.signal?.throwIfAborted();
    // Rules fixed by law run before the model (CLAUDE.md s. 2a): a matter the code gives to a tribunal is said first,
    // from the person's own first message, with no follow-up question before it (C1, 9 Nov 2026).
    const tribunalFound = exclusiveTribunalFor(input.story);
    if (tribunalFound && !tribunalFound.ended) return { status: "understood", understanding: tribunalFirstUnderstanding(tribunalFound, input.situation), answer: NO_CHECKED_ANSWER, drafted: [] };
    const tribunal = tribunalFound ? tribunalNoticeView(tribunalFound) : null;

    // Why a call gave no text, kept so page 1 can say the service is unavailable (site owner, 21 Dec 2026).
    let callFailure: unknown = null;
    const call = deps.reason ? deps.reason(story, input.chosenCourt) : reasonWithModel(story, input.chosenCourt, deps.signal, deps.understandMs, deps.intakeOnly);
    const raw = await within(call.catch((error: unknown) => { callFailure = error; return ""; }), deps.understandMs ?? UNDERSTAND_TIME_MS, "");
    deps.signal?.throwIfAborted();
    const parsed = raw ? parseUnderstanding(raw) : null;
    if (!parsed) {
      const { isServiceUnavailableError } = await import("../openaiClient");
      return isServiceUnavailableError(callFailure) ? { status: "unavailable", cause: "service" } : { status: "unavailable" };
    }
    const { points } = parsed;
    // The person's side first, so the lien step is chosen from it and never from the model's reading (a suggestion).
    const situated = withFixedRegime(withSituation(parsed.understanding, input.situation), story);
    // The questions are the site's own, by court and side, in fixed words (factQuestions.ts): the model's are never shown
    // (site owner, 19 Nov 2026). Not under a tribunal notice (a former tenancy keeps them: a boundary, not a redirect), nor
    // for a court outside the three.
    // The acknowledgement: the site's own sentence, with the model's phrase only when it passes against the story
    // (acknowledgement.ts; site owner, 9 and 10 Dec 2026). The story only, never the answers: page 1 checks it again
    // against the story, and the two checks must agree (review of #722, finding 3).
    const acknowledgement = acknowledgementOf(parsed.acknowledgementPhraseDraft, input.story);
    // Each sentence held to what the model read (the story and the person's answers), as its facts are (A6).
    const summary = groundedSummary(parsed.summaryLines, story);
    const understanding = { ...situated, summary, acknowledgement, questions: tribunal && !tribunal.ended ? [] : homeQuestionsFor(input.chosenCourt ?? situated.mainCourt, situated.side), tribunal };
    if (deps.intakeOnly) return { status: "understood", understanding: { ...understanding, stage: "", step: null }, answer: NO_CHECKED_ANSWER, drafted: [] };

    // The reasoning step's points become the draft the checker works on. The
    // checker never sees the reasoning, only each point and the official text.
    const draft = JSON.stringify({
      scope: understanding.mainCourt === "outside-ontario" ? "outside" : "ontario",
      asksForPrediction: understanding.asksForPrediction,
      statements: points,
    });
    const answer = await checkedAnswer(
      {
        question:
          "Which court does this belong in and why, what must be shown, which limitation or notice periods apply, and what law applies to my situation?",
        story,
        facts: [
          understanding.stage ? `Where it stands: ${understanding.stage}` : "",
          ...understanding.facts.map((fact) => `${fact.label}: ${fact.value}`),
        ]
          .filter(Boolean)
          .join("\n"),
        courtPath: retrievalCourtFor(understanding, input.chosenCourt),
        // The person's side only, from the owner; a side not given is not told (never the model's reading, never "plaintiff").
        side: retrievalSideOf(understanding.side) ?? undefined,
      },
      {
        ...deps.check,
        // Thorough: the second look adds what a complete answer still needs.
        thorough: deps.check?.thorough ?? true,
        timeoutMs: deps.checkMs ?? deps.check?.timeoutMs ?? CHECK_TIME_MS,
        draft: async () => draft,
      },
    );
    // The checker's second look can add points of its own; the map's ground is
    // held here too (s. 2a).
    deps.signal?.throwIfAborted();
    const kept = answer.statements.filter((statement) => !isMapOwnedProcedure(statement.text));
    return { status: "understood", understanding, answer: { ...answer, statements: kept }, drafted: points };
  } catch {
    return { status: "unavailable" };
  }
}

// ------------------------------------------------------------------ the model call

function reasonUserPrompt(story: string, chosenCourt?: RetrievalCourt | null): string {
  return [
    chosenCourt
      ? `Before writing, the person clicked "${chosenCourt === "small-claims" ? "Small Claims" : chosenCourt === "family" ? "Family" : "Civil"}" on the site's menu. That was a guess before they described anything; decide the court from their facts.`
      : "",
    `TODAY: ${todayInOntario()}`,
    `THE SITE'S STEP MAP (choose "step" from the list for your main court):\n${stepCatalogue()}`,
    `THE SITE'S SMALL CLAIMS KINDS OF CLAIM (choose "kinds" from this list):\n${kindCatalogue()}`,
    `THE SITE'S FACT LIST ("stated" facts, by id):\n${readFactsCatalogue()}`,
    `THE SITE'S CHECKED LAW LIST FOR SMALL CLAIMS (choose "advice" from this list):\n${adviceCatalogue()}`,
    `THEIR WORDS:\n${story}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

/**
 * The home page's intake reading's message (the route's intakeOnly): the story, the provisional court, and the Small
 * Claims kinds of claim to choose "kinds" from (site owner, 30 Nov 2026, H). No step map: the intake returns no step.
 */
function intakeUserPrompt(story: string, chosenCourt?: RetrievalCourt | null): string {
  // Today's date, so a date the story fixes from another ("the day before", "last Tuesday") can be worked out (owner's
  // note of 9 Dec 2026: the reading understands the story as a person does; the intake message had no date). The second
  // return that followed here could never run and is deleted.
  return `INITIAL INTAKE. TODAY: ${todayInOntario()}\nTHEIR WORDS, one numbered sentence a line:\n${numberedLines(wholeSentences(story))}\nTheir provisional court choice: ${chosenCourt ?? "unknown"}\n\nTHE SITE'S SMALL CLAIMS KINDS OF CLAIM (choose "kinds" from this list):\n${kindCatalogue()}\n\nTHE SITE'S FACT LIST ("stated" facts, by id):\n${readFactsCatalogue()}`;
}

/** Sentences as the intake reading sees them: one a line, numbered from 1 (from wholeSentences, the one splitter). Pure. */
export function numberedLines(lines: string[]): string {
  return lines.map((sentence, index) => `[${index + 1}] ${sentence}`).join("\n");
}

/** A fact of the site's fact list about a party's own details (their name, kind, address, phone, email, age, representative). */
export const isPartyFact = (fact: string): boolean => /^(?:your|otherParty)/.test(fact) || fact === "ownClaimParty" || fact === "partyIsMinor";

/**
 * STAGE 1, THE FAST READING (site owner, 21 Dec 2026): page 1's reading is five calls at once, each returning only its own
 * keys (and, for stated and missing, only its own facts), merged in code, so the slowest call writes about a fifth of the
 * reply: the time goes on writing it, about 60 tokens a second. Measured before, one call: T4 90 s and 101 s, 5,852 and 6,544
 * tokens out. Three calls: 19.5 s; four: T4 19.2 s, T5 17.3 s, the slowest writing stated, 1,106 tokens, so stated is split
 * by the fact list: the parties' details, and the rest.
 */
export const INTAKE_PARTS: readonly { keys: readonly string[]; facts?: (fact: string) => boolean }[] = [
  { keys: ["stated", "missing"], facts: isPartyFact },
  { keys: ["stated", "missing"], facts: (fact) => !isPartyFact(fact) },
  { keys: ["events"] },
  { keys: ["acknowledgementPhrase", "summary", "side", "stage", "matters", "kinds", "asksForPrediction", "step"] },
  { keys: ["facts", "people", "questions", "advice", "gaps", "points"] },
];

/** Each part's own keys from its reply, together (two parts' lists of one key joined): one reply as the single call gave it. Pure. */
export function mergedIntakeParts(replies: readonly string[]): string {
  const merged: Record<string, unknown> = {};
  replies.forEach((reply, index) => {
    const parsed = JSON.parse(reply) as Record<string, unknown>;
    for (const key of INTAKE_PARTS[index]?.keys ?? []) {
      if (!(key in parsed)) continue;
      const before = merged[key];
      merged[key] = Array.isArray(before) && Array.isArray(parsed[key]) ? [...before, ...(parsed[key] as unknown[])] : parsed[key];
    }
  });
  return JSON.stringify(merged);
}

/** The fields whose entries carry a quote of the story. */
const QUOTED_FIELDS = ["summary", "stated", "events", "people"] as const;

/**
 * NO QUOTES WRITTEN BY THE AI (site owner, 21 Dec 2026): the intake reading gives each entry the numbers of the story's
 * sentences that say it ("s"), and code puts back the story's own sentences as its quote: one sentence, or a run of at most
 * three in a row (a quote is one stretch of the story, readingStated.ts quoteInStory); otherwise the first. Before
 * parseUnderstanding, so every check after it reads quotes as before, now always whole sentences. Pure.
 */
export function withSentenceQuotes(reply: string, sentences: readonly string[]): string {
  const parsed = JSON.parse(reply) as Record<string, unknown>;
  for (const field of QUOTED_FIELDS) {
    const entries = parsed[field];
    if (!Array.isArray(entries)) continue;
    parsed[field] = entries.map((entry) => {
      if (!entry || typeof entry !== "object") return entry;
      const { s, ...rest } = entry as Record<string, unknown>;
      const numbers = (Array.isArray(s) ? s : [s]).filter((n): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= sentences.length);
      if (!numbers.length) return rest;
      const sorted = [...new Set(numbers)].sort((a, b) => a - b);
      const run = sorted[sorted.length - 1] - sorted[0] < 3 ? sorted : [sorted[0]];
      const from = run[0], to = run[run.length - 1];
      return { ...rest, quote: sentences.slice(from - 1, to).join(" ") };
    });
  }
  return JSON.stringify(parsed);
}

/**
 * The user message the reading sends: the intake's (intakeOnly) or the full reasoning's. It builds a prompt and reads no
 * fact from the story (test:one-decider counts an exported function taking the story first as a story reader).
 */
export function userMessage({ story, chosenCourt, intakeOnly = false }: { story: string; chosenCourt?: RetrievalCourt | null; intakeOnly?: boolean }): string {
  return intakeOnly ? intakeUserPrompt(story, chosenCourt) : reasonUserPrompt(story, chosenCourt);
}

/** Page 1's reading only: facts, kinds and initial questions; no procedure and no law. */
const INTAKE_ONLY = "\nINITIAL INTAKE ONLY: restate factual circumstances, suggest court/case categories and ask only essential initial questions. Do not generate procedural steps, forms, deadlines, evidence guidance or legal points. Return step:null and points:[]; omit procedural recommendations from every field, including questions and why explanations.";

/** What one part of the intake reading returns: only its keys, and sentence numbers in place of quotes (Stage 1, 21 Dec 2026). */
function intakePartRule(part: (typeof INTAKE_PARTS)[number]): string {
  const facts = part.facts ? readFactsCatalogue().split("\n").map((line) => line.slice(0, line.indexOf(":"))).filter(part.facts) : [];
  return `\nSENTENCE NUMBERS, NOT QUOTES: their words come one numbered sentence a line. Wherever this asks for "quote", write "s": the numbers of the sentences that say it (for example "s": [4] or "s": [4, 5]), never the words themselves.\nTHIS REPLY: return a JSON object with ONLY these keys: ${part.keys.map((key) => `"${key}"`).join(", ")}. Leave out every other key.${facts.length ? `\nIn "stated" and "missing" use ONLY these fact ids (the other ids are read separately): ${facts.join(", ")}.` : ""}`;
}

export async function reasonWithModel(story: string, chosenCourt?: RetrievalCourt | null, signal?: AbortSignal, timeoutMs = UNDERSTAND_TIME_MS, intakeOnly = false): Promise<string> {
  const { withAiCallContext } = await import("../../audit/aiCallLog");
  const { createOpenAIClient, withAbortableTimeout } = await import("../openaiClient");
  const { modelParams } = await import("../aiModels");
  // Audited as the court-path check it replaces at the front door.
  return withAiCallContext({ callType: "court-path-classifier" }, async () => {
    const client = createOpenAIClient();
    if (intakeOnly) {
      // Stage 1 (site owner, 21 Dec 2026): three calls at once at the standard tier, the lowest effort the model accepts
      // (aiModels.ts turns "none" into "low" for a model that always reasons), each with only its keys; numbers, not quotes.
      const replies = await Promise.all(INTAKE_PARTS.map((part) => withAbortableTimeout((timeoutSignal) => client.chat.completions.create({
        ...modelParams("standard", { effort: process.env.AI_EFFORT_INTAKE || "none" }),
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: UNDERSTAND_SYSTEM_PROMPT + INTAKE_ONLY + intakePartRule(part) },
          { role: "user", content: userMessage({ story, chosenCourt, intakeOnly }) },
        ],
      }, { signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal }), timeoutMs).then((response) => response?.choices[0]?.message?.content ?? "")));
      if (replies.some((reply) => !reply)) return "";
      return withSentenceQuotes(mergedIntakeParts(replies), wholeSentences(story));
    }
    const response = await withAbortableTimeout((timeoutSignal) => client.chat.completions.create({
      ...modelParams("deep", { effort: process.env.AI_EFFORT_UNDERSTAND || "medium" }),
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: UNDERSTAND_SYSTEM_PROMPT },
        { role: "user", content: userMessage({ story, chosenCourt, intakeOnly }) },
      ],
    }, { signal: signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal }), timeoutMs);
    return response?.choices[0]?.message?.content ?? "";
  });
}
