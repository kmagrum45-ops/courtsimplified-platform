/**
 * THE SERVER'S SAVE OF FACT WRITES THROUGH THE ONE CASE-RECORD SAVE (case core G0; CASE_CORE_DESIGN.md §12).
 *
 * Used by POST /api/cases/facts, and by test:fact-rails with a stand-in database client. It re-reads the
 * row, applies the writes to what it read (factRecord.ts applyFactWrites: seq = highest stored + 1, the
 * server's time), and writes only if `updated_at` is unchanged; when another save landed first it reads
 * the new row and applies the writes again on top (updateCaseRecord.ts updateMasterResult). Every write in
 * a request was a conflict: nothing is written, and the conflicts are returned.
 *
 * No AI, no network of its own: it uses the caller's database client (the person's own token in the route).
 */
import { applyFactWrites, type FactConflict, type FactId, type FactRecords, type FactWrite, type FactWriteResult } from "./factRecord";
import { updateMasterResult, type CaseRecordClient, type UpdateResult } from "../updateCaseRecord";
import { factOfField } from "./fieldFacts";
import { bringsTheCase, CLAIM_KIND_QUESTION, givenElsewhere, POSITION_PLACE, STEP_DATE_NEVER_REPLACES } from "./caseFile";
import { caseFileOfMaster } from "./caseFileOfMaster";
import { readCheckpoint, type IntakeCourt } from "../intakeCheckpoint";
import { CASE_FILE_SECTION } from "./caseFile";
import { OFFER_UNSURE_PLACE, sectionWithOfferChoices, type OfferChoice } from "./offerChoice";
import { PARTIES_SEQ, sectionWithSavedParties } from "./serverFacts";
import type { PartiesRecord } from "../parties/parties";
import { partiesTitle } from "./caseTitleOf";
import { flowWithDocumentLinks, type DocumentLink } from "../evidence/documentLinks";
import { flowWithElementAnswers, type ElementAnswer } from "../evidence/elementAnswers";
import { flowWithOfferedDraft, flowWithReasonsDraft, type ReasonsDraft } from "../forms/reasonsDraft";
import { flowWithEvidenceItems, elementLinksOf, type EvidenceItemChange } from "../evidence/evidenceItemLinks";

const NOTHING_TO_SAVE = "nothing-to-save";

export type FactSaveOutcome =
  | { ok: true; saved: { fact: FactId; seq: number; at: string }[]; conflicts: FactConflict[]; facts: FactRecords; parties?: { record: PartiesRecord; seq: number } }
  | { ok: false; reason: "no-intake-checkpoint" | "rejected" | "not-found" | "conflict" | "error"; error?: string };

