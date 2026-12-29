/**
 * test: the regression runner keeps the owner's rules (site owner, 29 Dec 2026, the regression gate). Free: no browser, no AI.
 *
 * The owner's gate: his reported failures are run "exactly as he ran them: same story text, same clicks, NO reloads, and WITH
 * uploads", and every line is judged from a screenshot. This check fails when:
 *   1. the run file check (scripts/verification/regression/lines.ts) lets through a step that goes to an address, goes Back,
 *      reloads anywhere but a line the owner saw after a reload as its story's last step, names an upload by a path, or a
 *      line that no step shows and that is not listed as NOT RUN with a reason (the report must always count every line);
 *   2. the runner (regression.spec.ts) loads a page anywhere but the sign-in and each story's one start page, goes Back, or
 *      reloads outside the run file's reload action;
 *   3. a run file committed under scripts/verification/regression/ (run-*.json) cannot be run.
 * Run: node --import tsx scripts/verification/verifyRegressionScript.ts
 */
import fs from "node:fs";
import path from "node:path";

import { runFileProblems, type RunFile } from "./regression/lines";

const failures: string[] = [];
const check = (name: string, ok: boolean, detail = "") => { if (!ok) failures.push(`${name}${detail ? `: ${detail}` : ""}`); };

const good: RunFile = {
  source: "synthetic",
  lines: {
    X1: { reported: "r", failure: "f", pass: "p" },
    X2: { reported: "r", failure: "f", pass: "p", afterReload: true },
    X3: { reported: "r", failure: "f", pass: "p" },
  },
  notRun: { X3: "needs another account" },
  stories: [{
    name: "S", textFrom: "synthetic", start: "/dashboard", steps: [
      { id: "S-1", shows: ["X1"], actions: [{ type: { into: { label: "Your story" }, text: "TEST story" } }, { click: { role: "button", name: "Continue" } }] },
      { id: "S-2", shows: ["X1"], actions: [{ upload: { button: { role: "button", name: "Upload" }, dir: "priya", files: ["01 a.pdf"] } }] },
      { id: "S-3", shows: ["X2"], actions: [{ reload: true }] },
    ],
  }],
};
check("1. a well-formed run file is accepted", runFileProblems(good).length === 0, runFileProblems(good).join("; "));

const bad = (name: string, change: (file: RunFile) => void) => {
  const file = JSON.parse(JSON.stringify(good)) as RunFile;
  change(file);
  check(`1. refused: ${name}`, runFileProblems(file).length > 0);
};
bad("a goto action", (f) => { (f.stories[0].steps[0].actions as unknown[]).push({ goto: "/cases" }); });
bad("a back action", (f) => { (f.stories[0].steps[0].actions as unknown[]).push({ back: true }); });
bad("a reload that is not the story's last step", (f) => { f.stories[0].steps[0].actions.push({ reload: true }); });
bad("a reload for a line not seen after a reload", (f) => { f.stories[0].steps[2].shows = ["X1"]; });
bad("an upload named by a path", (f) => { f.stories[0].steps[1].actions = [{ upload: { dir: "priya", files: ["C:/x/01 a.pdf"] } }]; });
bad("an upload folder that is not a known key", (f) => { f.stories[0].steps[1].actions = [{ upload: { dir: "anywhere", files: ["a.pdf"] } }]; });
bad("a line no step shows and not listed as not run", (f) => { delete f.notRun; });
bad("a line both shown and listed as not run", (f) => { f.notRun = { X1: "why" }; });
bad("a not-run line with no reason", (f) => { f.notRun = { X3: " " }; });
bad("a step showing a line that does not exist", (f) => { f.stories[0].steps[0].shows = ["X9"]; });
bad("a story that does not say where its text came from", (f) => { f.stories[0].textFrom = ""; });
bad("a target with two ways to find it", (f) => { f.stories[0].steps[0].actions = [{ click: { role: "button", name: "Go", text: "Go" } as never }]; });
bad("a step id used twice", (f) => { f.stories[0].steps[1].id = "S-1"; });
bad("a reload inside a page-1 answer", (f) => { f.stories[0].steps[0].actions = [{ answer: { rules: [{ when: "city", do: [{ reload: true }] }] } }]; });
bad("a page-1 answer rule whose pattern is broken", (f) => { f.stories[0].steps[0].actions = [{ answer: { rules: [{ when: "(", do: [{ click: { role: "button", name: "Yes" } }] }] } }]; });
bad("a page-1 answer rule with a goto", (f) => { f.stories[0].steps[0].actions = [{ answer: { rules: [{ when: "city", do: [{ goto: "/" } as never] }] } }]; });
{
  const file = JSON.parse(JSON.stringify(good)) as RunFile;
  file.stories[0].steps[0].actions = [{ answer: { rules: [{ when: "court office", do: [{ click: { role: "button", name: "I'm not sure" } }] }] } }];
  check("1. a page-1 answer rule is accepted", runFileProblems(file).length === 0, runFileProblems(file).join("; "));
}

// 2. The runner's own page loads: only in signIn and each story's one start-page load.
const specFile = path.join(__dirname, "regression", "regression.spec.ts");
const spec = fs.readFileSync(specFile, "utf8");
const signInStart = spec.indexOf("async function signIn(");
const signInEnd = spec.indexOf("\n}\n", signInStart);
check("2. the runner has its signIn", signInStart > 0 && signInEnd > signInStart);
for (const match of spec.matchAll(/\.goto\(/g)) {
  const at = match.index ?? 0;
  const inSignIn = at > signInStart && at < signInEnd;
  const storyStart = spec.startsWith(".goto(story.start", at);
  check("2. a page load outside the sign-in and the story's start page", inSignIn || storyStart, `regression.spec.ts offset ${at}: ${spec.slice(at - 20, at + 40).replace(/\s+/g, " ")}`);
}
check("2. one start-page load per story", (spec.match(/\.goto\(story\.start/g) ?? []).length === 1);
check("2. the runner never goes Back or Forward", !/\.go(Back|Forward)\(/.test(spec));
const reloads = [...spec.matchAll(/\.reload\(/g)].map((m) => m.index ?? 0);
check("2. the runner reloads only in the reload action", reloads.length === 1 && spec.slice(reloads[0] - 60, reloads[0]).includes('"reload" in action'), `${reloads.length} reload call(s)`);
check("2. the runner registers no locator handler or stand-in script", !/addLocatorHandler|addInitScript/.test(spec));

// 3. Committed run files.
const dir = path.join(__dirname, "regression");
for (const name of fs.readdirSync(dir).filter((file) => /^run-.*\.json$/.test(file))) {
  const problems = runFileProblems(JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")));
  check(`3. ${name} can be run`, problems.length === 0, problems.slice(0, 5).join("; "));
}

if (failures.length) {
  console.error(`verifyRegressionScript: ${failures.length} failure(s)\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("verifyRegressionScript: PASS (run file rules, runner page loads, committed run files)");
