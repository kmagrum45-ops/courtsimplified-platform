/**
 * THE COURT OFFICE HAS ONE OWNER, AND NO NEW COPY OF IT (Round 20, fact "court office"; places list
 * docs/status/places/fix-court-office-one-owner.md).
 *
 * What it checks, as properties:
 *  1. The owner (caseFile/courtCity.ts courtOfficeOf): an answer naming a saved Small Claims city gives that city as both the
 *     key and the words; words naming no saved city are shown as the person's words with no city; "not sure" (said, typed or
 *     emptied) is not known; no answer is not held. courtCityOf is the owner's city. stepOfficeOf: on the wrong-place step
 *     the stated belongs-in city, else (and when none was stated) the filed-at city, never "" while one is recorded.
 *  2. Every page's line for the office (page 2's review, the case page's "what we have", both through flowAnswerLines) shows
 *     the owner's words, so the line and the next-step card say the same city.
 *  2b. The AI context builder (aiContext/courtOffice.ts) gives the AI the owner's words and city, nothing when none is held.
 *  3a. Every Small Claims form with a court-office box (found by its box names; 10A among them since B1, 15 Dec 2026) fills
 *     the owner's words when the office is held, never "not held", and is blank with its reason when none is.
 *  3b. THE CLAIM NUMBER (B2, 15 Dec 2026): its owner (caseFile/claimNumber.ts claimNumberOf), page 2's line, every Small
 *     Claims form with a claim-number box (by box names; not 7A, filed before it has one) filled with the held number and
 *     blank with a reason for "not sure"; the court-paper reader (never an insurance "claim number"); the exhibit book.
 *  3. The filled Forms 9A and 8A put the owner's words in the court box (never "not held in the case record" while it is
 *     held) and the generated PDF's court location is the owner's words, never the city where the person lives.
 *  4. THE GUARD: every place in app/ or src/ that reads, picks or shows the court office its own way (five shapes, below) is
 *     counted; each file that still has some is DECLARED with a count and why. A file not declared fails as a new copy; a
 *     declared count no longer reached fails as stale (the list only shrinks).
 *  5. THE ONE COUNT: the places list's table rows still STILL OWN-WAY, printed as `OWN-WAY PLACES: N of 30`; the table must
 *     account for every row once; the count may only shrink compared with origin/main's table.
 *
 * Failure it exists to catch: the same office shown in different words, or "not recorded here yet" on one page while another
 * names it (the Forms tab's card; the wrong-place step), and the PDF printing the person's home town as the court.
 *
 * Run: npm run test:court-office-one-owner
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { COURT_OFFICE_QUESTION, courtCityOf, courtOfficeOf, stepOfficeOf, WRONG_PLACE_STEP } from "../../src/lib/case-system/caseFile/courtCity";
import { flowAnswerLines } from "../../src/lib/case-system/caseFile/flowAnswers";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { heldExtraLines } from "../../src/lib/case-system/caseFile/storyLines";
import { fillForm } from "../../src/lib/case-system/forms/formMap";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { FORM_9A } from "../../src/lib/case-system/forms/maps/form9A";
import { FORM_8A } from "../../src/lib/case-system/forms/maps/form8A";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { NOT_KNOWN_YET } from "../../src/lib/case-system/copy/flowCopy";
import { caseContextForAi } from "../../src/lib/case-system/caseFile/aiContext";
import { CLAIM_NUMBER_ISSUED_QUESTION, CLAIM_NUMBER_QUESTION, claimNumberIn, claimNumberOf, withClaimNumberNamed } from "../../src/lib/case-system/caseFile/claimNumber";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

const ID = "00000000-0000-4000-8000-000000000053";
const SERVED = { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" };
const checkpointOf = (answers: Record<string, string>, unknowns: string[] = []): Checkpoint =>
  ({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, location: { city: "Mississauga", province: "Ontario" }, situation: { record: SERVED }, builder: { initialAnswers: answers, ...(unknowns.length ? { initialUnknowns: unknowns } : {}) } } }) as unknown as Checkpoint;
const fileOf = (answers: Record<string, string>, unknowns: string[] = []): CaseFile => caseFileOf(checkpointOf(answers, unknowns));

// 1. The owner.
const named = courtOfficeOf(fileOf({ [COURT_OFFICE_QUESTION]: "the Ottawa courthouse on Elgin" }));
check("an answer naming a saved court city: that city is the key and the words", named.held && !named.notKnown && named.city === "Ottawa" && named.words === "Ottawa", JSON.stringify(named));
const own = courtOfficeOf(fileOf({ [COURT_OFFICE_QUESTION]: "the one downtown" }));
check("words naming no saved court city: the person's words, no city", own.held && !own.notKnown && own.city === "" && own.words === "the one downtown", JSON.stringify(own));
const unsure = [fileOf({}, [COURT_OFFICE_QUESTION]), fileOf({ [COURT_OFFICE_QUESTION]: "I do not know yet" }), fileOf({ [COURT_OFFICE_QUESTION]: "" })].map(courtOfficeOf);
check("\"not sure\" said, typed or emptied: held, not known, no city, no words", unsure.every((o) => o.held && o.notKnown && !o.city && !o.words), JSON.stringify(unsure));
check("no answer: not held", !courtOfficeOf(fileOf({})).held && !courtOfficeOf(null).held);
check("courtCityOf is the owner's city", courtCityOf(fileOf({ [COURT_OFFICE_QUESTION]: "Ottawa" })) === "Ottawa" && courtCityOf(fileOf({ [COURT_OFFICE_QUESTION]: "the one downtown" })) === "");
const withBelongs = { ...fileOf({ [COURT_OFFICE_QUESTION]: "Ottawa" }), readStated: { rightCourtLocation: { value: "Kingston" } } } as unknown as CaseFile;
check("the wrong-place step: the stated belongs-in city", JSON.stringify(stepOfficeOf(withBelongs, WRONG_PLACE_STEP)) === JSON.stringify({ city: "Kingston", belongs: true, willFile: false }));
check("the wrong-place step with no belongs-in city stated: the recorded filed-at office, never nothing", JSON.stringify(stepOfficeOf(fileOf({ [COURT_OFFICE_QUESTION]: "Ottawa" }), WRONG_PLACE_STEP)) === JSON.stringify({ city: "Ottawa", belongs: false, willFile: false }));
check("any other step: the filed-at office, even when a belongs-in city is stated", JSON.stringify(stepOfficeOf(withBelongs, "defendant:served-defence-period-running")) === JSON.stringify({ city: "Ottawa", belongs: false, willFile: false }));

// 1b. The AI is given the court office from the same owner, in the same words (aiContext/courtOffice.ts).
const aiOffice = (file: CaseFile) => caseContextForAi(file).courtOffice;
check("the AI context carries the owner's words and city", JSON.stringify(aiOffice(fileOf({ [COURT_OFFICE_QUESTION]: "the Ottawa courthouse on Elgin" }))) === JSON.stringify({ notKnown: false, words: "Ottawa", city: "Ottawa" }));
check("the AI context: not sure is not known, no answer is nothing", JSON.stringify(aiOffice(fileOf({}, [COURT_OFFICE_QUESTION]))) === JSON.stringify({ notKnown: true }) && aiOffice(fileOf({})) === null);

// 2. Every page's line shows the owner's words.
for (const [name, file, want] of [
  ["a named city", fileOf({ [COURT_OFFICE_QUESTION]: "the Ottawa courthouse on Elgin" }), "Ottawa"],
  ["the person's own words", fileOf({ [COURT_OFFICE_QUESTION]: "the one downtown" }), "The one downtown"],
  ["not sure", fileOf({}, [COURT_OFFICE_QUESTION]), NOT_KNOWN_YET],
] as const) {
  const flow = flowAnswerLines(file).find((line) => line.fact === COURT_OFFICE_QUESTION)?.words;
  const review = reviewLines(file).find((line) => line.fact === COURT_OFFICE_QUESTION)?.words;
  const casePage = heldExtraLines(file).find((line) => line.fact === COURT_OFFICE_QUESTION)?.value;
  check(`${name}: page 2's line and the case page's line show the owner's words ("${want}")`, flow === want && review === want && casePage === want, JSON.stringify({ flow, review, casePage }));
}
check("no answer: no line on any page", !flowAnswerLines(fileOf({})).some((line) => line.fact === COURT_OFFICE_QUESTION));

// 3. The filled forms and the PDF.
// 3a. Every Small Claims form with a court-office box (round of 15 Dec 2026, B1: T2's Form 10A said "not held" while her
// Form 13A filled London from the same case): found by its box names, never a list of forms, so a new map is checked too.
const COURT_BOX = /Small Claims Court/i;
// Not the office's name, address or phone: Form 11.2A's "Small Claims Court location" is filled by hand if it applies.
const NOT_COURT_BOX = /claim number|signature|clerk|seal|issued|date|location/i;
const officeMaps = FORM_MAPS.filter((map) => map.court === "small-claims" && fillForm(map, formContextOf(checkpointOf({}))).some((box) => COURT_BOX.test(box.box) && !NOT_COURT_BOX.test(box.box)));
const notOwned: string[] = [];
for (const map of officeMaps) {
  const court = (answers: Record<string, string>, unknowns: string[] = []) => fillForm(map, formContextOf(checkpointOf(answers, unknowns))).filter((box) => COURT_BOX.test(box.box) && !NOT_COURT_BOX.test(box.box));
  const held = court({ [COURT_OFFICE_QUESTION]: "Ottawa" });
  const name = held.filter((box) => !/address|phone/i.test(box.box));
  const none = court({}, [COURT_OFFICE_QUESTION]);
  if (!name.length || !name.every((box) => box.state === "filled" && box.value === "Ottawa") || held.some((box) => box.state === "blank" && /not (?:held|chosen)/i.test(box.why)) || !none.every((box) => box.state === "blank" && box.why.trim().length > 0)) notOwned.push(`${map.number}: ${JSON.stringify(held.map((box) => [box.box, box.state, "value" in box ? box.value : "why" in box ? box.why : box.what]))}`);
}
check(`every Small Claims form with a court-office box (${officeMaps.length}) fills the owner's words when the office is held, never "not held", and is blank with its reason when none is`, notOwned.length === 0 && officeMaps.some((map) => map.number === "10A") && officeMaps.length >= 20, notOwned.join("\n      "));

// 3b. THE CLAIM NUMBER (round of 15 Dec 2026, B2: T2's papers showed TEST-SC-26-0822 and no form could fill it). The owner
// (caseFile/claimNumber.ts claimNumberOf): either side's answer; "not sure" not known; nothing when not asked.
const NUMBER = "TEST-SC-26-0822";
const numbered = claimNumberOf(fileOf({ [CLAIM_NUMBER_QUESTION]: ` ${NUMBER} ` }));
check("the claim number: the person served's answer is held, in their words", numbered.held && !numbered.notKnown && numbered.words === NUMBER && numbered.question === CLAIM_NUMBER_QUESTION, JSON.stringify(numbered));
const issued = claimNumberOf(fileOf({ [CLAIM_NUMBER_ISSUED_QUESTION]: NUMBER }));
check("the claim number: the person suing's answer is held, under their own question", issued.words === NUMBER && issued.question === CLAIM_NUMBER_ISSUED_QUESTION, JSON.stringify(issued));
const numberUnsure = [fileOf({}, [CLAIM_NUMBER_QUESTION]), fileOf({ [CLAIM_NUMBER_QUESTION]: "I don't know" })].map(claimNumberOf);
check("the claim number: \"not sure\" is held, not known, with no words", numberUnsure.every((n) => n.held && n.notKnown && !n.words), JSON.stringify(numberUnsure));
check("the claim number: no answer is not held", !claimNumberOf(fileOf({})).held && !claimNumberOf(null).held);
const numberLine = flowAnswerLines(fileOf({ [CLAIM_NUMBER_QUESTION]: NUMBER })).find((line) => line.fact === CLAIM_NUMBER_QUESTION);
check("the claim number: page 2's line shows the owner's words under its label", numberLine?.words === NUMBER && numberLine.label === "Claim number", JSON.stringify(numberLine));
// Every Small Claims form with a claim-number box, found by its box names (a new map is checked too). Form 7A is filed before
// the clerk gives a number (O. Reg. 258/98, as the published stage answers quote it), so its boxes stay "For the court office".
const NUMBER_BOX = /claim\s*number|claimNumber\[0\]|claim no\b/i;
const numberMaps = FORM_MAPS.filter((map) => map.court === "small-claims" && map.number !== "7A" && fillForm(map, formContextOf(checkpointOf({}))).some((box) => NUMBER_BOX.test(box.box)));
const numberNotOwned: string[] = [];
for (const map of numberMaps) {
  const boxes = (answers: Record<string, string>, unknowns: string[] = []) => fillForm(map, formContextOf(checkpointOf(answers, unknowns))).filter((box) => NUMBER_BOX.test(box.box));
  const held = boxes({ [CLAIM_NUMBER_QUESTION]: NUMBER });
  const notSure = boxes({}, [CLAIM_NUMBER_QUESTION]);
  if (!held.length || !held.every((box) => box.state === "filled" && box.value === NUMBER)) numberNotOwned.push(`${map.number} held: ${JSON.stringify(held.map((box) => [box.box, box.state, "value" in box ? box.value : "why" in box ? box.why : box.what]))}`);
  if (!notSure.every((box) => box.state === "blank" && box.why.trim().length > 0)) numberNotOwned.push(`${map.number} not sure: ${JSON.stringify(notSure.map((box) => [box.box, box.state]))}`);
}
check(`every Small Claims form with a claim-number box (${numberMaps.length}) fills the case's claim number when it is held, and is blank with a reason when the person is not sure`, numberNotOwned.length === 0 && ["9A", "10A", "13A", "14A", "8A"].every((form) => numberMaps.some((map) => map.number === form)) && numberMaps.length >= 25, numberNotOwned.join("\n      "));
// The reader of a court paper's own words (a suggestion on page 1 only): a court paper's "Claim No." line; never an insurance
// letter's "claim number"; each number once.
const fromClaim = claimNumberIn(`ONTARIO Superior Court of Justice  Plaintiff's Claim  Form 7A  Claim No. ${NUMBER}  London Small Claims Court ... Claim No. ${NUMBER}`);
check("the claim number read from a court paper's own words, once, with the words it was read from", fromClaim.length === 1 && fromClaim[0].value === NUMBER && fromClaim[0].words === `Claim No. ${NUMBER}`, JSON.stringify(fromClaim));
check("a court paper by its saved type is read too", claimNumberIn(`Claim Number: ${NUMBER}`, "court-notice")[0]?.value === NUMBER);
check("an insurance letter's claim number is never offered", claimNumberIn("Northbridge Insurance. Your claim number 88-12345 is being reviewed.", "insurance-document").length === 0 && claimNumberIn("Your claim number 88-12345").length === 0);
// The story's own claim number, read by code for the rules layer (claimNumber.ts withClaimNumberNamed; build spec Appendix A,
// S3): only from a sentence naming a court paper, one number only, and never over a value the facts already hold.
{
  const s3 = "On November 2, 2026, I was handed a Plaintiff's Claim, claim number SC-26-00412, from the Small Claims Court in Hamilton.";
  check("the story's claim number is read from a sentence naming a court paper", withClaimNumberNamed({}, s3).courtFileNumber?.value === "SC-26-00412", JSON.stringify(withClaimNumberNamed({}, s3)));
  check("an insurance claim number in the story is never read", !withClaimNumberNamed({}, "My insurer gave me claim number 88-12345.").courtFileNumber);
  check("two different claim numbers in the story hold none", !withClaimNumberNamed({}, `${s3} The Small Claims Court later wrote claim number SC-26-00999.`).courtFileNumber);
  check("a claim number the facts already hold is kept", withClaimNumberNamed({ courtFileNumber: { value: "SC-1", quote: "q" } }, s3).courtFileNumber?.value === "SC-1");
}
// The exhibit book's cover reads the owner for a Small Claims case (its "Court File No." line).
const exhibitRoute = fs.readFileSync(path.join(process.cwd(), "app/api/workspace/exhibit-book/route.ts"), "utf8");
check("the exhibit book's cover reads the claim number's owner for a Small Claims case", /claimNumberOf\(held\)\.words/.test(exhibitRoute));
for (const map of [FORM_9A, FORM_8A]) {
  const boxes = (answers: Record<string, string>, unknowns: string[] = []) => fillForm(map, formContextOf(checkpointOf(answers, unknowns)));
  const held = boxes({ [COURT_OFFICE_QUESTION]: "Ottawa" }).find((box) => box.box === "Small Claims Court");
  check(`Form ${map.number}: the court box holds the owner's words when the record holds the office`, held?.state === "filled" && held.value === "Ottawa", JSON.stringify(held));
  const details = boxes({ [COURT_OFFICE_QUESTION]: "Ottawa" }).filter((box) => /^Small Claims Court (?:Address|address|Phone number|phone number)$/.test(box.box));
  // Filled from the courts' own page since Part 4.6 (mapHelpers.ts courtOfficeDetailBoxes), or blank with a reason that is
  // never "not held": the property, not the box's state (a check pinned "blank" and called the filling a failure).
  check(`Form ${map.number}: with the office held, no court box says it is not held`, details.length === 2 && details.every((box) => box.state === "filled" || (box.state === "blank" && !/not held/i.test(box.why))), JSON.stringify(details));
  const none = boxes({}, [COURT_OFFICE_QUESTION]).filter((box) => /^Small Claims Court/.test(box.box));
  check(`Form ${map.number}: with no office held, the court boxes are blank with the reason`, none.length === 3 && none.every((box) => box.state === "blank" && /not held/i.test(box.why)), JSON.stringify(none));
}

async function pdfChecks() {
  // The route builds its database client when loaded: placeholders, never a real key (no request is made here).
  process.env.NEXT_PUBLIC_SUPABASE_URL ||= "http://127.0.0.1:9";
  process.env.SUPABASE_SERVICE_ROLE_KEY ||= "placeholder-not-a-key";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= "placeholder-not-a-key";
  const { getCaseValues } = (await import("../../app/api/generate-form/route")) as unknown as { getCaseValues: (master: unknown, court: string) => { courtLocation: string } };
  const master = (answers: Record<string, string>, unknowns: string[] = []) => ({ courtPath: "small-claims", intakeCheckpoint: checkpointOf(answers, unknowns), intakeData: { extra: { city: "Mississauga", yourCity: "Mississauga" } } });
  check("the PDF's court location is the owner's words", getCaseValues(master({ [COURT_OFFICE_QUESTION]: "the Ottawa courthouse on Elgin" }), "small-claims").courtLocation === "Ottawa");
  const none = getCaseValues(master({}, [COURT_OFFICE_QUESTION]), "small-claims").courtLocation;
  check("the PDF never prints the city where the person lives as the court", none === "", JSON.stringify(none));
  const civil = getCaseValues({ courtPath: "civil", intakeData: { extra: { city: "Mississauga" } } }, "civil").courtLocation;
  check("civil too: the home city is never the court location", !/Mississauga/.test(civil), JSON.stringify(civil));
}

// 4. THE GUARD.
function walk(dir: string): string[] {
  return fs.readdirSync(path.join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return /node_modules|\.next/.test(entry.name) ? [] : walk(rel);
    return /\.(?:ts|tsx)$/.test(entry.name) ? [rel] : [];
  });
}
const stripComments = (source: string) => source.split("\n").filter((line) => !/^\s*(?:\/\/|\*|\/\*|\{\/\*)/.test(line)).join("\n");
/**
 * WHAT THE GUARD CATCHES. A "site" is one place outside the owner (caseFile/courtCity.ts) that reads, picks or shows the court
 * office its own way. Five shapes, on code with comment lines removed:
 *   A. the office answer read straight from the answers: `answers?.["sc-court-office"]`, `answers[COURT_OFFICE_QUESTION]`;
 *   B. the reading's stated office read straight: `.courtLocation?.value`, `rightCourtLocation?.value`, `readStated.courtLocation`;
 *   C. the office picked by step outside the owner: `WRONG_PLACE_STEP` or `rightCourtCityOf(` (stepOfficeOf is the one choice);
 *   D. the next-step card drawn with no court office: a `<NextStepPractical` element with no `courtCity=` (it then says "not
 *      recorded here yet" whatever the case holds);
 *   E. a court location worked out from the person's city: `courtLocation:` followed within 200 characters by `.city` or a
 *      deepPick of "city" (a PDF box-name alias list that holds the word "city" is not a reading).
 * NOT caught: a copy kept under another key name, the office written into a prompt in words of its own, a card drawn through
 * another component. Those are the places list's rows; a reviewer re-runs its searches.
 */
