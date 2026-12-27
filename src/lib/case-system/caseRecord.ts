/**
 * The case record: one read of everything the person has told us about their
 * case, for every page to use. Master plan Phase 1 (docs/MASTER_PLAN.md).
 *
 * WHY THIS EXISTS. Four page reviews (2026-10-06/07) kept finding the same
 * thing in new places: a fact given once was asked again, a date counted on
 * one page was missing on the next, a confirmed stage read "not enough
 * recorded". The facts were all saved -- across intakeData, its `extra`, the
 * civil `civilInput`, intakeFacts, position, familyStatus -- but each page
 * read its own slice, and some read the wrong key (the builder took filed
 * documents from a top-level key that does not exist, so form-intake cases
 * saved no filing facts at all). This module is the one place that knows
 * where each fact lives.
 *
 * Every fact carries where it came from. "confirmed" means the person chose
 * it on the case page or in a confirmation; "intake" and "guided" are their
 * own answers in an intake; nothing here is inferred by a model.
 *
 * Pure: no React, no Supabase. Pages read through it; writers stay where they
 * are.
 */

import { FROM_STORY_NOT_CONFIRMED } from "./copy/flowCopy";
import { caseFileOfMaster, claimKindOfMaster, heldWordsOf, otherPartyOfMaster } from "./caseFile/caseFileOfMaster";
import { partyNames } from "./parties/parties";
import { bringsTheCase, caseFileTimes, changedWords, oneMoment, respondsToTheCase, sameMomentAs, sideSourceOf, storyWordsOfFile, withCaseFileDates, type CaseFile, type ClaimKindHeld } from "./caseFile/caseFile";
import type { Side } from "./caseFile/side";
import { nameRecorded } from "./privacy/modelPayloadNames";
import { fullDayIn, readCasePosition, settledStage, suggestedDatesFromAnswers, type CasePosition } from "./casePosition";
import { filingFactsFromDocuments, recordedDocuments } from "./intelligence/answeredQuestions";
import { answerWords } from "./caseFile/unsureAnswer";
import { recordedAmountOf } from "./amountNotes";
import { claimsOf } from "./caseFile/amounts";
import { broadStageOfStep, situationOfCase, stepFromSituation } from "./situation/situation";

export type CourtPath = "small-claims" | "civil" | "family";
export type Provenance = "confirmed" | "intake" | "guided" | "situation";
export type RecordedFact<T> = { value: T; source: Provenance };
/** A day the case holds, with the time of day it was given with, if any (a conference "at 1:30 p.m."). */
export type DatedFact = RecordedFact<string> & { time?: string };

/** The side of the case the person is on: "bringing" or "responding" (caseFile/side.ts, the one owner). */
export type { Side } from "./caseFile/side";

