/**
 * ACCENTED NAMES AND ADDRESSES PRINT EXACTLY ON EVERY OFFICIAL FORM (site owner, 12 Dec 2026). Lane B found French names
 * printed BLANK in 10 of Family Form 14's 14 text boxes ("Élève" in every box) (the filler's trigger, officialPdf.ts fillReadable, missed it) and
 * "œuvre" printed "œuvr" in the small year boxes of Forms 15A, 18A, 20C, 20D, 20E, 20H and 20L (textFit.ts sized the box
 * by the true widths, pdf.js by its own). Both are in the shared filler, so every form is checked, never one.
 *
 * What it asserts, reading the downloaded PDF itself (officialPdf.ts filledFormPdf, what POST /api/cases/forms/filled
 * sends), with no browser, model, database or network:
 *   1. EVERY mapped form (maps/index.ts FORM_MAPS: Small Claims and Family), filled from two TEST cases whose parties'
 *      names and addresses carry accents, each read as the person starting the case and as the person sued by two parties
 *      with a co-defendant and an own claim against a person they name (so Form 1A's entries and Form 10A's "Defendant by
 *      Defendant's Claim" boxes fill too) (A: "TEST Hélène Côté-Séguin", "123 rue Saint-Évariste", "TEST Zoë Bélanger";
 *      B: every letter the site owner listed, small and capital: é è ê ë à â ç î ï ô û ù ü ÿ œ æ), puts those accented
 *      values in the boxes that hold a name or an address, and EVERY box the form fills reads back from the PDF exactly:
 *      by pdf.js's own drawing (pdfDrawnText.ts, the reader Lane B used) and by MuPDF, and no box is drawn past its edge
 *      (pdfDrawnText.ts cutOff: a letter partly cut reads back whole in both readers). A value too long for its box is
 *      not filled (textFit.ts fitValue: the box is left blank with the whole value to write by hand), so it is not among
 *      the boxes read back here; test:form-maps (verifyFormTextFit.ts) holds that a value said to fit is drawn whole.
 *   2. Every accented letter the site owner listed, small and capital, was printed and read back exactly in at least one
 *      box (so a value dropped from the cases, or a rule that refused every value holding one letter, cannot pass quietly).
 *   3. Each form puts at least one accented TEST value in a box (a form whose party boxes stopped filling would pass 1
 *      with nothing to read back); a form that holds no party box is listed by name with its reason.
 *   4. NEGATIVE CONTROL: the read-back catches an accented value printed blank (the first fill alone, without the
 *      character map, on a box pdf.js cannot draw in) and a value printed cut ("œuvre" put in Form 15A's year box past
 *      textFit: the drawn-edge check, and MuPDF when set, see it).
 *
 * MuPDF is AGPL and not a dependency of the site: it is installed outside the project and named by MUPDF_MODULE (CI does
 * this in the step that runs this suite). In CI (CI=true) a missing MUPDF_MODULE fails the suite; on a machine without it
 * the MuPDF half is skipped and said.
 *
 * WHAT FAILURE THIS CATCHES: an accented name or address printed blank, cut or garbled on any official form while the
 * screen says the box is filled.
 *
 * Run: npm run test:form-accented-names
 */
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { fillForm, pdfValues, type FormMapDefinition } from "../../src/lib/case-system/forms/formMap";
import { fillOfficialPdf, filledFormPdf, officialPdfBytes } from "../../src/lib/case-system/forms/officialPdf";
import { printableValues } from "../../src/lib/case-system/forms/printableText";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { FORM_1A, additionalParties, form1ACopies } from "../../src/lib/case-system/forms/maps/form1A";
import { OWN_CLAIM_PARTY_ID, ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";
import { withCharacterMaps } from "../../src/lib/case-system/forms/fontMaps";
import { cutOff, drawnText, type DrawnBox } from "./pdfDrawnText";

const ID = "00000000-0000-4000-8000-000000000752";
type Details = Record<string, string>;

/** The two TEST cases: the person (bringing the case) and the other party, a person. */
const CASES: { name: string; you: Details; other: Details }[] = [
  {
    name: "A (the site owner's examples)",
    you: { firstName: "TEST Hélène", lastName: "Côté-Séguin", street: "123 rue Saint-Évariste", city: "Québec", province: "QC", postalCode: "G1R 4P5" },
    other: { firstName: "TEST Zoë", lastName: "Bélanger", street: "45 chemin de l'Île-Bizard", city: "Saint-Jérôme", province: "QC", postalCode: "J7Z 5T3" },
  },
  {
    name: "B (every listed letter, small and capital)",
    you: { firstName: "TEST ÉÈÊË", lastName: "ÀÂÇÎÏÔ-ÛÙÜŸŒÆ", street: "7 RUE DE L'ŒUVRE", city: "SAINT-ÉLOÏ", province: "QC", postalCode: "G0L 1A0" },
    other: { firstName: "TEST éèêë", lastName: "àâçîïô-ûùüÿœæ", street: "8 côte du Château", city: "L'Haÿ-Brûlé", province: "QC", postalCode: "G0L 1B0" },
  },
];

/**
 * Each case is read twice: the person starting the case against one party, and the person sued by two parties with a
 * co-defendant, whose own claim is against another person they name (Form 10A's "Defendant by Defendant's Claim" boxes,
 * form10A.ts ownClaimPartyOf) and whose second parties go on Form 1A.
 */
type Role = "starting" | "sued";
const ROLES: readonly Role[] = ["starting", "sued"];
const prefixed = (details: Details): Details => Object.fromEntries(Object.entries(details).map(([key, value]) => [`${OWN_CLAIM_PARTY_ID}${key}`, value]));
const record = (test: (typeof CASES)[number], role: Role): Checkpoint => ({
  version: 1, flowId: ID, courtPath: "small-claims", revision: ID,
  sections: {
    situation: { record: role === "starting" ? { where: "starting", court: "small-claims", filed: "nothing" } : { where: "served", court: "small-claims" } },
    story: { text: "A short TEST story." },
    caseFile: { parties: { version: 1, declined: [], list: [
      { id: "you", you: true, side: "yours", kind: "person", details: test.you, unsure: [] },
      { id: "o1", side: "other", kind: "person", details: test.other, unsure: [] },
      ...(role === "sued" ? [
        { id: "y2", side: "yours", kind: "person", details: test.other, unsure: [] },
        { id: "o2", side: "other", kind: "person", details: test.you, unsure: [] },
      ] : []),
    ] } },
    ...(role === "sued" ? { builder: { initialAnswers: { "sc-own-claim-against": ownClaimChoice("someone-else"), [`${OWN_CLAIM_PARTY_ID}kind`]: "person", ...prefixed(test.other) } } } : {}),
  } as never,
});

const ACCENTED = /[^\x20-\x7E\r\n\t]/;
const flat = (text: string) => text.replace(/\s+/g, " ").trim();
/** Forms that hold no box for a party's name or address, with the reason (none today). */
const NO_PARTY_BOX: Record<string, string> = {};
/** Every letter printed in a box that read back exactly (check 2). */
const PRINTED = new Set<string>();

/** What pdf.js draws in each box, by name (every widget of the name). */
function pdfJsRead(drawn: readonly DrawnBox[]): Map<string, string[]> {
  const read = new Map<string, string[]>();
  for (const box of drawn) read.set(box.name, [...(read.get(box.name) ?? []), flat(box.lines.map((line) => line.text).join(" "))]);
  return read;
}

/** What MuPDF reads in each box, by name; null when MUPDF_MODULE is not set. */
async function mupdfRead(bytes: Uint8Array): Promise<Map<string, string[]> | null> {
  if (!process.env.MUPDF_MODULE) return null;
  const mupdf = await import(pathToFileURL(process.env.MUPDF_MODULE).href);
  const doc = mupdf.Document.openDocument(bytes, "application/pdf");
  const read = new Map<string, string[]>();
  for (let page = 0; page < doc.countPages(); page++) for (const widget of doc.loadPage(page).getWidgets()) {
    if (widget.getFieldType?.() && widget.getFieldType() !== "text") continue;
    read.set(widget.getName(), [...(read.get(widget.getName()) ?? []), flat(String(widget.toDisplayList().toStructuredText("preserve-whitespace").asText()))]);
  }
  return read;
}

/** The boxes whose every widget does not read `want` (a box absent from the reading reads ""). */
function wrongBoxes(read: Map<string, string[]>, want: Readonly<Record<string, string>>): string[] {
  return Object.entries(want).filter(([name, value]) => !(read.get(name) ?? [""]).every((text) => text === flat(value))).map(([name, value]) => `${name}: "${flat(value)}" read as ${JSON.stringify(read.get(name) ?? [])}`);
}

/** Every text box the map fills for this case (as printed), and the boxes it leaves blank as too long. */
function expected(map: FormMapDefinition, test: (typeof CASES)[number], role: Role) {
  const read = formContextOf(record(test, role));
  // Form 1A is filled once per copy, as POST /api/cases/forms/filled does; the first copy is read here.
  const ctx = map.id === FORM_1A.id ? { ...read, additional: form1ACopies(additionalParties(read.plaintiffs, read.defendants))[0] } : read;
  const filled = fillForm(map, ctx);
  const values = printableValues(pdfValues(filled), "boxes");
  const text = Object.fromEntries(Object.entries(values).filter((entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].trim() !== ""));
  return { ctx, text };
}

let failures = 0;
async function check(what: string, run: () => Promise<void> | void) {
  try { await run(); console.log(`PASS  ${what}`); } catch (error) { failures += 1; console.log(`FAIL  ${what}\n      ${String((error as Error).message ?? error).split("\n").join("\n      ")}`); }
}

async function main() {
  const inCi = process.env.CI === "true";
  if (!process.env.MUPDF_MODULE) console.log(inCi ? "MUPDF_MODULE is not set in CI: the MuPDF read-back is required there" : "      MuPDF read-back skipped: MUPDF_MODULE is not set (MuPDF is not a dependency of the site)");
  await check("0. MuPDF is used in CI", () => assert.ok(!inCi || Boolean(process.env.MUPDF_MODULE), "set MUPDF_MODULE (mupdf installed outside the project) in the CI step"));

  for (const map of FORM_MAPS) {
    await check(`1. ${map.id}: every box it fills from the accented TEST cases reads back exactly (pdf.js and MuPDF)`, async () => {
      const lines: string[] = [];
      let accentedBoxes = 0, boxes = 0, mupdfRan = false;
      const letters = new Set<string>();
      for (const test of CASES) for (const role of ROLES) {
        const { ctx, text } = expected(map, test, role);
        accentedBoxes += Object.values(text).filter((value) => ACCENTED.test(value)).length;
        boxes += Object.keys(text).length;
        const bytes = await filledFormPdf(map, ctx);
        const drawn = await drawnText(bytes);
        // Drawn past a box's edge: a letter partly cut, which a text read-back (pdf.js's, and MuPDF's for a glyph only
        // partly outside) still returns whole.
        lines.push(...cutOff(drawn).map((cut) => `case ${test.name}, ${role}, drawn: ${cut.name} ${cut.why}`));
        for (const value of Object.values(text)) for (const char of value) letters.add(char);
        const wrong = wrongBoxes(pdfJsRead(drawn), text).map((line) => `case ${test.name}, ${role}, pdf.js: ${line}`);
        const viaMupdf = await mupdfRead(bytes);
        if (viaMupdf) { mupdfRan = true; wrong.push(...wrongBoxes(viaMupdf, text).map((line) => `case ${test.name}, ${role}, MuPDF: ${line}`)); }
        lines.push(...wrong);
      }
      assert.deepEqual(lines, []);
      for (const char of letters) PRINTED.add(char);
      // 3. The accented values reached the form.
      if (!NO_PARTY_BOX[map.id]) assert.ok(accentedBoxes > 0, `no accented TEST value reached any box of ${map.id}: its party boxes did not fill`);
      console.log(`      ${boxes} filled boxes over ${CASES.length * ROLES.length} readings, ${accentedBoxes} holding an accented name or address; read by pdf.js${mupdfRan ? " and MuPDF" : ""}`);
    });
  }

  await check("2. every accented letter the site owner listed, small and capital, was printed and read back exactly in some box", () => {
    const listed = [..."éèêëàâçîïôûùüÿœæ"];
    assert.deepEqual([...listed, ...listed.map((char) => char.toUpperCase())].filter((char) => !PRINTED.has(char)), []);
  });

  await check("4. NEGATIVE CONTROL: the read-back catches an accented value printed blank, and one printed cut", async () => {
    // Blank: Form 7A's first fill alone, without the character map, leaves its map-less box fonts unable to draw "Hélène".
    const map = FORM_MAPS.find((entry) => entry.id === "small-claims/7A")!;
    const { text } = expected(map, CASES[0], "starting");
    const accented = Object.fromEntries(Object.entries(text).filter(([, value]) => ACCENTED.test(value)));
    const plain = await fillOfficialPdf(officialPdfBytes(map.pdf.file), accented);
    assert.ok(wrongBoxes(pdfJsRead(await drawnText(plain)), accented).length > 0, "a fill without the character map read back as right: the read-back cannot see a blank box");
    // Cut: "œuvre" put straight into Form 15A's small automatic "Year (yy)" box, past textFit, on the mapped file: pdf.js
    // sizes it by the raw text (œ about zero) and draws it past the edge. The drawn-edge check and MuPDF both catch it.
    const form15A = FORM_MAPS.find((entry) => entry.id === "small-claims/15A")!;
    const cut = await fillOfficialPdf(withCharacterMaps(form15A.pdf.file, officialPdfBytes(form15A.pdf.file)), { "Year (yy)": "œuvre" });
    assert.ok(cutOff(await drawnText(cut)).some((box) => box.name === "Year (yy)"), "\"œuvre\" drawn past the year box was not seen as cut");
    const viaMupdf = await mupdfRead(cut);
    if (viaMupdf) assert.equal(wrongBoxes(viaMupdf, { "Year (yy)": "œuvre" }).length, 1, "MuPDF read the cut \"œuvre\" back whole");
  });

  console.log(failures ? `\n${failures} check(s) failed.` : "\nEvery mapped form prints the accented TEST names and addresses exactly.");
  process.exit(failures ? 1 : 0);
}

void main();
