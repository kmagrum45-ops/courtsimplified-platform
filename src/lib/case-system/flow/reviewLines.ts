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
import { contextOfFile, factApplies } from "../caseFile/factRegistry";

// The day the papers were served on the person (servedDate) is given in the start answers, not asked on the Questions page,
// so FLOW_QUESTIONS does not hold it; page 2 lists it when held, as the case page does (live run 48041306459: stories 5, 17
// and 24's page 2 counted the step from that day and never showed it; places list fix-served-day-on-page-two.md).
// The conference date likewise: page 1 asks it from the step, not the Questions list, so page 2 lists it when held (round of
// 10 Dec 2026, Part 2.1: T2's settlement conference, read from the story, was on no line of page 2).
export const REVIEWED_FACTS: readonly SlotFact[] = [...FLOW_QUESTIONS.map((item) => item.fact), "agreementTerms", "servedDate", "conferenceDate"].filter((fact): fact is SlotFact => (SLOT_FACTS as readonly string[]).includes(fact));

// `notAnswered` stays false for a fact the person settled: "I'm not sure", "I do not know yet" or removed is an answer,
// shown as NOT_KNOWN_YET with Change (site owner, 29 Nov 2026, finding B: it was shown as "Not answered yet: add it when
// you know"). An "answer" line is a Questions page answer with no slot of its own (caseFile/flowAnswers.ts, finding A).
/** `pending`: read from the story and not yet the person's (caseFile.ts storyPending; site owner, 9 Dec 2026), with its quote. */
export type ReviewLine = (
  | { kind: "slot"; fact: SlotFact; words: string; notAnswered: boolean; value: unknown; notKnown?: boolean }
  | { kind: "extra"; fact: (typeof STATED_EXTRAS)[number]; /** Its label on every screen (flowAnswers.ts extraLabelOf: who paid, from the quote). */ label: string; words: string; notKnown?: boolean; /** The story sentence beside it (extraSourceOf). */ source?: string }
  | { kind: "answer"; fact: string; label: string; words: string; notKnown: boolean }
) & { pending?: StoryPending };

/**
 * WHICH OF PAGE 2'S GROUPS EACH LINE IS IN (site owner's live test of 20 Dec 2026, T4, item 3: "You · The other side ·
 * Witnesses and others · What happened · Money · Court · Your evidence"). The parties' and the people's lines are drawn in
 * their own groups (CaseTogether.tsx); every line here is one of the last four, by its fact. Every fact page 2 can list has
 * its group here (test:one-confirmation): a new fact must be placed, never fall into a group by default.
 */
export const REVIEW_GROUP_OF_FACT: Readonly<Record<string, Exclude<TogetherGroup, "you" | "other" | "people">>> = {
  claimKind: "happened", whenHappened: "happened", agreementTerms: "happened", completionDate: "happened", noticeToContractor: "happened",
  publication: "happened", publishedInNewspaperOrBroadcast: "happened", responseFacts: "happened", settlementEfforts: "happened",
  amount: "money", wants: "money", contractPrice: "money", amountPaid: "money", paymentHistory: "money", claimAgainst: "money",
  admission: "money", ownClaimAmount: "money",
  side: "court", claimServed: "court", claimIssuedDate: "court", claimAgainstYouServedDate: "court", servedDate: "court",
  courtLocation: "court", courtFileNumber: "court", defenceFiled: "court", defenceFiledDate: "court", conferenceDate: "court",
  ownClaimFor: "court", ownClaimAgainst: "court", ownClaimConnection: "court",
  evidence: "evidence",
};
/** A line's fact: its slot, its extra, or the fact of the question it answers (each side's own question too). */
export function reviewLineFact(line: ReviewLine): string {
  if (line.kind !== "answer") return line.fact;
  return FLOW_QUESTIONS.find((item) => item.question === line.fact || item.bringing === line.fact || item.responding === line.fact)?.fact ?? line.fact;
}
export const reviewGroupOf = (line: ReviewLine): Exclude<TogetherGroup, "you" | "other" | "people"> | undefined => REVIEW_GROUP_OF_FACT[reviewLineFact(line)];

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
    return [{ kind: "slot", fact, words, notAnswered: false, value: slot.value, ...(slot.storyPending ? { pending: slot.storyPending } : {}) }];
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
  return [...slots, ...once, ...answers];
}
