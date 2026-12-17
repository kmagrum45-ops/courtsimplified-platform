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
 *   - type: only where the document names itself in its own words ("Bill of sale", "Invoice", "Demand letter", "Online
 *     classified ad", "Emails between …", "Notice of Settlement Conference"), or is a court paper giving a claim number
 *     (claimNumber.ts, which reads no side's word); otherwise nothing.
 *   - date (from the dates the caller read with findDates): the first whole date the text gives that has one reading (a date that could be read two ways is asked, never
 *     chosen: the list's own prompt). A message thread with several days suggests the range from its first day to its
 *     last (T1's texts, August 10 to September 10); any other document suggests one day.
 *   - people: only the names the case holds, both parties' (the caller passes the person's own name and the other
 *     party's: G1), where the text has them as whole words ("Lee" is not in "Fleet"). A name the case does not hold is never suggested: this reader cannot tell a person from a street.
 *   - amount: only where the text gives exactly one dollar amount, read by the one reader of dollar figures
 *     (format/dollarFigures.ts; "$4,500.00" and "$4500.00" are one amount); several are each offered for the person to
 *     pick (the panel), never chosen here.
 *   - description: the line where the document names itself, as written ("BILL OF SALE", "Plaintiff's Claim, Ruiz
 *     Landscaping, July 20, 2026"); a document that names no type gets none.
 *
 * Which documents get suggestions (suggestionsWanted): a read one the person has not yet saved any of the details the
 * suggestions fill beside the date (type, people, amount, description). Once they Confirm or Edit and save one, the
 * document offers nothing more, so a suggestion they cleared never comes back. A date answered on its own (the
 * two-readings question) or a new label is not that review, so the other suggestions stay.
 * Only the first SUGGESTION_SCAN_CHARS of a text are read (a list request must stay fast on a long scan).
 *
 * It never says what a document proves or whether it helps (the panel's line: "Suggestions describe what a document is.
 * They never say whether it helps your case.").
 */
import { claimNumberIn } from "../case-system/caseFile/claimNumber";
import type { ParsedDate } from "../case-system/dates";
import { dollarFiguresIn } from "../case-system/format/dollarFigures";
import type { DocumentTypeId } from "./documentTypes";

/** How much of a document's text the suggestions read: a title, a date and an amount sit near the start. */
export const SUGGESTION_SCAN_CHARS = 20_000;

/** The details a document holds, as the documents table stores them (only what decides whether to suggest). */
export type HeldDocumentDetails = {
  user_type: string | null;
  user_date: string | null;
  user_label: string | null;
  parties: readonly string[] | null;
  amount: string | number | null;
  notes: string | null;
};

/**
 * Whether a document gets suggestions: read, and the person has saved none of its type, people, amount or description
 * yet (review of 13 Dec 2026: a suggestion the person cleared came back on the next load, and every list read every
 * document's full text). The date and the label are left out: the two-readings date question and a rename each save one
 * on its own, and hid suggestions never confirmed (second review). The date suggestion itself is offered only while no
 * date is set (the route's suggestionFor).
 */
export function suggestionsWanted(row: HeldDocumentDetails, wasRead: boolean): boolean {
  if (!wasRead) return false;
  const reviewed = row.user_type || (row.parties ?? []).length > 0 || (row.amount !== null && row.amount !== "") || row.notes;
  return !reviewed;
}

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
  // "Defence" only as a title on its own line (Form 9A's heading); in a sentence it is a word, not the document's name.
  // A claim is known by its form number (every Small Claims form prints "Form 7A", "Form 10A"), never by role words: a
  // pattern over "plaintiff" or "defendant" is a side reading test:side-one-owner forbids (CI on #780, 13 Dec 2026).
  { id: "court-form", pattern: /\b(?:statement of claim|statement of defence|form \d{1,2}[a-z](?:\.\d)?)\b|^[ \t]*defence[ \t]*$/im },
  // Messages named as such in the title ("Emails between Grace Whitfield and Dana Ruiz": G1, C3), so their dates read as
  // a range like any other thread.
  { id: "email-or-text-message", pattern: /^[^\S\n]*(?:e-?mails?|text messages?|messages)\b(?=[^\n]{0,80}\b(?:between|with|from|to)\b)/im },
  { id: "bill-of-sale", pattern: /\bbill of sale\b/i },
  { id: "letter-demand-letter", pattern: /\bdemand letter\b|^[^\S\n]*(?:letter\b|dear\s)/im },
  { id: "invoice-receipt", pattern: /\b(?:invoice|receipt)\b/i },
  { id: "estimate-quote", pattern: /\b(?:estimate|quotation)\b/i },
  { id: "advertisement", pattern: /\b(?:advertisement|classified ad|online ad|for sale|asking price|listing|listed on)\b/i },
  { id: "bank-or-transfer-record", pattern: /\b(?:e-transfer|interac|bank statement|account statement)\b/i },
  { id: "insurance-document", pattern: /\b(?:insurance policy|policy number|claim number)\b/i },
  { id: "contract-agreement", pattern: /\b(?:agreement|contract)\b/i },
];

/** A message thread: several messages each with its own time or sender, the shape of a text or email export. */
const THREAD = /\b(?:from|to|sent|subject):\s/gi;
const TEXT_TIMES = /\b\d{1,2}:\d{2}\s?(?:a\.?m\.?|p\.?m\.?)/gi;

function typeOf(text: string): DocumentSuggestion["type"] {
  const opening = text.slice(0, OPENING_CHARS);
  // A court paper that gives a claim number is a court form, read by the claim number's one reader (claimNumber.ts), which
  // reads no side's word (C1 "Plaintiff's claim", C6 "Defence filed by …": G1). A court notice is matched before it.
  const courtNumber = claimNumberIn(opening)[0];
  for (const { id, pattern } of SELF_NAMES) {
    const found = pattern.exec(opening);
    if (found) return { id, words: found[0].trim() };
    if (id === "court-form" && courtNumber) return { id, words: courtNumber.words };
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

/** Whether the text writes a name as whole words: "Lee" is in "Paid to Lee." but not in "Fleet invoice". */
function writesName(text: string, name: string): boolean {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "iu").test(text);
}

function peopleIn(text: string, names: readonly string[]): string[] {
  const found: string[] = [];
  for (const name of names) {
    const clean = name.trim();
    if (clean.length < 3) continue;
    if (writesName(text, clean) && !found.some((held) => held.toLowerCase() === clean.toLowerCase())) found.push(clean);
  }
  return found;
}

/** Every dollar amount the text gives, by value, once each, as first written (the one reader, dollarFigures.ts). */
function amountsIn(text: string): { text: string; value: number }[] {
  const seen: { text: string; value: number }[] = [];
  for (const figure of dollarFiguresIn(text)) {
    if (!seen.some((held) => held.value === figure.value)) seen.push({ text: figure.text.replace(/\s/g, ""), value: figure.value });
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
  const body = (text ?? "").slice(0, SUGGESTION_SCAN_CHARS).trim();
  if (!body) return null;
  const thread = isThread(body);
  // A thread that does not name itself is a message thread, shown with the first time or header it was read from.
  const threadWords = thread ? (body.match(TEXT_TIMES) ?? body.match(THREAD) ?? [null])[0] : null;
  const named = typeOf(body);
  const type = named ?? (threadWords ? { id: "email-or-text-message" as const, words: threadWords.trim() } : null);
  const amounts = amountsIn(body);
  return {
    type,
    date: dateOf(known.dates ?? [], type?.id === "email-or-text-message" || thread),
    people: peopleIn(body, known.names),
    amount: amounts.length === 1 ? { value: amounts[0].value, words: amounts[0].text } : null,
    amountsSeen: amounts.map((amount) => amount.text),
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
  amountsSeen: "Amounts in it (choose the one that is the document's amount, if any)",
  amountChosen: "Chosen",
  description: "Description",
  confirmHint: "Confirm saves these with the details already set. Edit changes any of them first.",
} as const;

/** The edit form's labels for the details a suggestion can fill (CaseWorkspace.tsx). */
export const DETAIL_EDIT_WORDS = {
  people: "People named (separate names with commas)",
  amount: "Amount (in dollars)",
  amountNotRead: "Write the amount as a number, like 4500 or $4,500.00.",
  description: "Description",
} as const;
