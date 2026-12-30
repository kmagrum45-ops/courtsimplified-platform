/**
 * THE SITUATION RECORD (step 2): where the person is, asked before their story.
 *
 *   (a) where:    starting a case / served with court papers / a case is already going
 *   (b) started:  for a case already going, did they start it or are they responding
 *   (c) papers:   if served or responding, which papers (picked by the top of the first
 *                 page). The day they got them is NOT asked here: the story comes first, and
 *                 page 1 asks the day after the story only when the story did not give it
 *                 (missingFacts.ts FLOW_QUESTIONS; site owner's live test, 29 Dec 2026, item 9,
 *                 R56). `receivedOn` stays readable for cases saved when it was asked here.
 *   (d) filed:    when starting, whether anything has been filed yet (asked once); "yes"
 *                 means the case is already going, which they started
 *   (e) court:    the court, when neither the papers nor their own choice of area says
 *   (f) stage:    for a case already going, what has happened so far: one of the stage
 *                 map's steps for that court and side (stageMap.ts), or "not sure"
 *
 * These are the person's own answers, kept in the checkpoint's `situation` section:
 * they are not tied to a version of the story (storyBasis.ts never tags this section),
 * so changing the story never sets them aside. Every later step reads them from here
 * and never asks again; what the story seems to say is only a cross-check, and a
 * contradiction is asked about, never applied (CLAUDE.md s. 4).
 *
 * Pure: no React, no network.
 */
import { isRealIsoDate, formatForPerson, parseAnswerDate } from "../dates";
import { SERVED_DAY_AFTER_TODAY } from "../copy/flowCopy";
import { factApplies } from "../caseFile/factRegistry";
import { sideLabelOf, sideWordsOf } from "../caseFile/sideWords";
import TOPS from "./firstPageTops.json";
import { findStage, pathwayOf, stagesForPathway, type CaseStage } from "../stage-map/stageMap";
import { stepWordsWithoutDates } from "../stage-map/timeRanOut";
import { movesFrom, STARTING_POINTS } from "../stage-map/stageSequence";
import type { SituationCourt } from "./firstPageForms";

export type { SituationCourt } from "./firstPageForms";

export const SITUATION_SECTION = "situation";
/** The one field the record is kept in: sections.situation.record. */
export const SITUATION_FIELD = "record";

export type Where = "starting" | "served" | "going";
export type Started = "me" | "them";
/** "<court>-<form number>" for a picked first page, or "other" / "not-sure". */
export type Papers = string;
export type Situation = {
  where?: Where;
  started?: Started;
  papers?: Papers;
  /**
   * The day they got the papers, YYYY-MM-DD, or "unknown" when they do not know it. Asked here until 29 Dec 2026 and no
   * longer (the story comes first: page 1 asks it after the story); kept for saved cases, and filled for reading from the
   * case file's servedDate once it is held (situationHeld.ts).
   */
  receivedOn?: string;
  filed?: "nothing" | "something";
  court?: SituationCourt;
  /** How the court is known: from the papers, from the area they chose, or asked here. */
  courtFrom?: "papers" | "choice" | "asked";
  /**
   * For a case already going, or one they were served in: the stage map step they say they are
   * at, "not-sure", or (served) "just-served" when nothing else has happened yet. A respondent was
   * never asked (conference audit, 2026-10-26: a case conference set after service was lost).
   */
  stage?: string;
};

export type SituationQuestion = "where" | "started" | "papers" | "filed" | "court" | "stage";

export type FirstPage = { court: SituationCourt; number: string; title: string; date: string; pdf: string; image: string; retrievedOn: string };
export const FIRST_PAGES: FirstPage[] = (TOPS as { forms: FirstPage[] }).forms;

const COURTS: SituationCourt[] = ["small-claims", "civil", "family"];
const isCourt = (value: unknown): value is SituationCourt => COURTS.includes(value as SituationCourt);

