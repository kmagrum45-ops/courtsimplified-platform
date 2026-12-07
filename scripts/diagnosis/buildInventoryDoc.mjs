// One-off generator of docs/status/engine-inventory.md from the read-only draft (docs/status/engine-inventory-draft.md) plus the
// resolved verdicts below and the static import graph (scripts/diagnosis/importGraph.mjs). Run from the repository root:
//   node scripts/diagnosis/importGraph.mjs > graph.json
//   node scripts/diagnosis/buildInventoryDoc.mjs <draft.md> <graph.json> > docs/status/engine-inventory.md
import fs from "node:fs";

const [draftPath, graphPath] = process.argv.slice(2);
const graph = JSON.parse(fs.readFileSync(graphPath, "utf8")).files;
const lines = fs.readFileSync(draftPath, "utf8").split("\n");

const DEL = "DELETE";
// first cell of the draft row -> [verdict, reason]. Every row that said UNKNOWN is resolved here (R13).
const R = {
  "authority/authorityVerificationEngine.ts": [DEL, "Authority chain (4 engines + authorityRetrievalEngine): called only by masterCaseBridge and the brain, which store the result in the saved master case; no screen reads it (only `legalKnowledge?: any` in builderTypes.ts:132, unread). retrieval/citationCheck.ts is the kept citation checker (CLAUDE.md s. 2). The verified seed registry is law information: it MOVES/stays, only the engines go"],
  "authority/authorityWeightEngine.ts": [DEL, "Same chain as authorityVerificationEngine; weighting authorities is close to grading (s. 3)"],
  "authority/citationSafetyEngine.ts": [DEL, "Same chain; second citation checker beside retrieval/citationCheck.ts"],
  "authority/jurisdictionAuthorityEngine.ts": [DEL, "Same chain; one caller inside it"],
  "authority-intelligence/authorityRetrievalEngine.ts": [DEL, "Same chain; third path for law beside retrieval/ (checked answer) and knowledge/; its output is unread. Brain call at courtSimplifiedBrain.ts:732 is cut in the same PR after a check that the brain's prompt does not use it"],
  "civilCaseFileCatalogEngine.ts": ["KEEP", "Civil chain, live: /api/civil/analyze is fetched at CivilIntake.tsx:759 and the screen shows the master result. Different court from familyCaseFileCatalogEngine (not one job). Civil/Family belong to Job 6"],
  "civilEvidenceEngine.ts": ["KEEP", "Civil gaps for the Civil chain (319 lines, input is the Civil case data); after evidenceEngine.ts goes, the evidence engines are three different jobs: brain (evidenceIntelligenceEngine), Civil, Family. Revisit in Job 6"],
  "civilMasterCaseEngine.ts": ["KEEP", "Owner of the Civil chain; output read at CivilIntake.tsx:337-466 (formRouting, strategy, dashboardSummary, masterCase)"],
  "civilNarrativeEngine.ts": ["KEEP", "Civil chain; narrative stored as civilNarrative (civilIntakeCanonicalAdapter.ts:330). Wording is a draft suggestion. Not shown on a screen found by grep; Job 6 decides"],
  "civilStrategyEngine.ts": ["KEEP", "Civil chain; its output IS shown (CivilIntake.tsx:366-434 proofGaps, tacticalNextMoves, readinessStrategy). OWNER DECISION NEEDED, not mine: CLAUDE.md s. 3 allows strategy only inside the strategy feature behind STRATEGY=on"],
  "claimDraftEngine.ts": ["KEEP", "The live Small Claims claim drafter (drafts/startingDocumentDraft.ts:55, shown at app/builder/page.tsx and app/cases/[id]/drafts/page.tsx). `form7ADraftFields` (caseFile.ts:1403) has no caller outside tests: delete that function with the form PR (a3)"],
  "contradictions/contradictionDetectionEngine.ts": [DEL, "Called by masterCaseBridge only; result stored in the master case (`credibilityRiskScore`, overallRisk): nothing reads it. The contradictions people see come from the brain (courtSimplifiedBrain.ts:1492), not this engine. Credibility/risk scores are s. 3 territory"],
  "contradictions/credibilityRiskEngine.ts": [DEL, "Risk levels and scores (minimal to critical) of the person's own credibility, stored and unread; s. 3 forbids risk scores. Cut with contradictionDetectionEngine and the bridge's buildCredibilityAnalysis"],
  "family/childSupportDraftEngine.ts": ["KEEP", "Live on the Family child-support screen (ChildSupportIntake.tsx:56). Its amounts are support amounts, not the claim amount: not a second reader of the nine facts' amount"],
  "familyAffidavitNarrativeEngine.ts": ["KEEP", "Family chain; as civilNarrativeEngine"],
  "familyCaseFileCatalogEngine.ts": ["KEEP", "Family chain; different court from the Civil catalogue"],
  "familyEvidenceEngine.ts": ["KEEP", "Family gaps for the Family chain (692 lines, Family rules); see civilEvidenceEngine"],
  "familyMasterCaseEngine.ts": ["KEEP", "Owner of the Family chain; /api/family/analyze fetched at FamilyIntake.tsx:739"],
  "familyStrategyEngine.ts": ["KEEP", "Family chain; strategy outside the strategy switch is the owner's decision (s. 3), as civilStrategyEngine. `recommendedForms` (:217) is a second form worker: goes to STEP_PRACTICAL in the form PR (a3 / Job 6)"],
  "intelligence/elementProofEngine.ts": [DEL, "Only caller the brain (courtSimplifiedBrain.ts:46); its result is read only by masterCaseBridge (stored). No screen reads `elementProofAnalysis`. intake/depth/elementStateMap.ts and flow/elementMapForKind.ts are the element maps the screens use. Proof status per element is close to grading (s. 3)"],
  "knowledge/knowledgeRetrievalEngine.ts": ["KEEP", "Live through the chat (legalReasoningCoordinator -> guidedAssistantOrchestrator, /api/guided-assistant, fetched at CourtAssistantChat.tsx:1029). OPEN FOR THE OWNER AND STREAM (b): doctrine seeds are all not-verified (SITE_MAP line 835), CLAUDE.md s. 2"],
  "sideChange.ts": ["KEEP", "Read the body: it empties the old side's answers when the side changes; it does not read a side from words. Not a second reader"],
  "intake/roleView.ts": ["KEEP", "Read the header: chooses which existing kind's wording a defendant sees (defendantViews.json); wording, not a reading of side"],
  "situation/situation.ts": ["KEEP", "The start answers' own store (side given by the person, court of papers); declared as the owner's own input in verifySideOneOwner.ts"],
  "stage-map/suggestedStep.ts": ["KEEP", "Called by caseStep.ts:35 as its named suggestion source (a suggestion the person confirms, s. 4); stays unless a1 folds it into caseStep.ts"],
  "stage-map/resolveStage.ts + stage-map/resolveCasePosition.ts": ["KEEP", "resolveCasePosition is read by content-library/stageAnswerView.ts:38 (live); resolveStage is its model step (AI chooses the stage, s. 2a). Only the ROUTE app/api/case/resolve-stage has no client fetch: stream (b) decides it"],
  "casePosition.ts": ["KEEP", "The saved-position store, 30 non-test callers; not a decider"],
  "intake/claimTypes.ts (+ civilClaimTypes.ts, familyMatterTypes.ts)": ["KEEP", "Claim-type catalogue DATA (information, never deleted). Two catalogues (intake/ and claim-types/) answer different questions (the question bank vs the barring-profile data); merging them is a MOVE in the kind-of-claim PR (a3), not a delete"],
  "intelligence/tribunalSignals.ts": ["KEEP", "Read the header: the one shared tribunal rule moved out of courtPathClassifier (9 Nov 2026) so the browser and server read one copy; keyword court area also in conversationIntelligenceEngine.inferCourtArea: that one folds into this file (a3 kind of claim / verdict)"],
  "results/scResults.ts, results/deadlineLines.ts, results/ownClaimStep.ts, results/lawAdvice.ts": ["KEEP", "Small Claims results lines, live (StageAnswerPanel, ResultsBlocks, CaseQuestions, CaseTogether). `limitationLine`/`limitationWhat` read the dates owner? check belongs to a1 (dates)"],
  "intelligence/courtSimplifiedBrain.ts": ["KEEP", "Live: civilIntakeCanonicalAdapter.ts:309 and familyIntakeCanonicalAdapter.ts:197 (Civil and Family analyze); its Small Claims caller is the unused route. Its own limitation (`buildLimitationAssessments`) and amount reads go to the owners in the date and amount PRs (a1, a2); its authority, element-proof and master-case calls are cut (rows above)"],
  "contracts/masterCaseBridge.ts": [DEL, "One caller (the brain, :66 and :2960). The master case it builds is merged into the saved record at app/builder/page.tsx:849-907 but its fields are read only for courtPath/province in form-applicability/route.ts:149 and the case file is built from the record, not from it (caseFileOfMaster.ts does not read masterCase). Cut after the PRs that edit app/builder/page.tsx merge (a1/a3 own it)"],
  "orchestration/civilIntakeCanonicalAdapter.ts, orchestration/familyIntakeCanonicalAdapter.ts": ["KEEP", "Live: run the Civil/Family chain for CivilIntake and FamilyIntake and the two analyze routes"],
  "chat/libraryChat.ts, chat/assembleChatAnswer.ts": [DEL, "Not reachable from app/ (its route was removed 2026-10-14); callers are scripts/eval/chatCases.ts and their two tests; declared dormant in verifyReachability.ts. Delete with the eval script and tests after stream (b) confirms it is not an AI site they track (test:ai-call-sites)"],
  "app/api/small-claims/analyze/route.ts": [DEL, "No client fetch anywhere in app/ or src/ (grep of the path, and of `/analyze` built dynamically: only civil and family are fetched); only harness stubs in tests/. Stream (b) owns the route; the engine behind it (smallClaimsIntelligenceEngine.ts) goes in the same PR"],
  "app/api/civil/analyze/route.ts": ["KEEP", "Fetched at CivilIntake.tsx:759"],
  "app/api/family/analyze/route.ts": ["KEEP", "Fetched at FamilyIntake.tsx:739"],
  "app/api/case/resolve-stage/route.ts": [DEL, "No client fetch; a comment in stage-answer/route.ts:8 only. Stream (b) owns the route; resolveCasePosition stays (read by stageAnswerView)"],
  "app/api/case/understand/route.ts": ["KEEP", "Fetched at HomeLocationGate.tsx:378: reads the story; classify-court-path (:468) names the court: two different jobs"],
  "app/api/intake/guided-turn/route.ts": ["KEEP", "Harness stubs it with page.route (story-pack.spec.ts) so a client reaches it, though grep finds no literal fetch; stream (b) owns it. Kept until (b) reports"],
};
// rows that carry a partial UNKNOWN in the verdict text
const PARTIAL = {
  "intelligence/intakeNormalizationEngine.ts": ["KEEP", "The brain's story reader for the Civil/Family chain (courtSimplifiedBrain.ts:2595); its money reading MERGES INTO claimAmount.ts in the amount PR (a2)"],
  "intelligence/smallClaimsIntelligenceEngine.ts": [DEL, "Only caller app/api/small-claims/analyze/route.ts:7, which no client fetches; 24 tests test only it (they go with it). Its 19 own side reads (verifySideOneOwner.ts DECLARED) leave the list with it (a1). Delete in the same PR as the route, after (b)"],
};
const jobOf = (touches) => {
  const t = touches.toLowerCase();
  const jobs = [];
  if (/side|dates|step/.test(t)) jobs.push("a1");
  if (/other party|amount/.test(t)) jobs.push("a2");
  if (/form|fee|court office|kind/.test(t)) jobs.push("a3");
  return jobs.join("+") || "e";
};

