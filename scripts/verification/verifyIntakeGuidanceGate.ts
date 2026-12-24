/**
 * Phase 4: the same confirmation/revision policy governs HTTP and presentation.
 * Synthetic owned cases exercise collecting, review, legacy, forged proofs,
 * cross-case/court/account refusal, late responses and stale generated guidance.
 * Actual unauthenticated endpoints are called too: no network, AI or real data.
 * /api/intake/classify-claim-type and /api/intake/depth-turn left the route lists when they were
 * deleted (2 Dec 2026, with the old Small Claims chat).
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { NextRequest } from "next/server";
import { withConfirmedGuidance } from "../../src/lib/security/intakeGuidanceGate";
import { caseGuidanceReady, confirmedIntakeRevision, guidanceIsCurrent, intakeRecordView, needsSavedAnalysis, reconcileReview, remainingEssentialQuestions, transitionReview } from "../../src/lib/case-system/intakeReview";
import { dashboardRecordOf } from "../../app/dashboard/dashboardCases";
import { caseStageWords, stepOfCase } from "../../src/lib/case-system/caseStep";
import { caseIfRightDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { readCaseDrafts } from "../../src/lib/case-system/drafts/caseDrafts";

/**
 * The record My cases builds for a saved case: each column of the page's DASHBOARD_CASE_COLUMNS (read from its source: a
 * Next.js page exports nothing else) read from the case as PostgREST reads it (`a->b` keeps the JSON value, `a->>b` gives
 * text), then dashboardRecordOf. Follows the column list, so a column dropped from it is dropped here too.
 */
