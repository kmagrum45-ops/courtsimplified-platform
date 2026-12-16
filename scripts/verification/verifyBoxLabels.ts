/**
 * test:box-labels: every box shown to a person on a filled form has a plain label, the form's own words, never the PDF's
 * code (round of 15 Dec 2026, B4: the site owner's Chrome test found Forms 20I and 9B showing box names such as
 * "form1[0].page1[0].body[0]…monthlyInc[0].amt1[0]").
 *
 *   1. Every box of every mapped form: its label (forms/boxLabel.ts boxLabel, what FilledForm.tsx shows) is words, not a
 *      field path.
 *   2. The table of labels (boxLabels.generated.ts) is what the court's PDFs give today (scripts/forms/boxLabelsFromPdfs.ts):
 *      a map that adds a box named by a field path, or a PDF replaced, fails until `npm run forms:box-labels` (scripts/forms/buildBoxLabels.ts) is rerun.
 *   3. The owner's examples, on 20I and 9B, show the form's words.
 *   4. FilledForm.tsx labels each box through boxLabel, and has no label rule of its own.
 *   5. Negative control: the field-path test catches the owner's example and other code-like names, and passes words.
 *   6. No two boxes on one form read the same (site owner, 16 Dec 2026), capitals ignored, except the labels on
 *      WAITING_FOR_SECTIONS: boxes the map cannot tell apart, waiting for Lane B to add the heading printed above each box
 *      (its `section`). The list only shrinks: an entry no longer shared fails until it is deleted.
 *   7. Negative control: two boxes sharing a label are told apart by their section, else by their facts' words.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { BOX_LABELS } from "../../src/lib/case-system/forms/boxLabels.generated";
import { LOOKS_LIKE_A_FIELD_PATH, boxLabel, sameLabelWords } from "../../src/lib/case-system/forms/boxLabel";
import type { FormMapDefinition } from "../../src/lib/case-system/forms/formMap";
import { boxLabelsFromPdfs } from "../forms/boxLabelsFromPdfs";

/**
 * Labels still shared by two or more boxes on one form, as "<form> | <label, lower case>": the map cannot tell these boxes
 * apart (blank boxes with no fact, or one fact printed twice), so each waits for Lane B's `section` (owner, 16 Dec 2026).
 * Delete a line when its form's map gains sections; check 6 fails on a line that is no longer shared, and on any new one.
 */
