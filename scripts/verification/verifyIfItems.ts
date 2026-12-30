/**
 * THE CATALOGUE'S "IF ..." ITEMS: EVENT ITEMS HIDDEN, GROUND ITEMS OFF THE BAR UNTIL THE PERSON SAYS SO (site owner, 29 Dec 2026,
 * decision 1; the live Chrome test of 29 Dec, item 11; places list docs/status/places/fix-if-event-items-hidden.md; owner
 * module src/lib/case-system/applicability/eventItems.ts, applied in itemApplies.ts and caseReview/caseCheckOfCase.ts).
 *
 * What it checks (no build, no browser, no model):
 *   1. every default-condition "If ..." item of the catalogue is sorted once, on purpose: in EVENT_ITEMS or GROUND_ITEMS, never
 *      both, never neither, and neither list names an item that is not one (a new "If ..." item fails here until sorted);
 *      the kind's own central event (KIND_EVENT_ITEMS: furniture delivery's "not delivered" and "arrived damaged") is kept
 *      shown with the grounds;
 *   2. Priya (the saved M-1 readings): "If the mover held belongings back to get more money" is not on "What you will need to
 *      show", not in the Forms step's evidence list, and not in "Still to do";
 *   3. her own "I have this" on it brings it back, and only then is it on the preparation bar;
 *   4. a ground item (food poisoning, "If you bought it: ...") still shows, never pressed for the person, and is not on the bar
 *      until the person records "I have this"; then it is.
 *
 * What failure it catches: the event item shown again to a story that never says it happened (Priya, 29 Dec), an "If ..." item
 * counted in the bar or listed in "Still to do" before the person said anything, or a new "If ..." item shown by default
 * without being sorted.
 */
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { GENERATED_CONDITIONS } from "../../src/lib/case-system/applicability/catalogueConditions.generated";
import { itemKey, type ItemKey } from "../../src/lib/case-system/applicability/catalogueConditions";
import { EVENT_ITEMS, GROUND_ITEMS, KIND_EVENT_ITEMS, isConditionalItem } from "../../src/lib/case-system/applicability/eventItems";
import { evidenceForRecord, scResults } from "../../src/lib/case-system/results/scResults";
import { caseCheckOfCase } from "../../src/lib/case-system/caseReview/caseCheckOfCase";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { stepOfCase } from "../../src/lib/case-system/caseStep";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && detail ? ` -- ${detail}` : ""}`);
}

// 1. Every default-condition "If ..." item is sorted once.
{
  const defaults: ItemKey[] = [];
  for (const type of CLAIM_TYPES) {
    for (const element of type.plaintiffElements) if (isConditionalItem(element.name) && !GENERATED_CONDITIONS[itemKey(type.id, "element", element.id)]) defaults.push(itemKey(type.id, "element", element.id));
    for (const item of type.defendantConsiderations) if (isConditionalItem(item.name) && !GENERATED_CONDITIONS[itemKey(type.id, "consideration", item.id)]) defaults.push(itemKey(type.id, "consideration", item.id));
  }
  const events = Object.keys(EVENT_ITEMS) as ItemKey[];
  // Kept shown with the grounds: the kind's own central event (KIND_EVENT_ITEMS), never hidden.
  const grounds = [...Object.keys(GROUND_ITEMS), ...Object.keys(KIND_EVENT_ITEMS)] as ItemKey[];
  const unsorted = defaults.filter((key) => !events.includes(key) && !grounds.includes(key));
  const both = events.filter((key) => grounds.includes(key));
  const stray = [...events, ...grounds].filter((key) => !defaults.includes(key));
  check(`1. every default "If ..." item is sorted once (${defaults.length}: ${events.length} events, ${grounds.length} grounds)`, defaults.length > 20 && unsorted.length === 0 && both.length === 0, `unsorted: ${unsorted.join(", ")}; both: ${both.join(", ")}`);
  check("1. no list names an item that is not a default \"If ...\" item", stray.length === 0, stray.join(", "));
  check("1. the mover item is an event item", events.includes("sc-claim-moving-company-damage-or-loss|element|goods-held-for-more-money-mcd"));
}

// 2 and 3. Priya, over every saved M-1 reading.
const MOVER_ITEM = "goods-held-for-more-money-mcd";
const CASE_ID = "00000000-0000-4000-8000-000000000001";
const m1 = savedStories().find((story) => story.id === "M-1");
check("the saved M-1 story is there", Boolean(m1));
const withState = (master: Record<string, unknown>, elementId: string, state: Record<string, unknown>): Record<string, unknown> => {
  const checkpoint = master.intakeCheckpoint as { sections: Record<string, Record<string, unknown> | undefined> };
  const flow = checkpoint.sections.flow ?? {};
  const elementStates = { ...((flow.elementStates as Record<string, unknown>) ?? {}), [elementId]: state };
  return { ...master, intakeCheckpoint: { ...checkpoint, sections: { ...checkpoint.sections, flow: { ...flow, elementStates } } } };
};
let moverCases = 0;
for (const reading of m1?.readings ?? []) {
  const built = buildSavedCase(m1!, reading);
  const master = built.master as Record<string, unknown>;
  const file = caseFileOfMaster(master, "small-claims");
  if (file.claimKind?.value !== "sc-claim-moving-company-damage-or-loss") continue;
  moverCases += 1;
  const step = stepOfCase(master, "small-claims") || null;
  const results = scResults(file, undefined, undefined, step);
  const label = `M-1 ${reading.reading}`;
  check(`2. ${label}: "If the mover held belongings back" is not on "What you will need to show"`, !results.elements.some((line) => line.elementId === MOVER_ITEM), results.elements.map((line) => line.elementId).join());
  check(`2. ${label}: its evidence ("The demand for more money") is not in the Forms step's list`, !evidenceForRecord(file, undefined, step).some((category) => /demand for more money/i.test(category.name)));
  const todo = caseCheckOfCase(CASE_ID, master, "small-claims", [], [], [], []).preparation.todo;
  check(`2. ${label}: not in "Still to do"`, !todo.some((item) => /held belongings back/i.test(item.what ?? item.text)), todo.map((item) => item.what ?? item.text).join(" | "));
  // 3. Her own "I have this" brings it back, and only then is it on the bar.
  const pressed = withState(master, MOVER_ITEM, { state: "provided", providedVia: "button" });
  const pressedFile: CaseFile = caseFileOfMaster(pressed, "small-claims");
  const back = scResults(pressedFile, undefined, undefined, step).elements.find((line) => line.elementId === MOVER_ITEM);
  check(`3. ${label}: her own "I have this" brings it back, marked conditional`, Boolean(back) && back?.conditional === true && back?.recorded === "have");
  const counted = caseCheckOfCase(CASE_ID, pressed, "small-claims", [], [], [], []).preparation.counted;
  check(`3. ${label}: then it is counted on the bar`, counted.some((item) => /held belongings back/i.test(JSON.stringify(item))), `${counted.length} counted`);
  const refused = withState(master, MOVER_ITEM, { state: "cannot-provide" });
  check(`3. ${label}: "I don't have this" does not bring it back`, !scResults(caseFileOfMaster(refused, "small-claims"), undefined, undefined, step).elements.some((line) => line.elementId === MOVER_ITEM));
}
check("2. at least one saved M-1 reading confirms the moving company kind", moverCases > 0, `${moverCases}`);

