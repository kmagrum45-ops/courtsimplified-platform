/**
 * THE NEW SMALL CLAIMS FLOW'S ONE REVIEW, AS LINES (site owner, 26-27 Nov 2026). Everything the case holds that the review
 * lists, in the Questions page's order, each once, in the words the person gave: page 2 (CaseTogether.tsx WhatWeHave) draws these, nothing else.
 *
 * - A slot fact the record holds (answered, or settled): its words through the one reader (caseFile.ts slotText), so a
 *   rough time confirmed on the Understood step ("March 2026": held unsure, because it is not a day; site owner, 31 Oct)
 *   shows as given, never "Not answered yet". Only a fact said "not sure" with no words held is `notAnswered`.
 *   (Acceptance run of #568 with the switch on, 27 Nov 2026: every story with a month and year showed "Not answered yet"
 *   for the date it had just confirmed; the amount showed as "12500".)
 * - What was agreed (a slot no question asks) and the story's facts with no slot (what was paid, what was tried to settle
 *   it), held in the record's answers under their own id: shown, never asked (acceptance rule (i), same run).
 * - The other side's name is the Parties step's, on the Questions page, so it is not listed again.
 * - A story fact not asked of this person (factRegistry.ts factApplies: the amount, for the person being sued): shown on the
 *   Understood step as read, with no Yes/No, so it is listed here as read, with Change to correct it (site owner,
 *   decision 2, confirmed 1 Dec 2026).
 */
import { sideLabelOf, sideWordOf } from "../caseFile/side";
import { slotText, SLOT_FACTS, type CaseFile, type SlotFact, type StoryPending } from "../caseFile/caseFile";
import { asLine } from "../caseFile/asLine";
import { slotStatus } from "../caseFile/factStatus";
import { FLOW_QUESTIONS } from "../caseFile/missingFacts";
import { kindShownName } from "../caseFile/kindShown";
import { formatForPerson } from "../dates";
import { extraAnswerId, STATED_EXTRAS } from "./storyStated";
import { extraHeld, extraLabelOf, extraSourceOf, flowAnswerLines } from "../caseFile/flowAnswers";
import { NOT_KNOWN_YET, type TogetherGroup } from "../copy/flowCopy";
import { REVIEW_GROUP_OF_FACT } from "../caseFile/reviewGroups";
import { amountBreakdownOf, amountWordsOf, type AmountPart } from "../caseFile/amounts";
import { askedBesidesMoneyOf, moneyFoldsOf, type AskedBesidesMoney } from "../caseFile/moneyOnce";
import { COURT_OFFICE_QUESTION } from "../caseFile/courtCity";
import { SHOWN_WITH_EVENTS, settlementToldByEvents } from "../caseFile/settlementOnce";

export { REVIEW_GROUP_OF_FACT };
import { contextOfFile, factApplies } from "../caseFile/factRegistry";
import { factLabel } from "../copy/factLabels";
import { CLAIM_NUMBER_QUESTIONS } from "../caseFile/claimNumber";

// The day the papers were served on the person (servedDate) is asked on the Questions page, after the story, only when the
// story did not give it (FLOW_QUESTIONS; site owner's live test, 29 Dec 2026, item 9, R56: it was a start answer asked
// before the story until then). Page 2 lists it when held, as the case page does (live run 48041306459: stories 5, 17 and
// 24's page 2 counted the step from that day and never showed it; places list fix-served-day-on-page-two.md), whether it
// came from page 1, the story or an older case's start answer. Listed once (a Set: FLOW_QUESTIONS holds it too now).
// The conference date likewise: page 1 asks it from the step, not the Questions list, so page 2 lists it when held (round of
// 10 Dec 2026, Part 2.1: T2's settlement conference, read from the story, was on no line of page 2).
export const REVIEWED_FACTS: readonly SlotFact[] = [...new Set([...FLOW_QUESTIONS.map((item) => item.fact), "agreementTerms", "servedDate", "conferenceDate"])].filter((fact): fact is SlotFact => (SLOT_FACTS as readonly string[]).includes(fact));

// `notAnswered` stays false for a fact the person settled: "I'm not sure", "I do not know yet" or removed is an answer,
// shown as NOT_KNOWN_YET with Change (site owner, 29 Nov 2026, finding B: it was shown as "Not answered yet: add it when
// you know"). An "answer" line is a Questions page answer with no slot of its own (caseFile/flowAnswers.ts, finding A).
/** `pending`: read from the story and not yet the person's (caseFile.ts storyPending; site owner, 9 Dec 2026), with its quote. */
export type ReviewLine = (
  | { kind: "slot"; fact: SlotFact; words: string; notAnswered: boolean; value: unknown; notKnown?: boolean }
  | { kind: "extra"; fact: (typeof STATED_EXTRAS)[number]; /** Its label on every screen (flowAnswers.ts extraLabelOf: who paid, from the quote). */ label: string; words: string; notKnown?: boolean; /** The story sentence beside it (extraSourceOf). */ source?: string }
  | { kind: "answer"; fact: string; label: string; words: string; notKnown: boolean }
) & {
  pending?: StoryPending;
  /** Every figure of this line is shown on another line (withMoneyOnce, item 4 of 24 Dec 2026): that line's fact; not drawn. */
  shownWith?: string;
  /** The amount's line: the claim's parts, each its own line under it (amounts.ts amountBreakdownOf). */
  parts?: AmountPart[];
  /** The amount's line: what "What you want" asks for besides the money, folded with it (moneyOnce.ts askedBesidesMoneyOf). */
  asked?: AskedBesidesMoney[];
};

