/**
 * THE ACCEPTANCE SCRIPT'S RULES ON THE RESULTS STEP OF EVERY SMALL CLAIMS KIND, BOTH SIDES (site owner, 28 Nov 2026).
 *
 * The ten acceptance stories reach a few kinds of claim; 8 of their 11 runs once showed no catalogue text at all, because
 * the script answered "I'm not sure" to the kind, so "3 failing rows" said nothing about the other kinds. This runs the
 * same rules (tests/browser/acceptance/rules.ts, never a copy) with no browser and no AI on what the results step and the
 * Forms step's evidence list draw for every Small Claims kind, for the person suing and for the person being sued:
 *   1. rule (f): no sentence of 60+ characters twice, and no source twice in the one source list (one section cited by
 *      different statements is allowed: each statement keeps its own source);
 *   2. rule (c): none of the strings no screen may show;
 *   3. every kind is read for both sides and draws something, with at least one source (a kind that draws nothing would
 *      pass 1 and 2 by being empty);
 *   4. the known list (emptied 28 Nov 2026, when the owner changed the rules for its four rows) only shrinks: a row not on it fails, and a listed row that no longer fails must be deleted;
 *   5. self-tests: a planted repeated sentence, a planted source twice and a planted forbidden string each fail;
 *   6. every checklist, consideration and note item has explanation text of its own, every kind, both sides (site owner,
 *      1 Dec 2026, finding 7), with a self-test;
 *   7. every source is a public link or a decision's citation with its checked date, never a repository file path, and
 *      every decision a shown line cites is listed (review of 3 Dec 2026, G1-G3);
 *   8. "What the other side may raise" never shows to the person suing while the strategy switch (policy/switches.ts) is
 *      "off" or "owner" (this display asks no server, so it cannot know the owner list), or a switch it needs is off
 *      (CLAUDE.md s. 3; site owner, 3 Dec 2026), and does with every switch "everyone", so the check can see it.
 *   9. the case's deadlines (the step's and the own claim's) are listed soonest first on the Overview, the Case file and the
 *      Timeline, and "Your next step" lists every one still to come (round of 15 Dec 2026, C1: T2's December 22 Form 10A
 *      deadline sat below the conference's January 26 disclosure deadline). Page 2's "Your next step" draws the same list
 *      from the saved case, never the dates typed on that visit (owner, 16 Dec 2026): one component reads the owner at the
 *      Overview's step (UpcomingDeadlines.tsx: upcomingCaseDeadlines at stepOfCase), and every page passes it the case.
 *
 * Failure it exists to catch: catalogue text that repeats, or shows a raw value, on a kind no acceptance story reaches.
 */
import { decisionSavedOn } from "../../src/lib/content-library/decisionSaves";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { evidenceForRecord, scResults } from "../../src/lib/case-system/results/scResults";
import { drawnDash } from "../../src/lib/case-system/copy/drawnText";
import { duplicatesOn, forbiddenOn, NEVER_SHOWN_ANYWHERE } from "../../tests/browser/acceptance/rules";
import { practicalFor, SOURCE_SAVED_ON, withoutLines, type PlainLine, type PracticalView } from "../../src/lib/content-library/nextStepPractical";
import { findStage, stagesForPathway } from "../../src/lib/case-system/stage-map/stageMap";
import { sourceName } from "../../src/lib/case-system/stage-map/citations";
import { OWN_CLAIM_STEP, ownClaimStep } from "../../src/lib/case-system/results/ownClaimStep";
import { caseDeadlines, caseDeadlinesShown, caseTimelineDeadlines, upcomingCaseDeadlines } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { OWN_CLAIM_CHECK_WITH_COURT } from "../../src/lib/case-system/copy/flowCopy";
import { FEE_ITEM_BY_ID, feeOn } from "../../src/lib/content-library/courtFees";
import { ALL_EVERYONE, withSwitchStatesSync } from "./switchStatesForTests";
import type { SwitchStates } from "../../src/lib/case-system/policy/switches";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
}