// 4. A ground item still shows, never pressed for the person, off the bar until they say so: the food-poisoning kind.
{
  const FOOD = "sc-claim-food-poisoning";
  const GROUND = "sale-of-goods-scfood";
  // The same saved story read as the food-poisoning kind (the reading's kinds given directly), so only the kind differs.
  const food = buildSavedCase(m1!, { ...m1!.readings[0], kindShown: undefined, kinds: [FOOD] }).master as Record<string, unknown>;
  const file = caseFileOfMaster(food, "small-claims");
  const kindHeld = file.claimKind?.value === FOOD;
  const step = stepOfCase(food, "small-claims") || null;
  const line = scResults(file, undefined, undefined, step).elements.find((each) => each.elementId === GROUND);
  check("4. a ground item (food poisoning, \"If you bought it: ...\") still shows, conditional, never pressed for the person", kindHeld && Boolean(line) && line?.conditional === true && line?.recorded === null, kindHeld ? JSON.stringify(line ?? null).slice(0, 120) : `kind held: ${String(file.claimKind?.value)}`);
  const before = caseCheckOfCase(CASE_ID, food, "small-claims", [], [], [], []).preparation;
  check("4. before the person says anything it is not on the bar and not in \"Still to do\"", kindHeld && !JSON.stringify(before.counted).includes("merchantable") && !before.todo.some((item) => /merchantable/i.test(item.what ?? item.text)));
  const after = caseCheckOfCase(CASE_ID, withState(food, GROUND, { state: "provided", providedVia: "button" }), "small-claims", [], [], [], []).preparation;
  check("4. after their own \"I have this\" it is counted", kindHeld && JSON.stringify(after.counted).includes("merchantable"), `${after.counted.length} counted`);
}

console.log(failed ? `\n${failed} check(s) failed` : "\nAll \"If ...\" item checks passed");
process.exit(failed ? 1 : 0);
