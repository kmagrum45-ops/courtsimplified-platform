/**
 * THE CASE'S EVIDENCE, ONE RECORD (site owner, round of 15 Dec 2026, A1; places list
 * docs/status/places/fix-evidence-one-record.md).
 *
 * What the person has to show their case, in one place: the documents saved to the case with the details they confirmed
 * (what it is, its date or range, its exhibit number; never its file name), the checklist items each one is linked to,
 * the items they said "I have this" for, and what they told us they have in their own words. Every feature that speaks
 * of evidence reads it here: "Check my case file" (caseReview.ts), the drafts (recordDrafts.ts), "Things to sort out" and
 * the Case file page. Before this, the review read only the typed evidence answer and said "No evidence is recorded in your
 * case file yet" beside five linked, dated, numbered documents (owner's Chrome test of 15 Dec 2026, T1 and T2), and the
 * Form 7A draft said "Evidence to review: Nothing listed yet".
 *
 * The record says what the person recorded, never what a document proves or whether it is enough (CLAUDE.md s. 3). Pure:
 * the documents come from the documents list the page or route already loads (`/api/workspace/organisation`, or the same
 * table row on the server, `evidenceDocumentOfRow`); a deleted document is not in that list, so it links nothing.
 */
import type { CaseFile } from "../caseFile/caseFile";
import { storySaysHeld } from "../results/evidenceCovers";
import { sentences } from "../sentences";
import { slotText } from "../caseFile/caseFile";
import { formatForCourt, MONTH_WORDS_EN, namesMonthWithoutYear, type DatePrecision } from "../dates";
import { documentDateWords, type DayFormat } from "../../case-workspace/documentDate";
import { documentTypeById } from "../../case-workspace/documentTypes";
import { exhibitLabel } from "../../case-workspace/exhibitNumbering";
import { dollarFiguresIn } from "../format/dollarFigures";
import { EVIDENCE_ITEMS_COPY, RESULTS_ELEMENT_COVERED_BY } from "../copy/flowCopy";
import { answersRuleOut } from "../caseFile/cpaQuestions";

/** One saved document, as the documents list gives it (organisation route `shape`). Only what the record needs. */
export type EvidenceDocumentIn = {
  id: string;
  label?: string | null;
  type?: string | null;
  date?: string | null;
  datePrecision?: DatePrecision | string | null;
  dateRangeEnd?: string | null;
  exhibitNumber?: number | null;
  exhibitSuffix?: string | null;
  amount?: number | string | null;
  /** The person's description of it (the details' "Description"), for its name when it has no label (A3). */
  notes?: string | null;
};

/** The same document from its table row (workspace_documents), for a route that reads the table itself. */
export function evidenceDocumentOfRow(row: { id: string; user_label?: string | null; user_type?: string | null; user_date?: string | null; user_date_precision?: string | null; user_date_end?: string | null; exhibit_number?: number | null; exhibit_suffix?: string | null; amount?: number | string | null; notes?: string | null }): EvidenceDocumentIn {
  return { id: row.id, label: row.user_label, type: row.user_type, date: row.user_date, datePrecision: row.user_date_precision, dateRangeEnd: row.user_date_end, exhibitNumber: row.exhibit_number, exhibitSuffix: row.exhibit_suffix, amount: row.amount, notes: row.notes ?? null };
}

export type EvidenceDocument = {
  id: string;
  /** What it is, in the person's words (their label), else its type's name; never the file name. */
  label: string;
  /** Whether the person gave it a name (their label or a description): false when its name is only its type's, or none. */
  named: boolean;
  /** The type's name ("Invoice or receipt"), when a type is set. */
  typeLabel: string | null;
  /** Its date or range in words ("September 9, 2026"), when set. */
  dateWords: string | null;
  /** The day it starts, for ordering and for the dates the case holds. */
  date: string | null;
  /** How exact its date is ("day", "month", "year"): only a day is compared with another day (the case check). */
  precision: DatePrecision;
  /** "1", "1A", when numbered. */
  exhibit: string | null;
  amount: number | null;
  /** The checklist items the person linked it to, by name. */
  linkedTo: string[];
};

export type EvidenceItem = {
  elementId: string;
  name: string;
  /** What the person said about it: "have" (I have this, or a document linked), "do-not-have", "not-sure" (A4), or not answered. */
  answer: "have" | "do-not-have" | "not-sure" | null;
  /** Its linked documents that still exist. */
  documentIds: string[];
};

