/**
 * THE ONE FUNCTION THAT SAYS WHETHER A FACT IS KNOWN (site owner, 11 Nov 2026: "one function decides whether a fact is
 * known; every screen gets its questions and its still-needed labels from it, never from a list of its own").
 *
 * A fact in the case file is one of four:
 *   known    the person's own answer: typed, chosen, or a story value they said Yes to. Never asked again, never shown
 *            as needing confirmation.
 *   offer    stated in the story and not decided yet (a story slot not confirmed, or the story reader's value): shown
 *            ONCE with three choices, Yes / No, that's not right / I'm not sure.
 *   ask      not known: never given, or the person said the story's value was not right ("No"). Asked once; that ask
 *            is the fact's single ask.
 *   settled  "I'm not sure", a skip, "I don't know", or removed by the person: never asked again, shown as "add it
 *            when you know".
 * `stated`: the story reader's values (intakeReview.ts statedInStory), for facts the case file holds nothing for.
 *
 * Pure, no React, no network. Imports no value from caseFile.ts (which uses this): only its types.
 */
import { factOfAskedText, factsOfQuestion } from "./factsOfQuestion";
import type { CaseFile, Slot, SlotFact } from "./caseFile";
import { firstWordedDate, isRealIsoDate } from "../dates";

export type FactStatus = "known" | "offer" | "ask" | "settled";
/** The story reader's values, by fact (statedInStory). */
export type Stated = Partial<Record<SlotFact, string>>;

/** The status of one slot, with the story reader's value for it when there is one. */
export function slotStatus(slot: Slot | undefined, statedValue?: string): FactStatus {
  if (!slot) return statedValue ? "offer" : "ask";
  if (slot.removed) return "settled";
  if (slot.confirmed && slot.state === "answered") return "known";
  if (slot.confirmed && slot.state === "unsure") return "settled";
  if (slot.declined) return "ask";
  if (slot.state === "answered" && slot.source?.kind === "story") return "offer";
  return statedValue ? "offer" : "ask";
}

/** THE ONE FUNCTION: whether this fact is known, to be offered, to be asked, or settled. No file: nothing is known. */
export function factStatus(file: CaseFile | null | undefined, fact: SlotFact, stated?: Stated): FactStatus {
  return slotStatus(file?.[fact], stated?.[fact]);
}

/** The case-file facts a question asks for (none: the screen's own question, never decided here). */
export function factsOfAQuestion(file: CaseFile | null | undefined, questionId: string, surface?: string): SlotFact[] {
  return factsOfQuestion(questionId, surface).filter((fact): fact is SlotFact => !file || fact in file) as SlotFact[];
}

/**
 * A question's status: known or settled when ANY of its facts is (it is not asked again); else offer when one of its
 * facts is stated; else ask. A question that asks for no fact is the screen's own: "ask".
 */
export function questionStatus(file: CaseFile | null | undefined, questionId: string, stated?: Stated, surface?: string): FactStatus {
  if (!file) return "ask";
  const facts = factsOfAQuestion(file, questionId, surface);
  // A question whose fact no slot holds (the day a claim was issued, a Defence's filing day, ...) is held by its own id:
  // its answer from any place that asks it (the Small Claims chat, the review, the step page; CaseFile.answers), or "not
  // sure" (unsureDates). Never asked again in another place (C9, 23 Nov 2026).
  if (!facts.length) {
    if (file.unsureDates?.includes(questionId)) return "settled";
    // Which papers are filed: held in the case file's list of documents (caseFile.ts heldDocuments), whichever place
    // recorded them (the civil and Family forms and chats): never asked or offered again (C9).
    if (factsOfQuestion(questionId, surface).includes("filedDocuments") && file.documents?.length) return "known";
    // The person's own city: held from the home page (caseFile.ts heldLocation), never asked again (C9).
    if (factsOfQuestion(questionId, surface).includes("municipality") && file.location?.city.trim()) return "known";
    if (typeof file.answers?.[questionId] === "string" && file.answers[questionId].trim()) return "known";
    return "ask";
  }
  const statuses = facts.map((fact) => factStatus(file, fact, stated));
  for (const held of ["known", "settled", "offer"] as const) if (statuses.includes(held)) return held;
  return "ask";
}

/** Whether a screen may show this question (to ask it, or to offer the story's value for it). */
export function mayShowQuestion(file: CaseFile | null | undefined, questionId: string, stated?: Stated, surface?: string): boolean {
  const status = questionStatus(file, questionId, stated, surface);
  return status === "ask" || status === "offer";
}