/** The situation record kept in a checkpoint's sections, with anything malformed dropped. */
export function situationOf(sections: Record<string, unknown> | null | undefined): Situation {
  const raw = (((sections?.[SITUATION_SECTION] ?? {}) as Record<string, unknown>).record ?? {}) as Record<string, unknown>;
  const out: Situation = {};
  if (raw.where === "starting" || raw.where === "served" || raw.where === "going") out.where = raw.where;
  if (raw.started === "me" || raw.started === "them") out.started = raw.started;
  if (typeof raw.papers === "string" && (raw.papers === "other" || raw.papers === "not-sure" || FIRST_PAGES.some((page) => paperId(page) === raw.papers))) out.papers = raw.papers;
  if (typeof raw.receivedOn === "string" && (raw.receivedOn === "unknown" || isRealIsoDate(raw.receivedOn))) out.receivedOn = raw.receivedOn;
  if (raw.filed === "nothing" || raw.filed === "something") out.filed = raw.filed;
  if (isCourt(raw.court)) out.court = raw.court;
  if (raw.courtFrom === "papers" || raw.courtFrom === "choice" || raw.courtFrom === "asked") out.courtFrom = raw.courtFrom;
  if (typeof raw.stage === "string" && (raw.stage === "not-sure" || (raw.stage === JUST_SERVED && raw.where === "served") || (raw.stage === COUNTERCLAIMED && raw.where === "going" && raw.started === "me") || findStage(raw.stage))) out.stage = raw.stage;
  return out;
}

/** The record from its stored value (the store's situation.record), with anything malformed dropped. */
export function situationFromRaw(raw: unknown): Situation {
  return situationOf({ [SITUATION_SECTION]: { [SITUATION_FIELD]: raw } });
}

/** The checkpoint section that holds a record, for a new flow's sections. */
export function situationSection(situation: Situation): Record<string, Record<string, unknown>> {
  return { [SITUATION_SECTION]: { [SITUATION_FIELD]: situation } };
}

export const paperId = (page: Pick<FirstPage, "court" | "number">): string => `${page.court}-${page.number}`;
export const firstPageOf = (papers: Papers | undefined): FirstPage | null => FIRST_PAGES.find((page) => paperId(page) === papers) ?? null;

/** Whether the person is bringing the case or responding to it, from their own answers, or null. */
export function sideOf(situation: Situation): "bringing" | "responding" | null {
  if (situation.where === "starting") return "bringing";
  if (situation.where === "served") return "responding";
  if (situation.where === "going" && situation.started) return situation.started === "me" ? "bringing" : "responding";
  return null;
}

/** Whether they were given papers to respond to: which papers is asked here (the day, after the story, on page 1). */
export function receivedPapers(situation: Situation): boolean {
  return sideOf(situation) === "responding";
}

/** The court the papers say, when a picked first page names one. */
export function courtOfPapers(situation: Situation): SituationCourt | null {
  return firstPageOf(situation.papers)?.court ?? null;
}

/**
 * The next question to ask, or null when the record is complete. `chosenCourt` is the
 * area the person picked (the landing page's ?path): their own choice answers (e) unless
 * their papers say another court, which is then asked about (never switched for them).
 */
/**
 * Nothing filed yet: the person said they want to start a case, and did not answer, in an older version of the start,
 * that something was already filed. "I want to start a case" says nothing is filed; a case already filed is "A case is
 * already going" (site owner, Round 6, 25 Nov 2026).
 */
export function nothingFiled(situation: Situation): boolean {
  return situation.where === "starting" && situation.filed !== "something";
}
/** Something already filed, said by an older start that still asked it after "I want to start a case". */
export function somethingFiled(situation: Situation): boolean {
  return situation.where === "starting" && situation.filed === "something";
}

/**
 * Whether a start question applies to these answers: the one rule, read by the order below and by the Change review of
 * the start (SituationQuestions.tsx kept its own copy until 25 Nov 2026). "filed" reads the registry (factRegistry.ts).
 */
export function situationQuestionApplies(question: SituationQuestion, situation: Situation): boolean {
  if (question === "where") return true;
  if (question === "stage") return situation.where === "going" || situation.where === "served";
  if (question === "started") return situation.where === "going";
  if (question === "papers") return situation.where === "served" || (situation.where === "going" && situation.started === "them");
  if (question === "filed") return situation.where === "starting" && factApplies("filed", { court: situation.court ?? null, side: "bringing", nothingFiled: nothingFiled(situation) });
  if (question === "court") { const papers = courtOfPapers(situation); return !situation.court || situation.courtFrom === "asked" || (papers !== null && papers !== situation.court); }
  return false;
}

