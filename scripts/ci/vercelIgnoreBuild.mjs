/**
 * VERCEL BUILDS PRODUCTION, AND A PREVIEW ONLY WHEN ASKED (site owner, 11 Dec 2026). Vercel's ignoreCommand (vercel.json):
 * exit 0 skips the build, exit 1 builds.
 *
 * The decision, in order (decide):
 *   1. production (main) always builds, so the live site is never left behind a merged change (3 Dec 2026, #622);
 *   2. a preview of a Lane B forms/ branch never builds: its checks run on the GitHub runner (typecheck-and-build,
 *      test:form-maps, the samples), and its merge to main builds production (vercel.json also turns off its deployments);
 *   3. a preview whose commit message says "[vercel build]" builds: put it only on the commit about to be checked on its
 *      preview before merge (the short preview check, and the owner's Chrome tests);
 *   4. every other preview push is skipped.
 *
 * WHY: on 11 Dec 2026 the Vercel plan's included usage was used up until Jan 4. Every push to every branch built a
 * preview, though the full live runs (all stories, desktop and phone) run on the site built on the GitHub runner
 * (courtsimplified-acceptance.yml target=build), not on a preview. Before that, 2 Dec 2026: the daily deployment limit was
 * hit, mostly by builds of commits that changed only tests (the file comparison below, which now decides nothing for a
 * preview, because a preview is opt-in by its commit message).
 *
 * NOT_THE_SITE stays the list of paths the built site never reads (test:vercel-ignore 5 proves no site import reaches one);
 * docs/forms/samples/ and docs/forms/*.md were added on 11 Dec 2026 (no file under app/, src/, public/ or a root config
 * reads them: the form maps only name docs/forms/facts-needed.md in comments).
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
  /^docs\/forms\/samples\//,
  /^docs\/forms\/[^/]+\.md$/,
  /^docs\/VERIFICATION_SUITES\.md$/,
  /^SITE_MAP\.md$/,
  /^[^/]+\.md$/,
  /^playwright\.config\.ts$/,
  /^tsconfig\.verify\.json$/,
  /^\.gitignore$/,
  /^\.gitattributes$/,
];

/** Whether these changed files are all off the site (at least one, every one in NOT_THE_SITE). */
export function skipBuild(changed) {
  return changed.length > 0 && changed.every((file) => NOT_THE_SITE.some((pattern) => pattern.test(file)));
}

/** The marker in a commit message that builds its preview. */
export const FORCE_BUILD = "[vercel build]";

/** Lane B's form-map branches: never a preview. */
export const NEVER_PREVIEW_BRANCH = /^forms\//;

/** Whether this push builds, and why: Vercel's own variables (VERCEL_ENV, VERCEL_GIT_COMMIT_REF, VERCEL_GIT_COMMIT_MESSAGE). */
export function decide(env) {
  if (env.VERCEL_ENV === "production") return { build: true, reason: "production always builds" };
  if (NEVER_PREVIEW_BRANCH.test(env.VERCEL_GIT_COMMIT_REF ?? "")) return { build: false, reason: `a forms/ branch never builds a preview (${env.VERCEL_GIT_COMMIT_REF})` };
  if ((env.VERCEL_GIT_COMMIT_MESSAGE ?? "").includes(FORCE_BUILD)) return { build: true, reason: `the commit message says ${FORCE_BUILD}` };
  return { build: false, reason: `a preview builds only when its commit message says ${FORCE_BUILD}` };
}

/** The files changed since Vercel's previous commit, for the log only (never a reason to build or skip). */
function changedFiles(previous) {
  if (!previous) return [];
  try {
    return execFileSync("git", ["diff", "--name-only", previous, "HEAD"], { encoding: "utf8" }).split("\n").map((line) => line.trim()).filter(Boolean);
  } catch {
    return [];
  }
}

function main() {
  const { build, reason } = decide(process.env);
  const changed = changedFiles(process.env.VERCEL_GIT_PREVIOUS_SHA);
  const site = changed.filter((file) => !NOT_THE_SITE.some((pattern) => pattern.test(file)));
  console.log(`${build ? "build" : "skip"}: ${reason}${changed.length ? ` (${changed.length} changed file(s), ${site.length} of them the site)` : ""}`);
  process.exit(build ? 1 : 0);
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
