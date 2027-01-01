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
 *   - CLAUDE.md losing the rule that the ban on grading stays absolute.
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
    const numbered = async (): Promise<CheckedAnswer> => ({ status: "answered", notConfirmed: [], declinedToJudge: false, missingLaw: [], statements: ["3. The law gives a defendant the defence that the claim was not brought within two years.", "What must the court decide?", "s. 4 of the Limitations Act, 2002 sets a basic limitation period of two years."].map((text) => ({ text, sources: [{ passageId: "p", citation: "Limitations Act, 2002, s. 4", sourceUrl: "", quote: "two years", kind: "legislation" as const }] })) });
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
      const bySite = (await buildStrategy({ story: STORY, courtPath: "small-claims", side: "defendant" }, { answer: async () => ({ status: "answered", notConfirmed: [], declinedToJudge: false, missingLaw: [], statements: counted.map((text, i) => ({ text, sources: [{ passageId: `p${i}`, citation: `Source ${i}`, sourceUrl: "", quote: "q", kind: "legislation" as const }] })) }) })).sections.flatMap((section) => section.answer.statements.map((statement) => statement.text));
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

  const rules = readFileSync(path.join(ROOT, "CLAUDE.md"), "utf8");
  check("CLAUDE.md keeps the ban on grading absolute inside strategy", /Case strategy is the one exception/.test(rules) && /ban on grading the case stays absolute/i.test(rules));

  console.log(failures ? `\n${failures} check(s) FAILED.` : "\nAll checks passed.");
  process.exitCode = failures ? 1 : 0;
}

void main();
