/**
 * ONE SENTENCE FOR THE TWO-YEAR DEADLINE (site owner's fix list of 22 Dec 2026, item 4; places list
 * docs/status/places/fix-one-deadline-sentence.md). T5's run 50957001914 showed page 2's Deadlines box saying "The general
 * deadline to start a court case. 2 years after the day the claim was discovered." while the Overview counted the same
 * deadline as September 16, 2028 from the day it happened (the owner's rule of 20 Dec 2026).
 *
 * What it asserts, with no network, for EVERY limitation deadline in the stage map (Small Claims and Civil):
 *   1. not counted, the one owner's words (periodWords.ts periodLine) are the deadline's name and the owner's sentence
 *      "Your two-year deadline isn't counted yet. ..." and never "the day the claim was discovered"; a period that is not
 *      the limitation keeps its own length words;
 *   2. page 2's Deadlines box (scResults.ts limitationLine) says the same when no date is held, and the counted date with
 *      the presumption sentence when one is;
 *   2b. beside a next-step card whose step carries the limitation, the Deadlines box leaves it out (the card says it);
 *      with no step, or a step without it, the box says it once;
 *   3. the full answer's "Your deadline" section, on every step that carries the limitation (published answer or
 *      rules-only), never opens it with "You have 2 years after the day the claim was discovered", says the owner's
 *      sentence when nothing is counted, and the counted year once a date is held; the verified exceptions stay;
 *   4. no screen words a period itself: "after {period.countFrom}" is put together in periodWords.ts only.
 *
 * WHAT FAILURE THIS CATCHES: a second, different answer for the same deadline (the period from discovery beside the
 * counted date), or a screen building its own period words again.
 *
 * Run: npm run test:one-deadline-sentence
 */
import fs from "node:fs";
import path from "node:path";
import { ALL_STAGES } from "../../src/lib/case-system/stage-map/stageMap";
import { periodLine } from "../../src/lib/content-library/periodWords";
import { isLimitationDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { CASE_CHECK_WORDS } from "../../src/lib/case-system/copy/caseWords";
import { LIMITATION_KEY, limitationLine, scResults } from "../../src/lib/case-system/results/scResults";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { renderStageAnswerOrRefuse, renderStageRulesOnly } from "../../src/lib/content-library/stageAnswerView";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};
// The owner's sentence, read through the case check's name for it (the same string: caseWords.ts LIMITATION_NOT_COUNTED).
const LIMITATION_NOT_COUNTED = CASE_CHECK_WORDS.limitationNotCounted;
const DISCOVERED = /after the day the claim was discovered/i;

// 1. The one owner's words.
const limits = ALL_STAGES.flatMap((stage) => stage.deadlines.filter((deadline) => isLimitationDeadline(deadline.id) && deadline.length.count > 0).map((deadline) => ({ stage, deadline })));
check("the stage map carries limitation deadlines to check (Small Claims and Civil)", limits.some(({ stage }) => !stage.id.startsWith("civil:")) && limits.some(({ stage }) => stage.id.startsWith("civil:")), String(limits.length));
const worded = limits.map(({ deadline }) => periodLine({ id: deadline.id, what: deadline.what, count: deadline.length.count, unit: deadline.length.unit, countFrom: deadline.countFrom }));
const badWords = worded.filter((line) => DISCOVERED.test(line) || !line.includes(LIMITATION_NOT_COUNTED));
check("1 not counted, every limitation deadline is its name and the owner's sentence, never the period from discovery", badWords.length === 0, badWords.slice(0, 3).join(" | "));
const other = ALL_STAGES.flatMap((stage) => stage.deadlines).find((deadline) => !isLimitationDeadline(deadline.id) && deadline.length.count > 0 && deadline.direction !== "before");
check("1 a period that is not the limitation keeps its own length words", Boolean(other) && periodLine({ id: other!.id, what: other!.what, count: other!.length.count, unit: other!.length.unit, countFrom: other!.countFrom }).includes(` after ${other!.countFrom}.`), other?.id ?? "none");

