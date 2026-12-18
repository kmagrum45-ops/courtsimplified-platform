/**
 * Separate grounds on a kind's list, only where a second agent's check against the sources cleared the sorting (F2; site
 * owner, 17 Dec 2026, approved).
 *
 * COSTS NOTHING. No model call; reads the kinds, the check record (docs/status/f2-grounds-check.json) and three screens.
 *
 * WHAT FAILURE THIS CATCHES:
 *   - a kind shown with the grounds lines that the check did not clear (a doubtful or unconfirmed kind, or one never
 *     checked), or a cleared kind whose grounds differ from the checked sorting;
 *   - a grounds or needed id that is not one of the kind's own items (a renamed item would silently drop out);
 *   - a list that loses, repeats or reorders an item inside its group when grouped, or groups with fewer than two grounds;
 *   - the lines shown to the person being sued (they speak to the person bringing the claim);
 *   - the owner's approved words changed, or a screen that lists a kind's items without groundsGroups.
 *
 * Run: node --import tsx scripts/verification/verifyClaimGrounds.ts
 */
import { readFileSync } from "node:fs";
import { CLAIM_GROUNDS, groundsGroups } from "../../src/lib/case-system/intake/claimGrounds";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { CIVIL_CLAIM_TYPES } from "../../src/lib/case-system/intake/civilClaimTypes";
import { GROUNDS_LINE, GROUNDS_NEED_LINE } from "../../src/lib/case-system/copy/flowCopy";

let failures = 0;
function check(name: string, ok: boolean, detail?: string): void {
  if (ok) console.log(`pass  ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

type Checked = { id: string; verdict: string; getsLine: boolean; sorting: { alt: string[]; need: string[] } };
const record = JSON.parse(readFileSync("docs/status/f2-grounds-check.json", "utf8")) as { kinds: Checked[] };
const KINDS = [...CLAIM_TYPES, ...CIVIL_CLAIM_TYPES];

// 1. Exactly the kinds the check cleared, with the checked sorting.
const cleared = record.kinds.filter((kind) => kind.getsLine);
check(`every cleared kind passed the check (verdict confirmed or changed)`, cleared.every((kind) => kind.verdict === "confirmed" || kind.verdict === "changed"));
const listed = Object.keys(CLAIM_GROUNDS).sort();
check(`the kinds with the lines are the ${cleared.length} the check cleared`, JSON.stringify(listed) === JSON.stringify(cleared.map((kind) => kind.id).sort()), listed.filter((id) => !cleared.some((kind) => kind.id === id)).concat(cleared.map((kind) => kind.id).filter((id) => !listed.includes(id))).join(", "));
for (const kind of cleared) {
  const type = KINDS.find((each) => each.id === kind.id);
  const sorting = CLAIM_GROUNDS[kind.id];
  if (!type || !sorting) { check(`${kind.id} is a kind`, false); continue; }
  const idOf = (name: string) => type.plaintiffElements.find((element) => element.name === name)?.id;
  check(`${kind.id}: its grounds and needed items are the checked sorting`, JSON.stringify(sorting.grounds) === JSON.stringify(kind.sorting.alt.map(idOf)) && JSON.stringify(sorting.needed) === JSON.stringify(kind.sorting.need.map(idOf)));
  const ids = new Set(type.plaintiffElements.map((element) => element.id));
  check(`${kind.id}: every id is one of its items, two or more grounds, none both`, [...sorting.grounds, ...sorting.needed].every((id) => ids.has(id)) && sorting.grounds.length >= 2 && !sorting.grounds.some((id) => sorting.needed.includes(id)));
}

// 2. Grouping keeps every item once, in order inside each group; the lines only for the person bringing the claim.
let kept = true;
let ordered = true;
for (const id of listed) {
  const items = KINDS.find((each) => each.id === id)!.plaintiffElements;
  const groups = groundsGroups(id, items, (element) => element.id, false);
  const flat = groups.flatMap((group) => group.items);
  if (flat.length !== items.length || new Set(flat).size !== items.length) kept = false;
  for (const group of groups) if (group.items.some((item, index) => index > 0 && items.indexOf(item) < items.indexOf(group.items[index - 1]))) ordered = false;
  if (groups[0]?.kind !== "grounds" || groups[0].line !== GROUNDS_LINE) ordered = false;
}
check("every cleared kind's list keeps each item once when grouped", kept);
check("the grounds come first under their line, each group in the kind's own order", ordered);
const sample = listed[0];
const sampleItems = KINDS.find((each) => each.id === sample)!.plaintiffElements;
check("the person being sued sees the list as before, no line", JSON.stringify(groundsGroups(sample, sampleItems, (element) => element.id, true)) === JSON.stringify([{ kind: "rest", line: null, items: sampleItems }]));
check("a kind not cleared shows its list as before", groundsGroups("not-a-cleared-kind", sampleItems, (element) => element.id, false).every((group) => group.line === null));
const oneGround = sampleItems.filter((element) => element.id !== CLAIM_GROUNDS[sample].grounds[0]);
check("fewer than two grounds showing: no line", groundsGroups(sample, oneGround.filter((element) => element.id !== CLAIM_GROUNDS[sample].grounds[1]), (element) => element.id, false).every((group) => group.line === null));
check("an empty list draws nothing", groundsGroups(sample, [], (element: { id: string }) => element.id, false).length === 0);

// 3. The owner's words, and every screen that lists a kind's items calls groundsGroups.
check("the grounds line is the owner's approved words", GROUNDS_LINE === "Each of these is a separate ground the law may give for this kind of claim; a claim can rest on one or more of them.");
check("the needed line is the owner's approved words", GROUNDS_NEED_LINE === "You need these whichever ground you use.");
const SCREENS: [string, RegExp][] = [
  ["app/builder/_flow/ResultsBlocks.tsx", /groundsGroups\(results\.claimTypeId, results\.elements,/],
  ["app/claims/[id]/page.tsx", /groundsGroups\(entry\.id, entry\.plaintiffElements,/],
  ["app/builder/_components/IntelligenceOverviewPanel.tsx", /groundsGroups\(claimTypeContent\?\.claimTypeId, courtPoints,/],
];
for (const [file, pattern] of SCREENS) {
  const source = readFileSync(file, "utf8");
  check(`${file} groups the kind's items through groundsGroups`, pattern.test(source));
}
check("page 2 draws no kind item outside the groups", !/results\.elements\.map\(/.test(readFileSync("app/builder/_flow/ResultsBlocks.tsx", "utf8")));
check("the kind page draws no item outside the groups", !/entry\.plaintiffElements\.map\(/.test(readFileSync("app/claims/[id]/page.tsx", "utf8")));

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
