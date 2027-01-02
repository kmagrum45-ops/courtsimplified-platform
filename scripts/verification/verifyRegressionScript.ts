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
 *   3. a run file committed under scripts/verification/regression/ (run-*.json) cannot be run;
 *   4. a shorter run (REGRESSION_STORIES, REGRESSION_NO_STRATEGY) drops a line without reporting it as NOT RUN with the
 *      reason, keeps a story it was not asked for or a no-strategy story's strategy steps, or guesses an unknown story name.
 * Run: node --import tsx scripts/verification/verifyRegressionScript.ts (REGRESSION_LIST=<path> checks against a list not yet merged)
 */
import fs from "node:fs";
import path from "node:path";

import { LIST_STORY, filterRun, listStoryText, parseLineList, runFileProblems, runFilterFromEnv, type RunFile } from "./regression/lines";
import { OWNER_RUN } from "./regression/ownerRun";

const failures: string[] = [];
const check = (name: string, ok: boolean, detail = "") => { if (!ok) failures.push(`${name}${detail ? `: ${detail}` : ""}`); };

// A synthetic list in the owner's list's own table shape (ID, Reported, Test / story, Screen and step, What he saw, Pass
// condition, Owner confirmed fixed), with a "|" escaped inside a cell as the list writes it.
const LIST = [
  "| ID | Reported (block) | Test / story | Screen and step | What he saw (verbatim) | Pass condition (visible in screenshot) | Owner confirmed fixed? |",
  "|---|---|---|---|---|---|---|",
  "| R1 | 24 Dec | T5 | Form 7A | \"blank\" | The box is ticked \\| with its date. | Open |",
  "| R2 | 24 Dec | T5 | Case page after a reload | \"Loading\" | Shows its content. | Open |",
  "| R3 | 29 Dec | Owner's own account | Any | \"limit\" | No limit banner. | Open |",
  "| Not a line | x | x | x | x | x | x |",
].join("\n");
const lines = parseLineList(LIST);
check("0. the list's rows are read by id", Object.keys(lines).join(",") === "R1,R2,R3", Object.keys(lines).join(","));
check("0. a cell keeps an escaped |", lines.R1?.pass === "The box is ticked \\| with its date.", lines.R1?.pass);

// 0. The owner's story texts in the list (29 Dec, "paste exactly"): the one bullet by its label, its own quotes kept, never
// the answers bullet that shares the name in another case.
const STORIES = [
  "- **PRIYA (M-1, 29 Dec):** \"My name is TEST Priya. I wrote \"paid under protest\" on it.\"",
  "  - **Priya answers when asked:** address for service 1 TEST Road.",
  "- **DANIEL (S3, 29 Dec):** \"My name is TEST Daniel.\"",
  "- **DANIEL (S3, 29 Dec) again:** no quoted text here",
].join("\n");
check("0. a list story keeps its own quotes", listStoryText(STORIES, "PRIYA") === "My name is TEST Priya. I wrote \"paid under protest\" on it.", listStoryText(STORIES, "PRIYA"));
const throws = (label: string) => { try { listStoryText(STORIES, label); return false; } catch { return true; } };
check("0. a list story label that matches no bullet is refused", throws("MARC"));
check("0. a bullet with no quoted story is refused (the answers bullet)", throws("Priya answers"));
check("0. a list story label is matched case as written", throws("priya"));
check("0. a list story with a bullet of its own", listStoryText(STORIES, "DANIEL") === "My name is TEST Daniel.");

const good: RunFile = {
  list: "docs/status/owner-regression-list.md",
  afterReload: ["R2"],
  notRun: { R3: "needs the owner's own account" },
  stories: [{
    name: "S", textFrom: "synthetic", start: "/dashboard", steps: [
      { id: "S-1", shows: ["R1"], actions: [{ type: { into: { label: "Your story" }, story: "T5" } }, { click: { role: "button", name: "Continue" } }] },
      { id: "S-2", shows: ["R1"], actions: [{ upload: { button: { role: "button", name: "Upload" }, dir: "priya", files: ["01 a.pdf"] } }] },
      { id: "S-3", shows: ["R2"], actions: [{ reload: true }] },
    ],
  }],
};
check("1. a well-formed run file is accepted", runFileProblems(good, lines).length === 0, runFileProblems(good, lines).join("; "));

