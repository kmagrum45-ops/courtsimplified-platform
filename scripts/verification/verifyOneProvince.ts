/**
 * ONE PROVINCE: ONE PICKER, ONE STORED VALUE, PRINTED ONE WAY (site owner's fix list of 22 Dec 2026, item 7; places list
 * docs/status/places/fix-one-province.md). T5's run 50957001914 printed the person's province "ON" and Natalie's "Ontario"
 * on one Form 7A: the code reader stored the code, the story reading kept the words as written.
 *
 * What it asserts, with no network:
 *   1. province.ts provinceCode gives the code for every way an address writes one of the 13, and keeps a place outside
 *      Canada as written; isProvinceWord and isOntario agree with it;
 *   2. readParties, the one reader every save and read goes through, stores and returns the code for a party's province,
 *      a representative's province and a witness's or expert's province, whatever words were saved;
 *   3. every printer prints the code: the Small Claims form boxes (partyBoxes), the one-line address (addressLine), a
 *      person's address (personAddress) and Family's "municipality & province";
 *   4. PROPERTY: no file in app/ or src/ but province.ts holds its own list or pattern of province words ("ON|Ont",
 *      "ontario)$"), so a new reader cannot write the province its own way again;
 *   5. the three boxes that ask for a province (Parties step, witnesses and experts, a claim of your own's someone else) are
 *      the one picker, and no screen draws a typed box for a province.
 *
 * WHAT FAILURE THIS CATCHES: two parties' provinces printed two ways on one form or screen, or a typed province box coming
 * back beside the picker.
 *
 * Run: npm run test:one-province
 */
import fs from "node:fs";
import path from "node:path";
import { isOntario, isProvinceWord, provinceCode, PROVINCES } from "../../src/lib/case-system/parties/province";
import { personAddress, readParties, type Party } from "../../src/lib/case-system/parties/parties";
import { addressLine } from "../../src/lib/case-system/forms/formContext";
import { partyBoxes, type PartyBoxNames } from "../../src/lib/case-system/forms/partyBoxes";
import { municipalityAndProvince } from "../../src/lib/case-system/forms/familyPartyBoxes";
import type { FormContext } from "../../src/lib/case-system/forms/formMap";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

// 1. The one owner.
const written: [string, string][] = [
  ["Ontario", "ON"], ["ontario", "ON"], ["ON", "ON"], ["on", "ON"], ["Ont.", "ON"], [" Ontario. ", "ON"],
  ["Québec", "QC"], ["Quebec", "QC"], ["Que.", "QC"], ["Qc", "QC"], ["B.C.", "BC"], ["British Columbia", "BC"],
  ["P.E.I.", "PE"], ["Prince Edward Island", "PE"], ["Newfoundland and Labrador", "NL"], ["Yukon", "YT"], ["Sask.", "SK"],
  ["California", "California"], ["New York State", "New York State"], ["", ""],
];
const wrong = written.filter(([words, code]) => provinceCode(words) !== code).map(([words, code]) => `"${words}" gave "${provinceCode(words)}", not "${code}"`);
check("1. every way an address writes a province gives its code; a place outside Canada is kept as written", !wrong.length, wrong.join("; "));
check("1. the 13 provinces and territories, each its own code", PROVINCES.length === 13 && new Set(PROVINCES.map((item) => item.code)).size === 13 && PROVINCES.every((item) => provinceCode(item.name) === item.code));
check("1. isOntario and isProvinceWord agree", isOntario("Ont.") && isOntario("Ontario") && !isOntario("Quebec") && isProvinceWord("Ontario") && isProvinceWord("B.C.") && !isProvinceWord("California") && !isProvinceWord("on Monday"));

// 2. The one reader.
const saved = readParties({
  version: 1, declined: [],
  list: [
    { id: "you", you: true, side: "yours", kind: "person", details: { fullName: "TEST Pat Person", city: "Ottawa", province: "ON" }, unsure: [] },
    { id: "o1", side: "other", kind: "person", details: { fullName: "TEST Natalie Other", city: "Ottawa", province: "Ontario", repProvince: "Que." }, unsure: [] },
  ],
  people: [{ id: "w1", role: "witness", details: { fullName: "TEST Wren Witness", province: "Ont." } }],
});
check("2. readParties stores and returns the code: \"ON\" and \"Ontario\" are both ON", saved?.list[0].details.province === "ON" && saved?.list[1].details.province === "ON", JSON.stringify(saved?.list.map((party) => party.details.province)));
check("2. a representative's province is the code too", saved?.list[1].details.repProvince === "QC", String(saved?.list[1].details.repProvince));
check("2. a witness's province is the code too", saved?.people?.[0].details.province === "ON", String(saved?.people?.[0].details.province));