export async function saveFactWrites(
  client: CaseRecordClient,
  ids: { caseId: string; userId: string; court: IntakeCourt },
  writes: readonly FactWrite[],
  clock: () => Date = () => new Date(),
  /** The person's choices on offers (offerChoice.ts), kept in the same save. */
  offers: readonly { key: string; choice: OfferChoice }[] = [],
  /** The Parties record the tab sent (checked by the route, parties.ts readParties): saved with the next number (serverFacts.ts). */
  parties?: PartiesRecord,
  /** A document's links to checklist items, from its details on a case page (evidence/documentLinks.ts; G4). */
  links: readonly DocumentLink[] = [],
  /** A checklist item's answer, from the Overview's checklist (evidence/elementAnswers.ts; fix list of 22 Dec 2026, items 2 and 3). */
  answers: readonly ElementAnswer[] = [],
  /** The drafted reasons the person chose for Form 7A or 9A (forms/reasonsDraft.ts; A1b), or null to go back to their own words; undefined leaves it. */
  reasonsDraft?: ReasonsDraft | null,
  /** A piece of evidence moved to a checklist item, or a file uploaded for it (evidence/evidenceItemLinks.ts; owner's round of 25 Dec 2026, items 4 and 5). */
  evidenceItems: readonly EvidenceItemChange[] = [],
  /** The drafted reasons offered to the person, keyed, saved so the same record is drafted once (forms/reasonsDraft.ts flowWithOfferedDraft; decision 2 on #946). */
  offeredDraft?: ReasonsDraft,
): Promise<FactSaveOutcome> {
  let partiesSeq: number | null = null;
  // The change runs once per attempt; the last attempt's result is the one written.
  let last: FactWriteResult | null = null;
  const saved = await updateMasterResult(client, { caseId: ids.caseId, userId: ids.userId, courtPath: ids.court }, (master) => {
    // An offer's "I'm not sure" never takes an answer away (site owner, 14 Nov 2026, decision B; offerChoice.ts
    // answeredIn): dropped for a fact this row's case file holds answered, whoever sent it.
    const held = writes.some((write) => write.state === "unsure" && write.question?.startsWith(`${OFFER_UNSURE_PLACE}:`)) ? caseFileOfMaster(master, ids.court) : null;
    const kept = held ? writes.filter((write) => !(write.state === "unsure" && write.question?.startsWith(`${OFFER_UNSURE_PLACE}:`) && held[write.fact as keyof typeof held] && (held[write.fact as keyof typeof held] as { state?: string }).state === "answered")) : writes;
    last = applyFactWrites(master, ids.court, ids.caseId, kept, clock());
    if (!last.ok) return { reject: last.reject };
    const drafted = reasonsDraft !== undefined;
    if (offers.length || parties || links.length || answers.length || drafted || evidenceItems.length || offeredDraft) {
      const checkpoint = readCheckpoint(last.master.intakeCheckpoint, ids.court, ids.caseId);
      if (!checkpoint) return { reject: "no-intake-checkpoint" };
      let section: unknown = checkpoint.sections[CASE_FILE_SECTION];
      if (offers.length) section = sectionWithOfferChoices(section, offers);
      if (parties) { section = sectionWithSavedParties(section, parties); partiesSeq = (section as Record<string, unknown>)[PARTIES_SEQ] as number; }
      // The links go to the case file's element map, through the one writer (recordLinkedDocuments), as the results page's do.
      // The checklist's answers to the same map, through the one writer (elementAnswers.ts withElementAnswer).
      // The drafted reasons the person chose, to the same section, by their one writer (reasonsDraft.ts flowWithReasonsDraft).
      // A piece of evidence's checklist item and files, to the same section, by their one writer (evidenceItemLinks.ts).
      // A file uploaded for a piece of evidence joins its checklist item's documents the same way, and a moved piece's files move
      // with it (evidenceItemLinks.ts elementLinksOf; the owner's decision 3 on #946).
      const uploaded = elementLinksOf(checkpoint.sections.flow, evidenceItems);
      const allLinks = [...links.filter((link) => !uploaded.some((each) => each.elementId === link.elementId)), ...uploaded];
      const linkedFlow = allLinks.length ? flowWithDocumentLinks(checkpoint.sections.flow, allLinks) : checkpoint.sections.flow;
      const answeredFlow = answers.length ? flowWithElementAnswers(linkedFlow, answers) : (linkedFlow as Record<string, unknown>);
      const chosenFlow = drafted ? flowWithReasonsDraft(answeredFlow, reasonsDraft ?? null) : answeredFlow;
      const draftedFlow = offeredDraft ? flowWithOfferedDraft(chosenFlow, offeredDraft) : chosenFlow;
      const flow = links.length || answers.length || drafted || evidenceItems.length || offeredDraft ? { flow: evidenceItems.length ? flowWithEvidenceItems(draftedFlow, evidenceItems) : draftedFlow } : {};
      // The case file's own section is written only when an offer choice or a Parties record changed it (links alone leave it).
      const caseFileSection = offers.length || parties ? { [CASE_FILE_SECTION]: section as Record<string, unknown> } : {};
      const next = { ...checkpoint, sections: { ...checkpoint.sections, ...caseFileSection, ...flow } };
      if (!readCheckpoint(next, ids.court, ids.caseId)) return { reject: "intake-too-large" };
      // The list of cases reads a saved title (factRecord.ts applyFactWrites saves it with an otherParty fact): a Parties
      // record saves it too, from the other party it names, so the dashboard is titled with the newest name given on the
      // Parties step (chrome-545-round B8, CI on d8cba8f5; the form's own name box was removed 23 Nov 2026).
      // The one title rule (caseTitle.ts partiesTitle): from the record's named other party, never emptied by a record that
      // names no one (an address-only save).
      const title = parties ? partiesTitle(parties, ids.court) : null;
      const titled = title ? { caseTitle: title } : {};
      return { ...last.master, intakeCheckpoint: next, ...titled };
    }
    // Nothing new written (every write a conflict, or an answer the record already holds): the row is left as it is.
    if (last.master === master) return { reject: NOTHING_TO_SAVE };
    return last.master;
  });
  const result = last as FactWriteResult | null;
  if (!saved.ok) {
    if (saved.reason === "rejected" && saved.error === NOTHING_TO_SAVE && result?.ok) return { ok: true, saved: result.saved, conflicts: result.conflicts, facts: result.facts };
    if (saved.reason === "rejected" && saved.error === "no-intake-checkpoint") return { ok: false, reason: "no-intake-checkpoint" };
    return { ok: false, reason: saved.reason, ...(saved.error ? { error: saved.error } : {}) };
  }
  if (!result?.ok) return { ok: false, reason: "error", error: "no result" };
  return { ok: true, saved: result.saved, conflicts: result.conflicts, facts: result.facts, ...(parties && partiesSeq !== null ? { parties: { record: parties, seq: partiesSeq } } : {}) };
}