const ID = "00000000-0000-4000-8000-000000000001";
const SIDES = {
  suing: { where: "starting", court: "small-claims" },
  "being sued": { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10" },
} as const;

/** What the step draws, as a screen's text: each line's name and words, then the one source list. */
function drawn(kind: string, situation: object): { results: string; forms: string; sources: number; lines: number } {
  const record = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind } } } } as unknown as Checkpoint);
  const r = scResults(record);
  const lines = [...r.deadlines.map((line) => line.name || line.text), ...[...r.elements, ...r.considerations, ...r.notes].flatMap((line) => [line.name, line.text])].filter(Boolean);
  const results = drawnDash([...lines, "Sources", ...r.sources.map((source) => `${source.url ?? source.citation}${source.verifiedAt ? ` (verified ${source.verifiedAt})` : ""}`), "CourtSimplified"].join("\n"));
  const forms = drawnDash(evidenceForRecord(record).flatMap((category) => [`${category.name}: ${category.why}`, category.examples.join(" · ")]).join("\n"));
  return { results, forms, sources: r.sources.length, lines: lines.length };
}
/** An item with its explanation: words of its own beyond its name. */
const explained = (line: { name: string; text: string }) => Boolean(line.text?.trim()) && line.text.trim() !== line.name?.trim();
const problemsOn = (text: string) => [...duplicatesOn(text), ...forbiddenOn(text, NEVER_SHOWN_ANYWHERE).map((words) => `shows "${words.trim()}"`)];

/** Rows the rules flag that are ordinary words. Only the owner changes the rules; this list only shrinks. */
const KNOWN: Record<string, { problem: string; why: string }> = {};
const kinds = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims");
check("every Small Claims kind is read", kinds.length > 100, String(kinds.length));
const stillKnown = new Set<string>();
for (const [side, situation] of Object.entries(SIDES)) {
  const bad: string[] = [], empty: string[] = [];
  for (const type of kinds) {
    const screen = drawn(type.id, situation);
    const all = [...problemsOn(screen.results), ...problemsOn(screen.forms).map((problem) => `Forms: ${problem}`)];
    const known = KNOWN[`${side}|${type.id}`];
    if (known && all.includes(known.problem)) stillKnown.add(`${side}|${type.id}`);
    const problems = all.filter((problem) => problem !== known?.problem);
    if (problems.length) bad.push(`${type.id}: ${problems.join("; ").slice(0, 300)}`);
    if (!screen.lines || !screen.sources) empty.push(type.id);
  }
  console.log(`      ${side}: ${kinds.length} kinds, ${bad.length} with a new failing row, ${[...stillKnown].filter((key) => key.startsWith(`${side}|`)).length} on the known list`);
  check(`the person ${side}: rules (c) and (f) pass on every kind`, bad.length === 0, bad.join("\n      "));
  check(`the person ${side}: every kind draws something, with a source`, empty.length === 0, empty.join(", "));
  // 6. Every checklist, consideration and note item has its explanation (site owner, 1 Dec 2026, finding 7: "How the amount
  // claimed is worked out" showed with no explanation text to the person being sued).
  const unexplained = kinds.flatMap((type) => {
    const r = scResults(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": type.id } } } } as unknown as Checkpoint));
    return [...r.elements, ...r.considerations, ...r.notes].filter((line) => !explained(line)).map((line) => `${type.id}: "${line.name}"`);
  });
  check(`the person ${side}: every checklist, consideration and note item has explanation text`, unexplained.length === 0, unexplained.join("; "));
  // 7. Sources (review of 3 Dec 2026, G1-G3): each is a public https link or a decision's citation, never a file path of
  // this repository, and each carries its checked date; every decision a shown line cites is in the list (Ryan v.
  // Victoria (City) was quoted and not listed).
  const citedDecision = /\b\d{4} (?:SCC|ONCA|ONSC) \d+\b|\[\d{4}\] \d+ S\.C\.R\. \d+/g;
  const badSources = kinds.flatMap((type) => {
    const r = scResults(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": type.id } } } } as unknown as Checkpoint));
    const listed = new Set(r.sources.map((source) => source.citation));
    const shown = [...r.deadlines, ...r.elements, ...r.considerations, ...r.notes].map((line) => `${line.name} ${line.text}`).join(" ");
    return [
      // A link carries its checked date; a decision carries the day its text was saved from the court's own site, or no
      // date when that is not recorded, and never any other date (site owner, 3 Dec 2026, #645 item 3).
      ...r.sources.filter((source) => !(source.url ? /^https:\/\//.test(source.url) : source.citation) || /(?:^|\s)docs\/|docs\/sources|\.pdf\b|\.txt\b/.test(`${source.url ?? ""} ${source.citation ?? ""}`) || (source.url ? !source.verifiedAt : source.verifiedAt !== null || (source.savedOn ?? null) !== decisionSavedOn(source.citation ?? ""))).map((source) => `${type.id}: ${JSON.stringify(source)}`),
      ...(shown.match(citedDecision) ?? []).filter((found) => !listed.has(found)).map((found) => `${type.id}: ${found} cited, not listed`),
    ];
  });
  check(`the person ${side}: every source is a public link or a decision's citation, with its checked date (a decision: its court-site save date or none), and every decision cited is listed`, badSources.length === 0, badSources.slice(0, 5).join("\n      "));
}

// 8. "What the other side may raise" (CLAUDE.md s. 3; site owner, 3 Dec 2026): never on the page of the person suing while
// the strategy switch is off; the person being sued keeps "What you may be able to raise".
{
  const read = (kind: string, situation: object) => scResults(caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind } } } } as unknown as Checkpoint));
  const suingWith = (states: SwitchStates) => withSwitchStatesSync(states, () => kinds.filter((type) => read(type.id, SIDES.suing).considerations.length > 0).length);
  const off = [{ ...ALL_EVERYONE, strategy: "off" }, { ...ALL_EVERYONE, strategy: "owner" }, { ...ALL_EVERYONE, checkedAnswers: "off" }].map((states) => suingWith(states as SwitchStates)), on = suingWith(ALL_EVERYONE);
  check("the person suing: no kind shows what the other side may raise while the strategy switch, or one it needs, is not \"everyone\"", off.every((count) => count === 0), JSON.stringify(off));
  check("the person suing: with the switch on, the kinds show it again (the check can see it)", on > 0, String(on));
  // On their checklist since A4 (round of 15 Dec 2026: scResults `raise`), with "I'm not sure" and their documents.
  check("the person being sued: some kinds still show what they may be able to raise", kinds.some((type) => read(type.id, SIDES["being sued"]).raise.length > 0));
}

