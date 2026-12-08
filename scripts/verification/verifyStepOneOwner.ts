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
 * It exists to catch: a page that keeps the start step after a later stage change while the deadlines, timeline and printable
 * work from the new one, so one case names two steps on two pages.
 */
import { stepWordsWithoutDates } from "../../src/lib/case-system/stage-map/timeRanOut";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chosenStepIn, stepOfCase, STEP_READ_KEYS, stepReadOf } from "../../src/lib/case-system/caseStep";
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

  // THE DASHBOARD STANDS ON THE SAME STEP (owner's correction 2, 8 Dec 2026). The dashboard reads a trimmed record (a
  // timeout fix): only the keys below. Property: for any saved case, the step from those keys is the step from the whole
  // case, so its card says what the case page says; and its read (app/dashboard/page.tsx) carries exactly these keys.
  // The dashboard's master: its own few keys, plus the step's parts as the owner declares them (stepReadOf).
  const OWN_KEYS = ["drafts", "caseTitle", "lifecycleStage", "workflowStatus", "guidanceInputRevision", "guidanceFactsRevision"];
  const DASHBOARD_KEYS = [...OWN_KEYS, ...STEP_READ_KEYS];
  const trimmed = (master: Record<string, unknown>) => ({ ...Object.fromEntries(Object.entries(master).filter(([key]) => OWN_KEYS.includes(key))), ...stepReadOf(master) });
  const servedCheckpoint = { ...checkpoint, sections: { story: { text: "Synthetic: I was served with a claim by Test Lender." }, situation: { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" } } } };
  const cases: Array<[string, Record<string, unknown>]> = [
    ["a conference case", { courtPath: "small-claims", intakeCheckpoint: checkpoint }],
    ["the same case after a trial is confirmed", { courtPath: "small-claims", intakeCheckpoint: checkpoint, position: { confirmedStage: "trial" } }],
    ["a served defendant (stage saved by page 2), with older intake copies that say otherwise", { courtPath: "small-claims", intakeCheckpoint: servedCheckpoint, position: { confirmedStage: "responding", confirmedStageFrom: "answers" }, intakeData: { extra: { yourRole: "plaintiff", story: "Synthetic: I want to sue." } }, intakeFacts: { role: "plaintiff" }, intakeAnswers: { role: "plaintiff" } }],
    ["a case with a step chosen on the step page", { courtPath: "small-claims", intakeCheckpoint: checkpoint, position: { stepId: "plaintiff:trial-date-set" } }],
  ];
  for (const [name, master] of cases) {
    const full = stepOfCase(master, "small-claims");
    // The dashboard rebuilds master_result from its keys; courtPath comes from the row's court_path column.
    const fromDashboard = stepOfCase({ ...trimmed(master), courtPath: "small-claims" }, "small-claims");
    check(`dashboard: ${name}: the trimmed record gives the case page's step (${full || "none"})`, full === fromDashboard, `full ${full}; dashboard ${fromDashboard}`);
  }
  const dashboardRead = fs.readFileSync(path.join(path.resolve(__dirname, "../.."), "app/dashboard/page.tsx"), "utf8");
  const selected = [...dashboardRead.matchAll(/(\w+):master_result->>?(\w+)/g)].map((m) => m[2]);
  const readsStepParts = /\$\{STEP_READ_SELECT\}/.test(dashboardRead) && /\.\.\.stepReadOf\(row\)/.test(dashboardRead);
  const keys = [...new Set([...selected, ...(readsStepParts ? STEP_READ_KEYS : [])])].sort().join(",");
  check("dashboard: its read carries exactly the keys the step check uses (its own, and the owner's STEP_READ_SELECT passed on by stepReadOf)", keys === [...DASHBOARD_KEYS].sort().join(","), `read: ${keys}`);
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
const NOW_LINE = /now: [“"`]/;
const withoutComments = (source: string) => source.split("\n").filter((line) => !/^\s*(?:\/\/|\*|\/\*)/.test(line)).join("\n");
const nowWriters = files.map((file) => path.relative(ROOT, file).split(path.sep).join("/")).filter((rel) => rel !== "src/lib/case-system/situation/situation.ts" && NOW_LINE.test(withoutComments(fs.readFileSync(path.join(ROOT, rel), "utf8"))));
check("no file but situation.ts writes a \"now:\" line of its own (the saved-case callers pass stepOfCase's step)", nowWriters.length === 0, nowWriters.join(", "));
const callers = ["app/cases/[id]/layout.tsx", "app/forms/FormsWorkspace.tsx"].filter((rel) => /situationLine\(situationOfCase\([^)]*\)\)/.test(fs.readFileSync(path.join(ROOT, rel), "utf8")));
check("the saved-case callers of situationLine pass the owner's step (stepOfCase)", callers.length === 0, callers.join(", "));

// 3. The step the story gives: one function, read by both pages that open a next-step card for a saved Small Claims case.
const STORY = "Synthetic: I sued Test Tenant Ltd. He was served on October 28, 2026 and has not filed a defence.";
check("with no reading, the story's step is the step the story names in its words", JSON.stringify(stepAndQuoteFromStory("small-claims", null, false, true, STORY)) === JSON.stringify(stepAndQuoteNamedInStory("small-claims", false, STORY)));
const storyStepReaders = ["app/builder/page.tsx", "app/cases/[id]/page.tsx"].filter((rel) => !/stepAndQuoteFromStory\(/.test(fs.readFileSync(path.join(ROOT, rel), "utf8")));
check("page 2 and the case page both take the story's step from stepAndQuoteFromStory", storyStepReaders.length === 0, storyStepReaders.join(", "));
const handCombined = files.map((file) => path.relative(ROOT, file).split(path.sep).join("/")).filter((rel) => rel !== "src/lib/case-system/intake/caseReader.ts").filter((rel) => { const source = withoutComments(fs.readFileSync(path.join(ROOT, rel), "utf8")); return /stepAndQuoteFromPicture\(/.test(source) && /stepAndQuoteNamedInStory\(/.test(source); });
check("no page combines the reading's step and the story's words by hand (stepAndQuoteFromStory is the one rule)", handCombined.length === 0, handCombined.join(", "));

// 5. THE STEP'S ONE DISPLAY PIECE (Round 22 B1, 8 Dec 2026). The owner's Chrome run on #705 saw "Starting your claim, not
// filed yet", "Starting a case" and "I have not filed anything yet" for one step in every story. Properties: (a) only
// app/_components/StepWords.tsx marks the step on a page (data-fact="step"), so every place that says where the case is
// goes through it; (b) no page words a step itself with the owner's parts (stepWordsWithoutDates, the counted line read
// straight into a page); (c) the four retired labels for this one fact ("Where the case is", "Stage recorded", "Current
// stage", "Court stage") are not written by any page. A place that cannot use the piece is DECLARED below with why, and
// only once a separate reviewer has accepted that why in writing (site owner, 8 Dec 2026, correction 2).
const STEP_PIECE = "app/_components/StepWords.tsx";
const STEP_MARK = /data-fact=["']step["']|["']data-fact["']\s*:\s*["']step["']|:\s*["']step["']\s*[,}][^\n]*SNAPSHOT|SNAPSHOT_FACT[^\n]*["']step["']/;
const OWN_WORDING = /\bstepWordsWithoutDates\(/;
const STEP_WORDING_OWNERS = new Set(["src/lib/case-system/caseStep.ts", "src/lib/case-system/stage-map/timeRanOut.ts", "src/lib/case-system/situation/situation.ts"]);
const RETIRED_LABELS = /["'>]\s*(?:Where the case is|Stage recorded|Current stage|Court stage)\s*[:"'<]/;
// None declared: the dashboard's "Court stage" now reads the parts stepOfCase needs and shows StepWords (correction 2).
const LABEL_DECLARED: Record<string, string> = {};
const relFiles = files.map((file) => path.relative(ROOT, file).split(path.sep).join("/"));
const markers = relFiles.filter((rel) => rel !== STEP_PIECE && STEP_MARK.test(withoutComments(fs.readFileSync(path.join(ROOT, rel), "utf8"))));
check("only StepWords.tsx marks the step on a page (data-fact=\"step\")", markers.length === 0, markers.join(", "));
const ownWording = relFiles.filter((rel) => !STEP_WORDING_OWNERS.has(rel) && OWN_WORDING.test(withoutComments(fs.readFileSync(path.join(ROOT, rel), "utf8"))));
check("no page words a step itself (stepWordsWithoutDates is read only by the owner)", ownWording.length === 0, ownWording.join(", "));
const retired = relFiles.filter((rel) => rel.startsWith("app/") && !(rel in LABEL_DECLARED) && RETIRED_LABELS.test(withoutComments(fs.readFileSync(path.join(ROOT, rel), "utf8"))));
check("no page writes a retired label for the step (Where the case is, Stage recorded, Current stage, Court stage)", retired.length === 0, retired.join(", "));
const staleDeclared = Object.keys(LABEL_DECLARED).filter((rel) => !RETIRED_LABELS.test(withoutComments(fs.readFileSync(path.join(ROOT, rel), "utf8"))));
check("every declared label place still writes it (else delete its entry)", staleDeclared.length === 0, staleDeclared.join(", "));
check("self-test: a page's own step marker is caught", STEP_MARK.test(`<span data-fact="step">{title}</span>`) && STEP_MARK.test(`{ "data-fact": "step" }`));
check("self-test: a retired label is caught, and the one label is not", RETIRED_LABELS.test(`<dt>Where the case is</dt>`) && RETIRED_LABELS.test(`<p>Stage recorded: <strong>`) && !RETIRED_LABELS.test(`<dt>Where you are</dt>`));

// 4. THE STEP'S OWN-WAY COUNTER (owner's note, 8 Dec 2026, item 3: "the step has no counter: build one"). The places table
// (docs/status/places/test-step-own-way-counter.md) lists every place the step is stored, worked out or shown, each with its
// state against today's code. Counted like the other facts' counters: OWN-WAY rows of every row but GONE and NOT-STEP. The
// ceiling may only shrink (lower it when a place moves to the owner), the count may never rise above origin/main's, and a
// row naming a file that no longer exists must be marked GONE (a stale table counts nothing true).
const STEP_PLACES = "docs/status/places/test-step-own-way-counter.md";
const stepRows = [...fs.readFileSync(path.join(ROOT, STEP_PLACES), "utf8").matchAll(/^\| (\d+) \| ([A-Z-]+) \| ([^|]+?) \|/gm)].map((m) => ({ n: Number(m[1]), state: m[2], where: m[3].trim() }));
const STATES = new Set(["OWNER", "CALLS", "OWN-WAY", "STORE", "NOT-STEP", "GONE"]);
const stepCounted = stepRows.filter((row) => row.state !== "GONE" && row.state !== "NOT-STEP");
const stepOwnWay = stepRows.filter((row) => row.state === "OWN-WAY").length;
const STEP_OWN_WAY_CEILING = 68; // shrink-only: lower it when a place moves; the number below is what the table holds.
console.log(`OWN-WAY PLACES: ${stepOwnWay} of ${stepCounted.length} (table rows ${stepRows.length})`);
check("the step's places table numbers each row once, with a known state", stepRows.length > 0 && new Set(stepRows.map((row) => row.n)).size === stepRows.length && stepRows.every((row) => STATES.has(row.state)), stepRows.filter((row) => !STATES.has(row.state)).map((row) => `${row.n} ${row.state}`).join(", "));
check(`the step's own-way count may only shrink (ceiling ${STEP_OWN_WAY_CEILING}); lower the ceiling when it drops`, stepOwnWay === STEP_OWN_WAY_CEILING, `table holds ${stepOwnWay}`);
const fileOfRow = (where: string) => (/^`?((?:app|src)\/[^`:\s,]+\.tsx?)/.exec(where) ?? [])[1];
const missing = stepRows.filter((row) => row.state !== "GONE" && fileOfRow(row.where) && !fs.existsSync(path.join(ROOT, fileOfRow(row.where)!)));
check("every row that is not GONE names a file that exists", missing.length === 0, missing.map((row) => `${row.n} ${fileOfRow(row.where)}`).join(", "));
let stepBehind = "";
try { stepBehind = execFileSync("git", ["show", `origin/main:${STEP_PLACES}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { /* the table is new on this branch */ }
if (stepBehind) { const was = [...stepBehind.matchAll(/^\| \d+ \| OWN-WAY \| /gm)].length; check(`the step's own-way count is not above origin/main's (${was})`, stepOwnWay <= was); }

if (failed) { console.error(`\n${failed} check(s) failed.`); process.exit(1); }
console.log("\ntest:step-one-owner OK");