export function nextSituationQuestion(situation: Situation, chosenCourt: SituationCourt | null): SituationQuestion | null {
  if (!situation.where) return "where";
  if (situation.where === "going" && !situation.started) return "started";
  // Which papers, never the day they came: the story comes first, and page 1 asks the day after it only when the story did
  // not give it (missingFacts.ts FLOW_QUESTIONS; site owner's live test, 29 Dec 2026, item 9: "Daniel was asked the day he
  // got the papers BEFORE telling his story"). Nothing below needs the day: the court and the stage are read without it.
  if (receivedPapers(situation) && !situation.papers) return "papers";
  // "Has anything been filed?" only where the registry says it applies (factRegistry.ts): never after "I want to start a
  // case", which already says nothing is filed (Chrome test of #563, 25 Nov 2026). An older answer is kept as it is.
  if (situation.where === "starting" && !situation.filed && factApplies("filed", { court: situation.court ?? null, side: "bringing", nothingFiled: nothingFiled(situation) })) return "filed";
  if (!situation.court) return "court";
  const papersCourt = courtOfPapers(situation);
  if (papersCourt && papersCourt !== situation.court) return "court";
  if ((situation.where === "going" || situation.where === "served") && !stageFitsSituation(situation)) return "stage";
  void chosenCourt;
  return null;
}

/**
 * The steps offered for "what has happened so far", for a case already going: the stage
 * map's steps for the court, on the person's side or either side, past filing. Steps
 * where something has gone wrong come after the others. Empty until side and court are known.
 */
export function stageChoices(situation: Situation): CaseStage[] {
  const side = sideOf(situation);
  if (!side || !situation.court) return [];
  const own = side === "bringing" ? ["plaintiff", "applicant"] : ["defendant", "respondent"];
  const steps = stagesForPathway(situation.court).filter(
    (step) => (own.includes(step.side) || step.side === "both") && !/before-filing|drafted-not/.test(step.id),
  );
  return [...steps.filter((step) => !step.wentWrong), ...steps.filter((step) => step.wentWrong)];
}

/** Whether the stage answer still fits the side and court answered ("not sure" always does). */
function stageFitsSituation(situation: Situation): boolean {
  if (!situation.stage) return false;
  if (situation.stage === "not-sure") return true;
  if (situation.stage === JUST_SERVED) return situation.where === "served";
  if (situation.stage === COUNTERCLAIMED) return situation.where === "going" && situation.started === "me" && counterclaimOffered(situation.court);
  return stageChoices(situation).some((step) => step.id === situation.stage);
}

/** Served, and nothing else has happened yet: the step is the one service starts (no step of its own). */
export const JUST_SERVED = "just-served";

/**
 * "I started the case and the other side has made a claim against me" (site owner, 5 Dec 2026; places list: side,
 * disagreement 1). The person is the plaintiff: side = bringing, a case already going that they started, and the step is the
 * plaintiff's own step for it ("They are suing me back"), never the defendant's. The stage is this token until the court is
 * known; stepFromSituation then names the court's step. Family has no such step.
 */
export const COUNTERCLAIMED = "defendants-claim-served";
const COUNTERCLAIM_STEP: Partial<Record<SituationCourt, string>> = { "small-claims": "plaintiff:served-with-defendants-claim", civil: "civil:plaintiff:served-with-counterclaim" };
/** Whether the choice exists in this court (every court when none is chosen yet). */
export const counterclaimOffered = (court: SituationCourt | null | undefined): boolean => !court || Boolean(COUNTERCLAIM_STEP[court]);