export type EvidenceRecord = {
  documents: EvidenceDocument[];
  items: EvidenceItem[];
  /** What the person told us they have, in their own words (the "Evidence you have" fact), when answered: only the pieces
   *  they have (evidenceCovers.ts storySaysHeld). */
  told: string;
  /** The pieces of that fact the story only names (no words saying the person has them; site owner, 31 Dec 2026): listed
   *  under "From the evidence you listed:", never as held. */
  listed: string;
};

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/** The first sentence of the person's description, when it is short enough to name the document by; else "". */
function describedAs(notes: unknown): string {
  // The one sentence splitter (sentences.ts), never a second copy (shared behaviour guard).
  const first = (sentences(text(notes))[0] ?? "").trim().replace(/[.\s]+$/, "");
  return first.length <= 120 ? first : "";
}

/**
 * THE ONE NAME OF A DOCUMENT (owner's round of 18 Dec 2026, A3 and D5): the person's label; else the first sentence of
 * their description ("Contract with Grace Whitfield"); else its type's name; never its file name. Every screen, draft,
 * log entry and exhibit book that names a document calls this (or documentName, with its exhibit number).
 */
export function documentNameOf(doc: { label?: string | null; notes?: string | null; type?: string | null }): string {
  const typeLabel = doc.type ? documentTypeById(doc.type)?.label ?? null : null;
  return text(doc.label) || describedAs(doc.notes) || typeLabel || NEEDS_A_NAME;
}

/**
 * A document with no confirmed name or type (site owner, BIG TEST 1, Part 2, item 2: "If a document has no confirmed name or
 * type, the index shows "Needs a name" and "Check my case file" lists it"). The one wording, everywhere a name is shown.
 */
export const NEEDS_A_NAME = "Needs a name";

/**
 * EVERY DOCUMENT'S NAME, UNIQUE (site owner, BIG TEST 1, Part 2, item 2: "Two exhibits never show the same name; if they
 * would, add the date"): each document's one name (documentNameOf), and where two of the case's documents would share a
 * name, each of them with its date ("Photo (June 15, 2026)"). "Needs a name" is never made unique: it is a gap, not a name.
 * Computed over every document of the case, and the added date always in the court's words, so a name reads the same on
 * every screen and in every printed page. Keyed by document id.
 */
export function documentNamesOf(documents: readonly EvidenceDocumentIn[]): Map<string, string> {
  const base = new Map(documents.map((doc) => [doc.id, documentNameOf(doc)]));
  const count = new Map<string, number>();
  for (const name of base.values()) count.set(name.toLowerCase(), (count.get(name.toLowerCase()) ?? 0) + 1);
  return new Map(documents.map((doc) => {
    const name = base.get(doc.id)!;
    if (name === NEEDS_A_NAME || (count.get(name.toLowerCase()) ?? 0) < 2) return [doc.id, name];
    const precision = (doc.datePrecision === "month" || doc.datePrecision === "year" ? doc.datePrecision : "day") as DatePrecision;
    const day = documentDateWords(doc.date ?? null, precision, doc.dateRangeEnd ?? null, formatForCourt);
    return [doc.id, day ? `${name} (${day})` : name];
  }));
}

/** A document's name with its exhibit number, as every list writes it ("Exhibit 3: Emails with Grace"). */
export function documentName(doc: Pick<EvidenceDocument, "exhibit" | "label">): string {
  return `${doc.exhibit ? `Exhibit ${doc.exhibit}: ` : ""}${doc.label}`;
}

/** The checklist states the case holds (the one element map, caseFile.ts elementStates). */
function itemsOf(file: CaseFile, existing: ReadonlySet<string>): EvidenceItem[] {
  return Object.entries(file.elementStates ?? {}).flatMap(([elementId, raw]): EvidenceItem[] => {
    if (!raw || typeof raw !== "object") return [];
    const record = raw as { elementName?: unknown; state?: unknown; documentIds?: unknown; unsure?: unknown };
    const documentIds = Array.isArray(record.documentIds) ? record.documentIds.filter((id): id is string => typeof id === "string" && existing.has(id)) : [];
    const answer = record.state === "provided" ? "have" : record.state === "cannot-provide" ? (record.unsure === true ? "not-sure" : "do-not-have") : null;
    // An item the person's own "No" rules out, though pressed before it, is in no list, draft or review (answersRuleOut; B6).
    if (answersRuleOut(file, text(record.elementName) || "")) return [];
    return [{ elementId, name: text(record.elementName) || elementId, answer, documentIds }];
  });
}

