/**
 * THE AGREEMENT CHECK'S CLASSIFIER, ON SYNTHETIC PAGES (tests/browser/acceptance/agreement.ts; the owner's Chrome table, automated).
 *
 * What it checks: that a fact's words are read from the page's own data-fact first and from its labelled lines and text second;
 * that a cell is SAME when every page says the same thing in any wording that normalises alike ($1,800 and $1800.00; Nov. 20, 2026
 * and 2026-11-20), DIFFERENT when two pages say another thing (both wordings kept), WRONG when a page contradicts the answer key
 * or shows "Not known yet" for a fact the story gave, ASKED AGAIN when the counter found the fact asked on that step, and
 * "not shown" (counted apart, never a failure) when a page does not show the fact; and that an ask lands on the step whose page was
 * captured right after it. Each check asserts a property of the classifier on a page it builds itself, never a value read from a
 * live run, so an improvement to the site cannot fail it.
 *
 * What failure it exists to catch: the agreement counter going quiet (counting nothing for a real disagreement), or noisy (counting
 * the same words in a new wording), so a fact PR's before and after table would stop meaning anything.
 */
import assert from "node:assert/strict";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { kindShownAs } from "../../tests/browser/acceptance/rules";
import { AGREEMENT_FACTS, AGREEMENT_STEPS, askedBySteps, classify, extractFacts, feeLineOf, feeLinesProblems, normalize, roleOfSide, withoutUnsure, stepOfMark, storyTable, summaryLine, tableFactOfAsked, totals, type SavedRunFile } from "../../tests/browser/acceptance/agreement";

const page = (text: string, extra: Partial<Parameters<typeof extractFacts>[0]> = {}) => ({ screen: "x", text: `Header\nLog out\n${text}`, ...extra });
const line = (fact: string, label: string, value: string) => ({ fact, text: `${label}\n${value}\nChange` });
let failures = 0;
const check = (name: string, run: () => void) => { try { run(); console.log(`ok   ${name}`); } catch (error) { failures += 1; console.log(`FAIL ${name}: ${(error as Error).message.split("\n")[0]}`); } };

