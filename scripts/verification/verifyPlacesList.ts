/**
 * No change to site code without its places list (site owner, 4 Dec 2026; docs/BEFORE_ANY_CHANGE.md step 3).
 *
 * What it checks: when this branch changes any file under app/ or src/ (compared with origin/main), the branch has
 * docs/status/places/<branch, "/" as "-">.md, and that list has "## Every place" with file:line entries, "## How
 * searched", "## Owner", and names every site file the branch changes. The rules are .claude/hooks/placesListRules.mjs,
 * the same ones the edit hook applies before Claude may touch app/ or src/.
 *
 * Failure it exists to catch: 4 Dec 2026, #648 fixed the step's words on the next-step card only. Six other places
 * worded the same step, so story 17's case page kept saying "time to defend still running" 32 days after the person was
 * served. Nobody had listed where the fact lived before changing one of them. A fix that touches a file nobody searched
 * for fails here.
 *
 * Run: npm run test:places-list (CI fetches origin/main first; on a pull request the checkout is main plus the PR, so
 * the difference from origin/main is exactly the PR's own change).
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
// @ts-ignore -- plain .mjs shared with the edit hook; no types.
import { isSiteCode, placesListPath, placesListProblems } from "../../.claude/hooks/placesListRules.mjs";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

// The rules themselves fail on each fault and pass a complete list.
const complete = "# The step\n## Every place\n- src/a.ts:12\n- app/b.tsx:40\n## How searched\ngrep caseStageWords; grep \"still running\"\n## Owner\nsrc/a.ts stageLine\n";
check("self-test: a complete list that names the changed files passes", placesListProblems(complete, ["src/a.ts", "app/b.tsx"]).length === 0);
check("self-test: a list with no file:line under \"Every place\" fails", placesListProblems(complete.replace(/- src\/a\.ts:12\n- app\/b\.tsx:40\n/, "- the card\n"), []).length === 1);
check("self-test: a list with no owner fails", placesListProblems(complete.replace(/## Owner[\s\S]*$/, ""), []).some((p: string) => /Owner/.test(p)));
check("self-test: a list with no search record fails", placesListProblems(complete.replace(/## How searched\n[^\n]*\n/, ""), []).some((p: string) => /How searched/.test(p)));
check("self-test: a changed site file missing from the list fails", placesListProblems(complete, ["src/a.ts", "app/c.tsx"]).some((p: string) => /app\/c\.tsx/.test(p)));
check("self-test: site code is app/ and src/ only", isSiteCode("app/x.tsx") && isSiteCode("src/lib/y.ts") && !isSiteCode("scripts/z.ts") && !isSiteCode("docs/a.md"));
check("self-test: the list's path writes \"/\" in the branch as \"-\"", placesListPath("fix/stage-line-dates") === "docs/status/places/fix-stage-line-dates.md");

// This branch.
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();
const branch = process.env.GITHUB_HEAD_REF || git("rev-parse", "--abbrev-ref", "HEAD");
let changed: string[] = [];
let compared = true;
try { changed = git("diff", "--name-only", "origin/main", "HEAD").split("\n").filter(Boolean); } catch { compared = false; }
const site = changed.filter(isSiteCode);
if (!compared) {
  console.log("note  origin/main is not fetched here: the branch's own change was not checked (CI fetches it first).");
} else if (branch === "main" || branch === "HEAD" && !process.env.GITHUB_HEAD_REF) {
  console.log(`note  on ${branch}: no branch change to check.`);
} else if (!site.length) {
  console.log(`note  ${branch} changes no site code (app/ or src/): no places list needed.`);
} else {
  const listPath = placesListPath(branch);
  const exists = existsSync(listPath);
  check(`${branch} changes ${site.length} site file(s), so it has its places list (${listPath})`, exists);
  if (exists) {
    const problems = placesListProblems(readFileSync(listPath, "utf8"), site);
    check(`${listPath} is complete and names every site file the branch changes`, problems.length === 0, problems.join("; "));
  }
}

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS places list: no change to site code without the list of every place its fact lives");
