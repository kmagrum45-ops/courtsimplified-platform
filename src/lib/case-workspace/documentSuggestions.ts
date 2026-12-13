/**
 * WHAT A READ DOCUMENT SUGGESTS ABOUT ITSELF (round of 10 Dec 2026, Part 2.2: "On reading: type, date or date range,
 * people, amounts and description become suggestions to confirm").
 *
 * Read by code from the document's own text, on this site: no model, no network. A document's text names people, and a
 * name never reaches OpenAI (#558), so nothing here sends it anywhere. Each suggestion carries the words it was read from,
 * so the panel can show why, and none is saved until the person confirms it (CLAUDE.md s. 4): the Documents panel shows
 * them as "From the document, not yet confirmed", and Confirm writes them through the one documents PATCH.
 *
 * What it suggests, and what it leaves alone:
 *   - type: only where the document names itself in its own words ("Bill of sale", "Invoice", "Plaintiff's Claim",
 *     "Notice of Settlement Conference"); otherwise nothing.
 *   - date (from the dates the caller read with findDates): the first whole date the text gives that has one reading (a date that could be read two ways is asked, never
 *     chosen: the list's own prompt). A message thread with several days suggests the range from its first day to its
 *     last (T1's texts, August 10 to September 10); any other document suggests one day.
 *   - people: only names the case already holds (the other party, the person's own name), where the text has them.
 *     A name the case does not hold is never suggested: this reader cannot tell a person from a street.
 *   - amount: only where the text gives exactly one dollar amount; several are listed, never chosen.
 *   - description: the line where the document names itself, as written ("BILL OF SALE", "Plaintiff's Claim, Ruiz
 *     Landscaping, July 20, 2026"); a document that names no type gets none.
 * It never says what a document proves or whether it helps (the panel's line: "Suggestions describe what a document is.
 * They never say whether it helps your case.").
 */
import type { ParsedDate } from "../case-system/dates";
import type { DocumentTypeId } from "./documentTypes";

export type DocumentSuggestion = {
  type: { id: DocumentTypeId; words: string } | null;
  date: { start: string; end: string | null; words: string } | null;
  people: string[];
  amount: { value: number; words: string } | null;
  /** Every dollar amount the text gives, as written (shown when there is more than one). */
  amountsSeen: string[];
  description: string | null;
};

/** Where to look for a document naming itself: its opening, where a title or a form's name is. */
const OPENING_CHARS = 600;

/**
 * A document naming itself, in order: the first that matches wins. Court papers first, because a court notice also says
 * "Small Claims Court" and a form, and a bill of sale can also say "receipt".
 */
const SELF_NAMES: readonly { id: DocumentTypeId; pattern: RegExp }[] = [
  { id: "court-notice", pattern: /\bnotice of (?:settlement conference|trial|hearing|motion|examination|garnishment hearing|default hearing)\b/i },
  { id: "proof-of-service", pattern: /\b(?:affidavit|certificate) of service\b/i },
  { id: "court-form", pattern: /\b(?:plaintiff's claim|defendant's claim|defence|statement of claim|statement of defence|form \d{1,2}[a-z](?:\.\d)?)\b/i },
  { id: "bill-of-sale", pattern: /\bbill of sale\b/i },
  { id: "invoice-receipt", pattern: /\b(?:invoice|receipt)\b/i },
  { id: "estimate-quote", pattern: /\b(?:estimate|quotation)\b/i },
  { id: "advertisement", pattern: /\b(?:for sale|asking price|listing|listed on)\b/i },
  { id: "bank-or-transfer-record", pattern: /\b(?:e-transfer|interac|bank statement|account statement)\b/i },
  { id: "insurance-document", pattern: /\b(?:insurance policy|policy number|claim number)\b/i },
  { id: "contract-agreement", pattern: /\b(?:agreement|contract)\b/i },
];

/** A message thread: several messages each with its own time or sender, the shape of a text or email export. */
const THREAD = /\b(?:from|to|sent|subject):\s/gi;
const TEXT_TIMES = /\b\d{1,2}:\d{2}\s?(?:a\.?m\.?|p\.?m\.?)/gi;