/** A line's fact: its slot, its extra, or the fact of the question it answers (each side's own question too). */
export function reviewLineFact(line: ReviewLine): string {
  if (line.kind !== "answer") return line.fact;
  return FLOW_QUESTIONS.find((item) => item.question === line.fact || item.bringing === line.fact || item.responding === line.fact)?.fact ?? line.fact;
}
export const reviewGroupOf = (line: ReviewLine): Exclude<TogetherGroup, "you" | "other" | "people"> | undefined => REVIEW_GROUP_OF_FACT[reviewLineFact(line)];

/** The start answers that place the case: under "Court", as page 2 places the side. */
const COURT_START_FACTS = new Set(["side", "court", "stage", "papers", "filed", "step"]);

/**
 * THE OVERVIEW'S GROUP FOR EACH LINE IT DRAWS, AS PAGE 2 GROUPS THEM (the owner's round of 25 Dec 2026, item 11: "Overview:
 * the case details grouped like page 2 (You, The other side, Others, What happened, Money, Court), the person's name
 * first"). By the line's fact (CaseFilePanel.tsx): the person's own lines ("you:...") and a further party on their side are
 * "You"; the other side's lines ("otherParty...", a party on their side) are "The other side"; each witness, expert or
 * other person held ("person:...") is "Witnesses and others"; the court office, its address and whom an own claim is against
 * are "Court"; any other fact is in page 2's group for it (reviewGroupOf, REVIEW_GROUP_OF_FACT), a start answer under
 * "Court", and a fact page 2 does not list under "What happened". Pure.
 */
export function caseFileGroupOf(fact: string, file: Pick<CaseFile, "parties">): TogetherGroup {
  if (fact.startsWith("you:")) return "you";
  if (fact === "otherParty" || fact.startsWith("otherParty:")) return "other";
  if (fact.startsWith("person:")) return "people";
  const party = /^party:([^:]+):/.exec(fact);
  if (party) return file.parties.list.find((each) => each.id === party[1])?.side === "yours" ? "you" : "other";
  if (fact === COURT_OFFICE_QUESTION || fact.startsWith("court-office:") || fact.startsWith("ownClaimParty:") || COURT_START_FACTS.has(fact)) return "court";
  const asked = FLOW_QUESTIONS.find((item) => item.question === fact || item.bringing === fact || item.responding === fact)?.fact ?? fact;
  return REVIEW_GROUP_OF_FACT[asked] ?? REVIEW_GROUP_OF_FACT[fact] ?? "happened";
}