// THE PERSON BEING SUED'S OWN CLAIM, A DEFENDANT'S CLAIM (site owner, 1 Dec 2026, correction to decision 2). Once the
// person being sued says yes to their own claim, the results step shows its step from the map only (stage
// "defendant:considering-defendants-claim" and its practical card): Form 10A, the $108 fee apart from the $77 defence fee,
// the 20 days from the day the defence is filed (or, past them, the leave note), service within six months (r. 8.01 (2))
// and Form 8A. Every kind; never for the person suing, nor before a yes. The person suing who is served with a defendant's
// claim keeps Form 9A and the 20 days after service. Failure it exists to catch: the defendant's claim shown with no step,
// its fee merged into the defence's, or offered to the wrong side.
{
  const TODAY = "2026-12-01";
  const recordOf = (kind: string, situation: object, answers: Record<string, string> = {}) => caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...situation, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kind, ...answers } } } } as unknown as Checkpoint);
  const view = (record: ReturnType<typeof caseFileOf>) => ownClaimStep(record, TODAY);
  const bad: Record<string, string[]> = { shown: [], form: [], fee: [], period: [], leave: [], counted: [], serve: [], proof: [], suing: [], noYes: [] };
  for (const type of kinds) {
    const yes = view(recordOf(type.id, SIDES["being sued"], { defendantsClaim: "Yes" }));
    if (!yes) { for (const list of [bad.shown, bad.form, bad.fee, bad.period, bad.serve, bad.proof]) list.push(type.id); }
    if (yes && !yes.forms.includes("10A")) bad.form.push(type.id);
    if (yes && JSON.stringify(yes.fees.map((fee) => [fee.id, fee.amount])) !== JSON.stringify([["sc-defendants-claim", feeOn("sc-defendants-claim", TODAY)?.amount]])) bad.fee.push(`${type.id}: ${JSON.stringify(yes.fees)}`);
    if (yes && (yes.deadline.date !== null || !/\b20\b/.test(yes.deadline.words) || !/Form 10A/.test(yes.deadline.what))) bad.period.push(`${type.id}: ${JSON.stringify(yes.deadline)}`);
    if (yes && !yes.serving.some((line) => /six months/.test(line))) bad.serve.push(type.id);
    if (yes && !yes.serving.some((line) => /Form 8A/.test(line))) bad.proof.push(type.id);
    const late = view(recordOf(type.id, SIDES["being sued"], { defendantsClaim: "Yes", "sc-date-defence-filed": "2026-11-02" }));
    if (!late?.deadline.passed || !late.deadline.leave || !/leave of the court/.test(late.deadline.leave)) bad.leave.push(`${type.id}: ${JSON.stringify(late?.deadline)}`);
    const inTime = view(recordOf(type.id, SIDES["being sued"], { defendantsClaim: "Yes", "sc-date-defence-filed": "2026-11-25" }));
    if (!inTime || inTime.deadline.passed || inTime.deadline.date !== "2026-12-15") bad.counted.push(`${type.id}: ${JSON.stringify(inTime?.deadline)}`);
    if (view(recordOf(type.id, SIDES.suing, { defendantsClaim: "Yes" }))) bad.suing.push(type.id);
    for (const answers of [{}, { defendantsClaim: "No" }] as Record<string, string>[]) if (view(recordOf(type.id, SIDES["being sued"], answers))) bad.noYes.push(`${type.id} ${JSON.stringify(answers)}`);
  }
  const n = kinds.length;
  const first = (list: string[]) => list.slice(0, 4).join(" | ");
  check(`own claim: after yes, the person being sued is shown the defendant's claim step (${n} kinds)`, bad.shown.length === 0, first(bad.shown));
  check(`own claim: its form is Form 10A (${n} kinds)`, bad.form.length === 0, first(bad.form));
  check(`own claim: its one fee is the $108 defendant's claim fee, apart from the $77 defence fee (${n} kinds)`, bad.fee.length === 0, first(bad.fee));
  check(`own claim: with no defence date, the 20 days from the day the defence is filed, as a period (${n} kinds)`, bad.period.length === 0, first(bad.period));
  check(`own claim: defence filed 2026-11-02, past the 20 days on ${TODAY}: the leave note (${n} kinds)`, bad.leave.length === 0, first(bad.leave));
  check(`own claim: defence filed 2026-11-25: the 20 days counted to 2026-12-15, not passed (${n} kinds)`, bad.counted.length === 0, first(bad.counted));
  check(`own claim: service within six months (${n} kinds)`, bad.serve.length === 0, first(bad.serve));
  check(`own claim: proof of service, Form 8A (${n} kinds)`, bad.proof.length === 0, first(bad.proof));
  check(`own claim: never shown to the person suing (${n} kinds)`, bad.suing.length === 0, first(bad.suing));
  check(`own claim: never shown before a yes, nor after a no (${n} kinds)`, bad.noYes.length === 0, first(bad.noYes));
  // The defence step's own card keeps the defence fee (the two fees are two lines). A card is drawn as of today, so its
  // amount is the fee list's amount today (courtFees.ts, the one owner): a new fee period moves both together.
  const defenceCard = practicalFor("defendant:served-defence-period-running", "small-claims", "", true, "", "", { sideKnown: true });
  check("own claim: the defence step's card keeps the defence fee, at the fee list's amount today", Boolean(defenceCard?.fees.some((fee) => fee.id === "sc-defence" && fee.amount === feeOn("sc-defence")?.amount)), JSON.stringify(defenceCard?.fees.map((fee) => fee.id)));
  // The person suing served with a defendant's claim keeps Form 9A, within 20 days after service (r. 10.03).
  const served = practicalFor("plaintiff:served-with-defendants-claim", "small-claims", "", false, "", "", { sideKnown: true });
  const servedDeadline = findStage("plaintiff:served-with-defendants-claim")?.deadlines.find((item) => item.id === "deadline:defence-to-defendants-claim-20-days");
  // The plaintiff's answer to a defendant's claim is a defence: the fee is the defence fee, cited to the fee item that
  // says "a defence" (site owner, 3 Dec 2026, superseding "on the court's fee list"). Asserted by the fee's own quote, not
  // by an amount, so a change to the fee list moves both together.
  const isDefenceFee = (fee: { cite: { sourceId: string; quote: string } }) => FEE_ITEM_BY_ID["sc-defence"].periods.some((period) => period.cite.sourceId === fee.cite.sourceId && period.cite.quote === fee.cite.quote) && /^On the filing of a defence, \$\d+\.$/.test(fee.cite.quote);
  check("served with a defendant's claim: the person suing keeps Form 9A, and its fee is the fee list's defence fee", Boolean(served?.forms.some((form) => form.number === "9A") && served.fees.length > 0 && served.fees.every(isDefenceFee) && !served.feeNotes.some((line) => /check with the court|fee list/i.test(line.say))), JSON.stringify({ forms: served?.forms.map((form) => form.number), fees: served?.fees.map((fee) => fee.id), notes: served?.feeNotes.map((line) => line.say) }));
  // The own claim (Dana's key, 2 Dec 2026, narrowed 3 Dec 2026): whether the $50,000 limit applies to it is UNVERIFIED: its
  // card states no limit, and page 2 says to check with the court on that point, and on no fee.
  const ownCard = practicalFor("defendant:considering-defendants-claim", "small-claims", "", true, "", "", { sideKnown: true });
  check("own claim: its card states no limit for it (unverified: the page says to check with the court)", !JSON.stringify(ownCard?.also ?? []).includes("$50,000"), JSON.stringify(ownCard?.also ?? []).slice(0, 300));
  check("own claim: page 2 says to check with the court on the limit only, never on a fee", /\$50,000[^.]*check with the court/.test(OWN_CLAIM_CHECK_WITH_COURT) && !/\bpays?\b|\bfee\b/i.test(OWN_CLAIM_CHECK_WITH_COURT) && readFileSync(path.join(process.cwd(), "app/_components/OwnClaimCard.tsx"), "utf8").includes("{OWN_CLAIM_CHECK_WITH_COURT}"));
  const answering = ownClaimStep(recordOf(kinds[0].id, SIDES["being sued"], { defendantsClaim: "Yes" }), TODAY);
  check("own claim: what the plaintiff pays to answer it is the defence fee, beside r. 10.03 (a defence answers a defendant's claim)", Boolean(answering?.answerFee && isDefenceFee(answering.answerFee.fee) && answering.answerFee.rule.pinpoint === "r. 10.03"), JSON.stringify(answering?.answerFee));
  // The deadline is the rule's own words, the court's leave included (review of 3 Dec 2026: "can be issued without the
  // court's leave. 20 days after the day the defence is filed." was a broken sentence under a bare link).
  check("own claim: its deadline quotes its rule word for word, and the rule says when leave is needed", Boolean(answering && answering.deadline.words.includes(`“${answering.deadline.rule.quote}”`) && /with leave of the court/.test(answering.deadline.rule.quote)), answering?.deadline.words);
  check("own claim: its card cites r. 10.02 for serving it within six months (the rule applies r. 8.01 (2) to it)", Boolean(ownCard?.also.some((rule) => rule.pinpoint === "r. 10.02" && /8\.01 \(1\) and \(2\)/.test(rule.quote))));
  check("served with a defendant's claim: 20 days, counted from the day it was served", servedDeadline?.length.count === 20 && servedDeadline.length.unit === "days" && servedDeadline.countFromEvent === "defendants-claim-served", JSON.stringify(servedDeadline?.length));

  // One page shows the step card above (StageAnswerPanel) and the own claim's card below it: nothing is said twice (rule
  // (f)), on every Small Claims step the person being sued can be on. Replay of #600 (CI run 46754043619), story 5: the
  // defence card's $108 line, the fee waiver and the filing lines were repeated by the own claim's card. The page's card
  // text is drawn as NextStepPractical draws it: each line, then its source with the day it was saved.
  const said = (line: PlainLine) => [line.say, `${sourceName(line.cite)}, ${line.cite.pinpoint}${SOURCE_SAVED_ON[line.cite.sourceId] ? ` · checked ${SOURCE_SAVED_ON[line.cite.sourceId]}` : ""}`];
  const cardText = (card: PracticalView | null) => card ? [
    ...card.forms.map((form) => `Form ${form.number}`),
    ...card.fees.flatMap((fee) => [`${fee.label}: $${fee.amount}`, ...said({ say: "", cite: fee.cite }).slice(1)]),
    ...[...card.feeNotes, ...(card.feeWaiver ? [card.feeWaiver] : []), ...card.filing, ...(card.courtOffices?.place ?? []), ...card.serving].flatMap(said),
  ].join("\n") : "";
  const record = recordOf(kinds[0].id, SIDES["being sued"], { defendantsClaim: "Yes" });
  const steps = stagesForPathway("small-claims").filter((stage) => stage.side === "defendant" || stage.side === "both");
  const twice: string[] = [], lost: string[] = [], hidden: string[] = [];
  // The defendant's claim fee as the cards draw it, today (courtFees.ts), not a fixed figure.
  const ownFee = `$${feeOn("sc-defendants-claim")?.amount}`;
  for (const stage of steps) {
    const own = ownClaimStep(record, TODAY, stage.id);
    if (stage.id === OWN_CLAIM_STEP) { if (own) hidden.push(stage.id); continue; }
    if (!own) { lost.push(`${stage.id}: no own claim card`); continue; }
    // Both cards are drawn with the person's city, or with none. What one card repeats on its own (with no city, both
    // portals cite one page) is that card's; between the two cards, nothing is said twice.
    for (const city of ["Ottawa", "Toronto", ""]) {
      const main = cardText(practicalFor(stage.id, "small-claims", city, true, "", "", { sideKnown: true }));
      const ownCard = practicalFor(OWN_CLAIM_STEP, "small-claims", city, true, "", "", { sideKnown: true });
      const ownText = cardText(ownCard ? withoutLines(ownCard, ownClaimStep(record, TODAY, stage.id, city)?.leaveOut ?? []) : null);
      const alone = [...duplicatesOn(main), ...duplicatesOn(ownText)];
      const added = duplicatesOn(`${main}\n${ownText}`).filter((problem) => !alone.includes(problem));
      if (added.length) twice.push(`${stage.id} (city "${city}"): ${added.join("; ").slice(0, 240)}`);
    }
    const ownCard = practicalFor(OWN_CLAIM_STEP, "small-claims", "", true, "", "", { sideKnown: true });
    const page = `${cardText(practicalFor(stage.id, "small-claims", "", true, "", "", { sideKnown: true }))}\n${cardText(ownCard ? withoutLines(ownCard, own.leaveOut) : null)}`;
    for (const [what, re] of [[ownFee, new RegExp(`\\${ownFee}\\b`)], ["Form 10A", /Form 10A/], ["six months", /six months/], ["Form 8A", /Form 8A/]] as const) if (!re.test(page)) lost.push(`${stage.id}: ${what}`);
  }
  check(`own claim: no line twice on one page, with each step card above it (${steps.length} steps)`, twice.length === 0, twice.slice(0, 4).join(" | "));
  check(`own claim: the page still shows the defendant's claim fee (${ownFee}), Form 10A, six months and Form 8A (${steps.length} steps)`, lost.length === 0, lost.slice(0, 4).join(" | "));
  check("own claim: on the defendant's claim step itself, the step card above says it all, and no second card shows", hidden.length === 0, hidden.join(", "));
  // The page draws it that way: the panel tells the step it shows, the results blocks read it with the city, and the own
  // claim's card is given what to leave out.
  const read = (file: string) => readFileSync(path.join(__dirname, "../..", file), "utf8");
  // The card is one component (app/_components/OwnClaimCard.tsx; site owner, 15 Dec 2026), given the step and the city by page 2.
  const blocks = read("app/builder/_flow/ResultsBlocks.tsx"), card = read("app/_components/OwnClaimCard.tsx"), page = read("app/builder/page.tsx"), panel = read("app/builder/_components/StageAnswerPanel.tsx");
  // The Overview draws the step card, the own claim's card and the results since the fix list of 22 Dec 2026 (items 2 and 3).
  const overviewPage = read("app/cases/[id]/page.tsx");
  check("own claim: the Overview passes the step the card above shows to the own claim's card and the results blocks", /onStepShown=\{setShownStepId\}/.test(overviewPage) && /<ResultsBlocks [^>]*shownStepId=\{shownStepId\}/.test(overviewPage) && /onStepShown\?\.\(stageId \|\| null\)/.test(panel) && !/<OwnClaimCard\b/.test(blocks) && !/<ResultsBlocks\b/.test(page));
  check("own claim: its card is drawn with the city and leaves out what the card above says", /<OwnClaimCard record=\{shownFile\} shownStepId=\{shownStepId\} city=\{record\.city\}/.test(overviewPage) && /ownClaimStep\(record, todayInOntario\(\), shownStepId, city\)/.test(card) && /<NextStepPractical stepId=\{ownClaim\.stepId\}[^>]*city=\{city\}[^>]*leaveOut=\{\[\.\.\.ownClaim\.leaveOut, \.\.\.alsoLeaveOut\]\}/.test(card));
}

