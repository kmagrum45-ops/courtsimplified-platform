/**
 * The case's confirmed position — stage, exact step, and the dates that set its
 * deadlines — is stored only as the user gave it, and reaches the pages that
 * count deadlines.
 *
 * COSTS NOTHING. Pure functions and source reads; no network, no model.
 *
 * WHY. Added 2026-10-04 with src/lib/case-system/casePosition.ts and the case
 * page. Before it, the stage a user confirmed lived only in the builder's
 * memory, no page asked the dates the deadline engine counts from, and the
 * workspace's deadline view looked its stage up by court path (which no stage
 * id equals) and read a field nothing wrote, so it was always empty.
 *
 * WHAT THIS CATCHES:
 *   1. A value outside the fixed vocabularies being stored: an unknown stage, a
 *      step from another court, a date question that does not exist, a date
 *      that is not a real date. Each would later drive a next step or a
 *      computed deadline the user never chose.
 *   2. A suggestion becoming an answer: only exact, calendar-picked dates on
 *      the timeline are offered, and they are offered, not stored.
 *   3. The wiring going dead again: the stage-answer route ignoring dates, the
 *      workspace deadlines reading something other than the stored position,
 *      or a builder re-save erasing a position written after the page loaded.
 *   4. Pages naming different steps (2026-10-13, R5): the case layout, the
 *      Timeline/Case file deadline route and the Overview's card must work the
 *      step out the same way (caseStep.ts), so a deadline counted on the
 *      Overview is the one the Case file shows; and the Case file must not say
 *      "None yet" while the deadlines are still being counted.
 *   5. The case page reading the case before saves on their way have landed
 *      (2026-10-13, R4): it asked again for a service date and method the
 *      results page had just saved. The case layout waits for them.
 *   6. An injury date read from a later medical event in the same line
 *      (review 2026-10-13: "september 30 2026 fell, october 1 surgery" gave
 *      October 1).
 *   7. A confirmed stage lost because the site's own server was too busy
 *      (2026-10-14, run 38511243860, RN: four saves aborted at ten seconds,
 *      and the Overview asked again). A position save reaches the case even
 *      when the route never answers, never erases a save made at the same
 *      moment, and never stores an invalid value.
 *   8. The stage asked twice (2026-10-14, SW, RN): the person's own intake
 *      answers (side and what has been filed) record the stage when they
 *      settle the one the site suggests; never from the story alone, never a
 *      different stage, never over a stage already on the case.
 *
 * Run: node --import tsx scripts/verification/verifyCasePosition.ts
 */

import { readFileSync } from "node:fs";

import { caseDatesFrom } from "../../src/lib/case-system/deadlines/deadlineEvents";
import { computeDeadline } from "../../src/lib/case-system/deadlines/deadlineEngine";
import path from "node:path";

