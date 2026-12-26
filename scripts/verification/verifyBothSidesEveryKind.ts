/**
 * BOTH SIDES, EVERY KIND, ALL THREE COURTS (site owner, 30 Nov 2026: "both sides for every kind (the 196 kinds, both
 * sides, all three courts)"). A sizing suite: it states the property and counts what breaks it. No browser, no AI.
 *
 * Small Claims, for every kind in CLAIM_TYPES, for the person suing (nothing filed yet, and a claim already filed) and
 * for the person being sued (served with a Plaintiff's Claim, Form 7A):
 *   Q1  the case record reads the person's side as given (a record that loses the side makes every check below moot);
 *   Q2  the Questions page (missingFacts "questions") never asks the person suing about their own Defence (rule (u),
 *       tests/browser/acceptance/rules.ts roleProblems, run as is) and asks "whether a Defence is filed" in the suing
 *       side's own question (sc-defence-filed), never the defendant's (sc-defendant-defence-filed);
 *   Q3  the Questions page never asks the person being sued about a claim of their own ("you are claiming", "your
 *       claim", "has the other party been served"): a pattern written here, since rules.ts has none for this side;
 *   Q4  no question asked of a side is one the question bank itself marks for the other side only (its appliesWhen
 *       requires role = plaintiff or role = defendant): the bank's own declaration, read, not restated;
 *   Q5  what the person wants is asked once, in the fact that is their side's (the person suing's "wants", the person
 *       being sued's "outcome": site owner's round of 18 Dec 2026, A5, T2 was never asked it), and a page-1 answer to
 *       whether someone owes them money (a claim of their own) never fills it (T2's "What you want" showed that answer);
 *   Q6  the story's "I want ..." is held as the person suing's wants, never as the person being sued's (S3's "I want the
 *       claim dismissed." was: page 2 listed it, every other page hid it); their outcome stays their page-1 answer (A5);
 *   S1  the next step the results card opens on for that side (StageAnswerPanel's own order: the kind's notice step
 *       first for the person starting a case, else suggestedStageFor at the stage the start answers settle) is a stage
 *       of that side or of either side (findStage(id).side), never the other side's own;
 *   R1  the results step draws for that side: responding is true only for the person being sued, so ResultsBlocks
 *       shows RESULTS_HEADINGS_RESPONDING for them and RESULTS_HEADINGS for the person suing;
 *   R2  the kind whose content is drawn is that side's: the person being sued sees a defendant-side view
 *       (kindForSide: a sc-defence-* kind or the generic served view), never the plaintiff's kind;
 *   R2b the person suing with a kind written for the person responding (sc-defence-*): reported apart;
 *   R3  the two-year limitation line (the deadline to START a case) is drawn for the person suing and never for the
 *       person being sued (scResults: "Not for the person being sued");
 *   R4  the checklist buttons' data exist on both sides: where elements are drawn, an element saved "provided" reads
 *       back "have" and one saved "cannot-provide" reads back "dont" (ElementLine.recorded);
 *   R5  the person being sued is asked about a claim of their own once (ownClaimOf "ask"); the person suing never is;
 *   R6  no element or consideration drawn for the person being sued speaks to the person suing ("you are claiming",
 *       "the person you are suing"), except "you are claiming" in the claim back kind, where the person sued is claiming.
 * Every court (Small Claims, Civil, Family), each side (plaintiff / defendant, applicant / respondent):
 *   C1  "what has happened so far" offers only stages of the person's side or either side (stageChoices);
 *   C2  a stage of the other side, picked at the start, is never taken as the person's step (stepFromSituation: null);
 *   C3  every stage suggestedStageFor gives that side, at each confirmed stage it can have, is that side's or either
 *       side's;
 *   C4  rule (u) on the step's published answer: an either-side step shown to the person who started the case
 *       (withoutOtherSidesStep, sideKnown) never says "A defendant who disputes the claim must";
 *   C5  wider than rule (u): no sentence of an either-side step's published answer opens on the other side's own step
 *       ("A defendant who ..." / "A respondent who ..." for the side bringing it; "A plaintiff who ..." /
 *       "An applicant who ..." for the side responding), after withoutOtherSidesStep.
 * Self-tests: each check's predicate fails on a planted case.
 *
 * Not covered: Civil and Family have no kinds yet and their questions are not the Questions page's (FLOW_QUESTIONS is
 * Small Claims only); forms and fees by side are another suite's.
 *
 * Failure it exists to catch: one side's question, step, headings or content shown to the other side, on a kind or a
 * stage no acceptance story reaches.
 */
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { contextOfFile, factApplies } from "../../src/lib/case-system/caseFile/factRegistry";
import { missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { withStoryStated } from "../../src/lib/case-system/flow/storyStated";
import { storyAnswers } from "../../src/lib/case-system/flow/storyAnswers";
import { QUESTION_BANK, type FactCondition } from "../../src/lib/case-system/intake/questionBank";
import { LIMITATION_KEY, ownClaimOf, scResults } from "../../src/lib/case-system/results/scResults";
import { GENERIC_SERVED_VIEW, isDefendantSideKind, kindForSide } from "../../src/lib/case-system/intake/roleView";
import { RESULTS_HEADINGS, RESULTS_HEADINGS_RESPONDING } from "../../src/lib/case-system/copy/flowCopy";
import { findStage, stagesForPathway, type StagePathway } from "../../src/lib/case-system/stage-map/stageMap";
import { suggestedStageFor } from "../../src/lib/case-system/stage-map/suggestedStep";
import { suggestedNoticeStep } from "../../src/lib/case-system/claim-types/noticeStep";
import { stageChoices, stageFromSituation, stepFromSituation, type Situation } from "../../src/lib/case-system/situation/situation";
import { publishedBlockFor } from "../../src/lib/content-library/publishedLibrary";
import { withoutOtherSidesStep } from "../../src/lib/content-library/sideOwnSentences";
import { sentences } from "../../src/lib/case-system/sentences";
import { askedPart, roleProblems, type Journey, type SavedScreen } from "../../tests/browser/acceptance/rules";

const started = Date.now();
let failures = 0;
/**
 * The checks that fail today, by cause (the sizing run of 30 Nov 2026, site owner's step A). Keyed by the check's name
 * without its count. Only shrinks: a failure not listed fails the suite; a listed check that passes fails until its entry
 * is deleted (the fix PR deletes it). Each entry says its cause and label.
 */
const KNOWN: Record<string, string> = {
  "suing, nothing filed: R2b a kind written for the person responding is not drawn as is to the person suing": "not yet decided: a sc-defence-* kind picked by the person suing is drawn as written (roleView.ts kindForSide maps only for the person responding)",
  "suing, claim filed: R2b a kind written for the person responding is not drawn as is to the person suing": "not yet decided: the same as above",
};
const knownSeen = new Set<string>();
const keyOf = (name: string) => name.replace(/ \(\d+\/\d+\)$/, "");
function check(name: string, ok: boolean, detail = "") {
  const known = !ok && KNOWN[keyOf(name)];
  if (known) knownSeen.add(keyOf(name));
  console.log(`${ok ? "pass" : known ? "KNOWN" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}${known ? `\n      known: ${known}` : ""}`);
  if (!ok && !known) failures += 1;
}
/** Failures by kind, as a count and the first examples. */
function checkMany(name: string, bad: string[], total: number) {
  check(`${name} (${total - bad.length}/${total})`, bad.length === 0, `${bad.length} failing; first: ${bad.slice(0, 6).join(" | ")}`);
}

type SideName = "bringing" | "responding";
const OWN: Record<SideName, string[]> = { bringing: ["plaintiff", "applicant"], responding: ["defendant", "respondent"] };
/** A step is the side's own, or either side's (or no step at all: a gap, said elsewhere, not the other side's). */
const stepFitsSide = (stepId: string, side: SideName) => !stepId || (() => { const s = findStage(stepId)?.side; return s === "both" || (!!s && OWN[side].includes(s)); })();

// ---- Small Claims records --------------------------------------------------------------------------------------------
const ID = "00000000-0000-4000-8000-000000000001";
const SC_SITUATIONS: Record<string, { side: SideName; situation: Situation & Record<string, unknown> }> = {
  "suing, nothing filed": { side: "bringing", situation: { where: "starting", court: "small-claims" } },
  "suing, claim filed": { side: "bringing", situation: { where: "starting", court: "small-claims", filed: "something" } as Situation & Record<string, unknown> },
  "being sued": { side: "responding", situation: { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10" } as Situation & Record<string, unknown> },
};

function recordOf(kind: string, situation: object, elementStates?: Record<string, unknown>): CaseFile {
  return caseFileOf({
    version: 1, flowId: ID, courtPath: "small-claims", revision: ID,
    sections: { situation: { record: { ...situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind } }, ...(elementStates ? { flow: { elementStates } } : {}) },
  } as unknown as Checkpoint);
}

const BANK = new Map(QUESTION_BANK.map((q) => [q.id, q]));
/** What the person wants: the person suing's (wants) and the person being sued's (outcome); exactly one applies to a side. */
const WANT_FACTS: readonly string[] = ["wants", "outcome"];
/** The words the Questions page shows for a question: its own words here, else the bank's. */
const wordsOf = (field: string, words?: string) => words ?? BANK.get(field)?.text ?? field;

/** The role a bank condition requires (top level or inside "all"; inside "any" only when every branch requires it). */
function requiredRole(condition: FactCondition | undefined): string | null {
  if (!condition) return null;
  if ("all" in condition) return condition.all.map(requiredRole).find(Boolean) ?? null;
  if ("any" in condition) { const roles = condition.any.map(requiredRole); return roles.every((r) => r && r === roles[0]) ? roles[0] : null; }
  return condition.field === "role" && condition.op === "equals" ? String(condition.value) : null;
}
const BANK_ROLE: Record<SideName, string> = { bringing: "bringing", responding: "responding" };

/** Rule (u), as the acceptance script runs it, on the Questions page's words. */
const ownDefenceAsked = (questions: string[]) =>
  roleProblems({ start: "starting" } as unknown as Journey, { step: "q", screen: "Questions", text: "", bodyWithoutFooter: "", questions, emptyFields: [], console: [], flow: "v2" } as SavedScreen);
/** A claim of the person's own, asked of the person being sued (no rules.ts pattern exists for this side). */
const OWN_CLAIM_WORDS = /\byou(?:'re| are)? claiming\b|\byour claim\b|\bhave you served\b|\bthe other party been (?:formally )?served\b/i;
const asksOwnClaim = (questions: string[]) => questions.map((q) => askedPart(q)).filter((q) => OWN_CLAIM_WORDS.test(q));
/** Content written to the person suing. */
const SPEAKS_TO_SUING = /\byou(?:'re| are) claiming\b|\bthe (?:person|people|defendant|party) you are suing\b/i;
// The one kind where the person being sued makes a claim of their own (their claim back, Form 10A): there "you are claiming"
// speaks to them, rightly (its amount part quotes the guide's "[f]ill in the amount that you are claiming", whose list applies
// to "both the plaintiff's claim and defendant's claim"; batch 3 of the amount parts, owner 26 Dec 2026). "The person you are
// suing" is still caught there.
const OWN_CLAIM_BACK_KINDS = new Set(["sc-defence-want-to-claim-back"]);
const speaksToSuing = (kindId: string | null | undefined, text: string): boolean =>
  SPEAKS_TO_SUING.test(OWN_CLAIM_BACK_KINDS.has(kindId ?? "") ? text.replace(/\byou(?:'re| are) claiming\b/gi, "") : text);

/** The step the results card opens on (StageAnswerPanel's order, with no step saved and no story). */
function cardStep(kind: string, side: SideName, situation: Situation): string {
  const confirmedStage = stageFromSituation(situation)?.stage ?? null;
  const responding = side === "responding";
  const notice = suggestedNoticeStep({ claimTypeId: kind, story: "", courtPath: "small-claims" });
  const noticeFirst = !responding && (confirmedStage === "starting-case" || !confirmedStage) && Boolean(notice) && stagesForPathway("small-claims").some((s) => s.id === notice);
  return noticeFirst ? (notice as string) : stepFromSituation(situation, "small-claims") || suggestedStageFor("small-claims", confirmedStage, responding, "");
}

const kinds = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims");
console.log(`      ${kinds.length} Small Claims kinds (${kinds.filter((k) => isDefendantSideKind(k.id)).length} written for the person responding), ${CLAIM_TYPES.length} kinds in all`);
check("every kind is a Small Claims kind (Civil and Family have none yet)", kinds.length === CLAIM_TYPES.length && kinds.length > 100, `${kinds.length} of ${CLAIM_TYPES.length}`);

for (const [label, { side, situation }] of Object.entries(SC_SITUATIONS)) {
  const bad: Record<string, string[]> = { Q1: [], Q2: [], Q2b: [], Q3: [], Q4: [], Q5: [], S1: [], R1: [], R2: [], R2b: [], R3: [], R4: [], R5: [], R6: [] };
  let kindInContext = 0, withElements = 0, noStep = 0;
  for (const type of kinds) {
    const kind = type.id;
    const record = recordOf(kind, situation);
    const context = contextOfFile(record);
    if (context.side !== side) bad.Q1.push(`${kind}: side ${context.side}`);
    if (context.claimKind === kind) kindInContext += 1;

    // The Questions page.
    const asked = missingFacts(record, "questions");
    const words = asked.map((q) => wordsOf(q.field, q.words));
    if (side === "bringing") {
      const own = ownDefenceAsked(words);
      if (own.length) bad.Q2.push(`${kind}: ${own[0]}`);
      if (asked.some((q) => q.field === "sc-defendant-defence-filed")) bad.Q2b.push(`${kind}: asks sc-defendant-defence-filed`);
    } else {
      const own = asksOwnClaim(words);
      if (own.length) bad.Q3.push(`${kind}: "${own.join('" / "').slice(0, 160)}"`);
    }
    // What they want, asked once, in the fact that is this side's (the registry's, never restated here).
    const wantAsked = asked.filter((q) => q.facts.some((fact) => WANT_FACTS.includes(fact)));
    const ownWant = WANT_FACTS.filter((fact) => factApplies(fact, context));
    if (wantAsked.length !== 1 || ownWant.length !== 1 || !(wantAsked[0].facts as readonly string[]).includes(ownWant[0])) bad.Q5.push(`${kind}: asked ${wantAsked.map((q) => `${q.field} (${q.facts.join(",")})`).join(", ") || "none"}; the side's own: ${ownWant.join(",") || "none"}`);
    const otherOnly = asked.filter((q) => { const role = requiredRole(BANK.get(q.field)?.appliesWhen); return role !== null && role !== BANK_ROLE[side]; });
    if (otherOnly.length) bad.Q4.push(`${kind}: ${otherOnly.map((q) => `${q.field} (bank: role=${requiredRole(BANK.get(q.field)?.appliesWhen)})`).join(", ")}`);

    // The step.
    const step = cardStep(kind, side, situation);
    if (!step) noStep += 1;
    if (!stepFitsSide(step, side)) bad.S1.push(`${kind}: ${step} (side ${findStage(step)?.side})`);

    // The results step.
    const r = scResults(record);
    if (r.responding !== (side === "responding")) bad.R1.push(`${kind}: responding=${r.responding}`);
    if (side === "responding") {
      if (r.claimTypeId !== kindForSide(kind, true).kindId || !(isDefendantSideKind(r.claimTypeId ?? "") || r.claimTypeId === GENERIC_SERVED_VIEW)) bad.R2.push(`${kind}: draws ${r.claimTypeId}`);
      if (r.deadlines.some((line) => line.key === LIMITATION_KEY)) bad.R3.push(`${kind}: limitation line drawn`);
      if (ownClaimOf(record) !== "ask") bad.R5.push(`${kind}: ownClaimOf ${ownClaimOf(record)}`);
      const speaks = [...r.elements, ...r.considerations].filter((line) => speaksToSuing(r.claimTypeId, `${line.name} ${line.text}`));
      if (speaks.length) bad.R6.push(`${kind}: ${speaks[0].key} "${`${speaks[0].name} ${speaks[0].text}`.match(SPEAKS_TO_SUING)?.[0]}"`);
    } else {
      if (isDefendantSideKind(kind)) { if (r.claimTypeId === kind) bad.R2b.push(kind); }
      else if (r.claimTypeId !== kind) bad.R2.push(`${kind}: draws ${r.claimTypeId}`);
      if (!r.deadlines.some((line) => line.key === LIMITATION_KEY)) bad.R3.push(`${kind}: no limitation line`);
      if (ownClaimOf(record) !== "not-theirs") bad.R5.push(`${kind}: ownClaimOf ${ownClaimOf(record)}`);
    }
    // The checklist buttons' data, both sides.
    if (r.elements.length) {
      withElements += 1;
      const first = r.elements[0].elementId, last = r.elements[r.elements.length - 1].elementId;
      const saved = scResults(recordOf(kind, situation, first === last ? { [first]: { state: "provided" } } : { [first]: { state: "provided" }, [last]: { state: "cannot-provide" } }));
      const read = (id: string) => saved.elements.find((line) => line.elementId === id)?.recorded;
      if (read(first) !== "have" || (first !== last && read(last) !== "dont")) bad.R4.push(`${kind}: ${first}=${read(first)}${first !== last ? `, ${last}=${read(last)}` : ""}`);
    }
  }
  console.log(`\n      ${label}: ${kinds.length} kinds; kind held as confirmed in the record's context on ${kindInContext}; elements drawn on ${withElements}; no step on ${noStep}`);
  const n = kinds.length;
  checkMany(`${label}: Q1 the record reads the side`, bad.Q1, n);
  if (side === "bringing") {
    checkMany(`${label}: Q2 the Questions page never asks about their own Defence (rule (u))`, bad.Q2, n);
    checkMany(`${label}: Q2 "is a Defence filed" asked in the suing side's question`, bad.Q2b, n);
  } else checkMany(`${label}: Q3 the Questions page never asks about a claim of their own`, bad.Q3, n);
  checkMany(`${label}: Q4 no question the bank marks for the other side only`, bad.Q4, n);
  checkMany(`${label}: Q5 what they want is asked once, in their own side's fact`, bad.Q5, n);
  checkMany(`${label}: S1 the card's step is the side's own or either side's`, bad.S1, n);
  checkMany(`${label}: R1 the results step draws under this side's headings`, bad.R1, n);
  checkMany(`${label}: R2 the content drawn is this side's view`, bad.R2, side === "bringing" ? n - kinds.filter((k) => isDefendantSideKind(k.id)).length : n);
  if (side === "bringing") checkMany(`${label}: R2b a kind written for the person responding is not drawn as is to the person suing`, bad.R2b, kinds.filter((k) => isDefendantSideKind(k.id)).length);
  checkMany(`${label}: R3 the limitation line (to start a case) only for the person suing`, bad.R3, n);
  checkMany(`${label}: R4 the checklist buttons' saved answers read back`, bad.R4, withElements);
  checkMany(`${label}: R5 a claim of their own asked only of the person being sued`, bad.R5, n);
  if (side === "responding") checkMany(`${label}: R6 nothing drawn speaks to the person suing`, bad.R6, n);
}

// The headings ResultsBlocks draws (its own merge, app/builder/_flow/ResultsBlocks.tsx): the responding set must replace
// every heading that speaks to the person suing.
const headingsFor = (responding: boolean): Record<string, string> => (responding ? { ...RESULTS_HEADINGS, ...RESULTS_HEADINGS_RESPONDING } : RESULTS_HEADINGS);
const differ = Object.keys(RESULTS_HEADINGS_RESPONDING).filter((key) => headingsFor(true)[key] === headingsFor(false)[key]);
check("R1 the person being sued's checklist and considerations headings are not the person suing's", differ.length === 0 && Object.keys(RESULTS_HEADINGS_RESPONDING).length >= 2, differ.join(", "));

// ---- Every court, each side: stages and published answers -----------------------------------------------------------
const COURTS: StagePathway[] = ["small-claims", "civil", "family"];
const CONFIRMED: Record<SideName, string[]> = { bringing: ["starting-case", "conference", "motion", "urgent", "trial", "enforcement"], responding: ["starting-case", "responding", "conference", "motion", "urgent", "trial", "enforcement"] };
const OTHER_SIDES_STEP: Record<SideName, RegExp> = { bringing: /^An? (?:defendant|respondent) who\b/, responding: /^An? (?:plaintiff|applicant) who\b/ };
const RULE_U = /\bA defendant who disputes the claim must\b/;
const FIELDS = ["whatsHappening", "whatToDoNext", "yourDeadline", "whatHappensAfter"] as const;
const answerOf = (stageId: string) => {
  const block = publishedBlockFor(stageId);
  return block ? { answer: { sections: FIELDS.map((field) => ({ heading: field, text: String(block[field] ?? "") })) } } : null;
};
const shownText = (stageId: string, side: SideName) => (withoutOtherSidesStep(answerOf(stageId), stageId, { responding: side === "responding", sideKnown: true })?.answer.sections ?? []).map((s) => s.text).join("\n\n");

for (const court of COURTS) {
  for (const side of ["bringing", "responding"] as SideName[]) {
    const who = court === "family" ? (side === "bringing" ? "applicant" : "respondent") : side === "bringing" ? "plaintiff" : "defendant";
    const going = { where: "going", court, started: side === "bringing" ? "me" : "them" } as Situation;
    const choices = stageChoices(going);
    check(`${court}, ${who}: C1 "what has happened so far" offers only their side's or either side's stages (${choices.length})`, choices.length > 0 && choices.every((s) => stepFitsSide(s.id, side)), choices.filter((s) => !stepFitsSide(s.id, side)).map((s) => s.id).join(", ") || "no stages offered");
    const others = stagesForPathway(court).filter((s) => !stepFitsSide(s.id, side) && s.side !== "both");
    const taken = others.flatMap((s) => [going, ...(side === "responding" ? [{ where: "served", court, stage: s.id } as Situation] : [])].map((sit) => ({ ...sit, stage: s.id }) as Situation).filter((sit) => stepFromSituation(sit, court)).map(() => s.id));
    checkMany(`${court}, ${who}: C2 the other side's stage is never taken as theirs`, taken, others.length);
    const suggested = CONFIRMED[side].map((stage) => ({ stage, step: suggestedStageFor(court, stage, side === "responding", "") }));
    const wrong = suggested.filter(({ step }) => !stepFitsSide(step, side)).map(({ stage, step }) => `${stage} -> ${step} (side ${findStage(step)?.side})`);
    checkMany(`${court}, ${who}: C3 each suggested step is theirs or either side's`, wrong, suggested.length);
    const steps = [...new Set([...choices.map((s) => s.id), ...suggested.map((s) => s.step).filter(Boolean)])].filter((id) => findStage(id)?.side === "both" && publishedBlockFor(id));
    if (side === "bringing") checkMany(`${court}, ${who}: C4 rule (u) on every either-side step's published answer`, steps.filter((id) => RULE_U.test(shownText(id, side))), steps.length);
    const c5 = steps.flatMap((id) => sentences(shownText(id, side)).map((x) => x.trim()).filter((x) => OTHER_SIDES_STEP[side].test(x)).map((x) => `${id}: "${x.slice(0, 110)}"`));
    check(`${court}, ${who}: C5 no either-side answer opens a sentence on the other side's own step (${steps.length} steps)`, c5.length === 0, `${c5.length} sentences; ${c5.slice(0, 6).join(" | ")}`);
  }
}

// ---- Self-tests: each predicate fails on a planted case ---------------------------------------------------------------
check("self-test: rule (u) catches \"Have you filed a Defence (Form 9A)\" asked of the person suing", ownDefenceAsked(["Have you filed a Defence (Form 9A) with the court yet?"]).length > 0);
check("self-test: rule (u) passes \"Has the other party filed a Defence\"", ownDefenceAsked(["Has the other party filed a Defence with the court?"]).length === 0);
check("self-test: Q3 catches \"the total dollar amount you are claiming\"", asksOwnClaim(["What is the total dollar amount you are claiming?"]).length > 0);
check("self-test: Q4 reads a role required inside \"all\"", requiredRole({ all: [{ field: "role", op: "equals", value: "bringing" }, { field: "claimServed", op: "equals", value: true }] } as FactCondition) === "bringing");
check("self-test: Q4 does not read a role one \"any\" branch requires", requiredRole({ any: [{ field: "role", op: "equals", value: "bringing" }, { field: "claimServed", op: "truthy" }] } as FactCondition) === null);
const aDefendantStep = stagesForPathway("small-claims").find((s) => s.side === "defendant")!.id;
check("self-test: S1 a defendant's own step fails for the person suing", !stepFitsSide(aDefendantStep, "bringing") && stepFitsSide(aDefendantStep, "responding"));
check("self-test: R6 catches content written to the person suing", SPEAKS_TO_SUING.test("The amount you are claiming must be shown."));
check("self-test: R6 lets the claim back kind say \"you are claiming\", and nowhere else", !speaksToSuing("sc-defence-want-to-claim-back", "The amount you are claiming must be shown.") && speaksToSuing("sc-defence-not-owed", "The amount you are claiming must be shown."));
check("self-test: R6 still catches \"the person you are suing\" in the claim back kind", speaksToSuing("sc-defence-want-to-claim-back", "Name the person you are suing."));
check("self-test: C4 catches the defendant's step in an either-side answer", RULE_U.test("A defendant who disputes the claim must still serve and file a Defence (Form 9A)."));
check("self-test: C5 catches \"An applicant who\" for the side responding", OTHER_SIDES_STEP.responding.test("An applicant who wants a divorce must file Form 8A."));
const plantedSued = recordOf(kinds.find((k) => !isDefendantSideKind(k.id))!.id, SC_SITUATIONS["being sued"].situation);
check("self-test: R1 / R5 a record read for the person being sued is not the person suing's", scResults(plantedSued).responding && ownClaimOf(plantedSued) === "ask");
// Q5, the claim of their own answered on page 1 (the counterclaim question): what they want stays unanswered, and is asked.
{
  const counterclaim = QUESTION_BANK.find((q) => q.id === "sc-defendant-counterclaim")!;
  const answered = caseFileOf({
    version: 1, flowId: ID, courtPath: "small-claims", revision: ID,
    sections: { situation: { record: { ...SC_SITUATIONS["being sued"].situation, courtFrom: "choice" } }, home: { understoodAnswers: [{ id: counterclaim.id, question: counterclaim.text, answer: "No, nobody owes me anything" }] } },
  } as unknown as Checkpoint);
  const stillAsked = missingFacts(answered, "questions").some((q) => q.facts.includes("outcome"));
  check("Q5 a page-1 answer about a claim of their own never fills what the person being sued wants", answered.outcome.state !== "answered" && stillAsked, `outcome ${answered.outcome.state}; asked ${stillAsked}`);
}

// Q6, the story's "I want ..." (build spec story S3, "I want the claim dismissed."): held as the person suing's `wants`; for
// the person being sued, never held as `wants` (a fact that is not theirs: page 2 listed it, every other page hid it), and
// their outcome stays their answer, asked on page 1 (site owner, 20 Dec 2026, A5: "comes only from their answer").
{
  const story = "On November 2, 2026, I was handed a Plaintiff's Claim from the Small Claims Court. She claims $3,200 for her garage roof. I don't think I owe her anything. I want the claim dismissed.";
  const told = (situation: object) => withStoryStated(caseFileOf({
    version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...situation, courtFrom: "choice" } }, story: { text: story } },
  } as unknown as Checkpoint), { story, signedIn: false });
  const sued = told(SC_SITUATIONS["being sued"].situation);
  check("Q6 the story's \"I want ...\" is never held as wants for the person being sued", sued.wants.state !== "answered", JSON.stringify(sued.wants));
  const answer = storyAnswers(sued)["sc-defendant-outcome"] ?? "";
  check("Q6 their outcome is page 1's question, its answer filled from their own words (A5)", sued.outcome.state !== "answered" && missingFacts(sued, "questions").some((q) => q.facts.includes("outcome")) && /dismissed/.test(answer), JSON.stringify({ outcome: sued.outcome, answer }));
  // Only a sentence in which they say what they want (paid run 51358604576, T2 desktop: the reading kept "I think if anyone
  // owes her it's Stoneline, not me." as wants, it became their outcome, and page 1 never asked).
  const t2Story = "I was handed a plaintiff's claim in person on November 13 2026. Grace Whitfield is suing me for $12,000 saying the patio I built cracked. I think if anyone owes her it's Stoneline, not me.";
  const readAsWants = (story: string, value: string, quote: string) => storyAnswers({ ...sued, storyText: story, readStated: { wants: { value, quote } } } as CaseFile)["sc-defendant-outcome"] ?? "";
  check("Q6 a reading's wants that says no wish is never their outcome: page 1 asks", readAsWants(t2Story, "if anyone owes her it's Stoneline, not me", "I think if anyone owes her it's Stoneline, not me.") === "", readAsWants(t2Story, "if anyone owes her it's Stoneline, not me", "I think if anyone owes her it's Stoneline, not me."));
  check("Q6 self-test: a reading's wants that states their wish fills it", /dismissed/.test(readAsWants(story, "the claim dismissed", "I want the claim dismissed.")), readAsWants(story, "the claim dismissed", "I want the claim dismissed."));
  const suing = told(SC_SITUATIONS["suing, nothing filed"].situation);
  check("Q6 self-test: for the person suing the same words are held as what they want", suing.wants.state === "answered" && /dismissed/.test(String(suing.wants.value)), JSON.stringify(suing.wants));
}

console.log(`\nRun time: ${((Date.now() - started) / 1000).toFixed(1)} s`);
// The known list only shrinks: a listed check that now passes must be deleted from KNOWN.
const fixed = Object.keys(KNOWN).filter((key) => !knownSeen.has(key));
check("the known list only shrinks: every listed check still fails (delete a fixed one)", fixed.length === 0, fixed.join(" | "));
console.log(`Known failures left: ${knownSeen.size} (by cause, in KNOWN).`);
if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nBoth sides, every kind, all three courts: every check passed.");
