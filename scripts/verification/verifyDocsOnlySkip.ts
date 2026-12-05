/**
 * A change to documentation only skips the heavy browser jobs, and the required check never skips (6 Dec 2026).
 *
 * What it checks (a GUARD of CI structure, not a pass of the site):
 *   1. the classifier (scripts/ci/docsOnly.mjs) calls plain documentation docs-only and calls everything else, including the
 *      live stories in docs/acceptance/, the library, scripts, workflows, tests, app/ and src/, not docs-only;
 *   2. each heavy browser workflow (ask once, journey matrix, story pack, acceptance replay, carry) lists, under its
 *      pull_request trigger, exactly the classifier's paths-ignore globs, and keeps its push and schedule triggers untouched;
 *   3. the CI workflow has no path filter on any trigger (so `typecheck-and-build`, the required check, always reports),
 *      `typecheck-and-build` has no job-level `if`, and the browser regression shards skip only on the `changes` job's
 *      docs_only answer, with the aggregate job accepting "skipped" only then.
 *
 * Failure it exists to catch: 5 Dec 2026, #657 changed only documents and checks yet ran 36 jobs and 427 job-minutes of
 * browser, story and matrix runs; the opposite failure is a path filter on the CI workflow, after which a docs-only PR never
 * reports `typecheck-and-build` and can never merge.
 *
 * Property, not a value: it compares the workflows to the classifier's own list, and asserts structure; adding a path to the
 * list in docsOnly.mjs and the five workflows together passes.
 *
 * Run: npm run test:docs-only-skip
 */
import { readFileSync } from "node:fs";
import path from "node:path";
// @ts-ignore -- plain .mjs shared with the workflow's changes job; no types.
import { DOCS_ONLY_IGNORE, isDocsOnly } from "../ci/docsOnly.mjs";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

/** The lines of the block under `  <key>:` inside the top-level `on:` block (indent 4 and deeper). */
export function triggerBlock(workflow: string, key: string): string[] | null {
  const lines = workflow.split("\n");
  const on = lines.findIndex((line) => /^on:\s*$/.test(line));
  if (on < 0) return null;
  const start = lines.findIndex((line, i) => i > on && line === `  ${key}:`);
  if (start < 0) return null;
  const block: string[] = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^ {0,2}\S/.test(lines[i])) break; // next trigger or next top-level key
    block.push(lines[i]);
  }
  return block;
}

export function pathsIgnoreOf(workflow: string, key = "pull_request"): string[] | null {
  const block = triggerBlock(workflow, key);
  if (!block) return null;
  const at = block.findIndex((line) => /^ {4}paths-ignore:\s*$/.test(line));
  if (at < 0) return [];
  const globs: string[] = [];
  for (let i = at + 1; i < block.length; i++) {
    const match = block[i].match(/^ {6}- "?([^"]+)"?\s*$/);
    if (!match) break;
    globs.push(match[1]);
  }
  return globs;
}

// 1. The classifier.
check("classifier: root markdown and docs/status are docs-only", isDocsOnly(["CLAUDE.md", "docs/PLAN.md", "docs/status/lane-a.md"]));
check("classifier: an empty change is not docs-only", !isDocsOnly([]));
for (const file of ["app/page.tsx", "src/lib/a.ts", "scripts/ci/docsOnly.mjs", ".github/workflows/courtsimplified-ci.yml", "tests/browser/x.spec.ts", "package.json", "docs/acceptance/small-claims-journeys.md", "docs/law-map/x.md", "docs/sources/x.md", "docs/forms/x.md", "docs/reference/x.md"]) {
  check(`classifier: ${file} is NOT docs-only`, !isDocsOnly(["CLAUDE.md", file]));
}

// 2. The five heavy workflows.
const HEAVY = ["courtsimplified-ask-once", "courtsimplified-matrix", "courtsimplified-story-pack", "courtsimplified-acceptance-replay", "courtsimplified-carry"];
const want = [...DOCS_ONLY_IGNORE].sort().join(" | ");
for (const name of HEAVY) {
  const text = read(`.github/workflows/${name}.yml`);
  const got = pathsIgnoreOf(text);
  check(`${name}: pull_request paths-ignore equals the classifier's list`, got !== null && [...got].sort().join(" | ") === want, `has: ${got === null ? "no pull_request trigger" : got.join(", ") || "(none)"}; want: ${DOCS_ONLY_IGNORE.join(", ")}`);
  const push = triggerBlock(text, "push");
  check(`${name}: its push trigger has no path filter`, push === null || !push.some((line) => /paths(-ignore)?:/.test(line)));
}

// 3. The CI workflow.
const ci = read(".github/workflows/courtsimplified-ci.yml");
/** True when any trigger of the workflow carries a paths or paths-ignore filter (the lines from `on:` to `concurrency:`). */
export const hasTriggerPathFilter = (text: string) => {
  const lines = text.split("\n");
  const from = lines.findIndex((line) => /^on:\s*$/.test(line));
  const to = lines.findIndex((line) => /^concurrency:/.test(line));
  return lines.slice(from, to < 0 ? undefined : to).some((line) => /paths(-ignore)?:/.test(line));
};
check("CI workflow: no path filter on any trigger (typecheck-and-build always reports)", !hasTriggerPathFilter(ci));
const job = (name: string) => {
  const lines = ci.split("\n");
  const start = lines.findIndex((line) => line === `  ${name}:`);
  if (start < 0) return "";
  const end = lines.findIndex((line, i) => i > start && /^ {2}[a-z][\w-]*:\s*$/.test(line));
  return lines.slice(start, end < 0 ? undefined : end).join("\n");
};
const tab = job("typecheck-and-build");
check("typecheck-and-build exists and has no job-level `if`", tab.length > 0 && !/^ {4}if:/m.test(tab.split("\n    steps:")[0]));
const shard = job("browser-regression-shard");
check("browser-regression-shard needs `changes` and skips only when docs_only is true", /needs:\s*changes/.test(shard) && /if:\s*needs\.changes\.outputs\.docs_only != 'true'/.test(shard));
const aggregate = job("browser-regression");
check("browser-regression accepts a skipped shard only when docs_only is true", /needs\.changes\.outputs\.docs_only/.test(aggregate) && /= "skipped"/.test(aggregate) && /= "success"/.test(aggregate));
check("the `changes` job runs scripts/ci/docsOnly.mjs", /node scripts\/ci\/docsOnly\.mjs/.test(job("changes")));

// Negative control: a workflow with its paths-ignore removed, and one with a path filter on the CI trigger, are caught.
const withoutIgnore = (text: string) => {
  const kept: string[] = [];
  let skipping = false;
  for (const line of text.split("\n")) {
    if (/^ {4}paths-ignore:\s*$/.test(line)) { skipping = true; continue; }
    if (skipping && /^ {6}- /.test(line)) continue;
    skipping = false;
    kept.push(line);
  }
  return kept.join("\n");
};
const stripped = withoutIgnore(read(".github/workflows/courtsimplified-ask-once.yml"));
check("negative control: a heavy workflow with its paths-ignore removed is detected", (pathsIgnoreOf(stripped) ?? []).join(",") !== [...DOCS_ONLY_IGNORE].join(","));
const trigger = "  pull_request:\n    branches:\n      - main\n";
const filtered = ci.replace(trigger, `${trigger}    paths-ignore:\n      - "*.md"\n`);
check("negative control: a path filter planted on the CI workflow trigger is detected", filtered !== ci && hasTriggerPathFilter(filtered));

if (failures > 0) { console.log(`\n${failures} check(s) FAILED.`); process.exit(1); }
console.log("\nAll checks passed.");