const WAITING_FOR_SECTIONS: readonly string[] = [
  "small-claims/15A | deponent’s name",
  "small-claims/15A | city, town, etc",
  "small-claims/15A | specify city, town, etc",
  "small-claims/15A | county, regional municipality, etc",
  "small-claims/15A | specify county, regional municipality, etc",
  "small-claims/15A | signature date",
  "small-claims/15A | signature of commissioner (or as may be)",
  "small-claims/15A | signature of deponent",
  "small-claims/9B | claim number",
  "small-claims/9B | year",
  "small-claims/9B | day or month",
  "small-claims/9B | other: (specify.)",
  "small-claims/14A | claim number",
  "small-claims/14A | (name of party(ies))",
  "small-claims/14A | on the following terms: (set out terms in numbered paragraphs, or on an attached sheet.)",
  "small-claims/14A | year",
  "small-claims/14B | (name of party(ies))",
  "small-claims/14B | year",
  "small-claims/14C | (name of party(ies))",
  "small-claims/14C | year",
  "small-claims/14D | claim number",
  "small-claims/14D | day month",
  "small-claims/14D | year",
  "small-claims/14D | signature of witness",
  "small-claims/14D | (signature of party)",
  "small-claims/14D | name of witness",
  "small-claims/14D | (name of party)",
  "small-claims/11.3A | last name, or name of company",
  "small-claims/11.3A | first name",
  "small-claims/11.3A | second name",
  "small-claims/11.3A | third name",
  "small-claims/20I | employer(s)",
  "small-claims/20I | maintenance (if any). dollars.",
  "small-claims/20I | other. dollars.",
  "small-claims/20I | credit card(s) payments (please specify):",
  "small-claims/20I | credit card(s) payments (please specify):. dollars.",
  "small-claims/20I | bank or finance company loan payments (please specify):",
  "small-claims/20I | bank or finance company loan payments (please specify):. dollars.",
  "small-claims/20I | department store(s) payments (please specify):",
  "small-claims/20I | department store(s) payments (please specify):. dollars.",
  "small-claims/20R | day month",
  "small-claims/20R | year",
  "family/13 | date sworn/affirmed",
  "family/13.1 | frequency",
  "family/13.1 | value of all deductions (0.00)",
  "family/10A | court file number",
  "family/6 | application dated",
  "family/6 | financial statement dated",
  "family/6 | answer dated",
  "family/6 | blank form of answer",
  "family/6 | affidavit of (name)",
  "family/6 | notice of motion dated",
  "family/6 | statement of money owed dated",
  "family/15B | claim 1",
  "family/15B | claim 2",
  "family/15B | claim 3",
  "family/15B | claim 4",
  "family/15B | claim 5",
  "family/15B | claim 6",
  "family/15B | claim 7",
  "family/15B | claim 8",
  "family/15B | claim 9",
  "family/15B | income source(s) (for example, employer, self- employment, social assistance, etc.)",
  "family/15B | current term",
  "family/15B | requested change",
  "family/15B | date",
  "family/15C | date",
  "family/15C | name(s) of person(s) or party(ies)",
  "family/15C | name(s) and birthdate(s) of child(ren)",
  "family/15C | annual income",
  "family/15C | name of party",
  "family/15C | dollar amount",
  "family/15C | dollar amount (in numbers)",
  "family/15C | terms of payment (frequency of payment, date due, etc.)",
  "family/15C | name of recipient",
  "family/15C | name of payor",
  "family/15C | name of agency or other person",
  "family/13B | court file number",
  "family/13B | applicant. item 1",
  "family/13B | respondent. item 1",
  "family/13B | applicant. item 2",
  "family/13B | respondent. item 2",
  "family/13B | applicant. item 3",
  "family/13B | respondent. item 3",
  "family/13B | applicant. item 4",
  "family/13B | respondent. item 4",
  "family/13B | applicant. item 5",
  "family/13B | respondent. item 5",
  "family/13B | applicant. item 6",
  "family/13B | respondent. item 6",
  "family/13B | applicant. item 7",
  "family/13B | respondent. item 7",
  "family/13B | applicant. item 8",
  "family/13B | respondent. item 8",
  "family/13B | applicant. item 9",
  "family/13B | respondent. item 9",
  "family/13B | applicant. item 10",
  "family/13B | respondent. item 10",
  "family/13B | applicant. item 11",
  "family/13B | respondent. item 11",
  "family/13B | applicant. item 12",
  "family/13B | respondent. item 12",
  "family/13B | applicant. item 13",
  "family/13B | respondent. item 13",
  "family/22A | court file number",
  "family/22A | my reasons 01",
  "family/22A | my reasons 11",
  "family/22A | my reasons 21",
  "family/22A | my reasons 31",
  "family/22A | my reasons 41",
  "family/22A | my reasons 51",
  "family/23C | number of children",
  "family/23C | other (specify)",
  "family/23C | time",
  "family/23C | date",
  "family/23C | any additional terms",
  "family/29E | court file number",
  "family/29E | sworn/affirmed",
  "family/29E | date",
  "family/29E | state the reason or reasons for your dispute in numbered paragraphs.",
  "family/29E | commissioner for taking affidavits (type or print name below if signature is illegible.)",
  "family/30B | court file number",
  "family/30B | name of court. ontario court of justice, superior court of justice, superior court of justice family court branch",
];

const mapOf = (id: string) => { const map = FORM_MAPS.find((entry) => entry.id === id); assert.ok(map, `no map ${id}`); return map; };

let failed = 0;
async function check(name: string, run: () => void | Promise<void>) {
  try { await run(); console.log(`PASS  ${name}`); } catch (error) { failed++; console.log(`FAIL  ${name}\n      ${(error as Error).message.split("\n").join("\n      ")}`); }
}

