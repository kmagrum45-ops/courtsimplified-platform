import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
/**
 * The published "what happens next" answer for a stage THE USER CHOSE.
 *
 * *** NO MODEL ***
 *
 * No model works out the stage here (the model-resolved stage route,
 * `/api/case/resolve-stage`, had no caller and was deleted on 7 Dec 2026).
 * This route does not guess anything: the user picks
 * their position from the fixed stage list in the builder (CLAUDE.md §4,
 * suggest never decide — here there is nothing to suggest), and this returns
 * the reviewed block for it, through the same render door and gates.
 *
 * Added 2026-10-01: the 35 stage answers were published, and no page called
 * either route, so no user could see them.
 *
 * In:  { stageId, courtPath, confirmedFacts?, dateAnswers? }
 * Out: { outcome: "rendered", answer, dateQuestions } | { outcome: "needs-a-fact",
 *        question, answer (the general block, or null) } | { outcome: "unavailable", message }
 *
 * DATES (2026-10-04). `dateAnswers` are the user's own dates, keyed by date
 * question id. They turn a period into a date with its working shown, through
 * the deadline engine the render door already calls. `dateQuestions` tells the
 * page which dates set a deadline at this step, so it asks only those. A date
 * that cannot be read is dropped and the period is shown, as before.
 */

import { NextResponse } from "next/server";

import { renderStageAnswerOrRefuse, renderStageRulesOnly, type RenderedStageAnswer } from "../../../../src/lib/content-library/stageAnswerView";
import { limitationReaderFrom, limitationSentencesFor, type LimitationReader } from "../../../../src/lib/case-system/stage-map/limitationSentences";
import { findStage, isSpecialStage } from "../../../../src/lib/case-system/stage-map/stageMap";
import { caseDatesFrom, markStoryDates } from "../../../../src/lib/case-system/deadlines/deadlineEvents";
import { countedStepDeadlines, timeRanOutFacts } from "../../../../src/lib/case-system/caseFile/stepDeadlines";
import { todayInOntario } from "../../../../src/lib/case-system/dates";
import { dateQuestionsForStep, deadlinesAtStep, isDateQuestionId } from "../../../../src/lib/case-system/casePosition";
import { notABarExceptions, servedWhenLines } from "../../../../src/lib/content-library/nextStepPractical";
import {
  STAGE_ANSWER_UNAVAILABLE_MESSAGE,
  STAGE_SCOPE_UNCONFIRMED_MESSAGE,
} from "../../../../src/lib/case-system/stage-map/stageMessages";

type Body = {
  stageId?: unknown;
  courtPath?: unknown;
  confirmedFacts?: unknown;
  dateAnswers?: unknown;
  /** The dateAnswers ids read from the person's story, not given by them (B6). */
  datesFromStory?: unknown;
  /** The person's kind and whether their story names a bankruptcy (caseFile/limitationReader.ts; F4). */
  limitation?: unknown;
};

/**
 * THE ONE PLACE THE LIMITATION TEXT IS CHOSEN FOR THE PERSON (site owner, 17 Dec 2026, F4): every section, every sentence
 * beside its rule and every deadline of the card, before any of it leaves the server (stage-map/limitationSentences.ts).
 */
function answerFor(answer: RenderedStageAnswer, reader: LimitationReader): RenderedStageAnswer {
  return {
    ...answer,
    sections: answer.sections.map((section) => ({ ...section, text: limitationSentencesFor(section.text, reader) })),
    // A sentence left out for this person takes its rule box with it.
    sentenceRules: answer.sentenceRules
      .map((entry) => ({ ...entry, sentence: limitationSentencesFor(entry.sentence, reader) }))
      .filter((entry) => entry.sentence.trim().length > 0),
  };
}

async function postGuidance(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const stageId = typeof body.stageId === "string" ? body.stageId : "";
  if (!stageId || !findStage(stageId) || isSpecialStage(stageId)) {
    return NextResponse.json({ error: "Unknown stage." }, { status: 400 });
  }

  /*
   * The stored court path is the scope verdict. A case gets only its own
   * court's guidance; a stage from another court is refused by the render
   * door's forum gate, exactly as a model-resolved stage would be.
   */
  const courtPath =
    body.courtPath === "small-claims" || body.courtPath === "civil" || body.courtPath === "family"
      ? body.courtPath
      : null;
  const scope = courtPath ? { primaryPath: courtPath, confidence: 1 } : null;

  const facts: Record<string, string> = {};
  if (body.confirmedFacts && typeof body.confirmedFacts === "object") {
    for (const [key, value] of Object.entries(body.confirmedFacts as Record<string, unknown>)) {
      if (typeof value === "string" && value.trim() && value.length <= 200) {
        facts[key] = value.trim();
      }
    }
  }

  const answers: Record<string, string> = {};
  if (body.dateAnswers && typeof body.dateAnswers === "object") {
    for (const [key, value] of Object.entries(body.dateAnswers as Record<string, unknown>)) {
      if (isDateQuestionId(key) && typeof value === "string" && value.length <= 32) answers[key] = value;
    }
  }
  // The date questions whose answer the step page read from the person's story (B6): the deadline says so.
  const fromStory = Array.isArray(body.datesFromStory) ? body.datesFromStory.filter((id: unknown): id is string => typeof id === "string" && id in answers) : [];
  const dates = markStoryDates(caseDatesFrom(answers), answers, fromStory);

  const outcome = renderStageAnswerOrRefuse(stageId, facts, dates, scope);
  const reader = limitationReaderFrom(body.limitation);

  if (outcome.kind === "rendered") {
    return NextResponse.json({
      outcome: "rendered",
      answer: answerFor(outcome.answer, reader),
      dateQuestions: dateQuestionsForStep(stageId),
      nextStep: nextStepSummary(stageId, answers, fromStory, dates, reader),
    });
  }

  if (outcome.refusal.reason === "fact-not-confirmed") {
    const alternative = outcome.refusal.generalAlternative;
    const general = alternative ? renderStageAnswerOrRefuse(alternative, facts, dates, scope) : null;
    return NextResponse.json({
      outcome: "needs-a-fact",
      question: outcome.refusal.question,
      answer: general?.kind === "rendered" ? answerFor(general.answer, reader) : null,
    });
  }

  /*
   * No written answer for this step yet (every civil and family step, as of
   * 2026-10-05): show its deadlines and rules from the stage map instead of
   * "unavailable". The gates above have passed -- "not-published" is only
   * reached after them.
   */
  if (outcome.refusal.reason === "not-published") {
    const rulesOnly = renderStageRulesOnly(stageId, dates);
    if (rulesOnly) {
      return NextResponse.json({
        outcome: "rendered",
        answer: answerFor(rulesOnly, reader),
        dateQuestions: dateQuestionsForStep(stageId),
        nextStep: nextStepSummary(stageId, answers, fromStory, dates, reader),
      });
    }
  }

  return NextResponse.json({
    outcome: "unavailable",
    message:
      outcome.refusal.reason === "scope-not-established"
        ? STAGE_SCOPE_UNCONFIRMED_MESSAGE
        : STAGE_ANSWER_UNAVAILABLE_MESSAGE,
  });
}

