/**
 * THE NEW SMALL CLAIMS RESULTS STEP, WITHOUT A BROWSER (site owner, 27 Nov 2026; block table approved with changes).
 *
 * Checks, as properties, over every Small Claims claim type in the catalogue:
 *   1. every notice/time-limit item the generator marks (DEADLINE_LINE_ITEMS) is decided, kept or cut, exactly once
 *      (results/deadlineLines.ts), and every decision is for such an item; a kept one has a positive period;
 *   2. with the kind confirmed, results/scResults.ts draws each catalogue item at most once across the blocks (a kept
 *      deadline is in the deadlines only, never also in the checklist or the law; the law holds no element), the
 *      deadlines soonest first, and each source once;
 *   3. with no confirmed kind (nothing, a proposal only), nothing from the catalogue shows (hidden by default);
 *   4. a cut deadline item never shows in the deadlines;
 *   6. the deadlines hold the stage map's two-year limitation period once for every confirmed kind (in the card's own
 *      period words, or the engine's counted date), and every snow-and-ice notice opens with "If snow or ice was
 *      involved:" (site owner, 27 Nov 2026);
 *   5. the results step makes no AI call: none of its own files, nor anything they import, reaches the OpenAI client
 *      (the import closure of ResultsBlocks.tsx and scResults.ts), so ?step=results draws from the record alone.
 *
 * Failure it exists to catch: the results showing a deadline twice, an element in two blocks, catalogue text for a kind
 * the person never confirmed, or an AI call coming back into the results (#568's switch-on run: no results at all,
 * because the old page waited on an AI analysis the new flow never ran).
 * 8. the person being sued sees the view for their side (intake/roleView.ts), on the step and in the Forms evidence list,
 *    never the plaintiff's kind (28 Nov 2026: 178 kinds showed the plaintiff's content to the person being sued).
 * 12. evidence links (Part 2.4): a document linked to an item is saved on its record, records "I have this", is cleared by
 *    "I don't have this", and is counted only while the document exists.
 * 13. the person being sued's "What you may be able to raise" (round of 15 Dec 2026, A4): the considerations for their
 *    side (kindView.ts considerationsForSide; for a kind with no view of its own, the kind's own points too) are checklist
 *    lines with "I have this" / "I don't have this" / "I'm not sure" and documents, never also in the law below, never a
 *    deadline line, never the person suing's; the story-fit list offers the same points; the picker names documents by the
 *    evidence record. Failure it catches: T2, sued over a patio, had one checklist item and nowhere to link her contract.
 * 9. the person being sued is not shown the general deadline to start a court case; Form 10A is offered only after a yes to
 *    the one question on the Forms step; the person suing is neither asked nor told "not covered yet" (owner, 28 Nov 2026).
 */
import { claimTypeForSide, hiddenForDefendant, isDefendantSideKind } from "../../src/lib/case-system/intake/roleView";
import { missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { confirmedAnswerChanged, confirmedFactMarks } from "../../src/lib/case-system/intakeReview";
import { evidenceForRecord, flowForm, OWN_CLAIM_ANSWER, ownClaimOf } from "../../src/lib/case-system/results/scResults";
import { sentences } from "../../src/lib/case-system/sentences";
import { drawnDash } from "../../src/lib/case-system/copy/drawnText";
import fs from "node:fs";
import path from "node:path";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { CASE_CHECK_WORDS } from "../../src/lib/case-system/copy/caseWords";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { DEADLINE_LINE_ITEMS } from "../../src/lib/case-system/applicability/catalogueConditions.generated";
import { DEADLINE_DECISIONS, deadlineNoticeOf } from "../../src/lib/case-system/results/deadlineLines";
import { LIMITATION_KEY, limitationLine, linkedCount, linkedNow, raiseElementId, recordedNow, scResults } from "../../src/lib/case-system/results/scResults";
import { RESULTS_ELEMENT_LINK, RESULTS_ELEMENT_LINKED, RESULTS_ELEMENT_NO_DOCUMENTS, RESULTS_ELEMENT_UNSURE, SNOW_ICE_OPENING } from "../../src/lib/case-system/copy/flowCopy";
import { recordCannotProvide, recordDepthAnswer, recordLinkedDocuments, recordUnsure, withElements } from "../../src/lib/case-system/intake/depth/elementStateMap";
import { considerationKey, storyFitList } from "../../src/lib/case-system/results/storyFit";
import { evidenceRecordOf } from "../../src/lib/case-system/evidence/evidenceRecord";
import { needsPointOfView } from "../../src/lib/case-system/results/kindView";
import { RAISE_POINT_WORDING } from "../../src/lib/case-system/copy/raisePointWording";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const ID = "00000000-0000-4000-8000-000000000001";
const recordWith = (answers: Record<string, string>) => caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, situation: { record: { where: "nothing", side: "starting", courtFrom: "choice" } }, builder: { initialAnswers: answers } } } as Checkpoint);

// 1.
const decided = Object.keys(DEADLINE_DECISIONS);
const undecided = DEADLINE_LINE_ITEMS.filter((key) => !(key in DEADLINE_DECISIONS));
const stray = decided.filter((key) => !DEADLINE_LINE_ITEMS.includes(key));
check("1 every notice/time-limit item is kept or cut, once", undecided.length === 0 && stray.length === 0 && new Set(decided).size === decided.length, `undecided: ${undecided.join(", ")}; not a deadline item: ${stray.join(", ")}`);
check("1 every kept item has a positive period", Object.values(DEADLINE_DECISIONS).every((d) => !d.keep || d.days > 0));

