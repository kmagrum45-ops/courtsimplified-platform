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
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { BOX_LABELS } from "../../src/lib/case-system/forms/boxLabels.generated";
import { LOOKS_LIKE_A_FIELD_PATH, boxLabel } from "../../src/lib/case-system/forms/boxLabel";
import { boxLabelsFromPdfs } from "../forms/boxLabelsFromPdfs";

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
      const label = boxLabel(map.id, box);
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
    assert.equal(boxLabel("small-claims/20I", "form1[0].page1[0].body[0].page1[0].monthlyInc[0].amt1[0]"), "Net salary. Dollars.");
    assert.equal(boxLabel("small-claims/9B", "form1[0].page1[0].body[0].sub[0].ClimeNumber[0].claimNumber[0]"), "Claim Number");
  });

  await check("4. FilledForm.tsx labels each box through boxLabel, with no label rule of its own", () => {
    const source = readFileSync("app/_components/FilledForm.tsx", "utf8");
    assert.ok(/boxLabel\(map\.id, result\.box\)/.test(source), "FilledForm does not show boxLabel(map.id, result.box)");
    // Drawn text only: `key={result.box}` and `data-box={result.box}` are not seen.
    assert.ok(!/>\s*\{result\.box\}|\{result\.box\}\s*[:<]/.test(source), "FilledForm shows a box's raw name");
    assert.ok(!/const label = \(box/.test(source), "FilledForm has its own label rule");
  });

  await check("5. negative control: code-like names are caught, words are not", () => {
    for (const code of ["form1[0].page1[0].body[0].page1[0].monthlyInc[0].amt1[0]", "form1[0].#subform[5].courtFileNumber[0]", "monthlyInc", "page1.body", "deponent's name_1", "Income source(s)_$", "Text12", "Check Box3"]) assert.ok(LOOKS_LIKE_A_FIELD_PATH.test(code), `not caught: ${code}`);
    for (const words of ["Claim Number", "Net salary. Dollars.", "a.m", "Reasons for disagreeing with all or part of the claim", "Name of Small Claims Court", "Applicant. 1. Full legal name & address for service"]) assert.ok(!LOOKS_LIKE_A_FIELD_PATH.test(words), `words caught as code: ${words}`);
  });

  if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
  console.log("\nAll checks passed");
})();
