import { NextRequest, NextResponse } from "next/server";
import { intakeRecordView } from "@/src/lib/case-system/intakeReview";
import { DOCUMENT_BUCKET, caseObjectPaths, removeObjects } from "@/src/lib/case-workspace/caseFileCleanup";
import { recordServerError } from "@/src/lib/monitoring/serverErrorLog";

import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

import { getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";
import { SiteMessageError, safeError } from "@/src/lib/logging/safeLog";

export const runtime = "nodejs";

type SaveCaseRequestBody = {
  id?: string;
  caseId?: string;
  userId?: string;
  title?: string;
  casePath?: string;
  path?: string;
  stage?: string;
  status?: string;
  master_result?: unknown;
  caseContext?: unknown;
  evidencePackages?: unknown[];
  workspaceDocuments?: unknown[];
  syncNotes?: string[];
  metadata?: Record<string, unknown>;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const MAX_CASE_REQUEST_BYTES = 1_000_000;

function getSupabaseAdmin() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase server environment variables. Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function clean(value: unknown) {
  return String(value || "").trim();
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function createCaseId() {
  return randomUUID();
}

function unauthorizedResponse() {
  return NextResponse.json(
    {
      success: false,
      error: "Authentication is required.",
    },
    { status: 401 },
  );
}

function normalizeStringArray(value: unknown): string[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.map((item) => clean(item)).filter(Boolean);
  }

  if (typeof value === "string" && clean(value)) {
    return [clean(value)];
  }

  return [];
}

function buildMasterResult(
  body: SaveCaseRequestBody,
): Record<string, unknown> {
  const existing = asRecord(body.master_result);
  const persistedRecord = asRecord(existing.persistedRecord);
  const persistedMetadata = asRecord(persistedRecord.metadata);

  return {
    ...existing,

    caseContext: body.caseContext || existing.caseContext || null,

    persistedRecord: {
      id: body.id || body.caseId || persistedRecord.id || null,
      title:
        body.title ||
        persistedRecord.title ||
        existing.title ||
        "Untitled CourtSimplified case",
      casePath:
        body.casePath ||
        body.path ||
        persistedRecord.casePath ||
        existing.casePath ||
        "unknown",
      stage:
        body.stage ||
        persistedRecord.stage ||
        existing.stage ||
        "not-sure",
      status:
        body.status ||
        persistedRecord.status ||
        existing.status ||
        "ready-for-sync",
      evidencePackages:
        body.evidencePackages ||
        persistedRecord.evidencePackages ||
        [],
      workspaceDocuments:
        body.workspaceDocuments ||
        persistedRecord.workspaceDocuments ||
        [],
      syncNotes: normalizeStringArray(
        body.syncNotes || persistedRecord.syncNotes,
      ),
      metadata: {
        ...persistedMetadata,
        ...(body.metadata || {}),
        lastSavedBy: "app/api/cases/route.ts",
        lastSavedAt: new Date().toISOString(),
      },
    },

    updatedAt: new Date().toISOString(),
  };
}

function buildCaseRow(body: SaveCaseRequestBody, authenticatedUserId: string) {
  const id = body.id || body.caseId || createCaseId();

  const masterResult = buildMasterResult({
    ...body,
    id,
  });
  const persistedRecord = asRecord(masterResult.persistedRecord);

  return {
    id,

    user_id: authenticatedUserId,

    title:
      body.title ||
      persistedRecord.title ||
      masterResult.title ||
      "Untitled CourtSimplified case",

    court_path:
      body.casePath ||
      body.path ||
      persistedRecord.casePath ||
      masterResult.casePath ||
      "unknown",

    current_stage:
      body.stage ||
      persistedRecord.stage ||
      masterResult.stage ||
      "not-sure",

    status:
      body.status ||
      persistedRecord.status ||
      masterResult.status ||
      "ready-for-sync",

    master_result: masterResult,

    updated_at: new Date().toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return unauthorizedResponse();
    }

    const supabase = getSupabaseAdmin();

    const { searchParams } = new URL(req.url);

    const id = searchParams.get("id") || searchParams.get("caseId");
    const limitRaw = searchParams.get("limit");

    const requestedLimit = limitRaw ? Number(limitRaw) : 25;
    const limit =
      Number.isFinite(requestedLimit) && requestedLimit > 0
        ? Math.min(Math.floor(requestedLimit), 100)
        : 25;

    if (id) {
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        return NextResponse.json(
          {
            success: false,
            error: error.message,
          },
          { status: 404 },
        );
      }

      if (!data) {
        return NextResponse.json(
          {
            success: false,
            error: "Case not found.",
          },
          { status: 404 },
        );
      }

      return NextResponse.json({
        success: true,
        case: { ...data, master_result: intakeRecordView(data.master_result, data.court_path, data.id) },
      });
    }

    const query = supabase
      .from("cases")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(limit);

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      cases: (data || []).map(row => ({ ...row, master_result: intakeRecordView(row.master_result, row.court_path, row.id) })),
    });
  } catch (error) {
    console.error("cases GET error:", safeError(error));

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "CourtSimplified could not load cases.",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return unauthorizedResponse();
    }

    const contentLength = Number(req.headers.get("content-length") || 0);

    if (contentLength > MAX_CASE_REQUEST_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: "The case payload is too large.",
        },
        { status: 413 },
      );
    }

    const supabase = getSupabaseAdmin();

    const body: SaveCaseRequestBody = await req.json();

    if (JSON.stringify(body).length > MAX_CASE_REQUEST_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: "The case payload is too large.",
        },
        { status: 413 },
      );
    }

    const row = buildCaseRow(body, user.id);

    const { data: existingCase, error: ownershipError } = await supabase
      .from("cases")
      .select("id,user_id")
      .eq("id", row.id)
      .maybeSingle();

    if (ownershipError) {
      return NextResponse.json(
        {
          success: false,
          error: ownershipError.message,
        },
        { status: 500 },
      );
    }

    if (existingCase && existingCase.user_id !== user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Case not found.",
        },
        { status: 404 },
      );
    }

    // Update-or-insert (owner, 17 Dec 2026). The update is limited to the person's own row and the insert never
    // replaces a row, so a case someone else creates with the same id after the read above is never written over
    // (one upsert by id would have). An insert that finds the id taken tries the person's own row once: their own
    // other tab may have created it; another person's row matches nothing and answers "Case not found."
    const updateOwnCase = () =>
      supabase
        .from("cases")
        .update(row)
        .eq("id", row.id)
        .eq("user_id", user.id)
        .select("*")
        .maybeSingle();

    let saved = existingCase
      ? await updateOwnCase()
      : await supabase
          .from("cases")
          .insert({ ...row, user_id: user.id })
          .select("*")
          .maybeSingle();

    if (!existingCase && saved.error?.code === "23505") saved = await updateOwnCase();

    const { data, error } = saved;

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          error: "Case not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      case: { ...data, master_result: intakeRecordView(data.master_result, data.court_path, data.id) },
      metadata: {
        id: data?.id || row.id,
        savedAt: new Date().toISOString(),
        source: "app/api/cases/route.ts",
      },
    });
  } catch (error) {
    console.error("cases POST error:", safeError(error));

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "CourtSimplified could not save the case.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);

    if (!user) {
      return unauthorizedResponse();
    }

    const supabase = getSupabaseAdmin();

    const { searchParams } = new URL(req.url);

    const id = searchParams.get("id") || searchParams.get("caseId");

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing case id.",
        },
        { status: 400 },
      );
    }

    // The case's files are collected BEFORE the row goes (its document rows
    // cascade with it), and removed after (caseFileCleanup.ts).
    const bucket = supabase.storage.from(DOCUMENT_BUCKET);
    const objectPaths = await caseObjectPaths(bucket, async (table, caseId, userId) => {
      const { data: rows } = await supabase.from(table).select("storage_path").eq("case_id", caseId).eq("user_id", userId);
      return ((rows ?? []) as { storage_path?: string | null }[]).map((row) => row.storage_path ?? "").filter(Boolean);
    }, user.id, id);

    const { data, error } = await supabase
      .from("cases")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (!error && data && objectPaths.length > 0) {
      const failed = await removeObjects(bucket, objectPaths);
      if (failed > 0) {
        await recordServerError(new SiteMessageError(`case delete: ${failed} of ${objectPaths.length} stored file(s) could not be removed`), { path: "/api/cases", method: "DELETE" }, { routePath: "/api/cases", routeType: "route" });
      }
    }

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          error: "Case not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      deletedId: id,
    });
  } catch (error) {
    console.error("cases DELETE error:", safeError(error));

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "CourtSimplified could not delete the case.",
      },
      { status: 500 },
    );
  }
}