(async () => {
  await check("1. every box of every mapped form is labelled in words, never a field path", () => {
    const code: string[] = [];
    let boxes = 0;
    for (const map of FORM_MAPS) for (const box of Object.keys(map.boxes)) {
      boxes++;
      const label = boxLabel(map, box);
      if (!label.trim() || LOOKS_LIKE_A_FIELD_PATH.test(label)) code.push(`${map.id}: ${box} shown as "${label}"`);
    }
    assert.ok(FORM_MAPS.length >= 50 && boxes > 3000, `only ${FORM_MAPS.length} maps and ${boxes} boxes read`);
    assert.deepEqual(code.slice(0, 10), [], `${code.length} box(es) shown by code`);
  });

  await check("2. the labels are the court PDFs' own descriptions of their boxes, as the PDFs give them today", async () => {
    assert.deepEqual(BOX_LABELS, await boxLabelsFromPdfs(), "boxLabels.generated.ts is stale: run npm run forms:box-labels");
    assert.ok(Object.values(BOX_LABELS).reduce((sum, boxes) => sum + Object.keys(boxes).length, 0) > 700, "fewer than 700 boxes labelled from the PDFs");
  });

  await check("3. the owner's examples: Form 20I's net salary and Form 9B's claim number show the form's words", () => {
    assert.equal(boxLabel(mapOf("small-claims/20I"), "form1[0].page1[0].body[0].page1[0].monthlyInc[0].amt1[0]"), "Net salary. Dollars.");
    assert.equal(boxLabel(mapOf("small-claims/9B"), "form1[0].page1[0].body[0].sub[0].ClimeNumber[0].claimNumber[0]"), "Claim Number");
  });

  await check("4. FilledForm.tsx labels each box through boxLabel, with no label rule of its own", () => {
    const source = readFileSync("app/_components/FilledForm.tsx", "utf8");
    assert.ok(/boxLabel\(map, result\.box\)/.test(source), "FilledForm does not show boxLabel(map, result.box)");
    // Drawn text only: `key={result.box}` and `data-box={result.box}` are not seen.
    assert.ok(!/>\s*\{result\.box\}|\{result\.box\}\s*[:<]/.test(source), "FilledForm shows a box's raw name");
    assert.ok(!/const label = \(box/.test(source), "FilledForm has its own label rule");
  });

  await check("5. negative control: code-like names are caught, words are not", () => {
    for (const code of ["form1[0].page1[0].body[0].page1[0].monthlyInc[0].amt1[0]", "form1[0].#subform[5].courtFileNumber[0]", "monthlyInc", "page1.body", "deponent's name_1", "Income source(s)_$", "Text12", "Check Box3"]) assert.ok(LOOKS_LIKE_A_FIELD_PATH.test(code), `not caught: ${code}`);
    for (const words of ["Claim Number", "Net salary. Dollars.", "a.m", "Reasons for disagreeing with all or part of the claim", "Name of Small Claims Court", "Applicant. 1. Full legal name & address for service"]) assert.ok(!LOOKS_LIKE_A_FIELD_PATH.test(words), `words caught as code: ${words}`);
  });

  await check("6. no two boxes on one form read the same, except those waiting for Lane B's sections (a list that only shrinks)", () => {
    const shared: string[] = [];
    for (const map of FORM_MAPS) {
      const counts = new Map<string, number>();
      for (const box of Object.keys(map.boxes)) { const words = sameLabelWords(boxLabel(map, box)); counts.set(words, (counts.get(words) ?? 0) + 1); }
      for (const [words, count] of counts) if (count > 1) shared.push(`${map.id} | ${words}`);
    }
    const waiting = new Set(WAITING_FOR_SECTIONS);
    assert.equal(waiting.size, WAITING_FOR_SECTIONS.length, "WAITING_FOR_SECTIONS lists a label twice");
    assert.deepEqual(shared.filter((entry) => !waiting.has(entry)), [], "these labels are shared by two boxes on one form: tell them apart (boxLabel.ts) or give the boxes their sections");
    assert.deepEqual(WAITING_FOR_SECTIONS.filter((entry) => !shared.includes(entry)), [], "no longer shared: delete these lines from WAITING_FOR_SECTIONS");
  });

  await check("7. negative control: shared labels are told apart by section, else by the facts' words", () => {
    const fill = (fact: string, section?: string) => ({ kind: "fill" as const, fact, read: () => null, missing: { what: "x", addAt: "page-2" as never }, ...(section ? { section } : {}) });
    const base = { court: "small-claims" as const, number: "X", title: "X", pdf: { file: "x", url: "x", sha256: "x", fetched: "x" } };
    const byFact = { ...base, id: "test/by-fact", boxes: { "Address": fill("the court office's address (caseFile/courtCity.ts smallClaimsOfficeOf, the courts' own location page)"), "address": fill("defendants[0] street address (the only defendant: the debtor)") } } as unknown as FormMapDefinition;
    assert.equal(boxLabel(byFact, "Address"), "Address - the court office");
    assert.equal(boxLabel(byFact, "address"), "address - the debtor");
    const bySection = { ...base, id: "test/by-section", boxes: { "Phone": fill("a", "Defendant by defendant's claim"), "phone": fill("a", "Plaintiff's defendant") } } as unknown as FormMapDefinition;
    assert.equal(boxLabel(bySection, "Phone"), "Phone - Defendant by defendant's claim");
    const sameFact = { ...base, id: "test/same-fact", boxes: { "Claim number": fill("the claim number"), "claim number": fill("the claim number") } } as unknown as FormMapDefinition;
    assert.equal(boxLabel(sameFact, "Claim number"), "Claim number", "one fact printed twice is not told apart by its fact");
  });

  if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
  console.log("\nAll checks passed");
})();
