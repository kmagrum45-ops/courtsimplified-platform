import { refuseUnlessSignedIn } from "@/src/lib/supabase/serverAuth";
/**
 * POST /api/cases/facts: the one server route that saves facts into the case's fact record
 * (case core G0, "the rails"; CASE_CORE_DESIGN.md §12).
 *
 * In:  { caseId, facts: [{ fact, state, value?, source?, question?, seenSeq?, force? }], offers?: [{ key, choice: "no" | "unsure" }], parties?, links?, answers?, reasonsDraft?, evidenceItems?, reasonsDraftOffered? }
 *
 * `reasonsDraft`: the drafted reasons the person chose for Form 7A or 9A (A1b; forms/reasonsDraft.ts), or null to go back to
 * their own words, written to the flow section by its one writer (flowWithReasonsDraft). Checked for its shape only: the
 * draft was checked against the record when it was drafted (POST /api/case/reasons-draft), and it is read only while the
 * reasons and the amount are still the ones it was drafted for (heldReasonsDraft).
 * `reasonsDraftOffered`: the drafted reasons offered to the person, with the key of what they were drafted from (inputKey),
 * saved as offered, not chosen (flowWithOfferedDraft), so opening the form again on the same record reuses them with no new AI
 * call (the owner's decision 2 on #946, 25 Dec 2026).
 *
 * `answers`: checklist items' answers from the Overview ([{ elementId, elementName, answer: "have" | "dont" | "unsure" }]),
 * written to the case file's element map by the one writer (evidence/elementAnswers.ts withElementAnswer).
 * Out: { saved: [{ fact, seq, at }], conflicts: [{ fact, stored, sent }], facts, parties?: { record, seq } } or { error }
 *
 * `parties`: the Parties step's whole record (parties.ts readParties checks it; one not well formed is refused), saved with
 * the next number, the newest save winning (serverFacts.ts sectionWithSavedParties; site owner's choice, 24 Nov 2026).
 *
 * The browser never sends a seq or an ordering time (a write naming either is refused,
 * factRecord.ts readFactWrites). The route checks the signed-in owner and case
 * (getAuthenticatedOwnedCase), then factSave.ts saveFactWrites re-reads the row, assigns each accepted
 * write seq = the highest stored seq + 1 and the server's time, and writes only if `updated_at` is
 * unchanged, retrying from the new row when another save landed first. So the order of facts is the
 * order the server accepted the saves. A write made against an older view of a fact (`seenSeq` behind
 * the stored seq) is a conflict for that fact only: returned, not applied; the others are saved.
 *
 * Where it writes: `master_result.intakeCheckpoint.sections.caseFile.facts` and nothing else; no
 * table or column change, so no migration. It writes with the person's own token, so the database's
 * row-level security applies as well as the ownership check (as /api/cases/position does).
 *
 * No screen calls this yet (G2). caseFileOf applies what it writes last (caseFile.ts applyFactRecords, option A).
 */
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

import { readFactWrites } from "../../../../src/lib/case-system/caseFile/factRecord";
import { readOfferChoices } from "../../../../src/lib/case-system/caseFile/offerChoice";
import { linkedDocumentIds, readDocumentLinks } from "../../../../src/lib/case-system/evidence/documentLinks";
import { readElementAnswers } from "../../../../src/lib/case-system/evidence/elementAnswers";
import { readEvidenceItemChanges } from "../../../../src/lib/case-system/evidence/evidenceItemLinks";
import { COURT_DECISION_TYPE } from "../../../../src/lib/case-workspace/courtDecisionStore";
import { readParties } from "../../../../src/lib/case-system/parties/parties";
import { intakeCourtOfRow, saveFactWrites } from "../../../../src/lib/case-system/caseFile/factSave";
import type { CaseRecordClient } from "../../../../src/lib/case-system/updateCaseRecord";
import { UUID_PATTERN } from "../../../../src/lib/case-system/events/caseEventRequest";
import { getAuthenticatedOwnedCase, getAuthenticatedUser } from "../../../../src/lib/supabase/serverAuth";
import { readReasonsDraft } from "../../../../src/lib/case-system/forms/reasonsDraft";

const MAX_REQUEST_BYTES = 64_000;
const NO_INTAKE = "This case has no intake to save facts into.";

function authenticatedClient(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const token = (request.headers.get("authorization") || "").match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  return url && key && token
    ? createClient(url, key, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } })
    : null;
}

