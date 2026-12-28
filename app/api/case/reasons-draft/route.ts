import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { UUID_PATTERN } from "@/src/lib/case-system/events/caseEventRequest";
import { liveCaseEvents, type CaseEventRow } from "@/src/lib/case-system/events/caseEventAdapter";
import { reasonsDraftCaseOf } from "@/src/lib/case-system/forms/reasonsDraftCase";
import { draftInputKeyOf, offeredDraftFor, reasonsKeyOf, type CheckedDraft, type ConfirmedEvent, type DraftInput, type ReasonsDraft, type ReasonsForm } from "@/src/lib/case-system/forms/reasonsDraft";
import { draftReasons } from "@/src/lib/case-system/intelligence/reasonsDraftModel";
import { evidenceDocumentOfRow, type EvidenceDocumentIn } from "@/src/lib/case-system/evidence/evidenceRecord";
import { COURT_DECISION_TYPE } from "@/src/lib/case-workspace/courtDecision";
import { hasConfiguredServerAi } from "@/src/lib/case-system/intelligence/serverAiConfiguration";
import { featureOn, type SwitchViewer } from "@/src/lib/case-system/policy/switches";
import { getAuthenticatedOwnedCase, getAuthenticatedOwnedCaseEvents, getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";

/**
 * POST /api/case/reasons-draft { caseId, form: "7A" | "9A" } (A1b; site owner, 23 Dec 2026): drafts the reasons of the
 * person's Plaintiff's Claim (Form 7A) or Defence (Form 9A) as a lawyer itemizes them, from the saved case only: the
 * person's reasons (formContext.ts reasonsOf), the case's confirmed events (its saved events list, live rows only), the
 * amount and the numbered exhibits (forms/reasonsDraftCase.ts, which keeps every party detail out of this route). One AI
 * call (intelligence/reasonsDraftModel.ts), checked by code (forms/reasonsDraft.ts checkedReasonsDraft); the documents
 * paragraph is code's (forms/reasonsDocuments.ts).
 *
 * ONCE PER CONFIRMED RECORD (the owner's decision 2 on #946, 25 Dec 2026): what the AI is given is keyed
 * (reasonsDraft.ts draftInputKeyOf). A draft saved with the case as offered (flow.reasonsDraftOffered) for the same key is
 * returned as it is (`reused: true`), its documents paragraph built afresh, with NO AI call; only another key (a confirmed
 * fact changed) makes a new draft, which carries its key so the page saves it with the case (POST /api/cases/facts
 * `reasonsDraftOffered`).
 *
 * READS ONLY: it returns the draft as a suggestion (CLAUDE.md s. 4). The person reads it beside their own words and chooses
 * "Use these reasons", which saves it through POST /api/cases/facts (reasonsDraft); nothing is saved here.
 *
 * Signed in, the case's owner only, Small Claims, behind the reasonsDraft switch; 7A only for the person bringing the
 * claim, 9A only for the person being sued. With no draft (off, no AI, the call failed, or the check refused it) the form
 * keeps the reasons built by code, as before.
 */
export const maxDuration = 120;

type OwnedCase = { master_result?: unknown };

type Dependencies = {
  enabled: (viewer: SwitchViewer) => boolean;
  hasAi: () => boolean;
  authenticate: (request: Request) => Promise<{ id: string; email?: string | null } | null>;
  ownedCase: (request: Request, user: { id: string }, caseId: string) => Promise<OwnedCase | null>;
  events: (request: Request, user: { id: string }, caseId: string) => Promise<ConfirmedEvent[]>;
  documents: (request: Request, user: { id: string }, caseId: string) => Promise<EvidenceDocumentIn[]>;
  draft: (input: DraftInput, caseId: string) => Promise<CheckedDraft | null>;
  now: () => Date;
};

/** The case's confirmed events: live rows (liveCaseEvents) the person recorded or confirmed, each with its day. */
export function confirmedEventsOf(rows: readonly CaseEventRow[]): ConfirmedEvent[] {
  return liveCaseEvents([...rows])
    .filter((row) => row.source === "confirmed-from-narrative" || row.source === "user-stated")
    .flatMap((row) => (row.occurred_at_normalized ? [{ date: row.occurred_at_normalized.slice(0, 10), title: row.title, basis: row.narrative_basis ?? row.description ?? "" }] : []))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** The person's own token, so the database's row-level security applies as well as the ownership check. */
function ownTokenClient(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const token = (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  return url && key && token ? createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } }) : null;
}

