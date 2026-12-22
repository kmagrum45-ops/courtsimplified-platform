/**
 * NOTHING SAYS "FILED" BEFORE THE CASE IS FILED (site owner's fix list of 22 Dec 2026, item 8; places list
 * docs/status/places/fix-not-filed-before-filing.md). T5's run 50957001914 said "The claim is filed in Ottawa." on page 2,
 * the Overview and the Forms tab, with nothing filed.
 *
 * What it asserts, with no network:
 *   1. caseFile/courtCity.ts stepOfficeOf says `willFile` for the person bringing a Small Claims case with nothing filed
 *      (factRegistry.ts choosesOfficeToFile, the one owner), and not once something is filed, for the person sued, or on
 *      the filed-in-the-wrong-place step;
 *   2. the next-step card says "You will file your claim in {city}" when willFile, and "The claim is filed in" only otherwise;
 *   3. every place that draws the card with a court office passes willFile from stepOfficeOf, and no screen works the
 *      office out on its own (rightCourtCityOf / courtCityOf beside a step id).
 *
 * WHAT FAILURE THIS CATCHES: a sentence saying the claim is filed before the person has filed anything.
 *
 * Run: npm run test:not-filed-before-filing
 */
import fs from "node:fs";
import path from "node:path";
import { stepOfficeOf, WRONG_PLACE_STEP } from "../../src/lib/case-system/caseFile/courtCity";
import { COURT_OFFICE_QUESTION } from "../../src/lib/case-system/caseFile/courtCity";
import { CARD_TEXT } from "../../src/lib/content-library/nextStepPractical";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

const fileOf = (side: "bringing" | "responding", filed: boolean): CaseFile => ({
  court: { state: "answered", value: "small-claims" },
  side: { state: "answered", value: side },
  filed: { state: "answered", value: filed },
  answers: { [COURT_OFFICE_QUESTION]: "Ottawa" },
} as unknown as CaseFile);
const STEP = "plaintiff:claim-drafted-not-filed";

// 1. The owner.
check("1. the person bringing the case, nothing filed: they will file", stepOfficeOf(fileOf("bringing", false), STEP).willFile === true, JSON.stringify(stepOfficeOf(fileOf("bringing", false), STEP)));
check("1. something filed: not \"will file\"", stepOfficeOf(fileOf("bringing", true), STEP).willFile === false);
check("1. the person sued: not \"will file\"", stepOfficeOf(fileOf("responding", false), STEP).willFile === false);
check("1. the filed-in-the-wrong-place step: never \"will file\"", stepOfficeOf(fileOf("bringing", false), WRONG_PLACE_STEP).willFile === false);

// 2. The card's words.
const card = fs.readFileSync(path.join(process.cwd(), "app/_components/NextStepPractical.tsx"), "utf8");
check("2. the words before filing are the owner's: \"You will file your claim in {city}\"", CARD_TEXT.officeWillFile.startsWith("You will file your claim in {city}.") && !/\bfiled\b/.test(CARD_TEXT.officeWillFile));
check("2. the card says \"The claim is filed in\" only when not before filing", /courtCityBelongs \? CARD_TEXT\.officeBelongsIn : courtCityWillFile \? CARD_TEXT\.officeWillFile : CARD_TEXT\.officeFiledAt/.test(card));

// 3. Every place that draws the card.
const root = process.cwd();
const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) walk(rel);
    else if (/\.tsx?$/.test(entry.name)) files.push(rel);
  }
};
walk("app");
// Each drawing of the card with a court office: willFile from stepOfficeOf, or the person sued (`responding` given bare:
// the own claim's card, OwnClaimCard.tsx, where the claim being defended is the one filed).
const drawings = files.flatMap((file) => (fs.readFileSync(path.join(root, file), "utf8").match(/<NextStepPractical\b[^>]*?(?:\/>|>)/gs) ?? []).map((tag) => ({ file, tag })));
const withOffice = drawings.filter(({ tag }) => /courtCity=\{/.test(tag));
const withoutWillFile = withOffice.filter(({ tag }) => !/courtCityWillFile=\{/.test(tag) && !/\sresponding\s/.test(tag));
check("3. every drawing of the card with a court office passes willFile, or is the person sued's", withOffice.length >= 3 && !withoutWillFile.length, `with an office: ${withOffice.map((item) => item.file).join(", ")}; without willFile: ${withoutWillFile.map((item) => item.file).join(", ")}`);
const ownWay = files.filter((file) => /rightCourtCityOf\(/.test(fs.readFileSync(path.join(root, file), "utf8")));
check("3. PROPERTY: no screen works the step's office out on its own (stepOfficeOf is the one owner)", !ownWay.length, ownWay.join(", "));

console.log(failed ? `\n${failed} check(s) failed` : "\nAll not-filed-before-filing checks passed");
process.exit(failed ? 1 : 0);
