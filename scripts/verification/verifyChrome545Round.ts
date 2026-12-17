/**
 * THE CHROME CHECK OF #545 AT 7bce410 (9 Nov 2026), THE RULES BEHIND EACH FIX, IN ALL THREE COURTS WHERE THEY APPLY.
 *
 *   B1 (3.5): Form 8A, the Application (Divorce), is in no list of a step's forms for someone who recorded they were never
 *      married: the card's forms, "Forms for your next step", the catalogue's "For your step" tag (leadForms), the folded
 *      forms, and the forms named in a step's text. One rule (isDivorceApplication) on one reader (caseFile.ts
 *      neverMarried). Chrome: the Forms tab tagged "FORM 8A ... For your step" while the page said "You said you were not
 *      married". Civil and Small Claims Form 8A (other forms of the same number) are never touched.
 *   B2 (3.4d): a municipality the person recorded (the Home page's "City or municipality") is never asked again; the other
 *      person's municipality is its own question, asked once.
 *   B6 (note 5): a deadline counted from a date read from the person's story says "Based on the date in your story";
 *      one counted from a date they gave keeps "Based on the date you gave us". The date is the same either way.
 *   B7 (1.6c): the printable case file shows the amount and the other party from the case file, nothing when not recorded.
 *   B8 (note 2): the case's title is saved by the one writer whenever the other party is (factRecord.ts applyFactWrites);
 *      the dashboard reads that saved title, never the answers' raw copy.
 *
 *   B4 (note 1): the builder never saves the merged record inside intakeData (each save nested the last; staging rows
 *      reached 4.6 MB and the case pages froze reading them).
 *
 * WHAT FAILURE THIS CATCHES: one screen fixed and its twin not; a worked-out date passed off as one the person gave; a
 * list of cases titled from a stale copy.
 *
 * Run: npm run test:chrome-545-round
 */
