/** Intake answers and explicit review transitions on the existing owned case record. */
import { confirmedAnswerChanged, existingFactChanged, inputRevision, reconcileReview, reviewPhase, transitionReview } from "./intakeReview";
import type { SupabaseClient } from "@supabase/supabase-js";
import { updateMasterResult } from "./updateCaseRecord";
import { CASE_REQUEST_TIMEOUT_MS, runCaseWrite } from "../../../app/builder/_components/positionSave";
import { GUEST_INTAKE_SESSION_KEY } from "./storage/intakeStorageKeys";
import { withStoredFacts } from "./caseFile/serverFacts";
import { loadOwnedCase } from "./loadCase";
import { partiesTitle } from "./caseTitle";

export type IntakeCourt = "small-claims" | "family" | "civil";
export type Checkpoint = {
  version: 1;
  flowId: string;
  courtPath: IntakeCourt;
  revision: string;
  inputRevision?: string;
  /**
   * Renewed on every change of the material facts, including an answer added after Confirm,
   * which keeps `inputRevision` (D1). Guidance built from earlier facts is outdated
   * (intakeReview.ts guidanceIsCurrent); absent, it is `inputRevision` (factsRevision()).
   */
  factsRevision?: string;
  sections: Record<string, Record<string, unknown>>;
};
export type IntakeSession = {
  version: 2;
  ownerId: string | null;
  caseId: string | null;
  serverRevision: string | null;
  /** Guest-only mirror; authenticated workflowStatus lives on the case record. */
  workflowStatus?: Record<string, unknown>;
  /** Signed in: something entered here has not reached the account yet. */
  pending?: boolean;
  /** A guest intake brought into this account at sign-in (guestCarry.ts) that has not created its case yet. */
  carried?: boolean;
  checkpoint: Checkpoint;
};
export type CheckpointRow = { id: string; user_id: string; court_path: string; current_stage?: string; master_result: Record<string, unknown> };
type Db = Pick<SupabaseClient, "from">;
export const MAX_CHECKPOINT_BYTES = 500_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const intakeId = (value: unknown): value is string => typeof value === "string" && UUID.test(value);
export const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

function safeJson(value: unknown, depth = 0): boolean {
  if (depth > 30) return false;
  if (value === null || typeof value === "boolean" || typeof value === "string") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.length <= 2_000 && value.every((item) => safeJson(item, depth + 1));
  return Boolean(value && typeof value === "object" && Object.keys(value).length <= 2_000 &&
    Object.entries(value).every(([key, item]) => !["__proto__", "prototype", "constructor"].includes(key) && safeJson(item, depth + 1)));
}

export function readCheckpoint(value: unknown, court: IntakeCourt, flowId?: string): Checkpoint | null {
  const item = record(value);
  try {
    if (item.version !== 1 || item.courtPath !== court || !intakeId(item.flowId) || !intakeId(item.revision) ||
      (flowId && item.flowId !== flowId) || (item.inputRevision !== undefined && !intakeId(item.inputRevision)) || (item.factsRevision !== undefined && !intakeId(item.factsRevision)) || !item.sections || Array.isArray(item.sections) || typeof item.sections !== "object" ||
      !safeJson(item.sections) || new TextEncoder().encode(JSON.stringify(item)).length > MAX_CHECKPOINT_BYTES) return null;
    if (Object.values(item.sections).some((section) => !section || typeof section !== "object" || Array.isArray(section))) return null;
    return item as Checkpoint;
  } catch { return null; }
}

/**
 * ONE COPY PER CASE IN A TAB, AND ONLY WHAT IS NOT SAVED (site owner, 3 Dec 2026: Phase 1 (b) of
 * docs/status/one-record-audit.md). The tab's one key holds `{ version: 3, latest, cases: { <flow id>: copy } }`, and a
 * case reads only its own copy. Until now the key held ONE copy, of whichever case wrote last, so a second case in the
 * same tab overwrote the first case's unsaved text.
 *
 * Each write keeps another case's copy only while it holds edits not yet saved to the account (a copy that matches the
 * saved case is worth nothing: the saved case wins at load, tabCopyOnLoad). A guest keeps one intake per tab, as before.
 * `latest` is the case written last: the tab's current intake, for the "unsaved case in this tab" warning and a guest's
 * sign-in (guestCarry.ts). A copy in the older form (one case, version 2) is read as that case's copy.
 */
type TabCopies = { version: 3; latest: string | null; cases: Record<string, unknown> };

