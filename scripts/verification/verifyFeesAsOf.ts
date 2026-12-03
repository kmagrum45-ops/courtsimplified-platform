/**
 * FEES AS OF A DATE, AND THE 2027 FEE CHANGE (site owner, 2 Dec 2026: "Court fees change on January 1, 2027 ... add a test
 * that fails on or after 1 January 2027 until the fee list has been checked against the current fee regulation and the
 * date of that check is recorded in it, and show 'fees as of [date]' on page 2").
 *
 * What it asserts, with no browser, model, database or network:
 *   1. every fee in the one fee list (nextStepPractical.ts FEES) has a saved date for its source, so page 2 can always say
 *      "Fees as of [date]" (feesAsOf), and that date is the oldest saved date among the fees shown;
 *   2. THE FEE CHANGE: on or after each Small Claims indexation day (January 1, 2027 and every third January 1 after; O. Reg.
 *      332/16 s. 4 (1), law map sc.fees.indexation), the fee regulation's saved date (SOURCE_SAVED_ON, the manifest's date,
 *      which test:next-step-practical keeps equal to the saved file's) is on or after that day. It FAILS from January 1,
 *      2027 until the regulation is saved again (npm run rules:check) and every fee's quote is matched to it again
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
import { CARD_TEXT, FEES, SC_FEE_INDEXATION_SOURCE, SOURCE_SAVED_ON, feesAsOf, latestScFeeIndexation } from "../../src/lib/content-library/nextStepPractical";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

// 1.
const fees = Object.values(FEES);
const undated = fees.filter((fee) => !SOURCE_SAVED_ON[fee.cite.sourceId]);
check(`1. every fee of the fee list (${fees.length}) has its source's saved date`, fees.length > 0 && undated.length === 0, undated.map((fee) => fee.id).join(", "));
const oldest = [...fees.map((fee) => SOURCE_SAVED_ON[fee.cite.sourceId] as string)].sort()[0];
check("1. the date shown is the oldest saved date of the fees shown", feesAsOf(fees) === oldest, `${feesAsOf(fees)} vs ${oldest}`);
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
  `The Small Claims fees may have changed on ${change} (O. Reg. 332/16 s. 4 (1)). Save the regulation again (npm run rules:check), match each fee in FEE_LIST to it (test:next-step-practical), and record the new saved date in SOURCE_SAVED_ON.`,
);

// 3. Self-tests on made-up days.
check("3. self-test: a check from 2026-09-30 fails on 2027-01-02", !due("2027-01-02", "2026-09-30"));
check("3. self-test: a check on 2027-01-01 passes on 2027-01-02", due("2027-01-02", "2027-01-01"));
check("3. self-test: nothing is due before 2027-01-01", due("2026-12-31", "2026-09-30"));
check("3. self-test: the next change day after 2027 is 2030-01-01", latestScFeeIndexation("2029-12-31") === "2027-01-01" && latestScFeeIndexation("2030-01-01") === "2030-01-01");

// 4.
const lawMap = JSON.parse(fs.readFileSync("docs/law-map/small-claims.json", "utf8")) as { items: { id: string; source?: { corpusId?: string; expect?: string } }[] };
const indexation = lawMap.items.find((entry) => entry.id === "sc.fees.indexation");
check("4. the law map's sc.fees.indexation is on the fee regulation and expects \"Beginning on January 1, 2027\"", indexation?.source?.corpusId === SC_FEE_INDEXATION_SOURCE && indexation?.source?.expect === "Beginning on January 1, 2027", JSON.stringify(indexation?.source));

// 5.
const card = fs.readFileSync("app/_components/NextStepPractical.tsx", "utf8");
check("5. the card shows \"Fees as of\" with the fee list's date", /feesAsOf\(/.test(card) && /CARD_TEXT\.feesAsOf/.test(card) && /next-step-fees-as-of/.test(card) && CARD_TEXT.feesAsOf.includes("{date}"));

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nFees as of a date, and the 2027 fee change: every check passed.");
