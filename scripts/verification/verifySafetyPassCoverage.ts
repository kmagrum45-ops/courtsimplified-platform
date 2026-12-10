/**
 * Every court path that accepts a free-text narrative runs the safety pass
 * before extraction.
 *
 *   npm run test:safety-coverage
 *
 * COSTS NOTHING. Source scanning and one pure import. No model call.
 *
 * WHY THIS EXISTS
 *
 * For months the safety pass ran on ONE path out of three. Small Claims called
 * it; Family and Civil did not. The path most likely to carry a real
 * disclosure of danger — family — was one of the two where nothing read it.
 *
 * Nothing caught it, and nothing could have. `verifySafetyPassRegression`
 * tests how the classifier behaves GIVEN that it runs. `verifyIntakeCoverage`
 * tests content coverage. Neither asks the question this file asks: ON WHICH
 * PATHS DOES THE SAFETY PASS RUN AT ALL.
 *
 * The cause is recorded in OUTSTANDING_ISSUES section 0k. In short, a cost
 * constraint ("it calls a paid model, so the route needs auth") became a
 * safety constraint ("so paths without accounts get no check") through four
 * individually-sound steps that nobody ever stated as one sentence.
 *
 * THE PROPERTY, and why it is a property rather than a list:
 *
 *   An intake component that collects a free-text narrative must call
 *   runClientSafetyCheck (or orchestrateIntakeTurn, which calls runSafetyPass
 *   server-side) before it submits that narrative for analysis.
 *
 * It fails when a NEW path is added without the check, which is exactly how
 * this gap appeared. It does not pin today's three paths, and adding a fourth
 * intake will fail it until that intake is wired — which is the point.
 *
 * WHAT IT DELIBERATELY DOES NOT ASSERT:
 *   - That the classification is correct. That is verifySafetyPassRegression.
 *   - HOW a path responds. Small Claims and Civil halt on immediate-danger;
 *     family shows resources and continues, by an explicit product decision
 *     recorded in FamilyIntake.tsx. Divergence there is intended, and pinning
 *     it would make a deliberate change look like a regression.
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { caseHalted as caseHaltedRule } from "../../src/lib/case-system/intake/dangerWords";

const REPO_ROOT = path.resolve(__dirname, "..", "..");
const INTAKE_DIR = path.join("app", "builder", "_components");

let failures = 0;

function check(name: string, ok: boolean, detail?: string): void {
  if (ok) {
    console.log(`pass  ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

function read(relative: string): string {
  return fs.readFileSync(path.join(REPO_ROOT, relative), "utf8");
}

/**
 * An intake component is one that submits a narrative for analysis. Detected
 * by behaviour rather than by a hardcoded filename list, so a new intake is
 * picked up automatically.
 *
 * The two markers together are what make this specific: a file that merely
 * mentions `facts` is not an intake, and a file that posts somewhere is not
 * necessarily submitting a narrative.
 */