/** The stage map step the person said their case is at (a case already going, or one they were served in), for this court, or null. */
export function stepFromSituation(situation: Situation, court: string | null | undefined): string | null {
  if ((situation.where !== "going" && situation.where !== "served") || !situation.stage || situation.stage === "not-sure" || situation.stage === JUST_SERVED) return null;
  const stepId = situation.stage === COUNTERCLAIMED ? COUNTERCLAIM_STEP[court as SituationCourt] : situation.stage;
  const step = stepId ? findStage(stepId) : null;
  return step && pathwayOf(step) === court && stageFitsSituation(situation) ? step.id : null;
}

/**
 * The results page's broad stage for a step (StageConfirmation's list), so the step a
 * person chose for a case already going settles that too. A plain reading of the step's
 * id; nothing is shown from it but the person's own choice.
 */
export function broadStageOfStep(stepId: string): "responding" | "already-started" | "conference" | "motion" | "trial" | "enforcement" {
  const id = stepId.replace(/^(civil|family):/, "");
  if (/conference|pretrial|mediation|dispute-resolution/.test(id)) return "conference";
  if (/trial/.test(id)) return "trial";
  if (/motion|injunction|summary-judgment/.test(id)) return "motion";
  if (/judgment|enforc|garnish|debtor|not-paid|licence-suspension|default-hearing|financial-examination|request-for-financial/.test(id)) return "enforcement";
  if (/^(defendant|respondent):served-(defence-period|time-to-answer)/.test(id)) return "responding";
  return "already-started";
}

/** The record once a court is known from the papers or the person's own choice of area. */
export function withKnownCourt(situation: Situation, chosenCourt: SituationCourt | null): Situation {
  if (situation.court) return situation;
  const papersCourt = courtOfPapers(situation);
  if (papersCourt && (!chosenCourt || papersCourt === chosenCourt)) return { ...situation, court: papersCourt, courtFrom: "papers" };
  if (chosenCourt && !papersCourt) return { ...situation, court: chosenCourt, courtFrom: "choice" };
  return situation;
}

/** The record after one answer: later answers that no longer apply are cleared. */
export function answerSituation(situation: Situation, question: SituationQuestion, value: string): Situation {
  const next: Situation = { ...situation };
  if (question === "where" && value === "countered") {
    // "I started the case and the other side has made a claim against me": a case already going, that they started, at the
    // plaintiff's step for it (COUNTERCLAIMED). Nothing is filed or received here to ask about.
    next.where = "going"; next.started = "me"; next.stage = COUNTERCLAIMED;
    delete next.papers; delete next.receivedOn; delete next.filed;
    if (next.court && !stageFitsSituation(next)) delete next.stage;
    return next;
  }
  if (question === "where") {
    next.where = value as Where;
    if (value !== "going") { delete next.started; delete next.stage; }
    if (value === "starting") { delete next.papers; delete next.receivedOn; }
    if (value !== "starting") delete next.filed;
  }
  if (question === "started") {
    if (next.started !== value) delete next.stage;
    next.started = value as Started;
    if (value === "me") { delete next.papers; delete next.receivedOn; }
  }
  if (question === "papers") {
    next.papers = value;
    if (next.courtFrom === "papers") { delete next.court; delete next.courtFrom; }
  }
  // Something filed when starting is a case already going, which they started: its
  // stage is asked next, and "has anything been filed" is never asked again (finding 1).
  if (question === "filed") {
    if (value === "something") { next.where = "going"; next.started = "me"; delete next.filed; delete next.stage; }
    else next.filed = "nothing";
  }
  if (question === "court" && isCourt(value)) { next.court = value; next.courtFrom = courtOfPapers(next) === value ? "papers" : "asked"; }
  if (question === "stage") next.stage = value;
  // A stage chosen for another side or court no longer applies.
  if (next.stage && next.stage !== "not-sure" && next.court && !stageFitsSituation(next)) delete next.stage;
  return next;
}

const COURT_LINE: Record<SituationCourt, { bringing: string; responding: string }> = {
  "small-claims": { bringing: "You're suing in Small Claims Court", responding: "You're being sued in Small Claims Court" },
  civil: { bringing: "You're bringing a civil case", responding: "You're responding to a civil case" },
  family: { bringing: "You're bringing a family case", responding: "You're responding to a family case" },
};

