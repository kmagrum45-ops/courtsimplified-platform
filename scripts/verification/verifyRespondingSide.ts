/**
 * The document that STARTS a case is never offered to the side responding to it.
 *
 * COSTS NOTHING. A pure function plus a source scan of the builder page.
 *
 * WHY. Page walkthrough, 2026-10-04: a Small Claims defendant who had been
 * served, and had confirmed "I was served and need to respond", was offered
 * "Create Plaintiff's Claim draft (Form 7A)". The buttons only checked whether
 * the starting document was already filed, which a defendant's record does
 * not say.
 *
 * Asserts properties: every responding signal (confirmed stage, intake role,
 * guided role) is recognised in each court's words; the starting side is not
 * mistaken for the responding side; and every starting-document draft button
 * on the builder is gated on the combined check, so a new one cannot be added
 * ungated.
 *
 * Also (walkthrough run 38525903567, FM): the moving party on a motion to
 * change told "the document that starts this case has already been filed"
 * because of the motion stage and an existing order. A motion to change is
 * started by Form 15 (r. 15 (5)); only motion materials record it, and the
 * page says so with the rule quoted, and an order or agreement on record is
 * not "a claim has been filed".
 *
 * Run: node --import tsx scripts/verification/verifyRespondingSide.ts
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { movingOnMotionToChange, originatingDocumentRecorded, respondingDocumentStillDue } from "../../app/builder/_components/respondingSide";
import { sideOfParts } from "../../src/lib/case-system/caseFile/side";
import { bringsTheCase, respondsToTheCase } from "../../src/lib/case-system/caseFile/caseFile";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { MOTION_TO_CHANGE_START_SAY, motionToChangeStartRules } from "../../app/builder/_components/motionToChange";
import { filingFactsFromDocuments } from "../../src/lib/case-system/intelligence/answeredQuestions";
import { deriveCaseStage } from "../../src/lib/case-system/intake/caseStageDerivation";
import { suggestedStageFor, yearChoices } from "../../app/builder/_components/StageAnswerPanel";
import { chooserGroupsOf } from "../../src/lib/case-system/stage-map/stepStages";
import { stepNamedInStory } from "../../src/lib/case-system/stage-map/suggestedStep";
import { ALL_STAGES, findStage } from "../../src/lib/case-system/stage-map/stageMap";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) console.log(`PASS ${name}`);
  else {
    failures += 1;
    console.error(`FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

// The one side rule (caseFile/side.ts sideOfParts), read through every signal the person's own answers leave: the
// confirmed stage, a form's role box and the chat's role. (The builder's own userIsResponding was a second rule and is gone.)
const respondingBy = (parts: { confirmedStage?: string | null; formWords?: unknown[]; chatRole?: unknown }) =>
  sideOfParts({ situation: null, ...parts })?.value === "responding";

for (const role of ["Defendant / responding party", "defendant", "respondent", "responding-party"]) {
  check(`role "${role}" is the responding side`, respondingBy({ formWords: [role] }));
}
for (const role of ["Plaintiff / claimant", "plaintiff", "applicant", "not-sure", ""]) {
  check(`role "${role || "(none)"}" is not the responding side`, !respondingBy({ formWords: [role] }));
}
check("a confirmed 'responding' stage is the responding side", respondingBy({ confirmedStage: "responding" }));
check("the guided intake's defendant role is the responding side", respondingBy({ chatRole: "defendant" }));
check("the chat's own label \"Responding to a claim (defendant)\" is the responding side", respondingBy({ chatRole: "Responding to a claim (defendant)" }));
check("starting a case is not the responding side", !respondingBy({ confirmedStage: "starting-case", chatRole: "plaintiff" }));
// Civil keeps the role in extra.civilInput; the old rule never read it, so a civil defendant was treated as starting the
// case (Step 2A, 2026-10-12). The case file reads it (caseFile.ts caseFileOf, the same sideOfParts).
check(
  "a civil defendant (civilInput.yourRole) is the responding side, read through the case file",
  respondsToTheCase(caseFileOfMaster({ courtPath: "civil", intakeData: { extra: { civilInput: { yourRole: "defendant" } } } }, "civil")),
);
check(
  "a saved case whose side box holds \"plaintiff\" brings the case, and is never the person responding",
  bringsTheCase(caseFileOfMaster({ courtPath: "small-claims", intakeData: { extra: { yourRole: "plaintiff" } } }, "small-claims")) && !respondsToTheCase(caseFileOfMaster({ courtPath: "small-claims", intakeData: { extra: { yourRole: "plaintiff" } } }, "small-claims")),
);

const page = readFileSync(path.join(process.cwd(), "app/builder/page.tsx"), "utf8");
// Each button's render condition: the text between the last "{COURT_DOCUMENT_DRAFTING_ENABLED"
// before the button label and the "? (" that opens the button.
const buttons = [...page.matchAll(/Create ([^<{]+?) draft/g)]
  .filter((match) => !page.slice(Math.max(0, (match.index ?? 0) - 3), match.index).includes('"'))
  .map((match) => {
    const before = page.slice(0, match.index);
    const start = before.lastIndexOf("{COURT_DOCUMENT_DRAFTING_ENABLED");
    const end = before.indexOf("? (", start);
    return ["", start >= 0 && end > start ? before.slice(start, end) : "", match[1]] as const;
  })
  .filter(([, condition]) => condition.length > 0 && condition.length < 400);
// At least one, so the check is never empty: a count (it was 3) fails when a court's button moves off this page, which is
// work we want (one path, 3 Dec 2026: Small Claims' Form 7A button went with the old screens; Civil and Family remain).
check("the builder has starting-document draft buttons to check", buttons.length >= 1, `found ${buttons.length}`);
for (const [, condition, label] of buttons) {
  check(`"Create ${label.trim()} draft" is offered only to the starting side`, /offerOriginatingDraft/.test(condition), condition.trim());
}

// The "your exact step" panel suggests a step from the confirmed stage and
// side. Every suggestion must be a real stage, on the reader's own side.
for (const stage of ["starting-case", "responding", "already-started", "conference", "motion", "trial", "enforcement", "urgent", "not-sure"]) {
  for (const responding of [false, true]) {
    // A confirmed "responding" stage always makes the reader the responding
    // side (userIsResponding), so that pairing cannot occur.
    if (stage === "responding" && !responding) continue;
    const id = suggestedStageFor("small-claims", stage, responding);
    if (!id) continue;
    const found = findStage(id);
    check(`suggested step for ${stage}/${responding ? "responding" : "starting"} exists`, Boolean(found), id);
    if (found && found.side !== "both") {
      check(
        `suggested step for ${stage}/${responding ? "responding" : "starting"} is on the reader's side`,
        responding ? found.side === "defendant" : found.side === "plaintiff",
        `${id} is ${found.side}`,
      );
    }
  }
}
check("a served defendant is shown the defence step", suggestedStageFor("small-claims", "responding", true) === "defendant:served-defence-period-running");
// Civil and family steps all show their deadlines and rules now (2026-10-06),
// so they are suggested too. The property: a suggestion is a real step of
// that court, and a served party is shown the step for answering.
{
  const civil = suggestedStageFor("civil", "responding", true);
  const family = suggestedStageFor("family", "responding", true);
  check("a served civil defendant is shown the defence step", civil === "civil:defendant:served-defence-period-running");
  check("a served family respondent is shown the answer step", family === "family:respondent:served-time-to-answer-running");
  const all = new Set(ALL_STAGES.map((stage) => stage.id));
  const suggestions = (["civil", "family", "small-claims"] as const).flatMap((court) =>
    ["starting-case", "responding", "conference", "motion", "trial", "enforcement"].flatMap((stage) => [true, false].map((r) => suggestedStageFor(court, stage, r))),
  );
  check("every suggested step exists", suggestions.every((id) => !id || all.has(id)), suggestions.filter((id) => id && !all.has(id)).join(", "));
}
{
  // "Choose another step" (stage-map/stepStages.ts chooserGroupsOf; site owner, 21 Dec 2026): the person's own steps first.
  const options = [{ id: "plaintiff:trial-date-set", side: "plaintiff" }, { id: "defendant:trial-date-set", side: "defendant" }, { id: "both:offer-to-settle", side: "both" }];
  check("a defendant sees their own steps first", chooserGroupsOf("small-claims", options, true)[0].options[0].side === "defendant");
  check("a plaintiff sees their own steps first", chooserGroupsOf("small-claims", options, false)[0].options[0].side === "plaintiff");
  check("no step is dropped", chooserGroupsOf("small-claims", options, true).flatMap((group) => group.options).length === options.length);
}
{
  // A case already under way is not offered a new claim draft (walkthrough,
  // 2026-10-08: judgment, conference and motion cases were).
  const blank = { courtPath: "small-claims", caseData: null, intakeFacts: null };
  check("a case being started is offered the claim draft", !originatingDocumentRecorded({ ...blank, confirmedStage: "starting-case" }));
  check("no stage recorded: still offered", !originatingDocumentRecorded(blank));
  for (const stage of ["already-started", "conference", "motion", "trial", "enforcement"]) {
    check(`a confirmed "${stage}" case is not offered a new claim`, originatingDocumentRecorded({ ...blank, confirmedStage: stage }));
  }
  check(
    "the stage chosen on the intake counts too",
    originatingDocumentRecorded({ ...blank, caseData: { caseStage: "enforcement", extra: {} } as never }),
  );
}
{
  // A procedural event the person names picks the step (walkthrough 2026-10-08).
  const story = (court: "small-claims" | "civil" | "family", responding: boolean, text: string) => suggestedStageFor(court, "responding", responding, text);
  check("Small Claims: 'noted me in default' is the noted-in-default step", story("small-claims", true, "I never filed anything and the clerk noted me in default last week.") === "defendant:noted-in-default");
  check("civil: 'I have been noted in default'", stepNamedInStory("civil", true, "I have been noted in default.") === "civil:defendant:noted-in-default");
  check("a default judgment already signed", stepNamedInStory("small-claims", true, "They got default judgment against me in May.") === "defendant:default-judgment-against-me");
  check("a default judgment only feared is not", stepNamedInStory("small-claims", true, "I want to file my defence so there is no default judgment.") === "");
  check("family: changing a final support order", stepNamedInStory("family", false, "I lost my job and want to lower the child support order from 2022.") === "family:both:asking-to-change-final-order");
  check("family: served with a motion to change", stepNamedInStory("family", true, "I was served with a motion to change by my ex.") === "family:both:served-with-motion-to-change");
  check("family: a case conference is not a settlement conference", stepNamedInStory("family", true, "now there is a case conference on november 20") === "family:both:case-conference-scheduled");
  check("an ordinary story names nothing, and the stage decides", stepNamedInStory("small-claims", false, "He owes me $4,800 for painting.") === "" && suggestedStageFor("small-claims", "starting-case", false, "He owes me $4,800 for painting.") === "plaintiff:claim-drafted-not-filed");
  const all = new Set(ALL_STAGES.map((stage) => stage.id));
  const named = ["small-claims", "civil", "family"].flatMap((court) => [true, false].flatMap((r) =>
    ["noted me in default", "got default judgment against me", "summary judgment", "motion to change", "served with a motion to change", "trial management conference", "settlement conference", "case conference", "change the support order"].map((t) => stepNamedInStory(court as never, r, t)),
  )).filter(Boolean);
  check("every step a story can name exists", named.every((id) => all.has(id)), named.filter((id) => !all.has(id)).join(", "));
}
{
  // A date with no year: the person is asked which year, never given a guess
  // to count from (site owner, 2026-10-08).
  check("an upcoming date offers this year and next", JSON.stringify(yearChoices("2026-11-20", "2026-10-08")) === JSON.stringify(["2026-11-20", "2027-11-20"]));
  check("a past date offers this year and last", JSON.stringify(yearChoices("2026-10-01", "2026-10-08")) === JSON.stringify(["2026-10-01", "2025-10-01"]));
  const panel = readFileSync(path.join(process.cwd(), "app/builder/_components/StageAnswerPanel.tsx"), "utf8");
  check(
    "a date whose year was not given is answered by choosing the year, not counted from a guess",
    /suggestion && !value && suggestion\.yearAssumed \?[\s\S]{0,800}Which year was that\?[\s\S]{0,600}yearChoices\(/.test(panel),
  );
}
{
  // Past the defence, the Defence draft is not offered (replay 2026-10-09).
  check("served, time running: the defence is still due", respondingDocumentStillDue("defendant:served-defence-period-running"));
  check("no step known: offered as before", respondingDocumentStillDue(null));
  for (const step of ["civil:defendant:served-defence-period-running", "family:respondent:served-time-to-answer-running", "defendant:defence-period-expired-not-yet-noted"]) {
    check(`${step}: still offered`, respondingDocumentStillDue(step));
  }
  // Held-back walkthrough 2026-10-09: a defendant with a trial date was offered one.
  for (const step of ["defendant:noted-in-default", "civil:defendant:default-judgment-against-me", "defendant:judgment-against-me", "defendant:defence-filed", "family:respondent:answer-filed", "defendant:trial-date-set", "defendant:awaiting-settlement-conference", "plaintiff:trial-date-set", "civil:both:trial-date-set"]) {
    check(`${step}: not offered`, !respondingDocumentStillDue(step));
  }
}

{
  // The other side's claim back, named in the story (held-back walkthrough, 2026-10-09).
  check(
    "small claims: served with a defendant's claim",
    stepNamedInStory("small-claims", false, "now i got served with something called a defendants claim on september 28") === "plaintiff:served-with-defendants-claim",
  );
  check(
    "civil: served with a statement of defence and counterclaim",
    stepNamedInStory("civil", false, "his lawyer served me with a statement of defence and counterclaim") === "civil:plaintiff:served-with-counterclaim",
  );
  check("civil: crossclaim, responding side", stepNamedInStory("civil", true, "they served a statement of defence and crossclaim") === "civil:defendant:served-with-crossclaim");
  check("a defendant's own counterclaim plan names no plaintiff step", stepNamedInStory("small-claims", true, "i want to make a counterclaim") === "");
  for (const id of ["plaintiff:served-with-defendants-claim", "civil:plaintiff:served-with-counterclaim", "civil:defendant:served-with-crossclaim", "civil:defendant:served-with-third-party-claim"]) {
    check(`${id} exists`, Boolean(findStage(id)));
  }
}

{
  // A motion to change is started by Form 15 (walkthrough run 38525903567, FM).
  const flr = readFileSync(path.resolve(process.cwd(), "docs/sources/corpus/family-law-rules.txt"), "utf8").replace(/\s+/g, " ");
  check(
    "r. 15 (5) in the saved rules: the motion to change (Form 15) is what a party serves and files to change a final order",
    flr.includes("a party who wants to ask the court to change a final order or agreement shall serve and file a motion to change (Form 15), with all required attachments."),
  );
  const ASK = "family:both:asking-to-change-final-order";
  check("bringing a motion to change (confirmed or read)", movingOnMotionToChange({ courtPath: "family", responding: false, routeKind: "asking" }));
  check("the asking step with no reading", movingOnMotionToChange({ courtPath: "family", responding: false, routeKind: null, stepId: ASK }));
  check(
    "never the responding side, another route, or another court",
    !movingOnMotionToChange({ courtPath: "family", responding: true, routeKind: "asking" }) &&
      !movingOnMotionToChange({ courtPath: "family", responding: false, routeKind: "responding" }) &&
      !movingOnMotionToChange({ courtPath: "family", responding: false, routeKind: "if-served", stepId: ASK }) &&
      !movingOnMotionToChange({ courtPath: "civil", responding: false, routeKind: "asking" }),
  );
  const fm = { courtPath: "family", caseData: { caseStage: "motion", extra: { filedDocuments: ["order-agreement"] } } as never, intakeFacts: { claimFiled: true }, confirmedStage: "motion" };
  check("FM: the mover's starting document is not recorded as filed, whatever the stage and order say", !originatingDocumentRecorded({ ...fm, motionToChangeMover: true }));
  check("FM: once motion materials are recorded, it is", originatingDocumentRecorded({ ...fm, caseData: { extra: { filedDocuments: ["order-agreement", "motion-materials"] } } as never, motionToChangeMover: true }));
  check("not the mover: as before", originatingDocumentRecorded(fm));
  // r. 15 (5) is "Subject to subrules (17) and (18)": the line says the consent route too, and quotes all three (review of 70b717b).
  const rules = motionToChangeStartRules() ?? [];
  check(
    "the Form 15 line quotes r. 15 (5), (17) and (18), word for word as saved",
    rules.map((rule) => rule.pinpoint).join("|") === "r. 15 (5)|r. 15 (17)|r. 15 (18)" && rules.every((rule) => flr.includes(rule.quote.replace(/\s+/g, " "))),
  );
  check("r. 15 (5) as quoted is subject to (17) and (18)", /Subject to subrules \(17\) and \(18\)/.test(rules[0]?.quote ?? ""));
  check(
    "the Form 15 line states the consent exception: everyone agrees, Form 15C, or 15D for child support only",
    /unless you, the other party and any assignee all agree/.test(MOTION_TO_CHANGE_START_SAY) && /Form 15C/.test(MOTION_TO_CHANGE_START_SAY) && /15D if only child support/.test(MOTION_TO_CHANGE_START_SAY),
  );
  check("the Form 15 line names Form 15 and never says it was filed", /Form 15\b/.test(MOTION_TO_CHANGE_START_SAY) && !/already been filed|has been filed/.test(MOTION_TO_CHANGE_START_SAY));
  check("the page quotes every rule beside the line", /motionToChangeStart\.map\(\(rule\) =>/.test(readFileSync(path.resolve(process.cwd(), "app/builder/page.tsx"), "utf8")));
  const builderPage = readFileSync(path.resolve(process.cwd(), "app/builder/page.tsx"), "utf8");
  check("the page passes the mover to the filed check and shows the Form 15 line", /originatingDocumentRecorded\(\{[\s\S]{0,200}motionToChangeMover,/.test(builderPage) && /data-testid="motion-to-change-start"/.test(builderPage));
  // The Timeline's "a claim has been filed" (FM): an order or agreement alone is not a filing.
  const orderOnly = filingFactsFromDocuments(["order-agreement"], { orderIsNotAFiling: true });
  check("an order or agreement on record is not a filing for the stage", !orderOnly.anythingFiled);
  check("with anything else filed, it still is", filingFactsFromDocuments(["order-agreement", "application"], { orderIsNotAFiling: true }).anythingFiled);
  check("other readers of the documents are unchanged", filingFactsFromDocuments(["order-agreement"]).anythingFiled);
  const facts = orderOnly.anythingFiled ? { claimFiled: true } : {};
  check("FM's stage basis never says a claim has been filed", !deriveCaseStage(facts as never).basis.some((line) => /claim has been filed/.test(line)));
  check("the builder's stage facts pass orderIsNotAFiling", /filingFactsFromDocuments\(documentsOf\(caseData\), \{ orderIsNotAFiling: true \}\)/.test(builderPage));
}

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll responding-side checks passed.");
