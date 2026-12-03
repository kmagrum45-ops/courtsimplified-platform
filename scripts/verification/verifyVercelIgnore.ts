/**
 * VERCEL SKIPS ONLY BUILDS THAT CANNOT CHANGE THE SITE (scripts/ci/vercelIgnoreBuild.mjs, vercel.json ignoreCommand).
 *
 * What it asserts, with no network:
 *   1. vercel.json runs the script as its ignoreCommand;
 *   2. a push of tests, workflows, scripts, status or acceptance documents only is skipped;
 *   3. a push touching the site (app/, src/, public/, middleware, next config, package files, the law map or saved
 *      sources under docs/, vercel.json) is built, alone or mixed with test files;
 *   4. an empty change list builds (nothing to compare is never a reason to skip);
 *   4a. production always builds, and a commit message with "[vercel build]" always builds, whatever changed (Vercel compares
 *       with the last commit it was given, skipped or refused ones included, so a site change whose build was refused
 *       would otherwise never be built: #622, 3 Dec 2026); a preview push with neither is decided by its files;
 *   5. PROPERTY: no file the site's own code imports or reads by path is in a skipped area: every relative import under
 *      app/, src/ and the root configs resolves outside the skipped paths.
 *
 * WHAT FAILURE THIS CATCHES: a site change that is never built (the skip list grown to cover something the site reads),
 * which would leave the preview and production on old code while the change looks merged.
 *
 * Run: npm run test:vercel-ignore
 */
import fs from "node:fs";
import path from "node:path";
import { FORCE_BUILD, mustBuild, NOT_THE_SITE, skipBuild } from "../ci/vercelIgnoreBuild.mjs";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};
const skip = skipBuild as (changed: string[]) => boolean;
const patterns = NOT_THE_SITE as RegExp[];

const vercel = JSON.parse(fs.readFileSync("vercel.json", "utf8")) as { ignoreCommand?: string };
check("1. vercel.json runs the skip script as its ignoreCommand", vercel.ignoreCommand === "node scripts/ci/vercelIgnoreBuild.mjs", String(vercel.ignoreCommand));

check("2. tests, workflows, scripts and status documents only: skipped", skip(["tests/browser/acceptance/rules.ts", ".github/workflows/courtsimplified-ci.yml", "scripts/verification/verifyFeesAsOf.ts", "docs/status/lane-a.md", "docs/acceptance/answer-key.json", "SITE_MAP.md", "docs/VERIFICATION_SUITES.md", "README.md"]));
for (const site of ["app/page.tsx", "src/lib/content-library/nextStepPractical.ts", "public/robots.txt", "middleware.ts", "next.config.ts", "package.json", "package-lock.json", "docs/law-map/small-claims.json", "docs/sources/corpus/ontario-fees-small-claims.txt", "vercel.json"]) {
  check(`3. a change to ${site} is built, alone and with test files`, !skip([site]) && !skip(["tests/x.spec.ts", site]));
}
check("4. no changed file: built", !skip([]));
const must = mustBuild as (env: Record<string, string | undefined>) => string;
check("4a. production always builds", must({ VERCEL_ENV: "production", VERCEL_GIT_COMMIT_MESSAGE: "Tests only" }) !== "");
check(`4a. a preview whose commit message says ${FORCE_BUILD} builds`, must({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_MESSAGE: `Rebuild the preview ${FORCE_BUILD}` }) !== "");
check("4a. a preview with neither is decided by its files", must({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_MESSAGE: "Tests only" }) === "" && must({}) === "");
check("4a. the script asks mustBuild before it compares any files", /const forced = mustBuild\(process\.env\);[\s\S]*VERCEL_GIT_PREVIOUS_SHA/.test(fs.readFileSync("scripts/ci/vercelIgnoreBuild.mjs", "utf8")));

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
console.log("\nVercel skips only builds that cannot change the site: every check passed.");
