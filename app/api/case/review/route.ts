import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
import { NextResponse } from "next/server";

import { caseFileFromMasterResult } from "@/src/lib/case-system/caseReview/caseReview";
import { runCaseReview } from "@/src/lib/case-system/caseReview/runCaseReview";
import { hasConfiguredServerAi } from "@/src/lib/case-system/intelligence/serverAiConfiguration";
import { getAuthenticatedOwnedCase, getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";
import { createClient } from "@supabase/supabase-js";
import { evidenceDocumentOfRow, type EvidenceDocumentIn } from "@/src/lib/case-system/evidence/evidenceRecord";
import { COURT_DECISION_TYPE } from "@/src/lib/case-workspace/courtDecisionStore";

/**
 * The case's saved documents with the details the person confirmed, as the documents list reads them (the same table, the
 * same filters): the review reads the one evidence record (evidence/evidenceRecord.ts; round of 15 Dec 2026, A1). A court
 * decision downloaded from CanLII is not the person's evidence and is left out, as every other view leaves it out. With no
 * database configured, or on a read error, none: the review still runs on the rest of the record.
 */
async function caseDocuments(userId: string, caseId: string): Promise<EvidenceDocumentIn[]> {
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
  // Anything but a list of rows (an error, a stand-in's single object) gives none: the review never fails on its documents.
  if (error || !Array.isArray(data)) return [];
  return data.filter((row) => row.user_type !== COURT_DECISION_TYPE).map(evidenceDocumentOfRow);
}

/**
 * Case review for a saved case the signed-in user owns.
 *
 * The case is read server-side from its owner's record -- the client sends only
 * the case id, so what is reviewed is what the user saved, not whatever a
 * request body claims. Names and addresses are read for the deterministic
 * checks and never sent to the model: caseFileText() carries only the story,
 * timeline, amount, evidence and goal text.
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
    const file = caseFileFromMasterResult(owned.master_result, owned.court_path, await caseDocuments(user.id, caseId));
    const apiKey = hasConfiguredServerAi() ? process.env.OPENAI_API_KEY || null : null;
    const result = await runCaseReview(file, apiKey);
    return NextResponse.json({ ok: true, result });
  } catch {
    console.error("Case review route failed.");
    return NextResponse.json({ ok: false, error: "The case review could not run right now." }, { status: 500 });
  }
}

export const POST = withConfirmedGuidance(postGuidance, {"currentAnalysis":true});
