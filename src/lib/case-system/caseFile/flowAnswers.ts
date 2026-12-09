/**
 * THE QUESTIONS PAGE'S ANSWERS WITH NO SLOT OF THEIR OWN, READ ONCE (site owner, 29 Nov 2026, findings A and B; the fact
 * matrix, test:fact-matrix). Whether the claim was served, the date on the issued claim, what was said and who heard it,
 * when the work was to be finished, whether the contractor was told, the facts disputed, what is accepted as owed: kept
 * by question id in the record's answers (caseFile.ts file.answers), and shown nowhere until now. The review
 * (flow/reviewLines.ts) and the case page (storyLines.ts heldExtraLines) both draw them from here, so every screen shows
 * the same lines.
 *
 * A line is the person's words, or NOT known yet: "I'm not sure" (the record's unknownQuestions), an answer emptied (the
 * question's answer held as ""), or "I do not know yet" typed in its box. Pure. States no law.
 */
import { SLOT_FACTS, type CaseFile } from "./caseFile";
import { FLOW_QUESTIONS } from "./missingFacts";
import { FLOW_ANSWER_LABELS, NOT_KNOWN_YET } from "../copy/flowCopy";
import { STATED_EXTRAS, extraAnswerId, storyReadOf } from "../flow/storyStated";
import { sentences } from "../sentences";
import { amountNumber } from "../format/dollarFigures";
import { formatForCourt, isRealIsoDate } from "../dates";
import { formatRecordedAmount } from "../format/recordedAmount";
import { asLine } from "./asLine";
import { COURT_OFFICE_QUESTION, courtOfficeOf } from "./courtCity";

/** An answer as every screen writes it: a full date in the one date format ("April 15, 2026", never "2026-04-15"), and a
 *  plain amount in the one amount format (full review of 3 Dec 2026, I). Anything else is the person's own words. */
function shownWords(words: string, question: string): string {
  if (isRealIsoDate(words)) return formatForCourt(words);
  // A line of its own begins with a capital (asLine.ts, item 2 of 4 Dec 2026).
  return question === "sc-own-claim-amount" ? formatRecordedAmount(words) || words : asLine(words);
}

export type FlowAnswerLine = { fact: string; label: string; words: string; notKnown: boolean };

/** Words a person types for "I don't know": kept as not known, never as an answer of those words. */
export const NOT_KNOWN_WORDS = /^\s*(?:i\s+do\s+not\s+know(?:\s+yet)?|i\s+don'?t\s+know(?:\s+yet)?|i'?m\s+not\s+sure|not\s+sure(?:\s+yet)?|unknown|no\s+idea)\s*[.!]?\s*$/i;

/** A stated extra (what was paid, what was tried, the finish date) as the record holds it: its words, "not known yet"
 *  ("not sure", emptied, or "I do not know yet" typed), or null when nothing is held. One reading for every screen. */
export function extraHeld(record: CaseFile, fact: (typeof STATED_EXTRAS)[number]): { words: string; notKnown: boolean } | null {
  const id = extraAnswerId(fact);
  const answer = record.answers?.[id];
  const unsure = record.unknownQuestions?.includes(id) ?? false;
  if (answer === undefined && !unsure) return null;
  const words = typeof answer === "string" ? answer.trim() : "";
  const notKnown = unsure || !words || NOT_KNOWN_WORDS.test(words);
  return { words: notKnown ? NOT_KNOWN_YET : shownWords(words, id), notKnown };
}

/** The stated extras shown with the story's own sentence beside them (site owner, 9 Dec 2026, decision 1: "Amount paid"). */
const WITH_SOURCE: ReadonlySet<string> = new Set(["amountPaid"]);
/**
 * The story's sentence a figure was read from, for the extras shown with their source (the amount paid: story 26's
 * "$3,000" is the deposit the person paid, story b0's "$2,000" the deposit the person received). Read through the one
 * owner of what the story states (storyReadOf), so it stays after the person's answer is saved. Null when there is none.
 */
export function extraSourceOf(record: CaseFile, fact: (typeof STATED_EXTRAS)[number]): string | null {
  if (!WITH_SOURCE.has(fact)) return null;
  const story = (record.storyText || record.savedStory || "").trim();
  const read = (storyReadOf(record) as Partial<Record<string, { value: string | string[]; quote: string }>>)[fact];
  const quote = read?.quote?.trim();
  if (!story || !quote) return null;
  // Only while the figure held is the one the story gave: a figure the person changed is theirs, and the story's sentence
  // would show the old one beside it (everywhere review of #715, 9 Dec 2026: "$1,500 (the story says: ... $3,000 ...)").
  const held = record.answers?.[extraAnswerId(fact)];
  if (typeof held === "string" && held.trim() && amountNumber(held) !== amountNumber(Array.isArray(read?.value) ? read!.value.join(" ") : read?.value ?? "")) return null;
  const plain = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();
  return sentences(story).map((sentence) => sentence.trim()).find((sentence) => plain(sentence).includes(plain(quote).slice(0, 40))) ?? null;
}

/** The Questions page's no-slot answers the record holds, in the page's order. */
export function flowAnswerLines(record: CaseFile | null | undefined): FlowAnswerLine[] {
  if (!record) return [];
  const extras = new Set<string>(STATED_EXTRAS.map((fact) => extraAnswerId(fact)));
  return FLOW_QUESTIONS.flatMap(({ fact, question }): FlowAnswerLine[] => {
    if ((SLOT_FACTS as readonly string[]).includes(fact) || extras.has(question)) return [];
    const label = FLOW_ANSWER_LABELS[fact] ?? FLOW_ANSWER_LABELS[question] ?? fact;
    // The court office in the owner's words (courtCity.ts courtOfficeOf), the same words the next-step card names.
    if (question === COURT_OFFICE_QUESTION) {
      const office = courtOfficeOf(record);
      if (!office.held) return [];
      return [{ fact: question, label, words: office.notKnown ? NOT_KNOWN_YET : asLine(office.words), notKnown: office.notKnown }];
    }
    const answer = record.answers?.[question];
    const unsure = record.unknownQuestions?.includes(question) ?? false;
    if (answer === undefined && !unsure) return [];
    const words = typeof answer === "string" ? answer.trim() : "";
    const notKnown = unsure || !words || NOT_KNOWN_WORDS.test(words);
    return [{ fact: question, label, words: notKnown ? NOT_KNOWN_YET : shownWords(words, question), notKnown }];
  });
}