/** The case's evidence record: its documents (in exhibit order, then by date), its checklist items and the person's words. */
export function evidenceRecordOf(file: CaseFile | null | undefined, documents: readonly EvidenceDocumentIn[] | null | undefined, format: DayFormat = formatForCourt): EvidenceRecord {
  const docs = documents ?? [];
  const existing = new Set(docs.map((doc) => doc.id));
  const items = file ? itemsOf(file, existing) : [];
  const names = documentNamesOf(docs);
  const shaped = docs.map((doc): EvidenceDocument => {
    const typeLabel = doc.type ? documentTypeById(doc.type)?.label ?? null : null;
    const precision = (doc.datePrecision === "month" || doc.datePrecision === "year" ? doc.datePrecision : "day") as DatePrecision;
    const amount = doc.amount === null || doc.amount === undefined || doc.amount === "" ? null : Number(doc.amount);
    return {
      id: doc.id,
      label: names.get(doc.id) ?? documentNameOf(doc),
      named: Boolean(text(doc.label) || describedAs(doc.notes)),
      typeLabel,
      dateWords: documentDateWords(doc.date ?? null, precision, doc.dateRangeEnd ?? null, format),
      date: doc.date ?? null,
      precision,
      exhibit: typeof doc.exhibitNumber === "number" ? exhibitLabel(doc.exhibitNumber, doc.exhibitSuffix ?? null) : null,
      amount: amount !== null && Number.isFinite(amount) ? amount : null,
      linkedTo: items.filter((item) => item.documentIds.includes(doc.id)).map((item) => item.name),
    };
  });
  // Numbered documents first, in exhibit order ("2" before "10", "1" before "1A"), then the rest by date; a plain comparison
  // (localeCompare put "~", the key of an unnumbered document, before the digits).
  const exhibitKey = (doc: EvidenceDocument) => (doc.exhibit ? doc.exhibit.replace(/^(\d+)/, (digits) => digits.padStart(6, "0")) : "~");
  const plain = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  shaped.sort((a, b) => plain(exhibitKey(a), exhibitKey(b)) || plain(a.date ?? "~", b.date ?? "~"));
  const evidence = file?.evidence;
  // Only the pieces the person has (results/evidenceCovers.ts storySaysHeld; site owner, 31 Dec 2026, story-proof rule 1) are
  // listed under "The evidence you said you have"; a piece the story only names is listed under "From the evidence you listed:".
  const pieces = evidence && evidence.state === "answered" ? slotText(evidence, (iso) => format(iso)).split(/;\s+/).filter(Boolean) : [];
  const story = file?.storyText || file?.savedStory || "";
  const told = pieces.filter((piece) => storySaysHeld(piece, story)).join("; ");
  const listed = pieces.filter((piece) => !storySaysHeld(piece, story)).join("; ");
  return { documents: shaped, items, told, listed };
}

/** Whether the case holds any evidence the person recorded: a document, an item they have, or their own words. */
export function hasRecordedEvidence(record: EvidenceRecord): boolean {
  return record.documents.length > 0 || record.items.some((item) => item.answer === "have") || Boolean(record.told) || Boolean(record.listed);
}

/** One line per document ("Exhibit 1: Bill of sale (Contract or agreement), August 15, 2026; linked to: ..."). */
export function documentLine(doc: EvidenceDocument): string {
  const kind = doc.typeLabel && doc.typeLabel !== doc.label ? ` (${doc.typeLabel})` : "";
  return `${documentName(doc)}${kind}${doc.dateWords ? `, ${doc.dateWords}` : ""}${doc.linkedTo.length ? `; linked to: ${doc.linkedTo.join("; ")}` : ""}`;
}

/**
 * The evidence as lines a draft lists: each document, then each item the person said they have with no document added yet,
 * then their own words. Empty when the case holds none.
 */
