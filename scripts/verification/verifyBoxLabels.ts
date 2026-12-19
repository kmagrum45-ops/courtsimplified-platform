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
 *   8. The corrections list (maps/labelCorrections.ts; owner, 18 Dec 2026, C1): each entry names a box of its form, keeps
 *      the words the PDF gives today beside the shown words (a replaced PDF fails until the entry is checked), and
 *      changes them. The owner's three 10A examples are spelled right. A position in a shown correction is written the
 *      owner's way (16 Dec 2026), "(line 2 of 5)" or "(tick box)": #885 shipped "(row 2 of 5)" on Family 15B/15C/23C.
 *   9. Spelling, over every shown label of every mapped form: each word is printed somewhere on the official forms, or is
 *      on CORRECT_WORDS. Negative control: the owner's typos are caught. Failure it exists to catch: "Province - Paintiff",
 *      "Ontraio", "plantiff" (18 boxes on 15A) and "Form 351" for Form 35.1 shown to people for weeks.
 *  10. Vague labels (C1): a label ending in a bare index ("Amount 1") is shown with its section, the index left out
 *      where the section alone tells the box apart. Those still waiting are counted per form (WAITING_FOR_HEADINGS), a
 *      count that only falls. The owner's 9A and 10A examples read their printed headings. A vague label alone on its
 *      form shows its section too (Small Claims 1A spells its three "Representative's Address" boxes three ways), and an
 *      index may end in one letter ("City, town, etc 3a" on 8A).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { BOX_LABELS } from "../../src/lib/case-system/forms/boxLabels.generated";
import { LOOKS_LIKE_A_FIELD_PATH, boxLabel, endsInIndex, pdfWordsForBox, sameLabelWords } from "../../src/lib/case-system/forms/boxLabel";
import type { FormMapDefinition } from "../../src/lib/case-system/forms/formMap";
import { LABEL_CORRECTIONS } from "../../src/lib/case-system/forms/maps/labelCorrections";
import { officialPdfBytes } from "../../src/lib/case-system/forms/officialPdf";
import { pdfjsServer } from "../../src/lib/pdf/pdfjsServer";
import { boxLabelsFromPdfs } from "../forms/boxLabelsFromPdfs";

/**
 * Correct words a shown label uses that no mapped form prints (check 9): spelled right, checked one by one when added
 * (Lane B, 19 Dec 2026). Never add a misspelling here: correct the label in maps/labelCorrections.ts instead.
 */
const CORRECT_WORDS: readonly string[] = [
  "accrual", "accruing", "affirmation", "apartment", "branch", "clear", "client", "conferring", "contributed", "creation", "disagreeing", "dollars", "down",
  "drop", "earned", "earnings", "initials", "menu", "percent", "residency", "save", "subtracting", "supervise", "tick", "types",
];

/**
 * Labels that still end in a bare index ("Plaintiff 2", "Date of Affirmation 3"), per form, waiting for their boxes'
 * sections from the PDF headings (owner, 18 Dec 2026, C1; check 10). A count only falls: lower it when a form gains sections.
 */
const WAITING_FOR_HEADINGS: Readonly<Record<string, number>> = {
  "family/10": 14, "family/13": 180, "family/13.1": 48, "family/13A": 580, "family/14A": 1, "family/15": 35, "family/17A": 32,
  "family/17C": 56, "family/17E": 108, "family/17F": 3, "family/22A": 12, "family/23": 2, "family/35.1": 156, "family/36": 12,
  "family/8": 50, "family/8A": 18,
  "small-claims/11.2A": 38, "small-claims/15A": 4, "small-claims/15B": 19, "small-claims/20M": 30, "small-claims/20P": 30,
};

/** A position written any way but the owner's (16 Dec 2026): "(row 2 of 5)", "(1 of 3)", a bare "tick box". As test:form-maps check 8 reads sections. */
const OTHER_POSITION = /\((?!line )[a-z ]*\d+ of \d+\)|(^|[^(])tick box|tick box(?!\))/i;

