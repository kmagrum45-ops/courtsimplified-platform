/**
 * THE FORMS TAB'S STEPS IN ORDER ARE READ FROM THE STAGE SEQUENCE, NEVER A LIST OF THEIR OWN (round of 10 Dec 2026, Part 4.2:
 * "Your forms, step by step").
 *
 * What it checks, for every step of the map, from each side (no build, no browser, no model):
 *   1. stepsInOrder returns the step as current, and no step twice;
 *   2. every two neighbouring steps in the list (earlier steps, the person's step, the steps after) are joined by a move of
 *      the stage sequence (stageSequence.ts movesFrom), so the order is the map's and nothing else's;
 *   3. no move into a step ahead is time running out;
 *   4. the steps before the person's are their own side's or shared, never the other side's, except a step on the side's main
 *      line the map gives only to the other side (Civil: ready to set down, the case's own course);
 *   5. where the map names the ordinary next step from a step (USUAL_NEXT), it comes first after it (unless it is behind the
 *      person or the other side's);
 *   6. the list ends at a final step of the map, or says it is open-ended;
 *   7. (F6, round of 15 Dec 2026) what is shown as usually coming next is at most SOON_AHEAD steps and never a judgment or
 *      enforcement step unless the person's own step is one; the rest fold as "Later steps", nothing dropped; every step
 *      whose title names a judgment, enforcement, garnishment or a debtor is placed on purpose (JUDGMENT_AND_ENFORCEMENT or
 *      NOT_JUDGMENT_STEPS with a reason);
 * and, reading the source: the Forms tab draws the order from stepsInOrder and each step's forms from practicalFor, other
 * steps' forms carry data-other-step (never data-fact), and the person's own step keeps the section the acceptance harness
 * reads (forms-for-next-step);
 *   8. (fix list of 22 Dec 2026, item 3) one line per form, one open at a time: every form on the Forms tab is drawn by the one
 *      line (CaseFormLines.tsx FormLine), listed once, never the old row (StepFormRow); the step's card (NextStepPractical) and
 *      the own claim's card stay for the fee, filing and service (site owner, 7 and 15 Dec 2026), each with the listed forms
 *      left out; the lines share one open form (OneFormOpen); the whole catalogue is folded
 *      behind "All court forms"; the line says the owner's words ("Form 7A: Plaintiff's Claim, 25 boxes filled, 3 to fill by
 *      hand") with counts from the one filler (boxCounts over fillForm: every box counted once, the optional ones in neither).
 *   9. (site owner, 22 Dec 2026) the Forms tab's ONE header line: side, other party, amount and court office from their one owner
 *      (caseFile/formsHeader.ts) over the confirmed case file, a part not held left out, linking to the Overview; never a list
 *      of facts.
 *
 * What failure it catches: a step list written by hand beside the map, an order that skips or invents a move, the other side's
 * steps shown as the person's past, or other steps' forms counted as the person's own by the agreement check.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { ALL_STAGES } from "../../src/lib/case-system/stage-map/stageMap";
import { FINAL_STEPS, USUAL_NEXT, movesFrom } from "../../src/lib/case-system/stage-map/stageSequence";
import { JUDGMENT_AND_ENFORCEMENT, NOT_JUDGMENT_STEPS, SOON_AHEAD, howStepsCome, mainLine, stepsInOrder } from "../../src/lib/case-system/stage-map/stepsInOrder";
import { FORM_MAPS } from "../../src/lib/case-system/forms/maps";
import { fillForm } from "../../src/lib/case-system/forms/formMap";
import { boxCounts } from "../../src/lib/case-system/forms/boxCounts";
import { FORM_BOX_WHY } from "../../src/lib/case-system/copy/formBoxCopy";
import { formContextOf } from "../../src/lib/case-system/forms/formContext";
import { FORMS_STEPS } from "../../src/lib/case-system/copy/flowCopy";
import { CASE_DETAILS_LINK, FORMS_HEADER } from "../../src/lib/case-system/copy/caseWords";
import { formsHeaderOf } from "../../src/lib/case-system/caseFile/formsHeader";
import { emptyCaseFile, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail.slice(0, 600)}`}`);
  if (!ok) failed++;
}

const sideOf = (id: string) => ALL_STAGES.find((stage) => stage.id === id)?.side ?? "both";
const joined = (from: string, to: string) => movesFrom(from).some((move) => move.to === to);
const notTime = (from: string, to: string) => movesFrom(from).some((move) => move.to === to && move.by !== "time");

const views: { id: string; responding: boolean }[] = ALL_STAGES.flatMap((stage) => [{ id: stage.id, responding: false }, { id: stage.id, responding: true }])
  // A side's own step is read from that side only.
  .filter((view) => !((view.responding && ["plaintiff", "applicant"].includes(sideOf(view.id))) || (!view.responding && ["defendant", "respondent"].includes(sideOf(view.id)))));

const bad = { current: [] as string[], twice: [] as string[], unjoined: [] as string[], time: [] as string[], otherSide: [] as string[], usual: [] as string[], end: [] as string[] };
let withSteps = 0;
for (const { id, responding } of views) {
  const order = stepsInOrder(id, responding);
  if (!order) { bad.current.push(`${id}: no order`); continue; }
  if (order.current !== id) bad.current.push(`${id}: current ${order.current}`);
  const all = [...order.before, order.current, ...order.after];
  if (all.length > 1) withSteps++;
  if (new Set(all).size !== all.length) bad.twice.push(`${id} (${responding ? "responding" : "starting"}): ${all.join(" > ")}`);
  for (let i = 1; i < all.length; i++) if (!joined(all[i - 1], all[i])) bad.unjoined.push(`${id}: ${all[i - 1]} -/-> ${all[i]}`);
  const ahead = [order.current, ...order.after];
  for (let i = 1; i < ahead.length; i++) if (joined(ahead[i - 1], ahead[i]) && !notTime(ahead[i - 1], ahead[i])) bad.time.push(`${id}: ${ahead[i - 1]} -> ${ahead[i]} by time`);
  const others = responding ? ["plaintiff", "applicant"] : ["defendant", "respondent"];
  const court = id.startsWith("civil:") ? "civil" : id.startsWith("family:") ? "family" : "small-claims";
  for (const step of order.before) if (others.includes(sideOf(step)) && !mainLine(court, responding).includes(step)) bad.otherSide.push(`${id} (${responding ? "responding" : "starting"}): ${step}`);
  const usual = (USUAL_NEXT[id] ?? [])[0];
  if (usual && !order.before.includes(usual) && !others.includes(sideOf(usual)) && order.after[0] !== usual) bad.usual.push(`${id} (${responding ? "responding" : "starting"}): after starts ${order.after[0] ?? "(nothing)"}, not ${usual}`);
  const last = all[all.length - 1];
  if (!order.openEnded && !FINAL_STEPS.some((final) => final.stage === last)) bad.end.push(`${id}: ends at ${last}, not a final step, and is not marked open-ended`);
}

check(`every step of the map gives an order with it as the person's step (${views.length} step and side views)`, bad.current.length === 0, bad.current.join("; "));
check(`no step appears twice in an order (${withSteps} orders with more than one step)`, bad.twice.length === 0, bad.twice.join("; "));
check("every two neighbouring steps are joined by a move of the stage sequence", bad.unjoined.length === 0, bad.unjoined.join("; "));
check("no step ahead is reached by time running out", bad.time.length === 0, bad.time.join("; "));
check("the steps behind the person are never the other side's (but for the case's own main line)", bad.otherSide.length === 0, bad.otherSide.join("; "));
check("the ordinary next step the map names (USUAL_NEXT) comes first after the person's step", bad.usual.length === 0, bad.usual.join("; "));
check("an order ends at a final step of the map, or says it is open-ended", bad.end.length === 0, bad.end.join("; "));
check("a step the map does not have gives no order (nothing made up)", stepsInOrder("plaintiff:no-such-step", false) === null && stepsInOrder("", true) === null);

// The Forms tab.
const tab = read("app/cases/[id]/forms/page.tsx");
check("the Forms tab reads the order from stepsInOrder, with each step's forms from practicalFor", /stepsInOrder\(stepId, responding\)/.test(tab) && /practicalFor\(id, /.test(tab));
const otherStepCode = tab.slice(tab.indexOf("const otherStep = "), tab.indexOf("<OneFormOpen>"));
check("other steps' forms carry data-other-step, never data-fact (the agreement check reads only the person's own step)", /marks=\{\{ "data-other-step": "form" \}\}/.test(otherStepCode) && !/"data-fact"/.test(otherStepCode) && (tab.match(/marks=\{\{ "data-fact": "form" \}\}/g) ?? []).length === 1 && /ownForms\.map\(\(form\) => <FormLine [^>]*marks=\{\{ "data-fact": "form" \}\}/.test(tab));
check("the person's own step keeps the section the acceptance harness reads (forms-for-next-step)", /data-testid="forms-for-next-step"/.test(tab));
check("the Forms tab writes no step id of its own (the order is the map's)", !/"(before-filing|plaintiff|defendant|both|civil|family):[a-z-]+"/.test(tab));
// 8. One line per form, one open at a time (fix list of 22 Dec 2026, item 3).
check("8. every form on the Forms tab is drawn by the one line (FormLine), never the old row", /<FormLine\b/.test(tab) && !/<StepFormRow\b/.test(tab));
// The fee, filing and service stay on the Forms tab (site owner, 7 and 15 Dec 2026), from the cards, with the forms the lines
// list left out, so no form is listed twice.
const cards = [...tab.matchAll(/<(NextStepPractical|OwnClaimCard)\b[\s\S]*?\/>/g)];
check("8. the step's card and the own claim's card are drawn once each, with the listed forms left out", cards.length === 2 && cards.filter((card) => card[1] === "NextStepPractical" && /leaveOut=\{listedKeys\}/.test(card[0])).length === 1 && cards.filter((card) => card[1] === "OwnClaimCard" && /alsoLeaveOut=\{listedKeys\}/.test(card[0])).length === 1 && /const listedKeys = \[\.\.\.listed\]\.map\(\(key\) => `form:\$\{key\}`\);/.test(tab), cards.map((card) => card[0].slice(0, 80)).join(" | "));
check("8. a form is listed once on the Forms tab (one line per form)", (tab.match(/firstTime\(/g) ?? []).length >= 3 && !/listedAbove/.test(tab));
const lines = read("app/cases/_components/CaseFormLines.tsx");
check("8. the lines share one open form: opening one closes the other", /<OneFormOpen>/.test(tab) && /shared\.open === key/.test(lines) && /shared\.setOpen\(isOpen \? null : key\)/.test(lines));
check("8. the whole catalogue is folded at the bottom behind \"All court forms\"", /<details data-testid="forms-all"[^>]*>\s*<summary[^>]*>\{FORMS_STEPS\.all\}<\/summary>[\s\S]*<FormsWorkspace\b/.test(tab) && FORMS_STEPS.all === "All court forms");
check("8. the line says the owner's words", FORMS_STEPS.line("7A", "Plaintiff's Claim", { filled: 25, byHand: 3 }) === "Form 7A: Plaintiff's Claim, 25 boxes filled, 3 to fill by hand" && FORMS_STEPS.line("9A", "Defence", { filled: 1, byHand: 0 }) === "Form 9A: Defence, 1 box filled, 0 to fill by hand" && FORMS_STEPS.line("15A", "Notice of Motion", null) === "Form 15A: Notice of Motion");
check("8. the line's counts come from the one filler, for a form the case fills", /boxCounts\(map, fill\.ctx\)/.test(lines) && /fillableMap\(fill\?\.ctx, form\.court, form\.number\)/.test(lines));
{
  const ctx = formContextOf(null);
  const wrong = FORM_MAPS.flatMap((map) => {
    // A court office box (formMap.ts `courtOffice`) is never the person's to fill: in neither count (the owner's round of
    // 25 Dec 2026, item 12); every other box is filled, to fill by hand, or optional, once.
    const office = (result: { box: string }) => { const entry = map.boxes[result.box]; return entry?.kind === "fill" && Boolean(entry.courtOffice); };
    const results = fillForm(map, ctx);
    const theirs = results.filter((result) => !office(result));
    const counts = boxCounts(map, ctx);
    const neither = theirs.filter((result) => result.state === "not-given" || (result.state === "blank" && result.why === FORM_BOX_WHY.notForCompany)).length;
    return counts.filled + counts.byHand + neither === theirs.length && counts.filled === theirs.filter((result) => result.state === "filled").length ? [] : [`${map.id}: ${JSON.stringify(counts)} of ${theirs.length} (${results.length - theirs.length} court office)`];
  });
  check(`8. every box of every mapped form (${FORM_MAPS.length}) is counted once: filled, to fill by hand, or optional (neither); a court office box in neither`, wrong.length === 0, wrong.join("; "));
}

// 9. The Forms tab's one header line (site owner, 22 Dec 2026): side, other party, amount and court office as ONE line linking to
// the Overview, each part from its one owner over the confirmed case file, a part not held left out; never a list of facts.
{
  const filled = (side: "bringing" | "responding", party: string, amount: string): CaseFile => {
    const file = emptyCaseFile();
    return {
      ...file,
      side: { ...file.side, state: "answered", value: side },
      amount: amount ? { ...file.amount, state: "answered", value: amount } : file.amount,
      otherParty: party ? { ...file.otherParty, state: "answered", value: party } : file.otherParty,
    } as CaseFile;
  };
  const suing = formsHeaderOf(filled("bringing", "TEST Rideau Auto Care Inc.", "$8,895"), "Ottawa");
  check("9. the header's parts come from the case file: side, the other party's name, the amount, the court office", JSON.stringify(suing) === JSON.stringify({ side: "bringing", party: "TEST Rideau Auto Care Inc.", amount: "$8,895", office: "Ottawa" }), JSON.stringify(suing));
  const said = `${FORMS_HEADER.suing} ${suing.party} ${FORMS_HEADER.for} ${suing.amount}${FORMS_HEADER.sep}${suing.office} ${FORMS_HEADER.office}${FORMS_HEADER.sep}${CASE_DETAILS_LINK}`;
  check("9. its words are the owner's line", said === "You're suing TEST Rideau Auto Care Inc. for $8,895 · Ottawa court office · Your case details", said);
  const bare = formsHeaderOf(filled("bringing", "TEST Jordan Pell", "4500"), "Hamilton");
  check("9. an amount typed as bare digits is written as money (paid run 51220747902: T1's header read \"for 4500\")", bare.amount === "$4,500", bare.amount);
  const sued = formsHeaderOf(filled("responding", "", ""), "");
  check("9. a part the case does not hold is left out (no name, no amount, no office: nothing invented)", JSON.stringify(sued) === JSON.stringify({ side: "responding", party: "", amount: "", office: "" }), JSON.stringify(sued));
  const nothing = formsHeaderOf(emptyCaseFile(), "");
  check("9. an empty case gives no part (the line is the link alone)", nothing.side === null && !nothing.party && !nothing.amount && !nothing.office, JSON.stringify(nothing));
  const line = tab.slice(tab.indexOf('data-testid="forms-case-line"'), tab.indexOf("</p>", tab.indexOf('data-testid="forms-case-line"')));
  check("9. the tab draws the header once, from formsHeaderOf over the cards' case file and office, with the link inside it", (tab.match(/data-testid="forms-case-line"/g) ?? []).length === 1 && /const header = formsHeaderOf\(caseFile, courtCity\);/.test(tab) && /data-testid="case-details-link"/.test(line) && /FORMS_HEADER\.suing/.test(line) && /FORMS_HEADER\.suedBy/.test(line) && /data-fact="side"/.test(line) && /data-fact="otherParty"/.test(line) && /amountAttrs\("own"\)/.test(line) && /data-fact="courtOffice"/.test(line));
  check("9. the tab draws no list of facts (the full list is the Overview's)", !/<CaseFilePanel\b|<CaseFactsPanel\b|<dl\b|NOT_KNOWN_YET/.test(tab));
}

// 7. What usually comes next, and what folds (round of 15 Dec 2026, F6): "show the next one or two steps; judgment and
// enforcement steps fold ('Later steps') so a person being sued isn't shown 'Judgment being enforced against the debtor'
// as what comes next".
const later = { split: [] as string[], many: [] as string[], judgment: [] as string[] };
for (const { id, responding } of views) {
  const order = stepsInOrder(id, responding);
  if (!order) continue;
  const label = `${id} (${responding ? "responding" : "starting"})`;
  if (JSON.stringify([...order.soon, ...order.later]) !== JSON.stringify(order.after)) later.split.push(label);
  if (order.soon.length > SOON_AHEAD) later.many.push(`${label}: ${order.soon.length}`);
  if (!JUDGMENT_AND_ENFORCEMENT.includes(id) && order.soon.some((step) => JUDGMENT_AND_ENFORCEMENT.includes(step))) later.judgment.push(`${label}: ${order.soon.join(" > ")}`);
}
check("what usually comes next and the later steps are the steps after, in order, nothing dropped or added", later.split.length === 0, later.split.join("; "));
check(`at most ${SOON_AHEAD} steps are shown as usually coming next`, later.many.length === 0, later.many.join("; "));
check("no judgment or enforcement step is shown as usually coming next, unless the person's own step is one", later.judgment.length === 0, later.judgment.join("; "));
const t2Like = stepsInOrder("defendant:trial-date-set", true);
check("the person sued at trial: neither the judgment nor its enforcement is what comes next; both are in the later steps (T2's case)", Boolean(t2Like && !t2Like.soon.some((step) => /judgment/.test(step)) && t2Like.later.includes("defendant:judgment-being-enforced")), JSON.stringify(t2Like));
const unknownSet = [...JUDGMENT_AND_ENFORCEMENT, ...Object.keys(NOT_JUDGMENT_STEPS)].filter((step) => !ALL_STAGES.some((stage) => stage.id === step));
const unplaced = ALL_STAGES.filter((stage) => /judgment|enforc|garnish|debtor/i.test(stage.title) && !JUDGMENT_AND_ENFORCEMENT.includes(stage.id) && !(stage.id in NOT_JUDGMENT_STEPS)).map((stage) => `${stage.id} (${stage.title})`);
check("every step whose title names a judgment, enforcement, garnishment or a debtor is a judgment or enforcement step or declared not one, with its reason; every one named is a step of the map", unplaced.length === 0 && unknownSet.length === 0, [...unplaced, ...unknownSet].join("; "));
// What brings each later step (the owner's retest of test B, 27 Dec 2026, item 9: "Noted in default" was listed as if it happened).
{
  const missing: string[] = [];
  for (const { id, responding } of views) {
    const order = stepsInOrder(id, responding);
    if (!order) continue;
    const comes = howStepsCome(order);
    for (const step of [...order.soon, ...order.later]) if (!comes[step]?.when) missing.push(`${id} (${responding ? "responding" : "starting"}): ${step}`);
  }
  check("every step after the person's, shown or folded, has the map's move that brings it, with its words", missing.length === 0, missing.slice(0, 8).join("; "));
  const s3 = stepsInOrder("defendant:defence-period-expired-not-yet-noted", true);
  const noting = s3 ? howStepsCome(s3)["defendant:noted-in-default"] : undefined;
  check("live S3: \"Noted in default\" comes by the plaintiff's request (Form 9B), as the map says", Boolean(s3?.soon.includes("defendant:noted-in-default") && noting && /9B/.test(noting.when) && noting.by !== "time"), JSON.stringify(noting));
  check("the Forms tab writes \"May come next if:\" and the move's words under each later step's title", /const comes = order \? howStepsCome\(order\) : \{\}/.test(tab) && /FORMS_STEPS\.mayComeIf\} <TermsExplained text=\{comes\[id\]!\.when\}/.test(tab));
}
check("the Forms tab draws what usually comes next under its heading and folds the later steps", /order\.soon\.map\(/.test(tab) && /<details data-testid="forms-steps-later">[\s\S]*FORMS_STEPS\.later[\s\S]*order\.later\.map\(/.test(tab) && !/order\.after\.map\(/.test(tab));

console.log(failed ? `\n${failed} check(s) FAILED.` : "\nAll steps-in-order checks passed.");
process.exit(failed ? 1 : 0);
