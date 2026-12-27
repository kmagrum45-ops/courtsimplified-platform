/**
 * THE STEP THE PERSON PICKED: ONE RULE (site owner's step fact, 5 Dec 2026; places list docs/status/places/fix-step-one-owner.md).
 *
 * Properties:
 *  1. The rule is caseStep.ts chosenStepIn: the step page's step; else the start answers' step while it agrees with a stage
 *     confirmed since; else none. A start step that a later confirmed stage contradicts is dropped (a conference picked at the
 *     start, "a trial is coming up" confirmed later).
 *  2. chosenStepFor (a saved case) and the builder (live start answers) read that one rule: no file other than caseStep.ts
 *     writes `<position>.stepId ?? ...stepFromSituation(` by hand (the six copies this fix removed). A new one fails here.
 *  3. The step the story gives (a Small Claims case already going, stage "not sure"): caseReader.ts stepAndQuoteFromStory, the
 *     reading first, else the story's own words. Page 2 and the case page both open their card on it; no page combines
 *     stepAndQuoteFromPicture and stepAndQuoteNamedInStory by hand (fix/step-from-story-case-page: story 21's case page said
 *     "Where is your case: Not known yet" while page 2 and the header named the step).
 *
 *  4. A saved case with no stage saved has the step its own start answers settle (nothing filed: a step of the person bringing the
 *     case; served: one of the person being sued; no answers: none), since page 2 no longer shows the card that saved a stage (paid live run of 22 Dec
 *     2026: the Forms tab, Forms page and Case file had no step for any case starting a claim).
 *
 * It exists to catch: a page that keeps the start step after a later stage change while the deadlines, timeline and printable
 * work from the new one, so one case names two steps on two pages.
 */
import { stepWordsWithoutDates } from "../../src/lib/case-system/stage-map/timeRanOut";
import fs from "node:fs";
import path from "node:path";
import { chosenStepIn, chosenStepWithSource, stepOfCase } from "../../src/lib/case-system/caseStep";
import { broadStageOfStep, situationLine, stepFromSituation, type Situation } from "../../src/lib/case-system/situation/situation";
import { ALL_STAGES, findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { stepAndQuoteFromStory } from "../../src/lib/case-system/intake/caseReader";
import { stepAndQuoteNamedInStory } from "../../src/lib/case-system/stage-map/suggestedStep";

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
  // "(your answer at the start)" only for the start answers' own step (the owner's retest of test B, 27 Dec 2026, item 7).
  check("the start answers' step is from the start", chosenStepWithSource(none, situation, "small-claims").fromStart === true);
  const served = { where: "served", court: "small-claims", stage: "just-served" } as unknown as Situation;
  const opened = chosenStepWithSource({ ...none, stepId: "defendant:defence-period-expired-not-yet-noted" }, served, "small-claims");
  check("a step saved by \"Open this step\" when the start answers give none (live S3) is not from the start", stepFromSituation(served, "small-claims") === null && opened.step === "defendant:defence-period-expired-not-yet-noted" && opened.fromStart === false, JSON.stringify(opened));
  check("a picked step other than the start answers' is not from the start", chosenStepWithSource({ ...none, stepId: "x:picked" }, situation, "small-claims").fromStart === false);
  const own = broadStageOfStep(step);
  check("a confirmed stage that agrees keeps the start step", chosenStepIn({ stepId: null, confirmedStage: own, } as never, situation, "small-claims") === step);
  const other = (["conference", "trial", "motion", "enforcement"] as const).find((candidate) => candidate !== own)!;
  check("a later confirmed stage that disagrees drops the start step", chosenStepIn({ stepId: null, confirmedStage: other, } as never, situation, "small-claims") === null);
  // The case page's top line (situationLine) names the step the one owner gives, never a different one (owner, round 10).
  const asked = (id: string | null) => (id ? stepWordsWithoutDates(id) ?? "" : "");
  const startLine = situationLine(situation) ?? "";
  check("the top line, given no step, names the start answers' step", asked(step) !== "" && startLine.includes(`now: “${asked(step)}”`));
  const trialStep = "plaintiff:trial-date-set";
  const ownerLine = situationLine(situation, trialStep) ?? "";
  check("the top line, given the owner's step, names that step and not the start step", ownerLine.includes(`now: “${asked(trialStep)}”`) && (asked(step) === asked(trialStep) || !ownerLine.includes(asked(step))));
  check("the top line, given no step at all (the owner dropped it), has no 'now:' part", !(situationLine(situation, null) ?? "").includes("now:"));
}