import {
  EMPTY_POSITION,
  applyPositionPatch,
  settledStage,
  dateQuestionsForStep,
  deadlinesAtStep,
  isDateQuestionId,
  readCasePosition,
  storyDatesOf,
  suggestedDatesFromEvents,
} from "../../src/lib/case-system/casePosition";
import { isGeneratedTitle } from "../../src/lib/case-system/caseTitle";
import { caseTitleOf } from "../../src/lib/case-system/caseFile/caseTitleOf";
import { ALL_STAGES, stagesForPathway } from "../../src/lib/case-system/stage-map/stageMap";
import { computedDeadlinesFor, countFromDate } from "../../src/lib/content-library/computedDeadline";
import { caseStepFor, noticeStepForCase } from "../../src/lib/case-system/caseStep";
import { caseTimelineDeadlines } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { findStage } from "../../src/lib/case-system/stage-map/stageMap";
import {
  POSITION_SAVE_TIMEOUT_MS,
  positionSavesSettled,
  postWithTimeout,
  savePositionDirect,
  savePositionDirectWithin,
  savePositionQueued,
  setPositionClientForChecks,
  trackPositionWork,
} from "../../app/builder/_components/positionSave";
import {
  personAnswersFromGuided,
  personAnswersOf,
  stageFromPersonAnswers,
  stageRecordedFromAnswers,
  suggestionForSide,
  yesOrNo,
  type PersonAnswers,
} from "../../app/builder/_components/stageFromAnswers";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) console.log(`pass  ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

const NOW = new Date("2026-10-04T12:00:00Z");
const scStep = stagesForPathway("small-claims")[0]?.id ?? "";
const familyStep = stagesForPathway("family")[0]?.id ?? "";

// ---- 1. Only valid values are stored ----

{
  const ok = applyPositionPatch(EMPTY_POSITION, { confirmedStage: "responding" }, "small-claims", NOW);
  check("a listed stage is stored, with when", ok.ok && ok.position.confirmedStage === "responding" && ok.position.confirmedStageAt === NOW.toISOString());
  check("an unlisted stage is refused", !applyPositionPatch(EMPTY_POSITION, { confirmedStage: "winning" }, "small-claims", NOW).ok);
}

{
  check("a step from this court is stored", applyPositionPatch(EMPTY_POSITION, { stepId: scStep }, "small-claims", NOW).ok);
  check(
    "a step from another court is refused",
    Boolean(familyStep) && !applyPositionPatch(EMPTY_POSITION, { stepId: familyStep }, "small-claims", NOW).ok,
  );
  check("a step that does not exist is refused", !applyPositionPatch(EMPTY_POSITION, { stepId: "plaintiff:made-up" }, "small-claims", NOW).ok);
}

{
  const stored = applyPositionPatch(EMPTY_POSITION, { dateAnswers: { "sc-date-claim-served": "2026-09-20" } }, "small-claims", NOW);
  check("a real date for a real question is stored", stored.ok && stored.position.dateAnswers["sc-date-claim-served"] === "2026-09-20");
  check(
    "a date for a question that does not exist is refused",
    !applyPositionPatch(EMPTY_POSITION, { dateAnswers: { "sc-date-made-up": "2026-09-20" } }, "small-claims", NOW).ok,
  );
  check(
    "a date that does not exist is refused",
    !applyPositionPatch(EMPTY_POSITION, { dateAnswers: { "sc-date-claim-served": "2026-02-31" } }, "small-claims", NOW).ok,
  );
  check(
    "words are refused as a date",
    !applyPositionPatch(EMPTY_POSITION, { dateAnswers: { "sc-date-claim-served": "a few weeks ago" } }, "small-claims", NOW).ok,
  );
  if (stored.ok) {
    const cleared = applyPositionPatch(stored.position, { dateAnswers: { "sc-date-claim-served": "" } }, "small-claims", NOW);
    check("an empty answer removes the date", cleared.ok && !("sc-date-claim-served" in cleared.position.dateAnswers));
  }
  const mixed = applyPositionPatch(
    EMPTY_POSITION,
    { confirmedStage: "responding", dateAnswers: { "sc-date-claim-served": "nonsense" } },
    "small-claims",
    NOW,
  );
  check("one invalid part refuses the whole change", !mixed.ok);
}

{
  const read = readCasePosition(
    {
      position: {
        confirmedStage: "winning",
        stepId: familyStep,
        dateAnswers: { "sc-date-claim-served": "2026-09-20", "sc-date-made-up": "2026-09-20", "sc-date-defence-filed": "soon" },
      },
    },
    "small-claims",
  );
  check(
    "reading a stored position drops what no longer validates",
    read.confirmedStage === null &&
      read.stepId === null &&
      Object.keys(read.dateAnswers).join(",") === "sc-date-claim-served",
    JSON.stringify(read),
  );
}

// ---- 2. Questions follow the step; suggestions are only exact dates ----

{
  const asked = stagesForPathway("small-claims").flatMap((stage) => dateQuestionsForStep(stage.id));
  check("some Small Claims step asks a date (the engine has an input)", asked.length > 0);
  check(
    "every date asked is tied to a deadline it sets",
    asked.every((question) => question.sets.length > 0 && question.question.length > 0),
  );
  // A date is asked only where the engine will count from it. (Until
  // 2026-10-05 that meant never for a civil or family deadline; the engine
  // now counts under those rules too, so the check asserts the property
  // itself: every deadline a question sets computes from a known date.)
  const notCounted: string[] = [];
  for (const stage of ALL_STAGES) {
    const questions = dateQuestionsForStep(stage.id);
    if (questions.length === 0) continue;
    const dates = caseDatesFrom(Object.fromEntries(questions.map((question) => [question.id, "2026-02-02"])));
    for (const deadline of stage.deadlines) {
      if (!questions.some((question) => question.sets.includes(deadline.what))) continue;
      const { from } = countFromDate(deadline, dates);
      try {
        if (!from) throw new Error("no date");
        computeDeadline({ from, length: deadline.length, regime: deadline.regime, direction: deadline.direction });
      } catch {
        notCounted.push(`${stage.id}: ${deadline.what}`);
      }
    }
  }
  check("no date is asked for a deadline the engine does not count", notCounted.length === 0, notCounted.slice(0, 5).join("; "));
  check("an unknown step asks nothing", dateQuestionsForStep("not-a-step").length === 0);
}

{
  const suggestions = suggestedDatesFromEvents([
    { event_type: "claim-served", title: "Served at home", occurred_at_normalized: "2026-09-20", date_certainty: "exact" },
    { event_type: "defence-filed", title: "Filed it", occurred_at_normalized: "2026-09-25", date_certainty: "approximate" },
    { event_type: "trial-held", title: "Trial", occurred_at_normalized: "2026-09-26", date_certainty: "exact" },
  ]);
  check(
    "an exact timeline date is offered for the matching question",
    suggestions["sc-date-claim-served"]?.value === "2026-09-20" && suggestions["sc-date-claim-served"].basis.includes("Served at home"),
  );
  check("an approximate date is never offered", !("sc-date-defence-filed" in suggestions));
  check("an event with no matching question offers nothing", Object.keys(suggestions).length === 1);
}

{
  // 2026-10-06 (page review): a date with no year is now OFFERED as the most
  // recent such date, marked as an assumption -- no served person ever saw a
  // due date while it was only quoted. It is still never applied: the panel
  // shows it as a button the user chooses (StageAnswerPanel).
  const noYear = storyDatesOf(
    "I was served a claim about the car. The papers came on September 25.",
    null,
    new Date("2026-10-06T12:00:00Z"),
  );
  check(
    "a story date with no year is quoted back and offered only as an assumption",
    noYear["sc-date-claim-served"]?.quote === "The papers came on September 25." &&
      noYear["sc-date-claim-served"].value === "2026-09-25" &&
      noYear["sc-date-claim-served"].yearAssumed === true,
    JSON.stringify(noYear),
  );
  const full = storyDatesOf("I was served on September 20, 2026 at my house.", null);
  check("a complete story date is offered for the matching question", full["sc-date-claim-served"]?.value === "2026-09-20");
  check("a story with no such moment gives no hint", Object.keys(storyDatesOf("He owes me money for a painting job.", null)).length === 0);
  // 2026-10-12 (free finish line): wordings and sentence layouts that were not linked.
  {
    const now = new Date("2026-10-12T12:00:00Z");
    const mail = storyDatesOf("i got the plaintiffs claim in the mail on september 28", null, now);
    check("'got the plaintiffs claim in the mail on september 28' is the service date", mail["sc-date-claim-served"]?.value === "2026-09-28", JSON.stringify(mail));
    const door = storyDatesOf("someone handed me the plaintiffs claim at my door on october 1", null, now);
    check("'handed me the plaintiffs claim at my door on october 1' is the service date", door["sc-date-claim-served"]?.value === "2026-10-01", JSON.stringify(door));
    const apart = storyDatesOf("i slipped and hurt my elbow realy bad. the store should have put salt down. this happened january 13 2025 at 2 pm in ottawa", null, now);
    check("a date in its own 'this happened ...' sentence is the injury date", apart["sc-date-injury"]?.value === "2025-01-13", JSON.stringify(apart));
    check("... and the day the claim is based on", apart["case-date-act-or-omission"]?.value === "2025-01-13");
    const family = storyDatesOf("my ex started a case and i got served on october 2 2026", null, now);
    check("a family service date reaches the family question", family["case-date-served-with-application"]?.value === "2026-10-02", JSON.stringify(family));
    const motion = storyDatesOf("i was served a motion on october 2 2026", null, now);
    check("not when the story is about a motion", !motion["case-date-served-with-application"]);
    // Walkthrough JU (2026-10-13): a judgment told as "i won my case ... in
    // may, the judge said he owes me" is the order, quoted beside the order
    // date question; a month with no day fills nothing (the person gives the
    // day), and a full date fills it.
    const won = storyDatesOf("i won my small claims case against my old roommate in may, the judge said he owes me 6500 plus costs. its been months and he hasnt paid anything.", null, now);
    check("'i won my small claims case ... in may' is quoted for the order date, with no day filled", /in may/.test(won["case-date-order-made"]?.quote ?? "") && won["case-date-order-made"]?.value === null, JSON.stringify(won["case-date-order-made"]));
    for (const [words, iso] of [
      ["the judge gave me judgment on may 14 2026", "2026-05-14"],
      ["i got a judgment on may 14, 2026 for 6500", "2026-05-14"],
      ["i won my case on may 14 2026", "2026-05-14"],
    ] as const) {
      check(`'${words}' gives the order date`, storyDatesOf(words, null, now)["case-date-order-made"]?.value === iso, JSON.stringify(storyDatesOf(words, null, now)["case-date-order-made"]));
    }
    // A judgment against the person is still their order (its date counts).
    for (const words of ["i lost my case on may 14 2026", "he got a judgment against me on may 14 2026", "i got default judgment on may 14 2026"]) {
      check(`'${words}' gives the order date`, storyDatesOf(words, null, now)["case-date-order-made"]?.value === "2026-05-14", JSON.stringify(storyDatesOf(words, null, now)["case-date-order-made"]));
    }
    // Must not misfire (review 2026-10-13): someone else's case, a hope, a
    // doubt, a negation, a question, a tribunal. A full date here is kept and
    // starts deadlines, so these give nothing, not even a quote.
    for (const words of [
      "i want to win my case",
      "he owes me 6500 for the car",
      "the judge will decide in may",
      "my friend won the case on may 14 2026",
      "my friend won his case in may",
      "i hope i won my case on may 14 2026",
      "if i win my case in may i want him to pay",
      "i think we got a judgment on may 14 2026",
      "i didn't win my case on may 14 2026",
      "i never got a judgment, the trial is on may 14 2027",
      "did i win my case? the trial was may 14 2026",
      "i won my case at the ltb on may 14 2026",
      "we got a judgment from the tribunal on may 14 2026",
      "the judge said they have to pay the court fees by may 14 2026",
    ]) {
      check(`'${words}' is not read as an order`, !storyDatesOf(words, null, now)["case-date-order-made"], JSON.stringify(storyDatesOf(words, null, now)["case-date-order-made"]));
    }
  }
  // CHECK 21 (site owner, 11 Dec 2026, "Check 21 wins"). Before, Step 2B (2026-10-12) kept a full story date with the case
  // as soon as it was shown and counted it; these checks asserted that. Now a story date is never kept with the case or
  // counted without the person's Yes: it stays offered on screen with the words it came from (never asked as an empty
  // question), and a date with no year never reaches storyDates.
  {
    const panel = readFileSync(path.resolve(__dirname, "../../app/builder/_components/StageAnswerPanel.tsx"), "utf8");
    const code = panel.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    check("a story date is never kept with the case without the person's Yes (no save marks a date as from the story)", !/autoKeptFor/.test(code) && !/\bdatesFromStory\b/.test(code));
    // The known row's own confirm (the row a story day is shown on, stage-answer-known-<id>), not the editing box's: the
    // first UseSuggestion after the row opens, inside `{fromStory ? (`, with Yes counting the story's day (review of the
    // check 21 commit: matching any UseSuggestion let the row lose its Yes unnoticed).
    const knownRow = code.slice(code.indexOf("data-testid={`stage-answer-known-${question.id}`}"));
    check("a story date is offered on its row with the one confirm (Yes / No / I'm not sure), and Yes counts it as the person's date", code.includes("data-testid={`stage-answer-known-${question.id}`}") && /^[\s\S]{0,3000}?\{fromStory \? \([\s\S]{0,300}?<UseSuggestion[\s\S]{0,200}testId=\{`stage-answer-date-suggestion-\$\{question\.id\}`\}[\s\S]{0,300}const draft = \{ \.\.\.dateDraft, \[question\.id\]: fromStory\.value \};[\s\S]{0,100}void countDeadline\(draft\)/.test(knownRow));
    check("a story date with no year is never offered as a day or counted", /if \(hint\.value && !hint\.yearAssumed && !arrivalOnly\[id\](?: && [^)]*\))?\) out\[id\]/.test(panel));
    check("a story date not yet confirmed shows the words it came from and says it is not yet confirmed", /fromStory!\.basis/.test(code) && /!saved \? <span[^>]*> \{storyNoteWithoutQuote\(/.test(code));
  }
  // Civil and family dates are asked too (2026-10-05), so the reader's own
  // words are quoted beside those questions as well.
  const family = storyDatesOf("My ex wants to move with our son. I was served with the application on September 25, 2026 at work.", null);
  check("a family story's service date is offered for the application question", family["case-date-served-with-application"]?.value === "2026-09-25");
  const injury = storyDatesOf("I was hit by a bus on March 3, 2026 at the crosswalk.", null);
  check("an injury date is offered for the injury question", injury["sc-date-injury"]?.value === "2026-03-03");
  // Review 2026-10-13 (9): the injury date is the date tied to the injury
  // words (fell, slipped, hurt, ...), not a later medical event in the same
  // line. The walkthrough persona's own Timeline and story.
  {
    const now = new Date("2026-10-13T12:00:00");
    const timeline = "september 30 2026 fell, october 1 surgery";
    const story = "i slipped on ice on the sidewalk on queen street in toronto on september 30 and broke my wrist. i needed surgery and cant work for months. the sidewalk wasnt salted at all. i want to sue the city";
    const fromTimeline = storyDatesOf(timeline, null, now);
    check("'september 30 2026 fell, october 1 surgery': the injury is September 30, not the surgery", fromTimeline["sc-date-injury"]?.value === "2026-09-30", JSON.stringify(fromTimeline["sc-date-injury"]));
    check("and the day the claim is based on follows it", fromTimeline["case-date-act-or-omission"]?.value === "2026-09-30");
    const fromStory = storyDatesOf(story, null, now);
    check("'i slipped on ice ... on september 30 and broke my wrist': September 30", fromStory["sc-date-injury"]?.value === "2026-09-30", JSON.stringify(fromStory["sc-date-injury"]));
    const both = storyDatesOf(story, timeline, now);
    check("story and Timeline together: September 30", both["sc-date-injury"]?.value === "2026-09-30", JSON.stringify(both["sc-date-injury"]));
    // Property: whatever medical event follows, and in either order, the date
    // next to the injury word wins.
    const misread: string[] = [];
    for (const word of ["fell", "slipped", "was injured", "got hurt", "had an accident", "was hit by a car"]) {
      for (const medical of ["surgery", "hospital", "doctor appointment", "x-ray", "physio"]) {
        for (const line of [`march 3 2026 ${word}, march 5 2026 ${medical}`, `${word} on march 3 2026, ${medical} on march 5 2026`, `${medical} on march 5 2026 after i ${word} on march 3 2026`]) {
          if (storyDatesOf(line, null, now)["sc-date-injury"]?.value !== "2026-03-03") misread.push(line);
        }
      }
    }
    check("for every injury word and later medical event, the injury date is the one by the injury word", misread.length === 0, misread.slice(0, 4).join(" | "));
  }
  check("every cue is for a question that is really asked", Object.keys(storyDatesOf("served application motion to change case conference settlement conference trial management conference trial motion heard notice of appeal judge made an order statement of defence request to admit mediation hit by", null)).every((id) => isDateQuestionId(id)));
}

{
  check(
    "an engine summary is not kept as a case title",
    isGeneratedTitle("Current case status: Responding to a case. Case story I was served a plaintiff") && !isGeneratedTitle("Smith v. Jones"),
  );
  check(
    "a case is named for the other party the user typed",
    caseTitleOf({ settled: false, names: ["  Rapid   Tow "], together: "  Rapid   Tow " }, "small-claims") === "Your case with Rapid Tow" && caseTitleOf({ settled: false, names: [], together: "" }, "family") === "Family case",
  );
}

// ---- 3. The wiring ----

const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");

{
  const route = read("app/api/case/stage-answer/route.ts");
  check(
    "the stage-answer route counts from the user's dates",
    /caseDatesFrom\(/.test(route) && /renderStageAnswerOrRefuse\(stageId, facts, dates, scope\)/.test(route),
  );
}

{
  const route = read("app/api/workspace/organisation/route.ts");
  // Since the round of 10 Dec 2026, item 1.1 (site owner: "stepDeadlines.ts is the one owner, the organisation route's copy
  // is deleted"), the route counts nothing of its own: the step is stepOfCase's (asserted below) and the deadlines
  // stepDeadlines.ts caseTimelineDeadlines', the count every page shows. The property (CLAUDE.md section 5), asserted by
  // behaviour: the person's own step-page date reaches the count and wins over a date the case holds under it.
  const SAVED_STEP = "plaintiff:claim-drafted-not-filed";
  const both = {
    courtPath: "small-claims",
    position: { stepId: SAVED_STEP, dateAnswers: { "case-date-act-or-omission": "2026-05-01" }, service: {}, confirmedStage: "starting-case", confirmedStageFrom: "answers" },
    intakeAnswers: [{ questionId: "sc-orient-when-happened", answerText: "March 3, 2026" }],
  };
  const counted = caseTimelineDeadlines(both, "small-claims", SAVED_STEP, "2026-12-10").computed.map((entry) => entry.date);
  check(
    "workspace deadlines come from the stored step and dates",
    /caseTimelineDeadlines\(ownedCase\.master_result/.test(route) && counted.includes("2028-05-01") && !counted.includes("2028-03-03"),
    JSON.stringify(counted),
  );
  check("workspace deadlines no longer match a stage id to a court path", !/candidate\.id === ownedCase\.court_path/.test(route));
}

{
  const builder = read("app/builder/page.tsx");
  // 2026-10-18: the intake work spreads `...storedMaster` first; the layout may vary, the order may not.
  const saveAt = builder.search(/master_result: \{\s*(?:\.\.\.storedMaster,\s*)?\.\.\.masterPayload/);
  const readAt = builder.lastIndexOf('.select("master_result,updated_at")', saveAt);
  check(
    "a builder re-save keeps the position and drafts, read fresh just before writing",
    saveAt !== -1 &&
      readAt !== -1 &&
      // Anywhere in the saved object (it pinned 700 characters until a comment grew it, #465).
      /\.\.\.userOwned/.test(builder.slice(saveAt, builder.indexOf("updated_at:", saveAt))) &&
      // The kept keys include position and drafts; more may join (Phase 1
      // added formApplicability and intakeAnswers).
      /\["position", "drafts"[^\]]*\]/.test(builder.slice(readAt, saveAt)),
  );
  // 2026-10-13: and only over what it read -- a stage saved in between is
  // rebuilt on top, not erased.
  check(
    "a builder re-save writes only if nothing saved in between, and rebuilds on top if something did",
    /write = write\.eq\("updated_at", userOwnedRow\.updated_at\)/.test(builder) && /outcome = await buildAndWrite\(\)/.test(builder),
  );
}

{
  const route = read("app/api/cases/position/route.ts");
  check(
    "the position route writes only for the authenticated owner, through applyPositionPatch",
    /getAuthenticatedUser\(/.test(route) && /getAuthenticatedOwnedCase\(/.test(route) && /applyPositionPatch\(/.test(route) && /userId: user\.id/.test(route),
  );
  // 2026-10-13: two saves at once erased each other (a confirmed stage lost to
  // a date save). The route writes only if the case is unchanged since it
  // read it, and the pages send one save at a time.
  // 2026-10-14: through the one shared save path, which holds that guard.
  const shared = read("src/lib/case-system/updateCaseRecord.ts");
  // 2026-11-04 (case core G2): through the one writer's saveWithFacts (factSave.ts), which saves the position and
  // the facts it answers in that same guarded save.
  const factSave = read("src/lib/case-system/caseFile/factSave.ts");
  const throughWriter = /saveWithFacts\(/.test(route) && /export async function saveWithFacts[\s\S]*?updateMasterResult\(/.test(factSave);
  check(
    "the position route writes only if nothing else wrote since it read",
    (/updateMasterResult\(/.test(route) || throughWriter) && /write = write\.eq\("updated_at", fresh\.updated_at\)/.test(shared),
  );
  for (const file of ["app/builder/page.tsx", "app/builder/_components/StageAnswerPanel.tsx", "app/cases/[id]/page.tsx"]) {
    const source = read(file);
    check(`${file} saves the position one save at a time`, /savePositionQueued(?:Outcome)?\(/.test(source) && !/fetch\("\/api\/cases\/position"/.test(source));
  }
  check("the builder sends what was decided on the page once the case exists", /sentPositionRef/.test(read("app/builder/page.tsx")));
}

// ---- 5. Every case page names the step the Overview's card shows ----------
// Walkthrough 2026-10-13, R5: a sidewalk fall's Overview card opened on the
// notice step and counted its deadlines from the saved injury date; the Case
// file named the court-starting step and said "None yet". The layout, the
// Timeline/Case file deadline route and the card now take the step from one
// place (caseStep.ts). Properties: a chosen step always wins; for someone
// starting a case whose claim needs notice, the step is that notice step;
// a responding party never gets a notice step; every date the card asks at a
// step counts at least one deadline the way the Case file counts them.
{
  const story = "I slipped on ice on the sidewalk on Queen Street in Toronto on September 30 and broke my wrist. I want to sue the city.";
  // The notice comes from the case file's checked reading (nextStepPractical.ts noticesOfFacts; site owner, 1 Jan 2027, item B2): the
  // saved case carries the reading's stand-in facts, each with the story's own words (test:notice-step checks the quotes).
  const fall = "I slipped on ice on the sidewalk on Queen Street in Toronto on September 30 and broke my wrist.";
  const reading = [
    { fact: "injuryOnPublicWay", value: "Yes", quote: fall },
    { fact: "municipalityKeepsWay", value: "Yes", quote: "I want to sue the city." },
    { fact: "whereHappened", value: "Toronto", quote: fall },
  ];
  const civilStarting = (position: Record<string, unknown>) => ({
    intakeData: { courtPath: "civil", extra: { civilInput: { facts: story, yourRole: "Plaintiff" } } },
    intakeCheckpoint: {
      version: 1, flowId: "00000000-0000-4000-8000-0000000b2101", courtPath: "civil", revision: "00000000-0000-4000-8000-0000000b2102",
      sections: { story: { text: story }, home: { readFrom: story, understood: { understanding: { stated: reading, missing: [], events: [], people: [] } } } },
    },
    position: { confirmedStage: "starting-case", ...position },
  });
  const notice = noticeStepForCase(civilStarting({}), "civil");
  check("step: a starting case whose story needs notice has a notice step", Boolean(notice));
  check(
    "step: with no step chosen, every page's step is the notice step the card opens on",
    caseStepFor(civilStarting({}), "civil", false, { requireConfirmedStage: true }) === notice &&
      caseStepFor(civilStarting({}), "civil", false) === notice,
  );
  const chosen = stagesForPathway("civil").find((stage) => stage.id !== notice)!.id;
  check("step: a step the person chose always wins", caseStepFor(civilStarting({ stepId: chosen }), "civil", false) === chosen);
  check(
    "step: a responding party is never put on a notice step",
    caseStepFor({ ...civilStarting({}), position: { confirmedStage: "responding" } }, "civil", true) !== notice,
  );
  check(
    "step: no confirmed stage and none chosen: no step where the page requires a confirmed stage",
    caseStepFor({ intakeData: { extra: { story: "x" } } }, "small-claims", false, { requireConfirmedStage: true }) === "",
  );
  // The counted deadline reaches the Case file for the notice step's own date.
  const injuryAsked = dateQuestionsForStep(notice ?? "").find((question) => /injur/i.test(question.id));
  const counted = injuryAsked
    ? computedDeadlinesFor(findStage(notice as string)!.deadlines, caseDatesFrom({ [injuryAsked.id]: "2026-09-30" }), "workspace")
    : [];
  check("step: the injury date saved on the Overview counts the notice step's deadlines for the Case file", counted.length > 0);
  let uncounted: string[] = [];
  for (const pathway of ["small-claims", "civil", "family"] as const) {
    for (const stage of stagesForPathway(pathway)) {
      // The deadlines the Case file counts at the step (stepDeadlines.ts stepLimits reads deadlinesAtStep: its own, and a running
      // step's whose time ran out into it, R23/R97 of 30 Dec 2026), the one list the card's date questions come from.
      for (const question of dateQuestionsForStep(stage.id)) {
        const out = computedDeadlinesFor(deadlinesAtStep(stage.id), caseDatesFrom({ [question.id]: "2026-10-01" }), "workspace");
        if (out.length === 0) uncounted.push(`${stage.id} / ${question.id}`);
      }
    }
  }
  check("step: every date the card asks at a step counts a deadline the way the Case file counts", uncounted.length === 0, uncounted.slice(0, 5).join("; "));

  check(
    "step: with no confirmed stage, pages that require one name no step, even where a notice step would fit",
    caseStepFor({ ...civilStarting({}), position: {} }, "civil", false, { requireConfirmedStage: true }) === "",
  );

  // The pages call the one rule (calls exist; what it returns is asserted above).
  const layout = read("app/cases/[id]/layout.tsx");
  const deadlinesRoute = read("app/api/workspace/organisation/route.ts");
  const overview = read("app/cases/[id]/page.tsx");
  const ownRules = /suggestedStageFor\(|stepFromPicture\(/;
  // The layout takes its step from stepOfCase (caseStep.ts: caseStepFor with requireConfirmedStage and the side from the case file; the
  // top lines take the same call, round 10, 6 Dec 2026); the deadline route too since the round of 10 Dec 2026, 1.1, which
  // deleted its own caseStepFor call.
  const caseStepSource = read("src/lib/case-system/caseStep.ts");
  check(
    "step: the case layout and the deadline route take the step from caseStepFor through stepOfCase, not their own rules",
    /stepOfCase\(/.test(layout) && /stepOfCase\(/.test(deadlinesRoute) && !/caseStepFor\(/.test(deadlinesRoute) && !ownRules.test(layout) && !ownRules.test(deadlinesRoute),
  );
  check(
    "step: the layout and the deadline route (both stepOfCase) require a confirmed stage before suggesting a step",
    /export function stepOfCase[\s\S]*?caseStepFor\([^;]*requireConfirmedStage: true/.test(caseStepSource) && /stepOfCase\(/.test(deadlinesRoute),
  );
  check("step: the Overview's card reads the same notice step and words", /noticeStepForCase\(/.test(overview) && /stepStoryText\(/.test(overview));
  const caseFile = read("app/cases/[id]/case-file/page.tsx");
  const loadingAt = caseFile.indexOf("deadlines === null");
  const noneYetAt = caseFile.indexOf("None yet. Give the dates");
  check(
    "step: the Case file says it is still counting rather than \"None yet\", and stops when nothing more is coming",
    loadingAt > 0 && noneYetAt > loadingAt && /setDeadlines\(\[\]\)/.test(caseFile),
  );
}

// ---- 6. The case page reads the case after saves on their way --------------
// Walkthrough 2026-10-13, R4: the results page said the service date and
// method were "Saved to your case"; the case page, opened while those saves
// were still going, asked "How were the papers served?" and "Which year was
// that?" again. The builder registers its runs of saves, the case layout
// waits for that case's saves before reading, and the Overview reads the case
// again once its own saves land. The waiting itself is asserted by behaviour
// at the end of this file.
{
  // The case page reads through the one loader (loadCase.ts, 3 Dec 2026), which waits for the saves before it reads; or, if
  // it ever reads by itself again, it waits first.
  const layout = read("app/cases/[id]/layout.tsx");
  const loader = read("src/lib/case-system/loadCase.ts");
  const waitsThenReads = (source: string) => { const settleAt = source.indexOf("positionSavesSettled("); const readAt = source.indexOf('.from("cases")'); return settleAt > 0 && readAt > settleAt; };
  check("saves: the case layout waits for that case's position saves before it reads the case", /loadOwnedCase\b[^;()]*\(/.test(layout) ? waitsThenReads(loader) : waitsThenReads(layout));
  check("saves: the builder registers its runs of saves", (read("app/builder/page.tsx").match(/trackPositionWork\(/g) ?? []).length >= 2);
  check(
    "saves: the Overview reads the case again once its card's saves land",
    /positionSavesSettled\([^)]*\)[\s\S]{0,40}reload/.test(read("app/cases/[id]/page.tsx")),
  );
}

// ---- 8. The person's own intake answer is their confirmation of the stage --
// Walkthrough 2026-10-14 (SW, RN): "What has been filed: Nothing filed yet"
// in the intake, then "From what you told us: I have not filed anything yet.
// Yes, that is right" on the results. Properties, across the three courts:
// answers the person gave that settle one stage record it when the site
// suggests the same stage; they never record a different stage; the story
// alone (no answer given) never records one; a "not sure" or a mix of
// documents settles nothing; and the intakes keep only fields the person set.
{
  const suggestions = ["starting-case", "responding", "motion", "already-started", "not-sure"] as const;
  const cases: { name: string; court: string; answers: PersonAnswers | null; settles: string | null }[] = [
    { name: "civil plaintiff, nothing filed", court: "civil", answers: { side: "plaintiff", filed: ["nothing"], filedLabels: ["Nothing filed yet"] }, settles: "starting-case" },
    { name: "civil defendant served a claim", court: "civil", answers: { side: "defendant", filed: ["statement-claim"] }, settles: "responding" },
    { name: "civil defendant whose defence is filed", court: "civil", answers: { side: "defendant", filed: ["statement-claim", "statement-defence"] }, settles: null },
    { name: "civil plaintiff with a claim filed", court: "civil", answers: { side: "plaintiff", filed: ["statement-claim"] }, settles: null },
    { name: "civil plaintiff, nothing filed and not sure", court: "civil", answers: { side: "plaintiff", filed: ["nothing", "not-sure"] }, settles: null },
    { name: "civil, filings with no side given", court: "civil", answers: { filed: ["nothing"] }, settles: null },
    { name: "family applicant, nothing filed", court: "family", answers: { side: "applicant", filed: ["nothing"] }, settles: "starting-case" },
    { name: "family respondent served an application", court: "family", answers: { side: "respondent", filed: ["application"] }, settles: "responding" },
    { name: "family respondent who has answered", court: "family", answers: { side: "respondent", filed: ["application", "answer"] }, settles: null },
    { name: "family, an existing order", court: "family", answers: { side: "applicant", filed: ["order-agreement"] }, settles: null },
    { name: "family, no answers given (story only)", court: "family", answers: null, settles: null },
    {
      name: "Small Claims defendant who answered no defence filed",
      court: "small-claims",
      answers: personAnswersFromGuided(
        [
          { questionId: "sc-orient-role", answerText: "Responding to a claim (defendant)" },
          { questionId: "sc-defendant-defence-filed", answerText: "No, I haven't filed anything yet." },
        ],
        { role: "defendant", defenceFiled: false },
      ),
      settles: "responding",
    },
    {
      name: "Small Claims plaintiff who answered no claim filed",
      court: "small-claims",
      answers: personAnswersFromGuided(
        [
          { questionId: "sc-orient-role", answerText: "Bringing the claim (plaintiff)" },
          { questionId: "sc-claim-filed", answerText: "No" },
        ],
        { role: "plaintiff", claimFiled: false },
      ),
      settles: "starting-case",
    },
    {
      name: "Small Claims: facts read from the story, no filing question answered",
      court: "small-claims",
      answers: personAnswersFromGuided([{ questionId: "sc-orient-role", answerText: "Responding to a claim (defendant)" }], { role: "defendant", defenceFiled: false }),
      settles: null,
    },
    {
      name: "Small Claims: \"not sure\" whether a defence was filed",
      court: "small-claims",
      answers: personAnswersFromGuided(
        [
          { questionId: "sc-orient-role", answerText: "Responding to a claim (defendant)" },
          { questionId: "sc-defendant-defence-filed", answerText: "Not sure, I think my lawyer friend did" },
        ],
        { role: "defendant" },
      ),
      settles: null,
    },
    {
      name: "Small Claims: the answer and the facts disagree",
      court: "small-claims",
      answers: personAnswersFromGuided(
        [
          { questionId: "sc-orient-role", answerText: "Responding to a claim (defendant)" },
          { questionId: "sc-defendant-defence-filed", answerText: "No" },
        ],
        { role: "defendant", defenceFiled: true },
      ),
      settles: null,
    },
  ];
  for (const testCase of cases) {
    const settled = stageFromPersonAnswers(testCase.court, testCase.answers);
    check(`answers: ${testCase.name} -> ${testCase.settles ?? "nothing settled"}`, (settled?.stage ?? null) === testCase.settles, JSON.stringify(settled));
    for (const suggested of suggestions) {
      const recorded = stageRecordedFromAnswers(testCase.court, testCase.answers, suggested);
      // Recorded when the answer and the suggestion agree, or the analysis was not sure
      // either (#469 re-test: civil and Family "Nothing filed yet" ended at "I am not sure").
      const expected = testCase.settles && (testCase.settles === suggested || suggested === "not-sure") ? testCase.settles : null;
      if ((recorded?.stage ?? null) !== expected) {
        check(`answers: ${testCase.name}, suggested ${suggested}: recorded when the two agree, or the analysis was not sure`, false, JSON.stringify(recorded));
      }
    }
    if (settled) check(`answers: ${testCase.name} shows the answer it came from`, settled.because.trim().length > 0);
  }
  check(
    "answers: the answer shown back is the person's own words",
    stageFromPersonAnswers("civil", { side: "plaintiff", filed: ["nothing"], filedLabels: ["Nothing filed yet"] })?.because === "Nothing filed yet",
  );
  check("answers: nothing junk is read back from a saved payload", JSON.stringify(personAnswersOf({ personAnswers: { side: 3, filed: "nothing", claimFiled: "no" } })) === "{}");
  check("answers: a plain yes or no is read", yesOrNo("No, I haven't filed anything yet.") === false && yesOrNo("not yet") === false && yesOrNo("Yes") === true && yesOrNo("No") === false);
  // Review 2026-10-14: hedges were read as answers.
  for (const hedge of [
    "I think so",
    "not sure",
    "No idea",
    "no clue",
    "Nope, not sure",
    "I have no idea",
    "Yes I think so",
    "No, I don't remember",
    "yes maybe",
    "I don't know",
    "Not yet, I am thinking about it",
    "No, not that I remember",
    "no, i guess not",
    "Not yet, still deciding",
  ]) {
    check(`answers: a hedge is no answer: '${hedge}'`, yesOrNo(hedge) === null, String(yesOrNo(hedge)));
  }
  check(
    "answers: a hedged filing answer settles no stage",
    stageFromPersonAnswers(
      "small-claims",
      personAnswersFromGuided(
        [
          { questionId: "sc-orient-role", answerText: "Responding to a claim (defendant)" },
          { questionId: "sc-defendant-defence-filed", answerText: "No idea" },
        ],
        { role: "defendant" },
      ),
    ) === null,
  );

  // Wiring: the intakes keep only what the person set; the results never
  // replace a stage already on the case with one from answers.
  for (const file of ["app/builder/_components/CivilIntake.tsx", "app/builder/_components/FamilyIntake.tsx"]) {
    const source = read(file);
    const kept = source.slice(source.indexOf("personAnswers: {"), source.indexOf("} satisfies PersonAnswers"));
    check(`answers: ${file} keeps a side or filing answer only when the person set it`, /personSet\.current\.has\("yourRole"\)/.test(kept) && /\.every\(\(item\) => personDocuments\.current\.has\(item\)\)/.test(kept) && /personDocuments\.current\.add\(option\.value\)/.test(source));
  }
  const builder = read("app/builder/page.tsx");
  check(
    "answers: the results record a stage from answers only when the person has set none (\"not sure\" included), and show the answer beside it",
    // personAnswersFromGuided was called only by the old Small Claims guided intake, which went with one path (3 Dec 2026);
    // the stage from answers reads the situation and any answers already kept (personAnswersOf).
    /personSetStage = storedOnCase \|\| /.test(builder) && /personSetStage \? null : stageRecordedFromAnswers\(/.test(builder) && /basis=\{/.test(builder) &&
      (!/<GuidedSmallClaimsIntake\b/.test(builder) || /personAnswersFromGuided\(/.test(builder)),
  );

  // L48 (#466 re-test): someone served is offered "I was served and need to respond",
  // not "The case has started", on the results page and the case page alike.
  check("side: a served person is offered the responding stage, not \"the case has started\"", suggestionForSide("already-started", true) === "responding");
  check("side: a person bringing the case keeps \"the case has started\"", suggestionForSide("already-started", false) === "already-started");
  check("side: a served person whose analysis is \"not sure\" is offered the responding stage (civil, Family)", suggestionForSide("not-sure", true) === "responding" && suggestionForSide("not-sure", false) === "not-sure");
  check("side: other stages are offered unchanged", suggestionForSide("trial", true) === "trial" && suggestionForSide("starting-case", true) === "starting-case");
  check("side: both pages offer the side-aware suggestion, and a confirmed stage still wins on the case page",
    builder.includes("suggestedStage={suggestionForSide(detectedStage, respondingSide)}") &&
      /\(unsettledFromAnswers \? null : position\.confirmedStage\) \?\?\s*suggestionForSide\(/.test(read("app/cases/[id]/page.tsx")));

  check("side: \"What your records say\" shows only when it explains the stage suggested (#468 re-test)",
    read("app/cases/[id]/page.tsx").includes("events.stage.stage === suggestedStage ? ("));

  // A stage read from answers is never taken later for one the person chose
  // (re-review 2026-10-14: Back, side changed to plaintiff, re-run, and the
  // answers' "responding" stayed because it had been put where clicks go).
  const marked = applyPositionPatch(EMPTY_POSITION, { confirmedStage: "responding", confirmedStageFrom: "answers" }, "civil", new Date("2026-10-14T12:00:00Z"));
  const markedPosition = marked.ok ? marked.position : null;
  check("origin: a stage from answers is stored marked as such", readCasePosition({ position: markedPosition }, "civil").confirmedStageFrom === "answers");
  const dated = markedPosition ? applyPositionPatch(markedPosition, { dateAnswers: {} }, "civil", new Date()) : null;
  check("origin: a date or step save leaves the marker", Boolean(dated?.ok && dated.position.confirmedStageFrom === "answers"));
  const clicked = markedPosition ? applyPositionPatch(markedPosition, { confirmedStage: "responding" }, "civil", new Date()) : null;
  check(
    "origin: the person's own click on the same stage clears the marker",
    Boolean(clicked?.ok && readCasePosition({ position: clicked.position }, "civil").confirmedStageFrom === undefined),
  );
  check(
    "origin: only \"answers\" is accepted as a marker",
    !applyPositionPatch(EMPTY_POSITION, { confirmedStage: "responding", confirmedStageFrom: "model" }, "civil", new Date()).ok &&
      readCasePosition({ position: { confirmedStage: "responding", confirmedStageFrom: "model" } }, "civil").confirmedStageFrom === undefined &&
      readCasePosition({ position: { confirmedStageFrom: "answers" } }, "civil").confirmedStageFrom === undefined,
  );
  // A re-run whose answers settle nothing leaves no marked real stage on the
  // case (final re-check 2026-10-14): the catch-up save sends "not sure",
  // still marked, which the case page asks about rather than shows.
  const cleared = markedPosition ? applyPositionPatch(markedPosition, { confirmedStage: "not-sure", confirmedStageFrom: "answers" }, "civil", new Date()) : null;
  const afterClear = cleared?.ok ? readCasePosition({ position: cleared.position }, "civil") : null;
  check(
    "origin: answers that now settle nothing leave no marked real stage, only a marked \"not sure\"",
    afterClear?.confirmedStage === "not-sure" && afterClear.confirmedStageFrom === "answers",
  );
  check(
    "origin: the builder sends that \"not sure\" when a marked stage is on the case (or was saved this visit) and the answers settle none",
    /setClearAnswersStage\(!personSetStage && !fromAnswers && \(storedFromAnswers \|\|/.test(builder) &&
      /else if \(clearAnswersStage\) \{[\s\S]{0,200}parts\.push\(\{ confirmedStage: "not-sure", confirmedStageFrom: "answers" \}\)/.test(builder),
  );
  const overview = read("app/cases/[id]/page.tsx");
  check(
    "origin: settledStage treats only a \"not sure\" left by the answers as no stage",
    settledStage({ confirmedStage: "not-sure", confirmedStageFrom: "answers" }) === null &&
      settledStage({ confirmedStage: "not-sure" }) === "not-sure" &&
      settledStage({ confirmedStage: "responding", confirmedStageFrom: "answers" }) === "responding",
  );
  check(
    "origin: the case page, the dashboard and the step rule all ask, rather than show, a \"not sure\" left by the answers",
    /settledStage\(position\)/.test(overview) &&
      // The situation answers (the person's own) may settle the stage after it (step 2b); a "not sure" left by the answers never does.
      /const confirmed = \(?unsettledFromAnswers \? null : position\.confirmedStage\)?(?: \?\? fromSituation\?\.stage \?\? null)?;/.test(overview) &&
      /settledStage\(position\)/.test(read("app/dashboard/page.tsx")) &&
      /requireConfirmedStage && !settledStage\(position\)/.test(read("src/lib/case-system/caseStep.ts")),
  );
  check(
    "origin: a case whose only stage is a \"not sure\" left by the answers gets no step where one needs a confirmed stage",
    caseStepFor({ position: { confirmedStage: "not-sure", confirmedStageFrom: "answers" }, intakeData: { extra: { story: "x" } } }, "small-claims", false, { requireConfirmedStage: true }) === "",
  );
  // Property: every place that remembers a stage as the person's is inside a
  // click handler -- the stage's Confirm or Change, or the motion-to-change
  // reading's answer, which records the motion stage (walkthrough run
  // 38525903567, FM) -- never where a stage is read from answers.
  const clickRefs = [...builder.matchAll(/lastConfirmedRef\.current = /g)].map((match) => match.index ?? 0);
  const handlers = [...builder.matchAll(/onConfirm=\{\(stage\) => \{|onChoose=\{\(choice\) => \{/g)].map((match) => match.index ?? 0);
  const inClick = (at: number) => handlers.some((start) => start < at && at - start < 1200 && !builder.slice(start, at).includes("\n            />"));
  check(
    "origin: only a click (Confirm, Change, or the motion-to-change answer) is remembered as the person's stage this visit",
    clickRefs.length >= 1 && clickRefs.every(inClick) && /lastConfirmedRef\.current = /.test(builder.slice(builder.indexOf("onConfirm={(stage) => {"), builder.indexOf("onConfirm={(stage) => {") + 400)),
    `${clickRefs.length} assignments, ${clickRefs.filter((at) => !inClick(at)).length} outside a click`,
  );
  check(
    "origin: a marked stage on the case is worked out again from the answers given now",
    /confirmedStageFrom !== "answers" \? storedPositionOnCase\.confirmedStage : null/.test(builder),
  );
  check(
    "origin: a stage from answers is saved with its marker; the route passes the marker through for validation",
    /confirmedStageFrom: "answers" \} : \{ confirmedStage \}/.test(builder) && /confirmedStageFrom: body\.confirmedStageFrom/.test(read("app/api/cases/position/route.ts")),
  );

  // The answer to the motion-to-change reading is saved, kept and validated
  // (re-review 2026-10-14).
  const withAnswer = applyPositionPatch(EMPTY_POSITION, { motionToChange: { answer: "yes", readingKind: "asking" } }, "family", new Date());
  const answered = withAnswer.ok ? withAnswer.position : null;
  check("motion answer: saved and read back", readCasePosition({ position: answered }, "family").motionToChange?.answer === "yes");
  const afterStage = answered ? applyPositionPatch(answered, { confirmedStage: "motion" }, "family", new Date()) : null;
  const afterDate = afterStage?.ok ? applyPositionPatch(afterStage.position, { dateAnswers: {} }, "family", new Date()) : null;
  check(
    "motion answer: kept through stage and date saves",
    Boolean(afterDate?.ok && readCasePosition({ position: afterDate.position }, "family").motionToChange?.readingKind === "asking"),
  );
  const removed = answered ? applyPositionPatch(answered, { motionToChange: null }, "family", new Date()) : null;
  check("motion answer: null removes it (Change)", Boolean(removed?.ok && readCasePosition({ position: removed.position }, "family").motionToChange === undefined));
  check(
    "motion answer: only the fixed vocabulary is accepted or read back",
    !applyPositionPatch(EMPTY_POSITION, { motionToChange: { answer: "maybe", readingKind: "asking" } }, "family", new Date()).ok &&
      !applyPositionPatch(EMPTY_POSITION, { motionToChange: { answer: "yes", readingKind: "winning" } }, "family", new Date()).ok &&
      !applyPositionPatch(EMPTY_POSITION, { motionToChange: "yes" }, "family", new Date()).ok &&
      readCasePosition({ position: { motionToChange: { answer: "yes", readingKind: "other" } } }, "family").motionToChange === undefined,
  );
  check(
    "motion answer: the page saves it with the other confirmations, and the route passes it through for validation",
    /parts\.push\(\{\s*motionToChange:/.test(builder) && /motionAnswerThisVisit, positionThisVisit, masterCaseId\]/.test(builder) &&
      /motionToChange: body\.motionToChange/.test(read("app/api/cases/position/route.ts")),
  );
  check(
    "motion answer: on load the saved answer stands (standingChoice over the saved position)",
    /standingChoice\(motionLead, motionAnswerThisVisit, readCasePosition\(existingMasterResult, courtPath\)\.motionToChange\)/.test(builder),
  );
}

if (failures > 0) {
  console.log(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll case-position checks passed.");

// A Small Claims trial step asks the trial date and counts back from it
// (held-back walkthrough, 2026-10-09: "the trial is on January 14 2027" and no
// date was ever worked out).
for (const stepId of ["plaintiff:trial-date-set", "defendant:trial-date-set"]) {
  const asked = dateQuestionsForStep(stepId).map((question) => question.id);
  if (!asked.includes("case-date-trial-date")) {
    console.error(`FAIL  ${stepId} asks for the trial date`);
    process.exitCode = 1;
  } else console.log(`PASS  ${stepId} asks for the trial date`);
}

// The waiting itself (R4), asynchronous so it runs after the checks above.
void (async () => {
  let asyncFailures = 0;
  const assert = (name: string, ok: boolean) => {
    if (ok) console.log(`PASS  ${name}`);
    else {
      asyncFailures += 1;
      console.error(`FAIL  ${name}`);
    }
  };
  const caseA = "case-a";
  let release: () => void = () => undefined;
  trackPositionWork(caseA, new Promise<void>((resolve) => {
    release = resolve;
  }));
  let settled = false;
  const waiting = positionSavesSettled(caseA, 5_000).then(() => {
    settled = true;
  });
  await new Promise((resolve) => setTimeout(resolve, 30));
  // A run registered while the reader waits is waited for too.
  let releaseLate: () => void = () => undefined;
  trackPositionWork(caseA, new Promise<void>((resolve) => {
    releaseLate = resolve;
  }));
  release();
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert("saves: a reader waits while a save run for its case is still going", !settled);
  releaseLate();
  await waiting;
  assert("saves: the reader goes ahead once every run for its case has finished", settled);

  // Another case's save never holds this case up.
  trackPositionWork("case-b", new Promise<void>(() => undefined));
  const startedOther = Date.now();
  await positionSavesSettled(caseA, 5_000);
  assert("saves: a save for another case does not hold this case up", Date.now() - startedOther < 500);

  const started = Date.now();
  trackPositionWork(caseA, new Promise<void>(() => undefined));
  await positionSavesSettled(caseA, 60);
  assert("saves: a save that never finishes does not stop the case opening", Date.now() - started < 2_000);

  // A save request that hangs is given up after its timeout, so it cannot
  // hold the queue (review 2026-10-13: there was no timeout).
  const realFetch = globalThis.fetch;
  globalThis.fetch = ((_url: unknown, init?: RequestInit) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
    })) as typeof fetch;
  // AbortSignal.timeout's timer does not keep Node running; this one does,
  // and a request that is never given up reads as "hung", a failure.
  let keepAlive: ReturnType<typeof setTimeout> | undefined;
  const startedPost = Date.now();
  const ok = await Promise.race([
    postWithTimeout("/api/cases/position", { method: "POST" }, 50),
    new Promise<"hung">((resolve) => {
      keepAlive = setTimeout(() => resolve("hung"), 2_000);
    }),
  ]);
  clearTimeout(keepAlive);
  globalThis.fetch = realFetch;
  assert("saves: a save request that hangs is given up after its timeout", ok === false && Date.now() - startedPost < 2_000);
  assert("saves: the save timeout is at most 10 seconds", POSITION_SAVE_TIMEOUT_MS > 0 && POSITION_SAVE_TIMEOUT_MS <= 10_000);

  // ---- 7. A confirmed stage reaches the case even when the site's own
  // server is too busy to answer (walkthrough run 38511243860, RN): all four
  // saves of the Small Claims guided defendant's stage ended
  // "POST /api/cases/position failed: net::ERR_ABORTED", the Overview and a
  // reload asked "Yes, that is right" again. Reproduced here: the route never
  // answers, and the stage must still be on the case, everything else on it
  // kept. Properties, not values: any valid patch lands; an invalid one never
  // does; a save made at the same moment is not erased.
  type Row = { court_path: string; master_result: Record<string, unknown>; updated_at: string };
  const fakeCases = (row: Row) => {
    let stamp = 0;
    const hooks: { beforeWrite: (() => void) | null; readDelayMs: number } = { beforeWrite: null, readDelayMs: 0 };
    const db = {
      from() {
        return {
          select(columns: string) {
            const chain = {
              eq: () => chain,
              maybeSingle: async () => {
                // As PostgREST answers: the whole record for "master_result,...",
                // and only the named JSON path for "alias:master_result->key".
                const whole = /^master_result\b/.test(columns);
                const delay = whole ? hooks.readDelayMs : 0;
                if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
                const paths = Object.fromEntries(
                  [...columns.matchAll(/(\w+):master_result->(\w+)/g)].map(([, alias, key]) => [alias, JSON.parse(JSON.stringify(row.master_result[key] ?? null))]),
                );
                return {
                  data: whole
                    ? { master_result: JSON.parse(JSON.stringify(row.master_result)), updated_at: row.updated_at }
                    : { court_path: row.court_path, ...paths },
                  error: null,
                };
              },
            };
            return chain;
          },
          update(values: { master_result: Record<string, unknown> }) {
            const filters: [string, string][] = [];
            const chain = {
              eq: (column: string, value: string) => {
                filters.push([column, value]);
                return chain;
              },
              select: async () => {
                const hook = hooks.beforeWrite;
                hooks.beforeWrite = null;
                hook?.();
                const expected = filters.find(([column]) => column === "updated_at")?.[1];
                if (expected !== undefined && expected !== row.updated_at) return { data: [], error: null };
                row.master_result = values.master_result;
                row.updated_at = `2026-10-14T00:00:${String((stamp += 1)).padStart(2, "0")}Z`;
                return { data: [{ id: "case" }], error: null };
              },
            };
            return chain;
          },
        };
      },
    };
    return { db, hooks };
  };
  const asRecordOf = (value: unknown): Record<string, unknown> => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});
  const hungFetch = globalThis.fetch;
  globalThis.fetch = ((_url: unknown, init?: RequestInit) => {
    return new Promise((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("net::ERR_ABORTED"))));
  }) as typeof fetch;
  try {
    for (const court of ["small-claims", "civil", "family"] as const) {
      const row: Row = { court_path: court, master_result: { intakeData: { courtPath: court }, casePicture: { kept: true } }, updated_at: "2026-10-14T00:00:00Z" };
      const { db } = fakeCases(row);
      setPositionClientForChecks(db as never);
      const caseId = `rn-${court}`;
      const saved = await savePositionQueued(caseId, { confirmedStage: "responding" });
      await positionSavesSettled(caseId, 5_000);
      const position = readCasePosition(row.master_result, court);
      assert(
        `saves (${court}): a confirmed stage is on the case though the position route never answers`,
        saved === true && position.confirmedStage === "responding" && Boolean(asRecordOf(row.master_result).casePicture) && Boolean(asRecordOf(row.master_result).intakeData),
      );
    }

    // A save at the same moment (the case reader's write) is not erased: the
    // stage is re-applied on top of it.
    const row: Row = { court_path: "small-claims", master_result: { intakeData: {} }, updated_at: "2026-10-14T00:00:00Z" };
    const { db, hooks } = fakeCases(row);
    hooks.beforeWrite = () => {
      row.master_result = { ...row.master_result, casePicture: { written: "meanwhile" } };
      row.updated_at = "2026-10-14T00:00:30Z";
    };
    const outcome = await savePositionDirect(db as never, "case-x", { confirmedStage: "starting-case" });
    assert(
      "saves: a save made between the read and the write is kept, and the stage lands on top of it",
      outcome === "saved" && readCasePosition(row.master_result, "small-claims").confirmedStage === "starting-case" && Boolean(asRecordOf(row.master_result).casePicture),
    );

    // Refused, never stored: an unknown stage, a step from another court.
    const before = JSON.stringify(row.master_result);
    const unknown = await savePositionDirect(db as never, "case-x", { confirmedStage: "winning" });
    const otherCourt = stagesForPathway("family")[0]?.id;
    const wrongStep = await savePositionDirect(db as never, "case-x", { stepId: otherCourt });
    assert(
      "saves: an unknown stage or another court's step is refused and nothing is written",
      unknown === "refused" && wrongStep === "refused" && JSON.stringify(row.master_result) === before,
    );
    setPositionClientForChecks(fakeCases(row).db as never);
    assert("saves: a refused save is reported as not saved", (await savePositionQueued("case-x", { confirmedStage: "winning" })) === false);

    // A save given up on never lands later over a newer one (review
    // 2026-10-14): the slow save's read outlasts its time, the next save goes
    // ahead and lands, and the slow one must not then write its older stage.
    const slowRow: Row = { court_path: "civil", master_result: {}, updated_at: "2026-10-14T00:00:00Z" };
    const slow = fakeCases(slowRow);
    slow.hooks.readDelayMs = 120;
    const gaveUp = await savePositionDirectWithin(slow.db as never, "case-slow", { confirmedStage: "starting-case" }, 20);
    slow.hooks.readDelayMs = 0;
    const newer = await savePositionDirect(slow.db as never, "case-slow", { confirmedStage: "responding" });
    await new Promise((resolve) => setTimeout(resolve, 250));
    assert(
      "saves: a save given up on does not land later over a newer one",
      gaveUp === "failed" && newer === "saved" && readCasePosition(slowRow.master_result, "civil").confirmedStage === "responding",
    );
  } finally {
    setPositionClientForChecks(null);
    globalThis.fetch = hungFetch;
  }
  console.log(asyncFailures ? `\n${asyncFailures} save-timing check(s) failed.` : "\nAll save-timing checks passed.");
  if (asyncFailures) process.exitCode = 1;
})();
