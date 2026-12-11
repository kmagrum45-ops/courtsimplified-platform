/**
 * VERCEL BUILDS PRODUCTION, AND A PREVIEW ONLY WHEN ASKED (scripts/ci/vercelIgnoreBuild.mjs, vercel.json; site owner,
 * 11 Dec 2026: the plan's included usage was used up until Jan 4).
 *
 * What it asserts, with no network:
 *   1. vercel.json runs the script as its ignoreCommand, and turns off deployments for Lane B's forms/ branches;
 *   2. the off-site list (NOT_THE_SITE) holds tests, workflows, scripts, status and acceptance documents, and
 *      docs/forms/samples/ and docs/forms/*.md;
 *   3. it never holds the site (app/, src/, public/, middleware, next config, package files, the law map or saved sources
 *      under docs/, vercel.json), alone or mixed with test files; an empty list is not off-site;
 *   4. the decision (decide): production always builds, whatever its branch or message; a preview builds only when its
 *      commit message says "[vercel build]"; a forms/ branch's preview never builds, marker or not; every other preview
 *      push is skipped, whatever it changed; and the script, run as Vercel runs it with site files in its diff, exits by
 *      that decision alone (the changed files are logged, never a reason);
 *   5. PROPERTY: no file the site's own code imports or reads by path is in an off-site area: every relative import under
 *      app/, src/ and the root configs resolves outside NOT_THE_SITE.
 *
 * WHAT FAILURE THIS CATCHES: production left behind a merged change (it must always build); a preview built for every push
 * again (the cost the owner stopped on 11 Dec 2026); a preview the person asked for with "[vercel build]" not built; a
 * forms/ branch building previews; and the off-site list grown to cover something the site reads.
 *
 * Run: npm run test:vercel-ignore
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { decide, FORCE_BUILD, NOT_THE_SITE, skipBuild } from "../ci/vercelIgnoreBuild.mjs";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};
const skip = skipBuild as (changed: string[]) => boolean;
const patterns = NOT_THE_SITE as RegExp[];

const vercel = JSON.parse(fs.readFileSync("vercel.json", "utf8")) as { ignoreCommand?: string; git?: { deploymentEnabled?: Record<string, boolean> } };
check("1. vercel.json runs the skip script as its ignoreCommand", vercel.ignoreCommand === "node scripts/ci/vercelIgnoreBuild.mjs", String(vercel.ignoreCommand));
check("1. vercel.json turns off deployments for forms/ branches", vercel.git?.deploymentEnabled?.["forms/*"] === false, JSON.stringify(vercel.git?.deploymentEnabled ?? {}));

check("2. tests, workflows, scripts, status documents and the form samples are off the site", skip(["docs/forms/samples/form-9a.pdf", "docs/forms/samples/form-14a/filled.json", "docs/forms/facts-needed.md", "tests/browser/acceptance/rules.ts", ".github/workflows/courtsimplified-ci.yml", "scripts/verification/verifyFeesAsOf.ts", "docs/status/lane-a.md", "docs/acceptance/answer-key.json", "SITE_MAP.md", "docs/VERIFICATION_SUITES.md", "README.md"]));
for (const site of ["app/page.tsx", "src/lib/content-library/nextStepPractical.ts", "public/robots.txt", "middleware.ts", "next.config.ts", "package.json", "package-lock.json", "docs/law-map/small-claims.json", "docs/sources/corpus/ontario-fees-small-claims.txt", "vercel.json"]) {
  check(`3. a change to ${site} is built, alone and with test files`, !skip([site]) && !skip(["tests/x.spec.ts", site]));
}
check("3. an empty change list is not off the site", !skip([]));
check("3. a form sample's neighbour that the site could read (docs/forms/maps/x.json) is not off the site", !skip(["docs/forms/maps/x.json"]));
const builds = (env: Record<string, string | undefined>) => (decide as (env: Record<string, string | undefined>) => { build: boolean; reason: string })(env).build;
check("4. production always builds, on any branch and message", builds({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main", VERCEL_GIT_COMMIT_MESSAGE: "Tests only" }) && builds({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "forms/sc-14a-14d", VERCEL_GIT_COMMIT_MESSAGE: "x" }));
check(`4. a preview whose commit message says ${FORCE_BUILD} builds`, builds({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "fix/story15", VERCEL_GIT_COMMIT_MESSAGE: `Ready for the preview check ${FORCE_BUILD}` }));
check("4. a preview push without it is skipped, site change or not", !builds({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "fix/story15", VERCEL_GIT_COMMIT_MESSAGE: "Change app/page.tsx" }) && !builds({ VERCEL_ENV: "preview" }) && !builds({}));
check(`4. a forms/ branch's preview never builds, even with ${FORCE_BUILD}`, !builds({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "forms/sc-14a-14d", VERCEL_GIT_COMMIT_MESSAGE: `x ${FORCE_BUILD}` }));
// The script as Vercel runs it (exit 1 = build, 0 = skip), with a previous commit whose diff includes site files: the
// changed files only go to the log, so the exit code follows the decision alone.
const runScript = (env: Record<string, string>) => spawnSync(process.execPath, ["scripts/ci/vercelIgnoreBuild.mjs"], { env: { ...process.env, VERCEL_ENV: "", VERCEL_GIT_COMMIT_REF: "", VERCEL_GIT_COMMIT_MESSAGE: "", VERCEL_GIT_PREVIOUS_SHA: "HEAD~5", ...env }, encoding: "utf8" });
const runs = {
  production: runScript({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_REF: "main", VERCEL_GIT_COMMIT_MESSAGE: "Tests only" }),
  forced: runScript({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "fix/x", VERCEL_GIT_COMMIT_MESSAGE: `x ${FORCE_BUILD}` }),
  plain: runScript({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "fix/x", VERCEL_GIT_COMMIT_MESSAGE: "Change app/page.tsx" }),
  forms: runScript({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_REF: "forms/sc-14a-14d", VERCEL_GIT_COMMIT_MESSAGE: `x ${FORCE_BUILD}` }),
};
check("4. the script run as Vercel runs it exits by the decision alone (production 1, forced preview 1, plain preview 0, forms/ 0)", runs.production.status === 1 && runs.forced.status === 1 && runs.plain.status === 0 && runs.forms.status === 0, JSON.stringify(Object.fromEntries(Object.entries(runs).map(([k, r]) => [k, `${r.status} ${(r.stdout + r.stderr).trim().slice(0, 120)}`]))));

// 5. Every relative import the site makes resolves outside the skipped areas.
const roots = ["app", "src"];
const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const child = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== "node_modules") walk(child); }
    else if (/\.(ts|tsx|js|mjs|json)$/.test(entry.name)) files.push(child);
  }
};
roots.forEach(walk);
files.push("middleware.ts", "next.config.ts", "instrumentation.ts");
const reaches: string[] = [];
for (const file of files.filter((each) => fs.existsSync(each) && !/\.json$/.test(each))) {
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(/(?:from|import\()\s*["'](\.{1,2}\/[^"']+)["']/g)) {
    const target = path.relative(".", path.resolve(path.dirname(file), m[1])).replace(/\\/g, "/");
    if (patterns.some((pattern) => pattern.test(target)) || patterns.some((pattern) => pattern.test(`${target}.ts`))) reaches.push(`${file} -> ${target}`);
  }
}
check(`5. no import from the site (${files.length} files) reaches a skipped area`, files.length > 100 && reaches.length === 0, reaches.slice(0, 5).join("; "));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nVercel builds production, and a preview only when asked: every check passed.");