export async function POST(request: Request) {
  const refused = await refuseUnlessSignedIn(request); if (refused) return refused;
  const raw = await request.text();
  if (raw.length > MAX_REQUEST_BYTES) return NextResponse.json({ error: "Request too large." }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const caseId = typeof body.caseId === "string" ? body.caseId : "";
  if (!UUID_PATTERN.test(caseId)) return NextResponse.json({ error: "A valid selected case is required." }, { status: 400 });
  // The person's choices on offers (No / I'm not sure), kept beside the facts (offerChoice.ts; site owner, 14 Nov 2026).
  const offers = readOfferChoices(body);
  if (!offers.ok) return NextResponse.json({ error: offers.error }, { status: 400 });
  // The Parties record, when sent: refused unless it is well formed (parties.ts readParties).
  const parties = body.parties === undefined ? undefined : readParties(body.parties);
  if (parties === null) return NextResponse.json({ error: "The parties could not be saved: the record is not well formed." }, { status: 400 });
  // A document's links to checklist items (its details on a case page; G4): refused unless well formed.
  const linked = readDocumentLinks(body);
  if (!linked.ok) return NextResponse.json({ error: linked.error }, { status: 400 });
  // A checklist item's answer from the Overview (evidence/elementAnswers.ts): refused unless well formed.
  const answered = readElementAnswers(body);
  if (!answered.ok) return NextResponse.json({ error: answered.error }, { status: 400 });
  // A "No" on an offer, a Parties record, links or checklist answers, saves alone: an empty facts list only beside at least one of them.
  // The drafted reasons the person chose for Form 7A or 9A (forms/reasonsDraft.ts readReasonsDraft; A1b), or null to go back
  // to their own words: refused unless well formed.
  const reasonsDraft = body.reasonsDraft === undefined ? undefined : body.reasonsDraft === null ? null : readReasonsDraft(body.reasonsDraft);
  if (body.reasonsDraft !== undefined && body.reasonsDraft !== null && !reasonsDraft) return NextResponse.json({ error: "The drafted reasons could not be saved: they are not well formed." }, { status: 400 });
  // The drafted reasons offered to the person, saved with the case so the same record is drafted once (the owner's decision 2
  // on #946; forms/reasonsDraft.ts flowWithOfferedDraft): refused unless well formed and keyed (inputKey).
  const offeredDraft = body.reasonsDraftOffered === undefined ? undefined : readReasonsDraft(body.reasonsDraftOffered);
  if (body.reasonsDraftOffered !== undefined && !offeredDraft?.inputKey) return NextResponse.json({ error: "The drafted reasons could not be saved: they are not well formed." }, { status: 400 });
  // A piece of evidence moved to a checklist item, or a file uploaded for it (evidence/evidenceItemLinks.ts): refused unless well formed.
  const evidenceItems = readEvidenceItemChanges(body);
  if (!evidenceItems.ok) return NextResponse.json({ error: evidenceItems.error }, { status: 400 });
  const offersOnly = (offers.offers.length > 0 || Boolean(parties) || linked.links.length > 0 || answered.answers.length > 0 || reasonsDraft !== undefined || Boolean(offeredDraft) || evidenceItems.changes.length > 0) && Array.isArray(body.facts) && body.facts.length === 0;
  const read: ReturnType<typeof readFactWrites> = offersOnly ? { ok: true, writes: [] } : readFactWrites(body);
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: 400 });

  const user = await getAuthenticatedUser(request);
  if (!user) return NextResponse.json({ error: "Authentication is required." }, { status: 401 });
  // Ownership before any write: only the case's id and court are read here.
  const ownedCase = await getAuthenticatedOwnedCase(request, user, caseId, { masterKeys: [] });
  if (!ownedCase) return NextResponse.json({ error: "The selected case could not be found." }, { status: 404 });
  const court = intakeCourtOfRow(ownedCase);
  if (!court) return NextResponse.json({ error: NO_INTAKE }, { status: 409 });
  const supabase = authenticatedClient(request);
  if (!supabase) return NextResponse.json({ error: "Authentication is required." }, { status: 401 });

  // Every linked document is the person's own, in this case, not deleted, and not a court decision (never evidence):
  // read with their own token, so RLS answers for the owner too.
  const documentIds = [...new Set([...linkedDocumentIds(linked.links), ...evidenceItems.changes.flatMap((change) => (change.documentId ? [change.documentId] : []))])];
  if (documentIds.length) {
    const { data: held, error: heldError } = await supabase.from("workspace_documents").select("id,user_type").eq("user_id", user.id).eq("case_id", caseId).is("deleted_at", null).in("id", documentIds);
    const own = new Set((Array.isArray(held) ? held : []).filter((row) => row.user_type !== COURT_DECISION_TYPE).map((row) => row.id as string));
    if (heldError || !documentIds.every((id) => own.has(id))) return NextResponse.json({ error: "That document could not be found in this case." }, { status: 400 });
  }

  const outcome = await saveFactWrites(supabase as unknown as CaseRecordClient, { caseId, userId: user.id, court }, read.writes, undefined, offers.offers, parties, linked.links, answered.answers, reasonsDraft, evidenceItems.changes, offeredDraft ?? undefined);
  if (outcome.ok) return NextResponse.json({ saved: outcome.saved, conflicts: outcome.conflicts, facts: outcome.facts, ...(outcome.parties ? { parties: outcome.parties } : {}) });
  if (outcome.reason === "no-intake-checkpoint") return NextResponse.json({ error: NO_INTAKE }, { status: 409 });
  if (outcome.reason === "rejected") return NextResponse.json({ error: outcome.error }, { status: 400 });
  if (outcome.reason === "not-found") return NextResponse.json({ error: "The selected case could not be found." }, { status: 404 });
  if (outcome.reason === "conflict") return NextResponse.json({ error: "Could not save that just now. Please try again." }, { status: 409 });
  return NextResponse.json({ error: "Could not save that." }, { status: 500 });
}