/**
 * The top line shown on every page, from the person's own answers only, e.g.
 * "You're being sued in Small Claims Court · Plaintiff's Claim (Form 7A) · served
 * October 6, 2026". Null until the record is complete.
 *
 * "now:" is the map's own question for the person's step (not their words). `chosenStep` is the step the ONE owner gives for a
 * saved case (caseStep.ts chosenStepFor / chosenStepIn: the step page's, else the start answers' while it agrees with any stage
 * confirmed since), so this line and the next-step card never name two different steps (owner, round 10, 6 Dec 2026: after
 * "settlement conference scheduled" at the start and "a trial is coming up" later, the line kept the conference). Left out
 * (undefined), as on the start questions before any case exists, it is the step the start answers name.
 */
export function situationLineParts(situation: Situation, chosenStep?: string | null): { head: string; step: string | null; stepId: string | null } | null {
  const side = sideOf(situation);
  if (!side || !situation.court) return null;
  const parts = [COURT_LINE[situation.court][side]];
  const page = firstPageOf(situation.papers);
  if (page) parts.push(`${page.title} (Form ${page.number})`);
  if (situation.receivedOn && situation.receivedOn !== "unknown") parts.push(`${situation.where === "served" ? "served" : "received"} ${formatForPerson(situation.receivedOn)}`);
  if (nothingFiled(situation)) parts.push("nothing filed yet");
  const step = chosenStep === undefined ? stepFromSituation(situation, situation.court) : chosenStep;
  const stage = step ? findStage(step) : null;
  // The step is worded by its title from the stage map; a step whose title states a time says its question here (stepWordsWithoutDates), since this line has no counted days (5 Dec 2026, option (a)). Where the case's days are to hand the page says the counted line instead.
  // stepId: the step worded, so a page holding the case's days counts the same step (stepDeadlines.ts fileStageLine / caseStageLine).
  return { head: parts.join(" · "), step: stage ? stepWordsWithoutDates(stage.id) ?? stage.title : null, stepId: stage ? stage.id : null };
}

/** The words round the step in the top line, written once here so no page writes a "now:" of its own. */
export const NOW_LEAD = " · now: “";
export const NOW_TAIL = "”";

export function situationLine(situation: Situation, chosenStep?: string | null): string | null {
  const line = situationLineParts(situation, chosenStep);
  return line ? (line.step ? `${line.head}${NOW_LEAD}${line.step}${NOW_TAIL}` : line.head) : null;
}

/**
 * The answers each area's own questions would ask, read from the situation record so
 * they are never asked again (step 2). Only what the person's answers settle is given;
 * anything else is left for the area to ask.
 *
 *   role:        the area's word for the side (Small Claims and civil plaintiff /
 *                defendant, Family applicant / respondent)
 *   documents:   the area's "what has been filed" values the answers settle
 *   claimFiled / claimServed: Small Claims' two facts
 *   servedOn:    the day they got the papers, YYYY-MM-DD
 *   questionIds: the question-bank and date-question ids these answer
 */
export type SituationAnswers = {
  role?: string;
  documents?: string[];
  /** "What has been filed" choices the answers rule out: "nothing", once papers exist. */
  excludeDocuments?: string[];
  /** The area's stage the answers settle (starting a case, or served and responding), or none for a case already going. */
  caseStage?: "starting-case" | "already-started" | "responding" | "conference" | "motion" | "trial" | "enforcement";
  claimFiled?: boolean;
  claimServed?: boolean;
  /** Small Claims: a Defence is filed, as the step picked settles it (settledBySmallClaimsStep). */
  defenceFiled?: boolean;
  servedOn?: string;
  /** For a case already going: the step picked, by its own title in the stage map ("Case conference scheduled"). */
  stepTitle?: string;
  /** The side in words, from the one function (sideWords.ts sideLabelOf): "Bringing the case (plaintiff)". The same on every page. */
  roleWords?: string;
  questionIds: string[];
};

const DOCUMENT_OF_PAPERS: Record<string, string> = {
  "small-claims-7A": "plaintiffs-claim",
  "civil-14A": "statement-claim",
  "civil-14B": "statement-claim",
  "civil-14D": "statement-claim",
  "civil-14E": "notice-application",
  "family-8": "application",
  "family-8A": "application",
  "family-8B": "application",
};

