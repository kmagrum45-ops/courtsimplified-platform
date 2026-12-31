/**
 * EACH PIECE OF EVIDENCE THE PERSON SAID THEY HAVE: THE CHECKLIST ITEM THEY MOVED IT TO, AND THE FILES UPLOADED FOR IT (the
 * owner's live test of T5 on d44bf9b7, 25 Dec 2026, items 4 and 5: "link each piece of confirmed evidence to the item it
 * proves by what it is ... The person can move a link"; "an evidence item counts as done only when a document is uploaded
 * and linked").
 *
 * Held in the intake's `flow` section as `evidenceItems`, by the item's key (evidenceItemKey: its words, lower case, spaces
 * made single), each `{ element?, documentIds? }`:
 *   element      the checklist item the person moved it to (an element id), or "" for "not for a checklist item"; absent
 *                while the person has not moved it (the code's match stands: results/evidenceCovers.ts evidenceLinksOf).
 *   documentIds  the files uploaded for it on the Documents page (EvidenceItems.tsx), each a document id.
 * Written only by POST /api/cases/facts (`evidenceItems`), through flowWithEvidenceItems. Never asked; not a fact value.
 * A file uploaded for an item may also name the checklist item it is linked to (`linkTo`): the file is then added to that
 * item's documents in the element map, through the one writer (documentLinks.ts flowWithDocumentLinks), beside the ones it
 * already holds (elementLinksOf), so the checklist and the preparation bar see it as uploaded and linked (item 5).
 * A move names where the link was (`from`) and, unless it is to none, where it goes (`linkTo`): the files already uploaded
 * for the item are taken off the old checklist item and added to the new one (the owner's decision 3 on #946, 25 Dec 2026:
 * "Moving an evidence link moves any file already uploaded for it to the new part").
 * Pure: no React, no network.
 */
import type { DocumentLink } from "./documentLinks";

export type EvidenceItemLink = { element?: string; documentIds?: string[] };
export type EvidenceItemLinks = Record<string, EvidenceItemLink>;
/**
 * One change the person made: the item, and the checklist item it moves to ("" for none) and/or a file uploaded for it, with
 * the checklist item that file is linked to (the item's link as the Documents page shows it).
 */
export type ElementRef = { elementId: string; elementName: string };
export type EvidenceItemChange = { item: string; element?: string; documentId?: string; linkTo?: ElementRef; from?: ElementRef };

const MAX_CHANGES = 60;
const MAX_ITEM = 400;
const MAX_ELEMENT = 200;
const MAX_DOCUMENTS = 200;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** An item's key: its words, lower case, spaces made single, a final stop taken off. */
export const evidenceItemKey = (item: string): string => item.trim().replace(/\s+/g, " ").replace(/[.]$/, "").toLowerCase();

/**
 * The `evidenceItems` of a request, checked: at most 60 changes, each an item (non-empty text, at most 400 characters) with an
 * element id (at most 200 characters; "" for none) and/or a document id (a UUID). Absent: none. Anything else is refused.
 */
export function readEvidenceItemChanges(body: Record<string, unknown>): { ok: true; changes: EvidenceItemChange[] } | { ok: false; error: string } {
  const raw = body.evidenceItems;
  if (raw === undefined) return { ok: true, changes: [] };
  const refused = { ok: false as const, error: "The evidence links could not be saved: they are not well formed." };
  if (!Array.isArray(raw) || raw.length > MAX_CHANGES) return refused;
  const changes: EvidenceItemChange[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") return refused;
    const { item, element, documentId, linkTo, from } = entry as Record<string, unknown>;
    if (typeof item !== "string" || !item.trim() || item.length > MAX_ITEM) return refused;
    if (element !== undefined && (typeof element !== "string" || element.length > MAX_ELEMENT)) return refused;
    if (documentId !== undefined && (typeof documentId !== "string" || !UUID.test(documentId))) return refused;
    if (element === undefined && documentId === undefined) return refused;
    // An upload's checklist item, or a move's new one: for an upload, or a move to an item (never to none).
    if (linkTo !== undefined && documentId === undefined && !(typeof element === "string" && element)) return refused;
    const target = linkTo === undefined ? undefined : elementRefOf(linkTo);
    if (linkTo !== undefined && !target) return refused;
    // A move to an item names that item: its files follow it.
    if (typeof element === "string" && element && documentId === undefined && target && target.elementId !== element) return refused;
    // A move's old checklist item: only on a move.
    if (from !== undefined && element === undefined) return refused;
    const source = from === undefined ? undefined : elementRefOf(from);
    if (from !== undefined && !source) return refused;
    changes.push({ item: item.trim(), ...(element !== undefined ? { element } : {}), ...(documentId !== undefined ? { documentId } : {}), ...(target ? { linkTo: target } : {}), ...(source ? { from: source } : {}) });
  }
  return { ok: true, changes };
}

