/**
 * Only the listed documents may exist, and CLAUDE.md stays short (site owner, 5 Dec 2026, Part D item 10: "new .md files
 * outside the allow-list fail CI; CLAUDE.md under 150 lines"). Raised to 165 by the site owner on 9 Dec 2026 to hold section 0,
 * "How the work is divided", at the top of CLAUDE.md.
 *
 * What it checks: every tracked markdown file is either named in ALLOWED_FILES or sits under one of ALLOWED_FOLDERS; and
 * CLAUDE.md has at most 165 lines.
 *
 * Failure it exists to catch: about 160 markdown files grew up one report, plan and design at a time. Several contradicted each
 * other (an old "who does the applying" test in AGENTS.md against CLAUDE.md; three master plans), and a session obeying the
 * wrong one cost the owner days. A new document has to be added to this list on purpose, in a PR the owner reads.
 *
 * Property, not a value: the check never requires an allowed file to exist, so deleting a document is never a failure; only
 * an unlisted one appearing is. Add a path here only in the PR that adds the document.
 *
 * Run: npm run test:docs-allow-list
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");

/** The standing set. docs/PLAN.md, DESIGN.md and ENVIRONMENT.md replace the old plans and ARCHITECTURE.md. */
const ALLOWED_FILES = new Set<string>([
  "CLAUDE.md",
  "AGENTS.md",
  "README.md",
  "SITE_MAP.md",
  ".github/pull_request_template.md",
  "docs/PLAN.md",
  "docs/DESIGN.md",
  "docs/ENVIRONMENT.md",
  "docs/BEFORE_ANY_CHANGE.md",
  "docs/VERIFICATION_SUITES.md",
  "docs/SOURCING_NOTES.md",
  "docs/SOURCED_FACT_CONVENTIONS.md",
  "docs/STRATEGY_PLAN.md",
  "docs/PRACTICAL_GUIDANCE_DESIGN.md",
  "docs/REGULATORY_POSITION.md",
  "docs/SMALL_CLAIMS_RULES_MAP.md",
  // The clean-up table and the one-engine-per-job list (site owner, Round 21, Job 4e steps 3 and 5, 7 Dec 2026).
  "docs/status/engine-inventory.md",
  "docs/status/engine-owners.md",
  "docs/SMALL_CLAIMS_TAXONOMY_ROADMAP.md",
  "docs/PROCEDURAL_RULES_INVENTORY.md",
  "docs/SCENARIOS.md",
  "docs/spot-check-guide.md",
  "docs/data-map.md",
  "docs/ONTARIO_COMPLETE_FORM_ROUTING_REPORT.md",
  "docs/journeys/SMALL_CLAIMS_JOURNEYS.md",
  "docs/infra/human-list.md",
  "docs/security/README.md",
  "docs/security/DATA_FLOW_INVENTORY.md",
  "docs/security/RLS_GAP_ANALYSIS.md",
  "docs/statement-checks/README.md",
  "docs/law-exam/holdout-2026-10-08.md",
  "docs/reference/doctrine-needs-source.md",
  "docs/status/library-gaps.md",
  "docs/status/docs-cleanup.md",
  "docs/status/code-inventory.md",
  // The cleanup audit table the site owner ordered posted on 12 Dec 2026 (dead code and second copies; report only).
  "docs/status/cleanup-audit.md",
  "docs/status/ci-audit.md",
  "docs/status/memory-map.md",
  "docs/status/reader-findings.md",
  "docs/status/needs-review-wording.md",
  // The owner's permanent regression list (owner's gate, 29 Dec 2026): every failure he reported live, run by Lane B after every batch.
  "docs/status/owner-regression-list.md",
  "scripts/audit/README.md",
  "scripts/content/MORE_CASE_TYPES_BRIEF.md",
  "scripts/eval/lawExam/AUDIT_BRIEF.md",
  "scripts/eval/lawExam/WRITING_BRIEF.md",
  // Transitional: each is merged into docs/DESIGN.md or docs/PLAN.md and then deleted (docs/status/docs-cleanup.md says which).
  "docs/ARCHITECTURE.md",
  "docs/ACCURACY_ENGINE.md",
  "docs/CLAIM_TYPE_INTAKE_DEPTH_DESIGN.md",
  "docs/TEST_BATTERY_DESIGN.md",
  "docs/MASTER_PLAN.md",
  "docs/OUTSTANDING_ISSUES.md",
  // The site owner's build specification of 22 Dec 2026: every change this round is built against it (owner's instruction).
  "docs/spec/BUILD-SPEC.md",
]);

/** Information and per-branch work: never deleted by the cleanup, or one file per branch by design. */
const ALLOWED_FOLDERS = [
  "docs/law-map/",
  "docs/sources/",
  "docs/forms/",
  "docs/acceptance/",
  "docs/reference/civil-annual-practice/",
  "docs/status/places/",
  "docs/status/live-run/",
  "scripts/verification/fixtures/",
  // Replaced rules, kept word for word with what replaced them; nothing there is in force (site owner, 9 Dec 2026).
  "docs/archive/",
  // The box map: every form box and page line with its one source, written by buildBoxMap.ts and verifyBoxMapStories.ts
  // (site owner's standing job for Lane B, 27 Dec 2026: "Write only under docs/spec/box-map/ and scripts/verification/").
  "docs/spec/box-map/",
];

export const MAX_CLAUDE_LINES = 165;

export function notAllowed(file: string): boolean {
  return !ALLOWED_FILES.has(file) && !ALLOWED_FOLDERS.some((folder) => file.startsWith(folder));
}

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

// The rule itself: an unlisted new plan fails; a listed document and a branch places list pass.
check("self-test: a new unlisted plan is refused", notAllowed("docs/NEW_MASTER_PLAN.md"));
check("self-test: a new report in docs/status is refused", notAllowed("docs/status/some-report.md"));
check("self-test: a branch places list is allowed", !notAllowed("docs/status/places/fix-side-one-owner.md"));
check("self-test: the plan is allowed", !notAllowed("docs/PLAN.md"));

const tracked = execFileSync("git", ["ls-files", "*.md"], { cwd: ROOT, encoding: "utf8" })
  .split("\n")
  .map((line) => line.trim())
  .filter(Boolean);

const offenders = tracked.filter(notAllowed);
check(
  `every tracked markdown file (${tracked.length}) is on the allow-list`,
  offenders.length === 0,
  `not allowed (add to ALLOWED_FILES in this suite only if the owner wants the document, otherwise delete it):\n      ${offenders.join("\n      ")}`,
);

const claudeLines = readFileSync(path.join(ROOT, "CLAUDE.md"), "utf8").split("\n").length;
check(`CLAUDE.md is at most ${MAX_CLAUDE_LINES} lines (${claudeLines})`, claudeLines <= MAX_CLAUDE_LINES);

if (failures > 0) {
  console.log(`\n${failures} check(s) FAILED.`);
  process.exit(1);
}
console.log("\nAll checks passed.");