// 2-4.
const SC = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims");
const twice: string[] = [];
const unsorted: string[] = [];
const cutShown: string[] = [];
const sourceTwice: string[] = [];
const elementInLaw: string[] = [];
const noLimitation: string[] = [];
const snowUnopened: string[] = [];
let withDeadlines = 0;
for (const type of SC) {
  const results = scResults(recordWith({ "sc-orient-dispute-category": type.id }));
  if (results.claimTypeId !== type.id) { twice.push(`${type.id}: the confirmed kind was not read`); continue; }
  const keys = [...results.deadlines, ...results.elements, ...results.considerations, ...results.notes].map((line) => line.key);
  if (keys.length !== new Set(keys).size) twice.push(type.id);
  if (results.deadlines.some((line, i) => i > 0 && results.deadlines[i - 1].days > line.days)) unsorted.push(type.id);
  if (results.deadlines.some((line) => line.key !== LIMITATION_KEY && !DEADLINE_DECISIONS[line.key]?.keep)) cutShown.push(type.id);
  if (results.deadlines.filter((line) => line.key === LIMITATION_KEY).length !== 1) noLimitation.push(type.id);
  for (const line of results.deadlines) {
    const decision = DEADLINE_DECISIONS[line.key];
    const snowAndIce = deadlineNoticeOf(line) === "occupier";
    if (decision?.keep && snowAndIce && !line.name.startsWith(SNOW_ICE_OPENING)) snowUnopened.push(line.key);
    if (decision?.keep && !snowAndIce && line.name.startsWith(SNOW_ICE_OPENING)) snowUnopened.push(`${line.key} (not snow and ice)`);
  }
  if (results.sources.length !== new Set(results.sources.map((s) => s.url ?? s.citation)).size) sourceTwice.push(type.id);
  if ([...results.considerations, ...results.notes].some((line) => line.key.includes("|element|"))) elementInLaw.push(type.id);
  if (results.deadlines.length) withDeadlines += 1;
}
check("2 every Small Claims kind is read once confirmed, and no item is drawn twice across the blocks", twice.length === 0, twice.join(", "));
check("2 the deadlines are soonest first", unsorted.length === 0, unsorted.join(", "));
check("2 each source once", sourceTwice.length === 0, sourceTwice.join(", "));
check("2 the law block holds no element (the checklist owns them)", elementInLaw.length === 0, elementInLaw.join(", "));
check("2 kinds with a kept deadline draw it (some do)", withDeadlines > 0, String(withDeadlines));
check("4 a cut deadline item never shows in the deadlines", cutShown.length === 0, cutShown.join(", "));
check("6 the two-year limitation period shows once, for every confirmed kind", noLimitation.length === 0, noLimitation.join(", "));
check("6 every snow-and-ice notice line opens with \"If snow or ice was involved:\", and no other line does", snowUnopened.length === 0, snowUnopened.join(", "));
// Which items are the snow-and-ice notice is read from the statute each cites (deadlineNoticeOf; owner's item B2, 1 Jan 2027).
const catalogueLineOf = (key: string): { sourceUrl: string | null; alsoCites: string[] } | null => {
  const [kind, list, id] = key.split("|");
  const type = CLAIM_TYPES.find((each) => each.id === kind);
  const item = list === "element" ? type?.plaintiffElements.find((each) => each.id === id) : list === "consideration" ? type?.defendantConsiderations.find((each) => each.id === id) : type?.proceduralNotes[Number(id)];
  return item ? { sourceUrl: item.sourceUrl ?? null, alsoCites: (item.alsoCites ?? []).map((ref) => ref.sourceUrl) } : null;
};
const snowIceKept = Object.entries(DEADLINE_DECISIONS).filter(([key, d]) => { const line = d.keep ? catalogueLineOf(key) : null; return Boolean(line && deadlineNoticeOf(line) === "occupier"); });
check("6 eight kept items are snow-and-ice notices", snowIceKept.length === 8, snowIceKept.map(([key]) => key).join(", "));
const limitationOnly = limitationLine(recordWith({ "sc-orient-dispute-category": "sc-claim-deposit-not-returned" }));
// The owner's fix list of 22 Dec 2026, item 4: never the period from discovery; the owner's "isn't counted yet" sentence.
check("6 with no date held, the limitation line says it isn't counted yet, never the period from discovery", Boolean(limitationOnly && limitationOnly.name.startsWith("The general deadline to start a court case. ") && limitationOnly.name.includes(CASE_CHECK_WORDS.limitationNotCounted) && !/claim was discovered/.test(limitationOnly.name)), limitationOnly?.name ?? "no line");
// 7. Each statement keeps its own citation; " -- " drawn as a dash by the one
// place in the root layout, the stored text untouched (acceptance run of 28 Nov 2026).
{
  // Each statement keeps its own source (site owner, 28 Nov 2026): nothing leaves a citation out of a stored statement.
  const cut: string[] = [];
  for (const type of CLAIM_TYPES.filter((each) => each.courtArea === "small-claims")) {
    const stored = [...type.plaintiffElements.map((e) => e.plainExplanation), ...type.defendantConsiderations.map((c) => `${c.plainExplanation} ${c.whenThisComesUp}`), ...type.proceduralNotes.map((n) => n.note)].join(" ").replace(/\s+/g, " ");
    const results = scResults(recordWith({ "sc-orient-dispute-category": type.id }));
    for (const line of [...results.elements, ...results.considerations, ...results.notes]) for (const sentence of sentences(line.text)) if (!stored.includes(sentence.replace(/\s+/g, " ").trim())) { cut.push(`${line.key}: ${sentence.slice(0, 80)}`); break; }
  }
  check("7 every sentence drawn is the stored one, its citation with it", cut.length === 0, cut.slice(0, 4).join(", "));
  check("7 a double hyphen is drawn as a dash", drawnDash("between individuals -- borrower hasn't repaid") === "between individuals — borrower hasn't repaid" && drawnDash("a--b --flag") === "a--b --flag");
  check("7 the root layout draws it on every screen", /<DrawnDashes \/>/.test(fs.readFileSync(path.join(process.cwd(), "app/layout.tsx"), "utf8")));
  check("7 no optional empty box is a row of its own on the filled form", !/Not given/.test(fs.readFileSync(path.join(process.cwd(), "app/_components/FilledForm.tsx"), "utf8")) && /OPTIONAL_BOXES_EMPTY/.test(fs.readFileSync(path.join(process.cwd(), "app/_components/FilledForm.tsx"), "utf8")));
}
// 8. The person being sued sees the view for their side (roleView.ts, the one place), never the plaintiff's kind: on the
// step and in the Forms step's evidence list (site owner's defendant-side check, 28 Nov 2026: 196 of 196 kinds were the same).
{
  const served = (kind: string) => caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind } } } } as unknown as Checkpoint);
  const wrong: string[] = [], empty: string[] = [], hidden: string[] = [], evidence: string[] = [];
  let checked = 0;
  for (const type of CLAIM_TYPES.filter((each) => each.courtArea === "small-claims")) {
    const shown = claimTypeForSide(type, true);
    const results = scResults(served(type.id));
    const keys = [...results.deadlines, ...results.elements, ...results.considerations, ...results.notes].map((line) => line.key).filter((key) => key !== LIMITATION_KEY);
    if (keys.some((key) => !key.startsWith(`${shown.id}|`))) wrong.push(type.id);
    if (!keys.length) empty.push(type.id);
    if ([...results.elements].some((line) => hiddenForDefendant(line.text))) hidden.push(type.id);
    const allowed = new Set(shown.plaintiffElements.flatMap((element) => (element.evidenceCategories ?? []).map((category) => category.name)));
    if (evidenceForRecord(served(type.id)).some((category) => !allowed.has(category.name))) evidence.push(type.id);
    if (!results.responding) wrong.push(`${type.id} (side not read)`);
    checked += 1;
  }
  check("8 every kind is read for the person being sued", checked > 100, String(checked));
  check("8 the person being sued sees only the view for their side", wrong.length === 0, `${wrong.length}: ${wrong.slice(0, 5).join(", ")}`);
  check("8 that view is never empty", empty.length === 0, empty.slice(0, 5).join(", "));
  check("8 no part declared as speaking to the person suing", hidden.length === 0, hidden.join(", "));
  check("8 the Forms step's evidence is that view's", evidence.length === 0, `${evidence.length}: ${evidence.slice(0, 5).join(", ")}`);
  check("8 the person suing still sees their own kind", scResults(recordWith({ "sc-orient-dispute-category": "sc-claim-deposit-not-returned" })).elements.every((line) => line.key.startsWith("sc-claim-deposit-not-returned|")));
  check("8 page 2 fills the form of the person's side: 9A for the person being sued, 7A for the person suing", flowForm(served("sc-claim-unpaid-debt-services")) === "small-claims/9A" && flowForm(recordWith({ "sc-orient-dispute-category": "sc-claim-deposit-not-returned" })) === "small-claims/7A" && !fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/CaseTogether.tsx"), "utf8").includes("flowFormsOfStep(") && fs.readFileSync(path.join(process.cwd(), "app/_components/NextStepPractical.tsx"), "utf8").includes("<FillFromCaseButton"));
  // Page 2 draws no filled form since the fix list of 22 Dec 2026 (items 2 and 3): each step form is filled behind its own
  // "Fill in Form N from my case" button on the case pages (NextStepPractical, FillFromCase.tsx).
  // 9. Owner's decisions, 28 Nov 2026 (4) and (5).
  const claimStart = [...CLAIM_TYPES].filter((each) => each.courtArea === "small-claims").filter((type) => scResults(served(type.id)).deadlines.some((line) => line.key === LIMITATION_KEY)).map((type) => type.id);
  check("9 the general deadline to start a court case is never shown to the person being sued", claimStart.length === 0, `${claimStart.length} kinds`);
  check("9 the person suing still sees it", scResults(recordWith({ "sc-orient-dispute-category": "sc-claim-deposit-not-returned" })).deadlines.some((line) => line.key === LIMITATION_KEY));
  const own = (value: boolean | "unsure" | null) => { const record = served("sc-claim-unpaid-debt-services"); return value === null ? record : { ...record, defendantsClaim: value === "unsure" ? { ...record.defendantsClaim, state: "unsure" as const, confirmed: true } : { ...record.defendantsClaim, state: "answered" as const, value, confirmed: true } }; };
  check("9 Form 10A is not offered by default: the person being sued is asked once", ownClaimOf(own(null)) === "ask");
  check("9 only yes offers Form 10A; no and not sure do not, and are never asked again", ownClaimOf(own(true)) === "yes" && ownClaimOf(own(false)) === "no" && ownClaimOf(own("unsure")) === "no");
  check("9 the person suing is never asked and never offered it", ownClaimOf(recordWith({ "sc-orient-dispute-category": "sc-claim-deposit-not-returned" })) === "not-theirs");
  check("9 it is asked in one place: not on the Questions page too", !missingFacts(served("sc-claim-unpaid-debt-services"), "questions").some((item) => item.field === "sc-defendant-counterclaim"));
  // Answered after Confirm, the own-claim answer must not cancel the confirmation (the round of 28 Nov 2026: it was saved
  // as a Change, the next-step gate answered 409 and the card was lost), and must not be written as the outcome.
  {
    const at = (answers: object, unknowns: string[] = []) => ({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": "sc-claim-unpaid-debt-services", ...answers }, initialUnknowns: unknowns } } }) as unknown as Checkpoint;
    const workflow = { intakeReview: { confirmedFacts: confirmedFactMarks(at({})) } };
    const written = [["yes", at({ [OWN_CLAIM_ANSWER]: "Yes" })], ["no", at({ [OWN_CLAIM_ANSWER]: "No" })], ["no", at({}, [OWN_CLAIM_ANSWER])]] as const;
    check("9 answering it after Confirm keeps the confirmation", written.every(([, after]) => !confirmedAnswerChanged(workflow, at({}), after)));
    check("9 each answer is read back, and none is written as the outcome", written.every(([want, after]) => ownClaimOf(caseFileOf(after)) === want && caseFileOf(after).outcome.state === "not-asked"));
    // Asked on page 1 of the two pages (1 Dec 2026; it was the Forms step).
    check("9 page 1 saves it as an added answer, never as a Change", /OWN_CLAIM_ANSWER/.test(fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/CaseQuestions.tsx"), "utf8")) && !/writeChange/.test(fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/CaseQuestions.tsx"), "utf8")));
  }
  // 10. The limitation period for the person being sued (site owner, 28 Nov 2026): every defence view shows the stored s. 4
  // Limitations Act statement, with its source, word for word as the other views carry it; it states the period and how it is
  // counted and never says a claim is out of time.
  {
    const STORED = CLAIM_TYPES.find((type) => type.id === "sc-defence-sued-for-something-you-did-not-do")!.proceduralNotes.find((note) => /^Under s\. 4 of the Limitations Act, 2002/.test(note.note))!;
    const missing: string[] = [], judged: string[] = [];
    for (const type of CLAIM_TYPES.filter((each) => each.courtArea === "small-claims" && claimTypeForSide(each, true).id === "sc-defence-served-and-confused")) {
      const results = scResults(served(type.id));
      const line = [...results.elements, ...results.considerations, ...results.notes].find((each) => each.text.includes("Under s. 4 of the Limitations Act, 2002"));
      if (!line || !line.text.includes(STORED.note.split(". Section 5(1)")[0]) || line.sourceUrl !== STORED.sourceUrl) missing.push(type.id);
      if (line && /\b(?:out of time|too late|statute[- ]barred|expired|has passed)\b/i.test(line.text)) judged.push(type.id);
    }
    check("10 the generic served view shows the stored s. 4 statement with its source, for every kind that uses it", missing.length === 0, `${missing.length}: ${missing.slice(0, 4).join(", ")}`);
    check("10 it never says a claim is out of time", judged.length === 0, judged.join(", "));
    const view = CLAIM_TYPES.find((type) => type.id === "sc-defence-served-and-confused")!;
    check("10 the view stays draft, so it is on the review list as needs review", view.status === "draft" && view.reviewedAt === null);
  }
  // The two pages (1 Dec 2026): page 1 asks it (CaseQuestions); 10A is offered by the own claim's card on the case pages, only
  // after "yes" (ownClaimStep), filled behind its button (fix list of 22 Dec 2026: page 2 draws no form).
  const pageOne = fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/CaseQuestions.tsx"), "utf8");
  const formsStep = fs.readFileSync(path.join(process.cwd(), "src/lib/case-system/results/ownClaimStep.ts"), "utf8");
  const together = fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/CaseTogether.tsx"), "utf8");
  // The needs-review notice is drawn by the filled form itself, from 10A's map (B7, 15 Dec 2026: one owner, the same everywhere).
  const filledForm = fs.readFileSync(path.join(process.cwd(), "app/_components/FilledForm.tsx"), "utf8");
  check("9 page 1 asks it; the own claim's card offers 10A only after \"yes\", the filled form drawing a map's needs-review note; page 2 draws no form and never says \"not covered yet\"", /ownClaimOf\(record\)/.test(pageOne) && /ownClaimOf\(record\) !== "yes"/.test(formsStep) && /<FormNeedsReview map=\{map\} \/>/.test(filledForm) && !/10A|FORM_NOT_COVERED|not covered yet\./.test(together.replace(/\/\*[\s\S]*?\*\//g, "")));
  check("8 the step's headings follow the side", /RESULTS_HEADINGS_RESPONDING/.test(fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/ResultsBlocks.tsx"), "utf8")));
}
const none = scResults(recordWith({}));
check("3 no confirmed kind: nothing from the catalogue shows", none.claimTypeId === null && none.deadlines.length + none.elements.length + none.considerations.length + none.notes.length === 0);

// 5. The import closure of the results step's own files.
const ROOT = process.cwd();
const resolve = (from: string, spec: string): string | null => {
  const base = spec.startsWith("@/") ? path.join(ROOT, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null;
  if (!base) return null;
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")]) if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  return null;
};
const seen = new Set<string>();
const queue = ["app/builder/_flow/ResultsBlocks.tsx", "src/lib/case-system/results/scResults.ts"].map((file) => path.join(ROOT, file));
const ai: string[] = [];
while (queue.length) {
  const file = queue.pop()!;
  if (seen.has(file)) continue;
  seen.add(file);
  const text = fs.readFileSync(file, "utf8");
  // `import x from "y"`, `export … from "y"`, a bare `import "y"` (its side effects), and `import("y")`.
  for (const match of text.matchAll(/(?:import|export)[^"';]*?from\s+["']([^"']+)["']|^\s*import\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/gm)) {
    const spec = match[1] ?? match[2] ?? match[3];
    if (/^openai$|openaiClient|\/api\//.test(spec)) ai.push(`${path.relative(ROOT, file)} -> ${spec}`);
    const next = resolve(file, spec);
    if (next) queue.push(next);
  }
  if (/fetch\(\s*["'`]\/api\/(?:case\/(?:understand|analy|strategy)|assistant)/.test(text)) ai.push(`${path.relative(ROOT, file)} calls an AI route`);
}
check("5 the results step's import closure reaches no AI client or AI route", ai.length === 0, ai.join("; "));
check("5 the closure was walked (more than the two files)", seen.size > 2, String(seen.size));

// 11. The checklist's "I have this" / "I don't have this" (Chrome on #580 (K), acceptance rule (h)): what the person
// recorded is on its line, read from the saved case (the flow's element map, as a reload reads it), and nothing is
// recorded for an item until the person presses a button.
{
  const kind = SC.find((type) => scResults(recordWith({ "sc-orient-dispute-category": type.id })).elements.length >= 3)!;
  const [have, dont, untouched] = scResults(recordWith({ "sc-orient-dispute-category": kind.id })).elements;
  const idOf = (line: { elementId?: string }) => line.elementId ?? "";
  const saved = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, situation: { record: { where: "nothing", side: "starting", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind.id } }, flow: { elementStates: {
    [idOf(have)]: { elementId: idOf(have), elementName: have.name, state: "provided", providedVia: "depth-answer", userText: "", questionId: `attestation:${idOf(have)}` },
    [idOf(dont)]: { elementId: idOf(dont), elementName: dont.name, state: "cannot-provide", questionId: `attestation:${idOf(dont)}` },
  } } } } as unknown as Checkpoint);
  const lines = scResults(saved).elements;
  const line = (id: string) => lines.find((each) => each.elementId === id);
  check("11 every checklist line names its element", scResults(saved).elements.every((each) => Boolean(each.elementId)), kind.id);
  check("11 \"I have this\", saved, is on its line after a reload", line(idOf(have))?.recorded === "have", JSON.stringify(line(idOf(have))));
  check("11 \"I don't have this\", saved, is on its line after a reload", line(idOf(dont))?.recorded === "dont", JSON.stringify(line(idOf(dont))));
  check("11 an item nobody pressed a button for has nothing recorded", line(idOf(untouched))?.recorded === null, JSON.stringify(line(idOf(untouched))));
  const blocks = fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/ResultsBlocks.tsx"), "utf8");
  // Both sides (site owner, 30 Nov 2026): the person responding gets the same two buttons on their list.
  check("11 the buttons are shown on both sides (not hidden for the person responding)", !/results\.responding\s*\?\s*null\s*:\s*\(\s*<span[^>]*role="group"/.test(blocks));
  // Saved through the case's one save route since the checklist moved to the Overview (fix list of 22 Dec 2026): the route's
  // element answers are written to the flow's element map by the map's own writers (evidence/elementAnswers.ts).
  const answersWriter = fs.readFileSync(path.join(process.cwd(), "src/lib/case-system/evidence/elementAnswers.ts"), "utf8");
  check("11 the results checklist has the two buttons, in the shared copy, saved by the one route to the flow's element map", /RESULTS_ELEMENT_HAVE/.test(blocks) && /RESULTS_ELEMENT_DONT/.test(blocks) && /"\/api\/cases\/facts"/.test(blocks) && /answers:/.test(blocks) && /recordDepthAnswer\(/.test(answersWriter) && /recordCannotProvide\(/.test(answersWriter));
}

// 12. Evidence links (round of 10 Dec 2026, Part 2.4): the person links their documents to the items they show; the link
// is saved on the item's record in the case file by the one writer, a link records "I have this", "I don't have this"
// clears the links, and the checklist counts the items with a document that still exists. Fails when a link is lost on
// reload, counted for a deleted document, kept beside "I don't have this", or saved anywhere but the element map.
{
  const kind = SC.find((type) => scResults(recordWith({ "sc-orient-dispute-category": type.id })).elements.length >= 3)!;
  const [first, second, third] = scResults(recordWith({ "sc-orient-dispute-category": kind.id })).elements;
  const empty = withElements({}, [first, second, third].map((line) => ({ id: line.elementId, name: line.name })));
  const linked = recordLinkedDocuments(empty, { elementId: first.elementId, documentIds: ["doc-a", "doc-b", "doc-a"] });
  check("12 a link saves each document once", JSON.stringify(linked[first.elementId].documentIds) === JSON.stringify(["doc-a", "doc-b"]), JSON.stringify(linked[first.elementId]));
  check("12 a link records \"I have this\" (the person's own act)", linked[first.elementId].state === "provided" && linked[first.elementId].providedVia === "document-link", JSON.stringify(linked[first.elementId]));
  const answered = recordLinkedDocuments(recordDepthAnswer(empty, { elementId: second.elementId, questionId: "q", answerText: "The signed contract" }), { elementId: second.elementId, documentIds: ["doc-c"] });
  check("12 a link keeps what the person wrote and how they said they have it", answered[second.elementId].userText === "The signed contract" && answered[second.elementId].providedVia === "depth-answer");
  const unlinked = recordLinkedDocuments(linked, { elementId: first.elementId, documentIds: [] });
  check("12 unlinking every document keeps \"I have this\"", unlinked[first.elementId].state === "provided" && unlinked[first.elementId].documentIds === undefined, JSON.stringify(unlinked[first.elementId]));
  const declined = recordCannotProvide(linked, { elementId: first.elementId, questionId: "q" });
  check("12 \"I don't have this\" clears the linked documents", declined[first.elementId].documentIds === undefined, JSON.stringify(declined[first.elementId]));
  const pressedAgain = recordDepthAnswer(linked, { elementId: first.elementId, questionId: "q", answerText: "" });
  check("12 pressing \"I have this\" again keeps the links", (pressedAgain[first.elementId].documentIds ?? []).length === 2);

  const saved = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, situation: { record: { where: "nothing", side: "starting", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind.id } }, flow: { elementStates: recordLinkedDocuments(linked, { elementId: second.elementId, documentIds: ["doc-gone"] }) } } } as unknown as Checkpoint);
  const lines = scResults(saved).elements;
  const lineOf = (id: string) => lines.find((each) => each.elementId === id)!;
  check("12 the links are on their line after a reload", JSON.stringify(lineOf(first.elementId).documentIds) === JSON.stringify(["doc-a", "doc-b"]) && lineOf(third.elementId).documentIds.length === 0);
  check("12 the count is the items with a document that still exists (a deleted one links nothing)", linkedCount(lines, new Set(["doc-a", "doc-b"])) === 1, String(linkedCount(lines, new Set(["doc-a", "doc-b"]))));
  check("12 with no documents, no item counts", linkedCount(lines, new Set()) === 0);
  // Review of Part 2.4: a link-only "I have this" whose documents are all gone shows as not recorded (never pressed); one
  // the person pressed stays; the saved ids are read only through linkedNow; a flip from "I don't have this" drops its text.
  check("12 a link-only \"I have this\" with its documents gone shows as not recorded", recordedNow(lineOf(second.elementId), new Set(["doc-a"])) === null && lineOf(second.elementId).haveByLink);
  check("12 a link-only \"I have this\" with a document still there shows as recorded", recordedNow(lineOf(first.elementId), new Set(["doc-b"])) === "have");
  const pressedThenGone = scResults(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, situation: { record: { where: "nothing", side: "starting", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind.id } }, flow: { elementStates: recordLinkedDocuments(recordDepthAnswer(empty, { elementId: third.elementId, questionId: "q", answerText: "" }), { elementId: third.elementId, documentIds: ["doc-gone"] }) } } } as unknown as Checkpoint)).elements.find((each) => each.elementId === third.elementId)!;
  check("12 an \"I have this\" the person pressed stays when its linked document is gone", recordedNow(pressedThenGone, new Set()) === "have" && !pressedThenGone.haveByLink);
  check("12 linkedNow keeps only documents that still exist", JSON.stringify(linkedNow(lineOf(first.elementId), new Set(["doc-b", "doc-z"]))) === JSON.stringify(["doc-b"]));
  const flipped = recordLinkedDocuments(recordCannotProvide(empty, { elementId: third.elementId, questionId: "q", answerText: "I don't have that" }), { elementId: third.elementId, documentIds: ["doc-a"] });
  check("12 a link after \"I don't have this\" does not keep that answer's words", flipped[third.elementId].userText === undefined && flipped[third.elementId].state === "provided", JSON.stringify(flipped[third.elementId]));

  const blocks = fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/ResultsBlocks.tsx"), "utf8");
  // Through the case's one save route since the checklist moved to the Overview (fix list of 22 Dec 2026, items 2 and 3).
  const linksWriter = fs.readFileSync(path.join(process.cwd(), "src/lib/case-system/evidence/documentLinks.ts"), "utf8");
  check("12 the screen saves links through the one route, written to the element map by recordLinkedDocuments", /send\(\{ links: \[\{ elementId: line\.elementId, elementName: line\.name, documentIds \}\] \}\)/.test(blocks) && /map = recordLinkedDocuments\(map, \{ elementId: link\.elementId, documentIds: link\.documentIds \}\)/.test(linksWriter));
  check("12 the screen lists the case's own documents and never a court decision", /\/api\/workspace\/documents\?caseId=/.test(blocks) && /row\.user_type !== COURT_DECISION_TYPE/.test(blocks));
  check("12 the checklist shows the count from linkedCount, in the shared words", /RESULTS_ELEMENT_LINK_COUNT\(linkedCount\(lines, existing\), lines\.length\)/.test(blocks) && /const lines = \[\.\.\.results\.elements, \.\.\.results\.raise\]/.test(blocks));
  check("12 the buttons show recordedNow once the documents are known", /aria-pressed=\{shownRecorded\(line\) === value\}/.test(blocks) && /documents === null \? line\.recorded : recordedNow\(line, existing\)/.test(blocks));
  check("12 the screen reads the saved ids only through linkedNow", !/line\.documentIds/.test(blocks));
  for (const words of [RESULTS_ELEMENT_LINK, RESULTS_ELEMENT_LINKED, RESULTS_ELEMENT_NO_DOCUMENTS]) check(`12 the screen keeps no copy of "${words}"`, !blocks.includes(words));
}

// 13. The person being sued's points to raise, on the checklist (round of 15 Dec 2026, A4).
{
  const T2_KIND = "sc-claim-contractor-poor-or-incomplete-work";
  const servedWith = (kind: string, flow: Record<string, unknown> = {}) => caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10", courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind } }, flow } } as unknown as Checkpoint);
  const t2 = scResults(servedWith(T2_KIND));
  const t2Kind = CLAIM_TYPES.find((type) => type.id === T2_KIND)!;
  check("13 T2's kind (no view of its own for the person being sued) shows the kind's own points to raise", t2.raise.some((line) => line.key === `${T2_KIND}|consideration|dispute-quality-cpw`) && t2.raise.every((line) => line.elementId === raiseElementId(line.key.split("|")[2])), t2.raise.map((line) => line.key).join(", "));
  check("13 ... in the kind's own words (no new wording)", t2.raise.length > 0 && t2.raise.every((line) => { const item = [...t2Kind.defendantConsiderations, ...claimTypeForSide(t2Kind, true).defendantConsiderations].find((each) => line.key.endsWith(`|${each.id}`)); return Boolean(item) && line.name === item!.name; }));
  // Over every kind: the person being sued's points are checklist lines only, never also in the law below; no point is a
  // deadline line; no raise id is any kind's element id; the person suing has none.
  const elementIds = new Set(SC.flatMap((type) => type.plaintiffElements.map((element) => element.id)));
  const twiceShown: string[] = [], deadlineRaised: string[] = [], collide: string[] = [], suingRaise: string[] = [], toSuing: string[] = [];
  let kindsWithPoints = 0;
  for (const type of SC) {
    const sued = scResults(servedWith(type.id));
    // A kind's own point (not its side's view: a kind written for the person being sued, "sc-defence-", says "you" to them,
    // rightly) whose library words name the people from the person suing's side shows only in its approved point-of-view
    // words: its approved name, none of the swapped passages, and never "the other side / person / party".
    for (const line of sued.raise) {
      if (isDefendantSideKind(type.id) || !line.key.startsWith(`${type.id}|`)) continue;
      const item = type.defendantConsiderations.find((each) => line.key === `${type.id}|consideration|${each.id}`);
      if (!item || !needsPointOfView(item)) continue;
      const wording = RAISE_POINT_WORDING[line.key];
      const shown = `${line.name} ${line.text}`;
      if (!wording || line.name !== (wording.name ?? item.name) || (wording.swap ?? []).some(([from]) => shown.includes(from)) || /\bthe other (?:person|side|party|neighbour|owner|co-owner|roommate)\b/i.test(shown)) toSuing.push(line.key);
    }
    if (sued.considerations.length) twiceShown.push(type.id);
    if (sued.raise.some((line) => DEADLINE_LINE_ITEMS.includes(line.key))) deadlineRaised.push(type.id);
    if (sued.raise.some((line) => elementIds.has(line.elementId))) collide.push(type.id);
    if (sued.raise.length) kindsWithPoints += 1;
    if (scResults(recordWith({ "sc-orient-dispute-category": type.id })).raise.length) suingRaise.push(type.id);
  }
  check("13 the person being sued: the points are on the checklist, never also in the law below", twiceShown.length === 0, twiceShown.slice(0, 5).join(", "));
  check("13 no point to raise is a notice or time limit (the deadlines are the person suing's)", deadlineRaised.length === 0, deadlineRaised.slice(0, 5).join(", "));
  check("13 a point's id in the element map is never an element's id", collide.length === 0, collide.join(", "));
  check("13 the person suing has no points to raise (their page is unchanged)", suingRaise.length === 0, suingRaise.slice(0, 5).join(", "));
  check("13 a kind's point written from the person suing's side is shown to the person being sued only in its point-of-view words", toSuing.length === 0, toSuing.join(", "));
  // The point-of-view table (copy/raisePointWording.ts): each entry is a real point that needs it, each swapped passage is
  // in the library's words (a library change fails here, never half-applied), and the owner's two names word for word.
  const pointOf = (key: string) => { const [kind, , id] = key.split("|"); return CLAIM_TYPES.find((type) => type.id === kind)?.defendantConsiderations.find((item) => item.id === id); };
  const badEntries = Object.entries(RAISE_POINT_WORDING).filter(([key, wording]) => { const item = pointOf(key); return !item || !needsPointOfView(item) || (wording.swap ?? []).some(([from]) => !`${item.plainExplanation} ${item.whenThisComesUp}`.includes(from)); }).map(([key]) => key);
  check("13 every point-of-view entry is a point that needs it, and each passage it swaps is in the library's words", badEntries.length === 0 && Object.keys(RAISE_POINT_WORDING).length >= 30, badEntries.join(", "));
  const approved = scResults(servedWith("sc-claim-minor-assault-or-battery")).raise.map((line) => line.name).concat(scResults(servedWith("sc-claim-group-prize-dispute")).raise.map((line) => line.name));
  check("13 the owner's two approved names show word for word", approved.includes("That the person suing agreed to the contact, or that it was not your fault") && approved.includes("That the person suing was not in the pool for the winning draw"), approved.join(" | "));
  check("13 most kinds give the person being sued at least one point (the check can see them)", kindsWithPoints > SC.length / 2, `${kindsWithPoints} of ${SC.length}`);
  // The story fit chooses from the same list page 2 draws.
  const list = storyFitList(servedWith(T2_KIND));
  check("13 the story-fit list offers T2's kind's points", Boolean(list?.items.some((item) => item.key === considerationKey("dispute-quality-cpw"))), (list?.items ?? []).map((item) => item.key).filter((key) => key.startsWith("consideration:")).join(", "));
  // "I'm not sure": saved as a recorded absence, shown as pressed, and every other button and a link replace it.
  const point = t2.raise[0];
  const map = withElements({}, [{ id: point.elementId, name: point.name }]);
  const unsure = recordUnsure(recordLinkedDocuments(map, { elementId: point.elementId, documentIds: ["doc-a"] }), { elementId: point.elementId, questionId: "q" });
  check("13 \"I'm not sure\" is cannot-provide, marked unsure, with no document linked", unsure[point.elementId].state === "cannot-provide" && unsure[point.elementId].unsure === true && unsure[point.elementId].documentIds === undefined, JSON.stringify(unsure[point.elementId]));
  const read = (saved: Record<string, unknown>) => scResults(servedWith(T2_KIND, { elementStates: saved })).raise.find((line) => line.elementId === point.elementId)?.recorded;
  check("13 a reload shows \"I'm not sure\" pressed", read(unsure) === "unsure", String(read(unsure)));
  check("13 \"I have this\", \"I don't have this\" and a link each replace it", read(recordDepthAnswer(unsure, { elementId: point.elementId, questionId: "q", answerText: "" })) === "have" && read(recordCannotProvide(unsure, { elementId: point.elementId, questionId: "q" })) === "dont" && read(recordLinkedDocuments(unsure, { elementId: point.elementId, documentIds: ["doc-a"] })) === "have");
  const evidence = evidenceRecordOf(servedWith(T2_KIND, { elementStates: unsure }), []);
  check("13 the evidence record reads it as not sure", evidence.items.find((item) => item.elementId === point.elementId)?.answer === "not-sure");
  const blocks = fs.readFileSync(path.join(process.cwd(), "app/builder/_flow/ResultsBlocks.tsx"), "utf8");
  // E10 (round of 15 Dec 2026): "What you will need to show" gets "I'm not sure" too. PROPERTY: every checklist line the
  // screen draws is given the one list of buttons, and that list holds all three of the shared words.
  check("13 the screen: one list of three buttons from the shared words (I have this, I don't have this, I'm not sure)", /const CHECKLIST_BUTTONS = \[\[RESULTS_ELEMENT_HAVE, "have"\], \[RESULTS_ELEMENT_DONT, "dont"\], \[RESULTS_ELEMENT_UNSURE, "unsure"\]\] as const;/.test(blocks) && !blocks.includes(RESULTS_ELEMENT_UNSURE));
  // A further argument (F2: the item is part of the ground above) may follow the buttons; the buttons are still the third.
  const drawn = [...blocks.matchAll(/checklistItem\(line, "([^"]+)", (\w+)[,)]/g)].map((found) => `${found[1]}:${found[2]}`);
  check("13 every checklist line (what to show, and the points to raise) gets the three buttons, so T1 has \"I'm not sure\"", drawn.length >= 2 && drawn.includes("results-element:CHECKLIST_BUTTONS") && drawn.includes("results-raise:CHECKLIST_BUTTONS") && drawn.every((each) => each.endsWith(":CHECKLIST_BUTTONS")), JSON.stringify(drawn));
  const showLine = scResults(servedWith(T2_KIND, {})).elements[0];
  const showMap = showLine ? recordUnsure(withElements({}, [{ id: showLine.elementId, name: showLine.name }]), { elementId: showLine.elementId, questionId: "q" }) : {};
  const showRead = showLine ? scResults(servedWith(T2_KIND, { elementStates: showMap })).elements.find((line) => line.elementId === showLine.elementId)?.recorded : undefined;
  check("13 \"I'm not sure\" on a line of what to show is read back pressed, as on a point (the one reader, scResults)", Boolean(showLine) && showRead === "unsure", String(showRead));
  check("13 the screen draws the points under their side's heading, on the checklist", /results\.raise\.map\(\(line\) => checklistItem\(line, "results-raise", CHECKLIST_BUTTONS\)\)/.test(blocks) && /headings\.considerations/.test(blocks));
  check("13 the screen names each document by the evidence record, never its file name", /evidenceRecordOf\(null, rows, formatForPerson\)\.documents\.map\(\(doc\) => \(\{ id: doc\.id, name: documentLine\(doc\) \}\)\)/.test(blocks) && !/original_name/.test(blocks));
}

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe Small Claims results step: every check passed.");
