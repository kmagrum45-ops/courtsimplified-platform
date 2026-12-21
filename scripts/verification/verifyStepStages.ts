/**
 * EVERY STEP HAS EXACTLY ONE STAGE, AND "CHOOSE ANOTHER STEP" LISTS THEM BY SIDE, THEN STAGE IN COURT ORDER (site owner,
 * 19 Dec 2026, BIG TEST 1 item 9; 21 Dec 2026, decision 2).
 *
 * What it checks:
 *   (a) every step the chooser can offer (the step map's, the special ids aside) has a stage group in stage-map/stepStages.ts,
 *       and one of its own court's groups; no id in the map is not a step (a step id written twice does not compile);
 *   (b) the group names are the owner's, word for word, in court order, for each court; "Offers to settle" and "Motions" are
 *       their own groups, last; the offer-to-settle steps are in "Offers to settle" and the motion steps in "Motions" or, for
 *       Family's motion to change a final order, "After the order (enforcing or changing it)" (the owner's name says so);
 *   (c) chooserGroupsOf: the person's own steps first (their side's and either side's), then the other side's; each in court
 *       order; every option in exactly one group; nothing dropped; the labels say "Your steps" / "The other side's steps"
 *       only while both are listed;
 *   (d) StageAnswerPanel draws the chooser through chooserGroupsOf and stepGroupLabel, with no group list of its own.
 *
 * What failure it catches: a new step added to the step map with no stage (it would vanish from the chooser), a step in two
 * stages or another court's, renamed or reordered groups, or the panel growing its own grouping again.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathwayOf, type StagePathway } from "../../src/lib/case-system/stage-map/stageMap";
import { STEP_GROUP_OF, STEP_GROUP_ORDER, chooserGroupsOf, choosableSteps, isOwnStep, stepGroupOf } from "../../src/lib/case-system/stage-map/stepStages";
import { OTHER_SIDES_STEPS, STEP_GROUP_NAMES, YOUR_STEPS, stepGroupLabel } from "../../src/lib/case-system/copy/flowCopy";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
}
const COURTS: StagePathway[] = ["small-claims", "civil", "family"];
const steps = choosableSteps();

// (a)
const noGroup = steps.filter((stage) => !stepGroupOf(stage.id));
check("(a) every step the chooser can offer has a stage", steps.length > 100 && noGroup.length === 0, noGroup.map((stage) => stage.id).join(", "));
const wrongCourt = steps.filter((stage) => {
  const group = stepGroupOf(stage.id);
  return group && !(STEP_GROUP_ORDER[pathwayOf(stage)] as readonly string[]).includes(group);
});
check("(a) each step's stage is one of its own court's", wrongCourt.length === 0, wrongCourt.map((stage) => `${stage.id}: ${stepGroupOf(stage.id)}`).join(", "));
const ids = new Set(steps.map((stage) => stage.id));
const notSteps = Object.keys(STEP_GROUP_OF).filter((id) => !ids.has(id));
check("(a) every id in the map is a step of the step map", notSteps.length === 0, notSteps.join(", "));
check("(a) exactly one stage per step: the map has one entry per step", Object.keys(STEP_GROUP_OF).length === steps.length, `${Object.keys(STEP_GROUP_OF).length} entries, ${steps.length} steps`);
// A self-test: a step the map does not hold is caught.
check("(a) self-test: a step id the map does not hold has no stage", stepGroupOf("synthetic:never-a-step") === null);

// (b)
const OWNER: Record<StagePathway, string[]> = {
  "small-claims": ["Before you start", "Starting a claim", "Serving the claim", "Defence or default", "Settlement conference", "Trial", "After judgment (collecting or paying)", "Offers to settle", "Motions"],
  family: ["Before you start", "Starting a case", "Serving the documents", "Answering the case", "Case conference", "Settlement conference", "Trial management conference", "Trial", "After the order (enforcing or changing it)", "Offers to settle", "Motions"],
  civil: ["Before you start", "Starting a claim", "Serving the claim", "Statement of defence or default", "Documents and discovery", "Mediation", "Pre-trial conference", "Trial", "After judgment (enforcement)", "Offers to settle", "Motions"],
};
for (const court of COURTS) {
  const names = (STEP_GROUP_ORDER[court] as readonly string[]).map((group) => (STEP_GROUP_NAMES[court] as Record<string, string>)[group]);
  check(`(b) ${court}: the owner's names, word for word, in court order`, JSON.stringify(names) === JSON.stringify(OWNER[court]), JSON.stringify(names));
  check(`(b) ${court}: every name has a group and every group a name`, Object.keys(STEP_GROUP_NAMES[court]).length === STEP_GROUP_ORDER[court].length);
}
const offers = steps.filter((stage) => /offer-to-settle$/.test(stage.id));
check("(b) the offer-to-settle steps (all three courts) are in \"Offers to settle\"", offers.length === 3 && offers.every((stage) => stepGroupOf(stage.id) === "offers"), offers.map((stage) => `${stage.id}: ${stepGroupOf(stage.id)}`).join(", "));
const motions = steps.filter((stage) => /motion/.test(stage.id));
const motionsElsewhere = motions.filter((stage) => stepGroupOf(stage.id) !== "motions" && !(pathwayOf(stage) === "family" && stepGroupOf(stage.id) === "after-order" && /change|contempt/.test(stage.id)));
check("(b) every motion step is in \"Motions\" (Family's motion to change or contempt motion: \"After the order (enforcing or changing it)\")", motions.length > 5 && motionsElsewhere.length === 0, motionsElsewhere.map((stage) => `${stage.id}: ${stepGroupOf(stage.id)}`).join(", "));

// (c)
for (const court of COURTS) {
  for (const responding of [false, true]) {
    const options = steps.filter((stage) => pathwayOf(stage) === court).map((stage) => ({ id: stage.id, side: stage.side as string, label: stage.id }));
    const groups = chooserGroupsOf(court, options, responding);
    const listed = groups.flatMap((group) => group.options.map((option) => option.id));
    const who = `${court}, ${responding ? "responding" : "starting"}`;
    check(`(c) ${who}: every step listed exactly once, none dropped`, listed.length === options.length && new Set(listed).size === listed.length);
    const firstTheirs = groups.findIndex((group) => !group.mine);
    check(`(c) ${who}: the person's own steps first, then the other side's`, groups.slice(firstTheirs < 0 ? groups.length : firstTheirs).every((group) => !group.mine) && groups.filter((group) => group.mine).every((group) => group.options.every((option) => isOwnStep(option, responding))));
    const order = STEP_GROUP_ORDER[court] as readonly string[];
    const inOrder = (list: typeof groups) => list.every((group, index) => index === 0 || order.indexOf(list[index - 1].group) < order.indexOf(group.group));
    check(`(c) ${who}: each side's groups in court order`, inOrder(groups.filter((group) => group.mine)) && inOrder(groups.filter((group) => !group.mine)));
  }
}
check("(c) labels: the stage's name alone while only one side is listed", stepGroupLabel("small-claims", "trial", true, false) === "Trial");
check("(c) labels: \"Your steps\" / \"The other side's steps\" while both are listed", YOUR_STEPS === "Your steps" && OTHER_SIDES_STEPS === "The other side's steps" && stepGroupLabel("civil", "trial", true, true) === "Your steps: Trial" && stepGroupLabel("family", "motions", false, true) === "The other side's steps: Motions");

// (d)
const panel = readFileSync(path.join(process.cwd(), "app/builder/_components/StageAnswerPanel.tsx"), "utf8");
check("(d) the chooser draws chooserGroupsOf and stepGroupLabel", /chooserGroupsOf\(courtPath, options, responding\)/.test(panel) && /label=\{stepGroupLabel\(courtPath, group\.group, group\.mine, bothSides\)\}/.test(panel));
check("(d) the panel keeps no group list of its own (GROUPS, groupOf, orderGroupsForReader, \"Other situations\")", !/const GROUPS\b|function groupOf\(|orderGroupsForReader|Other situations/.test(panel));

console.log(failed ? `\n${failed} check(s) FAILED.` : "\nAll step-stage checks passed.");
process.exit(failed ? 1 : 0);