const PATTERNS: [string, RegExp][] = [
  ["A", /answers\??\.?\[\s*(?:["'`]sc-court-office["'`]|COURT_OFFICE_QUESTION)\s*\]/g],
  ["B", /\b(?:rightCourtLocation|readStated\??\.courtLocation|courtLocation\??\.value)\b/g],
  ["C", /\bWRONG_PLACE_STEP\b|\brightCourtCityOf\(/g],
  ["D", /<NextStepPractical\b(?:[^>]|=>)*?\/>/g],
  ["E", /courtLocation\s*:[\s\S]{0,200}?(?:\.city\b|deepPick\([^)]*["']city["'])/g],
];
function sitesOf(source: string): string[] {
  const text = stripComments(source);
  const sites: string[] = [];
  for (const [shape, pattern] of PATTERNS) {
    for (const m of text.matchAll(pattern)) {
      if (shape === "D" && /\bcourtCity=/.test(m[0])) continue;
      if (shape === "C" && /^\s*import\b/.test(text.slice(text.lastIndexOf("\n", m.index ?? 0) + 1, (m.index ?? 0) + 1))) continue;
      sites.push(`${shape} ${m[0].replace(/\s+/g, " ").slice(0, 70)}`);
    }
  }
  return sites;
}
const OWNER = "src/lib/case-system/caseFile/courtCity.ts";
/** Files that still have sites: the count and why. May only shrink. */
const DECLARED: Record<string, { count: number; why: string }> = {
  "src/lib/case-system/caseFile/readingStated.ts": { count: 4, why: "the AI reading's fact list asks for the stated office (courtLocation, rightCourtLocation) and keeps it only as a saved city in its quote: the owner's input, not a reading of it" },
};
const found = new Map<string, string[]>();
for (const file of ["app", "src"].flatMap(walk)) {
  if (file === OWNER) continue;
  const sites = sitesOf(fs.readFileSync(path.join(process.cwd(), file), "utf8"));
  if (sites.length) found.set(file, sites);
}
const undeclared = [...found.keys()].filter((file) => !(file in DECLARED));
check("no file outside the owner reads, picks or shows the court office its own way (a new copy fails)", undeclared.length === 0, undeclared.map((file) => `${file}: ${found.get(file)!.join(" | ")}`).join("\n      "));
const stale = Object.entries(DECLARED).filter(([file, entry]) => (found.get(file)?.length ?? 0) !== entry.count).map(([file, entry]) => `${file}: declared ${entry.count}, found ${found.get(file)?.length ?? 0} (${(found.get(file) ?? []).join(" | ")})`);
check("every declared file still has exactly its declared sites (a moved one is deleted from the list)", stale.length === 0, stale.join("\n      "));
const PLANTS: [string, string][] = [
  ["A", 'const office = file.answers?.["sc-court-office"];'],
  ["A", "const office = record.answers[COURT_OFFICE_QUESTION];"],
  ["B", "const belongs = file.readStated?.rightCourtLocation?.value;"],
  ["C", "const city = stepId === WRONG_PLACE_STEP ? a : b;"],
  ["D", '<NextStepPractical stepId={stepId} court={court} city={city} />'],
  ["E", "courtLocation: extra.courtLocation || extra.city,"],
];
const missed = PLANTS.filter(([shape, snippet]) => !sitesOf(snippet).some((site) => site.startsWith(`${shape} `)));
check("self-test: a planted copy of each shape (A to E) is found", missed.length === 0, missed.map(([shape, snippet]) => `${shape}: ${snippet}`).join("; "));
check("self-test: a card given the court office is clean", sitesOf("<NextStepPractical stepId={s} courtCity={courtCityOf(file)} />").length === 0);

// 5. THE ONE COUNT, from the places list's table.
const LIST = "docs/status/places/fix-court-office-one-owner.md";
const ROWS = 30;
const stateCounts = (text: string) => {
  const counts: Record<string, number> = {};
  const seen = new Set<number>();
  for (const line of text.split("\n")) {
    const row = /^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|/.exec(line);
    if (!row) continue;
    const n = Number(row[1]);
    if (seen.has(n)) { counts["DUPLICATE ROW"] = (counts["DUPLICATE ROW"] ?? 0) + 1; continue; }
    seen.add(n);
    const state = row[2].startsWith("STILL OWN-WAY") ? "STILL OWN-WAY" : row[2].startsWith("MOVED") ? "MOVED" : row[2].startsWith("through the owner") ? "through the owner" : `UNKNOWN STATE: ${row[2]}`;
    counts[state] = (counts[state] ?? 0) + 1;
  }
  return { counts, rows: seen.size, complete: Array.from({ length: ROWS }, (_, i) => i + 1).every((n) => seen.has(n)) };
};
const mine = stateCounts(fs.readFileSync(path.join(process.cwd(), LIST), "utf8"));
const ownWay = mine.counts["STILL OWN-WAY"] ?? 0;
console.log(`OWN-WAY PLACES: ${ownWay} of ${ROWS} (through the owner ${mine.counts["through the owner"] ?? 0}, moved ${mine.counts["MOVED"] ?? 0}; from ${LIST})`);
check(`the places list accounts for every one of the ${ROWS} rows once, in a known state`, mine.rows === ROWS && mine.complete && !Object.keys(mine.counts).some((k) => /^(UNKNOWN|DUPLICATE)/.test(k)), JSON.stringify(mine.counts));
check("self-test: a table with a duplicated row or an unknown state fails", (() => { const bad = stateCounts("| 1 | STILL OWN-WAY | a |\n| 1 | MOVED | b |\n| 2 | maybe | c |"); return Object.keys(bad.counts).some((k) => /^DUPLICATE/.test(k)) && Object.keys(bad.counts).some((k) => /^UNKNOWN/.test(k)); })());
const base = (() => { try { return stateCounts(execFileSync("git", ["show", `origin/main:${LIST}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { return null; } })();
if (base && base.rows === ROWS) check(`the own-way count may only shrink (origin/main: ${base.counts["STILL OWN-WAY"] ?? 0}, here: ${ownWay})`, ownWay <= (base.counts["STILL OWN-WAY"] ?? 0));
else console.log("note: origin/main has no table of this size to compare with: the shrink-only check on the count is skipped");

pdfChecks().then(() => {
  if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
  console.log("PASS the court office has one owner: read once, the same words on every page, form and PDF, and no new copy");
}).catch((error) => { console.log(`FAIL  ${error instanceof Error ? error.stack : String(error)}`); process.exit(1); });