/**
 * The case stage the start answers settle, in words: the step picked by its own title in the stage
 * map, else the broad stage. One wording for every "Case stage" box (conference audit 2026-10-26:
 * the intake forms said "Starting a new case" for anything but responding or already started).
 */
export function stageWords(answers: Pick<SituationAnswers, "caseStage" | "stepTitle">): string | null {
  if (answers.stepTitle) return answers.stepTitle;
  switch (answers.caseStage) {
    case "starting-case": return "Starting a new case";
    case "responding": return "Responding to a case";
    case undefined: return null;
    default: return "Case already started";
  }
}

export function situationAnswers(court: SituationCourt, situation: Situation): SituationAnswers {
  const side = sideOf(situation);
  const out: SituationAnswers = { questionIds: [] };
  if (!side) return out;
  // The court's own word for the side (sideWords.ts), in the lower case the forms' side boxes keep.
  out.role = (side === "bringing" ? sideWordsOf(court).starts : sideWordsOf(court).responds).toLowerCase();
  if (court === "small-claims") out.questionIds.push("sc-orient-role");
  if (nothingFiled(situation)) out.documents = ["nothing"];
  // Papers exist when something was filed, or they were served: "Nothing filed yet" is not an answer then.
  // A case already going has papers filed too (finding 1).
  if (somethingFiled(situation) || side === "responding" || situation.where === "going") out.excludeDocuments = ["nothing"];
  const step = stepFromSituation(situation, court);
  out.caseStage =
    situation.where === "starting"
      ? somethingFiled(situation) ? "already-started" : "starting-case"
      : situation.where === "served"
        ? step ? broadStageOfStep(step) : "responding"
        : situation.where === "going" && situation.stage
          ? step ? broadStageOfStep(step) : "already-started"
          : undefined;
  // A case already going: the step as picked, and the side as who started it (#477 re-test, case 16:
  // "Case stage: conference" and "Your side: I'm starting it (or I want to)").
  // A step whose title states a time is said by the person's own question here: these answers have no counted days
  // (timeRanOut.ts stepWordsWithoutDates; site owner's option (a), 5 Dec 2026).
  if (step) out.stepTitle = stepWordsWithoutDates(step);
  out.roleWords = sideLabelOf(side, court);
  const document = situation.papers ? DOCUMENT_OF_PAPERS[situation.papers] : undefined;
  if (document && courtOfPapers(situation) === court) out.documents = [document];
  if (court === "small-claims") {
    if (situation.where === "starting") out.claimFiled = somethingFiled(situation);
    // Nothing filed means nothing served: a story that mentions some other claim ("serves him with a
    // claim", the other side's) must not open "Has the other party filed a Defence?" or "what date was
    // it served?" (26 Oct re-test, case 19 with "No, nothing yet").
    if (nothingFiled(situation)) out.claimServed = false;
    // They started a case already going: their claim is filed.
    if (situation.where === "going" && situation.started === "me") out.claimFiled = true;
    if (side === "responding" && situation.papers === "small-claims-7A") { out.claimFiled = true; out.claimServed = true; }
    // A step picked for a case already going settles what the map says comes before it (fresh reviewer,
    // 26 Oct: a plaintiff at the settlement conference was asked whether the claim was served, a
    // defendant whose Defence is filed whether they filed one).
    const settled = step ? settledBySmallClaimsStep(step) : null;
    if (settled?.served && side === "bringing") { out.claimFiled = true; out.claimServed = true; out.questionIds.push("sc-defendant-served"); }
    if (settled?.defence) {
      out.defenceFiled = true;
      out.questionIds.push(side === "bringing" ? "sc-defence-filed" : "sc-defendant-defence-filed");
    }
    if (out.claimFiled !== undefined) out.questionIds.push("sc-claim-filed");
  }
  if (side === "responding" && situation.receivedOn && situation.receivedOn !== "unknown") {
    out.servedOn = situation.receivedOn;
    const dateQuestion = situation.papers ? SERVED_DATE_QUESTION[situation.papers] : undefined;
    if (dateQuestion) out.questionIds.push(dateQuestion);
    // Small Claims asks a defendant when they got the claim and which papers: both answered here.
    if (court === "small-claims" && courtOfPapers(situation) === "small-claims") out.questionIds.push("sc-defendant-claim-received");
  }
  return out;
}

