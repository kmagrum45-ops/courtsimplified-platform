/**
 * A DOCUMENT'S LINKS TO CHECKLIST ITEMS, SAVED FROM A CASE PAGE (round of 15 Dec 2026, G4: "evidence links can be set in
 * each document's own details").
 *
 * A link is kept in one place, the case file's element map (`flow.elementStates[elementId].documentIds`), and written by
 * one function, `recordLinkedDocuments` (intake/depth/elementStateMap.ts). A case page has no intake, so the Overview's
 * checklist (ResultsBlocks.tsx saveLinks) and the document's details panel send the change to POST /api/cases/facts, which
 * applies it here, with the same two functions, to the same map (caseFile/factSave.ts saveFactWrites); a checklist answer
 * goes the same way (evidence/elementAnswers.ts).
 *
 * Pure: no AI, no network, no database.
 */
import { recordLinkedDocuments, withElements, type ElementStateMap } from "../intake/depth/elementStateMap";

/** One checklist item's documents, as the person left them (the whole list for that item, not a difference). */
export type DocumentLink = { elementId: string; elementName: string; documentIds: string[] };

const MAX_LINKS = 60;
const MAX_DOCUMENTS = 200;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The `links` of a request, checked: an array of at most 60 items, each an element id and name (non-empty text, at most
 * 200 and 300 characters) and at most 200 document ids, each a UUID. Absent: none. Anything else is refused.
 */
export function readDocumentLinks(body: Record<string, unknown>): { ok: true; links: DocumentLink[] } | { ok: false; error: string } {
  const raw = body.links;
  if (raw === undefined) return { ok: true, links: [] };
  const refused = { ok: false as const, error: "The document links could not be saved: they are not well formed." };
  if (!Array.isArray(raw) || raw.length > MAX_LINKS) return refused;
  const links: DocumentLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") return refused;
    const { elementId, elementName, documentIds } = item as Record<string, unknown>;
    if (typeof elementId !== "string" || !elementId.trim() || elementId.length > 200) return refused;
    if (typeof elementName !== "string" || !elementName.trim() || elementName.length > 300) return refused;
    if (!Array.isArray(documentIds) || documentIds.length > MAX_DOCUMENTS || !documentIds.every((id) => typeof id === "string" && UUID.test(id))) return refused;
    links.push({ elementId, elementName: elementName.trim(), documentIds: [...new Set(documentIds as string[])] });
  }
  return { ok: true, links };
}

/** Every document id the links name, once (the route checks each is the person's own, in the case). */
export function linkedDocumentIds(links: readonly DocumentLink[]): string[] {
  return [...new Set(links.flatMap((link) => link.documentIds))];
}

/** The intake's `flow` section with the links applied by the one writer, an item the map does not hold yet added first. */
export function flowWithDocumentLinks(flow: unknown, links: readonly DocumentLink[]): Record<string, unknown> {
  const section = flow && typeof flow === "object" && !Array.isArray(flow) ? (flow as Record<string, unknown>) : {};
  const held = section.elementStates && typeof section.elementStates === "object" && !Array.isArray(section.elementStates) ? (section.elementStates as ElementStateMap) : {};
  let map = withElements(held, links.map((link) => ({ id: link.elementId, name: link.elementName })));
  for (const link of links) map = recordLinkedDocuments(map, { elementId: link.elementId, documentIds: link.documentIds });
  // As saved JSON, as the results page's save is (caseWrite.ts): the writer leaves cleared fields `undefined`, which the
  // checkpoint's own check refuses (intakeCheckpoint.ts safeJson).
  return { ...section, elementStates: JSON.parse(JSON.stringify(map)) as ElementStateMap };
}

/**
 * A document's links after the person's ticks in its details: for each item whose tick changed, the item's links still
 * pointing at a document the case holds (`current`, scResults linkedNow), with this document added or taken out.
 * Unchanged items are not sent.
 */
export function linksForDocument(
  documentId: string,
  items: readonly { elementId: string; elementName: string; current: readonly string[] }[],
  ticked: ReadonlySet<string>,
): DocumentLink[] {
  return items.flatMap((item) => {
    const had = item.current.includes(documentId);
    const has = ticked.has(item.elementId);
    if (had === has) return [];
    const documentIds = has ? [...item.current, documentId] : item.current.filter((id) => id !== documentId);
    return [{ elementId: item.elementId, elementName: item.elementName, documentIds }];
  });
}