// 3. Every printer, for a party whose province came in as written (an older case, any source).
const asWritten: Party = { id: "o1", side: "other", kind: "person", details: { firstName: "TEST Natalie", lastName: "Other", street: "12 Elm Street", city: "Ottawa", province: "Ontario", postalCode: "K1Z 7L9" }, unsure: [] };
const names = Object.fromEntries(["lastOrCompany", "first", "second", "street", "city", "province", "postalCode", "phone", "email", "repName", "repLso", "repStreet", "repCity", "repProvince", "repPhone", "repPostalCode", "repEmail"].map((key) => [key, `box-${key}`])) as unknown as PartyBoxNames;
const boxes = partyBoxes(names, () => asWritten, "other", "the other side", false);
const provinceBox = boxes["box-province"];
const printed = provinceBox && provinceBox.kind === "fill" ? provinceBox.read({} as FormContext) : null;
check("3. a Small Claims form's province box prints the code", printed === "ON", String(printed));
check("3. the one-line address prints the code", addressLine(asWritten) === "12 Elm Street, Ottawa ON, K1Z 7L9", addressLine(asWritten));
check("3. a person's address prints the code", personAddress({ id: "w1", role: "witness", details: { street: "3 Oak Road", city: "Ottawa", province: "Ontario", postalCode: "K2P 0Z9" } }) === "3 Oak Road, Ottawa, ON K2P 0Z9");
check("3. Family's municipality & province prints the code", municipalityAndProvince(asWritten) === "Ottawa, ON", municipalityAndProvince(asWritten));

// 4. No other list or pattern of province words.
const root = process.cwd();
const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== "node_modules") walk(rel); }
    else if (/\.tsx?$/.test(entry.name)) files.push(rel);
  }
};
walk("app");
walk("src");
const OWNER = "src/lib/case-system/parties/province.ts";
// "on|ont" but not the preposition list "on|onto" (nextStepPractical.ts).
const PROVINCE_LIST = /ON\|Ont(?![a-z])|on\|ont(?![a-z])|ontario\)\$|Ontario\|on\)|ontario\|on\)/;
const copies = files.filter((file) => file !== OWNER && PROVINCE_LIST.test(fs.readFileSync(path.join(root, file), "utf8")));
check("4. PROPERTY: no file but province.ts holds a list or pattern of province words", !copies.length, copies.join(", "));
check("4. self-test: the check catches a copy", PROVINCE_LIST.test("const ONTARIO = /^(?:on|ont\\.?|ontario)$/i;") && PROVINCE_LIST.test("String.raw`ON|Ont\\.?|Ontario`") && PROVINCE_LIST.test(".replace(/(?:,\\s*|\\s+)(?:ontario|on)$/i, \"\")") && !PROVINCE_LIST.test("isOntario(province)") && !PROVINCE_LIST.test("(?:on|onto|into)"));

// 5. The one picker.
const SCREENS = ["app/_components/PartiesStep.tsx", "app/_components/CasePeople.tsx", "app/builder/_flow/OwnClaimPartyBoxes.tsx"];
const noPicker = SCREENS.filter((file) => !/<ProvincePicker\b/.test(fs.readFileSync(path.join(root, file), "utf8")));
check("5. the Parties step, witnesses and experts, and a claim of your own's someone else ask for a province with the one picker", !noPicker.length, noPicker.join(", "));
const typedBox = files.filter((file) => file.startsWith("app/") && file !== "app/_components/ProvincePicker.tsx").filter((file) => fs.readFileSync(path.join(root, file), "utf8").split("\n").some((line) => /<input\b/.test(line) && /province/i.test(line)));
check("5. PROPERTY: no screen draws a typed box for a province", !typedBox.length, typedBox.join(", "));

console.log(failed ? `\n${failed} check(s) failed` : "\nAll one-province checks passed");
process.exit(failed ? 1 : 0);