/** Every fact of a list that is not known, with its status; a settled one is shown as "add it when you know". */
export function stillNeeded(file: CaseFile | null | undefined, facts: readonly SlotFact[], stated?: Stated): { fact: SlotFact; status: Exclude<FactStatus, "known">; addWhenYouKnow: boolean }[] {
  return facts.flatMap((fact) => {
    const status = factStatus(file, fact, stated);
    return status === "known" ? [] : [{ fact, status, addWhenYouKnow: status === "settled" }];
  });
}

/**
 * THE GATE FOR EVERY CHAT (never ask twice, row 1, 29 Oct), now the one function: a chat asks a question, or
 * offers the story's value for it, only while mayShowQuestion lets it. A fact the file holds, answered or "not
 * sure", is not asked by a chat, nor offered as the story's suggestion. No file: nothing held.
 * caseFile.ts re-exports it, so every chat that used the gate gets this answer.
 */
export function chatMayAsk(file: CaseFile | null | undefined, questionId: string): boolean {
  return mayShowQuestion(file, questionId);
}

/**
 * Facts that one court's intake asks itself, with its own question: a question in other words about them (the home page's
 * reading, the AI's "What to confirm next") is never asked beside it, so the fact has ONE asker (site owner, 16 Nov 2026;
 * Chrome milestone test of #550, row 45: "Are you and your partner legally married?" on the home page and "Were you and
 * the other person married to each other?" in the Family triage).
 */
export const ASKED_BY_THE_INTAKE: Readonly<Partial<Record<SlotFact, readonly string[]>>> = {
  married: ["family"],
};

/**
 * Whether a question known only by its words (the AI's questions: the home page's reading, the case page's "What to confirm
 * next") may be asked: never when the fact it asks is known or settled, nor when the court's own intake asks that fact.
 * A question whose words name no fact is the screen's own: it may be asked.
 */
export function mayAskWords(file: CaseFile | null | undefined, words: string, options: { court?: string | null; responding?: boolean; wordsOnly?: { storySays: Partial<Record<string, unknown>> } } = {}): boolean {
  const fact = factOfAskedText(words, { responding: options.responding });
  if (!fact) return true;
  if (options.court && ASKED_BY_THE_INTAKE[fact as SlotFact]?.includes(options.court)) return false;
  if (!file || !(fact in file)) return true;
  const status = factStatus(file, fact as SlotFact);
  // A place that shows the question in words only, with no box to offer the story's value in (the AI's "What to confirm
  // next"), never asks what the story already says: the story's words are there, and a question about them would ask
  // the person what they wrote (C9, 23 Nov 2026: "What are the specific terms of the contract..." after "We agreed ...").
  // `storySays`: the one story reader's reading (intakeReview.ts statedInStory, quotesOf).
  if (status === "ask" && options.wordsOnly?.storySays[fact]) return false;
  return status === "ask" || status === "offer";
}



/**
 * Settled because the person said "I'm not sure" (confirmed), not because they cleared it: the one test a box uses to fold
 * into "Not answered yet". A cleared box ("removed", settled too) stays an empty box (18 Nov 2026: form-box-follows-record).
 */
export function settledNotSure(file: CaseFile | null | undefined, fact: SlotFact): boolean {
  const slot = file?.[fact];
  return Boolean(slot && !slot.removed && slot.state === "unsure" && factStatus(file, fact) === "settled");
}

/** The one full day an answer's words give, or null (a day with no year is not one). */
export function readFullDay(text: string): string | null {
  const worded = firstWordedDate(text);
  return worded && isRealIsoDate(worded.iso) ? worded.iso : null;
}

/** The day a slot holds, as an ISO date, whatever form it was given in; null when it holds none. */
export function dayOfSlot(slot: Slot): string | null {
  if (typeof slot.value !== "string") return null;
  return isRealIsoDate(slot.value) ? slot.value : readFullDay(slot.value);
}

/**
 * The full day a date question's fact holds from the story, not yet confirmed (site owner, 9 Dec 2026): the step's dates
 * box shows it as held and never asks it again, and counts no deadline from it until it is confirmed (full run
 * 48382773729: asked twice on page 2 and the case page). A rough time ("March 2026") is not one: it keeps its own line,
 * which asks for the exact day once. Null when the question is answered, or holds nothing from the story.
 */
export function storyDayWaiting(file: CaseFile | null | undefined, questionId: string): { fact: SlotFact; slot: Slot } | null {
  if (!file) return null;
  for (const fact of factsOfQuestion(questionId)) {
    if (!(fact in file)) continue;
    const slot = file[fact as SlotFact];
    // A full day in any form the record holds it ("2026-11-20" or "November 20, 2026"): judge readers on c967e204, story 26,
    // where page 1 held the served day in words and the step card asked for it again.
    if (slot?.storyPending && !slot.removed && dayOfSlot(slot)) return { fact: fact as SlotFact, slot };
  }
  return null;
}