import fs from "node:fs";
import { isDivorceApplication, practicalFor, withoutDivorceApplication, STEP_PRACTICAL } from "../../src/lib/content-library/nextStepPractical";
import { emptyStatusRecord, selectNextTriageQuestion } from "../../src/lib/case-system/family/statusTriage";
import { caseDatesFrom, caseDatesWithStory } from "../../src/lib/case-system/deadlines/deadlineEvents";
import { computedDeadlinesFor } from "../../src/lib/content-library/computedDeadline";
import { findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { applyFactWrites } from "../../src/lib/case-system/caseFile/factRecord";
import { CASE_FILE_SECTION, emptyCaseFile, neverMarried } from "../../src/lib/case-system/caseFile/caseFile";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const read = (file: string) => fs.readFileSync(file, "utf8");

// ---- B1 ----
const familyStart = Object.keys(STEP_PRACTICAL).find((id) => id.startsWith("family:") && STEP_PRACTICAL[id].forms.some((form) => /(^|:)8A$/.test(form)))!;
const plain = practicalFor(familyStart, "family");
check("B1. setup: a Family starting step lists Form 8A, tagged \"For your step\", when nothing says otherwise", Boolean(plain?.forms.some(isDivorceApplication)) && Boolean(plain?.leadForms.some((lead) => lead.number === "8A")), String(familyStart));
const filtered = withoutDivorceApplication(plain, true);
check("B1. the Forms tab's filter leaves 8A out of the forms list", !filtered?.forms.some(isDivorceApplication));
check("B1. ... and out of the catalogue's \"For your step\" tag (leadForms; Chrome 3.5)", !filtered?.leadForms.some((lead) => lead.number === "8A"), JSON.stringify(filtered?.leadForms));
check("B1. ... and out of the folded forms", !filtered?.formsIfClaimed.some(isDivorceApplication));
const card = practicalFor(familyStart, "family", "", false, "", "", { notMarried: true });
check("B1. the card's own rule gives the same lists as the Forms tab's", JSON.stringify(card?.leadForms) === JSON.stringify(filtered?.leadForms) && JSON.stringify(card?.forms) === JSON.stringify(filtered?.forms));
const civilWith8A = Object.keys(STEP_PRACTICAL).find((id) => !id.startsWith("family:") && STEP_PRACTICAL[id].forms.includes("8A"));
if (civilWith8A) {
  const court = civilWith8A.startsWith("civil:") ? "civil" : "small-claims";
  const view = practicalFor(civilWith8A, court as never);
  check(`B1. another court's Form 8A is never left out (${civilWith8A})`, JSON.stringify(withoutDivorceApplication(view, true)?.leadForms) === JSON.stringify(view?.leadForms));
}
const married = (value: boolean) => ({ ...emptyCaseFile(), married: { state: "answered" as const, value, source: { kind: "answer" as const, question: "q" }, confirmed: true } });
check("B1. one reader: neverMarried is true only for a recorded No", neverMarried(married(false) as never) && !neverMarried(married(true) as never) && !neverMarried(emptyCaseFile()));
// Round 20 (fact "form"): the forms named in a step's text are not a second list any more (FormsNamedHere is deleted); every step's forms
// come from practicalFor, which takes the record's answer (notMarried). The property: no page reads forms out of a step's words.
for (const file of ["app/builder/_components/StageAnswerPanel.tsx", "app/cases/[id]/forms/page.tsx", "app/cases/[id]/page.tsx"] as const) {
  check(`B1. ${file} lists no forms read out of a step's words (the one list is practicalFor's)`, !/FormsNamedHere|officialFormsNamedIn/.test(read(file)));
}
for (const file of ["app/builder/_components/StageAnswerPanel.tsx", "app/cases/[id]/forms/page.tsx"] as const) {
  // The Forms page works out its inputs in casePractical.ts (D2 part 2): read with it.
  const source = read(file) + (file.endsWith("forms/page.tsx") ? read("app/cases/_components/casePractical.ts") : "");
  check(`B1. ${file} passes the record's answer (notMarried) to the step's forms`, /notMarried/.test(source) && /withoutDivorceApplication\(/.test(source));
}
// The Forms page works its inputs out in casePractical.ts (D2 part 2), so that file is the one read for it.
for (const file of ["app/builder/page.tsx", "app/cases/[id]/page.tsx", "app/cases/_components/casePractical.ts"]) {
  // Through the one reader (neverMarried), or the one helper over it that also hides married-only content for "not sure"
  // (marriedOnly.ts hidesMarriedOnly; site owner, 14 Nov 2026, decision A), checked below to call neverMarried itself.
  check(`B1. ${file} reads "never married" through neverMarried, never its own copy`, /(?:neverMarried|hidesMarriedOnly)\(/.test(read(file)) && !/married\.value === false/.test(read(file)));
}
const hideHelper = read("src/lib/case-system/family/marriedOnly.ts").replace(/\r\n/g, "\n").split("export function hidesMarriedOnly")[1]?.split("\n}")[0] ?? "";
// Changed 19 Nov 2026 (site owner: married-only content is hidden until the person says married; Chrome pass 3 on #550,
// S7): the helper's one reader is now "said married" (saidMarried), not "never married"; the same property, one reader.
const saidHelper = read("src/lib/case-system/family/marriedOnly.ts").replace(/\r\n/g, "\n").split("export function saidMarried")[1]?.split("\n}")[0] ?? "";
check("B1. the helper that hides married-only content reads the married answer through its one reader (saidMarried), which reads only the case file's married fact", /return !saidMarried\(file\);/.test(hideHelper) && /file\.married\.state === "answered" && file\.married\.value === true/.test(saidHelper) && !/triage|marriedToOtherParty|family\.married/.test(saidHelper), `${hideHelper.slice(0, 120)} | ${saidHelper.slice(0, 160)}`);

// ---- B2 ----
const settled = { ...emptyStatusRecord(), marriedToOtherParty: "no" as const, cohabitationStart: "2018", cohabitationEnd: "2025", haveChildTogether: "yes" as const, caseInvolvesChildren: "yes" as const };
check("B2. nothing recorded: both municipalities are asked together", selectNextTriageQuestion(settled)?.id === "municipalities");
check("B2. the person's municipality recorded: only the other person's is asked", selectNextTriageQuestion({ ...settled, userMunicipality: "Ottawa" })?.id === "other-party-municipality", String(selectNextTriageQuestion({ ...settled, userMunicipality: "Ottawa" })?.id));
check("B2. the other person's asked once: recorded or not known, it is not asked again", selectNextTriageQuestion({ ...settled, userMunicipality: "Ottawa", otherPartyMunicipality: "not-yet" }) === null);
check("B2. the card reads the Home city as the person's municipality, over its own record", (/const cityHeld = heldLocation\(file\)\?\.city\.trim\(\) \|\| homeCity\.trim\(\);/.test(read("app/builder/_components/FamilyStatusTriage.tsx")) && /fromFile\.userMunicipality === null && cityHeld \?/.test(read("app/builder/_components/FamilyStatusTriage.tsx"))));

// ---- B6 ----
const stage = findStage("civil:plaintiff:claim-drafted-not-issued");
const answers = { "case-date-act-or-omission": "2026-03-01" };
const fromStory = computedDeadlinesFor(stage?.deadlines ?? [], caseDatesWithStory(answers, ["case-date-act-or-omission"]), "test").map((entry) => entry.statement).join(" ");
const given = computedDeadlinesFor(stage?.deadlines ?? [], caseDatesFrom(answers), "test").map((entry) => entry.statement).join(" ");
check("B6. a date from the story: \"Based on the date in your story\"", /Based on the date in your story/.test(fromStory) && !/the date you gave us/.test(fromStory), fromStory);
check("B6. a date the person gave: \"Based on the date you gave us\", as before", /Based on the date you gave us/.test(given) && !/in your story/.test(given), given);
check("B6. the date counted is the same either way", fromStory.replace(/in your story/g, "") === given.replace(/you gave us/g, ""));
// Check 21 (site owner, 11 Dec 2026) replaced the card's half of B6: the card no longer counts from a story date the
// person has not confirmed, so it sends none (it says "If <day> is right" instead; test:if-right-deadline 12-13). The
// route and the workspace still mark the story dates a position saved before then (below).
check("B6 / check 21. the step card sends no story date to be counted", !/\bdatesFromStory\b/.test(read("app/builder/_components/StageAnswerPanel.tsx").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")));
check("B6. the card's route and the workspace mark them", /markStoryDates\(caseDatesFrom\(answers\), answers, fromStory\)/.test(read("app/api/case/stage-answer/route.ts")) && /markStoryDates\(caseDatesFrom\(answers\), answers, kept\)/.test(read("src/lib/case-system/caseFile/stepDeadlines.ts")) && /caseTimelineDeadlines\(/.test(read("app/api/workspace/organisation/route.ts")));
// (The workspace's deadlines are stepDeadlines.ts caseTimelineDeadlines' since the round of 10 Dec 2026, 1.1: it marks the
// dates the step page kept from the story, position.datesFromStory, as the card's route does. The case file no longer asks
// the card's route for a deadline statement of its own: it lists caseDeadlines' dates and what each is, with no statement.)

// ---- B7 ----
const caseFilePage = read("app/cases/[id]/case-file/page.tsx");
// The case file of the saved case: the person's own record or the one record every saved-case screen shows (Part 1.4).
check("B7. the case file page reads the amount and the other party from the case file", /\b(?:shownCaseFileOfMaster|caseFileOfMaster)\(caseRecord\.master_result, courtPath\)/.test(caseFilePage) && /<CaseFactsPanel printed \/>/.test(caseFilePage));

// ---- B8 ----
const CASE = "00000000-0000-4000-8000-000000000003";
const cp = { version: 1 as const, flowId: CASE, courtPath: "small-claims", revision: "00000000-0000-4000-8000-000000000004", sections: { [CASE_FILE_SECTION]: {} } };
const named1 = applyFactWrites({ intakeCheckpoint: cp }, "small-claims", CASE, [{ fact: "otherParty", state: "answered", value: "Alex Testwood", source: "person", question: "change" }], new Date());
check("B8. saving the other party saves the case's title with it", named1.ok && (named1.master as Record<string, unknown>).caseTitle === "Your case with Alex Testwood", JSON.stringify(named1.ok && (named1.master as Record<string, unknown>).caseTitle));
const removed = named1.ok ? applyFactWrites(named1.master, "small-claims", CASE, [{ fact: "otherParty", state: "removed", source: "person", question: "change", seenSeq: named1.saved[0].seq }], new Date()) : null;
check("B8. removing it saves the court's title", Boolean(removed?.ok) && typeof (removed as { master: Record<string, unknown> }).master.caseTitle === "string" && !String((removed as { master: Record<string, unknown> }).master.caseTitle).includes("Alex"));
// The dashboard's read: the page and its column list (dashboardCases.ts, round 0.3 leftovers, 10 Dec 2026).
const dashboard = read("app/dashboard/page.tsx") + read("app/dashboard/dashboardCases.ts");
check("B8. the dashboard reads the saved title, never the raw other party", dashboard.includes("caseTitle:master_result->>caseTitle") && !dashboard.includes("master_result->intakeData->otherParty"));

// ---- B4 ----
const builder = read("app/builder/page.tsx");
check("B4. the builder saves intakeData without the merged record (masterResultPatch), so a save never nests the last", /intakeData: \(\(\{ masterResultPatch: _nested, \.\.\.rest \}\) =>/.test(builder) && !/intakeData: caseData,/.test(builder));

console.log(failures ? `\n${failures} check(s) failed.` : "\nEach fix of the Chrome check of #545 holds on every screen it names.");
process.exit(failures ? 1 : 0);