// stepOfCase: the step the card opens on, from a saved case (the top lines take it from here).
{
  const ID = "00000000-0000-4000-8000-000000000052";
  const checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, situation: { record: { where: "going", started: "me", court: "small-claims", stage: "plaintiff:awaiting-settlement-conference" } } } };
  check("a saved case at a conference step: the card's step is the conference step", stepOfCase({ courtPath: "small-claims", intakeCheckpoint: checkpoint }, "small-claims") === "plaintiff:awaiting-settlement-conference");
  check("the same case once a trial is confirmed: the card's step is the trial step, and the top line takes that step", stepOfCase({ courtPath: "small-claims", intakeCheckpoint: checkpoint, position: { confirmedStage: "trial" } }, "small-claims") === "plaintiff:trial-date-set");
  const trialLine = situationLine({ where: "going", started: "me", court: "small-claims", stage: "plaintiff:awaiting-settlement-conference" } as Situation, "plaintiff:trial-date-set") ?? "";
  check("the top line given the trial step does not name the conference", !trialLine.includes("settlement conference"));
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
{
  const label = fs.readFileSync(path.resolve("app/builder/_components/StageConfirmation.tsx"), "utf8");
  const pages = ["app/cases/[id]/page.tsx", "app/builder/page.tsx"].map((file) => fs.readFileSync(path.resolve(file), "utf8"));
  check("\"(your answer at the start)\" shows only when the step is the start answers' own, and both pages say whether it is (chosenStepWithSource)", /stepWords && fromStart \? <span data-testid="stage-confirmed-basis"> \(your answer at the start\)/.test(label) && pages.every((page) => /fromStart=\{/.test(page) && /chosenStepWithSource\(/.test(page)));
}
check("no page writes 'position.stepId ?? stepFromSituation(' itself (chosenStepIn is the one rule)", copies.length === 0, copies.join(", "));
const NOW_LINE = /now: [“"`]/;
const withoutComments = (source: string) => source.split("\n").filter((line) => !/^\s*(?:\/\/|\*|\/\*)/.test(line)).join("\n");
const nowWriters = files.map((file) => path.relative(ROOT, file).split(path.sep).join("/")).filter((rel) => rel !== "src/lib/case-system/situation/situation.ts" && NOW_LINE.test(withoutComments(fs.readFileSync(path.join(ROOT, rel), "utf8"))));
check("no file but situation.ts writes a \"now:\" line of its own (the saved-case callers pass stepOfCase's step)", nowWriters.length === 0, nowWriters.join(", "));
const callers = ["app/cases/[id]/layout.tsx", "app/forms/FormsWorkspace.tsx"].filter((rel) => /situationLine\(situationOfCase\([^)]*\)\)/.test(fs.readFileSync(path.join(ROOT, rel), "utf8")));
check("the saved-case callers of situationLine pass the owner's step (stepOfCase)", callers.length === 0, callers.join(", "));

// 3. The step the story gives: one function, read by both pages that open a next-step card for a saved Small Claims case.
const STORY = "Synthetic: I sued Test Tenant Ltd. He was served on October 28, 2026 and has not filed a defence.";
check("with no reading, the story's step is the step the story names in its words", JSON.stringify(stepAndQuoteFromStory("small-claims", null, false, true, STORY)) === JSON.stringify(stepAndQuoteNamedInStory("small-claims", false, STORY)));
// Since the fix list of 22 Dec 2026 (items 2 and 3) the case page is the only page that opens a Small Claims next-step card:
// page 2 is the facts and one button, so its section draws no card.
const storyStepReaders = ["app/cases/[id]/page.tsx"].filter((rel) => !/stepAndQuoteFromStory\(/.test(fs.readFileSync(path.join(ROOT, rel), "utf8")));
check("the case page takes the story's step from stepAndQuoteFromStory", storyStepReaders.length === 0, storyStepReaders.join(", "));
const builderSource = fs.readFileSync(path.join(ROOT, "app/builder/page.tsx"), "utf8");
const pageTwoSection = builderSource.slice(builderSource.indexOf('data-testid="sc-results"'), builderSource.indexOf("</section>", builderSource.indexOf('data-testid="sc-results"')));
check("page 2 (the Small Claims sc-results section) opens no next-step card of its own", pageTwoSection.length > 0 && !/<StageAnswerPanel\b|<NextStepPractical\b/.test(pageTwoSection), pageTwoSection.slice(0, 200));
const handCombined = files.map((file) => path.relative(ROOT, file).split(path.sep).join("/")).filter((rel) => rel !== "src/lib/case-system/intake/caseReader.ts").filter((rel) => { const source = withoutComments(fs.readFileSync(path.join(ROOT, rel), "utf8")); return /stepAndQuoteFromPicture\(/.test(source) && /stepAndQuoteNamedInStory\(/.test(source); });
check("no page combines the reading's step and the story's words by hand (stepAndQuoteFromStory is the one rule)", handCombined.length === 0, handCombined.join(", "));

// 4. A saved case with no stage saved has the step its own start answers settle (the paid live run of 22 Dec 2026, 51220747902:
// page 2 no longer shows the card that saved a stage, and every case starting a claim had no step on the Forms tab, the Forms
// page or the Case file). Each start answer that settles a stage gives a step of that stage; one that settles none gives none.
{
  const ID = "00000000-0000-4000-8000-000000000908";
  const masterOf = (record: Record<string, unknown>) => ({ courtPath: "small-claims", intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record } } } });
  const starting = stepOfCase(masterOf({ where: "starting", filed: "nothing", court: "small-claims" }), "small-claims");
  check("4. nothing filed yet, no stage saved: the case has a step, and it is the person bringing the case's", Boolean(starting) && findStage(starting)?.side === "plaintiff", starting || "(none)");
  const served = stepOfCase(masterOf({ where: "served", court: "small-claims" }), "small-claims");
  check("4. served, no stage saved: the case has a step, and it is the person being sued's", Boolean(served) && findStage(served)?.side === "defendant", served || "(none)");
  check("4. no start answers: no step is made up", stepOfCase(masterOf({}), "small-claims") === "");
}

if (failed) { console.error(`\n${failed} check(s) failed.`); process.exit(1); }
console.log("\ntest:step-one-owner OK");
