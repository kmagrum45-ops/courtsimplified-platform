/**
 * THE AMOUNT PAID NAMES THE KIND'S ITEM (site owner, round of 18 Dec 2026, E9: "'Amount paid' → 'Amount paid for the car'
 * (the kind's own word for the item)"), checked without a browser on made-up case files.
 *
 * What it checks:
 *   1. The used car kind (sc-claim-used-vehicle-private-sale): the amount paid's plain label is "Amount paid for the car",
 *      through extraLabelOf, the one label every screen draws (page 2, the case page, the Forms tab, the Case file).
 *   2. A kind with no word for its item, and no kind at all, keep "Amount paid".
 *   3. One owner of the item words (flowCopy.ts KIND_ITEM_WORDS), read only by amountPaidLabel; it holds only the owner's
 *      approved example until the owner approves more.
 *   4. The (E9) live row is planned for T1 and reads the line's label.
 * What failure it exists to catch: T1's page 2 showing "Amount paid: $9,800" beside "Kind of claim: A used car bought
 * privately", as in the owner's Chrome test of 18 Dec 2026; or a second list of item words growing beside the first.
 */
import fs from "node:fs";
import { emptyCaseFile, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { extraLabelOf } from "../../src/lib/case-system/caseFile/flowAnswers";
import { KIND_ITEM_WORDS, UNDERSTOOD_EXTRA_LABELS } from "../../src/lib/case-system/copy/flowCopy";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? `\n     ${detail}` : ""}`);
  if (!ok) failures += 1;
};

function made(kind: string | null): CaseFile {
  const file = emptyCaseFile();
  if (kind) file.claimKind = { state: "answered", value: kind, confirmed: true } as CaseFile["claimKind"];
  file.answers = { amountPaid: "$9,800" };
  return file;
}

const car = extraLabelOf(made("sc-claim-used-vehicle-private-sale"), "amountPaid");
check("1. the used car kind: \"Amount paid for the car\"", car === "Amount paid for the car", car);
const other = extraLabelOf(made("sc-claim-marketplace-private-sale"), "amountPaid");
check("2. a kind with no word for its item keeps \"Amount paid\"", other === UNDERSTOOD_EXTRA_LABELS.amountPaid, other);
const none = extraLabelOf(made(null), "amountPaid");
check("2. no kind keeps \"Amount paid\"", none === UNDERSTOOD_EXTRA_LABELS.amountPaid, none);

check("3. the item words hold only the owner's approved example", JSON.stringify(KIND_ITEM_WORDS) === JSON.stringify({ "sc-claim-used-vehicle-private-sale": "the car" }), JSON.stringify(KIND_ITEM_WORDS));
function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(path);
    return /\.(ts|tsx)$/.test(entry.name) && fs.readFileSync(path, "utf8").includes("KIND_ITEM_WORDS") ? [path] : [];
  });
}
const readers = ["src", "app"].flatMap((dir) => walk(dir));
check("3. read only by amountPaidLabel (flowAnswers.ts), defined only in flowCopy.ts", readers.sort().join(",") === ["src/lib/case-system/caseFile/flowAnswers.ts", "src/lib/case-system/copy/flowCopy.ts"].sort().join(","), readers.join(", "));

const spec = fs.readFileSync("tests/browser/acceptance/small-claims-journeys.spec.ts", "utf8");
const rows = fs.readFileSync("tests/browser/acceptance/journeyRows.ts", "utf8");
check("4. the (E9) live row reads the amount paid's label and is planned for T1", /\(E9\) the amount paid names the item: \\"Amount paid for the car\\"/.test(spec) && /startsWith\("amount paid for the car"\)/i.test(spec) && /rule: "\(E9\) the amount paid names the item: \\"Amount paid for the car\\"", doesNotApply: onlyFor\(\["T1"\]/.test(rows));

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe amount paid names the kind's item where the kind has a word for it.");
