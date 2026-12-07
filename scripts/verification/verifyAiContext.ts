/**
 * THE AI'S CONTEXT CARRIES THE NINE FACTS (owner's Round 20, rule R5, 7 Dec 2026): how many of the nine facts the one builder
 * (src/lib/case-system/caseFile/aiContext/index.ts) gives an AI call, each read from the fact's one owner.
 *
 * What it checks: (1) the index names all nine facts, in the owner's order, and caseContextForAi returns a key for each; (2) every fact has
 * its own module, so no two fact jobs edit one file; (3) the number of facts carried is printed ("BUILDER CARRIES: N of 9") and may only
 * rise: aiContextCarries.json holds the floor, the count must equal it (a higher count fails until the floor is raised, so the file only says
 * true things), and the floor may not be lower than origin/main's copy.
 *
 * Failure it exists to catch: 6 Dec 2026, the AI was given only 3 of the 9 facts (the story, the side and the kind of claim), so the AI and
 * the pages could disagree about amount, dates, step, other party, court office, form and fee, and nothing counted it.
 *
 * Run: npm run test:ai-context
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { BUILDER_FACTS } from "../../src/lib/case-system/caseFile/aiContext";

const ROOT = path.resolve(__dirname, "..", "..");
const FLOOR_PATH = "scripts/verification/aiContextCarries.json";
const NINE = ["side", "dates", "step", "other party", "court office", "amount", "kind of claim", "form", "fee"];
const MODULES = ["side", "dates", "step", "otherParty", "courtOffice", "amount", "kindOfClaim", "form", "fee"];

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

check("the index names all nine facts, in the owner's order", JSON.stringify(BUILDER_FACTS.map((entry) => entry.fact)) === JSON.stringify(NINE), BUILDER_FACTS.map((entry) => entry.fact).join(", "));
check("every fact has its own module (no two fact jobs edit one file)", MODULES.every((name) => existsSync(path.join(ROOT, "src/lib/case-system/caseFile/aiContext", `${name}.ts`))));
const index = readFileSync(path.join(ROOT, "src/lib/case-system/caseFile/aiContext/index.ts"), "utf8");
check("caseContextForAi returns a key for every fact", ["side", "dates", "step", "otherParty", "courtOffice", "amount", "kindOfClaim", "form", "fee"].every((key) => new RegExp(`\\b${key}: ${key}ForAi\\(file\\)`).test(index)));

const carries = BUILDER_FACTS.filter((entry) => entry.carries).length;
console.log(`BUILDER CARRIES: ${carries} of ${BUILDER_FACTS.length}`);
const floor = (JSON.parse(readFileSync(path.join(ROOT, FLOOR_PATH), "utf8")) as { carries: number }).carries;
check("the count equals the floor in aiContextCarries.json (raise the floor when a fact is wired; it never falls)", carries === floor, `carried ${carries}, floor ${floor}`);
let baseFloor: number | null = null;
try {
  baseFloor = (JSON.parse(execFileSync("git", ["show", `origin/main:${FLOOR_PATH}`], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })) as { carries: number }).carries;
} catch { /* no origin/main copy yet: this is the file's first run */ }
check("the floor is not lower than origin/main's", baseFloor === null || floor >= baseFloor, `floor ${floor}, origin/main ${baseFloor}`);

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nOK");
