/**
 * THE FORM AND THE FEE HAVE ONE OWNER, AND NO NEW COPY OF THEM (round 20, stream a3; places list docs/status/places/fix-form-fee-one-owner.md).
 *
 * The fact: which official form(s) the person's step takes, and what filing it costs. The one owner is
 * src/lib/content-library/nextStepPractical.ts (STEP_PRACTICAL, FEE_LIST) through practicalFor, drawn by one renderer,
 * app/_components/NextStepPractical.tsx. This suite does not check any form number or amount (those are the library's); it checks
 * the PROPERTIES that keep every page asking the one owner:
 *
 *  1. No page lists forms read out of a step's published words (the deleted FormsNamedHere / the use of officialFormsNamedIn in app/):
 *     that was a second way of choosing forms, and it listed the other side's Defence to the person suing.
 *  2. The time-ran-out rule (the form and the fee that only fit while the time to defend runs) is in practicalFor, so a page that passes
 *     timeRanOut gets the same forms and fees as every other page; the screen holds no list of its own.
 *  3. Page 2's filled form follows the step: every form flowFormsOfStep returns is one the step's own forms name, for every Small Claims
 *     step and both sides; with a step that names neither 7A nor 9A it returns none.
 *  4. Every element that renders a form number or a fee in the card carries data-fact="form" / data-fact="fee" (the owner's chrome
 *     table reads them, and so does the AI context builder's check).
 *  5. THE COUNT: `OWN-WAY PLACES: N of M`, the rows of the places list's table whose state is STILL OWN-WAY. It may only shrink compared with
 *     origin/main's copy of the list; a table with a duplicated row or an unknown state fails.
 *  6. THE OWN CLAIM NAMES ITS PARTY (round of 15 Dec 2026, E7): the question is the owner's words; "A claim of your own against
 *     <name>", "Who your own claim is against: <name>" and the card's "If <name> disputes your own claim" name the party from
 *     the one reader (parties/ownClaimParty.ts ownClaimAgainstOf), never "them", "Someone else" or "the plaintiff" when a name is
 *     held; the card's service lines follow that party's kind (r. 10.02). T2: Stoneline (a company) and Grace Whitfield (a person).
 *
 * Failure it exists to catch: the same fact kept in several places that disagree (the owner's Chrome table, 6 Dec 2026: every Small Claims
 * Forms tab showed no form and no fee while page 2 did; the Forms tab still listed Form 18B and its fee after the time to defend had gone).
 *
 * Run: npm run test:form-one-owner
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { practicalFor, STEP_PRACTICAL, type PracticalCourt } from "../../src/lib/content-library/nextStepPractical";
import { flowFormsOfStep } from "../../src/lib/case-system/results/scResults";
import { fillableMap } from "../../src/lib/case-system/forms/fillable";
import { formContextOfFile } from "../../src/lib/case-system/forms/formContext";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { factLabel } from "../../src/lib/case-system/copy/factLabels";
import { flowAnswerLines } from "../../src/lib/case-system/caseFile/flowAnswers";
import { ownClaimAgainstOf } from "../../src/lib/case-system/parties/ownClaimParty";
import { OWN_CLAIM_PARTY_ID, ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";
import { OWN_CLAIM_ANSWER_FEE, OWN_CLAIM_QUESTION } from "../../src/lib/case-system/copy/flowCopy";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
const walk = (dir: string): string[] =>
  fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" || entry.name === ".next" ? [] : walk(rel);
    return /\.(ts|tsx)$/.test(entry.name) ? [rel] : [];
  });
const siteFiles = [...walk("app"), ...walk("src")];

// 1. No second way of choosing forms on a page.
{
  const users = siteFiles.filter((file) => /FormsNamedHere|officialFormsNamedIn\(/.test(read(file)) && file !== "src/lib/content-library/forms/formsInText.ts");
  check("no page lists forms read out of a step's words (FormsNamedHere, officialFormsNamedIn)", users.length === 0, users.join(", "));
  check("self-test: the search sees a planted use", /FormsNamedHere|officialFormsNamedIn\(/.test("<FormsNamedHere texts={t} />") && /FormsNamedHere|officialFormsNamedIn\(/.test("officialFormsNamedIn(texts, court)"));
}

// 2. The time-ran-out rule lives in the owner.
{
  const screen = read("app/_components/NextStepPractical.tsx");
  check("the card holds no list of forms or fees that only fit while the time runs (it is in practicalFor)", !/ONLY_WHILE_TIME_RUNS/.test(screen));
  const outside = siteFiles.filter((file) => file !== "src/lib/content-library/nextStepPractical.ts" && /ONLY_WHILE_TIME_RUNS/.test(read(file)));
  check("no other file in app/ or src/ keeps its own list of what only fits while the time runs (StageAnswerPanel's was moved to leadFormWords)", outside.length === 0, outside.join(", "));
  check("the card's lead paragraph is made to agree with the step's forms by the owner's leadFormWords, not a screen's own sentence list", /leadFormWords\(/.test(read("app/builder/_components/StageAnswerPanel.tsx")) && !/Form 14B for a mortgage action/.test(read("app/builder/_components/StageAnswerPanel.tsx")));
  const civilSteps = Object.keys(STEP_PRACTICAL).filter((id) => id.startsWith("civil:"));
  const bad: string[] = [];
  let compared = 0;
  for (const id of civilSteps) {
    for (const responding of [false, true]) {
      const open = practicalFor(id, "civil", "", responding, "", "", { sideKnown: true });
      const ran = practicalFor(id, "civil", "", responding, "", "", { sideKnown: true, timeRanOut: true });
      if (!open || !ran) continue;
      compared += 1;
      const openForms = new Set(open.forms.map((form) => `${form.court}-${form.number}`));
      const openFees = new Set(open.fees.map((fee) => fee.id));
      if (!ran.forms.every((form) => openForms.has(`${form.court}-${form.number}`))) bad.push(`${id}: time ran out lists a form the open step does not`);
      if (!ran.fees.every((fee) => openFees.has(fee.id))) bad.push(`${id}: time ran out lists a fee the open step does not`);
      if (ran.forms.some((form) => form.court === "civil" && form.number === "18B")) bad.push(`${id}: Form 18B still listed after the time ran out`);
      if (ran.fees.some((fee) => fee.id === "civ-intent")) bad.push(`${id}: the notice of intent to defend's fee still listed after the time ran out`);
      if (ran.leadForms.some((lead) => lead.number === "18B")) bad.push(`${id}: Form 18B still leads the catalogue after the time ran out`);
    }
  }
  check(`practicalFor with timeRanOut only takes away (${compared} step and side views compared)`, compared > 0 && bad.length === 0, bad.slice(0, 5).join("; "));
}

// 3. Page 2's filled form follows the step.
{
  const ID = "00000000-0000-4000-8000-000000000053";
  const master = (role: "plaintiff" | "defendant") => ({
    courtPath: "small-claims",
    intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, "small-claims": { input: { yourRole: role } } } } as unknown as Checkpoint,
  });
  const files = { suing: caseFileOfMaster(master("plaintiff"), "small-claims"), sued: caseFileOfMaster(master("defendant"), "small-claims") };
  const scSteps = Object.keys(STEP_PRACTICAL).filter((id) => !id.startsWith("civil:") && !id.startsWith("family:"));
  const bad: string[] = [];
  let seen = 0;
  for (const [who, file] of Object.entries(files)) {
    for (const id of scSteps) {
      const offered = flowFormsOfStep(file, id);
      const stepForms = (practicalFor(id, "small-claims" as PracticalCourt, "", who === "sued", "", "", { sideKnown: true })?.forms ?? []).map((form) => form.number);
      seen += 1;
      for (const formId of offered) if (!stepForms.includes(formId.replace("small-claims/", ""))) bad.push(`${who} at ${id}: offered ${formId}, which the step's forms (${stepForms.join(", ") || "none"}) do not name`);
      if (!stepForms.includes("7A") && !stepForms.includes("9A") && offered.length) bad.push(`${who} at ${id}: offered ${offered.join(", ")} but the step names neither 7A nor 9A`);
    }
  }
  check(`page 2's filled form is always one of the step's own forms (${seen} step and side views)`, seen > 0 && bad.length === 0, bad.slice(0, 5).join("; "));
  check("self-test: a step that names neither 7A nor 9A offers no filled form", (() => {
    const id = scSteps.find((step) => { const forms = (practicalFor(step, "small-claims", "", false, "", "", { sideKnown: true })?.forms ?? []).map((form) => form.number); return forms.length > 0 && !forms.includes("7A") && !forms.includes("9A"); });
    return Boolean(id) && flowFormsOfStep(files.suing, id).length === 0;
  })());
  check("with no step shown, a side that is not known is offered nothing (nobody is taken to be the plaintiff)", flowFormsOfStep(caseFileOfMaster({ courtPath: "small-claims" }, "small-claims"), null).length === 0);
  // A case page offers a form filled through one rule (forms/fillable.ts fillableMap; round of 10 Dec 2026, Part 4.2).
  {
    const ctxOf = (file: ReturnType<typeof caseFileOfMaster>) => formContextOfFile(file, []);
    const sued = files.sued;
    const suedWithClaim = { ...sued, defendantsClaim: { ...sued.defendantsClaim, state: "answered" as const, value: true, confirmed: true } } as typeof sued;
    const offered = (file: typeof sued, number: string) => fillableMap(ctxOf(file), "small-claims", number)?.id ?? null;
    check("the person being sued is never offered the Plaintiff's Claim filled; the person suing is never offered the Defence", offered(sued, "7A") === null && offered(files.suing, "9A") === null && offered(sued, "9A") === "small-claims/9A" && offered(files.suing, "Form 7A") === "small-claims/7A");
    check("Form 10A is offered filled only after the person said they have that claim (the owner's 28 Nov rule)", offered(sued, "10A") === null && offered(suedWithClaim, "10A") === "small-claims/10A");
    check("a form either side files is offered to both (Form 13A)", offered(sued, "13A") === "small-claims/13A" && offered(files.suing, "13A") === "small-claims/13A");
    check("a form with no map is offered nothing (Form 20A)", offered(files.suing, "20A") === null);
  }
}

// 3b. Small Claims case pages are gated by the one rule (caseGuidanceReady), never by guidanceIsCurrent alone.
{
  const pages = siteFiles.filter((file) => (file.startsWith("app/cases/") || file === "app/dashboard/page.tsx") && /\bguidanceIsCurrent\(/.test(read(file)));
  check("no case page, Forms tab or dashboard asks for current guidance by itself (Small Claims never writes it): they use caseGuidanceReady", pages.length === 0, pages.join(", "));
  const workspace = read("app/forms/FormsWorkspace.tsx");
  check("the Forms tab's catalogue gate reads caseGuidanceReady (Small Claims never writes guidance)", /forms-intake-gate/.test(workspace) && workspace.split("\n").some((line) => /forms-intake-gate/.test(line) && /caseGuidanceReady\(/.test(line)));
  check("the Forms tab's database 'Check which forms apply' (a second choice, asks again) is not drawn for a Small Claims case: the step's forms come from the map", /!stepFromRecordOnly\(path\)/.test(workspace));
  // Round of 10 Dec 2026, Part 4.2: "A different form" offers every form with a map, for the person's side, through the one
  // button (FillFromCase.tsx) and the one rule (forms/fillable.ts fillableMap). It replaced "only the step's own forms".
  const button = read("app/_components/FillFromCase.tsx");
  check("the Forms tab offers a filled form only through the one button (FillFromCaseButton), never its own filler or map lookup", /<FillFromCaseButton\b/.test(workspace) && !/<FilledForm7A\b|<FilledForm\b|filledFormFor\(/.test(workspace));
  check("the one button takes its map only from the one rule (fillableMap), never filledFormFor by itself", /fillableMap\(/.test(button) && !/filledFormFor\(/.test(button));
  check("the filled form opens only on a click (an open one repeats the story beside the case's story line)", /useState\(false\)/.test(button) && /\{open \? \(/.test(button) && !/<details[^>]*\bopen\b/.test(button));

  const ownClaim = read("src/lib/case-system/results/ownClaimStep.ts");
  check("the fee for answering the own claim is read from the plaintiff's step (practicalFor), not picked by id", !/FEES\["sc-defence"\]/.test(ownClaim) && /practicalFor\(ANSWER_TO_OWN_CLAIM_STEP/.test(ownClaim));
  check("the own-claim line takes its form number from the owner, not from the copy", !/\(Form 9A\)/.test(read("src/lib/case-system/copy/flowCopy.ts").split("OWN_CLAIM_ANSWER_FEE =")[1]?.split("\n")[0] ?? ""));
}

// 3c. The AI is told the form and the fee from the owner (the builder's modules), never its own.
{
  const form = read("src/lib/case-system/caseFile/aiContext/form.ts");
  const fee = read("src/lib/case-system/caseFile/aiContext/fee.ts");
  check("the AI context's form and fee are read from practicalFor through stepPractical.ts, and carry", /practicalOfFile\(/.test(form) && /practicalOfFile\(/.test(fee) && /CARRIES = true/.test(form) && /CARRIES = true/.test(fee));
  check("the AI context's form and fee modules write no form number or amount of their own", !/\b\d{1,3}[A-Z]\b/.test(form.replace(/\/\*[\s\S]*?\*\//g, "")) && !/\$\s?\d/.test(fee.replace(/\/\*[\s\S]*?\*\//g, "")));
}

// 4. data-fact on every element that renders a form number or a fee.
{
  const screen = read("app/_components/NextStepPractical.tsx");
  const formLines = (screen.match(/Form \{form\.number\}/g) ?? []).length;
  // Each fee line is drawn by the one FeeLine (fix/fee-line-one-owner: courtFees.ts feeLineParts owns its words), so a line is
  // counted where the card draws <FeeLine />, or, in older code, where it writes the amount itself.
  const feeLines = (screen.match(/<FeeLine fee=\{fee\} \/>|\$\{fee\.amount\}/g) ?? []).length;
  // Each line carries its mark through mark(): data-fact for the person's own step, data-other-step for another, optional step's
  // card (the own-claim card on page 2; fix/own-claim-card-tags), so a page's case form and fee are never read from that card.
  // The step's own forms are drawn by the one row, StepFormRow (round of 10 Dec 2026, Part 4.2): it spreads the marks it is given,
  // and the card gives it mark("form").
  const rowMarked = /<li \{\.\.\.marks\} data-form=\{form\.number\}>/.test(screen) && /<StepFormRow\b[^>]*marks=\{mark\("form"\)\}/.test(screen) ? 1 : 0;
  const formFacts = (screen.match(/\{\.\.\.mark\("form"\)\}/g) ?? []).length + rowMarked;
  // A fee only some people pay, folded under "Other fees", carries its own mark, fee-other (round of 15 Dec 2026, F5).
  const feeFacts = (screen.match(/\{\.\.\.mark\("fee(?:-other)?"\)\}/g) ?? []).length;
  check(`every form line of the card carries the form mark (${formFacts} of ${formLines})`, formLines > 0 && formFacts >= formLines);
  check(`every fee line of the card carries the fee mark (${feeFacts} of ${feeLines})`, feeLines > 0 && feeFacts >= feeLines);
  check("the mark is data-fact for the person's own step and data-other-step only when the card is another step's", /otherStep \? \{ "data-other-step": fact \} : \{ "data-fact": fact \}/.test(screen));
  // The own claim's card is one component, drawn on the case page and the Forms page (site owner, 15 Dec 2026); page 2 is the
  // facts and one button since the fix list of 22 Dec 2026 (items 2 and 3), so it draws no form and no card.
  const results = read("app/_components/OwnClaimCard.tsx");
  const together = read("app/builder/_flow/CaseTogether.tsx");
  check("page 2 draws no filled form; the own-claim card's forms and its answer fee are another step's", !/data-fact="form"|<FilledForm|<OwnClaimCard\b/.test(together) && /<NextStepPractical stepId=\{ownClaim\.stepId\}[^>]*\botherStep\b/.test(results) && /own-claim-answer-fee" data-other-step="fee"/.test(results));
  check("page 2 draws no filled Form 10A (the Forms tab offers it)", !/small-claims\/10A/.test(together));
  // 4b. The own claim's fee on every page (site owner, 15 Dec 2026: "Filing a defendant's claim: $108" must show on the case page
  // and the Forms page exactly as on page 2; only page 2 drew the card). The one card is drawn by the case page and the Forms
  // page (page 2 no longer draws it, fix list of 22 Dec 2026), and no page file reads the own claim's step itself (a second card would be a second copy of its fee).
  const pages = { "the case page": "app/cases/[id]/page.tsx", "the Forms page": "app/cases/[id]/forms/page.tsx" };
  for (const [name, file] of Object.entries(pages)) check(`${name} draws the own claim's one card (OwnClaimCard)`, /import OwnClaimCard from "[^"]*_components\/OwnClaimCard"/.test(read(file)) && /<OwnClaimCard\b[^>]*\brecord=/.test(read(file)));
  const appFiles = (dir: string): string[] => fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? appFiles(path.join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [path.join(dir, entry.name).replace(/\\/g, "/")] : []));
  const ownReaders = appFiles("app").filter((file) => /\bownClaimStep\(/.test(read(file)));
  check("no page reads the own claim's step but its one card", ownReaders.length === 1 && ownReaders[0] === "app/_components/OwnClaimCard.tsx", ownReaders.join(", "));
}

// 5. THE COUNT.
{
  const LIST = "docs/status/places/fix-form-fee-one-owner.md";
  const stateCounts = (text: string) => {
    const counts: Record<string, number> = {};
    const seen = new Set<number>();
    for (const line of text.split("\n")) {
      const row = /^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|/.exec(line);
      if (!row) continue;
      const n = Number(row[1]);
      if (seen.has(n)) { counts["DUPLICATE ROW"] = (counts["DUPLICATE ROW"] ?? 0) + 1; continue; }
      seen.add(n);
      const state = row[2].startsWith("STILL OWN-WAY") ? "STILL OWN-WAY" : row[2].startsWith("MOVED") ? "MOVED" : row[2].startsWith("THROUGH THE OWNER") ? "THROUGH THE OWNER" : `UNKNOWN STATE: ${row[2]}`;
      counts[state] = (counts[state] ?? 0) + 1;
    }
    return { counts, rows: seen.size, complete: Array.from({ length: seen.size }, (_, i) => i + 1).every((n) => seen.has(n)) };
  };
  const mine = stateCounts(read(LIST));
  const ownWay = mine.counts["STILL OWN-WAY"] ?? 0;
  console.log(`OWN-WAY PLACES: ${ownWay} of ${mine.rows} (through the owner ${mine.counts["THROUGH THE OWNER"] ?? 0}, moved ${mine.counts["MOVED"] ?? 0}; from ${LIST})`);
  check("the places list's rows are numbered once each, in a known state", mine.rows > 0 && mine.complete && !Object.keys(mine.counts).some((k) => /^(UNKNOWN|DUPLICATE)/.test(k)), JSON.stringify(mine.counts));
  check("self-test: a table with a duplicated row or an unknown state fails", (() => { const bad = stateCounts("| 1 | STILL OWN-WAY | a |\n| 1 | MOVED | b |\n| 2 | maybe | c |"); return Object.keys(bad.counts).some((k) => /^DUPLICATE/.test(k)) && Object.keys(bad.counts).some((k) => /^UNKNOWN/.test(k)); })());
  const base = (() => { try { return stateCounts(execFileSync("git", ["show", `origin/main:${LIST}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { return null; } })();
  if (base && base.rows > 0) check(`the own-way count may only shrink (origin/main: ${base.counts["STILL OWN-WAY"] ?? 0}, here: ${ownWay})`, ownWay <= (base.counts["STILL OWN-WAY"] ?? 0));
  else console.log("note: origin/main has no such table yet: the shrink-only check on the count is skipped");
}

// 6. The own claim names its party (round of 15 Dec 2026, E7).
{
  check("6. the own-claim question is the owner's words", OWN_CLAIM_QUESTION === "Do you want to make a claim of your own in this case (a defendant's claim, Form 10A)?");
  const card = read("app/_components/OwnClaimCard.tsx");
  check("6. the card names the party in the defence line and passes its kind to the service lines, from the one reader", /OWN_CLAIM_ANSWER_FEE\.replace\("\{party\}", against\?\.name/.test(card) && /served=\{against\?\.served/.test(card) && /ownClaimAgainstOf\(record\)/.test(card));
  check("6. the defence line never says \"the plaintiff\" (T2's claim is against her subcontractor)", OWN_CLAIM_ANSWER_FEE.startsWith("If {party} disputes your own claim") && !/plaintiff/.test(OWN_CLAIM_ANSWER_FEE));
  // T2: Grace Whitfield sues; the person's own claim is against her subcontractor, TEST Stoneline Concrete Ltd. (a company).
  const fileOf = (answers: Record<string, string>): CaseFile => {
    const sections = { story: { text: "Grace Whitfield is suing me for $12,000 over the patio." }, situation: { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-13", court: "small-claims", courtFrom: "papers" } }, builder: { initialAnswers: { defendantsClaim: "Yes", ...answers } } };
    const file = caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000915", courtPath: "small-claims", revision: "r", sections } as unknown as Checkpoint);
    return { ...file, parties: { ...(file.parties ?? { list: [] }), recorded: true, list: [...(file.parties?.list ?? []), { id: "other-1", side: "other" as const, kind: "person" as const, details: { firstName: "Grace", lastName: "Whitfield" }, unsure: [] }] } } as CaseFile;
  };
  const stoneline = fileOf({ "sc-own-claim-against": ownClaimChoice("someone-else"), [`${OWN_CLAIM_PARTY_ID}kind`]: "company", [`${OWN_CLAIM_PARTY_ID}companyName`]: "TEST Stoneline Concrete Ltd." });
  const view = ownClaimAgainstOf(stoneline);
  check("6. someone else: the one reader names TEST Stoneline Concrete Ltd., served as a company", view?.name === "TEST Stoneline Concrete Ltd." && JSON.stringify(view?.served?.kinds) === JSON.stringify(["company"]), JSON.stringify(view));
  check("6. someone else: \"A claim of your own against TEST Stoneline Concrete Ltd.\"", factLabel("defendantsClaim", stoneline) === "A claim of your own against TEST Stoneline Concrete Ltd.", factLabel("defendantsClaim", stoneline));
  const line = flowAnswerLines(stoneline).find((each) => each.fact === "sc-own-claim-against");
  check("6. someone else: \"Who your own claim is against: TEST Stoneline Concrete Ltd.\", not \"Someone else\"", line?.words === "TEST Stoneline Concrete Ltd.", JSON.stringify(line));
  const grace = fileOf({ "sc-own-claim-against": ownClaimChoice("other-party") });
  check("6. the person suing (T2's live run): named Grace Whitfield, served as a person", ownClaimAgainstOf(grace)?.name === "Grace Whitfield" && factLabel("defendantsClaim", grace) === "A claim of your own against Grace Whitfield" && JSON.stringify(ownClaimAgainstOf(grace)?.served?.kinds) === JSON.stringify(["person"]), JSON.stringify(ownClaimAgainstOf(grace)));
  const both = fileOf({ "sc-own-claim-against": ownClaimChoice("both"), [`${OWN_CLAIM_PARTY_ID}kind`]: "company", [`${OWN_CLAIM_PARTY_ID}companyName`]: "TEST Stoneline Concrete Ltd." });
  check("6. both: both named, served as a person and a company", ownClaimAgainstOf(both)?.name === "Grace Whitfield and TEST Stoneline Concrete Ltd." && [...(ownClaimAgainstOf(both)?.served?.kinds ?? [])].sort().join(",") === "company,person", JSON.stringify(ownClaimAgainstOf(both)));
  const unanswered = fileOf({});
  check("6. not answered: no name, the line never says \"them\", every service line stays", ownClaimAgainstOf(unanswered) === null && factLabel("defendantsClaim", unanswered) === "A claim of your own" && factLabel("defendantsClaim", null) === "A claim of your own");
  const nameless = fileOf({ "sc-own-claim-against": ownClaimChoice("someone-else") });
  check("6. someone else with no name saved: the choice's words stay, never an empty line", flowAnswerLines(nameless).find((each) => each.fact === "sc-own-claim-against")?.words === ownClaimChoice("someone-else") && factLabel("defendantsClaim", nameless) === "A claim of your own");
}

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS the form and the fee have one owner, drawn once, and no new copy");