const DASHBOARD_PAGE = readFileSync("app/dashboard/page.tsx", "utf8");
const DASHBOARD_CASE_COLUMNS = /\nconst DASHBOARD_CASE_COLUMNS = "([^"]+)";/.exec(DASHBOARD_PAGE)?.[1] ?? "";
function asDashboardSees(master: Record<string, unknown>, court: string, id: string): Record<string, unknown> {
  assert(DASHBOARD_CASE_COLUMNS.includes("master_result->") && /\.select\(DASHBOARD_CASE_COLUMNS\)/.test(DASHBOARD_PAGE), "My cases' column list was not found in app/dashboard/page.tsx, or the page does not select it");
  const columns: Record<string, unknown> = { id, court_path: court };
  const row: Record<string, unknown> = {};
  for (const part of DASHBOARD_CASE_COLUMNS.split(",")) {
    const [alias, expression = alias] = part.includes(":") ? part.split(":") : [part];
    const steps = expression.split(/(->>?)/);
    if (steps[0] !== "master_result") { row[alias] = columns[alias] ?? null; continue; }
    let value: unknown = master;
    for (let at = 1; at < steps.length; at += 2) value = value && typeof value === "object" ? (value as Record<string, unknown>)[steps[at + 1]] : undefined;
    const asText = steps[steps.length - 2] === "->>";
    row[alias] = value === undefined || value === null ? null : asText && typeof value !== "string" ? JSON.stringify(value) : value;
  }
  return dashboardRecordOf(row, DASHBOARD_CASE_COLUMNS).master_result as Record<string, unknown>;
}
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { CONFIRM_ON_TOGETHER_FIRST } from "../../src/lib/case-system/copy/flowCopy";
import { ownedCaseColumns } from "../../src/lib/supabase/serverAuth";
import { caseHalted, SAFETY_HALT_KEY } from "../../src/lib/case-system/intake/dangerWords";
import { POST as smallClaimsPost } from "../../app/api/small-claims/analyze/route";
import { POST as familyPost } from "../../app/api/family/analyze/route";
import { POST as civilPost } from "../../app/api/civil/analyze/route";
import { POST as stagePost } from "../../app/api/case/stage-answer/route";
import { POST as safetyPost } from "../../app/api/intake/safety-check/route";
const id = "11111111-1111-4111-8111-111111111111";
const revision = "22222222-2222-4222-8222-222222222222";
const newer = "33333333-3333-4333-8333-333333333333";
const owner = "44444444-4444-4444-8444-444444444444";
async function main() {
  // The gate's own read of the case carries the halt marker and the saved check (round 0.3:
  // the identity-only read it used dropped them, so the server halt of 8 Dec never reached this gate).
  {
    const gateSource = readFileSync("src/lib/security/intakeGuidanceGate.ts", "utf8");
    const ownedRead = /owned: \(request, user, id\) => getAuthenticatedOwnedCase\(([^)]*)\)/.exec(gateSource)?.[1] ?? "";
    assert(ownedRead && !/masterKeys|intakeIdentityOnly/.test(ownedRead), `the gate reads the whole saved case (${ownedRead})`);
    assert(ownedCaseColumns(undefined).split(",").includes("master_result"), "a read with no keys selects the whole master_result");
    assert.equal(caseHalted({ [SAFETY_HALT_KEY]: { at: "2026-12-10T00:00:00Z" } }), true, "a whole case carrying the halt marker is halted");
    console.log("PASS the gate's read of the case carries the halt");
  }
  for (const court of ["small-claims", "family", "civil"] as const) {
    const cp: Checkpoint = { version: 1, flowId: id, courtPath: court, revision, inputRevision: revision, sections: { story: { text: "Synthetic facts for initial intake", location: { city: "Toronto", province: "Ontario" } }, builder: {} } };
    assert.throws(() => transitionReview(transitionReview({}, cp, "review", revision, "now"), cp, "confirm", revision, "now"), /initial questions/);
    cp.sections.builder.initialUnknowns = remainingEssentialQuestions(cp).map(question => question.id);
    const workflow = transitionReview(transitionReview({}, cp, "review", revision, "now"), cp, "confirm", revision, "now");
    const master: Record<string, unknown> = { intakeCheckpoint: cp, workflowStatus: {}, guidanceInputRevision: revision, analysis: { text: "Synthetic procedural result" }, intakeData: { facts: "Synthetic facts", analysis: { text: "Nested old guidance" }, masterResultPatch: { old: "guidance" } }, documents: { retained: true }, evidence: { retained: true } };
    let calls = 0;
    let mutateDuringWork = false;
    const request = (caseId = id, expected = revision) => new Request("http://localhost/api/case/review", { method: "POST", headers: { "Content-Type": "application/json", "x-courtsimplified-input-revision": expected }, body: JSON.stringify({ caseId, courtPath: court, intakeCompleted: true }) });
    const deps = { authenticate: async () => ({ id: owner }), owned: async (_request: Request, user: { id: string }, caseId: string) => user.id === owner && caseId === id ? { id, court_path: court, master_result: master } : null };
    const handler = async () => { calls++; if (mutateDuringWork) cp.inputRevision = newer; return Response.json({ proceduralOverview: true }); };
    const guarded = withConfirmedGuidance(handler, { court, currentAnalysis: true, requireRevision: true }, deps);
    for (const state of [{}, { intakeCompleted: true }, transitionReview({}, cp, "review", revision, "now")]) {
      master.workflowStatus = state;
      assert.equal((await guarded(request())).status, 409);
    }
    assert.equal(calls, 0, "unconfirmed requests never start full guidance generation");
    master.workflowStatus = workflow;
    assert.equal((await guarded(request(newer))).status, 404);
    assert.equal((await guarded(request(id, newer))).status, 409);
    assert.equal((await withConfirmedGuidance(handler, { court: court === "civil" ? "family" : "civil" }, deps)(request())).status, 409);
    assert.equal((await withConfirmedGuidance(handler, {}, { ...deps, authenticate: async () => ({ id: newer }) })(request())).status, 404);
    const allowed = await guarded(request());
    assert.equal(allowed.status, 200);
    assert.match(allowed.headers.get("cache-control") ?? "", /no-store/);
    assert(guidanceIsCurrent(master, court, id));
    // A court whose guidance is a saved AI analysis never reveals one made for another revision. Small Claims never needs
    // one: its next step is built from the record (round 0.3: eleven routes refused every Small Claims case for want of it).
    const analysed = needsSavedAnalysis(court);
    master.guidanceInputRevision = newer;
    assert.equal((await guarded(request())).status, analysed ? 409 : 200, analysed ? "new confirmation cannot reveal guidance from another revision" : "Small Claims needs no saved analysis");
    master.guidanceInputRevision = revision;
    mutateDuringWork = true;
    assert.equal((await guarded(request())).status, 409, "late guidance is discarded after material edits");
    assert.equal(guidanceIsCurrent(master, court, id), false);
    const safe = intakeRecordView(master, court, id);
    assert.equal(safe.analysis, undefined);
    assert.deepEqual(safe.intakeData, { facts: "Synthetic facts" });
    assert.deepEqual(safe.documents, { retained: true });
    assert.deepEqual(safe.evidence, { retained: true });
    assert(master.analysis, "withholding guidance never destroys the saved record");
    console.log(`PASS ${court}: server confirmation, ownership, revision leases, legacy and stale guidance`);
    // One confirmation (site owner, 10 Dec 2026, round 0.3; intakeReview.ts confirmedIntakeRevision). Small Claims: the case
    // pages open before "Yes, this is right" (owner, 9 Dec), so a story fact waiting on that Yes refuses nothing (it fills no
    // box and counts no deadline: the case file, check 21); and an answer changed after it (the Yes itself changes answers)
    // never asks for page 1's review again. Live, 10 Dec: refusing before the Yes left page 2's next step "could not load".
    // Civil and Family: their review's Confirm, asked again after a change, and their saved analysis, as before.
    mutateDuringWork = false;
    cp.inputRevision = revision;
    if (!analysed) {
      const SERVED_Q = "sc-date-defendants-claim-served";
      const answersBefore = cp.sections.builder.initialAnswers;
      cp.sections.builder.initialAnswers = { ...((answersBefore as Record<string, string>) ?? {}), [SERVED_Q]: "2026-11-20" };
      cp.sections.builder.storyHeld = { [SERVED_Q]: { value: "2026-11-20", quote: "On November 20, 2026 I was served." } };
      assert.equal((await guarded(request())).status, 200, "a story fact waiting on \"Yes, this is right\" refuses nothing: the case pages open before it");
      cp.sections.builder.storyHeld = {};
      master.workflowStatus = transitionReview({}, cp, "review", revision, "now");
      const notFinished = await guarded(request());
      assert.equal(notFinished.status, 409, "page 1 not finished still refuses");
      assert.equal(((await notFinished.json()) as { error?: string }).error, CONFIRM_ON_TOGETHER_FIRST, "the refusal names page 2 and its Yes, never the old review");
      master.workflowStatus = workflow;
      if (answersBefore === undefined) delete cp.sections.builder.initialAnswers;
      else cp.sections.builder.initialAnswers = answersBefore;
      delete cp.sections.builder.storyHeld;
    } else {
      master.guidanceInputRevision = newer;
      assert.equal((await guarded(request())).status, 409, `${court} still needs its saved analysis`);
      master.guidanceInputRevision = revision;
    }
    // An answer changed after the confirmation (reconcileReview, as every save does): Small Claims stays confirmed at the
    // newest answers; Civil and Family are asked to review and confirm again.
    {
      const before = { ...cp };
      const after: Checkpoint = { ...cp, inputRevision: newer };
      master.intakeCheckpoint = after;
      master.workflowStatus = reconcileReview(workflow, before, after);
      assert.equal(confirmedIntakeRevision(master, court, id), analysed ? null : newer, analysed ? `${court}: a change after Confirm asks to confirm again` : "Small Claims: a change after the confirmation keeps it, at the newest answers");
      if (!analysed) assert.equal((await withConfirmedGuidance(handler, { court }, deps)(request(id, newer))).status, 200, "Small Claims: a route answers after a change, with no review again");
      // My cases reads only some columns of each case (dashboardCases.ts) and must give the case page's answer (the review
      // of the round 0.3 leftovers, B1: with the checkpoint's ids alone, this case read "not confirmed" on My cases).
      assert.equal(caseGuidanceReady(asDashboardSees(master, court, id), court, id), caseGuidanceReady(master, court, id), `${court}: My cases reads a change after Confirm as the case page does`);
      // And what its card shows: the stage words, the if-right deadline and the drafts, from a case with a confirmed stage
      // (the second review of the leftovers PR, L4: a column dropped from the list left the confirmation alone and passed).
      {
        const pathway = court as Parameters<typeof caseStageWords>[1];
        const card = (record: Record<string, unknown>) => JSON.stringify({ stage: caseStageWords(record, pathway, "2026-12-10"), ifRight: caseIfRightDeadline(record, court, stepOfCase(record, pathway) || null, "2026-12-10"), drafts: readCaseDrafts(record).length });
        const withStage = { ...master, position: { confirmedStage: "trial" } };
        assert(caseStageWords(withStage, pathway, "2026-12-10"), `${court}: the card test's case has stage words to compare`);
        assert.equal(card(asDashboardSees(withStage, court, id)), card(withStage), `${court}: My cases' card shows what the full case gives`);
      }
      // A change that leaves page 1 unfinished (the story emptied, the questions started again) is no longer confirmed, in
      // every court: nothing opens on the old confirmation (the second review of #723).
      const unfinished: Checkpoint = { ...cp, inputRevision: newer, sections: { ...cp.sections, story: { text: "", location: { city: "", province: "Ontario" } } } };
      master.intakeCheckpoint = unfinished;
      master.workflowStatus = reconcileReview(workflow, before, unfinished);
      assert.equal(confirmedIntakeRevision(master, court, id), null, `${court}: a change that leaves page 1 unfinished is not confirmed`);
      assert.equal(caseGuidanceReady(asDashboardSees(master, court, id), court, id), false, `${court}: My cases agrees a change that leaves page 1 unfinished is not confirmed`);
      master.intakeCheckpoint = cp;
      master.workflowStatus = workflow;
    }
    console.log(`PASS ${court}: the one confirmation, and a saved analysis only where the court has one`);
  }
  for (const [name, post] of [["small-claims", smallClaimsPost], ["family", familyPost], ["civil", civilPost], ["stage-answer", stagePost], ["safety-check", safetyPost]] as const) {
    const response = await post(new Request(`http://localhost/api/${name}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input: {}, caseId: id, intakeCompleted: true }) }) as never);
    assert.equal(response.status, 401, `${name} actual HTTP handler refuses forged/anonymous completion`);
  }
  const protectedRoutes = ["small-claims/analyze", "family/analyze", "civil/analyze", "case/stage-answer", "case/review", "case/read", "case/story-fit", "case/reasons-draft", "case/strategy", "assistant/law", "guided-assistant", "generate-form", "rules/procedures", "intake/sourced-questions", "workspace/documents/analyse", "workspace/documents/decision-help", "workspace/export", "workspace/exhibit-book", "cases/form-applicability", "cases/events", "cases/chat", "workspace/organisation"];
  for (const route of protectedRoutes) {
    assert.match(readFileSync(`app/api/${route}/route.ts`, "utf8"), /withConfirmedGuidance\(/, `${route} must retain HTTP enforcement`);
    const imported = await import(pathToFileURL(path.resolve(`app/api/${route}/route.ts`)).href);
    const handlers = (imported.default ?? imported) as Record<string, (request: NextRequest) => Promise<Response>>;
    const methods = route === "cases/form-applicability" ? ["GET", "PATCH"] : ["cases/chat", "workspace/exhibit-book"].includes(route) ? ["GET", "POST"] : ["workspace/export", "workspace/organisation", "cases/events"].includes(route) ? ["GET"] : ["POST"];
    for (const method of methods) {
      const url = `http://localhost/api/${route}?caseId=${id}${route === "workspace/organisation" ? "&view=timeline" : ""}`;
      const response = await handlers[method](new NextRequest(url, { method, headers: { "Content-Type": "application/json", "x-courtsimplified-case-id": id }, ...(method === "GET" ? {} : { body: JSON.stringify({ caseId: id, intakeCompleted: true }) }) }));
      assert.equal(response.status, 401, `${route} ${method}: actual HTTP export must reject anonymous forged confirmation`);
    }
  }
  // GUESTS (site owner, 2026-10-18): no guidance route serves a guest, with or
  // without a case id — every analysis needs the AI safety check, which needs an account.
  for (const [name, post] of [["small-claims", smallClaimsPost], ["family", familyPost], ["civil", civilPost], ["stage-answer", stagePost]] as const) {
    const response = await post(new Request(`http://localhost/api/${name}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input: {} }) }) as never);
    assert.equal(response.status, 401, `${name}: an anonymous request with no case is refused too`);
  }
  const independentRoutes = ["case/understand", "classify-court-path", "intake/guided-turn", "intake/safety-check", "intake/tidy-wording", "law/explain", "cases", "cases/position", "cases/facts", "cases/forms/filled", "cases/drafts", "cases/event-candidates", "workspace/documents", "workspace/documents/upload-url", "workspace/documents/extract", "workspace/documents/link", "workspace/documents/file/[id]/[name]", "workspace/communications", "canlii/case", "site-access", "switches"];
  // The communication log's Add (round of 10 Dec 2026, Part 2.5): the person's own entry in their own case, no
  // guidance and no model, like workspace/documents; it refuses anyone not signed in.
  const { POST: communicationsPost } = await import("../../app/api/workspace/communications/route");
  const anonymousEntry = await communicationsPost(new NextRequest("http://localhost/api/workspace/communications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ caseId: id, occurredOn: "2026-08-10", direction: "received", method: "email", summary: "A test entry" }) }));
  assert.equal(anonymousEntry.status, 401, "workspace/communications: an anonymous entry is refused");
  // The fact record's writer (case core G0) records facts before any confirmation, like cases/position; it refuses anyone not signed in.
  const { POST: factsPost } = await import("../../app/api/cases/facts/route");
  const anonymousFacts = await factsPost(new Request("http://localhost/api/cases/facts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ caseId: id, facts: [{ fact: "otherParty", state: "removed" }] }) }));
  assert.equal(anonymousFacts.status, 401, "cases/facts: an anonymous fact write is refused");
  // The filled official form (site owner, 14 Nov 2026): the person's own case only, signed in; no model is called. It
  // refuses anyone not signed in (or answers that form completion is paused), never a PDF.
  const { POST: filledPost } = await import("../../app/api/cases/forms/filled/route");
  const anonymousForm = await filledPost(new Request("http://localhost/api/cases/forms/filled", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ caseId: id, form: "small-claims/7A" }) }));
  assert.ok([401, 403].includes(anonymousForm.status) && !String(anonymousForm.headers.get("content-type")).includes("pdf"), `cases/forms/filled: an anonymous request is refused (got ${anonymousForm.status})`);
  const actualRoutes = readdirSync("app/api", { recursive: true }).map(String).filter(name => /route\.ts$/.test(name)).map(name => name.replaceAll("\\", "/").replace(/\/route\.ts$/, ""));
  assert.deepEqual(actualRoutes.sort(), [...protectedRoutes, ...independentRoutes].sort(), "new API routes require an explicit presentation/security audit");
  assert(!readFileSync("app/api/intake/safety-check/route.ts", "utf8").includes("withConfirmedGuidance"), "urgent safety information must not wait for confirmation");
  console.log("PASS actual HTTP refusals and complete API surface inventory");
}
void main().catch(error => { console.error(error instanceof Error ? error.message : "FAIL guidance gate"); process.exitCode = 1; });
