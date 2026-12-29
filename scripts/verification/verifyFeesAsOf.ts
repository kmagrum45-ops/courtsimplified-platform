/**
 * FEES AS OF A DATE, AND THE 2027 FEE CHANGE (site owner, 2 Dec 2026: "Court fees change on January 1, 2027 ... add a test
 * that fails on or after 1 January 2027 until the fee list has been checked against the current fee regulation and the
 * date of that check is recorded in it, and show 'fees as of [date]' on page 2").
 *
 * What it asserts, with no browser, model, database or network:
 *   1. every fee of the one fee owner (courtFees.ts), on each day its amounts can differ (feeDays), has a saved date for
 *      its source, so page 2 can always say "Fees as of [date]" (feesAsOf), and that date is the oldest saved date among
 *      the fees shown;
 *   2. THE FEE CHANGE: on or after each Small Claims indexation day (from January 1, 2027 the first is January 1, 2030, then
 *      every third January 1: O. Reg. 332/16 s. 4 (1) as O. Reg. 409/26 s. 4 amends it; law map sc.fees.indexation; the new
 *      fees of January 1, 2027 are set by O. Reg. 409/26 itself and are in courtFees.ts), the fee regulation's saved date (SOURCE_SAVED_ON, the manifest's date,
 *      which test:next-step-practical keeps equal to the saved file's) is on or after that day. It FAILS from January 1,
 *      2030 until the regulation is saved again (npm run rules:check) and every fee's quote is matched to it again
 *      (test:next-step-practical). Toronto's date is used;
 *   3. self-tests of 2 on made-up days: a check made before the change day fails after it; one made on or after it passes;
 *      before the first change day nothing is due; 2030 is the next change day after 2027;
 *   4. the law map entry the dates come from exists and expects the regulation's "Beginning on January 1, 2027";
 *   5. the card shows the date (NextStepPractical.tsx renders feesAsOf with the "Fees as of" text by id).
 *
 * WHAT FAILURE THIS CATCHES: the site showing 2026 fees after the January 2027 change, with nothing saying the fees might
 * be out of date.
 *
 * Run: npm run test:fees-as-of
 */
import fs from "node:fs";
import { CARD_TEXT, SC_FEE_INDEXATION_SOURCE, SOURCE_SAVED_ON, feesAsOf, latestScFeeIndexation } from "../../src/lib/content-library/nextStepPractical";
import { FEE_ITEMS, feeDays, feesOn } from "../../src/lib/content-library/courtFees";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

// 1. On each day the fees can differ.
for (const day of feeDays()) {
  const fees = feesOn(FEE_ITEMS.map((item) => item.id), day);
  const undated = fees.filter((fee) => !SOURCE_SAVED_ON[fee.cite.sourceId] || (fee.changes && !SOURCE_SAVED_ON[fee.changes.cite.sourceId]));
  check(`1. ${day}: every fee (${fees.length}) has its source's saved date`, fees.length === FEE_ITEMS.length && undated.length === 0, undated.map((fee) => fee.id).join(", "));
  const oldest = [...fees.map((fee) => SOURCE_SAVED_ON[fee.cite.sourceId] as string)].sort()[0];
  check(`1. ${day}: the date shown is the oldest saved date of the fees shown`, feesAsOf(fees) === oldest, `${feesAsOf(fees)} vs ${oldest}`);
}
check("1. no fees, no date", feesAsOf([]) === null);

// 2. Toronto's date today.
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const due = (on: string, checkedOn: string | undefined) => {
  const change = latestScFeeIndexation(on);
  return change === null || (checkedOn !== undefined && checkedOn >= change);
};
const checkedOn = SOURCE_SAVED_ON[SC_FEE_INDEXATION_SOURCE];
const change = latestScFeeIndexation(today);
check(
  `2. the Small Claims fee list was checked after the latest fee change (today ${today}; change day ${change ?? "none yet"}; checked ${checkedOn})`,
  due(today, checkedOn),
  `The Small Claims fees may have changed on ${change} (O. Reg. 332/16 s. 4 (1)). Save the regulation again (npm run rules:check), record the new amounts in courtFees.ts with their source (test:court-fees, test:next-step-practical), and record the new saved date in SOURCE_SAVED_ON.`,
);

// 3. Self-tests on made-up days.
check("3. self-test: a check from 2029-09-30 fails on 2030-01-02", !due("2030-01-02", "2029-09-30"));
check("3. self-test: a check on 2030-01-01 passes on 2030-01-02", due("2030-01-02", "2030-01-01"));
check("3. self-test: no adjustment falls on January 1, 2027 (O. Reg. 409/26 s. 4 moves the first to 2030)", due("2027-01-02", "2026-12-29") && latestScFeeIndexation("2029-12-31") === null);
check("3. self-test: the change days are 2030-01-01, then 2033-01-01", latestScFeeIndexation("2030-01-01") === "2030-01-01" && latestScFeeIndexation("2032-12-31") === "2030-01-01" && latestScFeeIndexation("2033-01-01") === "2033-01-01");

// 4.
const lawMap = JSON.parse(fs.readFileSync("docs/law-map/small-claims.json", "utf8")) as { items: { id: string; source?: { corpusId?: string; expect?: string } }[] };
const indexation = lawMap.items.find((entry) => entry.id === "sc.fees.indexation");
check("4. the law map's sc.fees.indexation is on the fee regulation and expects \"Beginning on January 1, 2027\"", indexation?.source?.corpusId === SC_FEE_INDEXATION_SOURCE && indexation?.source?.expect === "Beginning on January 1, 2027", JSON.stringify(indexation?.source));
const amending = fs.readFileSync("docs/sources/corpus/oreg-409-26-small-claims-fees-2027.txt", "utf8").replace(/\s+/g, " ");
check("4. O. Reg. 409/26 s. 4 moves the first adjustment from 2027 to 2030 (latestScFeeIndexation's first year)", amending.includes("Subsection 4 (1) of the Regulation is amended by striking out “2027” in the portion before paragraph 1 and substituting “2030”."));

// 5.
const card = fs.readFileSync("app/_components/NextStepPractical.tsx", "utf8");
check("5. the card shows \"Fees as of\" with the fee list's date", /feesAsOf\(/.test(card) && /CARD_TEXT\.feesAsOf/.test(card) && /next-step-fees-as-of/.test(card) && CARD_TEXT.feesAsOf.includes("{date}"));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nFees as of a date, and the 2027 fee change: every check passed.");
