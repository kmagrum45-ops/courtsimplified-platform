/**
 * "ADD …" NAMES ONLY WHAT IS MISSING (site owner's fix list of 22 Dec 2026, item 10; places list
 * docs/status/places/fix-add-only-missing.md). T5's page 1 showed the other side's phone and email from the story and,
 * under them, "Add a phone number or email (if you have them)".
 *
 * What it asserts, with no network:
 *   1. parties/partyMore.ts missingForLink: a detail held (detailStatus "known") or given by the story is not missing;
 *      phone and email both held, both from the story, or one of each: nothing is missing;
 *   2. flowCopy.ts PARTY_MORE_LINKS.contact names only the missing details ("Add an email (if you have one)"), and nothing
 *      when nothing is missing;
 *   3. the Parties step draws a group's link only through missingForLink, and its words only from what it gives.
 *
 * WHAT FAILURE THIS CATCHES: an "Add …" link offering a detail the screen already shows, the person's own or the story's.
 *
 * Run: npm run test:add-only-missing
 */
import fs from "node:fs";
import path from "node:path";
import { missingForLink } from "../../src/lib/case-system/parties/partyMore";
import { PARTY_MORE_LINKS } from "../../src/lib/case-system/copy/flowCopy";
import type { Party, PartyDetail } from "../../src/lib/case-system/parties/parties";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

const CONTACT: PartyDetail[] = ["phone", "email"];
const company = (details: Partial<Record<PartyDetail, string>>): Party => ({ id: "o1", side: "other", kind: "company", details: { companyName: "TEST Capital Towing Ltd.", ...details }, unsure: [] });

// 1. What is missing.
check("1. phone and email both held: nothing missing", missingForLink(company({ phone: "613-555-0100", email: "desk@example.com" }), CONTACT, []).length === 0);
check("1. phone and email both from the story: nothing missing", missingForLink(company({}), CONTACT, ["phone", "email"]).length === 0);
check("1. one held, one from the story: nothing missing", missingForLink(company({ phone: "613-555-0100" }), CONTACT, ["email"]).length === 0);
check("1. phone held, no email anywhere: the email alone is missing", JSON.stringify(missingForLink(company({ phone: "613-555-0100" }), CONTACT, [])) === JSON.stringify(["email"]));
check("1. a detail the person said they are not sure of is still missing (the link may offer it)", missingForLink({ ...company({}), unsure: ["phone"] }, CONTACT, []).includes("phone"));

// 2. The words.
check("2. nothing missing: no words", PARTY_MORE_LINKS.contact([]) === "");
check("2. the email alone", PARTY_MORE_LINKS.contact(["email"]) === "Add an email (if you have one)", PARTY_MORE_LINKS.contact(["email"]));
check("2. the phone alone", PARTY_MORE_LINKS.contact(["phone"]) === "Add a phone number (if you have one)", PARTY_MORE_LINKS.contact(["phone"]));
check("2. the approved words of 15 Dec when the same details are missing", PARTY_MORE_LINKS.contact(["phone", "email"]) === "Add a phone number or email (if you have them)" && PARTY_MORE_LINKS.contact(["secondName", "phone", "email"]) === "Add a phone number, email or second name (if you have them)" && PARTY_MORE_LINKS.contact(["secondName"]) === "Add a second name (if you have one)");

// 3. The screen.
const step = fs.readFileSync(path.join(process.cwd(), "app/_components/PartiesStep.tsx"), "utf8");
check("3. the Parties step hides a group's link when nothing of it is missing", /groupOpen\(group\) \|\| !linkMissing\(group\)\.length/.test(step) && /const linkMissing = \(group: OptionalGroup\) => missingForLink\(/.test(step));
check("3. its story values count: the party's offers are passed as given by the story", /const fromStory = own\.flatMap\(\(offer\) => Object\.keys\(boxesOfOffer\(offer\)\)\)/.test(step));
check("3. the contact link's words are only the missing details", /PARTY_MORE_LINKS\.contact\(linkMissing\(group\)\)/.test(step) && !/PARTY_MORE_LINKS\[group\]/.test(step));

console.log(failed ? `\n${failed} check(s) failed` : "\nAll add-only-missing checks passed");
process.exit(failed ? 1 : 0);
