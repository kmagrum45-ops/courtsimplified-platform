/**
 * THE TEN-STORY REPLAY COUNTS EVERY STORY, OR IT FAILS (site owner, 1 Dec 2026).
 *
 * #599's CI replay (run 46753847965, attempt 1) lost one of its three shards to the runner ("address already in use" on
 * the local Supabase port); the job still passed and the report read "1,090 rows, 0 FAIL" with stories 5, 6, 7 and 9
 * absent, the very stories #599 fixes. A count is only real when every story is in it. This checks, with no browser:
 *   1. the runs the spec makes come from one place (tests/browser/acceptance/rules.ts storyGroups), which the spec reads;
 *   2. with the new flow on, that is 12 runs: every story by the chat, and 8 and 8b again by stop-and-review;
 *   3. reevaluate.ts --expect-every-story writes one FAIL row for each expected run with no saved screens, and none when
 *      every run is saved (a folder of stand-in saved screens, built here);
 *   4. the replay workflow's report runs it with that flag and the new flow's switch;
 *   5. every run is selected by exactly one of the workflow's shards (a story no shard selects never runs).
 *   6. a fresh story given to one run only (the acceptance workflow's fresh_story input, FRESH_STORY; site owner, 22 Dec 2026,
 *      F-1, never committed) is played once after the doc's stories and counted in the run's reports; one with a doc story's id
 *      or not shaped as the doc's own is refused; it reaches the run only as an environment variable.
 * Failure it exists to catch: a replay table that reads "0 FAIL" because a story was never recorded.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import YAML from "yaml";
import { DOC, expectedRuns, journeysOf, missingRuns, runStoriesOf, storyGroups } from "../../tests/browser/acceptance/rules";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
}
const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");

// 1. One copy of the runs.
const spec = read("tests/browser/acceptance/small-claims-journeys.spec.ts");
check("1 the spec makes its runs from rules.ts storyGroups, with no grouping of its own", /const groups = storyGroups\(chosen, FLOW, process\.env\.ROUTES\)/.test(spec) && !/const SAME_ACCOUNT|const STOP_AND_REVIEW/.test(spec));

// 2. The runs the new flow makes.
const journeys = journeysOf(read(DOC));
const v2 = expectedRuns(journeys, "v2");
const key = (run: { journey: string; route: string }) => `${run.journey}/${run.route}`;
check("2 every story in the journeys document is run by the chat", journeys.every((j) => v2.some((run) => run.journey === j.id && run.route === "chat")), JSON.stringify(v2.map(key)));
check("2 with the new flow on, 8 and 8b run again by stop-and-review: 12 runs in all", v2.length === journeys.length + 2 && ["8/stop-and-review", "8b/stop-and-review"].every((k) => v2.map(key).includes(k)), JSON.stringify(v2.map(key)));
check("2 the runs are the groups' runs, each once", new Set(v2.map(key)).size === v2.length && storyGroups(journeys, "v2").flatMap((g) => g.journeys).length === v2.length);

// 3. The report fails a missing run, end to end, on stand-in saved screens.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "replay-every-story-"));
const save = (run: { journey: string; route: string }) => {
  const name = `${run.journey}${run.route === "chat" ? "" : `-${run.route}`}`;
  fs.writeFileSync(path.join(dir, `screens-${name}.json`), JSON.stringify({ journey: run.journey, route: run.route, screens: [] }));
};
const DROPPED = ["5", "6", "7", "9"];
for (const run of v2) if (!(run.route === "chat" && DROPPED.includes(run.journey))) save(run);
const report = (...flags: string[]) => {
  const out = path.join(dir, "table.md");
  let count = "";
  try { execFileSync(process.execPath, ["--import", "tsx", "tests/browser/acceptance/reevaluate.ts", dir, "--out", out, ...flags], { env: { ...process.env, NEXT_PUBLIC_SC_FLOW_V2: "on" }, encoding: "utf8", stdio: ["ignore", "ignore", "pipe"] }); } catch (error) { count = String((error as { stderr?: string }).stderr ?? ""); }
  const table = fs.readFileSync(out, "utf8");
  return { table, missing: table.split("\n").filter((line) => line.includes("| every story saved | FAIL |")), count };
};
const dropped = report("--expect-every-story");
check("3 a run with stories 5, 6, 7 and 9 missing: one FAIL row each, naming the story", dropped.missing.length === 4 && DROPPED.every((id) => dropped.missing.some((line) => line.startsWith(`| ${id} | T${id}-saved |`))), dropped.missing.join("\n      "));
check("3 negative control: without the flag the same folder shows no such row (the old report, which read \"0 FAIL\")", report().missing.length === 0);
for (const id of DROPPED) save({ journey: id, route: "chat" });
check("3 every run saved: no missing row", report("--expect-every-story").missing.length === 0);
check("3 missingRuns reads a saved run with no route as the chat", missingRuns([{ journey: "1", route: "chat" }], [{ journey: "1" }]).length === 0);
fs.rmSync(dir, { recursive: true, force: true });

// 4. The workflow uses it.
const workflow = read(".github/workflows/courtsimplified-acceptance-replay.yml");
check("4 the replay report runs reevaluate.ts with --expect-every-story and the new flow's switch", /NEXT_PUBLIC_SC_FLOW_V2=on npx tsx tests\/browser\/acceptance\/reevaluate\.ts all-screens --out table\.md --expect-every-story/.test(workflow));

// 5. Every run is in exactly one shard (#607's first replay, 1 Dec 2026: stories 10 and 11 were in no shard's grep, so they
// never ran; the report named them). Each run's title as the spec writes it, against each shard's grep as Playwright reads it.
const shards = (YAML.parse(workflow) as { jobs: Record<string, { strategy?: { matrix?: { include?: { shard: number; grep: string }[] } } }> }).jobs["replay-shard"]?.strategy?.matrix?.include ?? [];
const titles = storyGroups(journeys, "v2").map(({ journeys: group, route }) => `acceptance: Small Claims ${group.map((j) => `story ${j.id} (${j.name})`).join(" then ")}${route === "chat" ? "" : ` by "${route}"`}`);
const spread = titles.map((title) => ({ title, in: shards.filter((shard) => new RegExp(shard.grep).test(title)).map((shard) => shard.shard) }));
check("5 the replay has shards, each with a grep", shards.length > 0 && shards.every((shard) => typeof shard.grep === "string" && shard.grep.length > 0), JSON.stringify(shards));
check("5 every run of every story is in exactly one shard", spread.every((run) => run.in.length === 1), JSON.stringify(spread.filter((run) => run.in.length !== 1)));
check("5 the spec still names its runs this way (the titles above)", /test\(`acceptance: Small Claims \$\{group\.map\(\(j\) => `story \$\{j\.id\} \(\$\{j\.name\}\)`\)\.join\(" then "\)\}/.test(spec));
// Self-test: a story no grep matches is found.
check("5 self-test: a run no shard selects is found", !shards.some((shard) => new RegExp(shard.grep).test("acceptance: Small Claims story 99 (made up)")));

// 6. A fresh story given to one run only, never committed (site owner, 22 Dec 2026: fresh story F-1, "do not add it to the
// test set until after this run"): the run plays it beside the doc's stories and counts it like them.
{
  const docText = read(DOC);
  const fresh = JSON.stringify({ id: "F-test", name: "made up", city: "Ottawa", start: "nothing-filed", story: "Synthetic: a made-up fresh story.", stated: {}, neverShown: [] });
  const withFresh = runStoriesOf(docText, fresh);
  check("6 a fresh story is played once, after the doc's stories, which stay as they are", withFresh.length === journeys.length + 1 && withFresh[withFresh.length - 1].id === "F-test" && JSON.stringify(withFresh.slice(0, -1)) === JSON.stringify(journeys));
  check("6 with no fresh story the run plays the doc's stories alone", JSON.stringify(runStoriesOf(docText, "")) === JSON.stringify(journeys) && JSON.stringify(runStoriesOf(docText, undefined)) === JSON.stringify(journeys));
  const refused = (value: string) => { try { runStoriesOf(docText, value); return false; } catch { return true; } };
  check("6 a fresh story with a doc story's id, or not shaped as the doc's own, is refused", refused(JSON.stringify({ ...JSON.parse(fresh), id: journeys[0].id })) && refused(JSON.stringify({ id: "F-x" })));
  check("6 every report of the run counts the fresh story (its expected runs include it)", expectedRuns(withFresh, "v2").some((run) => run.journey === "F-test"));
  const acceptance = read(".github/workflows/courtsimplified-acceptance.yml");
  const parsed = YAML.parse(acceptance) as { on?: { workflow_dispatch?: { inputs?: Record<string, unknown> } }; jobs: Record<string, { env?: Record<string, string>; steps?: { run?: string }[] }> };
  const inputs = (parsed.on ?? (parsed as unknown as Record<string, { workflow_dispatch?: { inputs?: Record<string, unknown> } }>)["true"])?.workflow_dispatch?.inputs ?? {};
  const job = Object.values(parsed.jobs).find((each) => each.env && "FRESH_STORY" in each.env);
  check("6 the acceptance workflow takes the fresh story as an input and hands it over only as FRESH_STORY, never in a run: line", "fresh_story" in inputs && job?.env?.FRESH_STORY === "${{ inputs.fresh_story }}" && !Object.values(parsed.jobs).some((each) => (each.steps ?? []).some((step) => (step.run ?? "").includes("inputs.fresh_story"))));
  const readers = ["tests/browser/acceptance/small-claims-journeys.spec.ts", "tests/browser/acceptance/reevaluate.ts", "tests/browser/acceptance/liveTable.ts"].filter((file) => !/runStoriesOf\(fs\.readFileSync\(/.test(read(file)));
  check("6 the spec and its two reports read the run's stories through runStoriesOf", readers.length === 0, readers.join(", "));
}

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe replay counts every story: every check passed.");
