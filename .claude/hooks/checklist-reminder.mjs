// UserPromptSubmit hook: puts the before-any-change checklist in front of Claude on every message (site owner, 4 Dec
// 2026: "make a list you need to always check before you do stuff"). Reads docs/BEFORE_ANY_CHANGE.md from this checkout.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const file = join(root, "docs", "BEFORE_ANY_CHANGE.md");
const checklist = existsSync(file) ? readFileSync(file, "utf8") : "docs/BEFORE_ANY_CHANGE.md is missing: restore it before any change.";
process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: `THE SITE OWNER'S CHECKLIST. Follow it before any change; editing app/ or src/ is blocked until step 3's places list exists.\n\n${checklist}`,
    },
  }),
);
