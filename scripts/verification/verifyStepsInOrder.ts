/**
 * THE FORMS TAB'S STEPS IN ORDER ARE READ FROM THE STAGE SEQUENCE, NEVER A LIST OF THEIR OWN (round of 10 Dec 2026, Part 4.2:
 * "Your forms, step by step").
 *
 * What it checks, for every step of the map, from each side (no build, no browser, no model):
 *   1. stepsInOrder returns the step as current, and no step twice;
 *   2. every two neighbouring steps in the list (earlier steps, the person's step, the steps after) are joined by a move of
 *      the stage sequence (stageSequence.ts movesFrom), so the order is the map's and nothing else's;
 *   3. no move into a step ahead is time running out;
 *   4. the steps before the person's are their own side's or shared, never the other side's, except a step on the side's main
 *      line the map gives only to the other side (Civil: ready to set down, the case's own course);
 *   5. where the map names the ordinary next step from a step (USUAL_NEXT), it comes first after it (unless it is behind the
 *      person or the other side's);
 *   6. the list ends at a final step of the map, or says it is open-ended;
 * and, reading the source: the Forms tab draws the order from stepsInOrder and each step's forms from practicalFor, other
 * steps' forms carry data-other-step (never data-fact), and the person's own step keeps the section the acceptance harness
 * reads (forms-for-next-step).
 *
 * What failure it catches: a step list written by hand beside the map, an order that skips or invents a move, the other side's
 * steps shown as the person's past, or other steps' forms counted as the person's own by the agreement check.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { ALL_STAGES } from "../../src/lib/case-system/stage-map/stageMap";
import { FINAL_STEPS, USUAL_NEXT, movesFrom } from "../../src/lib/case-system/stage-map/stageSequence";
import { mainLine, stepsInOrder } from "../../src/lib/case-system/stage-map/stepsInOrder";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail.slice(0, 600)}`}`);
  if (!ok) failed++;
}

const sideOf = (id: string) => ALL_STAGES.find((stage) => stage.id === id)?.side ?? "both";
const joined = (from: string, to: string) => movesFrom(from).some((move) => move.to === to);
const notTime = (from: string, to: string) => movesFrom(from).some((move) => move.to === to && move.by !== "time");

const views: { id: string; responding: boolean }[] = ALL_STAGES.flatMap((stage) => [{ id: stage.id, responding: false }, { id: stage.id, responding: true }])
  // A side's own step is read from that side only.
  .filter((view) => !((view.responding && ["plaintiff", "applicant"].includes(sideOf(view.id))) || (!view.responding && ["defendant", "respondent"].includes(sideOf(view.id)))));

const bad = { current: [] as string[], twice: [] as string[], unjoined: [] as string[], time: [] as string[], otherSide: [] as string[], usual: [] as string[], end: [] as string[] };
let withSteps = 0;
for (const { id, responding } of views) {
  const order = stepsInOrder(id, responding);
  if (!order) { bad.current.push(`${id}: no order`); continue; }
  if (order.current !== id) bad.current.push(`${id}: current ${order.current}`);
  const all = [...order.before, order.current, ...order.after];
  if (all.length > 1) withSteps++;
  if (new Set(all).size !== all.length) bad.twice.push(`${id} (${responding ? "responding" : "starting"}): ${all.join(" > ")}`);
  for (let i = 1; i < all.length; i++) if (!joined(all[i - 1], all[i])) bad.unjoined.push(`${id}: ${all[i - 1]} -/-> ${all[i]}`);
  const ahead = [order.current, ...order.after];
  for (let i = 1; i < ahead.length; i++) if (joined(ahead[i - 1], ahead[i]) && !notTime(ahead[i - 1], ahead[i])) bad.time.push(`${id}: ${ahead[i - 1]} -> ${ahead[i]} by time`);
  const others = responding ? ["plaintiff", "applicant"] : ["defendant", "respondent"];
  const court = id.startsWith("civil:") ? "civil" : id.startsWith("family:") ? "family" : "small-claims";
  for (const step of order.before) if (others.includes(sideOf(step)) && !mainLine(court, responding).includes(step)) bad.otherSide.push(`${id} (${responding ? "responding" : "starting"}): ${step}`);
  const usual = (USUAL_NEXT[id] ?? [])[0];
  if (usual && !order.before.includes(usual) && !others.includes(sideOf(usual)) && order.after[0] !== usual) bad.usual.push(`${id} (${responding ? "responding" : "starting"}): after starts ${order.after[0] ?? "(nothing)"}, not ${usual}`);
  const last = all[all.length - 1];
  if (!order.openEnded && !FINAL_STEPS.some((final) => final.stage === last)) bad.end.push(`${id}: ends at ${last}, not a final step, and is not marked open-ended`);
}

check(`every step of the map gives an order with it as the person's step (${views.length} step and side views)`, bad.current.length === 0, bad.current.join("; "));
check(`no step appears twice in an order (${withSteps} orders with more than one step)`, bad.twice.length === 0, bad.twice.join("; "));
check("every two neighbouring steps are joined by a move of the stage sequence", bad.unjoined.length === 0, bad.unjoined.join("; "));
check("no step ahead is reached by time running out", bad.time.length === 0, bad.time.join("; "));
check("the steps behind the person are never the other side's (but for the case's own main line)", bad.otherSide.length === 0, bad.otherSide.join("; "));
check("the ordinary next step the map names (USUAL_NEXT) comes first after the person's step", bad.usual.length === 0, bad.usual.join("; "));
check("an order ends at a final step of the map, or says it is open-ended", bad.end.length === 0, bad.end.join("; "));
check("a step the map does not have gives no order (nothing made up)", stepsInOrder("plaintiff:no-such-step", false) === null && stepsInOrder("", true) === null);

// The Forms tab.
const tab = read("app/cases/[id]/forms/page.tsx");
check("the Forms tab reads the order from stepsInOrder, with each step's forms from practicalFor", /stepsInOrder\(stepId, responding\)/.test(tab) && /practicalFor\(id, /.test(tab));
check("other steps' forms carry data-other-step, never data-fact (the agreement check reads only the person's own step)", /marks=\{\{ "data-other-step": "form" \}\}/.test(tab) && !/marks=\{\{ "data-fact"/.test(tab));
check("the person's own step keeps the section the acceptance harness reads (forms-for-next-step)", /data-testid="forms-for-next-step"/.test(tab));
check("the Forms tab writes no step id of its own (the order is the map's)", !/"(before-filing|plaintiff|defendant|both|civil|family):[a-z-]+"/.test(tab));
check("every step's form is drawn with the one row (StepFormRow), on the card and the steps in order", /<StepFormRow\b/.test(tab) && /<StepFormRow\b/.test(read("app/_components/NextStepPractical.tsx")));

console.log(failed ? `\n${failed} check(s) FAILED.` : "\nAll steps-in-order checks passed.");
process.exit(failed ? 1 : 0);