/** Every step the map's moves reach from this one, itself included, never going through `through`. */
function reachedFrom(stepId: string, through: readonly string[] = []): Set<string> {
  const seen = new Set<string>([stepId]);
  const queue = [stepId];
  while (queue.length) for (const move of movesFrom(queue.shift()!)) if (!seen.has(move.to) && !through.includes(move.to)) { seen.add(move.to); queue.push(move.to); }
  return seen;
}
/**
 * The steps where a Defence is filed: the way without one is walked without passing through them. A
 * defence that admits the claim and proposes terms of payment is one too (r. 9.03 (1): "may in the
 * defence admit liability and propose terms of payment").
 */
const DEFENCE_STEPS = ["plaintiff:defence-filed", "defendant:defence-filed", "defendant:admitted-and-proposed-terms", "plaintiff:defendant-proposed-terms"];
/** Where the claim has already been served: the plaintiff waiting for a Defence, or the defendant's own start. */
const SERVED_STEPS = ["plaintiff:served-awaiting-defence", "defendant:served-defence-period-running"];
/**
 * Steps whose way in the rules we hold do not cover in full: they settle nothing, so the questions
 * are still asked there (site owner, 2026-10-27: "anything not sourced stays out and the question is
 * still asked there"). A claim withdrawn before it is served: r. 11.3.01 covers only a defendant who
 * did not file a defence in time, and r. 13.09 the settlement conference.
 */
const NOT_COVERED_BY_THE_RULES_HELD = new Set(["plaintiff:wants-to-discontinue"]);
let SETTLED: { served: Set<string>; defence: Set<string> } | null = null;
/**
 * What a Small Claims step already settles, read from the stage map's own order of moves: a step that
 * every way from the map's starting points reaches only through "served, waiting for a Defence" settles
 * that the claim was served; one reached only through a Defence filed settles that a Defence was filed.
 * The steps either side can be at any time ("both:", a motion or an offer) settle nothing.
 */
export function settledBySmallClaimsStep(stepId: string): { served: boolean; defence: boolean } {
  if (!SETTLED) {
    const minus = (from: Set<string>, ...without: Set<string>[]) => new Set([...from].filter((id) => !id.startsWith("both:") && !NOT_COVERED_BY_THE_RULES_HELD.has(id) && !without.some((set) => set.has(id))));
    // Small Claims steps carry no pathway field: pathwayOf reads it (a filter on the field found none).
    const starts = STARTING_POINTS.map((point) => point.stage).filter((stage) => { const found = findStage(stage); return Boolean(found) && pathwayOf(found!) === "small-claims"; });
    // Every way from the starts that does not pass through the given steps (a start that is one of them begins there).
    const without = (through: readonly string[]) => new Set(starts.filter((start) => !through.includes(start)).flatMap((start) => [...reachedFrom(start, through)]));
    SETTLED = {
      served: minus(new Set(SERVED_STEPS.flatMap((step) => [...reachedFrom(step)])), without(SERVED_STEPS)),
      defence: minus(new Set(DEFENCE_STEPS.flatMap((step) => [...reachedFrom(step)])), without(DEFENCE_STEPS)),
    };
  }
  return { served: SETTLED.served.has(stepId), defence: SETTLED.defence.has(stepId) };
}

/**
 * The date answers to keep on a saved position: the situation's own date is never
 * written into it (step 2 reviewer: saved there, it then counted as the step page's
 * answer and outlived a change of the situation answer). A date the person gave on
 * the step page that differs from the situation's is theirs and is kept.
 */
export function withoutSituationDates(answers: Record<string, string>, court: string | null | undefined, situation: Situation): Record<string, string> {
  if (court !== "small-claims" && court !== "civil" && court !== "family") return answers;
  const fromStart = situationAnswers(court, situation);
  if (!fromStart.servedOn) return answers;
  return Object.fromEntries(Object.entries(answers).filter(([id, value]) => !(fromStart.questionIds.includes(id) && value === fromStart.servedOn)));
}

