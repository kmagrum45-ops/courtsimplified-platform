/**
 * Add an entry to a case's communication log (round of 10 Dec 2026, Part 2.5: the log had no "Add").
 *
 * Signed in, the case owned, the entry checked by the log's one owner (communicationLog.ts parseNewCommunication).
 * A backing document is accepted only when it is one of this case's own documents, not deleted. The row is written
 * with the authenticated user's id and the owned case's id, never ids from the body. The list is read back through
 * the organisation route, so the entry's words come from the one place (toEntry).
 *
 * NO MODEL IS CALLED HERE. Nothing the person wrote leaves the server.
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { getAuthenticatedUser, getAuthenticatedOwnedCase } from "@/src/lib/supabase/serverAuth";
import { isUuid } from "@/src/lib/case-workspace/storagePaths";
import { parseNewCommunication } from "@/src/lib/case-workspace/communicationLog";
import { safeError } from "@/src/lib/logging/safeLog";
import { COURT_DECISION_TYPE } from "@/src/lib/case-workspace/courtDecision";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 16 * 1024;

function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase server environment variables. Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function refuse(status: number, error: string) {
  return NextResponse.json({ success: false, error }, { status });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) return refuse(401, "Authentication is required.");
    if (Number(req.headers.get("content-length") || 0) > MAX_BODY_BYTES) return refuse(413, "The request is too large.");

    let raw: unknown;
    try {
      raw = await req.json();
    } catch {
      return refuse(400, "The request could not be read.");
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return refuse(400, "The request could not be read.");
    const body = raw as Record<string, unknown>;
    const caseId = typeof body.caseId === "string" ? body.caseId.trim() : "";
    if (!isUuid(caseId)) return refuse(400, "A valid case id is required.");

    const parsed = parseNewCommunication(body);
    if (!parsed.ok) return refuse(400, parsed.error);
    const { entry } = parsed;
    if (entry.documentId !== null && !isUuid(entry.documentId)) return refuse(400, "That document could not be found.");

    const ownedCase = await getAuthenticatedOwnedCase(req, user, caseId);
    if (!ownedCase) return refuse(404, "Case not found.");

    const supabase = getSupabaseAdmin();

    if (entry.documentId !== null) {
      const { data: document, error } = await supabase
        .from("workspace_documents")
        .select("id, user_type")
        .eq("id", entry.documentId)
        .eq("case_id", caseId)
        .eq("user_id", user.id)
        .is("deleted_at", null)
        .maybeSingle();
      if (error) {
        console.error("workspace communications document check error:", safeError(error));
        return refuse(500, "CourtSimplified could not save that entry.");
      }
      // An uploaded court decision stays apart from the person's own evidence (CLAUDE.md, CanLII terms): never a log entry's backing document.
      if (!document || (document as { user_type?: string | null }).user_type === COURT_DECISION_TYPE) {
        return refuse(400, "That document could not be found.");
      }
    }

    const { data: row, error } = await supabase
      .from("workspace_communications")
      .insert({
        case_id: caseId,
        user_id: user.id,
        occurred_on: entry.occurredOn,
        occurred_at_time: entry.occurredAtTime,
        direction: entry.direction,
        other_party: entry.otherParty,
        method: entry.method,
        summary: entry.summary,
        document_id: entry.documentId,
      })
      .select("id")
      .single();

    if (error || !row) {
      console.error("workspace communications insert error:", safeError(error));
      return refuse(500, "CourtSimplified could not save that entry.");
    }

    return NextResponse.json({ success: true, id: row.id });
  } catch (error) {
    console.error("workspace communications error:", safeError(error));
    return refuse(500, "CourtSimplified could not save that entry.");
  }
}
