/**
 * THE STEP THE PERSON PICKED: ONE RULE (site owner's step fact, 5 Dec 2026; places list docs/status/places/fix-step-one-owner.md).
 *
 * Properties:
 *  1. The rule is caseStep.ts chosenStepIn: the step page's step; else the start answers' step while it agrees with a stage
 *     confirmed since; else none. A start step that a later confirmed stage contradicts is dropped (a conference picked at the
 *     start, "a trial is coming up" confirmed later).
 *  2. chosenStepFor (a saved case) and the builder (live start answers) read that one rule: no file other than caseStep.ts
 *     writes `<position>.stepId ?? ...stepFromSituation(` by hand (the six copies this fix removed). A new one fails here.
 *
 * It exists to catch: a page that keeps the start step after a later stage change while the deadlines, timeline and printable
 * work from the new one, so one case names two steps on two pages.
 */
import fs from "node:fs";
import path from "node:path";
import { chosenStepIn } from "../../src/lib/case-system/caseStep";
import { broadStageOfStep, stepFromSituation, type Situation } from "../../src/lib/case-system/situation/situation";
import { ALL_STAGES } from "../../src/lib/case-system/stage-map/stageMap";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : detail ? ` -- ${detail}` : ""}`);
};

// A start answer that names a step, found from the map itself (no step id pinned here).
let situation: Situation | null = null;
let step: string | null = null;
for (const stage of ALL_STAGES) {
  const candidate = { where: "going", started: "me", court: "small-claims", stage: stage.id } as Situation;
  const picked = stepFromSituation(candidate, "small-claims");
  if (picked) { situation = candidate; step = picked; break; }
}
check("a start answer that names a step exists on the map", Boolean(situation && step));
if (situation && step) {
  const none = { stepId: null, confirmedStage: null } as const;
  check("no step page pick, no confirmed stage: the start step", chosenStepIn(none, situation, "small-claims") === step);
  check("the step page's pick wins", chosenStepIn({ ...none, stepId: "x:picked" }, situation, "small-claims") === "x:picked");
  const own = broadStageOfStep(step);
  check("a confirmed stage that agrees keeps the start step", chosenStepIn({ stepId: null, confirmedStage: own, } as never, situation, "small-claims") === step);
  const other = (["conference", "trial", "motion", "enforcement"] as const).find((candidate) => candidate !== own)!;
  check("a later confirmed stage that disagrees drops the start step", chosenStepIn({ stepId: null, confirmedStage: other, } as never, situation, "small-claims") === null);
}

// No hand-written copy of the order outside the owner.
const ROOT = path.resolve(__dirname, "../..");
const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
};
walk(path.join(ROOT, "app"));
walk(path.join(ROOT, "src"));
const COPY = /\b\w*[pP]osition\.stepId\s*\?\?[^\n]*stepFromSituation\(/;
const copies = files.map((file) => path.relative(ROOT, file).split(path.sep).join("/")).filter((rel) => rel !== "src/lib/case-system/caseStep.ts" && COPY.test(fs.readFileSync(path.join(ROOT, rel), "utf8")));
check("no page writes 'position.stepId ?? stepFromSituation(' itself (chosenStepIn is the one rule)", copies.length === 0, copies.join(", "));

if (failed) { console.error(`\n${failed} check(s) failed.`); process.exit(1); }
console.log("\ntest:step-one-owner OK");