export function reviewLines(record: CaseFile | null | undefined): ReviewLine[] {
  if (!record) return [];
  const context = contextOfFile(record);
  const slots = REVIEWED_FACTS.flatMap((fact): ReviewLine[] => {
    const slot = record[fact];
    const status = slotStatus(slot);
    const shownAsRead = status === "offer" && !slot?.declined && slot?.source?.kind === "story" && !factApplies(fact, context);
    if (status !== "known" && status !== "settled" && !shownAsRead) return [];
    // A line of its own begins with a capital (asLine.ts, item 2 of 4 Dec 2026); the held value is never changed.
    // The side in the one function's words (sideWords.ts sideLabelOf), the same as the case page, never the held code ("Bringing").
    const sideWords = fact === "side" ? sideLabelOf(sideWordOf(slot.value), record.area) : "";
    const words = sideWords ? sideWords : fact === "claimKind" ? (typeof slot.value === "string" ? kindShownName(record, slot.value, false) : null) ?? String(slot.value ?? "") : asLine(slotText(slot, (iso) => formatForPerson(iso)));
    // "Settled" is also a partial answer ("March 2026 (day not given yet)"): only the "not sure" one reads as not known. A
    // kind of claim said not sure has no name to show: it reads as not known too, never blank (30 Nov 2026, rule (i)).
    if (status === "settled" && (words === "Not sure yet" || !words.trim())) return [{ kind: "slot", fact, words: NOT_KNOWN_YET, notAnswered: false, value: slot?.value, notKnown: true }];
    // The person being sued's amount: "$3,200 claimed against you" (amounts.ts amountWordsOf; item 5 (c) of 27 Dec 2026).
    const shown = fact === "amount" ? amountWordsOf(record, words) : words;
    return [{ kind: "slot", fact, words: shown, notAnswered: false, value: slot.value, ...(slot.storyPending ? { pending: slot.storyPending } : {}) }];
  });
  const extras = STATED_EXTRAS.flatMap((fact): ReviewLine[] => {
    const held = extraHeld(record, fact);
    const source = held && !held.notKnown ? extraSourceOf(record, fact) : null;
    const pending = record.storyPendingAnswers?.[extraAnswerId(fact)];
    return held ? [{ kind: "extra", fact, label: extraLabelOf(record, fact), words: held.words, notKnown: held.notKnown, ...(source ? { source } : {}), ...(pending ? { pending } : {}) }] : [];
  });
  const answers = flowAnswerLines(record).map((line): ReviewLine => ({ kind: "answer", ...line, ...(record.storyPendingAnswers?.[line.fact] ? { pending: record.storyPendingAnswers[line.fact] } : {}) }));
  // A figure's source sentence is never shown when another line already shows that sentence (everywhere review of #715,
  // 9 Dec 2026: "What was agreed: I paid my contractor ..." and "Amount paid: $3,000 (the story says: "I paid my contractor ...")").
  const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9$]+/g, " ").trim();
  const shown = new Set([...slots, ...extras, ...answers].map((line) => plain(line.words)));
  const once = extras.map((line) => (line.kind === "extra" && line.source && shown.has(plain(line.source)) ? { ...line, source: undefined } : line));
  // What the person tried to settle it, told by the events on this page, is not drawn again (settlementOnce.ts; item 9 of 25 Dec 2026).
  const settled = settlementToldByEvents(record);
  return withMoneyOnce(record, [...slots, ...once, ...answers]).map((line) => (settled && line.kind === "extra" && line.fact === "settlementEfforts" ? { ...line, shownWith: SHOWN_WITH_EVENTS } : line));
}

/**
 * Page 2's money, each value once (caseFile/moneyOnce.ts, the one rule the Overview uses too; the owner's live test of T5,
 * 24 Dec 2026, item 4). A folded line stays in the list with `shownWith` naming the line it folds into, and is not drawn on
 * its own (CaseTogether.tsx draws its label on that line). The amount's line carries the claim's parts, and what "What you
 * want" asks for besides the money (court costs, interest) when it is folded there (25 Dec 2026, fix 2).
 */
function withMoneyOnce(record: CaseFile, lines: ReviewLine[]): ReviewLine[] {
  const folds = moneyFoldsOf(record);
  const parts = amountBreakdownOf(record);
  const drawn = new Set(lines.map((line) => line.fact));
  const asked = drawn.has("wants") ? askedBesidesMoneyOf(record) : [];
  return lines.map((line) => {
    const into = folds.get(line.fact);
    const amount = line.kind === "slot" && line.fact === "amount";
    const withParts = amount && (parts.length || asked.length) ? { ...line, ...(parts.length ? { parts } : {}), ...(asked.length ? { asked } : {}) } : line;
    return into && drawn.has(into) ? { ...withParts, shownWith: into } : withParts;
  });
}

/** The served papers' own lines: their claim number and court office (by the questions that hold them), the day issued and the day served. */
const SERVED_PAPER_QUESTIONS = new Set<string>([...CLAIM_NUMBER_QUESTIONS, COURT_OFFICE_QUESTION]);
const SERVED_PAPER_FACTS = new Set(["claimIssuedDate", "servedDate", "claimAgainstYouServedDate"]);

/**
 * THE COURT PAPERS THE PERSON WAS SERVED, AS A COURT PAPER, NEVER AS EVIDENCE (site owner, decision 3 of 29 Dec 2026: "Keep them
 * in Documents as a court paper (claim number, dates), not under evidence"). For the person responding who holds the papers:
 * the papers' name as the case holds it ("Plaintiff's Claim") and that paper's own lines from page 2 (reviewLines: each in
 * the site's words, each label as page 2 gives it), confirmed and known ones only (a line still waiting for "Yes, this is
 * right", or not known yet, is not printed as the paper's). Null otherwise. Pure.
 */
export function servedPapersOf(record: CaseFile | null | undefined): { title: string; lines: { fact: string; label: string; words: string }[] } | null {
  if (!record || contextOfFile(record).side !== "responding") return null;
  const papers = record.papers;
  if (papers?.state !== "answered" || papers.removed || typeof papers.value !== "string" || !papers.value.trim()) return null;
  const lines = reviewLines(record).flatMap((line) => {
    const fact = SERVED_PAPER_QUESTIONS.has(line.fact) ? line.fact : reviewLineFact(line);
    if (!(SERVED_PAPER_QUESTIONS.has(fact) || SERVED_PAPER_FACTS.has(fact)) || line.pending || line.notKnown || (line.kind === "slot" && line.notAnswered)) return [];
    return [{ fact, label: line.kind === "slot" ? factLabel(fact as SlotFact, record) : line.label, words: line.words }];
  });
  return { title: papers.value.trim(), lines };
}
