/**
 * WHICH CHANGES ARE DOCUMENTATION ONLY (6 Dec 2026). One definition, used by the CI workflow (a `changes` job) and checked
 * by `npm run test:docs-only-skip`, so the workflows' `paths-ignore` lists cannot drift from it.
 *
 * A pull request whose every changed file matches is "docs only": the heavy browser jobs skip it. `typecheck-and-build` (the
 * required check, which also runs the cheap guards that read documents) never skips.
 *
 * What counts: plain documentation nothing in a browser run reads: markdown at the repository root, markdown directly in
 * docs/, and everything under docs/status/. It does NOT count: docs/acceptance/ (the live stories and answer keys are data a
 * run reads), docs/law-map/, docs/sources/, docs/forms/ (the library and corpus), docs/reference/, docs/journeys/ and any
 * other folder, nor a script, workflow, test, or app/src file.
 *
 *   node scripts/ci/docsOnly.mjs origin/main      prints "true" or "false" for the files changed since that ref
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

/** The GitHub `paths-ignore` globs for the same set (a workflow trigger cannot call this function). */
export const DOCS_ONLY_IGNORE = ["*.md", "docs/*.md", "docs/status/**"];

const PATTERNS = [/^[^/]+\.md$/, /^docs\/[^/]+\.md$/, /^docs\/status\//];

export function isDocsOnlyFile(file) {
  return PATTERNS.some((pattern) => pattern.test(file));
}

/** True when there is at least one changed file and every one is documentation only. */
export function isDocsOnly(files) {
  return files.length > 0 && files.every(isDocsOnlyFile);
}

function main() {
  const base = process.argv[2];
  if (!base) { console.error("usage: node scripts/ci/docsOnly.mjs <base ref>"); process.exit(2); }
  const files = execFileSync("git", ["diff", "--name-only", base, "HEAD"], { encoding: "utf8" }).split("\n").map((line) => line.trim()).filter(Boolean);
  console.log(isDocsOnly(files) ? "true" : "false");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
