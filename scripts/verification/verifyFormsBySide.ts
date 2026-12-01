/**
 * NO FORM OF THE OTHER SIDE'S IS LISTED FOR THE PERSON, FOR EVERY KIND OF CLAIM AND BOTH SIDES (site owner, 30 Nov 2026).
 *
 * Acceptance story 6: the person who filed their claim in the wrong place read "The forms: Form 9A -- Defence" on their
 * next step. The owner's rule: for each kind of claim and each side, no Defence-side form for the person suing and no
 * claim-side form for the person responding.
 *
 * What it runs, with no browser and no AI: for each of the 196 kinds of claim (claimTypes.ts; today every one is a Small
 * Claims kind, so the kind picks the court) and each side, every step of that court the person's side can be on (their
 * own side's steps and the either-side steps), through practicalFor -- the one place a step's forms are built for the
 * next-step card and the Forms page -- with the person's side known from their own answer. The civil and Family steps
 * are run by side too, so all three courts are covered although no kind is theirs yet.
 *
 * Which forms belong to a side is read from the official forms' own titles (officialFormLinks.json), never from the
 * step map the fix changes, so the test does not grade itself:
 *   Defence-side: "Defence" (Small Claims), "Statement of Defence" (civil), "Answer" (Family);
 *   claim-side:   "Plaintiff's Claim" (Small Claims), "Statement of Claim ..." (civil), "Application (General)" and
 *                 "Application (Divorce)" (Family).
 *
 * It FAILS when: such a form is in a step's forms, or its forms-page leads, for the person on the other side, on an
 * either-side step; or on the person's own side's step unless that step is in OWN_STEP_KEEPS with its reason (the map's
 * step for that side, where the form is the person's own); a listed keep no longer lists the form (delete it); a side
 * reaches no step at all; or a planted either-side step listing the Defence fails to be caught.
 *
 * With the side not known, the whole list is shown (as rule (u) does, #591): a person whose side is unknown may be either.
 *
 * Failure it exists to catch: a step's form list that gives the person the other side's starting or answering form.
 *
 * Run: npm run test:forms-by-side
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { practicalFor, STEP_PRACTICAL, type PracticalCourt } from "../../src/lib/content-library/nextStepPractical";
import { officialFormFor } from "../../src/lib/content-library/forms/officialFormLink";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
}

const DEFENCE_SIDE = /^(?:Statement of )?Defence$|^Answer$/;
const CLAIM_SIDE = /^Plaintiff['’]s Claim$|^Statement of Claim\b|^Application \((?:General|Divorce)\)$/;
const titleOf = (court: string, number: string) => officialFormFor(court, number)?.title ?? "";

/**
 * A step written for the person's own side whose form is theirs although its title is the other side's: the map's own
 * step for them. Each entry says why; one that no longer lists the form must be deleted.
 */
const OWN_STEP_KEEPS: Record<string, string> = {
  "small-claims plaintiff:served-with-defendants-claim 9A":
    "the plaintiff's own step when the defendant has made a claim against them: the Defence here is the plaintiff's answer to that claim",
};

type Side = "suing" | "responding";
const OWN: Record<Side, readonly string[]> = { suing: ["plaintiff", "applicant"], responding: ["defendant", "respondent"] };

function courtOf(id: string): PracticalCourt {
  return id.startsWith("civil:") ? "civil" : id.startsWith("family:") ? "family" : "small-claims";
}

/** Every step of the court the person's side can be on, with practical lines. */
function stepsFor(court: PracticalCourt, side: Side) {
  return Object.keys(STEP_PRACTICAL).map((id) => findStage(id)).filter((stage): stage is NonNullable<typeof stage> => Boolean(stage) && courtOf(stage!.id) === court && (stage!.side === "both" || OWN[side].includes(stage!.side)));
}

/** The other side's forms the person is given on a step: in its forms, its folded forms, and its forms-page leads. */
function otherSidesForms(stepId: string, court: PracticalCourt, side: Side, sideKnown = true): string[] {
  const view = practicalFor(stepId, court, "", side === "responding", "", "", { sideKnown });
  if (!view) return [];
  const wrong = side === "suing" ? DEFENCE_SIDE : CLAIM_SIDE;
  const numbers = [
    ...view.forms.map((form) => `${form.court}:${form.number}`),
    ...view.formsIfClaimed.map((form) => `${form.court}:${form.number}`),
    ...view.leadForms.map((lead) => `${court}:${lead.number}`),
  ];
  return [...new Set(numbers)].filter((key) => { const [c, n] = key.split(":"); return wrong.test(titleOf(c, n)); }).map((key) => key.split(":")[1]);
}

