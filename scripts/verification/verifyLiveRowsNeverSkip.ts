/**
 * A LIVE-RUN ROW THAT CANNOT RUN IS A FAIL, NEVER A SKIP (site owner, round of 18 Dec 2026), checked without a browser.
 *
 * What it checks:
 *   1. No live spec (tests/browser/acceptance/*-live.spec.ts and small-claims-journeys.spec.ts) skips a test: no test.skip,
 *      test.fixme or describe.skip. A story that cannot run fails, saying why.
 *   2. The journeys spec: every row it adds (run.add, run.cannot, second.add, this.add, and the per-screen rules of
 *      rules.ts screenRows) is on its plan, JOURNEY_ROWS (tests/browser/acceptance/journeyRows.ts), and every plan entry is
 *      a row the spec or rules.ts adds. A row not on the plan could go missing unseen; a plan entry nothing adds would fail
 *      every run as "never ran".
 *   3. The evidence spec: every check it marks or says could not run (checks.mark, checks.cannot) is on its plan,
 *      EVIDENCE_CHECKS (tests/browser/acceptance/evidenceChecks.ts), and every plan entry is marked somewhere.
 *   4. Each spec calls its end-of-story check (Run.finishRows, CheckLedger.finish), which turns a planned row that applies
 *      and never ran into a FAIL.
 *   5. The ledger itself (rowLedger.ts), on made-up rows: a planned row never added is a FAIL saying it never ran and where
 *      the run stopped; a row on the "does not apply" list is left out and listed, never failed; an added row not on the
 *      plan is reported; CheckLedger does the same for a spec that collects failures in one list.
 *   6. The "does not apply" list is by design, never by precondition: every entry says to which stories and why, and a
 *      plan entry with no doesNotApply applies to every story. The owner's examples hold: the business name rows (E3)
 *      apply to T2 and not to T1; (k) applies only to the second story of a two-story run.
 *   7. No wait in any file of the live specs' folder ends in silence (owner, 18 Dec 2026: "find every wait in every live spec
 *      that ends in a silent .catch or a timeout with no row ... a silent catch on a wait fails CI"): rowLedger.ts
 *      silentWaits finds none. Each wait goes through waitedFor (or the journeys Run.waited), which fails with what never came
 *      in plain words. The scanner itself, on made-up lines: it finds a silent wait written on one line or several, and
 *      leaves a catch on a click or a screenshot, and the networkidle settle pause (SETTLE_WAITS, with why), alone.
 * What failure it exists to catch: a live row that is quietly left out, or passed, because what it needed was not there
 * (the E3 row of 18 Dec 2026 never ran in runs 50398284464 and 50398310573, and both runs reported success).
 */
