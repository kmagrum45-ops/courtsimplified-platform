/**
 * THE SMALL CLAIMS FEES PAGE AGREES WITH THE ONE FEE LIST (site owner, 2 Dec 2026, monthly change watch: "compare every
 * dollar amount on it with the one fee list, and report any difference as a change"; scripts/rules/compareFeesPage.ts).
 *
 * What it asserts, with no network:
 *   1. every Small Claims fee of the fee list (nextStepPractical.ts FEES, from O. Reg. 332/16) is found on the saved
 *      ontario.ca fees page (docs/sources/corpus/ontario-fees-small-claims.txt) with the same amount. When the fees change,
 *      the saved page and the fee list are updated together, and this holds again;
 *   2. self-test: one amount changed on a copy of the page is reported as "changed", and "FEES CHANGED" is in the report;
 *   3. self-test: a fee whose row is gone from the page is reported as "not found", never as the same;
 *   4. the monthly change watch runs the comparison on the live page and counts a difference as a change (its issue).
 *
 * WHAT FAILURE THIS CATCHES: the fees changing on the page (the Consumer Price Index adjustment from January 1, 2027, O. Reg.
 * 332/16 s. 4) while the regulation's text, which rules:check watches, stays the same; and the comparison silently matching
 * nothing.
 *
 * Run: npm run test:fees-page
 */
import fs from "node:fs";
import { compareFees, feesAsOfDay, FEES_PAGE_SAVED, reportOf } from "../rules/compareFeesPage";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

const page = fs.readFileSync(FEES_PAGE_SAVED, "utf8");
// The page as saved is compared with the fees of the day it was saved (manifest.json), so January 1, 2027 does not turn a
// page read before it into a difference; the monthly watch (--fetch) compares the live page with today's fees.
const manifest = JSON.parse(fs.readFileSync("docs/sources/corpus/manifest.json", "utf8")) as { entries: { id: string; retrievedAt: string }[] };
const savedDay = manifest.entries.find((entry) => entry.id === "ontario-fees-small-claims")?.retrievedAt.slice(0, 10);
const saved = compareFees(page, feesAsOfDay(savedDay));
const notSame = saved.compared.filter((row) => row.status !== "same");
check(`1. every Small Claims fee of the list (${saved.compared.length}) is on the fees page saved ${savedDay} with the amount of that day`, Boolean(savedDay) && saved.compared.length >= 5 && notSame.length === 0, notSame.map((row) => `${row.fee}: ${row.status} (list $${row.listAmount}, page ${row.pageAmount ?? "-"})`).join("; "));

const raised = page.replace(/(Filing of a defence\t\s*)\$77/, (_whole, label: string) => `${label}$80`);
const afterRaise = compareFees(raised, feesAsOfDay(savedDay));
check("2. self-test: the defence fee changed on the page is reported as changed", raised !== page && afterRaise.compared.some((row) => row.fee === "sc-defence" && row.status === "changed" && row.pageAmount === 80), JSON.stringify(afterRaise.compared.find((row) => row.fee === "sc-defence")));
check("2. self-test: the report says FEES CHANGED", /FEES CHANGED: 1/.test(reportOf(afterRaise, "test")));

const gone = page.split(/\r?\n/).filter((line) => !/^\s*Filing of a defence\t/.test(line)).join("\n");
check("3. self-test: a fee whose row is gone is reported as not found", compareFees(gone, feesAsOfDay(savedDay)).compared.some((row) => row.fee === "sc-defence" && row.status === "not found"));

const watch = fs.readFileSync(".github/workflows/courtsimplified-change-watch.yml", "utf8");
check("4. the monthly change watch compares the live page and counts a difference as a change", /compareFeesPage\.ts --fetch/.test(watch) && /FEES CHANGED/.test(watch) && /fees-compare\.md/.test(watch));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nThe Small Claims fees page agrees with the fee list: every check passed.");