const out = [];
let section = "";
const rows = [];
for (const raw of lines) {
  if (raw.startsWith("### ")) section = raw;
  if (!raw.startsWith("| ") || raw.startsWith("| File |") || raw.startsWith("|---")) continue;
  const cells = raw.split(" | ").map((c, i, a) => (i === 0 ? c.replace(/^\| /, "") : i === a.length - 1 ? c.replace(/ \|$/, "") : c));
  if (cells.length !== 9) continue;
  const [file, decides, touches, callers, tests, same, verdict, reason] = cells;
  let v = verdict, why = reason;
  const hit = R[file] ?? PARTIAL[file];
  if (hit) { v = hit[0]; why = hit[1]; }
  const mFile = file.split(/[ ,+]/)[0];
  const full = ["src/lib/case-system/" + mFile, "src/lib/" + mFile, mFile].find((p) => graph[p]);
  const reach = full ? (graph[full].reachableFromApp ? "yes" : "NO") : (mFile.startsWith("app/") ? "route" : "?");
  rows.push({ section, file, decides, touches, callers, tests, same, v, why, job: jobOf(touches), reach });
}
const sections = [...new Set(rows.map((r) => r.section))];
const count = (f) => rows.filter(f).length;
out.push("# Engine and duplicate inventory (completed table, Job 2b / stream e)");
out.push("");
out.push("Branch fix/cleanup-inventory from origin/main b93bed9f, 2026-12-06. Completes docs/status/engine-inventory-draft.md (read-only draft of b96a4fcf). **Table ready, needs a separate reviewer** (re-check callers and verdicts on at least 30 rows and on every DELETE row).");
out.push("");
out.push("## How the 'executed' column was filled: UNMEASURED");
out.push("");
out.push("The owner allowed one bounded local coverage run (production build with NODE_V8_COVERAGE against staging, stories, stop). Not done, and why: the site builds with Next 16 and Turbopack, so V8 coverage of the server comes out as bundled chunks that need server source maps to map back to src/ files; the server must flush coverage on exit, and on Windows a killed `next start` does not (it needs a stop-file wrapper); a failure of any of the three costs a full build plus a 7-minute live run at the lowest priority. Judged not reachable in one attempt of reasonable effort (item 5 of the owner's note). So every row's **Executed** column is **UNMEASURED** (not yes, not no).");
out.push("");
out.push("What replaces it, and what each proves:");
out.push("- **Static reachability** (scripts/diagnosis/importGraph.mjs, 1332 files, type imports counted, test files excluded): column Reach = yes/NO from any non-test file under app/. Reachable by import is not executed.");
out.push("- **Client fetch search** for every route (grep of the path in app/ src/ scripts/ tests/ .github/): fetched by a screen, or not (rows in D).");
out.push("- **Reading the body** where a verdict turns on what a function does (sideChange, roleView, tribunalSignals, credibilityRiskEngine, claimDraftEngine, the civil and family result reads at CivilIntake.tsx).");
out.push("- A route-level execution record is possible without a build: run `npx vercel logs <preview> --json` right after a live run (retention is short: a log read 6 Dec held only the last minutes). Not used; noted for the next full run.");
out.push("");
out.push("## Counters (this table; every PR after this lowers or keeps them)");
out.push("");
out.push("| Counter | Value |");
out.push("|---|---|");
out.push(`| Table rows | ${rows.length} |`);
out.push(`| UNKNOWN rows | ${count((r) => /UNKNOWN/.test(r.v))} (draft: 42) |`);
out.push(`| Rows with verdict DELETE | ${count((r) => r.v === DEL)} (rows may hold several files) |`);
out.push(`| Rows with verdict MERGE INTO | ${count((r) => /^MERGE INTO/.test(r.v))} |`);
out.push(`| Rows with verdict KEEP / MOVE | ${count((r) => r.v === "KEEP")} / ${count((r) => r.v === "MOVE")} |`);
out.push("| Engine files (`*Engine.ts` under src/lib) | 35 |");
out.push("| Files under src/lib/case-system | 374 (365 `.ts`/`.tsx`) |");
out.push("| Files under case-system not reachable from app/ | 7 (factMeanings, factPlaces, assembleChatAnswer, libraryChat, understoodLines, statutoryProvisions, storyDataRegistry); the first, second, sixth and seventh are build-time declarations used by their tests (KEEP) |");
out.push("");
out.push("Job column: a1 side/dates/step, a2 other party/amount, a3 form/fee/court office/kind of claim (that stream deletes or moves it in its fact PR, not stream e), e = stream e. Verdict DELETE where callers exist means: the output is stored or unread, and the callers are cut in the same PR (stated per row).");
out.push("");
for (const s of sections) {
  out.push(s);
  out.push("");
  out.push("| File | Decides or computes | Touches | Non-test callers | Tests | Same job as | Verdict | Reason | Job | Reach (static) | Executed by |");
  out.push("|---|---|---|---|---|---|---|---|---|---|---|");
  for (const r of rows.filter((x) => x.section === s)) out.push(`| ${r.file} | ${r.decides} | ${r.touches} | ${r.callers} | ${r.tests} | ${r.same} | ${r.v} | ${r.why} | ${r.job} | ${r.reach} | UNMEASURED |`);
  out.push("");
}
process.stdout.write(out.join("\n"));