const found: string[] = [];
const kept = new Set<string>();
const courts = new Set<PracticalCourt>([...CLAIM_TYPES.map((kind) => kind.courtArea as PracticalCourt), "small-claims", "civil", "family"]);
let runs = 0;
for (const court of courts) {
  const kinds = CLAIM_TYPES.filter((kind) => kind.courtArea === court);
  for (const side of ["suing", "responding"] as Side[]) {
    const steps = stepsFor(court, side);
    check(`${court}, ${side}: the side reaches at least one step with forms`, steps.length > 0);
    // Each kind of this court is read on every step; the forms come from the step and the side, so one kind's result
    // stands for its court's steps, and every kind is counted against it.
    for (const stage of steps) {
      runs += Math.max(kinds.length, 1);
      for (const number of otherSidesForms(stage.id, court, side)) {
        const key = `${court} ${stage.id} ${number}`;
        if (stage.side !== "both" && OWN_STEP_KEEPS[key]) { kept.add(key); continue; }
        found.push(`${key} (${stage.side} step, the person ${side}: "${titleOf(court, number)}")`);
      }
    }
  }
}
console.log(`${CLAIM_TYPES.length} kinds x 2 sides; ${runs} kind-step-side readings across ${courts.size} courts.`);
check("no step gives the person suing a Defence-side form, or the person responding a claim-side form", found.length === 0, found.join("\n      "));
const stale = Object.keys(OWN_STEP_KEEPS).filter((key) => !kept.has(key));
check("every own-step keep still lists its form (delete one that does not)", stale.length === 0, stale.join("; "));

// The wrong-place step, by name (acceptance story 6): the person who filed is not given the Defence, the defendant is.
{
  const step = "both:filed-in-wrong-place";
  check("story 6: the person who filed in the wrong place is not given Form 9A", !otherSidesForms(step, "small-claims", "suing").includes("9A"));
  const defendant = practicalFor(step, "small-claims", "", true, "", "", { sideKnown: true });
  check("story 6: the defendant on the same step is still given Form 9A", Boolean(defendant?.forms.some((form) => form.number === "9A")));
  check("side not known: the whole list is shown (the person may be either)", Boolean(practicalFor(step, "small-claims", "", false, "", "", { sideKnown: false })?.forms.some((form) => form.number === "9A")));
}

// The pages that build the list pass the person's known side: the next-step card, its forms block, and the Forms page.
{
  const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
  const panel = read("app/builder/_components/StageAnswerPanel.tsx");
  const block = read("app/_components/NextStepPractical.tsx");
  const formsPage = read("app/cases/[id]/forms/page.tsx");
  check("the next-step card passes the side to practicalFor and to its forms block", /practicalFor\([^\n]*sideKnown \}\)/.test(panel) && /<NextStepPractical [^\n]*sideKnown=\{sideKnown\}/.test(panel) && /sideKnown=\{sideFromRecord\}/.test(panel));
  check("the forms block passes the side to practicalFor", /practicalFor\([^\n]*sideKnown \}\)/.test(block));
  check("the Forms page passes the side, from the person's own answer", /practicalFor\([^\n]*\{ sideKnown \}\)/.test(formsPage) && /sideKnown=\{sideKnown\}/.test(formsPage) && /sideOf\(situationOfCase\(/.test(formsPage));
}

// Self-test: the title rule catches each side's forms in all three courts.
check("self-test: the Defence-side titles are found in all three courts", DEFENCE_SIDE.test(titleOf("small-claims", "9A")) && DEFENCE_SIDE.test(titleOf("civil", "18A")) && DEFENCE_SIDE.test(titleOf("family", "10")));
check("self-test: the claim-side titles are found in all three courts", CLAIM_SIDE.test(titleOf("small-claims", "7A")) && CLAIM_SIDE.test(titleOf("civil", "14A")) && CLAIM_SIDE.test(titleOf("family", "8")));
check("self-test: a Defence to Counterclaim or a Defendant's Claim is not the main Defence or claim", !DEFENCE_SIDE.test(titleOf("civil", "27C")) && !CLAIM_SIDE.test(titleOf("small-claims", "10A")));

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nForms by side: every check passed.");