function narrativeIntakeComponents(): string[] {
  const dir = path.join(REPO_ROOT, INTAKE_DIR);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((name) => /Intake\.tsx$/.test(name))
    .filter((name) => {
      const text = fs.readFileSync(path.join(dir, name), "utf8");
      // Collects a free-text narrative AND submits it somewhere.
      const collectsNarrative = /\bfacts\b/.test(text) || /storyText/.test(text);
      const submits = /handleAnalyze|onComplete\(|\/api\//.test(text);
      return collectsNarrative && submits;
    })
    .map((name) => path.join(INTAKE_DIR, name));
}

/** The two legitimate ways to reach the pass. */
const CLIENT_CALL = /(?:runClientSafetyCheck|ensureSafetyChecked)\s*\(/;
const SERVER_TURN = /orchestrateIntakeTurn|\/api\/intake\/guided-turn/;

function main(): void {
  const components = narrativeIntakeComponents();

  check(
    "at least one narrative intake component was found (the scan is not silently empty)",
    components.length > 0,
    `looked in ${INTAKE_DIR} for *Intake.tsx that collect a narrative and submit it`,
  );

  console.log(`\nnarrative intakes found: ${components.length}`);
  for (const component of components) console.log(`  ${component}`);
  console.log("");

  for (const component of components) {
    const text = read(component);
    const viaClient = CLIENT_CALL.test(text);
    const viaServer = SERVER_TURN.test(text);

    check(
      `${path.basename(component)} runs the safety pass before analysis`,
      viaClient || viaServer,
      "No call to runClientSafetyCheck and no server-orchestrated turn. A path " +
        "that takes a user's account of what happened and never runs it past " +
        "the safety pass is the defect this check exists for. See " +
        "src/lib/case-system/intake/clientSafetyCheck.ts.",
    );
  }

  // Server-verified authentication is mandatory for paid AI, while safety
  // resources and authenticated safety checks must not depend on confirmation.
  {
    const route = read(path.join("app", "api", "intake", "safety-check", "route.ts"));
    // Since 2026-10-29 (site owner) the fixed resources are the safety line in every
    // page's footer, rendered by the root layout, with its link to /support -- not a
    // box in the review panel. Available on every page, confirmed or not.
    const layout = read(path.join("app", "layout.tsx"));
    const support = read(path.join("app", "support", "page.tsx"));
    check("paid safety classification requires server authentication", /dependencies\.authenticate\(request\)/.test(route));
    check("safety checks do not wait for intake confirmation", !/withConfirmedGuidance/.test(route));
    check("fixed safety resources remain available during intake", /<footer[\s\S]*<SafetyFooterLine\s*\/>[\s\S]*<\/footer>/.test(layout) && /SUPPORT_LINES_TEXT/.test(support));
  }

  // ---- The shared helper must fail open ----
  //
  // A safety classifier that throws and blocks submission would stop people
  // reaching their own case because of a network fault. The helper's contract
  // is that every failure path returns "clear".
  {
    const helper = read(
      path.join("src", "lib", "case-system", "intake", "clientSafetyCheck.ts"),
    );
    check(
      "the client safety helper catches its own failures",
      /catch\s*{/.test(helper) && /return CLEAR/.test(helper),
      "runClientSafetyCheck must return a clear result on any failure rather " +
        "than throwing into the caller's submit path.",
    );
  }

  verifyCheckBeforeEveryAnalysis();
  verifyHaltOffersNoWayOn();
  verifyHaltKeptAndEnforced();

  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  if (failures) process.exitCode = 1;
}

/** Every .ts/.tsx file under a directory, recursively. */
function filesUnder(relative: string): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(path.join(REPO_ROOT, dir), { withFileTypes: true })) {
      const child = path.join(dir, entry.name);
      if (entry.isDirectory()) { if (entry.name !== "node_modules") walk(child); }
      else if (/\.tsx?$/.test(entry.name)) out.push(child);
    }
  };
  walk(relative);
  return out;
}

/*
 * Item N (site owner, 2026-10-29): no analysis without a safety-check result,
 * on every route, through one shared path. Asserted as properties found by
 * scanning, so a new analyze route or a new button that asks for an analysis
 * is picked up without editing a list.
 *
 *   SERVER: a route that runs an analysis engine calls
 *   checkStoryBeforeAnalysis (analysisSafetyGate.ts) before the engine.
 *   CLIENT: a screen that asks for an analysis runs the shared check first
 *   (ensureSafetyChecked, or the Small Claims runFormSafetyCheck built on
 *   it), and nothing outside clientSafetyCheck.ts calls the bare
 *   runClientSafetyCheck, which reads a failure as clear.
 */
