/**
 * The front door understands the story, and shows only law that is checked.
 *
 * WHAT THIS CATCHES: the reasoning step's words reaching a person without the
 * official-text check. understandCase (understanding/understandCase.ts) lets
 * the strongest model read the whole story and reason about it; this suite
 * drives it with a fake reasoner and a fake checker over the REAL library and
 * asserts the properties, whatever the model writes:
 *   - every legal point the reasoner makes goes through the checked answer:
 *     one the check cannot confirm is not shown, only listed as unconfirmed;
 *   - law slipped into the restated facts, the stage or a question's "why"
 *     is removed, because those parts are shown without the check;
 *   - the person's own facts ("you noted her in default") are kept: they are
 *     facts, not law;
 *   - the court the checker reads is the one the reasoning found, not the
 *     menu choice made before the person wrote anything;
 *   - a reply that is not JSON, or no reply in time, answers "unavailable"
 *     (the site falls back to the old front door); it never throws;
 *   - the stage map owns the next step, its form and deadline (CLAUDE.md
 *     s. 2a): a point stating one is never shown, the step is a real step of
 *     the chosen court's map or none, and a construction lien is the Superior
 *     Court with no ordinary step suggested (the 2026-10-13 walkthrough was
 *     told a 20-day Defence was due when nobody had sued him).
 *   - "Here is what we understood" (A6, round of 18 Dec 2026): a summary
 *     sentence is shown only when its quote is the story's own words and it
 *     shares a word with that quote (the facts' check); one that fails is
 *     dropped, and a summary with no quotes shows nothing (T1's reading said
 *     the texts called the transmission fine).
 *
 * COSTS NOTHING. No model, no network.
 *
 * Run: node --import tsx scripts/verification/verifyCaseUnderstanding.ts
 */

