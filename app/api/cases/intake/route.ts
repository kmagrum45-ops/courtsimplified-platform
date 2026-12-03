/**
 * THE ONE SAVE ROUTE OF THE INTAKE (site owner, 3 Dec 2026: Phase 1 (c), part 1, of docs/status/one-record-audit.md).
 *
 * Page 1, page 2 and the builder saved the intake straight from the browser to the database (IntakeRecovery.tsx called
 * createCheckpointCase, saveCheckpoint and saveReviewTransition with the browser's client). The rules of what a saved
 * intake may hold, and the version guard against a stale save, ran in the browser. They now run here, on the server,
 * with the person's own sign-in (the database's row rules apply), after the owner of the case is checked:
 *
 *   op "create"      a new case from this tab's intake (createCheckpointCase: the same id, never another case);
 *   op "checkpoint"  the intake saved over the case, refused when the case moved on since this tab read it (saveCheckpoint);
 *   op "transition"  the review's actions: review, collect, confirm (saveReviewTransition).
 *
 * The answer is the same result the functions give; a refusal they throw is returned as `thrown` with its own words when
 * those words are written for the person ("Your ..."), else a plain "could not be saved".
 */
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

import { createCheckpointCase, MAX_CHECKPOINT_BYTES, readCheckpoint, saveCheckpoint, saveReviewTransition, type Checkpoint } from "../../../../src/lib/case-system/intakeCheckpoint";
import { UUID_PATTERN } from "../../../../src/lib/case-system/events/caseEventRequest";
import { getAuthenticatedOwnedCase, getAuthenticatedUser } from "../../../../src/lib/supabase/serverAuth";

export const runtime = "nodejs";
const MAX_REQUEST_BYTES = MAX_CHECKPOINT_BYTES + 20_000;
const NOT_SAVED = "Your intake could not be saved. Your pending text remains in this tab. Please retry before continuing.";

function authenticatedClient(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const token = (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  return url && key && token
    ? createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } })
    : null;
}

const noStore = { "Cache-Control": "private, no-store" };
const answer = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers: noStore });

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_REQUEST_BYTES) return answer({ thrown: "This intake is too large to save together. Nothing has been removed; copy your text before leaving." }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw) as Record<string, unknown>; } catch { return answer({ thrown: NOT_SAVED }, 400); }

  const op = body.op;
  const snapshot = body.snapshot as Checkpoint;
  if ((op !== "create" && op !== "checkpoint" && op !== "transition") || !readCheckpoint(snapshot, snapshot?.courtPath, snapshot?.flowId)) return answer({ thrown: NOT_SAVED }, 400);
  const caseId = op === "create" ? snapshot.flowId : typeof body.caseId === "string" ? body.caseId : "";
  if (!UUID_PATTERN.test(caseId) || snapshot.flowId !== caseId) return answer({ thrown: NOT_SAVED }, 400);

  const user = await getAuthenticatedUser(request);
  if (!user) return answer({ thrown: "Sign in again to the same account before saving. Your pending text remains in this tab." }, 401);
  const supabase = authenticatedClient(request);
  if (!supabase) return answer({ thrown: "Sign in again to the same account before saving. Your pending text remains in this tab." }, 401);
  // Ownership before any write to a case that exists: only its id is read here.
  if (op !== "create" && !(await getAuthenticatedOwnedCase(request, user, caseId, { masterKeys: [] }))) return answer({ thrown: "The selected saved intake could not be found. No other case has been opened." }, 404);

  const always = () => true;
  try {
    if (op === "create") { await createCheckpointCase(supabase, user.id, snapshot); return answer({ result: null }); }
    if (op === "checkpoint") {
      const expected = typeof body.expectedRevision === "string" ? body.expectedRevision : null;
      return answer({ result: await saveCheckpoint(supabase, user.id, caseId, snapshot, expected, always, body.materialEdited === true, body.fromReview === true) });
    }
    const action = body.action;
    if ((action !== "review" && action !== "collect" && action !== "confirm") || typeof body.expectedInput !== "string") return answer({ thrown: NOT_SAVED }, 400);
    return answer({ result: await saveReviewTransition(supabase, user.id, caseId, snapshot, action, body.expectedInput, always) });
  } catch (error) {
    const words = error instanceof Error && /^Your /.test(error.message) ? error.message : NOT_SAVED;
    return answer({ thrown: words }, 409);
  }
}