/**
 * The intake court of an owned case row, for the writer's own write filter (updateMasterResult checks the
 * row's court, and the checkpoint must be that court's): the row's court column, when it is one of the
 * three intake courts. Kept here, in the case file module, so the route reads no court copy itself.
 */
export function intakeCourtOfRow(row: { court_path: string | null }): IntakeCourt | null {
  const court = row.court_path;
  return court === "small-claims" || court === "civil" || court === "family" ? court : null;
}


/**
 * THE POSITION'S FACTS (case core G2): the kind of claim and the dates a position save writes, as fact writes,
 * by the one field-to-fact table (fieldFacts.ts: position.claimKind, position.dateAnswers keyed by the stage map's
 * question ids). A date key that maps to no single fact is left to the position alone. Each is sent as the newest
 * save (force): the position save is the person's latest word on it, ordered by the server like any other. The kind is
 * recorded under the overview list's own question (CLAIM_KIND_QUESTION), so it reads as the kind the person chose; a date
 * under POSITION_PLACE and its question id. Either is the step page's own answer (caseFile.ts fromCasePosition).
 */
export function positionFactWrites(patch: { claimKind?: unknown; dateAnswers?: unknown; datesFromStory?: unknown }, kept?: unknown, master?: unknown): FactWrite[] {
  // Dates the step page kept from the story by itself count deadlines but are not the person's answer (B2).
  const fromStory = new Set(Array.isArray(patch.datesFromStory) ? patch.datesFromStory : []);
  // `kept`: the position as the save kept it; a value the save did not keep (a date the case file holds from another
  // answer, stripped by the route) is not written as a fact either.
  const keptPosition = kept && typeof kept === "object" ? (kept as { claimKind?: unknown; dateAnswers?: Record<string, unknown> }) : null;
  const writes: FactWrite[] = [];
  const seen = new Set<FactId>();
  const add = (fact: FactId, value: string, question: string) => {
    if (seen.has(fact)) return;
    seen.add(fact);
    writes.push({ fact, state: "answered", value, source: "person", question, force: true });
  };
  const kind = factOfField("position", "claimKind");
  if ("fact" in kind && typeof patch.claimKind === "string" && patch.claimKind.trim() && (!keptPosition || keptPosition.claimKind === patch.claimKind)) add(kind.fact, patch.claimKind, CLAIM_KIND_QUESTION);
  const dates = patch.dateAnswers && typeof patch.dateAnswers === "object" && !Array.isArray(patch.dateAnswers) ? (patch.dateAnswers as Record<string, unknown>) : {};
  // "When it happened" as held without the step page (`master`: the saved case as the save changed it): a day given there to
  // work out a deadline never replaces it (caseFile.ts whenGivenElsewhere; Chrome re-check of #545 at dc909096).
  const held = master && typeof master === "object" ? caseFileOfMaster({ ...(master as Record<string, unknown>), position: undefined }) : null;
  // A plaintiff's own service of their claim is not "Day you got the papers" (question-to-fact audit, 11 Nov).
  const plaintiff = held ? bringsTheCase(held) : false;
  for (const [key, value] of Object.entries(dates)) {
    if (fromStory.has(key)) continue;
    const mapped = factOfField("position", "dateAnswers", key);
    if ("fact" in mapped && held && STEP_DATE_NEVER_REPLACES.has(mapped.fact as never) && givenElsewhere(mapped.fact as never, held[mapped.fact as keyof typeof held] as never)) continue;
    if ("fact" in mapped && mapped.fact === "servedDate" && plaintiff) continue;
    if ("fact" in mapped && typeof value === "string" && value.trim() && (!keptPosition || keptPosition.dateAnswers?.[key] === value)) add(mapped.fact, value, `${POSITION_PLACE}${key}`);
  }
  return writes;
}