export function evidenceLines(record: EvidenceRecord): string[] {
  const haveWithout = record.items.filter((item) => item.answer === "have" && item.documentIds.length === 0).map((item) => `${item.name}: you said you have this (no document added yet)`);
  // What they said they have, one item a line, under the Documents page's own heading: never "In your words:", since the list is
  // often the story reading's (the owner's live tests of 27 Dec 2026, item 7), confirmed by the person on "Your case, together".
  const told = record.told.split(/;\s+/).map((item) => item.trim()).filter(Boolean).map((item) => `${item.charAt(0).toUpperCase()}${item.slice(1)}`);
  const listed = record.listed.split(/;\s+/).map((item) => item.trim()).filter(Boolean).map((item) => `${item.charAt(0).toUpperCase()}${item.slice(1)}`);
  return [...record.documents.map(documentLine), ...haveWithout, ...(told.length ? [`${EVIDENCE_ITEMS_COPY.heading}:`, ...told] : []), ...(listed.length ? [RESULTS_ELEMENT_COVERED_BY, ...listed] : [])];
}

/** Words that name a kind of document, by the type that holds it (what "the invoice" or "his texts" points at). Also read by
 * evidence/uploadSuggestion.ts (which evidence item an upload may be). */
export const TYPE_WORDS: Record<string, readonly string[]> = {
  "contract-agreement": ["contract", "agreement", "agreed", "signed", "bill of sale"],
  "invoice-receipt": ["invoice", "receipt", "bill", "charged", "cost"],
  "bank-or-transfer-record": ["e-transfer", "etransfer", "transfer", "bank", "cheque", "deposit"],
  "letter-demand-letter": ["letter", "demand"],
  "mail-or-courier-record": ["registered", "courier", "delivery", "delivered", "tracking"],
  "email-or-text-message": ["text", "texts", "texted", "message", "messages", "email", "emails", "emailed"],
  "photo-or-video": ["photo", "photos", "picture", "pictures", "video"],
  "estimate-quote": ["quote", "estimate"],
  "witness-statement": ["witness", "statement"],
  "insurance-document": ["insurance", "insurer"],
  "proof-of-service": ["served", "service"],
  "court-form": ["claim", "form"],
};
const FILLER = new Set(["about", "after", "again", "also", "back", "been", "before", "from", "have", "into", "just", "more", "much", "only", "over", "said", "says", "some", "than", "that", "their", "them", "then", "they", "this", "were", "what", "when", "which", "will", "with", "would", "your", "document"]);
const wordsOf = (value: string): string[] => value.toLowerCase().replace(/[^a-z0-9$\s-]/g, " ").split(/\s+/).filter((word) => word.length >= 4 && !FILLER.has(word));

/**
 * Whether a document the case holds already covers what this quote of the person's story mentions: its label, the items
 * it is linked to or its type name the same thing ("the bill of sale", "his texts"), or its amount is the quote's amount.
 * "Check my case file" never asks for a document for it then (A1: it asked for proof the linked documents show).
 */
export function documentCovers(record: EvidenceRecord, quote: string): boolean {
  const said = quote.toLowerCase();
  const saidWords = new Set(wordsOf(quote));
  // The quote's "$" figures, read by the one reader (format/dollarFigures.ts; test:amount-one-reader).
  const saidMoney = dollarFiguresIn(quote).map((figure) => figure.value);
  return record.documents.some((doc) => {
    if (doc.amount !== null && saidMoney.includes(doc.amount)) return true;
    const named = [doc.label, ...doc.linkedTo].flatMap(wordsOf);
    if (named.some((word) => saidWords.has(word))) return true;
    const typeId = Object.entries(TYPE_WORDS).find(([id]) => documentTypeById(id)?.label === doc.typeLabel)?.[0];
    return Boolean(typeId && TYPE_WORDS[typeId].some((word) => (word.includes(" ") ? said.includes(word) : saidWords.has(word) || said.split(/[^a-z-]+/).includes(word))));
  });
}

/**
 * Whether a rough date the person wrote ("in July", "July 2026") is already held as a day: a held day in the month it names
 * (and its year, when it names one). A month alone is read by the one date reader (dates.ts namesMonthWithoutYear, which
 * never reads "may" as a verb); a month and year is the held day's own month and year in words ("July 2026"), so no date
 * is read from the quote here (test:case-file-guard). "Check my case file" never asks for the exact date then (A1: T2's
 * "in July" with July 20, 2026 saved).
 */
export function roughDateHeld(quote: string, heldDays: readonly string[]): boolean {
  const said = quote.toLowerCase().replace(/,/g, " ").replace(/\s+/g, " ");
  return heldDays.some((day) => {
    const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(day);
    if (!m) return false;
    const month = Number(m[2]);
    return said.includes(`${MONTH_WORDS_EN[month - 1].toLowerCase()} ${m[1]}`) || namesMonthWithoutYear(quote, month);
  });
}
