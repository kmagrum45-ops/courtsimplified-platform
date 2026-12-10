/** HTTP enforcement of the Phase 3 confirmation proof, before work and before delivery. */
import { NextResponse } from "next/server";
import { getAuthenticatedOwnedCase, getAuthenticatedUser } from "../supabase/serverAuth";
import { guidanceIsCurrent, guidanceNeedsUpdate } from "../case-system/intakeReview";
import { caseConfirmation, needsSavedAnalysis } from "../case-system/caseConfirmation";
import { CONFIRM_ON_TOGETHER_FIRST } from "../case-system/copy/flowCopy";
import { stepFromRecordOnly } from "../case-system/flow/stepFromRecord";
import { withNameLabelsFor } from "../case-system/privacy/modelNameContext";
import { bodyNameLabels, mergeNameLabels, savedCaseNameLabels } from "./requestNames";
import { caseHalted, haltedResponse } from "../case-system/intake/dangerWords";

type Owned = { id: string; court_path: string | null; master_result: unknown };
type Identity = { id: string };
type Dependencies = {
  authenticate: (request: Request) => Promise<Identity | null>;
  owned: (request: Request, user: Identity, id: string) => Promise<Owned | null>;
  /** The saved case's intake, for the names every model call in the route labels. */
  names: (request: Request, user: Identity, id: string) => Promise<Owned | null>;
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const object = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const NEEDS_UPDATE = "Your next steps were made before your latest answer. Update them from your confirmed information first; nothing needs to be confirmed again.";
const NOT_CONFIRMED = "Answer the initial questions, review your information and confirm it before receiving case guidance.";
/** The refusal for a case not yet confirmed, in the words of the court's own confirmation. */
const notConfirmed = (court: string | null) => (stepFromRecordOnly(court) ? CONFIRM_ON_TOGETHER_FIRST : NOT_CONFIRMED);
const refusal = (error: string, status: number) => NextResponse.json({ ok: false, error, code: "INTAKE_CONFIRMATION_REQUIRED" }, { status, headers: { "Cache-Control": "private, no-store" } });

export function withConfirmedGuidance<T extends Request>(handler: (request: T) => Promise<Response>, options: { court?: string; /** Guidance here needs a saved AI analysis made for the confirmed answers, where the court has one (caseConfirmation.ts needsSavedAnalysis decides, once: never Small Claims). */ currentAnalysis?: boolean; requireRevision?: boolean } = {}, overrides: Partial<Dependencies> = {}) {
  const deps: Dependencies = {
    authenticate: getAuthenticatedUser,
    // The whole saved case: the halt marker and the saved check (decision 3, 8 Dec 2026: a halted case gets no guidance from
    // any route), and everything the case file is built from, so the one confirmation sees a story fact still waiting
    // (caseConfirmation.ts). Not the identity-only read it used before: that read dropped the halt keys, so the halt was never
    // loaded here (round 0.3, 10 Dec 2026).
    owned: (request, user, id) => getAuthenticatedOwnedCase(request, user as never, id),
    names: (request, user, id) => getAuthenticatedOwnedCase(request, user as never, id, { masterKeys: ["intakeData", "intakeCheckpoint"] }),
    ...overrides,
  };
  return async (request: T): Promise<Response> => {
    const user = await deps.authenticate(request);
    if (!user) return refusal("Sign in to save and confirm your initial information before receiving case guidance.", 401);
    let body: Record<string, unknown> = {};
    if (!["GET", "HEAD"].includes(request.method)) {
      try {
        const raw = await request.clone().text();
        if (new TextEncoder().encode(raw).byteLength > 1_000_000) return refusal("This request is too large.", 413);
        body = object(JSON.parse(raw));
      } catch { return refusal("A valid request body is required.", 400); }
    }
    const ids = [request.headers.get("x-courtsimplified-case-id"), new URL(request.url).searchParams.get("caseId"), body.caseId, object(body.input).caseId].filter(value => value !== undefined && value !== null && value !== "");
    const caseId = ids[0];
    if (typeof caseId !== "string" || !UUID.test(caseId) || ids.some(id => id !== caseId)) return refusal("Open your selected case and complete its intake review first.", 409);
    const owned = await deps.owned(request, user, caseId);
    if (!owned || owned.id !== caseId) return refusal("Case not found.", 404);
    // THE SERVER ENFORCES THE HALT (site owner, 8 Dec 2026, decision 3): while the case has a danger result or the halt
    // marker, no guidance or analysis route runs, whichever page or button asked (analysisSafetyGate.ts haltedResponse).
    if (caseHalted(owned.master_result)) return haltedResponse();
    const court = options.court ?? body.courtPath;
    if (court && court !== owned.court_path) return refusal("The selected case belongs to a different court area.", 409);
    // The one confirmation ("Yes, this is right" for Small Claims; caseConfirmation.ts), and whether the court's guidance needs a saved analysis.
    const revision = caseConfirmation(owned.master_result, owned.court_path, caseId).revision;
    const needsAnalysis = Boolean(options.currentAnalysis) && needsSavedAnalysis(owned.court_path);
    const expected = request.headers.get("x-courtsimplified-input-revision");
    // Confirmed, but an answer was added after the next steps were made: they are made again, nothing is re-confirmed.
    if (revision && needsAnalysis && (!expected || expected === revision) && guidanceNeedsUpdate(owned.master_result, owned.court_path, caseId)) return refusal(NEEDS_UPDATE, 409);
    if (!revision || (options.requireRevision && !expected) || (expected && expected !== revision) || (needsAnalysis && !guidanceIsCurrent(owned.master_result, owned.court_path, caseId))) return refusal(notConfirmed(owned.court_path), 409);
    // Names never go to the model: every model call this route makes labels the case's names
    // and puts them back in its reply (privacy/modelNameContext.ts, site owner 2026-10-25).
    const saved = await deps.names(request, user, caseId).catch(() => null);
    const response = await withNameLabelsFor(mergeNameLabels(saved ? savedCaseNameLabels(saved.master_result) : [], bodyNameLabels(body)), () => handler(request));
    // No late model result may escape after another tab edits or reopens review.
    const latest = await deps.owned(request, user, caseId);
    const latestRevision = latest ? caseConfirmation(latest.master_result, latest.court_path, caseId).revision : null;
    if (latest && needsAnalysis && latestRevision === revision && guidanceNeedsUpdate(latest.master_result, latest.court_path, caseId)) return refusal(NEEDS_UPDATE, 409);
    if (!latest || latest.court_path !== owned.court_path || latestRevision !== revision || needsAnalysis && !guidanceIsCurrent(latest.master_result, latest.court_path, caseId)) return refusal("Your initial information changed. Review and confirm it again; the older guidance was discarded.", 409);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  };
}
