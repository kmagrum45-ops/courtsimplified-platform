// UserPromptSubmit hook: puts the plan and the before-any-change checklist in front of Claude on every message (site owner,
// 4 Dec 2026: "make a list you need to always check before you do stuff"; 5 Dec 2026: the plan goes in the same injection so
// the current job and the counters are in front of Claude every turn). Reads docs/PLAN.md and docs/BEFORE_ANY_CHANGE.md from
// this checkout.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (name, missing) => {
  const file = join(root, "docs", name);
  return existsSync(file) ? readFileSync(file, "utf8") : missing;
};
const plan = read("PLAN.md", "docs/PLAN.md is missing: restore it before any change.");
const checklist = read("BEFORE_ANY_CHANGE.md", "docs/BEFORE_ANY_CHANGE.md is missing: restore it before any change.");
process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext:
        `THE PLAN (docs/PLAN.md). One fact at a time, finished completely; stay on the current job; never say good, green or fixed without checking that turn.\n\n${plan}\n\n` +
        `THE SITE OWNER'S CHECKLIST. Follow it before any change; editing app/ or src/ is blocked until step 3's places list exists.\n\n${checklist}`,
    },
  }),
);
