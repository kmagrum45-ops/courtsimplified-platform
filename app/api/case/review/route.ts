import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
import { NextResponse } from "next/server";

import { caseFileFromMasterResult, deterministicFindings } from "@/src/lib/case-system/caseReview/caseReview";
import { runCaseReview } from "@/src/lib/case-system/caseReview/runCaseReview";
import { hasConfiguredServerAi } from "@/src/lib/case-system/intelligence/serverAiConfiguration";
import { getAuthenticatedOwnedCase, getAuthenticatedOwnedCaseEvents, getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";
import { caseCheckOfCase, caseDocuments, formNumbersOf } from "@/src/lib/case-system/caseReview/caseCheckOfCase";

/**
 * Case review for a saved case the signed-in user owns.
 *
 * The case is read server-side from its owner's record -- the client sends only
 * the case id, so what is reviewed is what the user saved, not whatever a
 * request body claims. Names and addresses are read for the deterministic
 * checks and never sent to the model: caseFileText() carries only the story,
 * timeline, amount, evidence and goal text.
 *
 * With `checkOnly: true` (the Forms tab's "Missing information" and "To check before filing", BIG TEST 1 item 3): only the
 * case check, computed by code, and no model call. The same check "Check my case file" shows, from the same record.
 */

export const runtime = "nodejs";

const MAX_CASE_ID_LENGTH = 100;

async function postGuidance(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "A case id is required." }, { status: 400 });
  }
  const caseId =
    body && typeof body === "object" && typeof (body as { caseId?: unknown }).caseId === "string"
      ? ((body as { caseId: string }).caseId)
      : "";
  if (!caseId || caseId.length > MAX_CASE_ID_LENGTH) {
    return NextResponse.json({ ok: false, error: "A case id is required." }, { status: 400 });
  }

  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
  }
  const owned = await getAuthenticatedOwnedCase(request, user, caseId);
  if (!owned) {
    return NextResponse.json({ ok: false, error: "Case not found." }, { status: 404 });
  }

  try {
    const [documents, events] = await Promise.all([caseDocuments(user.id, caseId), getAuthenticatedOwnedCaseEvents(request, user, caseId)]);
    const file = caseFileFromMasterResult(owned.master_result, owned.court_path, documents);
    // What the case still needs, by name, and what was checked (BIG TEST 1, item 3): the one check the Forms tab shows too.
    const forms = formNumbersOf((body as { forms?: unknown }).forms);
    const check = caseCheckOfCase(caseId, owned.master_result, owned.court_path, documents, forms, deterministicFindings(file), events);
    if ((body as { checkOnly?: unknown }).checkOnly === true) return NextResponse.json({ ok: true, check });
    const apiKey = hasConfiguredServerAi() ? process.env.OPENAI_API_KEY || null : null;
    const result = await runCaseReview(file, apiKey);
    return NextResponse.json({ ok: true, result, check });
  } catch {
    console.error("Case review route failed.");
    return NextResponse.json({ ok: false, error: "The case review could not run right now." }, { status: 500 });
  }
}

export const POST = withConfirmedGuidance(postGuidance, {"currentAnalysis":true});