/**
 * The stage the situation answers settle beyond doubt, in the person's own terms:
 * served with papers is "served and need to respond"; starting with nothing filed is
 * "starting a case". A case already going settles none (it may be at any step).
 */
export function stageFromSituation(situation: Situation): { stage: "starting-case" | "responding"; because: string } | null {
  if (situation.where === "served") return { stage: "responding", because: "You told us you were served with court papers" };
  if (nothingFiled(situation)) return { stage: "starting-case", because: "You told us nothing has been filed yet" };
  return null;
}

/**
 * The date answers the situation record gives, keyed by date question, under the
 * person's own answers on the step page (`answered`), which win: the day they got the
 * papers counts as their answer to that date question (step 2).
 */
export function withSituationDates(answered: Record<string, string>, court: string | null | undefined, situation: Situation): Record<string, string> {
  if (court !== "small-claims" && court !== "civil" && court !== "family") return answered;
  const fromStart = situationAnswers(court, situation);
  const out = { ...answered };
  if (fromStart.servedOn) for (const id of fromStart.questionIds) if (id.includes("-date-") && !out[id]) out[id] = fromStart.servedOn;
  return out;
}

/** The situation record kept in a saved case's master result (its intake checkpoint). */
export function situationOfCase(masterResult: unknown): Situation {
  const master = (masterResult && typeof masterResult === "object" ? masterResult : {}) as Record<string, unknown>;
  const checkpoint = (master.intakeCheckpoint && typeof master.intakeCheckpoint === "object" ? master.intakeCheckpoint : {}) as Record<string, unknown>;
  return situationOf((checkpoint.sections && typeof checkpoint.sections === "object" ? checkpoint.sections : {}) as Record<string, unknown>);
}

/**
 * The deadline engine's date question each picked document's service day answers
 * (deadlineEvents.ts): being served is being served, so the person's answer is that
 * date. Papers not listed (a Notice of Action, "something else", "not sure") answer
 * no date question; the step asks for its own date.
 */
export const SERVED_DATE_QUESTION: Record<string, string> = {
  "small-claims-7A": "sc-date-claim-served",
  "small-claims-10A": "sc-date-defendants-claim-served",
  "civil-14A": "sc-date-claim-served",
  "civil-14B": "sc-date-claim-served",
  "civil-14D": "sc-date-claim-served",
  "civil-14E": "case-date-served-with-application",
  "family-8": "case-date-served-with-application",
  "family-8A": "case-date-served-with-application",
  "family-8B": "case-date-served-with-application",
  "family-15": "case-date-served-with-motion-to-change",
};

/**
 * A DAY THE PAPERS CAME IS NEVER AFTER TODAY (item 12; the start question refused it, and the rule moved with the question to
 * page 1: the owner's live test of 29 Dec 2026, item 9). The note for a served-day question answered with a full day after
 * today, else null; the answer is then not kept. Pure.
 */
export function servedDayNote(questionId: string, words: string, today: string): string | null {
  if (!Object.values(SERVED_DATE_QUESTION).includes(questionId)) return null;
  // A typed answer checked as the start question checked it, not a counted deadline (limitPassedState owns those).
  const answered = parseAnswerDate(words);
  return answered && answered > today ? SERVED_DAY_AFTER_TODAY : null;
}

/**
 * What the story seems to say about the side, against the person's answer: a
 * contradiction to ask about, or null. Never changes the record.
 */
export function sideContradiction(situation: Situation, storySide: "bringing" | "responding" | null): { answered: "bringing" | "responding"; story: "bringing" | "responding" } | null {
  const answered = sideOf(situation);
  return answered && storySide && storySide !== answered ? { answered, story: storySide } : null;
}

/** Whether a case is started, as the situation answers say: undefined when they do not say yet. */
export function filedFromSituation(situation: Situation): boolean | undefined {
  if (situation.where === "going" || situation.where === "served") return true;
  if (situation.where === "starting") return somethingFiled(situation);
  return undefined;
}