/** Every case's copy in this tab. */
export function readTabCopies(storage: Pick<Storage, "getItem">): TabCopies {
  try {
    const raw = record(JSON.parse(storage.getItem(GUEST_INTAKE_SESSION_KEY) || "null"));
    if (raw.version === 3) return { version: 3, latest: intakeId(raw.latest) ? raw.latest : null, cases: record(raw.cases) };
    const flow = record(raw.checkpoint).flowId;
    if (raw.version === 2 && intakeId(flow)) return { version: 3, latest: flow, cases: { [flow]: raw } };
  } catch { /* unreadable: no copies */ }
  return { version: 3, latest: null, cases: {} };
}

/** The raw copy of the case written last in this tab ({} when none). */
export function latestIntakeSessionValue(storage: Pick<Storage, "getItem">): Record<string, unknown> {
  const copies = readTabCopies(storage);
  return copies.latest ? record(copies.cases[copies.latest]) : {};
}

/** A signed-in copy holding edits not yet saved (its revision is not the one it last saved or read). */
const holdsUnsaved = (copy: unknown): boolean => {
  const value = record(copy);
  return value.ownerId !== null && record(value.checkpoint).revision !== value.serverRevision;
};

export function readIntakeSession(storage: Pick<Storage, "getItem">, flowId: string, ownerId: string | null, court: IntakeCourt): IntakeSession | null {
  try {
    const value = record(readTabCopies(storage).cases[flowId]);
    const checkpoint = readCheckpoint(value.checkpoint, court, flowId);
    if (value.version !== 2 || value.ownerId !== ownerId || !checkpoint ||
        (value.caseId !== null && value.caseId !== flowId) || (value.serverRevision !== null && !intakeId(value.serverRevision))) return null;
    return { version: 2, ownerId, checkpoint, caseId: value.caseId as string | null, serverRevision: value.serverRevision as string | null, ...(ownerId === null && safeJson(value.workflowStatus) ? { workflowStatus: record(value.workflowStatus) } : {}),
      ...(ownerId !== null && value.carried === true && value.caseId === null ? { carried: true } : {}) };
  } catch { return null; }
}

/**
 * ONLY WHAT THIS TAB HAS NOT SAVED WINS OVER THE SAVED CASE (site owner, 3 Dec 2026: Phase 1 (b)). At load, the tab's copy
 * of this case is used when the case is not saved yet, or when it holds edits it has not saved (its revision is not the
 * one it last saved or read). A copy with nothing unsaved is only an old copy: the saved case wins, and no conflict.
 * `conflict`: this tab's unsaved edits were made on a version the saved case has since moved on from (another tab or
 * device wrote meanwhile), the one time "Another tab changed this intake" is true.
 *
 * Until now any old copy won over the saved case (a save that did not pass through the tab left it behind), and with ONE
 * tab open the page said "Another tab changed this intake", refused every save, and "Leave site?" never cleared (Round 3,
 * A1, the owner's story 8b).
 */
export function tabCopyOnLoad(session: IntakeSession | null, saved: boolean, serverRevision: string | null): { tabCopy: IntakeSession | null; conflict: boolean } {
  if (!session) return { tabCopy: null, conflict: false };
  const unsent = session.checkpoint.revision !== session.serverRevision;
  const tabCopy = !saved || unsent ? session : null;
  return { tabCopy, conflict: Boolean(tabCopy && saved && tabCopy.serverRevision !== serverRevision && tabCopy.checkpoint.revision !== serverRevision) };
}

/** `startsNew`: a new intake begun in this tab once the person was warned of any unsaved one and chose to discard it
 *  (IntakeRecovery's "Discard it and start a new case"): it replaces the tab's copies, as the one slot always did. */
export function writeIntakeSession(storage: Pick<Storage, "getItem" | "setItem">, value: IntakeSession, options: { startsNew?: boolean } = {}): boolean {
  try {
    if (!readCheckpoint(value.checkpoint, value.checkpoint.courtPath, value.checkpoint.flowId)) return false;
    const flow = value.checkpoint.flowId;
    // Another case's copy stays only while it holds edits not yet saved (signed in); a guest keeps one intake per tab.
    const kept = options.startsNew ? {} : Object.fromEntries(Object.entries(readTabCopies(storage).cases).filter(([id, copy]) => id !== flow && value.ownerId !== null && holdsUnsaved(copy)));
    const copies: TabCopies = { version: 3, latest: flow, cases: { ...kept, [flow]: value } };
    storage.setItem(GUEST_INTAKE_SESSION_KEY, JSON.stringify(copies));
    return true;
  } catch { return false; }
}