export function createReasonsDraftPost(overrides: Partial<Dependencies> = {}) {
  const deps: Dependencies = {
    enabled: (viewer) => featureOn("reasonsDraft", { viewer }),
    hasAi: hasConfiguredServerAi,
    authenticate: async (request) => (await getAuthenticatedUser(request)) as { id: string; email?: string | null } | null,
    ownedCase: async (request, user, caseId) => (await getAuthenticatedOwnedCase(request, user as never, caseId, { masterKeys: ["intakeCheckpoint", "intakeData"] })) as OwnedCase | null,
    events: async (request, user, caseId) => confirmedEventsOf(await getAuthenticatedOwnedCaseEvents(request, user as never, caseId)),
    documents: async (request, user, caseId) => {
      const client = ownTokenClient(request);
      if (!client) return [];
      const { data, error } = await client.from("workspace_documents").select("id,user_type,user_date,user_date_precision,user_date_end,user_label,exhibit_number,exhibit_suffix,notes").eq("user_id", user.id).eq("case_id", caseId).is("deleted_at", null);
      // A court decision is never the person's evidence (2026-10-07).
      return error || !Array.isArray(data) ? [] : data.filter((row) => row.user_type !== COURT_DECISION_TYPE).map((row) => evidenceDocumentOfRow(row as never));
    },
    draft: (input, caseId) => draftReasons(input, { caseId, apiKey: process.env.OPENAI_API_KEY ?? "" }),
    now: () => new Date(),
    ...overrides,
  };

  return async function reasonsDraftPost(request: Request) {
    const user = await deps.authenticate(request).catch(() => null);
    if (!deps.enabled(user)) return NextResponse.json({ ok: true, draft: null, skipped: "off" });
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ ok: false, error: "A valid request body is required." }, { status: 400 });
    }
    const caseId = typeof body.caseId === "string" ? body.caseId : "";
    const form = body.form === "7A" || body.form === "9A" ? (body.form as ReasonsForm) : null;
    if (!UUID_PATTERN.test(caseId) || !form || Object.keys(body).some((key) => key !== "caseId" && key !== "form")) {
      return NextResponse.json({ ok: false, error: "A saved case and a form are required." }, { status: 400 });
    }
    if (!user) return NextResponse.json({ ok: true, draft: null, skipped: "signed-out" });
    const owned = await deps.ownedCase(request, user, caseId).catch(() => null);
    if (!owned) return NextResponse.json({ ok: false, error: "The case could not be found." }, { status: 404 });
    // A Small Claims story only: the saved checkpoint is read for that court (another court's case gives none).
    const saved = reasonsDraftCaseOf(owned.master_result, caseId, form);
    if (!saved) return NextResponse.json({ ok: true, draft: null, skipped: "not-small-claims" });
    if ((form === "7A" && saved.side !== "bringing") || (form === "9A" && saved.side !== "responding")) return NextResponse.json({ ok: true, draft: null, skipped: "not-this-side" });
    if (saved.reasons.trim().length < 20) return NextResponse.json({ ok: true, draft: null, skipped: "nothing-to-draft" });

    const [events, documents] = await Promise.all([deps.events(request, user, caseId).catch(() => []), deps.documents(request, user, caseId).catch(() => [])]);
    const input: DraftInput = { form, reasons: saved.reasons, amount: saved.amount, events, claimed: saved.claimed };
    // The same record drafted before: its saved draft, no AI call (decision 2 on #946).
    const reused = offeredDraftFor(saved.offered, input);
    if (reused) return NextResponse.json({ ok: true, draft: { ...reused, documents: saved.documentsParagraph(documents) }, reused: true });
    if (!deps.hasAi()) return NextResponse.json({ ok: true, draft: null, skipped: "no-ai" });
    const checked = await deps.draft(input, caseId).catch(() => null);
    if (!checked?.draft) {
      // Why a draft was refused, kept so the next refusal can be reported (the owner's live tests of 27 Dec 2026, item 3: live S3's
      // two refusals left no record). Counts and kinds only: never the person's words, a day or an amount.
      if (checked) console.warn("reasons-draft check refused", { form, missingDays: checked.missing.filter((each) => !each.startsWith("$")).length, missingAmounts: checked.missing.filter((each) => each.startsWith("$")).length, dropped: refusedKinds(checked.dropped) });
      return NextResponse.json({ ok: true, draft: null, skipped: checked ? "check-refused" : "draft-failed", dropped: checked?.dropped.length ?? 0, missing: checked?.missing ?? [] });
    }
    const draft: ReasonsDraft = {
      form,
      reasonsKey: reasonsKeyOf(saved.reasons),
      amount: saved.amount,
      paragraphs: checked.draft.paragraphs,
      calculation: checked.draft.calculation,
      documents: saved.documentsParagraph(documents),
      draftedAt: deps.now().toISOString(),
      inputKey: draftInputKeyOf(input),
    };
    return NextResponse.json({ ok: true, draft, dropped: checked.dropped.length });
  };
}

// Behind the confirmed-intake gate, which also runs the request inside the case's names so none reaches the model as typed
// (requestNames.ts).
/** The kinds of the sentences the check dropped ("law", "court step", "word", "date", "amount", "number", "too long"), counted. */
function refusedKinds(dropped: readonly { why: string }[]): Record<string, number> {
  const kinds: Record<string, number> = {};
  for (const { why } of dropped) { const kind = why.split(":")[0].trim(); kinds[kind] = (kinds[kind] ?? 0) + 1; }
  return kinds;
}

export const POST = withConfirmedGuidance(createReasonsDraftPost(), { currentAnalysis: true });
