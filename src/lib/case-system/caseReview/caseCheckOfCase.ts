/**
 * THE CASE CHECK OF A SAVED CASE (BIG TEST 1, item 3), server side: the case's saved documents, read once, and its recorded
 * events (read by the route through serverAuth.ts getAuthenticatedOwnedCaseEvents, the one owned read), and caseCheckOf from
 * its record. Used by the review route, for "Check my case file" and (with checkOnly) the Forms tab's
 * "Missing information" and "To check before filing" and the case page's "Things to sort out", so all read the same documents,
 * events and forms the same way.
 *
 * The step's forms are filled from the case exactly as the Forms tab fills them (FillFromCase.tsx useCaseFill: formContextOf
 * over the saved checkpoint), so a blank box here is the blank box on the filled form.
 */
import { confirmedEvidenceItems, storySaysHeld, uploadableEvidenceOf } from "../results/evidenceCovers";
import { evidenceItemKey, heldEvidenceItemLinks } from "../evidence/evidenceItemLinks";
import { createClient } from "@supabase/supabase-js";
import { evidenceDocumentOfRow, evidenceRecordOf, type EvidenceDocumentIn } from "../evidence/evidenceRecord";
import { COURT_DECISION_TYPE } from "../../case-workspace/courtDecisionStore";
import { caseFileOfMaster } from "../caseFile/caseFileOfMaster";
import { evidenceExampleOf, evidenceUploadButtonOf, scResults } from "../results/scResults";
import { formContextOf } from "../forms/formContext";
import { readCheckpoint } from "../intakeCheckpoint";
import type { CaseReviewFinding } from "./caseReview";
import { caseCheckOf, type CaseCheck } from "./caseCheck";
import type { CaseEventRow } from "../events/caseEventAdapter";
import { stepLimitationOf } from "../caseFile/stepDeadlines";
import { stepOfCase } from "../caseStep";
import { courtPathAsPathway } from "../casePosition";

/**
 * The case's saved documents with the details the person confirmed, as the documents list reads them (the same table, the
 * same filters). A court decision downloaded from CanLII is not the person's evidence and is left out, as every other view
 * leaves it out. With no database configured, or on a read error, none: the check still runs on the rest of the record.
 */
export async function caseDocuments(userId: string, caseId: string): Promise<EvidenceDocumentIn[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return [];
  // A service-role client bypasses RLS: the two .eq() clauses are what scope this read to the caller's own case.
  const { data, error } = await createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    .from("workspace_documents")
    .select("id,user_type,user_date,user_date_precision,user_date_end,user_label,exhibit_number,exhibit_suffix,amount,notes")
    .eq("user_id", userId)
    .eq("case_id", caseId)
    .is("deleted_at", null);
  // Anything but a list of rows (an error, a stand-in's single object) gives none: the check never fails on its documents.
  if (error || !Array.isArray(data)) return [];
  return data.filter((row) => row.user_type !== COURT_DECISION_TYPE).map(evidenceDocumentOfRow);
}

/** Form numbers a page may send: a few short form numbers ("7A", "9A", "13A", "8"), nothing else. */
export function formNumbersOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && /^[0-9A-Za-z.]{1,6}$/.test(item)).slice(0, 12);
}

/**
 * The check of one saved case: its record, its documents, its recorded events, the step's forms (their numbers, from the page)
 * and the record's own findings (caseReview.ts deterministicFindings over the route's confirmed record). Pure.
 */
export function caseCheckOfCase(caseId: string, master: unknown, courtPath: string | null, documents: readonly EvidenceDocumentIn[], formNumbers: readonly string[], findings: readonly CaseReviewFinding[], events: readonly CaseEventRow[] = []): CaseCheck {
  const held = (master && typeof master === "object" ? master : {}) as Record<string, unknown>;
  const file = caseFileOfMaster(held, courtPath);
  const court = courtPath ?? "";
  const ctx = court === "small-claims" || court === "civil" || court === "family" ? formContextOf(readCheckpoint(held.intakeCheckpoint, court, caseId), held) : null;
  const stepId = stepOfCase(held, courtPathAsPathway(courtPath));
  // The kind's checklist for the current step and side, as the Overview shows it (ResultsBlocks: the elements and the points to
  // raise): the preparation bar's (a) (site owner, 22 Dec 2026, item 9). Small Claims only, as the checklist is: Civil and Family
  // have no Overview checklist yet, so there the checklist answers the case holds stand for it, as before.
  const results = court === "small-claims" ? scResults(file, undefined, undefined, stepId || null) : null;
  // An "If ..." item is never counted until the person records "I have this" (pressed, or a document linked): site owner, 29 Dec
  // 2026, decision 1 (applicability/eventItems.ts). Before that it is not on the bar and not in "Still to do".
  const checklist = results ? [...results.elements, ...results.raise].filter((line) => !line.conditional || line.recorded === "have").map((line) => ({ elementId: line.elementId, name: line.name })) : undefined;
  // Each piece of evidence the person confirmed, with the files uploaded for it that the case still holds (item 5 of 25 Dec 2026).
  const existing = new Set(documents.map((doc) => doc.id));
  const uploads = heldEvidenceItemLinks(file.evidenceItemLinks);
  // A witness the person listed as evidence is not a thing to upload (evidenceCovers.ts uploadableEvidenceOf): not counted.
  // Every piece the person confirmed counts, linked to a checklist line or not, for both sides (the owner's live test of S3,
  // 27 Dec 2026, item 5 (d): "the same rule as for the person suing (evidence counts only with an upload linked)"; S3's kind has
  // no checklist links, so its wind warning, arborist's assessment and inspection were never counted and the bar read 29 of 32
  // with nothing uploaded). One linked to no line counts on its own (caseCheck.ts itemsFor(null)).
  const linked = results?.evidenceLinks ?? [];
  const linkedItems = new Set(linked.map(({ item }) => item));
  const pieces: { item: string; elementId: string | null }[] = [...linked, ...confirmedEvidenceItems(file).filter((item) => !linkedItems.has(item)).map((item) => ({ item, elementId: null }))];
  const papers = new Set(uploadableEvidenceOf(pieces.map(({ item }) => item), file));
  // Whether the person has each piece (evidenceCovers.ts storySaysHeld; site owner, 31 Dec 2026, story-proof rule 1): only then
  // "you said you have this"; a piece the story only names is still to gather, in the words for that.
  const story = file.storyText || file.savedStory || "";
  const evidenceItems = pieces.filter(({ item }) => papers.has(item)).map(({ item, elementId }) => ({ item, elementId, held: storySaysHeld(item, story), documentIds: (uploads[evidenceItemKey(item)]?.documentIds ?? []).filter((id) => existing.has(id)) }));
  return caseCheckOf({
    file,
    evidence: evidenceRecordOf(file, documents),
    forms: { ctx, court, numbers: formNumbers },
    findings,
    events,
    // The step's limitation deadline, counted (or not) from confirmed dates, as the Overview's step card counts it.
    limitation: stepLimitationOf(held, courtPath, stepId),
    // The document each checklist item's "Upload your …" names, from the kind's evidence examples as page 2 shows them.
    evidenceExample: (elementId) => evidenceExampleOf(file, elementId),
    evidenceUploadButton: (elementId) => evidenceUploadButtonOf(file, elementId),
    checklist,
    evidenceItems,
  });
}
