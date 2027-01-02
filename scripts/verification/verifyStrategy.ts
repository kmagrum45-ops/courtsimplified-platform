/**
 * Case strategy follows its one switch, is sourced, and never grades a case.
 *
 * WHAT IT CATCHES (retrieval/strategy.ts, /api/case/strategy, 2026-10-08):
 *   - the strategy switch (policy/switches.ts; one switch since 11 Dec 2026 for
 *     the route, the panel and "What the other side may raise") not turning
 *     strategy off, or strategy staying on with checked answers off; and the
 *     panel asking anything but that switch; the strategy section not being
 *     its one place (site owner, 19 Dec 2026: the other side's points and the
 *     panel on page 2 or the builder's results);
 *   - the route answering someone not signed in, or a malformed request;
 *   - a seat missing (what must be proven, the other side, the court, the
 *     steps), or a seat's question that does not forbid grading the case;
 *   - a seat that failed being shown, or the internal list of missing laws
 *     reaching the page;
 *   - a statement that grades the case or predicts the outcome passing the
 *     check (strategy rests on statementRejection, the same code check as
 *     every answer);
 *   - CLAUDE.md losing the rule that the ban on grading stays absolute;
 *   - (section 6, site owner, 1 Jan 2027, after reg7) a part citing a source that is not the case's own (its confirmed
 *     kind's catalogue links or its court's rule book: reg7's S3 cited TMS Lighting v. KJS Transport, a nuisance case no
 *     kind cites); a point the person's own "No" rules out shown in any part (R71/R88, L-1's cancellation and refund); the
 *     consumer's own s. 10 estimate point under "What the law gives the other side" when she sues (R70, M-1); the court's
 *     monetary limit said in two parts from one passage cited at two subsections (the jurisdiction repeat); the route not
 *     giving the strategy the saved case's file. Every kind in the library, all three courts, both sides, every part.
 *
 * COSTS NOTHING: the checked answer is a stub; no model is called.
 *
 * Run: npm run test:strategy
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { NextRequest } from "next/server";

import { createStrategyPost } from "../../app/api/case/strategy/route";
import { ANSWER_TIME_MS, statementRejection, type CheckedAnswer } from "../../src/lib/case-system/retrieval/checkedAnswer";
import { STRATEGY_WORKING } from "../../app/_components/StrategyPanel";
import type { Passage } from "../../src/lib/case-system/retrieval/corpusIndex";
import { buildStrategy, strategyQuestions, withoutListNumber, withoutRepeatedPoints } from "../../src/lib/case-system/retrieval/strategy";
import { numberedSourcesAcross } from "../../app/_components/CheckedAnswerPanel";
import { strategyEnabled } from "../../src/lib/content-library/phaseScope";
import { ALL_EVERYONE } from "./switchStatesForTests";
import { savedCaseOf } from "../../app/api/case/strategy/route";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { confirmedKind } from "../../src/lib/case-system/applicability/catalogueConditions";
import { LIBRARY_MATTER_TYPES } from "../../src/lib/content-library/claimLibrary";
import { CLAIM_TYPES, type ClaimType } from "../../src/lib/case-system/intake/claimTypes";
import { claimTypeForSide } from "../../src/lib/case-system/intake/roleView";
import { answersRuleOut, LETTER_CANCELLED_QUESTION } from "../../src/lib/case-system/caseFile/cpaQuestions";
import { consumerSideOf, consumerOwnsPointAsPersonSuing } from "../../src/lib/case-system/caseFile/estimateExceeded";
import { conditionFor } from "../../src/lib/case-system/applicability/itemApplies";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
}

const STORY = "I did renovation work on a client's kitchen in Ottawa and they have not paid the final $6,000 invoice.";

async function main() {
  console.log("\n1. Its switch");
  check("on when it and every switch it needs is \"everyone\"", strategyEnabled(ALL_EVERYONE));
  check("off with the strategy switch \"off\"", !strategyEnabled({ ...ALL_EVERYONE, strategy: "off" }));
  check("off when checked answers are off", !strategyEnabled({ ...ALL_EVERYONE, checkedAnswers: "off" }));
  const panel = readFileSync(path.join(ROOT, "app/_components/StrategyPanel.tsx"), "utf8");
  // Shown only once the switch is on for this visitor (useFeatureOn: "owner" waits for the server), on the panel and on
  // the card around it (review, 11 Dec 2026: the card had shown to every visitor while "owner").
  // The one place (site owner, 19 Dec 2026, BIG TEST 1 item 9: "Strategy, including "What the other side may say", only
  // inside the strategy section behind its switch ... Remove it from page 2"): the case page's strategy section.
  const section = readFileSync(path.join(ROOT, "app/_components/CaseStrategySection.tsx"), "utf8");
  check(
    "the panel and its section show only when the strategy switch is on for this visitor",
    panel.includes('const strategyOn = useFeatureOn("strategy");') && panel.includes("if (!strategyOn) return null;") && !/process\.env/.test(panel) &&
      section.includes('const strategyOn = useFeatureOn("strategy");') && /if \(!strategyOn[^)]*\) return null;/.test(section),
  );
  const casePage = readFileSync(path.join(ROOT, "app/cases/[id]/page.tsx"), "utf8");
  check("the case page draws the strategy section, outside any analysis", /<CaseStrategySection caseFile=\{shownFile\}/.test(casePage));
  check("the section sets out the other side's points for the person suing only, then the panel", /results && !results\.responding \? results\.considerations : \[\]/.test(section) && /<StrategyPanel /.test(section));
  const drawsPanel = ["app/builder/_components/IntelligenceOverviewPanel.tsx", "app/builder/page.tsx", "app/builder/_flow/ResultsBlocks.tsx", "app/builder/_flow/CaseTogether.tsx", "app/cases/[id]/page.tsx"]
    .filter((file) => /<StrategyPanel\b/.test(readFileSync(path.join(ROOT, file), "utf8")));
  check(`the strategy panel is drawn nowhere but the section${drawsPanel.length ? ` (${drawsPanel.join(", ")})` : ""}`, drawsPanel.length === 0);
  const pageTwo = readFileSync(path.join(ROOT, "app/builder/_flow/ResultsBlocks.tsx"), "utf8");
  check("page 2 never draws what the other side may raise", !/results\.considerations/.test(pageTwo) && !/headings\.considerations\}<\/h4>\s*<ul className="mt-1/.test(pageTwo));

  console.log("\n2. Every seat, each forbidding any grading");
  for (const side of ["plaintiff", "defendant"] as const) {
    const seats = strategyQuestions(side);
    check(`${side}: all four seats`, ["prove", "other-side", "judge", "procedure"].every((seat) => seats.some((item) => item.seat === seat)));
    check(`${side}: every seat's question forbids grading the case`, seats.every((item) => /never say or suggest how strong the case is/i.test(item.question)));
  }

  console.log("\n3. The route");
  const asked: string[] = [];
  const stubAnswer = async (input: { question: string }): Promise<CheckedAnswer> => {
    asked.push(input.question);
    const failed = /court must decide/.test(input.question);
    return {
      status: failed ? "unavailable" : "answered",
      statements: failed ? [] : [{ text: "A checked statement.", sources: [{ passageId: "p", citation: "Some Act, s. 1", sourceUrl: "", quote: "words of the law here", kind: "legislation" }] }],
      notConfirmed: [],
      declinedToJudge: false,
      missingLaw: ["A Missing Act"],
    };
  };
  const filed: string[] = [];
  const route = (enabled: boolean, signedIn = true) =>
    createStrategyPost({
      enabled: () => enabled,
      hasAi: () => true,
      authenticate: (async () => (signedIn ? { id: "u" } : null)) as never,
      build: (input) => buildStrategy(input, { answer: stubAnswer }),
      fileRequests: (async (names: string[]) => {
        filed.push(...names);
        return { filed: names, skipped: [] };
      }) as never,
    });
  const post = (body: unknown, enabled = true, signedIn = true) =>
    route(enabled, signedIn)(new NextRequest("http://localhost/api/case/strategy", { method: "POST", body: JSON.stringify(body) }));
  const off = await (await post({ story: STORY, courtPath: "small-claims", side: "plaintiff" }, false)).json();
  check("switched off: nothing is built and no model is called", off.skipped === "off" && asked.length === 0);
  const out = await (await post({ story: STORY, courtPath: "small-claims", side: "plaintiff" }, true, false)).json();
  check("not signed in: nothing is built", out.skipped === "signed-out" && asked.length === 0);
  check("a request without a side is refused", (await post({ story: STORY, courtPath: "small-claims" })).status === 400);
  const done = await (await post({ story: STORY, courtPath: "small-claims", side: "plaintiff" })).json();
  check("on and signed in: every seat is asked", asked.length === 4);
  // The owner's Chrome test of 28 Dec 2026, item H: "every section is present, or a plain message says why not" (S3's "Steps,
  // tools and timing" was missing). Every seat comes back; one that could not be answered says so on the page.
  check("every seat comes back, the one that could not be answered marked so", done.sections.length === 4 && done.sections.find((section: { seat: string }) => section.seat === "judge")?.answer.status === "unavailable", JSON.stringify(done.sections.map((section: { seat: string; answer: { status: string } }) => [section.seat, section.answer.status])));
  {
    const panel = readFileSync(path.join(ROOT, "app/_components/StrategyPanel.tsx"), "utf8");
    check("the page draws every part's heading, and a part with nothing in it says why in plain words", /sections\.map\(\(section, index\) => \(\s*<section[\s\S]*?\{section\.title\}[\s\S]*?partIsEmpty\(section\)[\s\S]*?STRATEGY_PART_ON_STEP_CARD : STRATEGY_PART_EMPTY/.test(panel));
    // A part whose every statement was the step card's (the person's own step, form or deadline: s. 2a) says where they are.
    const mapOwned = async (): Promise<CheckedAnswer> => ({ status: "answered", statements: [{ text: "File your Defence (Form 9A) within 20 days of being served.", sources: [{ passageId: "p", citation: "O. Reg. 258/98, r. 9.01", sourceUrl: "", quote: "within 20 days", kind: "legislation" }] }], notConfirmed: [], declinedToJudge: false, missingLaw: [] });
    const moved = await buildStrategy({ story: STORY, courtPath: "small-claims", side: "defendant" }, { answer: mapOwned });
    check("a part whose statements all belong to the step card is still returned, with how many went there", moved.sections.length === 4 && moved.sections.every((section) => section.answer.statements.length > 0 || (section.toStepCard ?? 0) > 0), JSON.stringify(moved.sections.map((section) => [section.seat, section.answer.statements.length, section.toStepCard ?? 0])));
    // No stray numbers, no question said back (item H): a statement's own list number is left off; one that is only a
    // question is not a statement; a section number at the start is never taken for a list number.
    // A court rule book passage: with no saved case (no kind of its own), only the court's own procedure may be cited.
    const numbered = async (): Promise<CheckedAnswer> => ({ status: "answered", notConfirmed: [], declinedToJudge: false, missingLaw: [], statements: ["3. The law gives a defendant the defence that the claim was not brought within two years.", "What must the court decide?", "s. 4 of the Limitations Act, 2002 sets a basic limitation period of two years."].map((text) => ({ text, sources: [{ passageId: "corpus:oreg-258-98-small-claims-rules:1", citation: "Limitations Act, 2002, s. 4", sourceUrl: "", quote: "two years", kind: "legislation" as const }] })) });
    const tidy = (await buildStrategy({ story: STORY, courtPath: "small-claims", side: "defendant" }, { answer: numbered })).sections[0].answer.statements.map((statement) => statement.text);
    check("no stray numbers: a statement's own list number is left off, a section number kept, a question dropped", JSON.stringify(tidy) === JSON.stringify(["The law gives a defendant the defence that the claim was not brought within two years.", "s. 4 of the Limitations Act, 2002 sets a basic limitation period of two years."]), JSON.stringify(tidy));
    // R47 and R95 (reg7, 1 Jan 2027): S3's "Second, the court must decide …" and "Fourth, …" with no First or Third. No
    // statement the strategy shows starts with a count; the same word inside a sentence, or not used as a count, stays.
    {
      const counted = ["Second, the court must decide whether your conduct was reasonable.", "Fourth, the court must decide causation.", "FINALLY, costs are separate.", "Firstly , the law provides a defence.", "2. Third, the rules allow a motion."];
      const uncounted = ["For the set-aside motion, first obtain a hearing date from the clerk.", "First Nations bands may sue in their own name.", "Second-hand goods carry the same warranty.", "s. 4 of the Limitations Act, 2002 sets two years."];
      const countWord = /^(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|firstly|secondly|thirdly|fourthly|fifthly|finally|lastly)\s*,/i;
      const shown = counted.map(withoutListNumber);
      check("R47/R95: no statement starts with a count (Second, Fourth, Finally …), and what is left starts with a capital", shown.every((text) => !countWord.test(text) && /^[A-Z]/.test(text)), JSON.stringify(shown));
      check("R47/R95: a counting word inside a sentence, or not used as a count, is kept word for word", uncounted.every((text) => withoutListNumber(text) === text), JSON.stringify(uncounted.map(withoutListNumber)));
      const bySite = (await buildStrategy({ story: STORY, courtPath: "small-claims", side: "defendant" }, { answer: async () => ({ status: "answered", notConfirmed: [], declinedToJudge: false, missingLaw: [], statements: counted.map((text, i) => ({ text, sources: [{ passageId: `corpus:oreg-258-98-small-claims-rules:${i}`, citation: `Source ${i}`, sourceUrl: "", quote: "q", kind: "legislation" as const }] })) }) })).sections.flatMap((section) => section.answer.statements.map((statement) => statement.text));
      check("R47/R95: the strategy the page draws carries no count at a statement's start", bySite.length > 0 && bySite.every((text) => !countWord.test(text)), JSON.stringify(bySite.slice(0, 5)));
    }
    // The wait the page states covers the parts' own time (item H: "make it fit or show the true time").
    const minutes = { one: 1, two: 2, three: 3, four: 4, five: 5 } as Record<string, number>;
    const said = /up to (\w+) minutes/.exec(STRATEGY_WORKING)?.[1] ?? "";
    check(`the wait stated (${said} minutes) is at least each part's own time (${ANSWER_TIME_MS / 1000} s)`, (minutes[said] ?? 0) * 60_000 >= ANSWER_TIME_MS, STRATEGY_WORKING);
  }
  check("the internal list of missing laws never reaches the page", !JSON.stringify(done).includes("A Missing Act") && filed.includes("A Missing Act"));

  console.log("\n4. Nothing that grades the case can pass the check");
  const passage = { id: "p", sourceId: "s", text: "A defendant may raise the defence that the claim was not brought within two years.", pinpoint: "s. 4", heading: "", source: { id: "s", title: "Limitations Act, 2002", url: "", readableUrl: "", tier: "legislation", file: "" } } as unknown as Passage;
  const support = [{ passage, quote: "the defence that the claim was not brought within two years" }];
  for (const text of [
    "You have a strong case because the defence that the claim was not brought within two years does not apply.",
    "You will likely win, since the claim was brought within two years.",
    "The judge will likely find that the claim was not brought within two years.",
  ]) {
    check(`refused: "${text.slice(0, 50)}..."`, Boolean(statementRejection(text, support, STORY)));
  }
  check(
    "allowed: the law the other side has, stated as law",
    statementRejection("The law gives a defendant the defence that the claim was not brought within two years.", support, STORY) === null,
  );

  console.log("\n5. The rule is written down");
  // The shared pieces (site owner, 2026-10-25): with a saved case, the side, stage, dates, amount
  // and kind of claim come from the saved record (caseRecord.ts), never from the request or the
  // intake form's own role field, and no name the site knows is sent.
  {
    const built: { side: string; facts?: string; story: string }[] = [];
    const master = {
      intakeData: { facts: "Synthetic family story: my former partner started a case about parenting time for our daughter.", otherParty: "Ottoline Brackenbury", yourName: "Peregrine Quill", amountClaimed: "$4,000" },
      intakeCheckpoint: { version: 1, flowId: "00000000-0000-4000-8000-000000000478", courtPath: "family", revision: "r", sections: { situation: { record: { where: "going", started: "them", stage: "family:both:case-conference-scheduled", court: "family" } } } },
      position: { confirmedStage: "conference", stepId: "family:both:case-conference-scheduled", dateAnswers: { "case-date-case-conference-date": "2026-11-16" } },
    };
    const saved = createStrategyPost({
      enabled: () => true,
      hasAi: () => true,
      authenticate: (async () => ({ id: "u" })) as never,
      build: (async (input: { side: string; facts?: string; story: string }) => { built.push(input); return { sections: [], missingLaw: [] }; }) as never,
      fileRequests: (async () => ({ filed: [], skipped: [] })) as never,
      loadCase: async () => {
        const { caseFactsText, readCaseRecord } = await import("../../src/lib/case-system/caseRecord");
        const { findStage } = await import("../../src/lib/case-system/stage-map/stageMap");
        const record = readCaseRecord(master, "family");
        return { story: master.intakeData.facts, side: record.side ? (record.side.value === "responding" ? "defendant" : "plaintiff") : null, facts: caseFactsText(record, { stepTitle: (id) => findStage(id)?.title }) };
      },
    });
    // The request says "plaintiff"; the person's own answer says the other side started the case.
    await saved(new NextRequest("http://localhost/api/case/strategy", { method: "POST", body: JSON.stringify({ courtPath: "family", side: "plaintiff", story: STORY, caseId: "00000000-0000-4000-8000-000000000478" }) }));
    const input = built[0];
    check("saved case: the side comes from the person's own answer, not the request", input?.side === "defendant", JSON.stringify(input?.side));
    check("saved case: the story is the saved story", input?.story.startsWith("Synthetic family story"));
    check("saved case: the exact step is sent", /Case conference scheduled/.test(input?.facts ?? ""), input?.facts);
    check("saved case: the date given is sent", /2026-11-16/.test(input?.facts ?? ""), input?.facts);
    check("saved case: no name the site knows is sent", !/Ottoline|Brackenbury|Peregrine|Quill/.test(JSON.stringify(input)), input?.facts);
    check("Family: applicant and respondent, never plaintiff or defendant", strategyQuestions("defendant", "family").every((seat) => !/\bplaintiff\b|\bdefendant\b/i.test(seat.question.replace(/never plaintiff or defendant/i, ""))));
  }

  // The owner's retest of test B (27 Dec 2026, item 6): "numbering in order with no repeats". One numbering across the four
  // parts: a citation keeps one number everywhere, the references are numbered 1, 2, 3 ... once, each statement's in order.
  {
    const source = (citation: string) => ({ citation, sourceUrl: "", kind: "legislation" as const, quote: "q", passageId: citation });
    const parts = [
      { statements: [{ text: "a", sources: [source("r. 7.01"), source("s. 23")] }] },
      { statements: [{ text: "b", sources: [source("r. 9.01"), source("r. 7.01")] }, { text: "c", sources: [source("s. 23")] }] },
      { statements: [{ text: "d", sources: [source("r. 11.01"), source("r. 9.01")] }] },
    ];
    const { list, numbersFor } = numberedSourcesAcross(parts as never);
    check("item 6: references numbered once, in order, no repeats", list.map((entry) => entry.n).join(",") === "1,2,3,4" && new Set(list.map((entry) => entry.citation)).size === list.length, JSON.stringify(list));
    check("item 6: a citation keeps its number in every part, each statement's numbers in order", JSON.stringify(numbersFor) === JSON.stringify([[[1, 2]], [[1, 3], [2]], [[3, 4]]]), JSON.stringify(numbersFor));
    const panel = readFileSync(path.join(ROOT, "app/_components/StrategyPanel.tsx"), "utf8");
    check("item 6: the strategy passes one numbering to each part and draws the references once", /numberedSourcesAcross\(sections\.map/.test(panel) && /numbering=\{\{ numbersFor: numbering\.numbersFor\[index\] \}\}/.test(panel) && (panel.match(/<ReferencesList /g) ?? []).length === 1);
  }

  // R47/R95 (the regression runs of 30 Dec 2026, Lane B's saved page text): the same point made again in another part, or
  // twice in one. The runs' own statements, word for word; each repeat goes, each pair of different points stays.
  {
    const s = (text: string, ...citations: string[]) => ({ text, sources: citations.map((citation) => ({ citation })) });
    const LIM4 = "Limitations Act, 2002, S.O. 2002, c. 24, Sched. B, s. 4";
    const CJA27 = "Courts of Justice Act, R.S.O. 1990, c. C.43, s. 27 (1)";
    const SOUTHCOTT = "Southcott Estates Inc. v. Toronto Catholic District School Board, 2012 SCC 51, paras. 23-24";
    const CPA9 = "Consumer Protection Act, 2002, S.O. 2002, c. 30, Sched. A, s. 9 (1)";
    const MUSTAPHA = "Mustapha v. Culligan of Canada Ltd., 2008 SCC 27, paras. 3-4";
    const l1Limit = s("The ordinary limitation period is two years after you discovered, or reasonably should have discovered, the loss, its connection to the contractor’s act or omission, and that a court proceeding would be an appropriate way to seek a remedy. If the contractor raises a limitation defence, the Act presumes that you knew these matters on the day of the relevant act or omission unless you prove otherwise. Preserve the October 8 promise and all subsequent communications relevant to when you understood the non-performance and that a court proceeding would be appropriate.", LIM4, "Limitations Act, 2002, S.O. 2002, c. 24, Sched. B, s. 5 (1)-(2)");
    const l1Limit2 = s("Generally, you must start the claim within two years after discovering the loss, its connection to the other party's act or omission, and that a proceeding would be an appropriate remedy. Discovery is assessed using the earlier of your actual knowledge and when a reasonable person with your abilities and in your circumstances ought to have known those matters. Preserve the October and November communications because they bear on when you knew those matters.", "Limitations Act, 2002, S.O. 2002, c. 24, Sched. B, s. 5 (1)", LIM4);
    const l1Evidence = s("Your signed $11,000 quote, messages about the October 1 start, $4,500 e-transfer confirmation identifying its recipient, and testimony can be used as relevant evidence of who contracted with you, the agreed work and price, the start date, and your deposit payment. The Small Claims Court may admit and act on this evidence, subject to privilege and statutory restrictions.", CJA27);
    const l1Refund = s("Cancellation of the consumer agreement requires the contractor to refund the $4,500 you paid, rather than the entire $11,000 contract price. Keep your bank records showing the payment and evidence that no work or materials were provided; relevant documents and testimony may be admitted as evidence in Small Claims Court.", "Consumer Protection Act, 2002, S.O. 2002, c. 30, Sched. A, s. 96 (1)", CJA27);
    const t5Mitigate = s("The law gives a defendant the defence that reasonable steps could have avoided claimed losses. A defendant alleging failure to mitigate must prove both that the plaintiff failed to make reasonable efforts to mitigate and that mitigation was possible (Southcott, paragraphs 23–24). The plaintiff must prove their losses on a balance of probabilities (Red Deer College). Retain proof of payment for the $6,850 engine replacement, $165 tow and $420 rental, and explain why replacement and that rental period were reasonably necessary.", SOUTHCOTT, "Red Deer College v. Michaels, [1976] 2 S.C.R. 324");
    const t5Contrib = s("The law gives the defendant a contributory-negligence defence if your own lack of reasonable care contributed to the damage, and a mitigation defence if reasonable steps would have avoided some loss; the defendant must prove the alleged failure to mitigate and resulting avoidable loss. Record exactly when the oil warning appeared, when you stopped driving and arranged towing, and why the replacement engine, repair price and rental period were reasonably necessary, with invoices and evidence of the vehicle’s previous condition.", "Negligence Act, R.S.O. 1990, c. N.1, s. 3", SOUTHCOTT);
    const t5Ask = s("Did the shop breach its warranty of reasonably acceptable-quality repair services or negligently perform the oil change? The court must decide whether the repair services met that quality requirement. For negligence, you must prove that the shop owed you a duty of care, breached the standard of care, and caused your damage in fact and in law. The diagnosis that the oil drain plug was left loose addresses the alleged deficient work and its connection to the engine damage, rather than merely the fact that the engine subsequently failed.", CPA9, MUSTAPHA);
    const t5Must = s("The court must decide whether the shop breached the deemed warranty that services supplied under a consumer agreement are of reasonably acceptable quality. It must also decide whether the shop performed the oil change negligently. For negligence, you must prove that the shop owed you a duty of care, breached the standard of care, and caused your damage in fact and in law. This requires deciding whether the alleged loose drain plug amounted to deficient workmanship and caused the engine damage.", CPA9, MUSTAPHA);
    const [prove, other, judge] = withoutRepeatedPoints([[l1Limit, l1Evidence, l1Refund], [l1Limit2, t5Mitigate, t5Contrib], [t5Ask, t5Must]]);
    check("R47/R95: L-1's limitation period said again in a later part is left out; the first stays", prove.includes(l1Limit) && !other.includes(l1Limit2));
    check("R47/R95: T5's court question said twice in one part (a question, then \"The court must decide whether\") is kept once", judge.length === 1 && judge[0] === t5Ask);
    check("R47/R95: different points that share a source both stay (L-1 evidence and refund; T5 mitigation and contributory negligence)", prove.includes(l1Evidence) && prove.includes(l1Refund) && other.includes(t5Mitigate) && other.includes(t5Contrib));
    check("R47/R95: the same words with no source in common are not judged the same point", withoutRepeatedPoints([[l1Limit], [s(l1Limit2.text, "Some other source")]])[1].length === 1);
    const source = readFileSync(path.join(ROOT, "src/lib/case-system/retrieval/strategy.ts"), "utf8");
    check("R47/R95: buildStrategy passes every part through withoutRepeatedPoints", /withoutRepeatedPoints\(parts\.map/.test(source) && /statements: once\[i\]/.test(source));
  }

  await caseOwnChecks();

  const rules = readFileSync(path.join(ROOT, "CLAUDE.md"), "utf8");
  check("CLAUDE.md keeps the ban on grading absolute inside strategy", /Case strategy is the one exception/.test(rules) && /ban on grading the case stays absolute/i.test(rules));

  console.log(failures ? `\n${failures} check(s) FAILED.` : "\nAll checks passed.");
  process.exitCode = failures ? 1 : 0;
}

/**
 * 6. THE CASE'S OWN KIND, ANSWERS AND POINTS (site owner, 1 Jan 2027, after reg7, items 3, 6 and 1). Over every kind in the
 * library (Small Claims, Civil and Family), both sides and every part, with stub answers (no model is called):
 *   - every source a part cites is the case's own: its confirmed kind's catalogue links, or the court's own rule book (reg7's
 *     S3 cited TMS Lighting v. KJS Transport, 2014 ONCA 1, which no kind cites); the kind's own statements stay;
 *   - no statement the person's own "No" rules out is shown (R71/R88, L-1), and the same statement shows after "Yes";
 *   - the consumer's own s. 10 estimate point, when she sues, is under what has to be proven, never the other side's part
 *     (R70); the person sued, or the supplier suing, keeps it where the law puts it;
 *   - the route gives the strategy the saved case's file (it was given no answers at all).
 */
