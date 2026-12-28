/**
 * THE CASE FILE LISTS EVERY PARTY'S DETAILS AND THE COURT OFFICE'S ADDRESS, AND PRINTS THE COMMUNICATION LOG AS ITS OWN SECTION
 * (site owner, round of 18 Dec 2026, E7: "Case file: court office address, every party's phone and email, the business name,
 * Stoneline's details, and a Communication log section"), checked without a browser.
 *
 * What it checks:
 *   1. heldExtraLines (storyLines.ts), the lines the case page, the Forms tab and the Case file draw, for a made-up case
 *      file holding each detail: the court office's address (from the courts' own list) under the court office; the other
 *      party's phone and email; the someone else of the person's own claim, by name, with their address, phone and email
 *      under "Who your own claim is against"; the person's own phone and email (unchanged).
 *   2. None of those lines when nothing is held: no office named, no other party, the own claim against the other side.
 *   3. One owner for the office's address: heldSmallClaimsOffice (courtCity.ts), read by the forms' court office boxes
 *      (mapHelpers.ts) too, with no other reading of an office from the court office answer.
 *   4. The lines are not on page 2: flowAnswerLines (which page 2's review reads) has none of them.
 *   5. The Case file page prints "Steps you recorded" with events only and a Communication log section of its own, in the
 *      log's own name (COMMUNICATION_LOG_NAME).
 *   6. While its records load, the page says "Preparing your case file…" (caseWords.ts CASE_FILE_PREPARING) in each
 *      section, never "Nothing recorded yet." or "No documents saved yet." (round "BIG TEST 1" of 19 Dec 2026, 8b).
 *   7. Two or more on the other side (the owner, 28 Dec 2026, items 4 to 6; live L-1): page 2 and the case page show each
 *      one's phone, and the person's business name, by name (otherPartyContactLines), and each address once, on "Their
 *      address" under each name (heldOtherAddresses), never again as "Address of ..."; one other party keeps "Their phone
 *      number" (negative control: T1).
 * What failure it exists to catch: a detail the person typed (T2's Stoneline phone and email, Grace's phone) shown on no
 * page, or the court office named with no address, as in the owner's Chrome test of 18 Dec 2026.
 */
