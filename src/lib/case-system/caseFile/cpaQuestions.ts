/**
 * TWO FACTS A FUTURE PERFORMANCE AGREEMENT TURNS ON (the owner's live test of L-1, 27 Dec 2026, items 5 and 6). Places list:
 * docs/status/places/fix-l1-cpa-questions.md.
 *
 * Item 5: "Never invent a source or a fact ... Because it matters in law (CPA 2002 s. 26(1)(b) ... s. 26(2) if not
 * specified), ASK: 'Was the October 1 start date written in the quote?' (yes / no / I'm not sure)." L-1's story says "He
 * promised to start on October 1, 2026." after "We signed a written quote.": whether the day was in the quote is not said.
 *
 * Item 6: "Laura never said she cancelled. ASK whether her November 10 letter said she was cancelling the agreement; the
 * proof for cancelling is that letter (if yes), not the texts."
 *
 * Each is asked once on page 1 (missingFacts.ts FLOW_QUESTIONS), of the consumer bringing a claim in a kind whose checklist
 * carries the point (factRegistry.ts), and only when the story gives cause and does not already answer it. Each answer is
 * the person's own, held under its question id in the record's answers ("Yes" / "No"; "I'm not sure" in unknownQuestions).
 * The questions state no law; the kind's own checklist item quotes s. 26 (sc-goods-and-services-1.ts). Pure.
 */
import type { CaseFile } from "./caseFile";
import { CLAIM_TYPES } from "../intake/claimTypes";
import { findDates } from "../dates";
import { sentences } from "../sentences";

export const START_IN_WRITING_QUESTION = "sc-start-date-in-writing";
export const LETTER_CANCELLED_QUESTION = "sc-letter-cancelled";

type File = Pick<CaseFile, "readEvents" | "evidence" | "storyText" | "answers" | "unknownQuestions">;

const elementsOf = (kind: string | null | undefined) => CLAIM_TYPES.find((type) => type.id === kind)?.plaintiffElements ?? [];

/** The kind's checklist quotes s. 26 (1) (b) of the Consumer Protection Act, 2002: a future performance agreement's start. */
export const kindCarriesStartPoint = (kind: string | null | undefined): boolean => elementsOf(kind).some((element) => /\bs\.\s*26\s*\(1\)\s*\(b\)/.test(element.plainExplanation ?? ""));
/** The kind's checklist has an item saying the agreement was cancelled (its name: "... the agreement was cancelled"). */
export const cancellationItemOf = (kind: string | null | undefined): string | null => elementsOf(kind).find((element) => CANCELLED.test(element.name))?.id ?? null;

const CANCELLED = /\bcancel(?:l?ed|l?ing|s|lation)?\b/i;
const START = /\b(?:start\w*|begin\w*|began|commenc\w*)\b/i;
const PAPER = /\b(quote|contract|agreement|estimate)\b/i;
const LETTER = /\b(letter|e-?mail|notice)\b/i;

/** The evidence the story gives, as read (page 1) or confirmed (page 2): one entry per item, in the person's words. */
function evidenceItems(file: Pick<CaseFile, "evidence">): string[] {
  const slot = file.evidence;
  if (!slot || slot.removed) return [];
  const value = slot.value;
  const entries = Array.isArray(value) ? value.map(String) : typeof value === "string" ? value.split(/;|\n/) : [];
  return entries.map((entry) => entry.trim()).filter(Boolean);
}

/** The work's start day the story gives (the code's work-due event whose sentence says start), with the story's own words for the day. */
export function startDayOf(file: Pick<CaseFile, "readEvents">): { date: string; words: string; quote: string } | null {
  for (const event of file.readEvents ?? []) {
    if (event.act !== "work-due" || !START.test(event.quote)) continue;
    const said = findDates(event.quote).find((date) => date.iso === event.date);
    return { date: event.date, words: said?.source ?? event.date, quote: event.quote };
  }
  return null;
}

/** The written agreement the story names ("We signed a written quote."; the evidence's "Signed written quote"): its word. */
export function writtenPaperOf(file: Pick<CaseFile, "evidence" | "storyText">): string | null {
  const said = [...evidenceItems(file), ...sentences(file.storyText ?? "").filter((sentence) => /\b(?:signed|written|in writing)\b/i.test(sentence))];
  for (const words of said) {
    const paper = PAPER.exec(words);
    if (paper) return paper[1].toLowerCase();
  }
  return null;
}