async function caseOwnChecks() {
  console.log("\n6. The case's own kind, answers and points (every court, both sides, every part)");
  const corpus = JSON.parse(readFileSync(path.join(ROOT, "docs/sources/retrieval/corpus-index.json"), "utf8")) as { sources: Record<string, { id: string; url: string; readableUrl: string; path?: string; file: string }> };
  // The oracle, written apart from the code: a catalogue link names a corpus source by its url, readable url or saved file.
  const key = (link: string) => link.trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");
  const sourceOfLink = new Map<string, string>();
  for (const source of Object.values(corpus.sources)) for (const link of [source.url, source.readableUrl, source.path ? `docs/sources/${source.path}` : "", `docs/sources/${source.file}`]) if (link) sourceOfLink.set(key(link), source.id);
  const linksOf = (type: ClaimType) => [...type.plaintiffElements, ...type.defendantConsiderations, ...type.proceduralNotes].flatMap((item) => [item.sourceUrl, ...(item.alsoCites ?? []).map((ref) => ref.sourceUrl)]);
  const ownOf = (types: ClaimType[]) => new Set(types.flatMap(linksOf).map((link) => sourceOfLink.get(key(link))).filter((id): id is string => Boolean(id)));
  const RULE_BOOK: Record<string, string> = { "small-claims": "oreg-258-98-small-claims-rules", civil: "rules-of-civil-procedure", family: "family-law-rules" };
  // The side as the case file holds it (the strategy reads it through caseFile.ts's own readers, as the route's side is).
  const fileOf = (kind: string, side: "plaintiff" | "defendant", answers: Record<string, string> = {}, storyText = "A synthetic story for the strategy checks.") => ({ claimKind: { state: "answered", confirmed: true, value: kind }, side: { state: "answered", value: side === "defendant" ? "responding" : "bringing" }, answers, storyText }) as unknown as CaseFile;
  const statement = (text: string, sourceId: string, citation: string, n = 0) => ({ text, sources: [{ passageId: `corpus:${sourceId}:${n}`, citation, sourceUrl: "", quote: "q", kind: "legislation" as const }] });
  const answered = (statements: ReturnType<typeof statement>[]): CheckedAnswer => ({ status: "answered", statements, notConfirmed: [], declinedToJudge: false, missingLaw: [] });
  // A different passage in each part: the same passage with the same words in two parts is one point, said once.
  const seatN = (seat: string) => ["prove", "other-side", "judge", "procedure"].indexOf(seat) * 10;
  const seatOf = (question: string) => strategyQuestions("plaintiff").find((seat) => seat.question === question)?.seat ?? strategyQuestions("defendant").find((seat) => seat.question === question)?.seat ?? strategyQuestions("plaintiff", "family").find((seat) => seat.question === question)?.seat ?? strategyQuestions("defendant", "family").find((seat) => seat.question === question)?.seat ?? "?";

  // Item 3: every kind, both sides, every part.
  {
    const TMS = "decision-tms-lighting";
    check("item 3: the library holds TMS Lighting, and no kind's catalogue cites it", Boolean(corpus.sources[TMS]) && !LIBRARY_MATTER_TYPES.some((type) => ownOf([type]).has(TMS)));
    const strays: string[] = [];
    const lost: string[] = [];
    let built = 0;
    let withOwn = 0;
    for (const type of LIBRARY_MATTER_TYPES) {
      const court = type.courtArea as "small-claims" | "civil" | "family";
      for (const side of ["plaintiff", "defendant"] as const) {
        const view = claimTypeForSide(type, side === "defendant");
        const own = ownOf(view.id === type.id ? [type] : [type, view]);
        const allowed = (id: string) => own.has(id) || id === RULE_BOOK[court];
        const ownSource = [...own][0];
        const result = await buildStrategy({ story: STORY, courtPath: court, side, file: fileOf(type.id, side) }, {
          answer: async (input) => {
            const seat = seatOf(input.question);
            return answered([
              statement(`For ${seat}, the nuisance damages rule in that decision about interference with land.`, TMS, `TMS Lighting Ltd. v. KJS Transport Inc., 2014 ONCA 1, para. 3 (${seat})`),
              ...(ownSource ? [statement(`For ${seat}, the point the kind's own source sets out for this matter.`, ownSource, `Own source (${seat})`, 1 + seatN(seat))] : []),
              statement(`For ${seat}, the court's own rule on this procedure.`, RULE_BOOK[court], `Rule book (${seat})`, 2 + seatN(seat)),
            ]);
          },
        });
        built += 1;
        for (const section of result.sections) {
          for (const shown of section.answer.statements) for (const source of shown.sources) if (!allowed(source.passageId.split(":")[1])) strays.push(`${type.id}/${side}/${section.seat}: ${source.citation}`);
          const texts = section.answer.statements.map((shown) => shown.text);
          if (ownSource && !texts.some((text) => text.includes("kind's own source"))) lost.push(`${type.id}/${side}/${section.seat}`);
          if (!texts.some((text) => text.includes("court's own rule"))) lost.push(`${type.id}/${side}/${section.seat} (rule book)`);
        }
        if (ownSource) withOwn += 1;
      }
    }
    check(`item 3: every source every part cites is the case's own kind's or its court's rule book (${built} strategies, every kind, both sides)`, strays.length === 0, `${strays.length} strays, e.g. ${strays.slice(0, 3).join(" | ")}`);
    check(`item 3: the kind's own and the court's own statements stay in every part (${withOwn} of ${built} with a source of the kind's own in the library)`, lost.length === 0 && withOwn > built * 0.9, lost.slice(0, 3).join(" | "));
    // reg7's S3 itself: Daniel, sued over the branch, through the saved case as the route reads it.
    const s3 = savedStories().find((story) => story.id === "S3");
    if (s3) {
      const saved = savedCaseOf({ master_result: buildSavedCase(s3, s3.readings[0], { confirm: true }).master, court_path: "small-claims" });
      const result = await buildStrategy({ story: saved.story, courtPath: "small-claims", side: saved.side ?? "defendant", file: saved.file }, {
        answer: async () => answered([statement("The law on nuisance damages for interference with land.", TMS, "TMS Lighting Ltd. v. KJS Transport Inc., 2014 ONCA 1, para. 3"), statement("The law of negligence: the harm must be reasonably foreseeable.", "decision-mustapha", "Mustapha v. Culligan of Canada Ltd., 2008 SCC 27, para. 3")]),
      });
      const cited = result.sections.flatMap((section) => section.answer.statements.flatMap((shown) => shown.sources.map((source) => source.citation)));
      check("item 3: S3 (reg7): TMS Lighting is never cited; Mustapha, of the tree kind's own, is", !cited.some((citation) => /TMS Lighting/.test(citation)) && cited.some((citation) => /Mustapha/.test(citation)), JSON.stringify(cited));
    } else check("item 3: S3's saved reading is there", false);
  }

  // R71/R88: L-1 after "No" to the letter question, every court and both sides.
  {
    const l1 = savedStories().find((story) => story.id === "L-1");
    check("R71/R88: L-1's saved reading is there", Boolean(l1));
    if (l1) {
      const base = savedCaseOf({ master_result: buildSavedCase(l1, l1.readings[0], { confirm: true }).master, court_path: "small-claims" }).file!;
      const cancel = "Cancellation of the consumer agreement requires the contractor to refund the $4,500 you paid, rather than the entire contract price.";
      const other = "The Act applies to a consumer agreement for services made in Ontario.";
      for (const court of ["small-claims", "civil", "family"] as const) {
        for (const side of ["plaintiff", "defendant"] as const) {
          const shownWith = async (answer: string) => {
            const file = { ...base, answers: { ...(base.answers ?? {}), [LETTER_CANCELLED_QUESTION]: answer } } as CaseFile;
            const result = await buildStrategy({ story: STORY, courtPath: court, side, file }, { answer: async (input) => { const seat = seatOf(input.question); return answered([statement(`${cancel} (${seat})`, "consumer-protection-act-2002", `Consumer Protection Act, 2002, s. 96 (1) (${seat})`, 5 + seatN(seat)), statement(`${other} (${seat})`, "consumer-protection-act-2002", `Consumer Protection Act, 2002, s. 2 (1) (${seat})`, 6 + seatN(seat))]); } });
            return { file, texts: result.sections.map((section) => section.answer.statements.map((shown) => shown.text)) };
          };
          const no = await shownWith("No");
          const yes = await shownWith("Yes");
          check(`R71/R88: ${court}, ${side}: after "No", no part shows a point the answer rules out; the rest stay`, no.texts.every((part) => !part.some((text) => answersRuleOut(no.file, text)) && part.some((text) => text.startsWith(other))), JSON.stringify(no.texts));
          check(`R71/R88: ${court}, ${side}: after "Yes", the cancellation point shows in every part`, yes.texts.every((part) => part.some((text) => text.startsWith(cancel))), JSON.stringify(yes.texts));
        }
      }
    }
  }

  // R70: every kind whose s. 10 point is the consumer's own, both sides; the supplier's own kinds as the control.
  {
    const CPA = "consumer-protection-act-2002";
    const s10 = "If the supplier charges more than 10 per cent above the estimate, the consumer may require the estimated price.";
    const s96 = "The supplier must refund any payment within 15 days after the agreement ends.";
    const misplaced: string[] = [];
    let kinds = 0;
    for (const type of CLAIM_TYPES.filter((each) => each.defendantConsiderations.some((item) => /\bs\.\s*10\s*\(/.test(item.plainExplanation) && /estimate/.test(item.plainExplanation)))) {
      for (const side of ["plaintiff", "defendant"] as const) {
        const result = await buildStrategy({ story: STORY, courtPath: "small-claims", side, file: fileOf(type.id, side) }, {
          answer: async (input) => (seatOf(input.question) === "other-side" ? answered([statement(s10, CPA, "Consumer Protection Act, 2002, S.O. 2002, c. 30, Sched. A, s. 10 (2)", 7), statement(s96, CPA, "Consumer Protection Act, 2002, S.O. 2002, c. 30, Sched. A, s. 96 (1)", 8)]) : answered([])),
        });
        const where = (text: string) => result.sections.filter((section) => section.answer.statements.some((shown) => shown.text === text)).map((section) => section.seat);
        // Hers when she brings the kind (B7's own test); otherwise the law puts it with the other side, where it stays.
        const hers = side === "plaintiff" && type.defendantConsiderations.some((item) => consumerOwnsPointAsPersonSuing(type.id, conditionFor(type.id, "consideration", item.id)));
        const expected = hers ? "prove" : "other-side";
        if (JSON.stringify(where(s10)) !== JSON.stringify([expected])) misplaced.push(`${type.id}/${side}: s. 10 in ${JSON.stringify(where(s10))}, expected ${expected} (consumer ${consumerSideOf(type.id)})`);
        if (JSON.stringify(where(s96)) !== JSON.stringify(["other-side"])) misplaced.push(`${type.id}/${side}: s. 96 moved to ${JSON.stringify(where(s96))}`);
      }
      kinds += 1;
    }
    check(`R70: the consumer's own s. 10 point is under what has to be proven when she sues, never the other side's part; otherwise it stays (${kinds} kinds, both sides)`, misplaced.length === 0 && kinds > 30, misplaced.slice(0, 4).join(" | "));
    const m1 = savedStories().find((story) => story.id === "M-1");
    if (m1) {
      const saved = savedCaseOf({ master_result: buildSavedCase(m1, m1.readings[0], { confirm: true }).master, court_path: "small-claims" });
      const result = await buildStrategy({ story: saved.story, courtPath: "small-claims", side: saved.side ?? "plaintiff", file: saved.file }, { answer: async (input) => (seatOf(input.question) === "other-side" ? answered([statement(s10, CPA, "Consumer Protection Act, 2002, S.O. 2002, c. 30, Sched. A, s. 10 (2)", 7)]) : answered([])) });
      check("R70: M-1 (reg7): the s. 10 point is under \"What has to be proven\", not the other side's part", result.sections.find((section) => section.seat === "prove")?.answer.statements.some((shown) => shown.text === s10) === true && !result.sections.find((section) => section.seat === "other-side")?.answer.statements.some((shown) => shown.text === s10), JSON.stringify(result.sections.map((section) => [section.seat, section.answer.statements.length])));
    } else check("R70: M-1's saved reading is there", false);
  }

  // The jurisdiction repeat (item 6, fixed with R71/R88): the court's monetary limit in "What the court must decide" and again in
  // "Steps, tools and timing", from one passage cited at two subsections (citationForQuote narrows each to its own quote), is
  // said once; a different point from the same passage stays. Every court (its own rule book's passage outside Small Claims,
  // where O. Reg. 626/00 is the court's own), both sides.
  {
    const limitJudge = "The court must first decide whether the claim is within its monetary jurisdiction: the maximum amount of a claim in the Small Claims Court is $50,000.";
    const limitTools = "A deputy judge may preside over this claim, because the maximum amount of a claim over which a deputy judge may preside is $50,000, the same as the maximum amount of a claim in the Small Claims Court.";
    const apart = "An appeal lies to the Divisional Court only from a final order for more than the appeal limit.";
    for (const court of ["small-claims", "civil", "family"] as const) {
      const passage = court === "small-claims" ? "oreg-626-00-monetary-jurisdiction" : RULE_BOOK[court];
      for (const side of ["plaintiff", "defendant"] as const) {
        const result = await buildStrategy({ story: STORY, courtPath: court, side }, {
          answer: async (input) => {
            const seat = seatOf(input.question);
            if (seat === "judge") return answered([statement(limitJudge, passage, "O. Reg. 626/00, s. 1 (1)", 0)]);
            if (seat === "procedure") return answered([statement(limitTools, passage, "O. Reg. 626/00, s. 1 (2)", 0), statement(apart, passage, "O. Reg. 626/00, s. 2", 0)]);
            return answered([]);
          },
        });
        const shown = result.sections.flatMap((section) => section.answer.statements.map((each) => each.text));
        check(`jurisdiction: ${court}, ${side}: the monetary limit is said once across the strategy, and a different point from the same passage stays`, shown.filter((text) => text === limitJudge || text === limitTools).length === 1 && shown.includes(limitJudge) && shown.includes(apart), JSON.stringify(shown));
      }
    }
  }

  // The route reads the saved case's file and gives it to the strategy.
  {
    const l1 = savedStories().find((story) => story.id === "L-1")!;
    const master = buildSavedCase(l1, l1.readings[0], { confirm: true }).master;
    const built: { file?: CaseFile | null }[] = [];
    const post = createStrategyPost({
      enabled: () => true,
      hasAi: () => true,
      authenticate: (async () => ({ id: "u" })) as never,
      build: (async (input: { file?: CaseFile | null }) => { built.push(input); return { sections: [], missingLaw: [] }; }) as never,
      fileRequests: (async () => ({ filed: [], skipped: [] })) as never,
      loadCase: async () => savedCaseOf({ master_result: master, court_path: "small-claims" }),
    });
    await post(new NextRequest("http://localhost/api/case/strategy", { method: "POST", body: JSON.stringify({ courtPath: "small-claims", caseId: "00000000-0000-4000-8000-000000000478" }) }));
    check("the route gives the strategy the saved case's file, with its confirmed kind", confirmedKind(built[0]?.file ?? null) === "sc-claim-contractor-took-deposit-and-left", JSON.stringify(confirmedKind(built[0]?.file ?? null)));
    const route = readFileSync(path.join(ROOT, "app/api/case/strategy/route.ts"), "utf8");
    check("the route's own reader of a saved case is savedCaseOf", /return owned \? savedCaseOf\(owned\)/.test(route));
  }
}

void main();