// 2. Page 2's Deadlines box.
const ID = "00000000-0000-4000-8000-000000000001";
const recordWith = (answers: Record<string, string>) => caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, situation: { record: { where: "nothing", side: "starting", courtFrom: "choice" } }, builder: { initialAnswers: answers } } } as Checkpoint);
const noDate = limitationLine(recordWith({ "sc-orient-dispute-category": "sc-claim-deposit-not-returned" }));
check("2 page 2, no date held: the owner's sentence, not the period from discovery", Boolean(noDate) && noDate!.name.includes(LIMITATION_NOT_COUNTED) && !DISCOVERED.test(noDate!.name), noDate?.name ?? "no line");
// 2b. Beside a next-step card whose step carries the limitation, the Deadlines box leaves it out: the card says it (paid live run
// of 22 Dec 2026, 51220747902: the blocks moved to the Overview under the card, and its limitation sentences showed twice).
{
  const kindRecord = recordWith({ "sc-orient-dispute-category": "sc-claim-deposit-not-returned", "sc-orient-claim-kind": "sc-claim-deposit-not-returned" });
  const limitationIn = (stepId: string | null) => scResults(kindRecord, undefined, "sc-claim-deposit-not-returned", stepId).deadlines.filter((line) => line.key === LIMITATION_KEY).length;
  const carrying = ALL_STAGES.filter((stage) => !stage.id.startsWith("civil:") && stage.side !== "defendant" && stage.deadlines.some((deadline) => isLimitationDeadline(deadline.id))).map((stage) => stage.id);
  const notCarrying = ALL_STAGES.find((stage) => !stage.id.startsWith("civil:") && stage.side === "plaintiff" && !stage.deadlines.some((deadline) => isLimitationDeadline(deadline.id)))?.id ?? null;
  check("2b with no step shown, the Deadlines box carries the limitation once", limitationIn(null) === 1, String(limitationIn(null)));
  const twice = carrying.filter((stepId) => limitationIn(stepId) !== 0);
  check(`2b beside every step that carries the limitation (${carrying.length}), the Deadlines box leaves it to the card`, carrying.length > 0 && twice.length === 0, twice.join(", "));
  check("2b beside a step that does not carry it, the Deadlines box still says it", notCarrying !== null && limitationIn(notCarrying) === 1, notCarrying ?? "none");
}

// 3. The full answer's "Your deadline" section, every step that carries the limitation.
const deadlineText = (stageId: string, dates: Record<string, string>) => {
  // The forum settled for the step's own court (the scope gate is not what this checks); a step that needs a city is given one.
  const scope = { primaryPath: stageId.startsWith("civil:") ? "civil" : "small-claims", confidence: 0.9 };
  const outcome = renderStageAnswerOrRefuse(stageId, { municipality: "Toronto" }, dates, scope);
  const answer = outcome.kind === "rendered" ? outcome.answer : renderStageRulesOnly(stageId, dates);
  return answer?.sections.find((section) => section.heading === "Your deadline")?.text ?? null;
};
const steps = [...new Set(limits.map(({ stage }) => stage.id))];
const shown: string[] = [];
const uncountedBad: string[] = [];
const countedBad: string[] = [];
const exceptionsLost: string[] = [];
for (const stageId of steps) {
  const before = deadlineText(stageId, {});
  if (before === null) continue;
  shown.push(stageId);
  if (DISCOVERED.test(before) || !before.includes(LIMITATION_NOT_COUNTED)) uncountedBad.push(stageId);
  if (!/unless the Limitations Act, 2002 provides otherwise|Limitations Act/i.test(before)) exceptionsLost.push(stageId);
  const after = deadlineText(stageId, { "act-or-omission": "2026-09-16" }) ?? "";
  if (DISCOVERED.test(after) || after.includes(LIMITATION_NOT_COUNTED) || !after.includes("2028")) countedBad.push(stageId);
}
console.log(`note: the full answer shows a deadline section on ${shown.length} of ${steps.length} steps that carry the limitation: ${shown.join(", ")}`);
check("3 the full answer shows a deadline section on steps that carry the limitation, Small Claims and Civil", shown.some((id) => id.startsWith("civil:")) && shown.some((id) => !id.startsWith("civil:")), `${shown.length} of ${steps.length}`);
check("3 not counted: the owner's sentence, never \"You have 2 years after the day the claim was discovered\"", uncountedBad.length === 0, uncountedBad.join(", "));
check("3 counted from the day it happened: the counted year, and neither the period from discovery nor \"isn't counted yet\"", countedBad.length === 0, countedBad.join(", "));
check("3 the verified words after the opening are kept (the section still names the Limitations Act)", exceptionsLost.length === 0, exceptionsLost.join(", "));

// 4. No screen words a period itself.
const roots = ["app", "src"].map((dir) => path.join(process.cwd(), dir));
const files: string[] = [];
const walk = (dir: string) => { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) { if (entry.name !== "node_modules") walk(full); } else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full); } };
roots.forEach(walk);
const ownCopies = files.filter((file) => !file.endsWith(path.join("content-library", "periodWords.ts")) && /after \{period\.countFrom\}|after \$\{period\.countFrom\}/.test(fs.readFileSync(file, "utf8")));
check("4 a period's words are put together in periodWords.ts only (no screen builds \"after {period.countFrom}\")", ownCopies.length === 0, ownCopies.map((file) => path.relative(process.cwd(), file)).join(", "));

if (failed) { console.log(`${failed} check(s) failed.`); process.exit(1); }
console.log("PASS one sentence for the two-year deadline: counted, the engine's; not counted, the owner's; never the period from discovery");
