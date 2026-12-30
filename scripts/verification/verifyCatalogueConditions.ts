/**
 * EVERY SMALL CLAIMS CATALOGUE ITEM HAS A SHOWING CONDITION, HIDDEN BY DEFAULT (site owner, 27 Nov 2026, step 2).
 *
 * What it checks:
 *   1. catalogueConditions.generated.ts is exactly what scripts/content/generateCatalogueConditions.ts writes (no hand
 *      edit, no drift from the catalogue);
 *   2. every plaintiff element, defendant consideration and procedural note of every Small Claims claim type resolves
 *      to a condition, and every condition starts with its own claim type;
 *   3. hidden by default: with no confirmed kind, and with another kind confirmed, no item shows and nothing is asked;
 *   4. story 7 (defamation by private text): the newspaper/broadcast items are not shown and their one fact is asked;
 *      answered "no" they stay hidden, "yes" they show; set-off and the over-$50,000 text never show for its $10,000;
 *   5. story 8 (a loan with a due date): the demand-loan item asks its fact, the kind's own items show by default;
 *   6. the over-$50,000 text shows only when the recorded amount is over $50,000;
 *   8. once a step is past, its help is hidden (round of 10 Dec 2026, Part 3.2; applicability/stagePast.ts): every
 *      step-bound item hides at every step after the Defence, asking nothing; it shows as before at its own steps and
 *      with no step; no other item is hidden by any step; T2's page 2 after her Defence shows no 20 days, r. 8.10 or
 *      r. 9.03 (and does before it); both pages pass the step their card shows.
 * What failure it exists to catch: law that does not apply to the person's case on their screen (story 7 showed the
 * newspaper notice, s. 111 set-off and the Landlord and Tenant Board for a private text; T2, her Defence filed, was
 * shown the 20 days to respond and how to propose instalments), or an item shown with no condition at all.
 *
 * Costs nothing. Run: npm run test:catalogue-conditions
 */