export type CaseRecord = {
  courtPath: CourtPath | null;
  side: RecordedFact<Side> | null;
  position: CasePosition;
  /** The step picked in the start answers (a case going, or served and something since), or null (conference audit, 2026-10-26). */
  startStepId: string | null;
  /** Dates by date-question id ("sc-date-claim-served"); confirmed ones win. A court day given with its time keeps it
   *  ("1:30 p.m."; caseFile.ts caseFileTimes, the one owner). */
  dates: Record<string, DatedFact>;
  amount: string;
  /** The claim against the person as their story states it, beside their own amount (caseFile/amounts.ts claimsOf); "" when none. */
  amountAgainst: string;
  /** Whether the person confirmed the claim against them (amounts.ts claimsOf). */
  amountAgainstConfirmed: boolean;
  /** The amount and the kind held from the story and not yet confirmed on "Your case, together" (caseFile.ts storyPending;
   *  site owner, 9 Dec 2026): the AI is told so, never that they are the person's own (everywhere review of #715, finding 3). */
  amountFromStory: boolean;
  claimKindFromStory: boolean;
  /** The kind of claim the case file holds (caseFile.ts claimKindOf): the person's, never a proposal. */
  claimTypeId: string | null;
  /** The same, with its words, its source, and any proposal the site made that the person has not ticked. */
  claimKind: ClaimKindHeld;
  yourName: string;
  otherParty: string;
  /** The court file number the person typed, if their case has one ("" if not). */
  courtFileNumber: string;
  city: string;
  story: string;
  /** The documents the person recorded as filed or received, as they chose them. */
  documents: string[];
  filings: ReturnType<typeof filingFactsFromDocuments>;
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
// "I do not know yet" is never a recorded answer (the one reader, unsureAnswer.ts answerWords).
const text = (value: unknown): string => answerWords(value);

export function courtPathOf(value: unknown): CourtPath | null {
  return value === "small-claims" || value === "civil" || value === "family" ? value : null;
}

/**
 * The documents list, wherever the intake that wrote it put it: Small Claims
 * and family write `extra.filedDocuments`, civil writes `extra.documents` and
 * `extra.civilInput.documents`.
 */
export function documentsOf(intake: unknown): unknown[] {
  const data = asRecord(intake);
  const extra = asRecord(data.extra);
  const civil = asRecord(extra.civilInput);
  for (const candidate of [extra.filedDocuments, extra.documents, civil.documents, data.filedDocuments]) {
    if (Array.isArray(candidate) && candidate.length) return candidate;
  }
  return [];
}

/**
 * THE SIDE THE RECORD STATES: the case file's side slot, read through the one owner (caseFile/side.ts). It replaces
 * `sideFromParts`, which read a different set of copies in a different order from the case file (site owner, 5 Dec 2026).
 */
function sideOfFile(file: CaseFile): RecordedFact<Side> | null {
  const side: Side | null = respondsToTheCase(file) ? "responding" : bringsTheCase(file) ? "bringing" : null;
  const source = sideSourceOf(file);
  return side && source ? { value: side, source } : null;
}

type Answer = { questionId: string; answerText: string };

export function readCaseRecord(masterResult: unknown, courtPathColumn?: string | null): CaseRecord {
  const master = asRecord(masterResult);
  const intake = asRecord(master.intakeData);
  const extra = asRecord(intake.extra);
  const civil = asRecord(extra.civilInput);
  const courtPath = courtPathOf(courtPathColumn) ?? courtPathOf(intake.courtPath);
  const position = readCasePosition(master, courtPath);
  const claimKind = claimKindOfMaster(master, courtPath);
  // A fact the person changed or removed with "Change" is the case file's, never the analysis copy's (rule 6, 31 Oct).
  const changedFile = caseFileOfMaster(master, courtPath);
  const latest = (fact: "amount", copy: string) => { const said = changedWords(changedFile, fact); return said === undefined ? copy : said ?? ""; };

  // Guided answers the person confirmed (saved as intakeAnswers since
  // 2026-10-07), then their own dates on the case page, which win.
  const dates: Record<string, DatedFact> = {};
  const answers = (Array.isArray(master.intakeAnswers) ? master.intakeAnswers : []) as Answer[];
  for (const [id, suggestion] of Object.entries(suggestedDatesFromAnswers(answers.filter(isAnswer)))) {
    // A date whose year was guessed is not the person's date: it is offered on
    // the card for them to choose the year (StageAnswerPanel), never recorded.
    if (suggestion.yearAssumed) continue;
    dates[id] = { value: suggestion.value, source: "guided" };
  }
  // Every date the case holds, as the deadlines count from them (fileDateAnswers, the one owner; round of 10 Dec 2026,
  // Part 1.2: T2's "Key dates" showed only the day served while the case held its issued, defence and conference dates as
  // answers). The step page's own dates (or their twin's) are the person's, saved on the case; the rest are their answers
  // elsewhere. Each moment once over the whole list, the guided answers included.
  for (const [id, value] of Object.entries(fileDateAnswers(changedFile, position.dateAnswers))) dates[id] = { value, source: "guided" };
  const once = oneMoment(Object.fromEntries(Object.entries(dates).map(([id, fact]) => [id, fact.value])), courtPath, position.dateAnswers);
  for (const id of Object.keys(dates)) {
    if (!(id in once)) delete dates[id];
    else if (sameMomentAs(id).some((twin) => twin in position.dateAnswers)) dates[id].source = "confirmed";
  }
  // The time a conference or trial day was given with (Part 1.2, second half): kept beside its day, never in place of it.
  for (const [id, time] of Object.entries(caseFileTimes(recordedDays(dates), changedFile))) if (dates[id]) dates[id].time = time;

  const documents = recordedDocuments(documentsOf(intake));
  return {
    courtPath,
    side: sideOfFile(changedFile),
    position,
    startStepId: startStepOf(master, courtPath, position),
    dates,
    amount: latest("amount", recordedAmountOf(intake)),
    amountAgainst: claimsOf(changedFile).against?.value ?? "",
    amountAgainstConfirmed: claimsOf(changedFile).against?.confirmed ?? false,
    amountFromStory: Boolean(changedFile.amount.storyPending),
    claimKindFromStory: Boolean(changedFile.claimKind.storyPending),
    // The kind of claim from the case file, as every screen reads it (site owner, 29 Oct).
    claimTypeId: claimKind.claimTypeId,
    claimKind,
    // The parties record's name for the person (parties.ts partyNames, 16 Nov 2026); an older case's form copy only when
    // the record holds none.
    yourName: partyNames(changedFile.parties.recorded ? changedFile.parties.list : []).you || text(intake.yourName) || text(extra.yourName) || text(civil.yourName),
    // The case file's other party (a removal included); an older saved case's analysis copy only when it holds none (G1a).
    otherParty: otherPartyOfMaster(master, courtPath, changedFile),
    // Civil's own form field. A Small Claims claim number is the case file's (caseFile/claimNumber.ts claimNumberOf, B2):
    // extra.claimNumber, the deleted SmallClaimsIntake's copy that nothing writes, is no longer read.
    courtFileNumber: text(civil.courtFileNumber) || text(extra.courtFileNumber) || text(intake.courtFileNumber),
    city: text(extra.yourCity) || text(extra.city) || text(civil.city),
    // The case file's one story owner (caseFile.ts storyWordsOfFile; Part 1.4): the saved story in the person's own words, else an older intake's words.
    story: storyWordsOfFile(changedFile),
    documents,
    filings: filingFactsFromDocuments(documentsOf(intake)),
  };
}

function isAnswer(value: unknown): value is Answer {
  const record = asRecord(value);
  return typeof record.questionId === "string" && typeof record.answerText === "string";
}

/**
 * THE CASE'S DATES, by date question: the step page's dates with the case file's dates added (the person's own facts only:
 * caseFile.ts withCaseFileDates reads `confirmedOnly`). The deadlines, the stage line and the next-step card count from
 * these (stepDeadlines.ts caseDateAnswers), and `readCaseRecord` lists them as `record.dates`, so every page that lists the
 * case's dates (the Timeline's key dates, the AI's case facts) lists the same days.
 */
export function fileDateAnswers(file: CaseFile | null | undefined, dateAnswers: Record<string, string> | null | undefined): Record<string, string> {
  return file ? withCaseFileDates(dateAnswers ?? {}, file, fullDayIn) : { ...(dateAnswers ?? {}) };
}

/** The record's dates as plain answers, for a date form's starting values. */
export function recordedDateAnswers(record: CaseRecord): Record<string, string> {
  return recordedDays(record.dates);
}

function recordedDays(dates: Record<string, DatedFact>): Record<string, string> {
  return Object.fromEntries(Object.entries(dates).map(([id, fact]) => [id, fact.value]));
}

/**
 * THE CASE'S KEY DATES, in order (round of 10 Dec 2026, Part 1.3): the Timeline tab lists them ("Key dates in your case")
 * and the Overview's Timeline card counts them, so the card never says "0" beside a tab that lists dates.
 */
export function keyDatesOf(record: Pick<CaseRecord, "dates">): Array<DatedFact & { id: string }> {
  return Object.entries(record.dates)
    .map(([id, fact]) => ({ id, ...fact }))
    .sort((a, b) => a.value.localeCompare(b.value));
}

/** A day as the court writes it, with its time when it was given with one: "February 9, 2027 at 1:30 p.m.". */
export function dayWithTime(fact: Pick<DatedFact, "value" | "time">, formatDay: (iso: string) => string): string {
  return fact.time ? `${formatDay(fact.value)} at ${fact.time}` : formatDay(fact.value);
}

/**
 * What the person already entered, as starting values for the intake form
 * when they come back to update it (Phase 1 inventory, 2026-10-07: "Update
 * your story" opened a blank form -- role, names, amount and documents all
 * gone though the case held them). Keys are the intake forms' own prefill
 * keys. Only the person's own entries; nothing a model wrote.
 */
export function storedIntakeValues(masterResult: unknown): Record<string, string | string[]> {
  const master = asRecord(masterResult);
  const intake = asRecord(master.intakeData);
  const extra = asRecord(intake.extra);
  const civil = asRecord(extra.civilInput);
  const position = readCasePosition(master, text(intake.courtPath) || null);
  const pick = (...values: unknown[]) => values.map(text).find(Boolean) ?? "";
  // The case file of the saved case: its fact record and change record win over the copies below.
  const file = caseFileOfMaster(master, text(intake.courtPath) || null);
  // The record's newest answer from any place (the review, the whole form, the chat, "Change"), a removal included; the
  // analysis copy only when the record holds none (Chrome check of #544, 6 Nov, F1: after "Update my next steps" the
  // whole form opened on the analysis copy's older amount, because only an answer given with "Change" counted here).
  const latestOf = (fact: "amount" | "wants" | "urgent", copy: string) => { const held = heldWordsOf(file, fact); return held.held ? held.words : copy; };
  const out: Record<string, string | string[]> = {
    facts: storyWordsOfFile(file),
    yourName: partyNames(file.parties.recorded ? file.parties.list : []).you || pick(intake.yourName, extra.yourName, civil.yourName),
    // Through the case file (G1a, 1 Nov): a removal or change wins; an older case's copy only when it holds none.
    otherParty: otherPartyOfMaster(master, file.area, file),
    yourRole: pick(extra.yourRole, civil.yourRole),
    caseStage: pick(position.confirmedStage, intake.caseStage, civil.caseStage),
    amountClaimed: latestOf("amount", pick(extra.amountClaimed, civil.amountClaimed)),
    damagesBreakdown: pick(extra.damagesBreakdown, civil.damagesBreakdown),
    timeline: pick(intake.timeline, civil.timeline),
    evidence: pick(intake.evidence, civil.evidence),
    goal: latestOf("wants", pick(intake.goal, extra.goal)),
    legalRemedy: pick(extra.legalRemedy, civil.legalRemedy),
    serviceDetails: pick(extra.serviceDetails, civil.serviceDetails),
    settlementEfforts: pick(extra.settlementEfforts, civil.settlementEfforts),
    urgent: latestOf("urgent", pick(intake.urgent, extra.urgent, civil.urgent)),
    // The kind of claim is not carried here: the form route reads it from the case file
    // (caseFile.ts claimKindOf), the one place every screen reads it (site owner, 29 Oct).
  };
  const documents = documentsOf(intake).map(String);
  if (documents.length) out.documentStatus = documents;
  return Object.fromEntries(Object.entries(out).filter(([, value]) => (Array.isArray(value) ? value.length : value)));
}

/**
 * What the case already records, in plain lines, for the assistant
 * (master plan Phase 1, 2026-10-08: the assistant was given only the story,
 * so it could ask again for a date or step the person had already given).
 * Built from the saved record only -- never from the request -- and says
 * where each fact came from. Empty when nothing is recorded.
 */
export function caseFactsText(record: CaseRecord, describe: { stepTitle?: (stepId: string) => string | undefined; dateQuestion?: (id: string) => string | undefined; deadlines?: (stepId: string) => string[] } = {}): string {
  const lines: string[] = [];
  const from = (source: Provenance) => (source === "confirmed" ? "confirmed by the person" : "from their intake");
  if (record.side) lines.push(`Side: ${record.side.value === "responding" ? "responding to a case someone else started" : "bringing the case"} (${from(record.side.source)})`);
  if (record.position.confirmedStage) lines.push(`Where the case is: ${record.position.confirmedStage} (confirmed by the person)`);
  const stepId = record.position.stepId ?? record.startStepId;
  if (stepId) lines.push(`Their exact step: ${describe.stepTitle?.(stepId) ?? stepId} (chosen by the person)`);
  // The step's counted deadlines with their days, so an answer says the day the site counted (owner's live test B, item 4).
  if (stepId) lines.push(...(describe.deadlines?.(stepId) ?? []));
  for (const [id, fact] of Object.entries(record.dates)) {
    lines.push(`${describe.dateQuestion?.(id) ?? id}: ${dayWithTime(fact, (iso) => iso)} (${from(fact.source)})`);
  }
  if (record.amount) lines.push(`${record.amountAgainst ? "Amount (their own claim)" : "Amount"}: ${record.amount} (${record.amountFromStory ? FROM_STORY_NOT_CONFIRMED : "from their intake"})`);
  // The claim against them, labelled: never taken for their own amount (caseFile/amounts.ts).
  if (record.amountAgainst) lines.push(`The claim against them: ${record.amountAgainst} (${record.amountAgainstConfirmed ? "confirmed by the person" : FROM_STORY_NOT_CONFIRMED})`);
  // The kind of claim the case file holds, in the words every screen shows (it was never sent: the
  // law lookup guessed one). Only the person's own: a kind the site proposed and they have not
  // ticked is not a fact of their case (site owner, 29 Oct).
  const kind = record.claimKind?.state === "answered" ? record.claimKind.aiWords ?? record.claimKind.words : null;
  if (kind) lines.push(`Kind of claim: ${kind} (${record.claimKindFromStory ? FROM_STORY_NOT_CONFIRMED : record.claimKind.source === "confirmed" ? "suggested from their story and confirmed by the person" : "the person's own answer"})`);
  // Names never go to the model (privacy/modelPayloadNames.ts): only that one is recorded. This
  // text is sent to the checked answer by /api/assistant/law; it carried the other party's name
  // until 2026-10-25 (found writing the site map).
  if (record.otherParty) lines.push(`The other party: ${nameRecorded(record.otherParty)} (from their intake)`);
  if (record.city) lines.push(`City: ${record.city} (from their intake)`);
  if (record.documents.length) lines.push(`Documents recorded as filed or received: ${record.documents.join(", ")}`);
  return lines.join("\n");
}

/** The step picked in the start answers, while it agrees with any stage confirmed since (the same rule as caseStep.ts). */
function startStepOf(master: Record<string, unknown>, courtPath: CourtPath | null, position: CasePosition): string | null {
  const picked = courtPath ? stepFromSituation(situationOfCase(master), courtPath) : null;
  const settled = settledStage(position);
  return picked && (!settled || settled === broadStageOfStep(picked)) ? picked : null;
}