/** Page 1, page 2 and the builder read the case through the one loader (loadCase.ts), as the case page does. */
export async function loadCheckpointCase(db: Db, id: string, ownerId: string, court: IntakeCourt): Promise<CheckpointRow | null> {
  const { data, error } = await loadOwnedCase<CheckpointRow>(db, id, ownerId, { columns: "id,user_id,court_path,current_stage,master_result", settleSaves: false });
  if (error) throw new Error("Your selected case could not be loaded. Please retry.");
  if (!data || data.user_id !== ownerId || data.court_path !== court) return null;
  return { ...data, master_result: record(data.master_result) } as CheckpointRow;
}

export async function saveCheckpoint(db: Db, ownerId: string, caseId: string, snapshot: Checkpoint, expectedRevision: string | null, current: () => boolean, materialEdited = false, fromReview = false) {
  if (!readCheckpoint(snapshot, snapshot.courtPath, caseId)) return { ok: false as const, reason: "rejected" as const, error: "intake-invalid" };
  return runCaseWrite(caseId, () => updateMasterResult(db, { caseId, userId: ownerId, courtPath: snapshot.courtPath }, (master) => {
    if (!current()) return { reject: "intake-cancelled" };
    const existing = record(master.intakeCheckpoint);
    if (existing.revision === snapshot.revision) return { reject: "intake-unchanged" };
    if ((existing.revision ?? null) !== expectedRevision) return { reject: "intake-conflict" };
    // Preserve every unrelated case field, including completed-case state.
    const previous = readCheckpoint(master.intakeCheckpoint, snapshot.courtPath, caseId);
    // The fact record is the server's (G2(c), serverFacts.ts): the stored record is kept exactly, whatever the tab's
    // snapshot holds, and the checks below compare against it. Before G2 the snapshot was written whole and erased the
    // record written since (intakeCheckpoint.ts:115, cause read on staging, 1 Nov).
    const tab = { ...snapshot, sections: withStoredFacts(snapshot.sections, existing.sections) };
    const workflow = record(master.workflowStatus);
    const proof = record(workflow.intakeReview);
    /*
     * A safety net for a caller that changes the facts without a new input revision.
     * It counts only a changed or removed answer, never a field getting its first
     * value: a form registering its defaults (an empty field, a stage read from the
     * story) cancelled the confirmation on the first "Show my next step" (re-test
     * 2026-10-18).
     */
    // Once confirmed, the same rule as the browser (confirmedAnswerChanged): only an answer that was
    // confirmed, changed or removed. Against the last save, a box typed into after Confirm counted
    // each save as a change and cancelled it (Chrome check of #514's preview, 29 Oct).
    const confirmedNow = Boolean(previous && reviewPhase(workflow, previous) === "user-confirmed");
    const mustRenew = Boolean(previous && (proof.reviewedRevision || proof.confirmedRevision) && inputRevision(previous) === inputRevision(tab) && (confirmedNow ? confirmedAnswerChanged(workflow, previous!, tab) : existingFactChanged(previous!, tab)));
    const committed = mustRenew ? { ...tab, inputRevision: tab.revision } : tab;
    const changed = materialEdited || Boolean(previous && inputRevision(previous) !== inputRevision(committed));
    // The title follows the Parties record this save writes (caseTitle.ts partiesTitle), as the server's Parties save does.
    const title = partiesTitle((committed.sections as Record<string, Record<string, unknown>>).caseFile?.parties, snapshot.courtPath);
    return { ...master, intakeCheckpoint: committed, ...(title ? { caseTitle: title } : {}), ...(changed ? { workflowStatus: reconcileReview(workflow, previous ?? snapshot, committed, fromReview) } : {}) };
  }, 2, { requestTimeoutMs: CASE_REQUEST_TIMEOUT_MS }));
}

export async function createCheckpointCase(db: Db, ownerId: string, snapshot: Checkpoint) {
  const { error } = await db.from("cases").insert({
    id: snapshot.flowId, user_id: ownerId, court_path: snapshot.courtPath,
    title: "Unfinished intake", status: "active", current_stage: "not-sure",
    master_result: { source: "builder-created-shell", lifecycleStage: "intake-started", workflowStatus: { intakeCompleted: false, intakeReview: { version: 1 } }, intakeCheckpoint: { ...snapshot, sections: withStoredFacts(snapshot.sections, {}) } },
  }).abortSignal(AbortSignal.timeout(CASE_REQUEST_TIMEOUT_MS)).select("id").single();
  if (!error) return;
  // An interrupted INSERT may have succeeded. Retry the SAME id, never another case.
  const existing = await loadCheckpointCase(db, snapshot.flowId, ownerId, snapshot.courtPath);
  if (record(existing?.master_result.intakeCheckpoint).revision !== snapshot.revision) throw new Error("Your intake could not be saved. Your text is still in this tab; please retry.");
}