const AMOUNT = /\$\s?\d{1,3}(?:,\d{3})+(?:\.\d{2})?|\$\s?\d+(?:\.\d{2})?/g;

function typeOf(text: string): DocumentSuggestion["type"] {
  const opening = text.slice(0, OPENING_CHARS);
  for (const { id, pattern } of SELF_NAMES) {
    const found = pattern.exec(opening);
    if (found) return { id, words: found[0] };
  }
  return null;
}

function isThread(text: string): boolean {
  return (text.match(THREAD)?.length ?? 0) >= 3 || (text.match(TEXT_TIMES)?.length ?? 0) >= 3;
}

/** `found`: the dates the caller read from this text (the Documents route's findDates, the one reader of a document's dates). */
function dateOf(found: readonly ParsedDate[], thread: boolean): DocumentSuggestion["date"] {
  const days = found.filter((found) => !found.ambiguous && found.precision === "day");
  if (!days.length) return null;
  const first = days[0];
  if (!thread) return { start: first.iso, end: null, words: first.source };
  const sorted = [...days].sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));
  const start = sorted[0];
  const end = sorted[sorted.length - 1];
  return end.iso > start.iso ? { start: start.iso, end: end.iso, words: `${start.source} … ${end.source}` } : { start: start.iso, end: null, words: start.source };
}

function peopleIn(text: string, names: readonly string[]): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const name of names) {
    const clean = name.trim();
    if (clean.length < 3) continue;
    if (lower.includes(clean.toLowerCase()) && !found.some((held) => held.toLowerCase() === clean.toLowerCase())) found.push(clean);
  }
  return found;
}

function amountsIn(text: string): string[] {
  const seen: string[] = [];
  for (const match of text.match(AMOUNT) ?? []) {
    const words = match.replace(/\s/g, "");
    if (!seen.includes(words)) seen.push(words);
  }
  return seen;
}

/** The line where the document names itself (its title, or the line naming the form), when it is short enough to read as one. */
function descriptionOf(text: string, selfName: string | null): string | null {
  if (!selfName) return null;
  const line = text.slice(0, OPENING_CHARS).split(/\r?\n/).map((part) => part.trim()).find((part) => part.includes(selfName));
  return line && line.length <= 100 ? line : null;
}

export function suggestFromText(text: string | null | undefined, known: { names: readonly string[]; dates?: readonly ParsedDate[] } = { names: [] }): DocumentSuggestion | null {
  const body = (text ?? "").trim();
  if (!body) return null;
  const thread = isThread(body);
  // A thread that does not name itself is a message thread, shown with the first time or header it was read from.
  const threadWords = thread ? (body.match(TEXT_TIMES) ?? body.match(THREAD) ?? [null])[0] : null;
  const named = typeOf(body);
  const type = named ?? (threadWords ? { id: "email-or-text-message" as const, words: threadWords.trim() } : null);
  const amountsSeen = amountsIn(body);
  const only = amountsSeen.length === 1 ? Number(amountsSeen[0].replace(/[$,]/g, "")) : NaN;
  return {
    type,
    date: dateOf(known.dates ?? [], type?.id === "email-or-text-message" || thread),
    people: peopleIn(body, known.names),
    amount: Number.isFinite(only) ? { value: only, words: amountsSeen[0] } : null,
    amountsSeen,
    description: descriptionOf(body, named?.words ?? null),
  };
}

/** The panel's words for the suggestions (CaseWorkspace.tsx), kept here with the reader they describe. */
export const SUGGESTION_WORDS = {
  heading: "From the document, not yet confirmed",
  readFrom: "it says",
  type: "What it is",
  date: "Date",
  people: "People named",
  amount: "Amount",
  amountsSeen: "Amounts in it (choose one with Edit, if any is the document's amount)",
  description: "Description",
  confirmHint: "Confirm saves these with the details already set. Edit changes any of them first.",
} as const;

/** The edit form's labels for the details a suggestion can fill (CaseWorkspace.tsx). */
export const DETAIL_EDIT_WORDS = {
  people: "People named (separate names with commas)",
  amount: "Amount (in dollars)",
  description: "Description",
} as const;
