/**
 * WHICH OF THE PERSON'S EVIDENCE ITEMS AN UPLOAD MAY BE (site owner, decision 2 of 29 Dec 2026: "Suggest a checklist item per
 * upload from its type and words; the person confirms with one press; nothing is marked 'I have this' automatically").
 *
 * For one uploaded document (its name, the type the person confirmed, the notes they kept), the one evidence item of theirs
 * (results/evidenceCovers.ts, through scResults evidenceLinks) that the document fits:
 *   - one point for each word they share (longer than three letters, a plural's "s" off) and each number they share (three
 *     digits or more, not a year: "Invoice 1041" is not "Invoice 1052"); and
 *   - two points when the item's words name what the document's type is ("Photos of the damaged TV" for a photo; the type's
 *     words are evidenceRecord.ts TYPE_WORDS, the ones "Check my case file" reads).
 * Offered only when one item fits best with at least two points; two that fit as well, or none that fits enough, offer
 * nothing (never a guess). An item that already has a document is open only when its words name more than one of the type
 * ("Photos ...", "Texts ..."). A document already linked to an item is offered nothing; a court paper is never evidence (#841).
 *
 * A suggestion only: the Documents list shows it with "Use it", and only that press links the document (POST /api/cases/facts
 * `evidenceItems`, the change the item's own upload button sends). Pure. Reads no law and judges nothing (CLAUDE.md s. 3).
 */

import { TYPE_WORDS } from "./evidenceRecord";
import { COURT_PAPERS } from "../../case-workspace/documentSuggestions";
import type { DocumentTypeId } from "../../case-workspace/documentTypes";

export type UploadForMatch = { id: string; name: string | null; type: string | null; notes: string | null };
export type EvidenceItemForMatch = { item: string; elementId: string | null };

/** A court paper, and a decision the person uploaded (CLAUDE.md: never in their evidence), is never offered as evidence. */
const isCourtPaper = (type: string): boolean => COURT_PAPERS.has(type as DocumentTypeId) || type === "court-decision";

/** Words of no help in matching. */
const PLAIN = new Set(["from", "with", "that", "this", "their", "there", "about", "what", "when", "your", "have", "copy", "copie", "file", "page", "scan", "document", "including", "dated", "sent", "paid"]);

const singular = (word: string): string => word.replace(/(?<=[^s])s$/, "");
/** An item's or a document's words (singular) and numbers (commas off, years left out). */
function termsOf(text: string | null | undefined): Set<string> {
  const lower = (text ?? "").toLowerCase().replace(/[’']s(?![a-z])/g, "");
  const words = (lower.match(/[a-z][a-z-]+/g) ?? []).filter((word) => word.length > 3).map(singular).filter((word) => !PLAIN.has(word));
  const numbers = (lower.match(/\d[\d,]*\d/g) ?? []).map((number) => number.replace(/,/g, "")).filter((number) => number.length >= 3 && !/^(19|20)\d\d$/.test(number));
  return new Set([...words, ...numbers]);
}
/** The plural words of an item ("photos", "texts"), singular: the type words that let it hold more than one document. */
const pluralsOf = (item: string): Set<string> => new Set((item.toLowerCase().match(/[a-z][a-z-]+s(?![a-z])/g) ?? []).map(singular));

/**
 * What a document is matched by: the person's own name for it and its file name, never the name the list shows (Lane B's
 * regression of 30 Dec 2026, R79, production 53f99672c: every unnamed upload is shown as "Needs a name", that placeholder
 * was matched in place of "06 Demand letter and registered mail receipt Nov 2 2026.pdf", and no upload was offered an item).
 */
export function uploadForMatchOf(doc: { id: string; label: string | null; originalName: string; type: string | null; notes: string | null }): UploadForMatch {
  return { id: doc.id, name: [doc.label, doc.originalName].filter((words): words is string => Boolean(words?.trim())).join(" ") || null, type: doc.type, notes: doc.notes };
}

/** The evidence item an upload may be, or null (see the header). */
export function evidenceItemForUpload(doc: UploadForMatch, items: readonly EvidenceItemForMatch[], hasDocument: (item: string) => boolean, linked: boolean): EvidenceItemForMatch | null {
  if (linked || (doc.type && isCourtPaper(doc.type))) return null;
  const docTerms = new Set([...termsOf(doc.name), ...termsOf(doc.notes)]);
  const typeWords = new Set((doc.type ? TYPE_WORDS[doc.type] ?? [] : []).flatMap((words) => words.split(" ")).map(singular));
  const scored = items.flatMap((each) => {
    const itemTerms = termsOf(each.item);
    const namesType = [...itemTerms].some((term) => typeWords.has(term));
    if (hasDocument(each.item) && !(namesType && [...pluralsOf(each.item)].some((word) => typeWords.has(word)))) return [];
    let score = namesType ? 2 : 0;
    for (const term of itemTerms) if (docTerms.has(term)) score += 1;
    return [{ each, score }];
  }).sort((a, b) => b.score - a.score);
  const [best, next] = scored;
  if (!best || best.score < 2 || (next && next.score === best.score)) return null;
  return best.each;
}
