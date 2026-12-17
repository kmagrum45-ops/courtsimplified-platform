/**
 * The key CI's ten-run "when it happened" check runs on (site owner, 16 Dec 2026): one hash of the files that decide
 * the held "when it happened" day, and only those. The check (scripts/eval/whenHappenedStability.ts, billed: one model
 * call per run, 10 runs each for T1, T2 and B1) re-runs when one of them changes, and never otherwise.
 *
 * WHY A LIST, NOT THE IMPORT CLOSURE (importClosureHash.mjs). Everything the reading touches goes through the case file,
 * whose closure is about 370 files, the fee table (court-fees.json), the stage map and nextStepPractical.ts among them:
 * keyed on that, a fee change would spend 30 model calls on a check it cannot affect. The owner's order is "running only
 * when the reading's code or instructions change". So the key is the reading's instructions and call, its checks, the
 * story's events, the one setter of the held day and its fallback reader, the earlier-claim-event cross-check, the input
 * builder, the model settings, the date parser, the check itself and the stories it reads. Anything else that changes the
 * held day is caught for free by test:limitation-start, which runs on every build.
 *
 * A listed file that is missing (renamed, moved) FAILS this script, so a rename cannot silently drop a file from the key.
 *
 * Usage: node scripts/ai/whenHappenedKey.mjs     prints <sha256>
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export const WHEN_HAPPENED_KEY_FILES = [
  "src/lib/case-system/understanding/understandCase.ts", // the reading's instructions, its call and its input builder
  "src/lib/case-system/caseFile/readingStated.ts", // what "when it happened" means (the fact catalogue) and its checks
  "src/lib/case-system/caseFile/storyEvents.ts", // the story's dated events and their claimBasis mark
  "src/lib/case-system/flow/storyStated.ts", // the one setter of the held day, and the rules reader where the reading gives none
  "src/lib/case-system/caseFile/limitationStart.ts", // the earlier claim event wins
  "src/lib/case-system/caseFile/aiContext/savedCase.ts", // the saved case's lines the reading is given
  "src/lib/case-system/aiModels.ts", // the model and its settings
  "src/lib/case-system/openaiClient.ts", // how the call is sent
  "src/lib/case-system/dates.ts", // how a date is read
  "scripts/eval/whenHappenedStability.ts", // the check
  "docs/acceptance/small-claims-journeys.md", // the stories it reads
];

export function whenHappenedKey(root = ROOT) {
  const missing = WHEN_HAPPENED_KEY_FILES.filter((file) => !existsSync(path.join(root, file)));
  if (missing.length) throw new Error(`whenHappenedKey: listed files missing (renamed or moved? update the list): ${missing.join(", ")}`);
  const hash = createHash("sha256");
  for (const file of WHEN_HAPPENED_KEY_FILES) hash.update(`${file}\n`).update(readFileSync(path.join(root, file))).update("\n");
  return hash.digest("hex");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(whenHappenedKey());
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