function verifyCheckBeforeEveryAnalysis(): void {
  const ENGINE = /\b(?:analyzeSmallClaimsWithBrain|runCivilIntakeCanonicalIntegration|runFamilyIntakeCanonicalIntegration)\b/;
  const routes = filesUnder(path.join("app", "api")).filter((file) => /route\.ts$/.test(file) && ENGINE.test(read(file)));
  check("the analyze routes were found (the scan is not silently empty)", routes.length >= 3, routes.join(", "));
  for (const file of routes) {
    const text = read(file);
    // The engine's first call: its injected name, else the engine itself.
    const gate = text.search(/checkStoryBeforeAnalysis\(/);
    const engine = text.search(/(?:dependencies\.analyze|analyzeSmallClaimsWithBrain|runCivilIntakeCanonicalIntegration|runFamilyIntakeCanonicalIntegration)\(/);
    check(
      `${file} runs the safety check before its analysis`,
      gate >= 0 && (engine < 0 || gate < engine),
      "An analyze route must await checkStoryBeforeAnalysis on the text it analyses before the engine runs (analysisSafetyGate.ts).",
    );
  }

  // The AI reading of the story (/api/case/understand) is an analysis of the person's narrative too (2 Dec 2026: page 1 of
  // the two pages sent the story to it with no safety pass, and this scan, which listed only the analyze routes, missed it).
  const ASKS = /\/api\/(?:small-claims|civil|family)\/analyze|\/api\/case\/understand|\brequestSmallClaimsAnalysis\s*\(/;
  const SHARED = /\b(?:ensureSafetyChecked|runFormSafetyCheck)\s*\(/;
  const clients = filesUnder("app").filter((file) => !file.startsWith(path.join("app", "api")));
  const askers = clients.filter((file) => {
    // The definition of requestSmallClaimsAnalysis posts to the route itself; its callers are what count.
    const uses = read(file).replace(/export async function requestSmallClaimsAnalysis[\s\S]*?\r?\n}\r?\n/, "");
    return ASKS.test(uses);
  });
  check("screens that ask for an analysis were found", askers.length >= 3, askers.join(", "));
  for (const file of askers) {
    check(
      `${file} runs the shared safety check before asking for an analysis`,
      SHARED.test(read(file)),
      "Use ensureSafetyChecked (clientSafetyCheck.ts) before the analysis request: one retry, and a failure is never read as clear.",
    );
  }
  // The AI reading: the safety pass comes BEFORE the request in the code that sends the story.
  for (const file of askers) {
    const text = read(file);
    const reading = text.search(/["'`]\/api\/case\/understand["'`]/);
    if (reading < 0) continue;
    const safety = text.search(/\bensureSafetyChecked\s*\(/);
    check(`${file} runs the safety pass before it sends the story to the AI reading`, safety >= 0 && safety < reading, "Await ensureSafetyChecked on the story before posting it to /api/case/understand; stop on present danger.");
  }
  check("self-test: the reading route is an analysis this scan finds", ASKS.test(`method: "POST" to "/api/case/understand"`));
  for (const file of [...clients, ...filesUnder("src")]) {
    if (file.endsWith("clientSafetyCheck.ts")) continue;
    if (/runClientSafetyCheck\s*\(/.test(read(file))) {
      check(`${file} goes through ensureSafetyChecked, not the bare runClientSafetyCheck`, false);
    }
  }
}

/**
 * THE HALT OFFERS NO WAY ON (owner's note, 8 Dec 2026, item 2). The halt's own words say "this intake cannot continue
 * right now"; page 1 still drew its Continue under them (seen live on the #705 preview). The property: in every screen
 * that keeps a halt (a `safetyHalt` state), every control that moves the person on -- a button or callback that runs
 * continueToIntake, handleAnalyze or openIntake, the questions (<CaseQuestions>) and the reading card
 * (<CaseUnderstandingCard>) -- sits inside a block drawn only when no halt shows: `{safetyHalt ? null : ...}`.
 * A new way on added anywhere on such a screen, outside that block, fails here. Family keeps no halt (it continues by
 * the decision recorded in FamilyIntake.tsx), so it is not a halting screen and is not checked.
 */
export function wayOnOutsideHalt(text: string): string[] {
  const gated: Array<[number, number]> = [];
  const opener = /\{\s*safetyHalt\s*\?\s*null\s*:/g;
  for (let found = opener.exec(text); found; found = opener.exec(text)) {
    let depth = 0;
    for (let at = found.index; at < text.length; at += 1) {
      if (text[at] === "{") depth += 1;
      else if (text[at] === "}") { depth -= 1; if (depth === 0) { gated.push([found.index, at]); break; } }
    }
  }
  const wayOn = /\b(?:onClick|onDone|onContinue)=\{[^\n]*?\b(?:continueToIntake|handleAnalyze|openIntake)\b|<CaseQuestions\b|<CaseUnderstandingCard\b/g;
  const outside: string[] = [];
  for (let found = wayOn.exec(text); found; found = wayOn.exec(text)) {
    if (!gated.some(([start, end]) => found!.index > start && found!.index < end)) {
      outside.push(`line ${text.slice(0, found.index).split("\n").length}: ${found[0].slice(0, 60)}`);
    }
  }
  return outside;
}

/** The way-on handlers a screen defines (continueToIntake, openIntake, handleAnalyze) whose first statement (comments
 * aside) is not `if (safetyHalt) return;`. */
export function handlerWithoutHaltReturn(text: string): string[] {
  const out: string[] = [];
  const def = /(?:async\s+)?function\s+(continueToIntake|openIntake|handleAnalyze)\s*\([^)]*\)[^{]*\{/g;
  for (let found = def.exec(text); found; found = def.exec(text)) {
    const body = text.slice(found.index + found[0].length).split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("//"));
    if (!/^if \(safetyHalt\) return;/.test(body[0] ?? "")) out.push(found[1]);
  }
  return out;
}

/**
 * THE HALT IS KEPT AND ENFORCED (site owner, 8 Dec 2026, decisions 1 to 4). Properties:
 *  1. caseHalted (clientSafetyCheck.ts) is the one rule: the marker (time only) or a saved immediate-danger result halts;
 *     distress, clear, a failed check or nothing does not.
 *  2. The pages show the safety page first for a halted case: the intake screens (IntakeRecovery.tsx, which holds page 1,
 *     page 2 and the Civil and Family intakes) and every case page (app/cases/[id]/layout.tsx).
 *  3. The server refuses: the guidance gate (every guidance route), the page 1 reading (which also checks the story again
 *     before reading it) and each analyze route on its own immediate-danger result.
 *  4. The safety-check route keeps the marker on the case; the marker carries no words (only `at`).
 *  5. Page 1 runs the safety pass before the tribunal rule (decision 2).
 * Fails when any of these places stops reading the rule, or a new analysis door skips the gate.
 */
function verifyHaltKeptAndEnforced(): void {
  const rule = read(path.join("src", "lib", "case-system", "intake", "dangerWords.ts"));
  check("caseHalted is the one rule and reads the marker and the saved danger result", /export function caseHalted\(/.test(rule) && /SAFETY_HALT_KEY = "safetyHalt"/.test(rule));
  check("halt rule: the marker halts", caseHaltedForTest({ safetyHalt: { at: "2026-12-08T00:00:00.000Z" } }) === true);
  check("halt rule: a saved immediate-danger result halts", caseHaltedForTest({ safetyCheck: { status: "concern", classification: "immediate-danger" } }) === true);
  check("halt rule: distress, clear, failed or nothing do not halt", [{ safetyCheck: { status: "concern", classification: "distress" } }, { safetyCheck: { status: "clear", classification: "clear" } }, { safetyCheck: { status: "failed" } }, {}, null].every((master) => caseHaltedForTest(master) === false));
  check("halt rule: a marker with words in it is not a marker (the time only)", caseHaltedForTest({ safetyHalt: "danger" }) === false);

  const recovery = read(path.join("app", "_components", "IntakeRecovery.tsx"));
  check("the intake screens show the safety page first for a halted case (IntakeRecovery.tsx)", /if \(recovery && caseHalted\(recovery\.getSavedMaster\(\)\)\) return <Context\.Provider value=\{recovery\}><SafetyHalt page \/>/.test(recovery));
  const layout = read(path.join("app", "cases", "[id]", "layout.tsx"));
  check("every case page shows the safety page first for a halted case (cases/[id]/layout.tsx)", /if \(caseRecord && caseHalted\(caseRecord\.master_result\)\) return <SafetyHalt page \/>/.test(layout));

  const gate = read(path.join("src", "lib", "security", "intakeGuidanceGate.ts"));
  // The marker is loaded: the gate reads the whole saved case, no part of it (round 0.3, 10 Dec 2026: the identity-only read it
  // used dropped the marker while the key names stood in its source, which is all this check used to read).
  const ownedRead = /owned: \(request, user, id\) => getAuthenticatedOwnedCase\(([^)]*)\)/.exec(gate)?.[1] ?? "";
  check("the guidance gate loads the marker and refuses a halted case before any route runs", Boolean(ownedRead) && !/masterKeys|intakeIdentityOnly/.test(ownedRead) && /if \(caseHalted\(owned\.master_result\)\) return haltedResponse\(\);/.test(gate), ownedRead);
  const understand = read(path.join("app", "api", "case", "understand", "route.ts"));
  const refuses = understand.indexOf("if (caseHalted(owned.master_result)) return haltedResponse();");
  const rechecks = understand.indexOf("checkStoryBeforeAnalysis(request");
  const reads = understand.indexOf("await understandCase(");
  check("the page 1 reading refuses a halted case, then checks the story again, before reading it", refuses > 0 && rechecks > refuses && reads > rechecks && /if \(safety\.classification === "immediate-danger"\) return haltedResponse\(\);/.test(understand));
  for (const court of ["small-claims", "civil", "family"]) {
    const route = read(path.join("app", "api", court, "analyze", "route.ts"));
    check(`the ${court} analyze route runs no analysis on its own immediate-danger result`, /if \(safety\.classification === "immediate-danger"\) return haltedResponse\(\);/.test(route) && /withConfirmedGuidance\(/.test(route));
  }
  const safetyRoute = read(path.join("app", "api", "intake", "safety-check", "route.ts"));
  check("the safety-check route keeps the halt marker on the case on immediate danger", /result\.classification === "immediate-danger" && body\.caseId/.test(safetyRoute) && /recordHalt\(/.test(safetyRoute));
  const gateFile = read(path.join("src", "lib", "case-system", "intake", "analysisSafetyGate.ts"));
  check("the marker carries the time only", /\[SAFETY_HALT_KEY\]: \{ at \}/.test(gateFile) && /\[SAFETY_HALT_KEY\]: \{ at: record\.checkedAt \}/.test(gateFile));

  const home = read(path.join("app", "_components", "HomeLocationGate.tsx"));
  const tribunal = home.indexOf('kind: "out-of-scope", forumName: tribunalFirst.tribunal.name');
  const checkFirst = home.lastIndexOf("checkSafetyFirst(", tribunal);
  check("page 1 runs the safety pass before the tribunal rule (decision 2)", tribunal > 0 && checkFirst > 0 && checkFirst > home.indexOf("if (tribunalFirst.held && tribunalFirst.tribunal)"));
}

function caseHaltedForTest(master: unknown): boolean {
  return caseHaltedRule(master);
}

function verifyHaltOffersNoWayOn(): void {
  const halting = filesUnder("app").filter((file) => /\[\s*safetyHalt\s*,\s*setSafetyHalt\s*\]\s*=\s*useState/.test(read(file)));
  check("screens that halt on present danger were found", halting.length >= 2, halting.join(", "));
  for (const file of halting) {
    const outside = wayOnOutsideHalt(read(file));
    check(`${file} draws no way on while the halt shows`, outside.length === 0, `Put these inside {safetyHalt ? null : ...}: ${outside.join("; ")}`);
  }
  // The handlers themselves (the everywhere review of #706, 8 Dec 2026): a control this scan cannot see -- another
  // component's button that reaches the handler (Civil's review panel "Show my next step" through runContinue), a retry --
  // must not get through. Every way-on handler a halting screen defines returns first while the halt is set.
  for (const file of halting) {
    const unguarded = handlerWithoutHaltReturn(read(file));
    check(`${file}: every way-on handler returns while the halt is set`, unguarded.length === 0, `Start these with "if (safetyHalt) return;": ${unguarded.join(", ")}`);
  }
  check("self-test: a handler with no halt return is caught", handlerWithoutHaltReturn(`async function handleAnalyze() {\n  if (x) return;\n}`).length === 1);
  check("self-test: a handler that returns on the halt passes", handlerWithoutHaltReturn(`async function handleAnalyze() {\n  // why\n  if (safetyHalt) return;\n}`).length === 0);
  // Self-tests: a Continue outside the block is caught; the same Continue inside it is not.
  check("self-test: a Continue beside the halt is caught", wayOnOutsideHalt(`{safetyHalt ? <p/> : null}\n<button onClick={continueToIntake}>Continue</button>`).length === 1);
  check("self-test: a Continue inside the halt block passes", wayOnOutsideHalt(`{safetyHalt ? null : (<>\n<button onClick={continueToIntake}>Continue</button>\n</>)}`).length === 0);
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
