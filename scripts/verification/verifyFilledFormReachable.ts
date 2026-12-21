/**
 * THE FILLED OFFICIAL FORM IS REACHABLE WHEREVER ITS FORM IS (site owner, 16 Nov 2026; Chrome milestone test of #550,
 * row 24: "No filled Form 7A anywhere" for injury, contractor and loan claims).
 *
 * Cause found: the builder's Form 7A section returned early when the kind of claim had no checklist, before the Parties
 * step and the filled form; the Forms tab never offered the filled form at all.
 *
 * What it checks, reading the source (no build, no browser):
 *   1. every form the site fills (FORM_MAPS) says which side files it (FILED_BY), and FILED_BY names no other form;
 *   2. filledFormFor offers each form to the side that files it, by court and form number as the catalogue writes it
 *      ("Form 7A"), and never to the other side;
 *   3. one browser file asks for a filled form (FilledForm.tsx, POST /api/cases/forms/filled), so every place that
 *      offers one shares its download, its button words and its "missing" list;
 *   4. (removed 2 Dec 2026 with the old Form 7A section, StatementOfClaimSurface.tsx);
 *   5. the Forms tab offers the filled form on the form's card and the step card's form rows, through the one button
 *      (FillFromCase.tsx, which opens FilledForm / FilledForm7A), and every case tab is given the case to fill from;
 *   6. the button always says "filled" (filledButtonLabel), so it is never mistaken for the blank official form;
 *   7. the Forms tab's "Missing information" is the forms' real blanks (round of 15 Dec 2026, B8): formBlanksOf names, once
 *      per form, every box the filler says is missing, for the step's forms the case is offered filled and no other; the tab
 *      draws it (FormBlanks.tsx) and reads no analysis list (it said "No missing form information is currently flagged" while
 *      the claim number and Form 10A's court office were missing). With no step chosen it is never blank: it says "Choose your
 *      step to see which form boxes are missing", the first words the link to the step (owner, 16 Dec 2026).
 *
 * What failure it catches: a kind of claim, a page or a new form from which the filled official form cannot be reached.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { FILED_BY, FORM_MAPS, filledFormFor } from "../../src/lib/case-system/forms/maps";
import { FORM_9A } from "../../src/lib/case-system/forms/maps/form9A";
import { fillForm } from "../../src/lib/case-system/forms/formMap";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { formBlanksOf } from "../../src/lib/case-system/forms/formBlanks";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { CHOOSE_STEP_FOR_BLANKS } from "../../src/lib/case-system/copy/flowCopy";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed++;
}

// 1.
const ids = FORM_MAPS.map((map) => map.id);
check("every form the site fills says which side files it (FILED_BY)", ids.every((id) => id in FILED_BY), ids.filter((id) => !(id in FILED_BY)).join(", "));
check("FILED_BY names no form the site does not fill", Object.keys(FILED_BY).every((id) => ids.includes(id)), Object.keys(FILED_BY).filter((id) => !ids.includes(id)).join(", "));

// 2.
const wrong: string[] = [];
for (const map of FORM_MAPS) {
  const by = FILED_BY[map.id];
  if (by === "with-7A") continue;
  for (const starts of [true, false]) {
    const offered = filledFormFor(map.court, `Form ${map.number}`, starts)?.id === map.id;
    const should = by === "either" || (by === "starts") === starts;
    if (offered !== should) wrong.push(`${map.id} ${starts ? "starting" : "responding"}: ${offered ? "offered" : "not offered"}`);
  }
}
check("filledFormFor offers each form to the side that files it, and only to that side", wrong.length === 0, wrong.join("; "));
check("Form 7A is offered for a Small Claims claim whatever its kind (no kind or checklist is read)", filledFormFor("small-claims", "Form 7A", true)?.id === "small-claims/7A" && !/claimKind|claimType|checklist/i.test(filledFormFor.toString()));

// 3.
function files(dir: string): string[] {
  return readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return ["node_modules", ".next", "api"].includes(entry.name) ? [] : files(rel);
    return /\.(ts|tsx)$/.test(entry.name) ? [rel] : [];
  });
}
const askers = [...files("app"), ...files("src")].filter((file) => read(file).includes("/api/cases/forms/filled"));
check("one browser file asks for a filled form: app/_components/FilledForm.tsx", JSON.stringify(askers) === JSON.stringify(["app/_components/FilledForm.tsx"]), askers.join(", "));

// 5.
// Round of 10 Dec 2026, Part 4.2: through the one "Fill in Form N from my case" button (FillFromCase.tsx), on the catalogue
// card and on the step card's form rows (NextStepPractical, drawn on the Overview and the Forms tab). The button opens the
// one filler; the case layout provides the case it fills from.
const forms = read("app/forms/FormsWorkspace.tsx");
const button = read("app/_components/FillFromCase.tsx");
check("the Forms tab offers the filled form on the form's card, through the one button", /<FillFromCaseButton court=\{form\.court_type\}/.test(forms));
check("the step card's form rows carry the same button (the Overview and the Forms tab)", /<FillFromCaseButton court=\{form\.court\} number=\{form\.number\}/.test(read("app/_components/NextStepPractical.tsx")));
check("the button opens the one filler (FilledForm / FilledForm7A)", /<FilledForm7A\b/.test(button) && /<FilledForm map=\{map\}/.test(button));
check("every case tab is given the case to fill from (the case layout provides FillFromCaseContext)", /<FillFromCaseContext\.Provider value=\{fill\}>/.test(read("app/cases/[id]/layout.tsx")));

// 6.
const shared = read("app/_components/FilledForm.tsx");
check("the download button always says the form is filled (filledButtonLabel)", /`Download filled Form \$\{map\.number\} \(PDF\)`/.test(shared) && /\{filledButtonLabel\(map\)\}/.test(shared) && !/Download Form 7A/.test(read("app/_components/FilledForm7A.tsx")));

// 7.
{
  const ID = "00000000-0000-4000-8000-000000000615";
  const sued = (sections: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "served", court: "small-claims" } }, ...sections } as never });
  const you = { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Test", lastName: "Defendant" }, unsure: [] };
  const ctx = formContextOf(sued({ caseFile: { parties: { version: 1, declined: [], list: [you] } } }));
  const missing = [...new Set(fillForm(FORM_9A, ctx).filter((result) => result.state === "missing").map((result) => result.what))];
  const listed = formBlanksOf(ctx, "small-claims", ["9A", "7A", "10A", "9A"]);
  check("the Forms tab's missing list names every box Form 9A's filler says is missing, once each", missing.length > 0 && listed.length === 1 && listed[0].map.id === "small-claims/9A" && JSON.stringify(listed[0].blanks.map((blank) => blank.what)) === JSON.stringify(missing), JSON.stringify({ missing, listed: listed.map((form) => [form.map.id, form.blanks.map((blank) => blank.what)]) }));
  check("a form the case is not offered filled is not listed (Form 7A for the person sued; Form 10A before their yes)", !listed.some((form) => /7A|10A/.test(form.map.id)));
  check("the side not known: no form is filled, so nothing is listed", formBlanksOf(formContextOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: {} } as never), "small-claims", ["9A", "7A"]).length === 0);
  // BIG TEST 1, item 3: the list is the case check's (caseCheckOf, which calls formBlanksOf above), for the step's forms, one call.
  check("the Forms tab draws the forms' blanks from the one case check, for the step's forms (FormBlanks, useCaseCheck and leadForms)", /useCaseCheck\(noStepHref \? null : caseId, leadForms\.map\(\(lead\) => lead\.number\)\)/.test(forms) && /<FormBlanks fill=\{fill\} check=\{check\} noStepHref=\{noStepHref\} \/>/.test(forms));
  check("the case check lists each step form's blanks from formBlanksOf, one item per box, with its words", /formBlanksOf\(forms\.ctx, forms\.court, forms\.numbers\)/.test(read("src/lib/case-system/caseReview/caseCheck.ts")));
  // No step chosen (owner, 16 Dec 2026): never blank. The Forms page says so whenever its step is empty; the panel draws the
  // owner's sentence, its first words the link, before anything else (it returns before the forms are read).
  const blanksCode = read("app/_components/FormBlanks.tsx");
  const formsPage = read("app/cases/[id]/forms/page.tsx");
  check("no step chosen: the Forms page gives the panel the step link, only then", /noStepHref=\{stepId \? null : `\/cases\/\$\{encodeURIComponent\(caseRecord\.id\)\}#next-heading`\}/.test(formsPage));
  check("no step chosen: the panel says the owner's sentence with the link, and returns before reading any form", CHOOSE_STEP_FOR_BLANKS.link + CHOOSE_STEP_FOR_BLANKS.rest === "Choose your step to see which form boxes are missing" && /if \(noStepHref\) \{\s*return \([\s\S]*?data-testid="forms-missing-no-step"[\s\S]*?<a href=\{noStepHref\}[^>]*>\{CHOOSE_STEP_FOR_BLANKS\.link\}<\/a>\{CHOOSE_STEP_FOR_BLANKS\.rest\}\.[\s\S]*?\);\s*\}\s*const forms = check \? check\.checked\.forms/.test(blanksCode));
  check("the Forms tab reads no analysis list of missing information (masterResult.missingInformation deleted)", !/missingInformation/.test(forms));
  const old = [...files("app"), ...files("src")].filter((file) => read(file).includes("No missing form information"));
  check("nothing says \"No missing form information is currently flagged\"", old.length === 0, old.join(", "));
}

console.log(failed ? `\n${failed} check(s) FAILED.` : "\nAll filled-form checks passed.");
process.exit(failed ? 1 : 0);