/**
 * The step's deadlines in structured form, for the "Your next step" card at
 * the top of the panel (master plan Phase 2): each counted date with its
 * reviewed statement, or, where no date is known yet, the period and what it
 * is counted from. Nothing here is new wording: `what`, `countFrom` and the
 * statement come from the stage map and the reviewed deadline templates,
 * the same sources the full answer below the card uses.
 */
function nextStepSummary(stageId: string, answers: Record<string, string>, fromStory: readonly string[], dates: ReturnType<typeof caseDatesFrom>, reader: LimitationReader) {
  const stage = findStage(stageId);
  if (!stage) return null;
  // The one count (stepDeadlines.ts, site owner 31 Dec 2026): the deadlines every page counts at this step, its own and a
  // running step's whose time ran out into it (casePosition.ts deadlinesAtStep), the same ones it asks the dates for
  // (dateQuestionsForStep). The card counted only the step's own, so a day typed for the other counted nothing (R80).
  const limits = deadlinesAtStep(stageId);
  const counted = countedStepDeadlines(stageId, answers, todayInOntario(), null, fromStory);
  /*
   * Each limit carries the rule that sets it (2026-10-13, walkthrough: "Attend
   * the mandatory information program. 45 days after the day the case was
   * started." was on the card with no source), and, for a limit that bars a
   * claim, the rule's own "is not a bar" exceptions, which the card shows
   * once the date has passed. Quotes from the stage map, already checked by
   * test:stage-map.
   */
  const about = (deadline: (typeof limits)[number]) => ({
    id: deadline.id,
    rule: deadline.rule,
    consequence: deadline.consequence,
    qualifier: deadline.qualifier === undefined ? undefined : limitationSentencesFor(deadline.qualifier, reader),
    qualifierRules: deadline.exceptions,
    notABar: deadline.consequence === "bars-the-claim" ? notABarExceptions(deadline.exceptions) : [],
    statutory: deadline.regime === "legislation-act",
    // A point after which leave is needed, not a time to act (r. 20.08 (2.1)):
    // the card leads with it only when it is near (walkthrough run 38525903567, SJ).
    threshold: deadline.threshold === true,
    // Each sentence of the deadline that says when service counts, with the
    // subrule it restates, from the deadline's own rule and exceptions
    // (walkthrough run 38500825561: the 4 p.m. sentence had no rule beside it).
    servedWhen: servedWhenLines(deadline.qualifier ?? "", [deadline.rule, ...deadline.exceptions]),
  });
  return {
    title: stage.title,
    // Where the person is once the step's own time has run out: the map's count and words, the engine's dates (item 3, 4 Dec 2026).
    timeRanOut: timeRanOutFacts(stageId, dates),
    deadlines: counted.flatMap((deadline) => {
      const source = limits.find((item) => item.id === deadline.id);
      // The presumption sentence goes with the two-year limit counted from the day it happened (round of 10 Dec, 1.6).
      return source ? [{ what: source.what, date: deadline.date, statement: deadline.statement ?? "", presumption: deadline.presumption, ...about(source) }] : [];
    }),
    periods: limits
      .filter((deadline) => deadline.length.count > 0 && !counted.some((item) => item.id === deadline.id))
      .map((deadline) => ({
        what: deadline.what,
        count: deadline.length.count,
        unit: deadline.length.unit,
        countFrom: deadline.countFrom,
        ...about(deadline),
      })),
  };
}

/** Offline contract tests reuse the renderer; HTTP always enforces confirmation. */
export function createStageAnswerPost() { return postGuidance; }
// The new Small Claims flow has no AI analysis: its next-step card is the library's, at the stage the person's own
// answers settle, so only the confirmed intake is required there (site owner, 27 Nov 2026).
export const POST = withConfirmedGuidance(createStageAnswerPost(), { currentAnalysis: true });
