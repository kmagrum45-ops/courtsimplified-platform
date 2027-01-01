// UserPromptSubmit hook: puts the build specification and the before-any-change checklist in front of Claude on every
// message (site owner, 4 Dec 2026: "make a list you need to always check before you do stuff"; 1 Jan 2027: one rule book,
// CLAUDE.md and docs/spec/BUILD-SPEC.md, replacing docs/PLAN.md). Reads both files from this checkout.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (name, missing) => {
  const file = join(root, "docs", name);
  return existsSync(file) ? readFileSync(file, "utf8") : missing;
};
const spec = read("spec/BUILD-SPEC.md", "docs/spec/BUILD-SPEC.md is missing: restore it before any change.");
const checklist = read("BEFORE_ANY_CHANGE.md", "docs/BEFORE_ANY_CHANGE.md is missing: restore it before any change.");
process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext:
        `THE BUILD SPECIFICATION (docs/spec/BUILD-SPEC.md): how the site must work, and the owner's decisions in force. Never say good, green or fixed without checking that turn.\n\n${spec}\n\n` +
        `THE SITE OWNER'S CHECKLIST. Follow it before any change; editing app/ or src/ is blocked until step 3's places list exists.\n\n${checklist}`,
    },
  }),
);