import fs from "node:fs";
import { emptyCaseFile, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { flowAnswerLines } from "../../src/lib/case-system/caseFile/flowAnswers";
import { heldExtraLines, heldOtherAddresses } from "../../src/lib/case-system/caseFile/storyLines";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import { pageTwoParties } from "../../src/lib/case-system/flow/pageTwoParties";
import { partiesToConfirmOf } from "../../src/lib/case-system/parties/otherPartySuggestion";
import { COURT_OFFICE_QUESTION, SMALL_CLAIMS_OFFICES, heldSmallClaimsOffice } from "../../src/lib/case-system/caseFile/courtCity";
import { CASE_FILE_DETAIL_LABELS } from "../../src/lib/case-system/copy/flowCopy";
import { CASE_FILE_PREPARING } from "../../src/lib/case-system/copy/caseWords";
import { OWN_CLAIM_PARTY_ID, ownClaimChoice } from "../../src/lib/case-system/forms/maps/form10A";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? `\n     ${detail}` : ""}`);
  if (!ok) failures += 1;
};

const office = SMALL_CLAIMS_OFFICES.find((each) => each.address.length) ?? SMALL_CLAIMS_OFFICES[0];
const STONELINE = "TEST Stoneline Concrete Ltd.";
function made(withDetails: boolean): CaseFile {
  const file = emptyCaseFile();
  file.parties = {
    recorded: true,
    list: [
      { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Dana", lastName: "Ruiz", phone: "519-555-0101", email: "dana@example.test" }, unsure: [] },
      { id: "p1", side: "other", kind: "person", details: { firstName: "Grace", lastName: "Whitfield", street: "17 Oakridge Crescent", city: "London", ...(withDetails ? { phone: "519-555-0199", email: "grace@example.test" } : {}) }, unsure: [] },
    ],
  } as CaseFile["parties"];
  file.otherParty = { state: "answered", value: "Grace Whitfield", confirmed: true } as CaseFile["otherParty"];
  file.answers = withDetails
    ? {
        [COURT_OFFICE_QUESTION]: office.city,
        "sc-own-claim-against": ownClaimChoice("someone-else"),
        [`${OWN_CLAIM_PARTY_ID}kind`]: "company",
        [`${OWN_CLAIM_PARTY_ID}companyName`]: STONELINE,
        [`${OWN_CLAIM_PARTY_ID}street`]: "9 Quarry Road",
        [`${OWN_CLAIM_PARTY_ID}city`]: "London",
        [`${OWN_CLAIM_PARTY_ID}province`]: "ON",
        [`${OWN_CLAIM_PARTY_ID}postalCode`]: "N6A 1A1",
        [`${OWN_CLAIM_PARTY_ID}phone`]: "519-555-0150",
        [`${OWN_CLAIM_PARTY_ID}email`]: "office@stoneline.example.test",
      }
    : { "sc-own-claim-against": ownClaimChoice("other-party") };
  return file;
}

// 1. Every detail held.
const lines = heldExtraLines(made(true));
const valueOf = (label: string) => lines.find((line) => line.label === label)?.value ?? "";
const order = lines.map((line) => line.fact);
check("1. the court office's address, from the courts' own list", valueOf(CASE_FILE_DETAIL_LABELS.officeAddress) === office.address.join(", "), JSON.stringify(lines.filter((line) => /office/i.test(line.fact))));
check("1. the address is right under the court office line", order.indexOf("court-office:address") === order.indexOf(COURT_OFFICE_QUESTION) + 1, order.join(", "));
check("1. the other party's phone", valueOf(CASE_FILE_DETAIL_LABELS.otherPartyPhone) === "519-555-0199");
check("1. the other party's email", valueOf(CASE_FILE_DETAIL_LABELS.otherPartyEmail) === "grace@example.test");
check("1. the own claim's party's address, by name", valueOf(CASE_FILE_DETAIL_LABELS.ownClaimPartyAddress(STONELINE)) === "9 Quarry Road, London ON, N6A 1A1", JSON.stringify(lines.filter((line) => line.fact.startsWith("ownClaimParty"))));
check("1. the own claim's party's phone and email", valueOf(CASE_FILE_DETAIL_LABELS.ownClaimPartyPhone(STONELINE)) === "519-555-0150" && valueOf(CASE_FILE_DETAIL_LABELS.ownClaimPartyEmail(STONELINE)) === "office@stoneline.example.test");
check("1. the own claim's party's details follow \"Who your own claim is against\"", order.indexOf("ownClaimParty:address") === order.indexOf("sc-own-claim-against") + 1, order.join(", "));
check("1. the person's own phone and email (unchanged)", lines.some((line) => line.fact === "you:phone" && line.value === "519-555-0101") && lines.some((line) => line.fact === "you:email" && line.value === "dana@example.test"));

// 2. Nothing held.
const none = heldExtraLines(made(false)).map((line) => line.fact);
check("2. no office address, other party contact or own-claim party lines when none is held", !none.some((fact) => /^(court-office:address|otherParty:(phone|email)|ownClaimParty:)/.test(fact)), none.join(", "));

// 3. One owner for the office.
check("3. heldSmallClaimsOffice reads the office named by the court office answer", heldSmallClaimsOffice(made(true))?.slug === office.slug && heldSmallClaimsOffice(made(false)) === null);
const helpers = fs.readFileSync("src/lib/case-system/forms/mapHelpers.ts", "utf8");
check("3. the forms' court office boxes read the same owner", /heldSmallClaimsOffice\(ctx\.file\)/.test(helpers) && !/smallClaimsOfficeOf\(/.test(helpers));

// 4. Not on page 2.
const pageTwo = flowAnswerLines(made(true)).map((line) => line.fact);
check("4. page 2's answer lines hold none of them", !pageTwo.some((fact) => /^(court-office:address|otherParty:|ownClaimParty:)/.test(fact)), pageTwo.join(", "));

// 5. The Case file page.
const page = fs.readFileSync("app/cases/[id]/case-file/page.tsx", "utf8");
check("5. the Case file page has a Communication log section in the log's own name", /<FileSection title=\{COMMUNICATION_LOG_NAME\}>/.test(page) && /data-testid="case-file-communication-log"/.test(page));
check("5. \"Steps you recorded\" lists the events that are not contacts; the log section lists the contacts (each event once)", /events\.filter\(\(event\) => !event\.contact_direction\)/.test(page) && /communications\.map\(\(entry\) =>/.test(page));

// 6. While loading (round "BIG TEST 1", 8b). Every empty-section line on the page ("Nothing recorded yet.", "No documents
//    saved yet.") is drawn only once the records have loaded; before that, the one loading line. A new empty line drawn
//    without `loaded` fails here, so the page can never say "Nothing recorded yet" while it is still fetching.
const emptyLines = [...page.matchAll(/"(Nothing recorded yet\.|No documents saved yet\.)"|>\s*(Nothing recorded yet\.|No documents saved yet\.)\s*</g)];
const gated = [...page.matchAll(/\{loaded \? "(Nothing recorded yet\.|No documents saved yet\.)" : CASE_FILE_PREPARING\}/g)];
check("6. every empty-section line waits for the records to load, showing CASE_FILE_PREPARING before", emptyLines.length > 0 && emptyLines.length === gated.length, `${emptyLines.length} empty lines, ${gated.length} gated`);
check("6. the loading words are the owner's, held once", CASE_FILE_PREPARING === "Preparing your case file…" && /import \{ CASE_FILE_PREPARING \}/.test(page));

// 7. Two or more on the other side (items 4 to 6 of 28 Dec 2026), on L-1's saved case as the browser saves it.
const builtOf = (id: string) => {
  const story = savedStories().find((each) => each.id === id);
  if (!story) throw new Error(`${id} is not saved`);
  return buildSavedCase(story, story.readings[0] ?? null);
};
const l1 = builtOf("L-1");
const two = pageTwoParties(l1.pageTwo, partiesToConfirmOf(l1.pageTwo, l1.checkpoint.sections as Record<string, unknown>, true, "small-claims"));
const pageTwoText = two.contactLines.map((line) => `${line.label}: ${line.value}`);
check("7. page 2 shows each defendant's phone, by name (item 4)", pageTwoText.includes("Phone number of TEST Mike Doyle: 613-555-0193") && pageTwoText.includes("Phone number of TEST Brightline Renovations: 613-555-0193"), JSON.stringify(pageTwoText));
check("7. page 2 shows Mike's business name under his name (item 6)", pageTwoText.includes("Business name or other name of TEST Mike Doyle: TEST Brightline Renovations"), JSON.stringify(pageTwoText));
const caseLines = heldExtraLines(l1.shown).map((line) => `${line.label}: ${line.value}`);
const addresses = heldOtherAddresses(l1.shown);
check("7. the case page shows Mike's business name and each phone, by name (items 4 and 6)", caseLines.includes("Business name or other name of TEST Mike Doyle: TEST Brightline Renovations") && caseLines.includes("Phone number of TEST Brightline Renovations: 613-555-0193"), JSON.stringify(caseLines.filter((line) => /Mike|Brightline/.test(line))));
check("7. each defendant's address once, on \"Their address\" under their name, never again as \"Address of ...\" (item 5)", addresses.length === 2 && addresses.every((one) => one.name && one.line.startsWith("310 TEST Industrial Avenue")) && !caseLines.some((line) => line.includes("310 TEST Industrial Avenue")), JSON.stringify({ addresses, lines: caseLines.filter((line) => line.includes("310 TEST")) }));
const t1 = builtOf("T1");
const t1Lines = heldExtraLines(t1.shown);
check("7. NEGATIVE CONTROL: one other party keeps \"Their address\" alone and \"Their phone number\" (T1)", heldOtherAddresses(t1.shown).every((one) => one.name === null) && !t1Lines.some((line) => /^party:/.test(line.fact) && t1.shown.parties.list.find((party) => line.fact.includes(party.id))?.side === "other"), JSON.stringify(t1Lines.map((line) => line.label)));

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe case file lists every party's details and the court office's address, and prints the Communication log on its own.");
