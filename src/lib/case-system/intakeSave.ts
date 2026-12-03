/**
 * THE BROWSER'S SIDE OF THE ONE INTAKE SAVE ROUTE (site owner, 3 Dec 2026: Phase 1 (c), part 1). Page 1, page 2 and the
 * builder send every intake save to POST /api/cases/intake (app/api/cases/intake/route.ts), which runs the save on the
 * server with the person's sign-in. Never the database from the browser (test:one-save-route).
 *
 * A refusal comes back in the server's own words and is thrown here, so every screen says what it said before.
 */
import type { Checkpoint } from "./intakeCheckpoint";

export type IntakeSaveRequest =
  | { op: "create"; snapshot: Checkpoint }
  | { op: "checkpoint"; caseId: string; snapshot: Checkpoint; expectedRevision: string | null; materialEdited: boolean; fromReview: boolean }
  | { op: "transition"; caseId: string; snapshot: Checkpoint; action: "review" | "collect" | "confirm"; expectedInput: string };

const NOT_SAVED = "Your intake could not be saved. Your pending text remains in this tab. Please retry before continuing.";
/** A whole intake can take a moment to save (up to 500 KB, a retry on a version clash): longer than one read. */
const SAVE_TIMEOUT_MS = 45_000;

export async function postIntakeSave<T>(token: string, request: IntakeSaveRequest): Promise<T> {
  let response: Response;
  try {
    response = await fetch("/api/cases/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
    });
  } catch { throw new Error(NOT_SAVED); }
  const body = (await response.json().catch(() => ({}))) as { result?: unknown; thrown?: unknown };
  if (!response.ok || body.thrown !== undefined) throw new Error(typeof body.thrown === "string" && body.thrown ? body.thrown : NOT_SAVED);
  return body.result as T;
}
