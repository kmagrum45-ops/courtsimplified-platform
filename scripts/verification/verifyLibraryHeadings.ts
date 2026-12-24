/**
 * LIBRARY TEXT UNDER THE RIGHT HEADING (site owner's fix list of 22 Dec 2026, item 11; places list
 * docs/status/places/fix-library-under-right-heading.md). T5's run 50957001914 showed "The amount claimed reflects the
 * overcharge or repair loss" explained with "Small Claims Court's jurisdiction covers claims for money, up to $50,000".
 *
 * What it asserts, with no network, over every entry of the three catalogues (Small Claims, Civil, Family: elements and
 * considerations):
 *   1. an explanation that is the court's monetary limit alone (the guide's "can handle any action for the payment of
 *      money ..." or "jurisdiction covers claims for money", with nothing on how the amount is worked out) explains only
 *      a heading about the limit or the court's jurisdiction (beside the guide's "calculate and explain" words, under an
 *      amount heading, the limit is on point: about 90 entries carry both);
 *   2. every "the amount claimed reflects ..." heading is explained by how the amount is worked out (its text speaks of
 *      calculating or explaining the amount), never by the limit alone.
 *
 * WHAT FAILURE THIS CATCHES: an explanation copied under a heading it does not answer, the way the limit sentence was
 * pasted under four amount elements.
 *
 * Run: npm run test:library-headings
 */
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { CIVIL_CLAIM_TYPES } from "../../src/lib/case-system/intake/civilClaimTypes";
import { FAMILY_MATTER_TYPES } from "../../src/lib/case-system/intake/familyMatterTypes";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

type Entry = { where: string; name: string; text: string };
const entries: Entry[] = [...CLAIM_TYPES, ...CIVIL_CLAIM_TYPES, ...FAMILY_MATTER_TYPES].flatMap((kind) => [
  ...kind.plaintiffElements.map((item) => ({ where: `${kind.id}/${item.id}`, name: item.name, text: item.plainExplanation })),
  ...(kind.defendantConsiderations ?? []).map((item) => ({ where: `${kind.id}/${item.id}`, name: item.name, text: item.plainExplanation })),
]);
check("the three catalogues are read (over 1,000 entries)", entries.length > 1000, String(entries.length));

const LIMIT = /can handle any action for the payment of money|jurisdiction covers claims for money/i;
const ABOUT_LIMIT = /jurisdiction|limit|\$50,000|which court/i;
// How the amount or value is worked out: the guide's "calculate and explain", or the entry's own "how that value was worked out" /
// "what each item is worth" (the limit's "value of all goods" words then speak to that value).
const HOW_WORKED_OUT = /calculate|explain the amount|how it is calculated|worked out|is worth/i;
const limitAlone = (entry: Entry) => LIMIT.test(entry.text) && !HOW_WORKED_OUT.test(entry.text);
const misplaced = entries.filter((entry) => limitAlone(entry) && !ABOUT_LIMIT.test(entry.name));
check("1 the monetary limit alone explains only a heading about the limit", misplaced.length === 0, misplaced.map((entry) => `${entry.where} "${entry.name}"`).join("; "));
const self = [{ where: "self-test", name: "The amount claimed reflects the loss", text: "Small Claims Court's jurisdiction covers claims for money, up to $50,000." }];
check("1 self-test: the T5 entry as it was is caught", self.filter((entry) => limitAlone(entry) && !ABOUT_LIMIT.test(entry.name)).length === 1);

const amountHeadings = entries.filter((entry) => /^the amount claimed reflects/i.test(entry.name));
const unexplained = amountHeadings.filter((entry) => !HOW_WORKED_OUT.test(entry.text));
check(`2 every "the amount claimed reflects ..." heading is explained by how the amount is worked out (${amountHeadings.length})`, amountHeadings.length > 0 && unexplained.length === 0, unexplained.map((entry) => entry.where).join(", "));

if (failed) { console.log(`${failed} check(s) failed.`); process.exit(1); }
console.log("PASS library text sits under the heading it answers");
