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
 *   6. the button always says "filled" (filledButtonLabel), so it is never mistaken for the blank official form.
 *
 * What failure it catches: a kind of claim, a page or a new form from which the filled official form cannot be reached.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { FILED_BY, FORM_MAPS, filledFormFor } from "../../src/lib/case-system/forms/maps";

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

console.log(failed ? `\n${failed} check(s) FAILED.` : "\nAll filled-form checks passed.");
process.exit(failed ? 1 : 0);