const gone = Object.keys(KNOWN).filter((key) => !stillKnown.has(key));
check("every row on the known list still fails (delete one that no longer does)", gone.length === 0, gone.join(", "));
const long = "Under the rule, the person who was served has a set number of days to answer the claim.";
check("self-test: a sentence drawn twice fails", problemsOn(`${long}\nOther words.\n${long}`).length > 0);
check("self-test: a source twice in the list fails", problemsOn("Sources\nhttps://www.ontario.ca/laws/x\nhttps://www.ontario.ca/laws/x (verified 2026-10-07)\nCourtSimplified").length > 0);
check("self-test: an item with no explanation text is caught", !explained({ name: "How the amount claimed is worked out", text: "" }) && !explained({ name: "X", text: "X" }) && explained({ name: "X", text: "Why X." }));
check("self-test: a raw value fails", problemsOn("The amount is undefined.").length > 0);
check("self-test: one section cited by two statements passes", problemsOn("The duty is in s. 3(1).\nThe limits on s. 3(1) follow.").length === 0);

// THE OWN CLAIM'S DEADLINE ON THE OVERVIEW, THE CASE FILE PAGE AND THE TIMELINE (round of 10 Dec 2026, Part 3.7: "its
// deadline counted from the defence filed date (T2: Dec 22 2026), shown on the Overview and the Timeline"). The same day
// the results card counts (ownClaimStep), listed once; never before a yes, never from an unconfirmed day (check 21);
// never twice when the case's own step counts the same 20 days; and caseDeadlines (the forms page's step logic) stays the
// step's alone. Fails when a page lists no own-claim deadline after a yes with the day confirmed, or a second count.
{
  const TODAY = "2026-12-13";
  const master = (answers: Record<string, string>, side: object = SIDES["being sued"]) => ({
    courtPath: "small-claims",
    intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...side, courtFrom: "choice" } }, builder: { initialAnswers: { "sc-orient-dispute-category": kinds[0].id, ...answers } } } },
  });
  const STEP = "defendant:awaiting-settlement-conference";
  const ownOf = (list: { id: string; date: string }[]) => list.filter((entry) => entry.id.startsWith("deadline:issue-defendants-claim-20-days"));
  const yes = master({ defendantsClaim: "Yes", "sc-date-defence-filed": "2026-12-02" });
  const shown = ownOf(caseDeadlinesShown(yes, "small-claims", STEP, TODAY));
  const card = ownClaimStep(caseFileOfMaster(yes, "small-claims"), TODAY, STEP);
  check("own claim deadline: the Overview and case file page list it, the day the results card counts (T2: 2026-12-22)", shown.length === 1 && shown[0].date === "2026-12-22" && card?.deadline.date === "2026-12-22", JSON.stringify({ shown, card: card?.deadline.date }));
  const timeline = caseTimelineDeadlines(yes, "small-claims", STEP, TODAY);
  const onTimeline = timeline.computed.filter((entry) => entry.deadlineId.startsWith("deadline:issue-defendants-claim-20-days"));
  check("own claim deadline: the Timeline lists it once, with the limit it was counted from (its rule)", onTimeline.length === 1 && onTimeline[0].date === "2026-12-22" && timeline.limits.some((limit) => limit.id === onTimeline[0].deadlineId && Boolean(limit.rule)), JSON.stringify(onTimeline));
  const timelineOwn = (each: unknown) => caseTimelineDeadlines(each, "small-claims", STEP, TODAY).computed.filter((entry) => entry.deadlineId.startsWith("deadline:issue-defendants-claim-20-days"));
  check("own claim deadline: never before a yes, nor after a no", [master({ "sc-date-defence-filed": "2026-12-02" }), master({ defendantsClaim: "No", "sc-date-defence-filed": "2026-12-02" })].every((each) => ownOf(caseDeadlinesShown(each, "small-claims", STEP, TODAY)).length === 0 && timelineOwn(each).length === 0));
  check("own claim deadline: with no day the defence was filed, no date is listed", ownOf(caseDeadlinesShown(master({ defendantsClaim: "Yes" }), "small-claims", STEP, TODAY)).length === 0);
  const atDefenceFiled = caseDeadlinesShown(yes, "small-claims", "defendant:defence-filed", TODAY);
  check("own claim deadline: once, the step's own, when the case's step counts the same 20 days (defendant:defence-filed)", ownOf(atDefenceFiled).length === 1 && ownOf(atDefenceFiled)[0].id.endsWith(":defence-filed"), JSON.stringify(ownOf(atDefenceFiled)));
  // Review of Part 3.7: a defence day typed on the step page (the case's position) counts the same on every page that lists
  // deadlines, here and at defendant:defence-filed (two sets of days gave Dec 29 and Dec 22). The builder's results card
  // reads the case file alone until that day is a case-file fact (reported to the owner).
  const typed = { ...master({ defendantsClaim: "Yes" }), position: { stepId: STEP, dateAnswers: { "sc-date-defence-filed": "2026-12-05" }, service: {} } };
  const typedShown = ownOf(caseDeadlinesShown(typed, "small-claims", STEP, TODAY));
  const typedTimeline = timelineOwn(typed);
  check("own claim deadline: a defence day typed on the step page is counted on the Overview, case file page and Timeline alike (2026-12-29)", typedShown.length === 1 && typedShown[0].date === "2026-12-29" && typedTimeline.length === 1 && typedTimeline[0].date === "2026-12-29", JSON.stringify({ typedShown, typedTimeline }));
  const both = { ...yes, position: { stepId: STEP, dateAnswers: { "sc-date-defence-filed": "2026-12-05" }, service: {} } };
  const dates = new Set([...ownOf(caseDeadlinesShown(both, "small-claims", STEP, TODAY)), ...ownOf(caseDeadlinesShown(both, "small-claims", "defendant:defence-filed", TODAY))].map((entry) => entry.date));
  check("own claim deadline: one day for the 20 days whichever step the case is at, when the builder and the step page hold different days", dates.size === 1, JSON.stringify([...dates]));
  check("own claim deadline: caseDeadlines (the forms page's step logic) stays the step's alone", ownOf(caseDeadlines(yes, "small-claims", STEP)).length === 0);
  check("own claim deadline: the person suing never gets it", ownOf(caseDeadlinesShown(master({ defendantsClaim: "Yes", "sc-date-defence-filed": "2026-12-02" }, SIDES.suing), "small-claims", "plaintiff:claim-issued-not-served", TODAY)).length === 0);
  const panel = readFileSync(path.join(process.cwd(), "app/cases/_components/CaseFactsPanel.tsx"), "utf8");
  const caseFilePage = readFileSync(path.join(process.cwd(), "app/cases/[id]/case-file/page.tsx"), "utf8");
  // Round of 15 Dec 2026, C1: T2's case, the conference on February 9, 2027. The step's disclosure deadline (January 26) was
  // listed above the own claim's (December 22) on the Overview and the Case file. Every list is soonest first, and "Your
  // next step" lists every deadline still to come.
  const conference = master({ defendantsClaim: "Yes", "sc-date-defence-filed": "2026-12-02", "sc-date-settlement-conference": "2027-02-09" });
  const order = caseDeadlinesShown(conference, "small-claims", STEP, TODAY).map((entry) => entry.date);
  check("C1: the case's deadlines are listed soonest first (T2: December 22, 2026, then January 26, 2027)", JSON.stringify(order) === JSON.stringify(["2026-12-22", "2027-01-26"]), JSON.stringify(order));
  const timelineOrder = caseTimelineDeadlines(conference, "small-claims", STEP, TODAY).computed.map((entry) => entry.date);
  check("C1: the Timeline's deadlines are in the same order", JSON.stringify(timelineOrder) === JSON.stringify(order), JSON.stringify(timelineOrder));
  const upcoming = (today: string) => upcomingCaseDeadlines(conference, "small-claims", STEP, today).map((entry) => entry.date);
  check("C1: \"Your next step\" lists both while both are to come, and leaves out one that has passed", JSON.stringify(upcoming(TODAY)) === JSON.stringify(order) && JSON.stringify(upcoming("2027-01-05")) === JSON.stringify(["2027-01-26"]), JSON.stringify([upcoming(TODAY), upcoming("2027-01-05")]));
  const overview = readFileSync(path.join(process.cwd(), "app/cases/[id]/page.tsx"), "utf8");
  check("C1: the Overview's \"Your next step\" draws the upcoming deadlines first (UpcomingDeadlines, given the case)", /Your next step\s*<\/h2>[\s\S]{0,400}<UpcomingDeadlines master=\{master\} courtPath=\{courtPath\} \/>[\s\S]*<StageAnswerPanel/.test(overview));
  // Page 2 (owner, 16 Dec 2026, part of C1): the same component over the SAVED case, in both of page 2's next-step places.
  const component = readFileSync(path.join(process.cwd(), "app/_components/UpcomingDeadlines.tsx"), "utf8").split("\n").filter((line) => !/^\s*(\*|\/\/|\/\*\*)/.test(line)).join("\n");
  check("C1: the list is read in one place, from the case at the Overview's step (upcomingCaseDeadlines at stepOfCase), and takes no list from a page", /upcomingCaseDeadlines\(master, courtPath, stepOfCase\(master, courtPath\) \|\| null\)/.test(component) && !/deadlines\s*[:}]\s*readonly/.test(component));
  const pageTwo = readFileSync(path.join(process.cwd(), "app/builder/page.tsx"), "utf8");
  const pageTwoLists = [...pageTwo.matchAll(/<UpcomingDeadlines ([^>]*)\/>/g)].map((match) => match[1].trim());
  // Small Claims page 2 is the facts and one button since the fix list of 22 Dec 2026 (items 2 and 3): its list is the Overview's
  // (above). The Civil and Family builder keeps its one list, over the saved case.
  const scSection = pageTwo.slice(pageTwo.indexOf('data-testid="sc-results"'), pageTwo.indexOf("</section>", pageTwo.indexOf('data-testid="sc-results"')));
  check("C1: the builder draws it once, for Civil and Family, from the saved case only; Small Claims page 2 draws none", pageTwoLists.length === 1 && pageTwoLists.every((props) => props === "master={recovery?.getSavedMaster() ?? null} courtPath={courtPath}") && scSection.length > 0 && !/<UpcomingDeadlines /.test(scSection), JSON.stringify(pageTwoLists));
  const everyPage = ["app", "src"].flatMap((dir) => (readdirSync(dir, { recursive: true }) as string[]).map((file) => path.join(dir, file))).filter((file) => /\.tsx$/.test(file)).filter((file) => /<UpcomingDeadlines\b/.test(readFileSync(file, "utf8")));
  check("C1: no page passes the list a deadlines list of its own", everyPage.every((file) => !/<UpcomingDeadlines\s+deadlines=/.test(readFileSync(file, "utf8"))), everyPage.join(", "));
  check("own claim deadline: the Overview and the case file page read caseDeadlinesShown", /deadlines=\{(?:printed \? \[\] : )?caseDeadlinesShown\(/.test(panel) && /const counted = caseDeadlinesShown\(/.test(caseFilePage));
}

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\nThe results step of every Small Claims kind, both sides: every check passed.");