/** A label's words for the spelling check: camel case split, possessive "'s" and words of one or two letters ("yy") left out. */
const spellingWords = (text: string): string[] =>
  (text.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[‘’]/g, "'").toLowerCase().replace(/'s\b/g, "").match(/[a-zà-ÿ]+/g) ?? []).filter((word) => word.length > 2);

/** Every word printed on the mapped forms' official PDFs (their page text), by the same rule. */
async function printedWords(): Promise<Set<string>> {
  const lib = await pdfjsServer();
  const words = new Set<string>();
  for (const file of new Set(FORM_MAPS.map((map) => map.pdf.file))) {
    const task = lib.getDocument({ data: officialPdfBytes(file).slice(), disableFontFace: true, verbosity: lib.VerbosityLevel.ERRORS });
    const doc = await task.promise;
    for (let page = 1; page <= doc.numPages; page++) {
      for (const item of (await (await doc.getPage(page)).getTextContent()).items) if ("str" in item) for (const word of spellingWords(item.str)) words.add(word);
    }
    await task.destroy();
  }
  return words;
}

/**
 * Labels still shared by two or more boxes on one form, as "<form> | <label, lower case>": the map cannot tell these boxes
 * apart (blank boxes with no fact, or one fact printed twice), so each waits for Lane B's `section` (owner, 16 Dec 2026).
 * Delete a line when its form's map gains sections; check 6 fails on a line that is no longer shared, and on any new one.
 */
const WAITING_FOR_SECTIONS: readonly string[] = [];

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

  await check("8. every correction keeps the PDF's own words beside it, as the PDF gives them today, and changes them", () => {
    const problems: string[] = [];
    for (const [formId, boxes] of Object.entries(LABEL_CORRECTIONS)) {
      const map = FORM_MAPS.find((entry) => entry.id === formId);
      for (const [box, { pdf, shown }] of Object.entries(boxes)) {
        if (!map || !(box in map.boxes)) { problems.push(`${formId}: no box ${box}`); continue; }
        if (pdfWordsForBox(formId, box) !== pdf) problems.push(`${formId}: ${box}: the PDF gives "${pdfWordsForBox(formId, box)}", the list records "${pdf}"`);
        if (shown === pdf) problems.push(`${formId}: ${box}: the correction changes nothing`);
        if (OTHER_POSITION.test(shown)) problems.push(`${formId}: ${box}: a position not written "(line 1 of 3)" or "(tick box)": ${shown}`);
      }
    }
    assert.deepEqual(problems, []);
    for (const old of ["Age (row 1 of 5)", "Year (1 of 3)", "Sex - tick box"]) assert.ok(OTHER_POSITION.test(old), `not caught: ${old}`);
    for (const owners of ["Age (line 1 of 5)", "Sex (tick box)"]) assert.ok(!OTHER_POSITION.test(owners), `caught: ${owners}`);
    // The owner's examples (round of 18 Dec 2026, C1).
    const tenA = mapOf("small-claims/10A");
    assert.equal(boxLabel(tenA, "Province - Paintiff"), "Province - Plaintiff");
    assert.equal(boxLabel(tenA, "Plaintiff's Representative's Law Society Of Ontraio Number"), "Plaintiff's Representative's Law Society of Ontario Number");
    assert.equal(boxLabel(tenA, "Additonal pages are attached because more room was needed"), "Additional pages are attached because more room was needed");
  });

  await check("9. every word of every shown label is spelled as the official forms print it, or is on CORRECT_WORDS", async () => {
    const printed = await printedWords();
    const known = new Set(CORRECT_WORDS);
    const odd = new Map<string, string>();
    const used = new Set<string>();
    for (const map of FORM_MAPS) for (const box of Object.keys(map.boxes)) {
      const label = boxLabel(map, box);
      for (const word of spellingWords(label)) {
        if (known.has(word)) used.add(word);
        else if (!printed.has(word) && !odd.has(word)) odd.set(word, `${map.id}: "${label}"`);
      }
    }
    assert.deepEqual([...odd].map(([word, where]) => `${word} (${where})`), [], "misspelt, or a correct word the forms never print: correct the label in maps/labelCorrections.ts, or add the word to CORRECT_WORDS");
    assert.deepEqual(CORRECT_WORDS.filter((word) => printed.has(word)), [], "the forms print these: delete them from CORRECT_WORDS");
    assert.deepEqual(CORRECT_WORDS.filter((word) => !used.has(word)), [], "no label uses these any more: delete them from CORRECT_WORDS");
    // Negative control: the owner's examples, as the PDFs spell them, are caught.
    for (const typo of ["Province - Paintiff", "Law Society Of Ontraio Number", "Additonal pages are attached", "has not bee produced"]) {
      assert.ok(spellingWords(typo).some((word) => !printed.has(word) && !known.has(word)), `not caught: ${typo}`);
    }
  });

  await check("10. a label that ends in a bare index shows its box's section; those still waiting are counted per form, a count that only falls", () => {
    const vague = new Map<string, number>();
    for (const map of FORM_MAPS) for (const box of Object.keys(map.boxes)) if (endsInIndex(boxLabel(map, box))) vague.set(map.id, (vague.get(map.id) ?? 0) + 1);
    const over = [...vague].filter(([id, count]) => count > (WAITING_FOR_HEADINGS[id] ?? 0)).map(([id, count]) => `${id}: ${count} (allowed ${WAITING_FOR_HEADINGS[id] ?? 0})`);
    assert.deepEqual(over, [], "labels ending in a bare index (\"Amount 1\"): give the boxes their sections (maps/boxSections.ts)");
    const fell = Object.entries(WAITING_FOR_HEADINGS).filter(([id, count]) => (vague.get(id) ?? 0) < count).map(([id, count]) => `${id}: ${count} -> ${vague.get(id) ?? 0}`);
    assert.deepEqual(fell, [], "fewer vague labels now: lower these counts in WAITING_FOR_HEADINGS");
    // The owner's examples (round of 18 Dec 2026, C1), and the rule's edges.
    const nineA = mapOf("small-claims/9A");
    assert.equal(boxLabel(nineA, "Amount 1"), "Amount - Admit the full claim and propose the following terms of payment");
    assert.equal(boxLabel(nineA, "week/month 1"), "week/month - Admit the full claim and propose the following terms of payment");
    assert.equal(boxLabel(nineA, "Amount 3"), "Amount - Admit part of the claim and propose the following terms of payment");
    assert.equal(boxLabel(nineA, "Year of payment (yy) 1"), "Year of payment (yy) - Admit the full claim and propose the following terms of payment");
    assert.equal(boxLabel(mapOf("small-claims/10A"), "year (yy) 2"), "year (yy) - Issued on");
    for (const words of ["Amount 1", "week/month 2", "year (yy) 2", "Defendant 2", "Document Number 3", "City, town, etc 3a"]) assert.ok(endsInIndex(words), `not seen as vague: ${words}`);
    for (const words of ["Claim Number, page 2", "Line 12", "paragraph 11", "Age (line 1 of 5)", "Claim number", "Additional plaintiff(s) listed on attached Form 1A"]) assert.ok(!endsInIndex(words), `seen as vague: ${words}`);
    // A vague label alone on its form shows its section; one the form prints alike is shown with its place.
    assert.equal(boxLabel(mapOf("small-claims/1A"), "Representative's Address, (street number, apartment, unit) 1"), "Representative's Address, (street number, apartment, unit) - Additional Parties (line 1 of 3)");
    assert.equal(boxLabel(mapOf("small-claims/13A"), "Name of Witness 4"), "Name of Witness (line 4 of 5)");
    assert.equal(boxLabel(mapOf("small-claims/8A"), "Deponent’s name 3"), "Deponent’s name - Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town");
  });

  if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
  console.log("\nAll checks passed");
})();