import fs from "node:fs";
import path from "node:path";
import { EVIDENCE_CHECKS, evidenceStoryOf } from "../../tests/browser/acceptance/evidenceChecks";
import { JOURNEY_ROWS, PAGE_TWO } from "../../tests/browser/acceptance/journeyRows";
import { CheckLedger, cannotRun, doesNotApplyTo, isRow, rowsNeverRun, silentWaits, unplannedRows, waitedFor, type PlannedRow, type StoryOf } from "../../tests/browser/acceptance/rowLedger";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? `\n     ${detail}` : ""}`);
  if (!ok) failures += 1;
};

const DIR = path.join("tests", "browser", "acceptance");
const read = (file: string) => fs.readFileSync(path.join(DIR, file), "utf8");
const liveSpecs = fs.readdirSync(DIR).filter((file) => /-live\.spec\.ts$/.test(file) || file === "small-claims-journeys.spec.ts");

// 1. No skips.
for (const file of liveSpecs) {
  const skips = read(file).split("\n").map((line, index) => ({ line, at: index + 1 })).filter(({ line }) => /\b(?:test|describe)\.(?:skip|fixme)\s*\(/.test(line));
  check(`1. ${file} skips no test`, skips.length === 0, skips.map(({ at, line }) => `${at}: ${line.trim().slice(0, 140)}`).join(" | "));
}

// 2. The journeys spec's rows and its plan.
const spec = read("small-claims-journeys.spec.ts");
const rules = read("rules.ts");
/** A string argument's literal words up to its first interpolation, or null when it is not a literal. */
function literal(arg: string): string | null {
  const text = arg.trim();
  if (text === "PAGE_TWO") return PAGE_TWO;
  const quoted = /^"((?:[^"\\]|\\.)*)"/.exec(text);
  if (quoted) return JSON.parse(`"${quoted[1]}"`);
  const template = /^`([^`]*)`/.exec(text);
  if (template) return template[1].replace(/\$\{PAGE_TWO\}/g, PAGE_TWO).split("${")[0].replace(/\\"/g, "\"");
  return null;
}
/** Where the string, template or bracket starting at `at` ends (the index just past it); templates' ${...} included. */
function skip(source: string, at: number): number {
  const open = source[at];
  if (open === "\"" || open === "'") {
    for (let i = at + 1; i < source.length; i++) { if (source[i] === "\\") i++; else if (source[i] === open) return i + 1; }
    return source.length;
  }
  if (open === "`") {
    for (let i = at + 1; i < source.length; i++) {
      if (source[i] === "\\") i++;
      else if (source[i] === "`") return i + 1;
      else if (source[i] === "$" && source[i + 1] === "{") i = skip(source, i + 1) - 1;
    }
    return source.length;
  }
  const close = ({ "(": ")", "[": "]", "{": "}" } as Record<string, string>)[open];
  for (let i = at + 1; i < source.length; i++) {
    const char = source[i];
    if (char === close) return i + 1;
    if ("\"'`([{".includes(char)) i = skip(source, i) - 1;
  }
  return source.length;
}
/** A call's arguments, from just after its "(" to its ")", split at top-level commas. */
function argsOf(source: string, from: number): string[] {
  const args: string[] = [];
  let start = from;
  for (let at = from; at < source.length; at++) {
    const char = source[at];
    if ("\"'`([{".includes(char)) at = skip(source, at) - 1;
    else if (char === ")") { args.push(source.slice(start, at)); return args; }
    else if (char === ",") { args.push(source.slice(start, at)); start = at + 1; }
  }
  return args;
}
const added: { screen: string; rule: string; where: string }[] = [];
const notLiteral: string[] = [];
for (const found of spec.matchAll(/\b(?:run|second|this)\.(?:add|cannot)\(/g)) {
  const args = argsOf(spec, found.index! + found[0].length);
  const line = spec.slice(0, found.index).split("\n").length;
  const [screen, rule] = [literal(args[1] ?? ""), literal(args[2] ?? "")];
  if (screen === null || rule === null) { notLiteral.push(`${line}: ${(args[1] ?? "").trim().slice(0, 60)} / ${(args[2] ?? "").trim().slice(0, 60)}`); continue; }
  added.push({ screen, rule, where: `small-claims-journeys.spec.ts:${line}` });
}
// add(...) inside the Run class's own methods (finishRows' presses and plan rows) pass variables: their rows are planned by name.
const ownVariables = notLiteral.filter((each) => !/^\d+: (?:row\.screen|"The plan"|"A press on the page"|screen) \//.test(each));
check("2a. every row the journeys spec adds names its screen and rule in words (or is the Run's own pass-through)", ownVariables.length === 0, ownVariables.join(" | "));
for (const found of rules.matchAll(/\brow\("((?:[^"\\]|\\.)*)"/g)) added.push({ screen: "any screen", rule: JSON.parse(`"${found[1]}"`), where: `rules.ts:${rules.slice(0, found.index).split("\n").length}` });
added.push({ screen: "any screen", rule: "(key) answer key", where: "rules.ts answerKeyRows" });
const unplanned = unplannedRows(JOURNEY_ROWS, added) as typeof added;
check("2b. every row the journeys spec and rules.ts add is on JOURNEY_ROWS", unplanned.length === 0, unplanned.map((row) => `${row.where} "${row.screen}" "${row.rule}"`).join(" | "));
// The run's own rows: the "(press)" summary and "(plan)" row are added in finishRows by literal words above; check them too.
const stale = JOURNEY_ROWS.filter((planned) => !added.some((row) => isRow(planned, row)));
check("2c. every JOURNEY_ROWS entry is a row the spec or rules.ts adds", stale.length === 0, stale.map((row) => `"${row.screen}" "${row.rule}"`).join(" | "));

// 3. The evidence spec's checks and its plan.
const evidence = read("evidence-live.spec.ts");
const marked = [...evidence.matchAll(/checks\.(?:mark\(|cannot\(failed,\s*)("(?:[^"\\]|\\.)*")/g)].map((found) => JSON.parse(found[1]) as string);
const unplannedChecks = marked.filter((rule) => !EVIDENCE_CHECKS.some((planned) => planned.rule === rule));
check("3a. every check the evidence spec marks is on EVIDENCE_CHECKS", unplannedChecks.length === 0, unplannedChecks.join(" | "));
const neverMarked = EVIDENCE_CHECKS.filter((planned) => !marked.includes(planned.rule));
check("3b. every EVIDENCE_CHECKS entry is marked in the evidence spec", neverMarked.length === 0, neverMarked.map((row) => row.rule).join(" | "));

// 4. The end-of-story checks are called.
check("4a. the journeys spec calls Run.finishRows for every story run", /run\.finishRows\(route,/.test(spec) && /finishRows\(route: Route/.test(spec));
check("4b. the journeys spec fails a story of the group that never started", /never started, so none of its rows ran/.test(spec));
check("4c. the evidence spec calls checks.finish", /checks\.finish\(failed,/.test(evidence));
check("4d. the journeys spec writes the does-not-apply list beside each story's table", /does-not-apply-\$\{prefix\}\.md/.test(spec));

// 5. The ledger on made-up rows.
const plan: PlannedRow[] = [
  { screen: "A", rule: "(one) always" },
  { screen: "B: ", screenStartsWith: true, rule: "(two) by its start" },
  { screen: "any", anyScreen: true, rule: "(three) every screen" },
  { screen: "C", rule: "(four) only for X", doesNotApply: { to: "every story but X", why: "made up", when: (story) => story.id !== "X" } },
];
const y: StoryOf = { id: "Y" };
const missing = rowsNeverRun(plan, [{ screen: "B: words read", rule: "(two) by its start, more" }], y, "the run's last screen was B");
check("5a. a planned row never added fails, saying it never ran and where the run stopped", missing.length === 2 && missing.every((row) => row.problem === cannotRun("it never ran; the run's last screen was B")), JSON.stringify(missing));
check("5b. a row that does not apply to the story is not failed, and is listed", !missing.some((row) => row.rule.startsWith("(four)")) && doesNotApplyTo(plan, y).length === 1 && doesNotApplyTo(plan, { id: "X" }).length === 0);
check("5c. an any-screen rule is satisfied by a row on any screen", rowsNeverRun(plan, [{ screen: "Q", rule: "(three) every screen" }], y, "").every((row) => !row.rule.startsWith("(three)")));
check("5d. a row not on the plan is reported", unplannedRows(plan, [{ screen: "A", rule: "(five) new" }, { screen: "A", rule: "(one) always" }]).length === 1);
{
  const failed: string[] = [];
  const ledger = new CheckLedger(plan, y);
  ledger.mark("(one) always");
  ledger.cannot(failed, "(two) by its start", "the box was not found");
  const { doesNotApply } = ledger.finish(failed, "the last thing recorded was A");
  check("5e. CheckLedger: a check that could not run fails with why, one never run fails, one not applying is listed",
    failed.length === 2 && failed[0] === `(two) by its start: ${cannotRun("the box was not found")}` && failed[1].startsWith("(three) every screen: ") && doesNotApply.length === 1, JSON.stringify(failed));
}

// 6. The "does not apply" lists are by design.
for (const [name, list] of [["JOURNEY_ROWS", JOURNEY_ROWS], ["EVIDENCE_CHECKS", EVIDENCE_CHECKS]] as const) {
  const vague = list.filter((row) => row.doesNotApply && (!row.doesNotApply.to.trim() || !row.doesNotApply.why.trim()));
  check(`6a. every ${name} "does not apply" entry says to which stories and why`, vague.length === 0, vague.map((row) => row.rule).join(" | "));
}
const v2 = (id: string, facts: Record<string, unknown> = {}): StoryOf => ({ id, route: "chat", facts: { flow: "v2", start: "nothing-filed", otherParty: "x", ...facts } });
const applies = (story: StoryOf, rule: string) => !doesNotApplyTo(JOURNEY_ROWS, story).some((row) => row.row.includes(rule));
check("6b. the business name rows (E3) apply to T2 and not to T1", applies(v2("T2"), "(E3) the business name typed") && applies(v2("T2"), "(E3) the business name is on") && !applies(v2("T1"), "(E3) the business name typed") && !applies(v2("T1"), "(E3) the business name is on"));
check("6c. (k) applies only to the second story of a two-story run", applies(v2("8b", { secondInGroup: true }), "(k) nothing from another case") && !applies(v2("8"), "(k) nothing from another case"));
for (const [name, list, story] of [["JOURNEY_ROWS", JOURNEY_ROWS, { id: "Z" }], ["EVIDENCE_CHECKS", EVIDENCE_CHECKS, evidenceStoryOf({ id: "Z" })]] as const) {
  // With nothing added, every entry that has no doesNotApply is a "never ran" FAIL, whatever the story: no precondition can drop it.
  const never = rowsNeverRun(list, [], story, "nothing ran");
  const always = list.filter((row) => !row.doesNotApply);
  check(`6d. ${name}: with nothing added, every entry with no doesNotApply fails as never run`, always.every((row) => never.some((each) => each.screen === row.screen && each.rule === row.rule)) && never.length === list.length - doesNotApplyTo(list, story).length);
}
const t1 = evidenceStoryOf({ id: "T1" });
const t2 = evidenceStoryOf({ id: "T2", kind: "k", claimPaper: {}, businessName: "b", ownClaimAgainst: {}, suedBy: "s", courtOffice: "c", disagree: "d", conferenceNotice: {} });
check("6e. the evidence checks T2's fields name all apply to T2, and T1's own (G1, G2, D6) only to T1",
  doesNotApplyTo(EVIDENCE_CHECKS, t2).every((row) => /\((?:G1|G2|G3|D6)\)/.test(row.row)) && !doesNotApplyTo(EVIDENCE_CHECKS, t1).some((row) => /\((?:G1|G2|G3|D6)\)/.test(row.row)), JSON.stringify(doesNotApplyTo(EVIDENCE_CHECKS, t2).map((row) => row.row)));

// 7. No silent waits.
for (const file of fs.readdirSync(DIR).filter((name) => name.endsWith(".ts"))) {
  const found = silentWaits(read(file));
  check(`7a. ${file}: no wait ends in a silent catch`, found.length === 0, found.map((each) => `${each.line}: ${each.text}`).join(" | "));
}
const madeUp = [
  "await row.waitFor({ state: \"visible\", timeout: 60_000 }).catch(() => {});",
  "await expect(row)\n  .not.toContainText(\"uploading\", { timeout: 120_000 })\n  .catch(() => undefined);",
  "await expect.poll(() => count(), { timeout: 5 }).toBeGreaterThan(1).catch(() => null);",
  "await page.waitForURL(/\\/login/).then(() => true, () => {});",
].join("\n");
const left = [
  "await page.screenshot({ path: \"a.jpg\" }).catch(() => {});",
  "await page.getByTestId(\"x\").click({ timeout: 5 }).catch(() => {});",
  "await page.waitForLoadState(\"networkidle\", { timeout: 30_000 }).catch(() => {});",
  "if (await notice.waitFor({ timeout: 10 }).then(() => true, () => false)) await notice.click();",
].join("\n");
check("7b. the scanner finds a silent wait on one line or several, a poll, and an empty second handler", silentWaits(madeUp).length === 4, JSON.stringify(silentWaits(madeUp)));
check("7c. the scanner leaves a click, a screenshot, the networkidle settle pause and a wait whose result is used alone", silentWaits(left).length === 0, JSON.stringify(silentWaits(left)));
void (async () => {
  const into: string[] = [];
  const cameOk = await waitedFor(into, Promise.resolve(), "x");
  const cameNot = await waitedFor(into, Promise.reject(new Error("Timeout 120000ms exceeded")), "the uploaded claim never finished uploading");
  check("7d. waitedFor: a wait that came passes; one that did not fails with what never came, in plain words",
    cameOk && !cameNot && into.length === 1 && into[0] === cannotRun("the uploaded claim never finished uploading"), JSON.stringify(into));

  if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
  console.log("\nEvery live row runs or fails; only rows listed as not applying by design are left out.");
})();