/** The person's own dated letter or email the evidence names ("November 10, 2026 emailed letter requesting the deposit back"). */
export function letterOf(file: Pick<CaseFile, "evidence">): { item: string; words: string; paper: string } | null {
  for (const item of evidenceItems(file)) {
    const paper = LETTER.exec(item);
    const day = findDates(item).find((date) => date.precision === "day");
    if (paper && day) return { item, words: day.source, paper: /mail/i.test(paper[1]) ? "email" : paper[1].toLowerCase() };
  }
  return null;
}

/** Whether page 1 asks "Was the {day} start date written in the {quote}?": a start day and a written agreement, and the day's own sentence does not name the agreement. */
export function asksStartInWriting(file: File, kind: string | null | undefined): boolean {
  const start = startDayOf(file);
  return kindCarriesStartPoint(kind) && Boolean(start) && Boolean(writtenPaperOf(file)) && !PAPER.test(start!.quote);
}

/** Whether page 1 asks "Did your {day} letter say you were cancelling the agreement?": a cancellation item, a dated letter, and a story that never says cancel. */
export function asksLetterCancelled(file: File, kind: string | null | undefined): boolean {
  const letter = letterOf(file);
  return Boolean(cancellationItemOf(kind)) && Boolean(letter) && !CANCELLED.test(letter!.item) && !CANCELLED.test(file.storyText ?? "");
}

/** The two questions' words with the story's own day and paper (the bank's words while they are not known). */
export function startInWritingWords(file: File): string | null {
  const start = startDayOf(file);
  const paper = writtenPaperOf(file);
  return start && paper ? `Was the ${start.words} start date written in the ${paper}?` : null;
}
export function letterCancelledWords(file: File): string | null {
  const letter = letterOf(file);
  return letter ? `Did your ${letter.words} ${letter.paper} say you were cancelling the agreement?` : null;
}

/** The person's answer: true for Yes, false for No, null while not answered or "I'm not sure". */
export function answerOf(file: Pick<CaseFile, "answers">, question: string): boolean | null {
  const said = (file.answers?.[question] ?? "").trim();
  return /^yes$/i.test(said) ? true : /^no$/i.test(said) ? false : null;
}

/**
 * WHAT THE PERSON'S OWN ANSWER RULES OUT (the owner's Chrome test of 28 Dec 2026, item B: "Checklist items follow confirmed
 * facts and answers. Never show or pre-mark an item the facts contradict ... L-1: the cancelled and refund-after-cancellation
 * items show although the person answered No ... An item hidden by an answer stays hidden everywhere"). "No" to "Did your
 * {day} letter say you were cancelling the agreement?", asked only of a story that never says cancel (asksLetterCancelled),
 * means the case holds no cancellation: every item of the kind whose own name says cancel is ruled out. "I'm not sure" and
 * no answer rule nothing out. Read once, by applicability/itemApplies.ts, which every checklist reader goes through. Pure.
 */
export function ruledOutByAnswers(file: Pick<CaseFile, "answers" | "storyText"> | null | undefined, kind: string, list: "element" | "consideration" | "note", idOrIndex: string | number): boolean {
  if (!file || list === "note" || answerOf(file, LETTER_CANCELLED_QUESTION) !== false || CANCELLED.test(file.storyText ?? "")) return false;
  const type = CLAIM_TYPES.find((each) => each.id === kind);
  const items: readonly { id: string; name: string }[] = list === "element" ? type?.plaintiffElements ?? [] : type?.defendantConsiderations ?? [];
  const item = items.find((each) => each.id === idOrIndex);
  return Boolean(item && CANCELLED.test(item.name));
}

/** The letter the person said cancelled the agreement (item 6, Yes): the evidence item that proves the cancellation; else null. */
export function cancellingLetterOf(file: Pick<CaseFile, "evidence" | "answers">): string | null {
  return answerOf(file, LETTER_CANCELLED_QUESTION) === true ? letterOf(file)?.item ?? null : null;
}
