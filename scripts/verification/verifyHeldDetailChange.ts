/**
 * "CHANGE" BESIDE A HELD PARTY DETAIL OPENS ITS BOX WITH THE CURSOR IN IT (site owner, round of 18 Dec 2026, E1: "Province
 * 'Change' opens a box"), read from the source; the live row "(E1) Change on your province opens its box with the cursor in
 * it" (small-claims-journeys.spec.ts) checks it on screen for T1 and T2.
 *
 * What it checks:
 *   1. The held line's Change (PartiesStep.tsx) opens the same box: it sets the draft to the held value, the entry as the
 *      one being edited, and the detail as typed here (what box() reads to draw the box instead of the kept line).
 *   2. It puts the cursor in that box, found in the same party's entry by the box's own testid, after the box is drawn.
 *   3. leftEntry still folds an entry only when the focus is outside it (what folded the box straight back with the focus
 *      left on the button the redraw took away).
 *   4. The live row is planned for T1 and T2 and reads the box's focus and value.
 * What failure it exists to catch: Change pressed on the person's own province, held from the home page, and no box to type
 * in (owner's Chrome test of 18 Dec 2026).
 */
import fs from "node:fs";

let failures = 0;
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failures += 1;
};

const parties = fs.readFileSync("app/_components/PartiesStep.tsx", "utf8");
const at = parties.indexOf('data-testid="parties-detail-change"');
const handler = at >= 0 ? parties.slice(at, parties.indexOf("}}>Change</button>", at)) : "";
check("1. Change opens the same box, pre-filled with the held value", /setDrafts\(\(current\) => \(\{ \.\.\.current, \[key\]: party\.details\[detail\] \?\? "" \}\)\)/.test(handler) && /setInEntry\(party\.id\)/.test(handler) && /setTypedHere\(\(current\) => \(\{ \.\.\.current, \[key\]: true \}\)\)/.test(handler));
check("2. Change puts the cursor in that box, in the same party's entry, once it is drawn", /requestAnimationFrame/.test(handler) && /element\.dataset\.partyId === party\.id/.test(handler) && /input\[data-testid="parties-input-\$\{detail\}"\]/.test(handler) && /\?\.focus\(\)/.test(handler));
check("3. an entry folds only when the focus is outside it", /if \(entry && entry\.contains\(document\.activeElement\)\) return;/.test(parties));

const spec = fs.readFileSync("tests/browser/acceptance/small-claims-journeys.spec.ts", "utf8");
const rows = fs.readFileSync("tests/browser/acceptance/journeyRows.ts", "utf8");
check("4. the live row presses Change on the person's own province and reads the box's focus and value", /\[data-testid=parties-detail-held\]\[data-detail=province\] \[data-testid=parties-detail-change\]/.test(spec) && /node === document\.activeElement/.test(spec) && /\(E1\) Change on your province opens its box with the cursor in it/.test(spec));
check("4. the live row is planned for T1 and T2", /rule: "\(E1\) Change on your province opens its box with the cursor in it", doesNotApply: onlyFor\(\["T1", "T2"\]/.test(rows));

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nChange beside a held party detail opens its box with the cursor in it.");