import { execFileSync } from "node:child_process";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { conditionFor, itemApplies } from "../../src/lib/case-system/applicability/itemApplies";
import { DEADLINE_LINE_ITEMS, ELEMENT_FACTS, NEEDS_OWN_RULE } from "../../src/lib/case-system/applicability/catalogueConditions.generated";
import { readFileSync } from "node:fs";
import { EVENT_ITEMS, isEventItem } from "../../src/lib/case-system/applicability/eventItems";
import type { ItemKey } from "../../src/lib/case-system/applicability/catalogueConditions";
import { ITEM_STEPS, stepIsPast } from "../../src/lib/case-system/applicability/stagePast";
import { ALL_STAGES } from "../../src/lib/case-system/stage-map/stageMap";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { evidenceForRecord, scResults } from "../../src/lib/case-system/results/scResults";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : ` -- ${detail}`}`);
};

// 1. Generated file current.
let current = true;
try { execFileSync(process.execPath, ["--import", "tsx", "scripts/content/generateCatalogueConditions.ts", "--check"], { stdio: "pipe" }); } catch { current = false; }
check("1. the generated conditions are what the generator writes", current);

// 2. Every item resolves, starting with its claim type.
const SC = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims");
type Item = { type: string; list: "element" | "consideration" | "note"; key: string | number; text: string };
const items: Item[] = SC.flatMap((type) => [
  ...type.plaintiffElements.map((e) => ({ type: type.id, list: "element" as const, key: e.id, text: `${e.name} ${e.plainExplanation}` })),
  ...type.defendantConsiderations.map((c) => ({ type: type.id, list: "consideration" as const, key: c.id, text: `${c.name} ${c.plainExplanation} ${c.whenThisComesUp}` })),
  ...type.proceduralNotes.map((n, i) => ({ type: type.id, list: "note" as const, key: i, text: n.note })),
]);
const startsWithType = (type: string, condition: ReturnType<typeof conditionFor>): boolean => ("kind" in condition && condition.kind === "claim-type" && condition.id === type) || ("all" in condition && startsWithType(type, condition.all[0]));
const bad = items.filter((item) => !startsWithType(item.type, conditionFor(item.type, item.list, item.key)));
check(`2. all ${items.length} items in ${SC.length} claim types have a condition that starts with their claim type`, items.length > 1000 && bad.length === 0, bad.slice(0, 3).map((b) => `${b.type}|${b.list}|${b.key}`).join(", "));

// 3. Hidden by default.
const record = (kind: string | null, amount?: number) => ({ ...(kind ? { claimKind: { state: "answered", value: kind, confirmed: true } } : {}), ...(amount !== undefined ? { amount: { state: "answered", value: amount } } : {}) }) as unknown as CaseFile;
const shown = (r: CaseFile, list = items) => list.filter((item) => itemApplies(r, item.type, item.list, item.key).shows);
const asked = (r: CaseFile, list = items) => list.filter((item) => { const v = itemApplies(r, item.type, item.list, item.key); return !v.shows && v.ask.length > 0; });
check("3a. with no confirmed kind nothing shows and nothing is asked", shown(record(null)).length === 0 && asked(record(null)).length === 0);
const DEFAMATION = "sc-claim-defamation-libel-slander";
const LOAN = "sc-claim-personal-loan-between-individuals";
const loanItems = items.filter((item) => item.type === LOAN);
check("3b. another kind confirmed: none of the loan's items show or ask", shown(record(DEFAMATION, 10_000), loanItems).length === 0 && asked(record(DEFAMATION, 10_000), loanItems).length === 0);

// 4. Story 7.
const defamation = items.filter((item) => item.type === DEFAMATION);
const story7 = record(DEFAMATION, 10_000);
const paper = defamation.filter((item) => /\bnewspaper|\bbroadcast/i.test(item.text));
check("4a. story 7: no newspaper/broadcast item shows; each asks its one fact", paper.length > 0 && paper.every((item) => { const v = itemApplies(story7, item.type, item.list, item.key); return !v.shows && v.ask.includes("publishedInNewspaperOrBroadcast"); }), String(paper.length));
check("4b. answered \"no\" they stay hidden and ask nothing; \"yes\" they show", paper.every((item) => { const no = itemApplies(story7, item.type, item.list, item.key, { publishedInNewspaperOrBroadcast: false }); const yes = itemApplies(story7, item.type, item.list, item.key, { publishedInNewspaperOrBroadcast: true }); return !no.shows && no.ask.length === 0 && yes.shows; }));
// An element may name the limit (what the person must show for their own claim is never hidden by a pattern); a NOTE
// about going over it may not show for $10,000.
check("4c. story 7: no set-off item, and no note about going over $50,000, shows", shown(story7, defamation).every((item) => !/set-off|\bs\. ?111\b/i.test(item.text) && !(item.list === "note" && /(?:over|more than|exceed\w*|above|waiv\w*|abandon\w*)[^.]{0,60}\$\s?50,000/i.test(item.text))));
// 4e-4h. The owner's review of 21fe7d4d (27 Nov 2026): a plaintiff element waits on a fact only if it is on the
// hand-written list, justified by its own words.
const elements = items.filter((item) => item.list === "element");
const hiddenOnKindAlone = elements.filter((item) => !itemApplies(record(item.type, 1_000), item.type, item.list, item.key).shows);
// The "If ..." event items (site owner, 29 Dec 2026, decision 1; applicability/eventItems.ts) are hidden until the person
// says so: their list is the other hand-written list, checked item by item by test:if-items.
const offList = hiddenOnKindAlone.filter((item) => !ELEMENT_FACTS[`${item.type}|element|${item.key}`] && !isEventItem(`${item.type}|element|${item.key}` as ItemKey));
check(`4e. every plaintiff element (${elements.length}) shows when only its kind is confirmed, except the hand-written lists`, elements.length > 600 && offList.length === 0, offList.map((item) => `${item.type}|${item.key}`).join(", "));
check("4e. the event items are the only other plaintiff elements hidden on the kind alone, and each is hidden", hiddenOnKindAlone.filter((item) => isEventItem(`${item.type}|element|${item.key}` as ItemKey)).length === Object.keys(EVENT_ITEMS).filter((key) => key.split("|")[1] === "element").length);
check("4f. each hand-written entry quotes its element's own name, word for word", Object.entries(ELEMENT_FACTS).every(([key, entry]) => { const [type, , id] = key.split("|"); return SC.find((t) => t.id === type)?.plaintiffElements.find((e) => e.id === id)?.name === entry.quote; }));
const reviewed = [["sc-claim-consumer-protection-act-issue", "false-misleading-representation"], ["sc-claim-dog-bite-animal-injury", "defendant-is-owner"], ["sc-claim-damage-caused-by-a-dog", "attack-on-a-domestic-animal-dg"], ["sc-claim-promissory-note-unpaid", "payment-due-promnote"]];
check("4g. the four elements the review found gated on the wrong fact show whenever their kind is confirmed", reviewed.every(([type, id]) => itemApplies(record(type, 1_000), type, "element", id).shows));
check("4h. the two defamation newspaper elements and the parent-liability element still wait on their fact", ["sc-claim-defamation-libel-slander|element|notice-if-newspaper-or-broadcast", "sc-claim-defamation-libel-slander|element|limitation-if-newspaper-or-broadcast", "sc-defence-sued-as-parent-owner-or-employer|element|parent-child-took-or-damaged-property"].every((key) => { const [type, , id] = key.split("|"); const v = itemApplies(record(type, 1_000), type, "element", id); return !v.shows && v.ask.length === 1; }));
check("4d. story 7: the defamation items with no further condition show", shown(story7, defamation).length > 0);

// 5. Story 8.
const story8 = record(LOAN, 4_000);
const demand = loanItems.filter((item) => /demand obligation|repayable on demand/i.test(item.text));
check("5a. story 8: the demand-loan item asks whether the loan was repayable on demand", demand.length > 0 && demand.every((item) => { const v = itemApplies(story8, item.type, item.list, item.key); return !v.shows && v.ask.includes("loanRepayableOnDemand"); }));
check("5b. story 8: the loan's own items show by default", loanItems.filter((item) => !/demand obligation|repayable on demand|\$\s?50,000|monetary jurisdiction/i.test(item.text)).every((item) => itemApplies(story8, item.type, item.list, item.key).shows));

// 6. Over the limit.
const overLimit = items.filter((item) => /\$\s?50,000|monetary jurisdiction/i.test(item.text) && "all" in conditionFor(item.type, item.list, item.key) && JSON.stringify(conditionFor(item.type, item.list, item.key)).includes("amount-over") && !JSON.stringify(conditionFor(item.type, item.list, item.key)).includes("\"fact\""));
check("6. the over-$50,000 text shows only over $50,000", overLimit.length > 0 && overLimit.every((item) => !itemApplies(record(item.type, 50_000), item.type, item.list, item.key).shows && itemApplies(record(item.type, 60_000), item.type, item.list, item.key).shows), String(overLimit.length));

// 7. The owner's two rules of 27 Nov 2026.
const deadline = items.filter((item) => DEADLINE_LINE_ITEMS.includes(`${item.type}|${item.list}|${item.key}`));
check("7a. every notice or time-limit deadline line shows whenever its kind is confirmed (never hidden, asks nothing)", deadline.length >= 30 && deadline.every((item) => itemApplies(record(item.type, 1_000), item.type, item.list, item.key).shows), String(deadline.length));
const setOff = items.filter((item) => /set-off|\bs\. ?111\b/i.test(item.text) && !/loan|debt|invoice|unpaid|owed|owing|cheque|promissory|account|refund|deposit|wage|rent|not paying|payment/i.test(`${item.type} ${SC.find((t) => t.id === item.type)!.name}`));
check("7b. set-off on a claim type not about money owed is hidden and asks once whether the claim is for money owed; \"yes\" shows it", setOff.length > 0 && setOff.every((item) => { const v = itemApplies(record(item.type, 1_000), item.type, item.list, item.key); const yes = itemApplies(record(item.type, 1_000), item.type, item.list, item.key, { moneyOwed: true }); return !v.shows && v.ask.includes("moneyOwed") && yes.shows; }), String(setOff.length));
const sublet = items.filter((item) => item.type === "sc-claim-subletter-not-paying" && /set-off|\bs\. ?111\b/i.test(item.text));
check("7c. set-off on \"subletter not paying\" (money owed) shows with no question", sublet.length > 0 && sublet.every((item) => itemApplies(record(item.type, 1_000), item.type, item.list, item.key).shows));
check("7d. no item is left needing its own rule", NEEDS_OWN_RULE.length === 0, NEEDS_OWN_RULE.map((n) => n.key).join(", "));

// 8. Once a step is past, its help is hidden (round of 10 Dec 2026, Part 3.2): T2 had filed her defence and still saw
// the 20 days to respond, being noted in default, r. 8.10 and r. 9.03 instalments.
const BEFORE = ["defendant:served-defence-period-running", "defendant:defence-period-expired-not-yet-noted"];
const AFTER_DEFENCE = ["defendant:defence-filed", "defendant:considering-defendants-claim", "defendant:awaiting-settlement-conference", "defendant:trial-date-set", "defendant:judgment-against-me"];
const bound = Object.keys(ITEM_STEPS);
const ownSteps = (key: string): readonly string[] => ITEM_STEPS[key as keyof typeof ITEM_STEPS] ?? [];
const itemAt = (key: string) => items.find((item) => `${item.type}|${item.list}|${item.key}` === key);
const verdictAt = (key: string, step: string | null) => { const item = itemAt(key)!; return itemApplies(record(item.type, 1_000), item.type, item.list, item.key, {}, step); };
check("8a. every step-bound item is a Small Claims catalogue item, and each of its own steps is a stage-map step", bound.length > 0 && bound.every((key) => itemAt(key)) && bound.every((key) => ownSteps(key).every((step) => ALL_STAGES.some((stage) => stage.id === step))), bound.filter((key) => !itemAt(key)).join(", "));
check("8b. with no step known, and at each item's own steps, a step-bound item gives the verdict it gives with no step", bound.every((key) => { const none = JSON.stringify(verdictAt(key, null)); return ownSteps(key).every((step) => JSON.stringify(verdictAt(key, step)) === none); }));
check("8c. every step after the Defence is filed hides every step-bound item, asking nothing", AFTER_DEFENCE.every((step) => bound.every((key) => { const v = verdictAt(key, step); return !v.shows && v.ask.length === 0; })));
const r810 = bound.filter((key) => /papers-(?:never|did-not)/.test(key));
check("8d. r. 8.10 still shows once noted in default or a default judgment is signed; the 20 days do not", r810.length === 2 && r810.every((key) => verdictAt(key, "defendant:noted-in-default").shows && verdictAt(key, "defendant:default-judgment-against-me").shows) && bound.filter((key) => !r810.includes(key)).every((key) => !verdictAt(key, "defendant:noted-in-default").shows));
const unbound = items.filter((item) => !bound.includes(`${item.type}|${item.list}|${item.key}`));
check("8e. an item bound to no step is never hidden by a step (every other item, at every Small Claims defendant step)", unbound.length > 1000 && [...BEFORE, ...AFTER_DEFENCE, "defendant:noted-in-default", "unknown"].every((step) => unbound.every((item) => JSON.stringify(itemApplies(record(item.type, 1_000), item.type, item.list, item.key, {}, step)) === JSON.stringify(itemApplies(record(item.type, 1_000), item.type, item.list, item.key)))));
check("8f. a step the sequence does not reach from an item's own steps does not count as past (none, unknown, out of scope, the plaintiff's first step)", [null, "unknown", "out-of-scope", "plaintiff:claim-drafted-not-filed"].every((step) => !stepIsPast(BEFORE, step)) && stepIsPast(BEFORE, "defendant:defence-filed") && !stepIsPast(BEFORE, BEFORE[1]));
// T2's own page: the person being sued, kind "served and confused", at the step after her defence was filed.
const t2 = caseFileOf({ version: 1, flowId: "t2", courtPath: "small-claims", revision: "t2", sections: { situation: { record: { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": "sc-defence-served-and-confused" } } } } as unknown as Checkpoint);
const pageText = (step: string | null) => { const r = scResults(t2, {}, undefined, step); return [...r.deadlines, ...r.elements, ...r.raise, ...r.considerations, ...r.notes].map((line) => `${line.name} ${line.text}`).join("\n"); };
const T2_SAW = [/time to respond/i, /rule 8\.10/i, /rule 9\.03/i, /20 calendar days from the date the claim was served/i];
check("8g. T2 at her own step before the Defence (control): page 2 shows the 20 days, r. 8.10 and r. 9.03", scResults(t2).responding && T2_SAW.every((words) => words.test(pageText(BEFORE[0]))), T2_SAW.filter((words) => !words.test(pageText(BEFORE[0]))).join(" "));
check("8h. T2 after her Defence was filed: page 2 shows none of them, and still shows the kind's other items", T2_SAW.every((words) => !words.test(pageText("defendant:defence-filed"))) && pageText("defendant:defence-filed").length > 0, T2_SAW.filter((words) => words.test(pageText("defendant:defence-filed"))).join(" "));
const evidenceNames = (step: string | null) => evidenceForRecord(t2, {}, step).map((category) => category.name);
check("8i. the evidence people often gather drops the past step's (\"Your dates\", \"How the papers arrived\") after the Defence, and keeps them before", ["Your dates", "How the papers arrived"].every((name) => evidenceNames(BEFORE[0]).includes(name) && !evidenceNames("defendant:defence-filed").includes(name)));
// Both pages that draw the items give the owner the step their card shows.
const RESULTS_BLOCKS = readFileSync("app/builder/_flow/ResultsBlocks.tsx", "utf8");
const OVERVIEW = readFileSync("app/cases/[id]/page.tsx", "utf8");
// On the Overview, under its next-step card, since the fix list of 22 Dec 2026 (items 2 and 3).
check("8j. the results and the evidence list pass the step the card shows to the one owner", /scResults\([^)]*\bshownStepId\b[^)]*\)/.test(RESULTS_BLOCKS) && /evidenceForRecord\([^)]*\bshownStepId\b[^)]*\)/.test(RESULTS_BLOCKS) && /<ResultsBlocks [^>]*shownStepId=\{shownStepId\}/.test(OVERVIEW) && /<EvidenceOftenGathered [^>]*shownStepId=\{shownStepId\}/.test(OVERVIEW));

console.log(`\n${NEEDS_OWN_RULE.length} items need their own rule (kept on the default until written).`);
if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("Every Small Claims catalogue item has a showing condition, hidden by default: every check passed.");