const bad = (name: string, change: (file: RunFile) => void) => {
  const file = JSON.parse(JSON.stringify(good)) as RunFile;
  change(file);
  check(`1. refused: ${name}`, runFileProblems(file, lines).length > 0);
};
bad("a type with both text and a saved story", (f) => { f.stories[0].steps[0].actions[0] = { type: { into: { label: "Your story" }, text: "x", story: "T5" } }; });
bad("a type with neither text nor a saved story", (f) => { f.stories[0].steps[0].actions[0] = { type: { into: { label: "Your story" } } }; });
bad("an afterReload line that is not in the list", (f) => { f.afterReload = ["R2", "R99"]; });
bad("a run file that names no list", (f) => { f.list = ""; });
bad("an attr on a target that is not a testid", (f) => { f.stories[0].steps[0].actions[1] = { click: { role: "button", name: "Open", attr: { "data-form": "7A" } } as never }; });
bad("an attr that is not one data- attribute", (f) => { f.stories[0].steps[0].actions[1] = { click: { testid: "form-line-open", attr: { class: "x" } } }; });
bad("a within that is not a target", (f) => { f.stories[0].steps[0].actions[1] = { click: { testid: "form-line-open", within: {} as never } }; });
{
  const file = JSON.parse(JSON.stringify(good)) as RunFile;
  file.stories[0].steps[0].actions[1] = { click: { testid: "form-line-open", within: { testid: "form-line", attr: { "data-form": "7A" } } } };
  check("1. a target inside another, by one data- attribute, is accepted", runFileProblems(file, lines).length === 0, runFileProblems(file, lines).join("; "));
}
bad("a test id start that is not a plain id", (f) => { f.stories[0].steps[0].actions[1] = { click: { testidStart: "flow-answer-\"]" } }; });
{
  const file = JSON.parse(JSON.stringify(good)) as RunFile;
  file.stories[0].steps[0].actions[1] = { type: { into: { testidStart: "flow-answer-" }, text: "October 26, 2026", ifShownSeconds: 2 } };
  check("1. a typed answer in the question's own box is accepted", runFileProblems(file, lines).length === 0, runFileProblems(file, lines).join("; "));
}
bad("a goto action", (f) => { (f.stories[0].steps[0].actions as unknown[]).push({ goto: "/cases" }); });
bad("a back action", (f) => { (f.stories[0].steps[0].actions as unknown[]).push({ back: true }); });
bad("a reload that is not the story's last step", (f) => { f.stories[0].steps[0].actions.push({ reload: true }); });
bad("a reload for a line not seen after a reload", (f) => { f.stories[0].steps[2].shows = ["R1"]; });
bad("an upload named by a path", (f) => { f.stories[0].steps[1].actions = [{ upload: { dir: "priya", files: ["C:/x/01 a.pdf"] } }]; });
bad("an upload folder that is not a known key", (f) => { f.stories[0].steps[1].actions = [{ upload: { dir: "anywhere", files: ["a.pdf"] } }]; });
bad("a line no step shows and not listed as not run", (f) => { delete f.notRun; });
bad("a line both shown and listed as not run", (f) => { f.notRun = { R1: "why" }; });
bad("a not-run line with no reason", (f) => { f.notRun = { R3: " " }; });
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
  check("1. a page-1 answer rule is accepted", runFileProblems(file, lines).length === 0, runFileProblems(file, lines).join("; "));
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