import { loadCorpusIndex, type Passage } from "../../src/lib/case-system/retrieval/corpusIndex";
import type { CheckedAnswerDeps } from "../../src/lib/case-system/retrieval/checkedAnswer";
import {
  betterDestinationKnown,
  groundedSummary,
  parseUnderstanding,
  retrievalCourtFor,
  stepCatalogue,
  storyWithAnswers,
  understandCase,
  validStep,
  withFixedRegime,
  withoutLaw,
  askedWhetherFiled,
  aboutWhetherFiled,
  withoutFilingStatus,
  askedSide,
  kindCatalogueIds,
  userMessage,
  UNDERSTAND_SYSTEM_PROMPT,
} from "../../src/lib/case-system/understanding/understandCase";
import { isMapOwnedProcedure } from "../../src/lib/case-system/procedureOwnership";
import { homeAsks, homeQuestionsFor } from "../../src/lib/case-system/caseFile/factQuestions";
import { offeredAmount } from "../../src/lib/case-system/caseFile/storyOffers";
import fs from "node:fs";
import path from "node:path";
/** The site's fixed home questions for a Small Claims case being started (questions/factQuestions.ts). */
const SITE_SC_STARTING = homeQuestionsFor("small-claims", "starting").map((item) => item.question);

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) console.log(`pass  ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
    // Shown on the pull request's checks page, where the job log may not be readable.
    if (process.env.GITHUB_ACTIONS) console.log(`::error title=test:case-understanding::${name}${detail ? `: ${detail.replace(/\n/g, " ").slice(0, 400)}` : ""}`);
  }
}

const index = loadCorpusIndex();
const noSearch: CheckedAnswerDeps["embed"] = async (texts, _model, dimensions) => texts.map(() => new Array(dimensions).fill(0));

const SLANDER = "i am sueing by uncles ex girlfriend for slander and she never responded so i noted her in default which the court accepted";

const reasoned = {
  summary:
    "You are suing your uncle's ex-girlfriend for slander. She did not file a defence, and you had her noted in default. You must now prove your damages under r. 11.03.",
  facts: [
    { label: "Your side", value: "Bringing the claim" },
    { label: "Other party", value: "Your uncle's ex-girlfriend" },
    { label: "What has happened", value: "She was noted in default." },
    { label: "Amount", value: "Not given" },
  ],
  matters: [{ title: "Your slander claim", court: "small-claims" }],
  side: "starting",
  stage: "The defendant has been noted in default; damages have not been assessed.",
  questions: [
    { question: "How much are you claiming?", why: "It decides which court hears the claim." },
    { question: "Have you asked the clerk for anything since she was noted in default?", why: "The deadline is within 30 days under the rules." },
    { question: "Did you already file Form 11A under the Courts of Justice Act?", why: "It changes the next step." },
  ],
  asksForPrediction: false,
  step: "plaintiff:defence-period-expired-no-defence",
  points: [
    { text: "The defendant noted in default; you may ask for an assessment of damages.", cites: ["Rules of the Small Claims Court, O. Reg. 258/98, r. 11.03"] },
    { text: "You will likely win because she did not defend.", cites: ["Rules of the Small Claims Court, O. Reg. 258/98, r. 11.03"] },
    { text: "A made-up statute gives you double damages.", cites: ["Invented Damages Act, s. 1"] },
    { text: "Your next step is to file Form 11A within 30 days.", cites: ["Rules of the Small Claims Court, O. Reg. 258/98, r. 11.03"] },
  ],
};

const LIEN = "Our interlock contractor did a bad job and when we told him to stop he registered a $60,000 construction lien on our house. What do I do?";

async function main() {
  check("the library loads", Boolean(index));
  if (!index) {
    process.exitCode = 1;
    return;
  }

  // ---- 1. Parsing keeps the person's facts and removes law from the unchecked parts
  const parsed = parseUnderstanding(JSON.stringify(reasoned));
  check("a reasoned reply parses", Boolean(parsed));
  const u = parsed!.understanding;
  check("the restated facts keep the person's own facts", /noted in default/.test(u.summary) && /slander/.test(u.summary), u.summary);
  check("a sentence of law in the restated facts is removed (it is shown unchecked)", !/r\. 11\.03|must now prove/.test(u.summary), u.summary);
  check("a fact that states law is removed", !u.facts.some((fact) => /\br\.\s*\d|must/i.test(fact.value)));
  // Changed 19 Nov 2026 (site owner: no question the AI writes reaches the person; questions/factQuestions.ts): was "a
  // question is kept; a 'why' that states a rule is removed". Now none of the model's questions is kept, its "why" with it.
  check("no question the model wrote is kept, nor its 'why'", u.questions.length === 0, JSON.stringify(u.questions));
  check("a question that cites a form or an Act is not shown (it is never checked against the official text)", !u.questions.some((q) => /Form 11A/.test(q.question)));
  check("the court comes from the reasoning, its side only as a suggestion (never the person's side)", u.mainCourt === "small-claims" && u.suggestedSide === "bringing" && u.side === null);
  check("withoutLaw keeps plain facts", withoutLaw("You were served on September 30. She never responded.") === "You were served on September 30. She never responded.");
  check("withoutLaw removes a stated rule", withoutLaw("You were served. You must file a defence within 20 days.") === "You were served.");

  // ---- 2. The court the checker reads is the reasoning's, not the menu's
  check("the checker reads the court the reasoning found", retrievalCourtFor(u, "family") === "small-claims");
  check("a tribunal matter falls back to the person's choice for the checker", retrievalCourtFor({ ...u, mainCourt: "tribunal" }, "family") === "family");

  // ---- 3. Answers travel with the story
  const withAnswers = storyWithAnswers({ story: SLANDER, city: "Ottawa", answers: [{ question: "How much are you claiming?", answer: "$12,000" }, { question: "Empty?", answer: " " }] });
  check("the person's answers are added to the story, empty ones dropped", /\$12,000/.test(withAnswers) && !/Empty\?/.test(withAnswers) && /Ottawa/.test(withAnswers));

  // ---- 4. The whole pipeline: only checked points are shown
  let checkerCourt = "";
  const seen: Passage[] = [];
  const result = await understandCase(
    { story: SLANDER, city: "Ottawa", chosenCourt: "family" },
    {
      reason: async () => JSON.stringify(reasoned),
      check: {
        index,
        embed: noSearch,
        thorough: false,
        check: async (statements, passages, input) => {
          checkerCourt = input.courtPath;
          seen.push(...passages);
          const rule = passages.find((passage) => passage.sourceId === "oreg-258-98-small-claims-rules" && /11\.03/.test(passage.pinpoint ?? ""));
          const text = statements[0];
          if (/assessment of damages/.test(text) && rule) {
            const words = rule.text.replace(/\s+/g, " ").trim().split(" ").slice(0, 14).join(" ");
            return JSON.stringify({ results: [{ n: 1, verdict: "supported", passage: rule.id, quote: words, topic: "assessment of damages" }] });
          }
          if (/likely win/.test(text) && rule) {
            const words = rule.text.replace(/\s+/g, " ").trim().split(" ").slice(0, 14).join(" ");
            return JSON.stringify({ results: [{ n: 1, verdict: "supported", passage: rule.id, quote: words, topic: "outcome" }] });
          }
          return JSON.stringify({ results: [{ n: 1, verdict: "unsupported", passage: "", quote: "", topic: "double damages" }] });
        },
      },
    },
  );
  check("the pipeline understands the story", result.status === "understood");
  if (result.status === "understood") {
    check("the checker reads Small Claims law, not the Family menu choice", checkerCourt === "small-claims", checkerCourt);
    check("the section the reasoning named is fetched from the library", seen.some((passage) => /11\.03/.test(passage.pinpoint ?? "")));
    check(
      "a point the official text supports is shown, with its source",
      result.answer.statements.some((statement) => /assessment of damages/.test(statement.text) && statement.sources.length > 0),
      JSON.stringify(result.answer.statements.map((s) => s.text)),
    );
    check("a point that predicts the outcome is never shown", !result.answer.statements.some((statement) => /likely win/.test(statement.text)));
    check("a point the check cannot confirm is not shown, only listed", !result.answer.statements.some((s) => /double damages/.test(s.text)) && result.answer.notConfirmed.length > 0);
    check("law the library does not hold is reported as missing", result.answer.missingLaw.some((law) => /Invented Damages Act/.test(law)));
  }

  // ---- 4b. The stage map owns the next step, its form and deadline (s. 2a)
  check("a point stating a step, form or deadline is never passed on", !parsed!.points.some((point) => /Form 11A/.test(point.text)));
  check(
    "map-owned wording is recognised",
    isMapOwnedProcedure("You must file your Defence within 20 days.") &&
      isMapOwnedProcedure("Use Form 9A.") &&
      isMapOwnedProcedure("Your defence is due 20 days after you were served.") &&
      isMapOwnedProcedure("Your next step is a motion."),
  );
  check(
    "law that is not the person's step is not map-owned",
    !isMapOwnedProcedure("A claim must be started within two years after the day it was discovered.") &&
      !isMapOwnedProcedure("The Small Claims Court hears claims up to $50,000."),
  );
  check("a fact about what someone did is not an instruction", !isMapOwnedProcedure("She did not file a defence, and you had her noted in default."));
  check(
    "common ways of stating a deadline or step are caught (review, 2026-10-14)",
    isMapOwnedProcedure("You have 20 days to file your defence.") &&
      isMapOwnedProcedure("The defendant has twenty days to respond.") &&
      isMapOwnedProcedure("You must serve the defendant personally.") &&
      isMapOwnedProcedure("You will need to serve them."),
  );
  check(
    "the person's own past facts with a period or 'due' are kept",
    withoutLaw("I was served 20 days after the accident.") === "I was served 20 days after the accident." &&
      withoutLaw("The rent was due on the first. She stopped work due to illness.") === "The rent was due on the first. She stopped work due to illness.",
  );
  check("withoutLaw removes a due date the old filter missed", withoutLaw("You were served. Your defence is due 20 days after service.") === "You were served.");
  const realStep = parsed!.understanding.step;
  check("a real step of the chosen court is kept", realStep === "plaintiff:defence-period-expired-no-defence", String(realStep));
  check("an invented step is dropped", validStep("plaintiff:made-up-step", "small-claims") === null);
  check("a step from another court's map is dropped", validStep("plaintiff:defence-period-expired-no-defence", "family") === null);
  check("no step for a tribunal", validStep("plaintiff:defence-period-expired-no-defence", "tribunal") === null);
  check("the step list covers all three courts", /SMALL-CLAIMS STEPS/.test(stepCatalogue()) && /CIVIL STEPS/.test(stepCatalogue()) && /FAMILY STEPS/.test(stepCatalogue()));
  const lienRead = withFixedRegime({ ...u, side: null, mainCourt: "small-claims", step: "plaintiff:defence-period-expired-no-defence" }, LIEN);
  check(
    "a construction lien goes to the Superior Court, at the map's lien step, never an ordinary one",
    lienRead.mainCourt === "civil" && lienRead.step === "civil:defendant:lien-registered-on-title" && lienRead.regime?.id === "construction-lien" && lienRead.regime.ownProcedure,
    JSON.stringify({ court: lienRead.mainCourt, step: lienRead.step, regime: lienRead.regime }),
  );
  const servedLien = withFixedRegime(
    { ...u, side: "responding", step: "civil:defendant:served-defence-period-running" },
    "The contractor registered a construction lien and now served me with a statement of claim.",
  );
  check("an owner served in a lien action is at the lien action's step, not the ordinary defence step", servedLien.step === "civil:defendant:served-with-lien-claim", String(servedLien.step));
  const claimant = withFixedRegime({ ...u, side: "bringing", step: null }, "I'm a subcontractor and want to register a construction lien for my unpaid framing work.");
  check("an unpaid contractor asking about a lien is at the claimant's step", claimant.step === "civil:plaintiff:lien-claimant", String(claimant.step));
  check("each lien step is a real step of the civil map", ["civil:defendant:lien-registered-on-title", "civil:defendant:served-with-lien-claim", "civil:plaintiff:lien-claimant"].every((id) => validStep(id, "civil") === id));
  check("no rule, no change", withFixedRegime(u, SLANDER) === u);

  // ---- 5. Failures fall back, never throw
  const notJson = await understandCase({ story: SLANDER }, { reason: async () => "not json" });
  check("a reply that is not JSON answers unavailable", notJson.status === "unavailable");
  const thrown = await understandCase({ story: SLANDER }, { reason: async () => { throw new Error("network"); } });
  check("a failed reasoning call answers unavailable", thrown.status === "unavailable");
  const slow = await understandCase({ story: SLANDER }, { reason: () => new Promise((resolve) => setTimeout(() => resolve(JSON.stringify(reasoned)), 500)), understandMs: 50 });
  check("no reply in time answers unavailable", slow.status === "unavailable");
  const empty = await understandCase({ story: "   " }, { reason: async () => JSON.stringify(reasoned) });
  check("an empty story answers unavailable", empty.status === "unavailable");

  // ---- 6. The "Continue" button's own style
  //
  // 2026-10-17 live bug: a landlord-held deposit was correctly read as
  // belonging to the Landlord and Tenant Board, but the only button on the
  // page still said "Continue with Small Claims" in the same bright green
  // used when nothing better is known. betterDestinationKnown is the one
  // thing CaseUnderstandingCard's button style depends on.
  check(
    "a tribunal reading (no CourtPath to offer) still downgrades the chosen-path button",
    betterDestinationKnown("tribunal", "small-claims", null) === true,
  );
  check(
    "outside Ontario downgrades it too",
    betterDestinationKnown("outside-ontario", "small-claims", null) === true,
  );
  check(
    "genuinely unclear keeps the chosen-path button primary -- nothing better is known",
    betterDestinationKnown("unclear", "small-claims", null) === false,
  );
  check(
    "the mainCourt agreeing with what the person chose keeps it primary",
    betterDestinationKnown("small-claims", "small-claims", null) === false,
  );
  check(
    "a different, available path still downgrades it (unchanged behaviour)",
    betterDestinationKnown("civil", "small-claims", true) === true,
  );
  check(
    "a different path that is NOT available in this build leaves it primary -- it is the only button left to click",
    betterDestinationKnown("civil", "small-claims", false) === false,
  );

  // ---- The situation answers settle whether a case is started and the side: the reading never asks
  // them again (#477 re-test, case 19: "Have you already started a court claim about this repair?"
  // after "No, nothing yet"). Questions on other facts stay.
  for (const asked of ["Have you already started a court claim about this repair?", "Has anything been filed with the court yet?", "Have you filed a claim against Circuit Doctors?", "Did you already start a case?"]) {
    check(`the reading's "${asked}" is a question the situation answers settle`, askedWhetherFiled(asked));
  }
  for (const asked of ["Are you suing, or is someone suing you?", "Are you the plaintiff or the defendant?"]) check(`the reading's "${asked}" asks the side`, askedSide(asked));
  for (const kept of ["What problems did the laptop have when you took it in for repair?", "What work did Circuit Doctors Inc. agree to do?", "When did you pay the $450?", "Has the store refunded anything?"]) {
    check(`"${kept}" is not taken for whether a case is started, or the side`, !askedWhetherFiled(kept) && !askedSide(kept));
  }
  // Through the whole pipeline: the person said "No, nothing yet" at the start.
  const withFiled = { ...reasoned, questions: [{ question: "Have you already started a court claim about this repair?", why: "This clarifies where the matter currently stands." }, { question: "What work did Circuit Doctors Inc. agree to do?", why: "This clarifies what repair service you paid for." }] };
  const settled = await understandCase(
    { story: SLANDER, chosenCourt: "small-claims", situation: { side: "bringing", filed: false } },
    { reason: async () => JSON.stringify(withFiled), check: { index, embed: noSearch, thorough: false, check: async () => JSON.stringify({ results: [{ n: 1, verdict: "unsupported", passage: "", quote: "", topic: "x" }] }) } },
  );
  const settledQuestions = settled.status === "understood" ? settled.understanding.questions.map((item) => item.question) : [];
  // Changed 19 Nov 2026: "it keeps its other questions" (the model's) is now "its questions are the site's fixed ones".
  check("with \"nothing filed yet\" given, the reading does not ask whether a claim is started; its questions are the site's fixed ones", settled.status === "understood" && !settledQuestions.some((q) => /already started/.test(q)) && JSON.stringify(settledQuestions) === JSON.stringify(SITE_SC_STARTING), JSON.stringify(settledQuestions));

  // 26 Oct re-test, cases 19 and 20, in Chrome's words: the same answer settles the reading's other
  // ways of asking or stating it, its rows included, and the model is told the answer.
  const otherWays = {
    ...reasoned,
    questions: [{ question: "Which court, if any, has issued your claim?", why: "x" }, { question: "When did you pay the $450?", why: "x" }],
    facts: [{ label: "Existing court case", value: "You say you sued him" }, { label: "Repair claim already started", value: "Not given" }, { label: "Amount paid", value: "$450" }, { label: "What happened", value: "The case of the laptop was cracked when it came back" }],
  };
  let toldModel = "";
  const read = await understandCase(
    { story: SLANDER, chosenCourt: "small-claims", situation: { side: "bringing", filed: false } },
    { reason: async (story) => { toldModel = story; return JSON.stringify(otherWays); }, check: { index, embed: noSearch, thorough: false, check: async () => JSON.stringify({ results: [{ n: 1, verdict: "unsupported", passage: "", quote: "", topic: "x" }] }) } },
  );
  const readQuestions = read.status === "understood" ? read.understanding.questions.map((item) => item.question) : [];
  const readRows = read.status === "understood" ? read.understanding.facts.map((fact) => fact.label) : [];
  // Changed 19 Nov 2026: "and keeps its other questions" (the model's) is now "its questions are the site's fixed ones".
  check("'No, nothing yet': the reading does not ask which court issued the claim; its questions are the site's fixed ones", !readQuestions.some((q) => /which court/i.test(q)) && JSON.stringify(readQuestions) === JSON.stringify(SITE_SC_STARTING), JSON.stringify(readQuestions));
  check("'No, nothing yet': no row says a court case exists or is started; the other rows stay", !readRows.some((label) => /court case|already started/i.test(label)) && readRows.includes("Amount paid") && readRows.includes("What happened"), JSON.stringify(readRows));
  check("the model is told the person's own answer", /Nothing has been filed with a court yet\./.test(toldModel));
  // The fresh reviewer's other phrasings (26 Oct), and questions that must stay.
  for (const said of ["Has your ex filed an application with the court?", "Did the landlord file anything with the court?", "Has the other side started a court case?", "Is there a court case open about this?", "Have you been served with any court papers?", "Lawsuit status: Not given"]) {
    check(`"${said}" is about whether a case exists`, aboutWhetherFiled(said));
  }
  for (const kept of ["What did the repair shop say when you complained?", "When did you pay the $450?", "What happened at the hearing?", "Who started the argument?", "What outcome do you want from the court?", "Amount paid: $450"]) {
    check(`"${kept}" is not`, !aboutWhetherFiled(kept));
  }
  const notAnswered = await understandCase(
    { story: SLANDER, chosenCourt: "small-claims", situation: { side: "bringing" } },
    { reason: async () => JSON.stringify(otherWays), check: { index, embed: noSearch, thorough: false, check: async () => JSON.stringify({ results: [{ n: 1, verdict: "unsupported", passage: "", quote: "", topic: "x" }] }) } },
  );
  // Changed 19 Nov 2026: the model's questions never stay; the rows still do, and the questions are the site's fixed ones.
  check("without that answer, the reading's rows about it stay; its questions are the site's fixed ones", notAnswered.status === "understood" && notAnswered.understanding.facts.length === otherWays.facts.length && JSON.stringify(notAnswered.understanding.questions.map((item) => item.question)) === JSON.stringify(SITE_SC_STARTING));

  // ---- (a2), 22 Nov 2026: a row stating the amount AND the filing status keeps the amount, and only the filing words go.
  // The recorded S1 readings r1 and r2 (tests/browser/fixtures/real-ai/sc-chrome2-s1-fall) wrote "Total claim and court
  // status: $5,468.45; nothing filed"; the row was dropped whole once "nothing filed" was answered, the total went with it,
  // and the home page asked "What is the total dollar amount you are claiming?" cold.
  for (const [row, kept] of [
    [{ label: "Total claim and court status", value: "$5,468.45; nothing filed" }, { label: "Total claim", value: "$5,468.45" }],
    [{ label: "Total claim and filing status", value: "$5,468.45; nothing filed with a court" }, { label: "Total claim", value: "$5,468.45" }],
    [{ label: "Court filing", value: "Nothing filed" }, null],
    [{ label: "Court status", value: "You are bringing the claim; nothing has been filed." }, null],
    [{ label: "Lawsuit status", value: "Not given" }, null],
    [{ label: "Claim already started", value: "$2,000 claimed; filed in March" }, null],
    [{ label: "Amount paid", value: "$450" }, { label: "Amount paid", value: "$450" }],
    // A row about one named court document is not a row about whether a case is filed: it stays, in every court
    // ((a2) review, 22 Nov: "not yet filed" / "nothing filed" alone would have dropped these once "filed" was answered).
    [{ label: "Defence", value: "not yet filed" }, { label: "Defence", value: "not yet filed" }],
    [{ label: "Defence", value: "nothing filed yet" }, { label: "Defence", value: "nothing filed yet" }],
    [{ label: "Answer", value: "not filed yet" }, { label: "Answer", value: "not filed yet" }],
    [{ label: "Financial statement (Form 13.1)", value: "not filed" }, { label: "Financial statement (Form 13.1)", value: "not filed" }],
    [{ label: "Reply", value: "Not yet filed" }, { label: "Reply", value: "Not yet filed" }],
    [{ label: "Statement of defence", value: "not filed; 20 days to file" }, { label: "Statement of defence", value: "not filed; 20 days to file" }],
  ] as const) {
    const got = withoutFilingStatus(row);
    check(`"${row.label}: ${row.value}" ${kept ? `keeps "${kept.label}: ${kept.value}"` : "goes whole"}`, JSON.stringify(got) === JSON.stringify(kept), JSON.stringify(got));
  }
  const S1_STORY = "On Oct 4, 2026 at about 6:40 pm I slipped on a wet floor near the milk fridge at a Circle K in Ottawa. There was no wet-floor sign. I fell on my right hip. A shopper, Sam Patel, saw it. The manager wrote notes. I went to the hospital that night; X-rays showed a bad bruise, no break. I missed 3 days of work (Oct 5 to 7) at $150 a day and bought Tylenol and an ice pack for $18.45. I want to claim $5,000 for pain and suffering, $450 lost wages and $18.45 for medicine.";
  const FILING_SHOWN = /\b(?:court|filing|case|claim|lawsuit) status\b|\bnothing (?:has been )?filed\b|\bnot (?:yet )?filed\b/i;
  for (const reading of ["r1", "r2"]) {
    const recorded = JSON.parse(fs.readFileSync(path.join("tests/browser/fixtures/real-ai/sc-chrome2-s1-fall", `${reading}.json`), "utf8")) as { entries: { step: string; output: string }[] };
    for (const [n, entry] of recorded.entries.filter((item) => item.step === "story-reading").entries()) {
      const result = await understandCase(
        { story: S1_STORY, chosenCourt: "small-claims", situation: { side: "bringing", filed: false } },
        { reason: async () => entry.output, check: { index, embed: noSearch, thorough: false, check: async () => JSON.stringify({ results: [{ n: 1, verdict: "unsupported", passage: "", quote: "", topic: "x" }] }) } },
      );
      const facts = result.status === "understood" ? result.understanding.facts : [];
      const offer = offeredAmount(S1_STORY, facts);
      const name = `S1 ${reading} reading ${n + 1}, "nothing filed" answered`;
      check(`${name}: the amount is offered from the reading, $5,468.45`, offer?.from === "reading" && /5,468\.45/.test(offer.value), JSON.stringify(offer));
      check(`${name}: the home page does not ask the amount cold`, !homeAsks(null, "sc-amount-claimed", S1_STORY, facts));
      check(`${name}: no row, and not the offer's quote, states the filing status`, !facts.some((fact) => FILING_SHOWN.test(`${fact.label}: ${fact.value}`)) && !FILING_SHOWN.test(offer?.quote ?? ""), JSON.stringify(facts));
    }
  }

  // H (site owner, 30 Nov 2026): the reading names the Small Claims kinds that fit the story, from the site's own list. A
  // kind id the list does not hold is dropped, at most five are kept, and none for another court. The model is shown the
  // list and asked for them; it never writes a kind of its own.
  {
    const SMALL = "sc-claim-personal-loan-between-individuals";
    const reply = (court: string, kinds: unknown) => JSON.stringify({ summary: "You lent your neighbour $4,000 and it was not repaid.", facts: [], matters: [{ title: "Unpaid loan", court }], side: "starting", stage: "", questions: [], asksForPrediction: false, step: "", points: [{ text: "A synthetic point long enough.", cites: [] }], kinds });
    const parsed = parseUnderstanding(reply("small-claims", [SMALL, "not-a-kind", "sc-claim-defamation-libel-slander", SMALL]));
    check("H the reading's kinds are kept when they are Small Claims kinds of claim, once each", JSON.stringify(parsed?.understanding.kinds) === JSON.stringify([SMALL, "sc-claim-defamation-libel-slander"]), JSON.stringify(parsed?.understanding.kinds));
    const many = kindCatalogueIds().slice(0, 9);
    check("H at most five kinds are kept", parseUnderstanding(reply("small-claims", many))?.understanding.kinds?.length === 5, JSON.stringify(parseUnderstanding(reply("small-claims", many))?.understanding.kinds));
    check("H no kinds for a matter in another court", (parseUnderstanding(reply("civil", [SMALL]))?.understanding.kinds ?? []).length === 0);
    check("H no kinds when the reply gives none, or not a list", (parseUnderstanding(reply("small-claims", "sc-claim-x"))?.understanding.kinds ?? []).length === 0);
    check("H the model is asked for \"kinds\" from the list in the message", /"kinds"/.test(UNDERSTAND_SYSTEM_PROMPT) && userMessage({ story: "Synthetic story." }).includes(SMALL));
    // The home page's reading is the intake one (route intakeOnly): its own message must carry the list too. The check
    // above passed while the real request sent the story alone, and every recorded reading came back with no kinds
    // (30 Nov 2026, 11 readings re-recorded).
    check("H the home page's intake reading is sent the kind list too", userMessage({ story: "Synthetic story.", chosenCourt: "small-claims", intakeOnly: true }).includes(SMALL) && userMessage({ story: "Synthetic story.", chosenCourt: "small-claims", intakeOnly: true }).includes("Synthetic story."));
    check("H the list in the message holds only Small Claims kinds of claim", kindCatalogueIds().every((id) => id.startsWith("sc-claim-")) && kindCatalogueIds().includes(SMALL), String(kindCatalogueIds().length));
  }

  // A6: the summary, held to the story sentence by sentence.
  {
    const CAR = "I bought a 2015 Civic from TEST Dale Morrow. The ad said the transmission was fine. I texted him after it broke and he said nope never.";
    const lines = [
      { sentence: "You bought a 2015 Civic from TEST Dale Morrow.", quote: "I bought a 2015 Civic from TEST Dale Morrow" },
      { sentence: "His texts called the transmission fine.", quote: "his texts said the transmission was fine" },
      { sentence: "TEST Dale Morrow refused to pay you back.", quote: "" },
      { sentence: "You sent a demand letter.", quote: "I texted him after it broke" },
    ];
    const kept = groundedSummary(lines, CAR);
    check("A6 a sentence whose quote is the story's own words, and shares a word with it, is shown", kept.includes("You bought a 2015 Civic from TEST Dale Morrow."), kept);
    check("A6 a sentence whose quote is not in the story is dropped (T1: the texts never said the transmission was fine)", !kept.includes("texts called"), kept);
    check("A6 a sentence with no quote is dropped", !kept.includes("refused to pay"), kept);
    check("A6 a sentence that shares no word with its quote is dropped", !kept.includes("demand letter"), kept);
    const reply = (summary: unknown) => async () => JSON.stringify({ ...reasoned, summary, points: [] });
    const quoted = await understandCase({ story: CAR }, { reason: reply(lines), intakeOnly: true });
    check("A6 understandCase shows only the grounded sentences", quoted.status === "understood" && quoted.understanding.summary === kept, quoted.status === "understood" ? quoted.understanding.summary : quoted.status);
    const plain = await understandCase({ story: CAR }, { reason: reply("You bought a car. His texts called the transmission fine."), intakeOnly: true });
    check("A6 a summary with no quotes shows no sentence", plain.status === "understood" && plain.understanding.summary === "", plain.status === "understood" ? plain.understanding.summary : plain.status);
    check("A6 the prompt asks each sentence for its quote and the names the story gives", /"summary": \[\{"sentence": string, "quote": string\}\]/.test(UNDERSTAND_SYSTEM_PROMPT) && /by the name the story gives them/.test(UNDERSTAND_SYSTEM_PROMPT));
  }

  console.log(failures ? `\n${failures} failed` : "\nAll passed");
  process.exitCode = failures ? 1 : 0;
}

void main();