/** Small projection: checking a response must not download a completed case again. */
export async function checkpointMatches(db: Db, caseId: string, ownerId: string, court: IntakeCourt, revision: string | null) {
  const { data, error } = await db.from("cases").select("user_id,court_path,revision:master_result->intakeCheckpoint->>revision")
    .eq("id", caseId).eq("user_id", ownerId).abortSignal(AbortSignal.timeout(CASE_REQUEST_TIMEOUT_MS)).maybeSingle();
  if (error) throw new Error("Your saved intake could not be checked. Your answers remain here; reconnect and retry.");
  return Boolean(data && data.user_id === ownerId && data.court_path === court && data.revision === revision);
}

/** The only new-confirmation writer. Uses the same owned row, queue and CAS as every checkpoint. */
export async function saveReviewTransition(db: Db, ownerId: string, caseId: string, snapshot: Checkpoint, action: "review" | "collect" | "confirm", expectedInput: string, current: () => boolean) {
  return runCaseWrite(caseId, () => updateMasterResult(db, { caseId, userId: ownerId, courtPath: snapshot.courtPath }, master => {
    if (!current()) return { reject: "intake-cancelled" };
    const saved = readCheckpoint(master.intakeCheckpoint, snapshot.courtPath, caseId);
    if (!saved || saved.revision !== snapshot.revision || inputRevision(saved) !== expectedInput) return { reject: "intake-conflict" };
    // The saved case too: Confirm needs only what the review asks, and the review reads the saved position (a kind of claim picked on the overview).
    try { return { ...master, workflowStatus: transitionReview(record(master.workflowStatus), saved, action, expectedInput, new Date().toISOString(), master) }; }
    catch { return { reject: "intake-review-required" }; }
  }, 2, { requestTimeoutMs: CASE_REQUEST_TIMEOUT_MS }));
}

/** A review action the store could not save (its answer was an error), kept so the retry can finish it. */
export type PendingTransition = { action: "review" | "collect" | "confirm"; expectedInput: string };

/** Whether the saved case already records this review action for these answers (its save landed although it answered an error). */
export function transitionLanded(master: Record<string, unknown>, court: IntakeCourt, caseId: string, pending: PendingTransition): boolean {
  const saved = readCheckpoint(master.intakeCheckpoint, court, caseId);
  if (!saved || inputRevision(saved) !== pending.expectedInput) return false;
  const workflow = record(master.workflowStatus);
  const review = record(workflow.intakeReview);
  if (pending.action === "confirm") return reviewPhase(workflow, saved) === "user-confirmed" && review.confirmedRevision === pending.expectedInput;
  if (pending.action === "review") return review.reviewedRevision === pending.expectedInput;
  return !review.reviewedRevision && !review.confirmedRevision;
}

/**
 * "Retry saving intake" after a review action whose save answered an error (Chrome check of #544 on a8c8cf57, 7 Nov,
 * step 19: four retries over three minutes never cleared "Your review could not be saved", yet the case was confirmed).
 * The saved case is read back first (a read only): its master_result when the action is already there, so it is taken
 * as saved and nothing is written again; null when it is not, and the store sends the action again through its one
 * review writer (IntakeRecovery.tsx transition, saveReviewTransition).
 */
export async function landedReviewTransition(db: Db, ownerId: string, caseId: string, court: IntakeCourt, pending: PendingTransition): Promise<Record<string, unknown> | null> {
  const row = await loadCheckpointCase(db, caseId, ownerId, court);
  return row && transitionLanded(row.master_result, court, caseId, pending) ? row.master_result : null;
}

/** The stored value when it fits this field's type, else the component's own value. */
export function adoptStored<T>(stored: unknown, fallback: T): T {
  if (stored === undefined) return fallback;
  if (fallback instanceof Set) return (Array.isArray(stored) ? new Set(stored) : fallback) as T;
  if (fallback !== null && (stored === null || typeof stored !== typeof fallback)) return fallback;
  if (Array.isArray(fallback) !== Array.isArray(stored) && fallback !== null) return fallback;
  return stored as T;
}