// 4. A shorter run (1 Jan 2027: rerun the failing lines only). It must still count every line: a line it leaves out is
// NOT RUN with the reason, never silently dropped; a story name it does not know is refused, never guessed.
{
  const listPath = process.env.REGRESSION_LIST || path.join(__dirname, "..", "..", OWNER_RUN.list);
  const ownerLines = fs.existsSync(listPath) ? parseLineList(fs.readFileSync(listPath, "utf8")) : {};
  check("4. no filter leaves the run as it is", filterRun(OWNER_RUN, runFilterFromEnv({})) === OWNER_RUN);
  const names = OWNER_RUN.stories.map((story) => story.name);
  const keep = names.filter((name) => name !== "DEF");
  const short = filterRun(OWNER_RUN, runFilterFromEnv({ REGRESSION_STORIES: keep.join(","), REGRESSION_NO_STRATEGY: ` ${keep[0]} ` }));
  check("4. the filter keeps only the named stories, in order", short.stories.map((story) => story.name).join(",") === keep.join(","));
  const first = short.stories[0];
  check("4. no strategy steps for a no-strategy story", !first.steps.some((step) => step.id === `${first.name}-strat` || step.id === `${first.name}-strat-wait`));
  check("4. the other steps of a no-strategy story stay", first.steps.length > 0 && first.steps.length === OWNER_RUN.stories[0].steps.filter((step) => !/-strat(-wait)?$/.test(step.id)).length);
  check("4. other stories keep their strategy", short.stories.slice(1).some((story) => story.steps.some((step) => step.id === `${story.name}-strat`)));
  const problems = Object.keys(ownerLines).length ? runFileProblems(short, ownerLines) : ["the owner's list is missing"];
  check("4. a shorter run can be run: every left-out line is NOT RUN with a reason", problems.length === 0, problems.slice(0, 5).join("; "));
  const shown = new Set(short.stories.flatMap((story) => story.steps.flatMap((step) => step.shows)));
  const leftOut = Object.keys(short.notRun ?? {}).filter((id) => !OWNER_RUN.notRun?.[id]);
  check("4. a left-out line says why", leftOut.every((id) => /left out of this shorter run/.test(short.notRun?.[id] ?? "") && !shown.has(id)));
  const refused = (filter: Record<string, string>) => { try { filterRun(OWNER_RUN, runFilterFromEnv(filter)); return false; } catch { return true; } };
  check("4. an unknown story name is refused", refused({ REGRESSION_STORIES: "T5,NOPE" }));
  check("4. an unknown no-strategy name is refused", refused({ REGRESSION_NO_STRATEGY: "t5" }));
  check("4. the runner applies the filter", /filterRun\(wholeRun, runFilter\)/.test(fs.readFileSync(path.join(__dirname, "regression", "regression.spec.ts"), "utf8")));
}

// 3. The owner's run (ownerRun.ts) and any committed run file: against the owner's list they name (it must be there; the
// REGRESSION_LIST path stands in for it before the list is merged), and every saved story they type.
const dir = path.join(__dirname, "regression");
const root = path.join(__dirname, "..", "..");
const runFiles: [string, RunFile][] = [
  ["ownerRun.ts", OWNER_RUN],
  ...fs.readdirSync(dir).filter((file) => /^run-.*\.json$/.test(file)).map((name) => [name, JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")) as RunFile] as [string, RunFile]),
];
for (const [name, file] of runFiles) {
  const listFile = process.env.REGRESSION_LIST || path.join(root, file.list ?? "");
  check(`3. ${name}: its list ${file.list} is in the repository`, Boolean(file.list) && fs.existsSync(listFile));
  const problems = fs.existsSync(listFile) ? runFileProblems(file, parseLineList(fs.readFileSync(listFile, "utf8"))) : [];
  check(`3. ${name} can be run`, problems.length === 0, problems.slice(0, 5).join("; "));
  const stories = JSON.stringify(file).match(/"story":"[^"]+"/g) ?? [];
  for (const id of new Set(stories.map((entry) => entry.slice(9, -1)))) {
    if (id.startsWith(LIST_STORY)) {
      let text = "";
      try { text = fs.existsSync(listFile) ? listStoryText(fs.readFileSync(listFile, "utf8"), id.slice(LIST_STORY.length)) : ""; } catch (error) { text = ""; check(`3. ${name}: the list's story ${id}`, false, String((error as Error).message)); }
      check(`3. ${name}: the list holds the story ${id}`, text.length > 100, `${text.length} characters`);
    } else check(`3. ${name}: the saved story ${id} is there`, fs.existsSync(path.join(root, "scripts/verification/fixtures/saved-readings", `${id}.json`)));
  }
}

if (failures.length) {
  console.error(`verifyRegressionScript: ${failures.length} failure(s)\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("verifyRegressionScript: PASS (run file rules, runner page loads, committed run files)");