/**
 * ONE GUARDED SAVE OF A SCREEN'S OLD COPY AND THE FACTS IT ANSWERS (case core G2; design §11, coexistence).
 *
 * `change` writes the old copy as before (the position); `writes` (or a function of the changed record, for writes
 * that depend on what the change kept) are applied on top by applyFactWrites, in the same compare-and-set
 * (updateMasterResult), so the two never disagree. A case with no intake checkpoint (or a court outside the three
 * intake courts) keeps the old copy only; a fact the case file cannot read leaves the old copy saved without it.
 *
 * `sendFacts` (the browser's direct save): the save runs in the browser, which never numbers a fact (design §12), so
 * the old copy is saved here and its facts are then sent to POST /api/cases/facts, where the server numbers them. A
 * send that fails leaves the old copy saved and the fact unrecorded until it is given again (said, not hidden).
 */
export async function saveWithFacts(
  client: CaseRecordClient,
  ids: { caseId: string; userId?: string; court: IntakeCourt | null },
  change: (master: Record<string, unknown>) => Record<string, unknown> | { reject: string },
  writes: readonly FactWrite[] | ((changed: Record<string, unknown>) => readonly FactWrite[]),
  clock: () => Date = () => new Date(),
  options: { tries?: number; requestTimeoutMs?: number; sendFacts?: (writes: readonly FactWrite[]) => Promise<void> } = {},
): Promise<UpdateResult> {
  let toSend: readonly FactWrite[] = [];
  const result = await updateMasterResult(
    client,
    { caseId: ids.caseId, ...(ids.userId ? { userId: ids.userId } : {}) },
    (master) => {
      const changed = change(master);
      if ("reject" in changed && typeof changed.reject === "string" && Object.keys(changed).length === 1) return changed;
      const next = changed as Record<string, unknown>;
      const list = typeof writes === "function" ? writes(next) : writes;
      if (!ids.court || !list.length) return next;
      if (options.sendFacts) { toSend = list; return next; }
      const applied = applyFactWrites(next, ids.court, ids.caseId, list, clock());
      return applied.ok ? applied.master : next;
    },
    options.tries ?? 4,
    options.requestTimeoutMs ? { requestTimeoutMs: options.requestTimeoutMs } : {},
  );
  if (result.ok && toSend.length && options.sendFacts) await options.sendFacts(toSend).catch(() => {});
  return result;
}