check("labelled lines give their facts, the label and Change taken off", () => {
  const got = extractFacts(page("", { lines: [line("amount", "AMOUNT", "$1,800"), line("otherParty", "THE OTHER PARTY", "Test Dana Builder"), line("claimKind", "KIND OF CLAIM", "A deposit nobody gave back")] }));
  assert.equal(got.amount?.[""], "$1,800");
  assert.equal(got.otherParty?.[""], "Test Dana Builder");
  assert.equal(got.kind?.[""], "A deposit nobody gave back");
});
check("a data-fact element wins over a labelled line and over the text", () => {
  const got = extractFacts(page("AMOUNT\n$9\n", { lines: [line("amount", "AMOUNT", "$1,800")], facts: [{ fact: "amount", claim: "against", text: "$1,800" }, { fact: "amount", claim: "own", text: "$3,000" }] }));
  assert.equal(got.amount?.against, "$1,800");
  assert.equal(got.amount?.own, "$3,000");
});
check("the text gives the step page's words (Where you are, form, fee, court office, last day)", () => {
  const got = extractFacts(page("Where you are: Served with a defendant's claim\n\nThe form\n\nForm 9A — DefencePDFWord\n\nWhat it costs\n\nFiling a defence: $77\nYour court office is the one named at the top of the claim. It is not recorded here yet.\nThe last day to defend is November 30, 2026."));
  assert.equal(got.where?.[""], "Served with a defendant's claim");
  assert.match(got.form?.[""] ?? "", /^Form 9A/);
  assert.equal(got.fee?.[""], "Filing a defence: $77");
  assert.match(got.office?.[""] ?? "", /not recorded here yet|court office/);
  assert.equal(got.date?.deadline, "November 30, 2026");
});
check("the deadline is the date after the deadline words, never the story's day before them (round of 10 Dec 2026, 1.1: T1's Forms page)", () => {
  const got = extractFacts(page("Forms\nIf August 15, 2026 is right, your deadline is August 15, 2028 (in 614 days). Confirm it on Your case, together.\n"));
  assert.equal(got.date?.deadline, "August 15, 2028");
});
check("a deadline line with its date only before the words still gives that date (the Case file's layout; review of #727)", () => {
  assert.equal(extractFacts(page("March 3, 2028: The general deadline to start a court case\n")).date?.deadline, "March 3, 2028");
  assert.equal(extractFacts(page("October 10, 2026 is the last day to file your defence\n")).date?.deadline, "October 10, 2026");
});
check("normalisation: the same amount, day and side in other words are one value", () => {
  assert.equal(normalize("amount", "$1,800"), normalize("amount", "$1800.00"));
  assert.equal(normalize("date", "Nov. 20, 2026"), normalize("date", "2026-11-20"));
  // Strict on wording: one role in two wordings is two values (owner, 7 Dec 2026), while the key still reads the role.
  assert.notEqual(normalize("side", "Bringing the case"), normalize("side", "Prospective plaintiff"));
  assert.equal(normalize("side", "Bringing the case"), normalize("side", "bringing the case "));
  assert.equal(roleOfSide("Prospective plaintiff"), roleOfSide("Bringing the case"));
  assert.notEqual(normalize("amount", "$1,800"), normalize("amount", "$3,000"));
});
check("the site's note beside a story value is not the value (61c9dce6: 85 right amounts read WRONG through their quote)", () => {
  assert.equal(normalize("amount", "$12,500 (from your story, not yet confirmed: “I want my $12,500 deposit back, plus interest.”)"), normalize("amount", "$12,500"));
  assert.equal(normalize("amount", "$1,850 (from your story, not yet confirmed)"), normalize("amount", "$1,850"));
  assert.equal(normalize("date", "November 2, 2026 (worked out from: “we signed a contract the day before”; not yet confirmed)"), normalize("date", "November 2, 2026"));
  assert.equal(normalize("amount", "$2,000 (the story says: “She paid me $3,000 less.”)"), normalize("amount", "$2,000"));
  // A wrong amount is still wrong with a note beside it.
  assert.notEqual(normalize("amount", "$1,800 (from your story, not yet confirmed: “I want $3,000.”)"), normalize("amount", "$3,000"));
});
const pagesOf = (cells: Record<string, Record<string, string>>) => Object.fromEntries(AGREEMENT_STEPS.map((step) => [step, Object.fromEntries(Object.entries(cells[step] ?? {}).map(([fact, words]) => [fact, { "": words }]))])) as Parameters<typeof classify>[0];
check("SAME, DIFFERENT with both wordings, and not shown", () => {
  const table = classify(pagesOf({ "Page 2": { amount: "$3,000" }, "Case page": { amount: "$1800.00" }, "After refresh": { amount: "$1,800" } }), {}, { given: {} });
  assert.equal(table["Page 2"].amount.mark, "DIFFERENT");
  assert.equal(table["Case page"].amount.mark, "SAME");
  assert.match(table["Page 2"].amount.text, /\$3,000/);
  assert.match(table["Page 2"].amount.text, /\$1,?800/);
  assert.equal(table["Page 1"].amount.mark, "not shown");
});
check("the other party's name is read from its marked element, never from a whole line that holds an address or a question (owner, 15 Dec 2026: T1's page 2 DIFFERENT)", () => {
  const crowded = { fact: "otherParty", testid: "flow-review-line", text: "THE OTHER PARTY\nTest Dana Builder\nIs this right?\n12 Test Street, Testville\nFrom your story\nChange" };
  const plain = { fact: "otherParty", testid: "case-file-line", text: "The other party\nTest Dana Builder Change" };
  const marked = { fact: "otherParty", partyName: true, text: "Test Dana Builder" };
  // Marked: the name alone, whichever comes first on the page.
  assert.equal(extractFacts(page("", { facts: [crowded, marked] })).otherParty?.[""], "Test Dana Builder");
  assert.equal(extractFacts(page("", { facts: [marked, crowded] })).otherParty?.[""], "Test Dana Builder");
  // Page 2 against the case page and the Forms page (as the live table: more pages than one vote for the reference).
  const pagesFrom = (pageTwo: { fact: string; testid?: string; partyName?: boolean; text: string }[]) => Object.fromEntries(AGREEMENT_STEPS.map((step) => [step, step === "Page 2" ? extractFacts(page("", { facts: pageTwo })) : step === "Case page" || step === "Forms page" ? extractFacts(page("", { facts: [plain, marked] })) : {}])) as Parameters<typeof classify>[0];
  assert.equal(classify(pagesFrom([crowded, marked]), {}, { given: {} })["Page 2"].otherParty.mark, "SAME");
  // Not marked: the whole line is read, so the check still sees a crowded line as another value (it is not made quiet).
  assert.equal(classify(pagesFrom([crowded]), {}, { given: {} })["Page 2"].otherParty.mark, "DIFFERENT");
  // A marked name that differs is still DIFFERENT.
  assert.equal(classify(pagesFrom([crowded, { ...marked, text: "Somebody Else" }]), {}, { given: {} })["Page 2"].otherParty.mark, "DIFFERENT");
});
check("WRONG against the key, and a fact the story gave shown as Not known yet", () => {
  const table = classify(pagesOf({ "Page 2": { amount: "$1,800", date: "Not known yet" }, "Case page": { amount: "$3,000" } }), {}, { given: { amount: "$3,000" } });
  assert.equal(table["Page 2"].amount.mark, "WRONG");
  assert.equal(table["Case page"].amount.mark, "SAME");
  const dated = classify({ "Page 2": { date: { served: "Not known yet" } }, "Case page": { date: { served: "November 20, 2026" } } } as never, {}, { given: { servedDate: "November 20, 2026" } });
  assert.equal(dated["Page 2"].date.mark, "WRONG");
  assert.equal(dated["Case page"].date.mark, "SAME");
});
check("a consistent unknown is not a disagreement; unknown beside a known value is", () => {
  const same = classify(pagesOf({ "Page 2": { office: "Not known yet" }, "Case page": { office: "Not known yet" } }), {}, { given: {} });
  assert.equal(same["Page 2"].office.mark, "SAME");
  const differ = classify(pagesOf({ "Page 2": { office: "Not known yet" }, "Case page": { office: "Ottawa Small Claims Court" } }), {}, { given: {} });
  assert.equal(differ["Page 2"].office.mark, "DIFFERENT");
});
check("ASKED AGAIN beats every other mark, even where the page shows nothing", () => {
  const table = classify(pagesOf({ "Page 2": { amount: "$1,800" } }), { "Page 2": { amount: ["amount: How much is the claim?"] }, "Forms page": { amount: ["amount: Amount claimed"] } }, { given: {} });
  assert.equal(table["Page 2"].amount.mark, "ASKED AGAIN");
  assert.equal(table["Forms page"].amount.mark, "ASKED AGAIN");
});
check("an ask lands on the step whose page was captured right after it", () => {
  const marks = [{ screen: "Page 1: questions answered", at: 100 }, { screen: "Next step: Your case, together", at: 200 }, { screen: "Case page", at: 300 }];
  const got = askedBySteps(marks, [{ fact: "sc-date-defendants-claim-served", asks: [{ at: 150, text: "what date" }, { at: 250, text: "again" }] }, { fact: "unknownFact", asks: [{ at: 150, text: "x" }] }]);
  assert.deepEqual(Object.keys(got).sort(), ["Case page", "Page 2"]);
  assert.equal(got["Page 2"]?.date?.length, 1);
  assert.equal(stepOfMark("Page 1: first-use notice"), "Page 1");
  assert.equal(tableFactOfAsked("claimKind"), "kind");
  assert.equal(tableFactOfAsked("evidence"), null);
});
check("a story's table, end to end, and its totals are counted from the marks", () => {
  const run: SavedRunFile = { journey: "26", marks: [{ screen: "Next step: Your case, together", at: 200 }], screens: [
    { step: "T26-07", screen: "Next step: Your case, together", text: "x\nLog out\nYou're suing in Small Claims Court", lines: [line("amount", "AMOUNT", "$1,800")] },
    { step: "T26-08", screen: "Case page", text: "x\nLog out\n", lines: [{ fact: "amount", text: "Amount\n$3,000 Change" }] },
  ] };
  const table = storyTable(run, { journey: "26", repeats: [{ fact: "servedDate", asks: [{ at: 150, text: "what day was it served?" }] }] }, { given: { amount: "$3,000", side: "bringing" } });
  assert.equal(table["Page 2"].amount.mark, "WRONG");
  assert.equal(table["Page 2"].side.mark, "SAME");
  assert.equal(table["Page 2"].date.mark, "ASKED AGAIN");
  const t = totals([{ story: "26", name: "26", table }]);
  assert.equal(t.total, t.marks.DIFFERENT + t.marks.WRONG + t.marks.MISSING + t.marks["ASKED AGAIN"]);
  assert.ok(t.marks.WRONG >= 1 && t.marks["ASKED AGAIN"] >= 1);
  assert.equal(t.cells, AGREEMENT_STEPS.length * AGREEMENT_FACTS.length);
  assert.match(summaryLine([{ story: "26", name: "26", table }]), /^AGREEMENT CELLS: total \d+ \(different \d+, wrong \d+, missing \d+, asked again \d+\)/);
});
check("MISSING: a required page that leaves out a fact the person gave; other pages stay 'not shown'", () => {
  const pages = pagesOf({ "Page 2": { amount: "$3,000", side: "Bringing the case" }, "Case page": { amount: "$3,000" } });
  const table = classify(pages, {}, { given: { amount: "$3,000", side: "bringing" } });
  assert.equal(table["Case page"].side.mark, "MISSING");
  assert.equal(table["Page 2"].side.mark, "SAME");
  assert.equal(table["Forms page"].amount.mark, "MISSING");
  assert.equal(table["After Back"].amount.mark, "not shown");
  assert.equal(table["Page 1"].amount.mark, "not shown");
  // Given by nobody and shown nowhere: not shown, never MISSING.
  assert.equal(table["Page 2"].fee.mark, "not shown");
  // Held on another page though the key has no value: required on the case page and the forms page too.
  const held = classify(pagesOf({ "Page 2": { fee: "Filing a defence: $77" } }), {}, { given: {} });
  assert.equal(held["Case page"].fee.mark, "MISSING");
  assert.equal(held["Forms page"].fee.mark, "MISSING");
  // A day the story gave, left out of a page that shows another day, is MISSING too.
  const dated = classify({ "Page 2": { date: { happened: "Not known yet" } } } as never, {}, { given: { servedDate: "November 20, 2026" } });
  assert.equal(dated["Page 2"].date.mark, "MISSING");
});
check("a fact the harness answered 'not sure' is not one the person gave: 'Not known yet' is no WRONG", () => {
  const key = { given: { kind: "A contractor did poor or unfinished work", amount: "$3,000" } };
  const pages = pagesOf({ "Page 2": { kind: "Not known yet", amount: "$3,000" }, "Case page": { kind: "Not known yet", amount: "$3,000" } });
  assert.equal(classify(pages, {}, key)["Page 2"].kind.mark, "WRONG");
  const kept = classify(pages, {}, withoutUnsure(key, ["claimKind"]));
  assert.equal(kept["Page 2"].kind.mark, "SAME");
  assert.equal(kept["Page 2"].amount.mark, "SAME");
  // The key still binds a fact the person did give: another fact's answer does not lift it.
  assert.equal(classify(pagesOf({ "Page 2": { amount: "$1,800" } }), {}, withoutUnsure(key, ["claimKind"]))["Page 2"].amount.mark, "WRONG");
});
check("a combined kind shown by its part or neutral name is the key's kind; another kind's name is still WRONG (full run 48943717175: 30 kind cells WRONG on approved part names)", () => {
  const combined = CLAIM_TYPES.filter((claimType) => kindShownAs(claimType.id).length > 0);
  assert.ok(combined.length > 0, "no combined kind to check");
  const overlaps = (a: string, b: string) => { const x = normalize("kind", a), y = normalize("kind", b); return x.includes(y) || y.includes(x); };
  for (const claimType of combined) {
    const key = { given: { kind: claimType.name } };
    const accepted = [claimType.name, ...kindShownAs(claimType.id)];
    for (const shown of kindShownAs(claimType.id)) assert.notEqual(classify(pagesOf({ "Page 2": { kind: shown } }), {}, key)["Page 2"].kind.mark, "WRONG", `${claimType.id}: "${shown}"`);
    const other = CLAIM_TYPES.find((each) => each.id !== claimType.id && !accepted.some((name) => overlaps(name, each.name)));
    assert.ok(other, `${claimType.id}: no other kind to compare`);
    assert.equal(classify(pagesOf({ "Page 2": { kind: other.name } }), {}, key)["Page 2"].kind.mark, "WRONG", `${claimType.id}: another kind "${other.name}"`);
  }
});
// The fee on every page, a PASS/FAIL row (site owner, 15 Dec 2026: T2's "Filing a defendant's claim: $108" was on page 2 only).
check("the fee row: page 2's fee missing from a page, or another amount there, fails; the same fee in another spacing, its source after it, or an extra fee passes", () => {
  const two = ["Filing a defendant's claim: $108Source: O. Reg. 332/12, Schedule 1, item 3", "Answering a defendant's claim (Form 9A): $77"];
  assert.deepEqual(feeLineOf(two[0]), { label: "Filing a defendant's claim", amount: "108" });
  assert.deepEqual(feeLinesProblems(two, { "the case page": [...two], "the Forms page": ["Filing a defendant’s claim:  $108.00 Source", two[1], "Filing a claim: $102"] }), []);
  const missing = feeLinesProblems(two, { "the case page": [two[1]], "the Forms page": two });
  assert.equal(missing.length, 1);
  assert.match(missing[0], /the case page does not show "Filing a defendant's claim: \$108"/);
  const other = feeLinesProblems(two, { "the case page": two, "the Forms page": ["Filing a defendant's claim: $100", two[1]] });
  assert.equal(other.length, 1);
  assert.match(other[0], /the Forms page shows "Filing a defendant's claim: \$100", page 2 "\$108"/);
  assert.deepEqual(feeLinesProblems([], { "the case page": [], "the Forms page": [] }), []);
});
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("agreement table: ok");