/** A checklist item named in a request: an element id (at most 200 characters) and its name (at most 300); null otherwise. */
function elementRefOf(value: unknown): ElementRef | null {
  if (!value || typeof value !== "object") return null;
  const { elementId, elementName } = value as Record<string, unknown>;
  if (typeof elementId !== "string" || !elementId.trim() || elementId.length > MAX_ELEMENT) return null;
  if (typeof elementName !== "string" || !elementName.trim() || elementName.length > 300) return null;
  return { elementId, elementName: elementName.trim() };
}

/** The links as held (a case file's `evidenceItemLinks`, or the flow section's `evidenceItems`), well formed only. */
export function heldEvidenceItemLinks(value: unknown): EvidenceItemLinks {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: EvidenceItemLinks = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const { element, documentIds } = entry as Record<string, unknown>;
    const ids = Array.isArray(documentIds) ? documentIds.filter((id): id is string => typeof id === "string" && UUID.test(id)).slice(0, MAX_DOCUMENTS) : [];
    out[key] = { ...(typeof element === "string" ? { element } : {}), ...(ids.length ? { documentIds: ids } : {}) };
  }
  return out;
}

/** The intake's `flow` section with the changes applied, as saved JSON (POST /api/cases/facts). */
export function flowWithEvidenceItems(flow: unknown, changes: readonly EvidenceItemChange[]): Record<string, unknown> {
  const section = flow && typeof flow === "object" && !Array.isArray(flow) ? { ...(flow as Record<string, unknown>) } : {};
  const links = heldEvidenceItemLinks(section.evidenceItems);
  for (const change of changes) {
    const key = evidenceItemKey(change.item);
    const held = links[key] ?? {};
    const documentIds = change.documentId ? [...new Set([...(held.documentIds ?? []), change.documentId])].slice(0, MAX_DOCUMENTS) : held.documentIds;
    const element = change.element !== undefined ? change.element : held.element;
    links[key] = { ...(element !== undefined ? { element } : {}), ...(documentIds?.length ? { documentIds } : {}) };
  }
  section.evidenceItems = JSON.parse(JSON.stringify(links)) as unknown;
  return section;
}

/**
 * The element map's links the changes make, each the whole list of documents for one checklist item (documentLinks.ts
 * DocumentLink), from the map as held:
 *   an upload with a `linkTo`: the new file added to that item;
 *   a move with a `from`: the files the piece of evidence holds (its `documentIds` in `evidenceItems`) taken off the old item,
 *   and added to the new one (`linkTo`) unless the move is to none.
 * Changes are applied in order over the same lists, so an upload and a move in one request agree.
 */
export function elementLinksOf(flow: unknown, changes: readonly EvidenceItemChange[]): DocumentLink[] {
  const section = flow && typeof flow === "object" && !Array.isArray(flow) ? (flow as Record<string, unknown>) : {};
  const states = section.elementStates && typeof section.elementStates === "object" && !Array.isArray(section.elementStates) ? (section.elementStates as Record<string, { documentIds?: unknown }>) : {};
  const items = heldEvidenceItemLinks(section.evidenceItems);
  const out = new Map<string, DocumentLink>();
  const listOf = (ref: ElementRef): DocumentLink => {
    const held = out.get(ref.elementId);
    if (held) return held;
    const ids = Array.isArray(states[ref.elementId]?.documentIds) ? (states[ref.elementId].documentIds as unknown[]).filter((id): id is string => typeof id === "string") : [];
    const fresh = { elementId: ref.elementId, elementName: ref.elementName, documentIds: ids };
    out.set(ref.elementId, fresh);
    return fresh;
  };
  const uploaded = new Map<string, string[]>();
  for (const change of changes) {
    const key = evidenceItemKey(change.item);
    if (change.documentId) uploaded.set(key, [...(uploaded.get(key) ?? []), change.documentId]);
    if (change.documentId && change.linkTo) {
      const list = listOf(change.linkTo);
      list.documentIds = [...new Set([...list.documentIds, change.documentId])].slice(0, MAX_DOCUMENTS);
      continue;
    }
    if (change.element === undefined || change.documentId) continue;
    const documents = [...new Set([...(items[key]?.documentIds ?? []), ...(uploaded.get(key) ?? [])])];
    if (!documents.length) continue;
    if (change.from && change.from.elementId !== change.linkTo?.elementId) {
      const old = listOf(change.from);
      old.documentIds = old.documentIds.filter((id) => !documents.includes(id));
    }
    if (change.linkTo) {
      const next = listOf(change.linkTo);
      next.documentIds = [...new Set([...next.documentIds, ...documents])].slice(0, MAX_DOCUMENTS);
    }
  }
  return [...out.values()];
}
