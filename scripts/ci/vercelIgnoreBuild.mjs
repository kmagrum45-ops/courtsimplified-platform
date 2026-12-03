/**
 * VERCEL BUILDS ONLY WHAT CAN CHANGE THE SITE (2 Dec 2026). Vercel's ignoreCommand (vercel.json): exit 0 skips the build,
 * exit 1 builds. A push whose every changed file, since the branch's last deployed commit, is outside the site (tests,
 * CI workflows, scripts, the status and acceptance documents, the generated indexes) is not built.
 *
 * WHY: on 2 Dec 2026 the account hit Vercel's daily deployment limit ("Deployment rate limited -- retry in 24 hours"), and
 * production and every preview stopped building. Most of that day's builds were of commits that changed only tests,
 * workflows or documents: the same site, built again. The live run of a test-only change runs against the site's
 * existing build, so skipping it weakens no check.
 *
 * Anything not on the list builds; so does a push Vercel gives no previous commit for, or one git cannot compare.
 *
 * Run by Vercel: node scripts/ci/vercelIgnoreBuild.mjs   (test:vercel-ignore checks the decision)
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

/** Paths that never reach the built site (nothing under app/, src/, public/ or a config reads them). */
export const NOT_THE_SITE = [
  /^tests\//,
  /^\.github\//,
  /^scripts\//,
  /^docs\/status\//,
  /^docs\/acceptance\//,
  /^docs\/VERIFICATION_SUITES\.md$/,
  /^SITE_MAP\.md$/,
  /^[^/]+\.md$/,
  /^playwright\.config\.ts$/,
  /^tsconfig\.verify\.json$/,
  /^\.gitignore$/,
  /^\.gitattributes$/,
];

/** Whether a push with these changed files can skip the build: only when there is at least one, and every one is off-site. */
export function skipBuild(changed) {
  return changed.length > 0 && changed.every((file) => NOT_THE_SITE.some((pattern) => pattern.test(file)));
}

function main() {
  const previous = process.env.VERCEL_GIT_PREVIOUS_SHA;
  if (!previous) { console.log("build: no previous deployed commit to compare with"); process.exit(1); }
  let changed;
  try {
    changed = execFileSync("git", ["diff", "--name-only", previous, "HEAD"], { encoding: "utf8" }).split("\n").map((line) => line.trim()).filter(Boolean);
  } catch {
    console.log("build: git could not compare with the previous deployed commit");
    process.exit(1);
  }
  if (skipBuild(changed)) { console.log(`skip: ${changed.length} changed file(s), none of them the site`); process.exit(0); }
  console.log(`build: ${changed.filter((file) => !NOT_THE_SITE.some((pattern) => pattern.test(file))).slice(0, 5).join(", ")}`);
  process.exit(1);
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
