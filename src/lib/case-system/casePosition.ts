/**
 * Where a case is, as the USER confirmed it, and the dates that set its
 * deadlines. Stored on the case as `master_result.position`.
 *
 * *** WHY THIS EXISTS (2026-10-04) ***
 *
 * The stage a user confirmed in the builder lived only in that page's memory.
 * Leaving the page lost it, so the case page could not say where the case was
 * or what came next, and a returning user was asked again. The exact step they
 * picked in the stage-answer panel was lost the same way, and the dates that
 * turn a period ("20 days after you were served") into a date ("by Monday
 * 26 October") were never asked anywhere, so the deadline engine — which can
 * do that arithmetic, with its working shown — had no input on any page.
 *
 * *** WHAT IS STORED, AND WHAT IS NOT ***
 *
 * Only what the user chose or typed: the broad stage they confirmed, the exact
 * step they picked, and dates they entered. Nothing here is a model's guess.
 * Every value is checked against the fixed vocabularies before it is kept:
 * a stage not in the list, a step from another court, a date question that
 * does not exist or a date that is not a real date is dropped, never stored.
 *
 * Pure: no I/O. The route that writes it is app/api/cases/position.
 */

import { MONTH_NAMES_PATTERN, dateSpans, findDayMonthWithoutYear, firstStoryDay, firstWordedDate, mentionsDate, offeredDate } from "./dates";
import { sentences as splitSentences } from "./sentences";
import { SERVICE_RULES, type ServiceCourt, type ServiceMethod } from "./deadlines/serviceEffectiveDate";
import {
  DEADLINE_EVENTS,
  parseUserDate,
  type DeadlineEventKey,
} from "./deadlines/deadlineEvents";
import { ALL_STAGES, findStage, isSpecialStage, pathwayOf, type StageDeadline, type StagePathway } from "./stage-map/stageMap";
import { isInScope } from "./policy/a2iScope";
import { situationOfCase, withSituationDates } from "./situation/situation";

/** The broad stages the builder's confirmation offers. Mirrors UniversalStage. */
export const CONFIRMABLE_STAGES = [
  "starting-case",
  "responding",
  "already-started",
  "conference",
  "motion",
  "trial",
  "enforcement",
  "urgent",
  "not-sure",
] as const;

export type ConfirmableStage = (typeof CONFIRMABLE_STAGES)[number];

export type CasePosition = {
  confirmedStage: ConfirmableStage | null;
  confirmedStageAt: string | null;
  /**
   * "answers" when the stage was recorded from the person's own intake answers
   * rather than by a Confirm or Change click (app/builder/_components/
   * stageFromAnswers.ts, review 2026-10-14). A later run with different
   * answers works it out again; a click by the person clears it. Absent
   * for a stage the person chose.
   */
  confirmedStageFrom?: "answers";
  /**
   * The person's answer to the motion-to-change reading on the results page
   * (MotionToChangeRoute.tsx, review 2026-10-14): which reading they were
   * asked about, and yes / the other route / not sure. Only these values.
   */
  motionToChange?: { answer: MotionAnswer; readingKind: MotionReadingKind };
  /** A stage-map id ("defendant:served-defence-period-running"), chosen by the user. */
  stepId: string | null;
  stepChosenAt: string | null;
  /** Keyed by date-question id (e.g. "sc-date-claim-served"); ISO dates only. */
  dateAnswers: Record<string, string>;
  /**
   * For a service date: how the papers were served and the day the person
   * typed (build order Step 2D, 2026-10-12). The matching dateAnswers entry
   * holds the day service counts from (serviceEffectiveDate.ts), which is
   * what every deadline is counted from.
   */
  service?: Record<string, { method: ServiceMethod; enteredOn: string }>;
  /**
   * The kind of claim the person chose themselves when none was shown from their story
   * (claimKind.ts, step 2b): a kind-of-claim id ("sc-claim-..."), or "not-sure", which is
   * remembered and not asked again.
   */
  claimKind?: string;
  /** When the kind was picked (server time): a pick newer than a change through "Change" wins (caseFile.ts applyChanges). */
  claimKindAt?: string;
  /**
   * The dateAnswers ids the step page kept from the story by itself (StageAnswerPanel, a date the story gives is kept so
   * its deadline is counted at once). They count deadlines like any date, but they are not the person's answer: never
   * written as a fact and never read as one ("When it happened"), so a date the site worked out never replaces an answer
   * the person gave (Chrome check of production c38e69fd, B2). A date the person saves themselves is theirs (unmarked).
   */
  datesFromStory?: string[];
};

const CLAIM_KIND_VALUE = /^(?:sc-claim-[a-z0-9-]{1,80}|not-sure)$/;

export const MOTION_ANSWERS = ["yes", "other", "not-sure"] as const;
export const MOTION_READING_KINDS = ["asking", "responding", "if-served"] as const;
export type MotionAnswer = (typeof MOTION_ANSWERS)[number];
export type MotionReadingKind = (typeof MOTION_READING_KINDS)[number];

/** A saved motion-to-change answer, or undefined if anything in it is outside the fixed vocabulary. */
export function readMotionAnswer(value: unknown): CasePosition["motionToChange"] {
  const record = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  if (!record) return undefined;
  const { answer, readingKind } = record;
  return (MOTION_ANSWERS as readonly unknown[]).includes(answer) && (MOTION_READING_KINDS as readonly unknown[]).includes(readingKind)
    ? { answer: answer as MotionAnswer, readingKind: readingKind as MotionReadingKind }
    : undefined;
}

export const EMPTY_POSITION: CasePosition = {
  confirmedStage: null,
  confirmedStageAt: null,
  stepId: null,
  stepChosenAt: null,
  dateAnswers: {},
};

/** Every date question we ask, by id, with the deadline events it sets. */
const DATE_QUESTIONS: Map<string, { question: string; events: DeadlineEventKey[] }> = (() => {
  const map = new Map<string, { question: string; events: DeadlineEventKey[] }>();
  for (const event of Object.values(DEADLINE_EVENTS)) {
    if (!event.questionId || !event.question) continue;
    const existing = map.get(event.questionId);
    if (existing) existing.events.push(event.key);
    else map.set(event.questionId, { question: event.question, events: [event.key] });
  }
  return map;
})();

export function isDateQuestionId(id: string): boolean {
  return DATE_QUESTIONS.has(id);
}

/** Every date question, id and wording (the case reader is told which dates it may report). */
export function allDateQuestions(): { id: string; question: string }[] {
  return [...DATE_QUESTIONS.entries()].map(([id, entry]) => ({ id, question: entry.question }));
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

const isConfirmable = (value: unknown): value is ConfirmableStage =>
  typeof value === "string" && (CONFIRMABLE_STAGES as readonly string[]).includes(value);

/** A step is kept only if it exists, is a real position, and belongs to this case's court. */
export function isStepForCourt(stepId: unknown, courtPath: string | null | undefined): stepId is string {
  if (typeof stepId !== "string") return false;
  const stage = findStage(stepId);
  if (!stage || isSpecialStage(stepId)) return false;
  return pathwayOf(stage) === courtPath;
}

/**
 * The stage the person stands on: null for a "not sure" left by the intake
 * answers when a later run's answers settled nothing (stageFromAnswers.ts,
 * review 2026-10-14), which every page asks about rather than shows.
 */
export function settledStage(position: Pick<CasePosition, "confirmedStage" | "confirmedStageFrom">): ConfirmableStage | null {
  return position.confirmedStage === "not-sure" && position.confirmedStageFrom === "answers" ? null : position.confirmedStage;
}

/** Reads the stored position, discarding anything that no longer validates. */
export function readCasePosition(masterResult: unknown, courtPath?: string | null): CasePosition {
  const raw = asRecord(asRecord(masterResult).position);
  const dateAnswers: Record<string, string> = {};
  for (const [key, value] of Object.entries(asRecord(raw.dateAnswers))) {
    if (isDateQuestionId(key) && typeof value === "string" && parseUserDate(value)) dateAnswers[key] = value;
  }
  const stepValid = courtPath === undefined ? typeof raw.stepId === "string" && Boolean(findStage(raw.stepId)) : isStepForCourt(raw.stepId, courtPath);
  return {
    confirmedStage: isConfirmable(raw.confirmedStage) ? raw.confirmedStage : null,
    confirmedStageAt: typeof raw.confirmedStageAt === "string" ? raw.confirmedStageAt : null,
    ...(isConfirmable(raw.confirmedStage) && raw.confirmedStageFrom === "answers" ? { confirmedStageFrom: "answers" as const } : {}),
    ...(readMotionAnswer(raw.motionToChange) ? { motionToChange: readMotionAnswer(raw.motionToChange) } : {}),
    stepId: stepValid ? (raw.stepId as string) : null,
    stepChosenAt: stepValid && typeof raw.stepChosenAt === "string" ? raw.stepChosenAt : null,
    // The day they got the papers, from the situation answers (situation.ts), under any date given on the step page.
    dateAnswers: withSituationDates(dateAnswers, courtPath, situationOfCase(masterResult)),
    service: readService(raw.service, courtPath),
    ...(typeof raw.claimKind === "string" && CLAIM_KIND_VALUE.test(raw.claimKind) ? { claimKind: raw.claimKind, ...(typeof raw.claimKindAt === "string" ? { claimKindAt: raw.claimKindAt } : {}) } : {}),
    ...(storyDateIds(raw.datesFromStory, dateAnswers).length ? { datesFromStory: storyDateIds(raw.datesFromStory, dateAnswers) } : {}),
  };
}

/** The marked ids that still have a saved date (datesFromStory). */
function storyDateIds(value: unknown, dateAnswers: Record<string, string>): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && Boolean(dateAnswers[id])))] : [];
}

function serviceCourtOf(courtPath: string | null | undefined): ServiceCourt | null {
  return courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
}

function isMethodFor(method: unknown, courtPath: string | null | undefined): method is ServiceMethod {
  const court = serviceCourtOf(courtPath);
  const courts = court ? [court] : (["small-claims", "civil", "family"] as const);
  // Every way the court's rules know, the claim-only company route included (SERVICE_RULES, not the per-question offer).
  return typeof method === "string" && courts.some((one) => SERVICE_RULES[one].some((rule) => rule.method === method));
}

function readService(value: unknown, courtPath?: string | null): Record<string, { method: ServiceMethod; enteredOn: string }> {
  const out: Record<string, { method: ServiceMethod; enteredOn: string }> = {};
  for (const [key, entry] of Object.entries(asRecord(value))) {
    const record = asRecord(entry);
    const enteredOn = typeof record.enteredOn === "string" ? parseUserDate(record.enteredOn) : null;
    if (isDateQuestionId(key) && isMethodFor(record.method, courtPath) && enteredOn) out[key] = { method: record.method, enteredOn };
  }
  return out;
}

export type PositionPatch = {
  confirmedStage?: unknown;
  /** "answers" with a confirmedStage read from the intake answers; absent or null for the person's own click. */
  confirmedStageFrom?: unknown;
  /** { answer, readingKind } from the fixed vocabularies, or null to remove. */
  motionToChange?: unknown;
  stepId?: unknown;
  /** A value of "" removes that answer. */
  dateAnswers?: unknown;
  /** By date-question id: { method, enteredOn }, or null to remove. */
  service?: unknown;
  /** A kind-of-claim id or "not-sure", or null to remove. */
  claimKind?: unknown;
  /** With dateAnswers: the ids in it the step page kept from the story by itself (CasePosition.datesFromStory). */
  datesFromStory?: unknown;
};

export type PositionPatchResult =
  | { ok: true; position: CasePosition }
  | { ok: false; error: string };

/**
 * Applies a user's change to the stored position. Refuses the whole patch on
 * any invalid part, so a client bug cannot store half of what it meant.
 */
export function applyPositionPatch(
  current: CasePosition,
  patch: PositionPatch,
  courtPath: string | null | undefined,
  now: Date,
): PositionPatchResult {
  const next: CasePosition = { ...current, dateAnswers: { ...current.dateAnswers }, service: { ...(current.service ?? {}) } };
  const stamp = now.toISOString();

  if (patch.confirmedStage !== undefined) {
    if (!isConfirmable(patch.confirmedStage)) return { ok: false, error: "Unknown stage." };
    if (patch.confirmedStageFrom !== undefined && patch.confirmedStageFrom !== null && patch.confirmedStageFrom !== "answers") {
      return { ok: false, error: "Unknown stage origin." };
    }
    // Every stage save says where it came from: the answers, or (by saying
    // nothing) the person's own click, which clears the marker.
    if (patch.confirmedStageFrom === "answers") next.confirmedStageFrom = "answers";
    else delete next.confirmedStageFrom;
    if (patch.confirmedStage !== current.confirmedStage) {
      next.confirmedStage = patch.confirmedStage;
      next.confirmedStageAt = stamp;
    }
  }

  if (patch.motionToChange !== undefined) {
    if (patch.motionToChange === null) delete next.motionToChange;
    else {
      const answer = readMotionAnswer(patch.motionToChange);
      if (!answer) return { ok: false, error: "Unknown motion-to-change answer." };
      next.motionToChange = answer;
    }
  }

  if (patch.claimKind !== undefined) {
    if (patch.claimKind === null) { delete next.claimKind; delete next.claimKindAt; }
    else if (typeof patch.claimKind !== "string" || !CLAIM_KIND_VALUE.test(patch.claimKind)) return { ok: false, error: "Unknown kind of claim." };
    else { next.claimKind = patch.claimKind; next.claimKindAt = stamp; }
  }

  if (patch.stepId !== undefined) {
    if (patch.stepId === null || patch.stepId === "") {
      next.stepId = null;
      next.stepChosenAt = null;
    } else if (!isStepForCourt(patch.stepId, courtPath)) {
      return { ok: false, error: "That step is not one of this court's steps." };
    } else if (patch.stepId !== current.stepId) {
      next.stepId = patch.stepId;
      next.stepChosenAt = stamp;
    }
  }

  if (patch.dateAnswers !== undefined) {
    const answers = asRecord(patch.dateAnswers);
    if (Object.keys(answers).length > 20) return { ok: false, error: "Too many dates." };
    for (const [key, value] of Object.entries(answers)) {
      if (!isDateQuestionId(key)) return { ok: false, error: `Unknown date question: ${key}` };
      if (value === "" || value === null) {
        delete next.dateAnswers[key];
        continue;
      }
      if (typeof value !== "string" || value.length > 32 || !parseUserDate(value)) {
        return { ok: false, error: "A date could not be read. Use the date picker." };
      }
      next.dateAnswers[key] = parseUserDate(value) as string;
    }
    // Which saved dates the step page kept from the story by itself: those named in this patch are marked; a date the
    // person changes is their own, unmarked (the same date sent again by another save of the page keeps its mark); a
    // removed date takes its mark with it (B2).
    const fromStory = new Set(Array.isArray(patch.datesFromStory) ? patch.datesFromStory.filter((id): id is string => typeof id === "string") : []);
    const marked = new Set(current.datesFromStory ?? []);
    for (const key of Object.keys(answers)) {
      if (fromStory.has(key) && next.dateAnswers[key]) marked.add(key);
      else if (next.dateAnswers[key] !== current.dateAnswers[key]) marked.delete(key);
    }
    const kept = [...marked].filter((id) => next.dateAnswers[id]);
    if (kept.length) next.datesFromStory = kept;
    else delete next.datesFromStory;
  }

  if (patch.service !== undefined) {
    const entries = asRecord(patch.service);
    if (Object.keys(entries).length > 20) return { ok: false, error: "Too many service details." };
    for (const [key, entry] of Object.entries(entries)) {
      if (!isDateQuestionId(key)) return { ok: false, error: `Unknown date question: ${key}` };
      if (entry === null || entry === "") {
        delete next.service![key];
        continue;
      }
      const record = asRecord(entry);
      const enteredOn = typeof record.enteredOn === "string" && record.enteredOn.length <= 32 ? parseUserDate(record.enteredOn) : null;
      if (!isMethodFor(record.method, courtPath) || !enteredOn) {
        return { ok: false, error: "How the papers were served could not be read." };
      }
      next.service![key] = { method: record.method, enteredOn };
    }
  }
  // A removed date takes its service details with it.
  for (const key of Object.keys(next.service ?? {})) if (!next.dateAnswers[key]) delete next.service![key];

  return { ok: true, position: next };
}

export type DateQuestion = {
  id: string;
  question: string;
  /** The deadlines at this step that this date sets, in plain words. */
  sets: string[];
};

/**
 * THE DEADLINES A STEP SHOWS: its own, and, at the step a running time leads to once it runs out (the map's whenTimeRunsOut,
 * e.g. the missed defence), the running step's own deadline, so the day it ended stays on the Overview, the Timeline and the
 * Case file after "Open this step" (owner's live test B, 27 Dec 2026, item 4), and "Count my deadline" stays with it (R23,
 * R97: Lane B's regression of 30 Dec 2026, S3, the section was gone after "Open this step"). The one list the count
 * (stepDeadlines.ts stepLimits) and the date questions (dateQuestionsForStep) both read.
 */
export function deadlinesAtStep(stepId: string | null | undefined): readonly StageDeadline[] {
  const stage = stepId ? findStage(stepId) : undefined;
  if (!stage) return [];
  const ranOut = ALL_STAGES.flatMap((running) => {
    const link = running.whenTimeRunsOut;
    const own = link && link.stage === stage.id ? running.deadlines.find((deadline) => deadline.id === link.deadline) : undefined;
    return own && !stage.deadlines.some((deadline) => deadline.id === own.id) ? [own] : [];
  });
  return [...ranOut, ...stage.deadlines];
}

/** The date questions that set a deadline at this step (deadlinesAtStep). Empty where none is asked. */
export function dateQuestionsForStep(stepId: string | null | undefined): DateQuestion[] {
  const stage = stepId ? findStage(stepId) : undefined;
  if (!stage) return [];
  const deadlines = deadlinesAtStep(stepId);
  const byId = new Map<string, DateQuestion>();
  for (const deadline of deadlines) {
    if (deadline.length.count === 0) continue;
    // The two-year limit is counted from an injury date under the Act's
    // presumption (computedDeadline.ts), so the injury date is asked for it.
    // An injury step (notice, slip and fall) asks the injury date once for
    // both; any other step asks for the day the claim is based on (page
    // review, 2026-10-07: a debt claimant was asked about an injury).
    const injuryStep = deadlines.some((other) => other.countFromEvent === "injury-occurred");
    const countFrom =
      deadline.countFromEvent === "claim-discovered" && isInScope("caseSpecificDeadlines")
        ? injuryStep
          ? "injury-occurred"
          : "act-or-omission"
        : deadline.countFromEvent;
    const event = DEADLINE_EVENTS[countFrom as keyof typeof DEADLINE_EVENTS] as
      | { questionId?: string; question: string | null }
      | undefined;
    if (!event?.questionId || !event.question) continue;
    const entry = byId.get(event.questionId) ?? { id: event.questionId, question: event.question, sets: [] };
    if (!entry.sets.includes(deadline.what)) entry.sets.push(deadline.what);
    byId.set(event.questionId, entry);
  }
  return [...byId.values()];
}

/**
 * Dates the user already recorded on their timeline, offered as answers to
 * the date questions. A SUGGESTION: shown beside the field with where it came
 * from, and used only once the user saves it (CLAUDE.md section 4).
 *
 * Only exact dates the user picked from a calendar qualify; a date in their
 * own words ("early March") is a recollection and never becomes a deadline's
 * starting point. Each mapping is the same moment named twice, never an
 * inference: being served is being served.
 */
export const EVENT_TO_DATE_QUESTION: Record<string, string> = {
  "claim-served": "sc-date-claim-served",
  "defence-filed": "sc-date-defence-filed",
};

export type SuggestedDate = {
  value: string;
  basis: string;
  /** The person gave a month and day but no year: the card asks them which year (StageAnswerPanel yearChoices). */
  yearAssumed?: boolean;
};

export function suggestedDatesFromEvents(
  events: ReadonlyArray<{
    event_type: string;
    title: string;
    occurred_at_normalized: string | null;
    date_certainty: string;
  }>,
): Record<string, SuggestedDate> {
  const suggestions: Record<string, SuggestedDate> = {};
  for (const event of events) {
    const questionId = EVENT_TO_DATE_QUESTION[event.event_type];
    if (!questionId || event.date_certainty !== "exact" || !event.occurred_at_normalized) continue;
    const value = parseUserDate(event.occurred_at_normalized);
    if (!value || suggestions[questionId]) continue;
    suggestions[questionId] = { value, basis: `From your timeline: “${event.title}”` };
  }
  return suggestions;
}

export function courtPathAsPathway(courtPath: string | null | undefined): StagePathway | null {
  return courtPath === "small-claims" || courtPath === "civil" || courtPath === "family" ? courtPath : null;
}

/**
 * Where the user's own story mentions the moment a date question asks about,
 * quoted back beside that question so they do not have to remember what they
 * wrote ("read what they told us, fill in what it answers" — site owner,
 * 2026-10-04).
 *
 * A date is offered only when the sentence gives a complete one, year
 * included. "The papers came on September 25" is quoted as a reminder and
 * nothing is filled in: choosing the year would be the site guessing a fact
 * that a deadline is then counted from, the very conversion the events route
 * refuses to make (app/api/cases/events). Either way the user confirms.
 */
const STORY_CUES: Record<string, RegExp> = {
  // 2026-10-12 (free finish line): "i got the plaintiffs claim in the mail on
  // september 28" and "someone handed me the plaintiffs claim at my door on
  // october 1" were not read as service.
  "sc-date-claim-served": /\b(served|papers (?:came|arrived)|(?:claim|papers) (?:came|arrived) in the mail|(?:got|received|picked up) (?:the |a )?(?:papers|plaintiff'?s? claim|plaintifs claim|claim|statement of claim)|handed (?:me )?(?:the |a )?(?:papers|plaintiff'?s? claim|plaintifs claim|claim|statement of claim))\b/i,
  "sc-date-claim-issued": /\b(issued|filed (?:my|the|a) (?:claim|plaintiff'?s claim))\b/i,
  "sc-date-defence-filed": /\bfiled (?:my|a|the|our) defen[cs]e\b/i,
  "sc-date-settlement-conference": /\bsettlement conference\b/i,
  "sc-date-injury": /\b(hurt|injur(?:ed|y)|fell|slipped|tripped|bitten|bit|attacked|hit by|accident|crash(?:ed)?)\b/i,
  // The day a non-injury claim is based on (2026-10-07). Widened 2026-10-16
  // (live bug): "a contractor took a $3,000 deposit and never did the work"
  // matched none of this -- the cue was written around unpaid-debt and
  // dismissal stories and had nothing for a deposit-taker who never
  // performed, so the sentence was never quoted back and no deadline hint
  // was offered at all, however complete the date in it. The added phrases
  // mirror sc-claim-breach-of-contract-services's own signals ("took my
  // deposit and disappeared", "never came to do the work", "no-show for a
  // booked service"), the claim type this story matches.
  "case-date-act-or-omission": /\b(invoice|never paid|stopped paying|(?:refused|won'?t|wont|didn'?t) (?:to )?pay|stopped (?:showing up|coming|work)|last day|was due|due date|bounced|fired|let me go|let go|terminated|dismissed me|laid (?:me )?off|took (?:a |my |the )?deposit|never (?:did the work|came (?:to do|back)|showed up|finished|started)|walked off the job|no-?show|disappeared)\b/i,
  // Civil and family (2026-10-05). Each names the document or event the date
  // question asks about, so the quote beside the question is about that.
  "case-date-served-with-application": /\b(served|got|received)\b.*\bapplication\b/i,
  "case-date-served-with-motion-to-change": /\bmotion to change\b/i,
  "case-date-case-conference-date": /\bcase conference\b/i,
  "case-date-family-settlement-conference-date": /\bsettlement conference\b/i,
  "case-date-trial-management-conference-date": /\btrial management conference\b/i,
  "case-date-trial-date": /\btrial\b/i,
  "case-date-motion-hearing-date": /\bmotion\b.*\b(heard|hearing|scheduled|date)\b/i,
  "case-date-served-with-notice-of-appeal": /\bnotice of appeal\b/i,
  // Walkthrough JU (2026-10-13): "i won my small claims case against my old
  // roommate in may, the judge said he owes me 6500" was not read as the
  // order. The person is the subject ("i won", "we got a judgment"), or the
  // court is, or the judgment is against or for them; never "my friend won"
  // (review 2026-10-13). Hedges, negations and tribunals are refused by
  // orderReject below.
  "case-date-order-made": /\b(?:judge|court) (?:made|gave|issued|granted) (?:an |a |the |me |us )?(?:order|judg(?:e)?ment)\b|\b(?:order|judg(?:e)?ment) was (?:made|given|granted)\b|\b(?:i|we) (?:won|lost) (?:my|the|our) (?:small claims |court )?(?:case|claim|trial|lawsuit)\b|\b(?:i|we) (?:got|have|obtained|received|was given|were given|was awarded|were awarded) (?:a |the |default )?judg(?:e)?ment\b|\bjudg(?:e)?ment (?:in my favou?r|in our favou?r|for me|for us|against me|against us)\b|\b(?:judge|court) (?:said|ordered|found) (?:that )?(?:he|she|they|i|we|the \w+) owes?\b/i,
  "case-date-defence-served": /\bstatement of defen[cs]e\b/i,
  "case-date-served-with-request-to-admit": /\brequest to admit\b/i,
  "case-date-mediation-session-date": /\bmediation\b/i,
};



/**
 * Dates the person already gave in the guided intake, offered -- never
 * applied -- for the same date question on the next-steps panel. Live test,
 * 2026-10-06: the injury date was confirmed in the intake and the panel asked
 * for it again. Only a full date in the answer counts; "last March" offers
 * nothing.
 */
export function suggestedDatesFromAnswers(
  answers: ReadonlyArray<{ questionId: string; answerText: string }>,
  now: Date = new Date(),
): Record<string, SuggestedDate> {
  const suggestions: Record<string, SuggestedDate> = {};
  for (const answer of answers) {
    if (!isDateQuestionId(answer.questionId) || suggestions[answer.questionId]) continue;
    const worded = firstWordedDate(answer.answerText);
    const full = worded ? parseUserDate(worded.source) : null;
    // "October 1" with no year (walkthrough, 2026-10-08: a tenant confirmed
    // October 1 service and was asked for the date again): offered with the
    // card asks which year it was, and nothing is used until they choose.
    const assumed = full ? null : assumedYearDate(answer.answerText, now, isUpcomingDateQuestion(answer.questionId));
    const value = full ?? assumed;
    if (!value) continue;
    const quoted = answer.answerText.trim().slice(0, 120);
    suggestions[answer.questionId] = {
      value,
      basis: `You answered: “${quoted}”`,
      ...(assumed ? { yearAssumed: true } : {}),
    };
    // For an injury claim the day of the injury IS the day the claim is
    // based on: one answer, offered for both questions (2026-10-07).
    if (answer.questionId === "sc-date-injury" && !suggestions["case-date-act-or-omission"]) {
      suggestions["case-date-act-or-omission"] = { ...suggestions[answer.questionId] };
    }
  }
  return suggestions;
}

export type StoryHint = {
  quote: string;
  value: string | null;
  /** True when the story gave a month and day but no year, and the most recent such date was assumed. */
  yearAssumed?: boolean;
  /**
   * False when the quoted sentence names the moment but contains no date at
   * all ("He never paid anything") -- distinct from a date missing its year.
   * 2026-10-17 live bug: StageAnswerPanel's only "no value" message reads
   * "Pick that date above, with its year", which is wrong and confusing for
   * a quote with no date in it whatsoever; this lets that caller tell the
   * two situations apart. Absent (not false) only means no sentence was
   * quoted at all, which callers already handle.
   */
  mentionsDate?: boolean;
};


/**
 * The date questions about something still to come: a conference, a trial, a
 * hearing. A month and day with no year in a story about one of these is the
 * NEXT such date, not the last. Walkthrough, 2026-10-08: "a case conference on
 * November 20", told in October 2026, was read as 20 November 2025, and the
 * card said its deadline had already passed.
 */
const UPCOMING_QUESTIONS = new Set([
  "sc-date-settlement-conference",
  "case-date-case-conference-date",
  "case-date-family-settlement-conference-date",
  "case-date-trial-management-conference-date",
  "case-date-trial-date",
  "case-date-motion-hearing-date",
  "case-date-mediation-session-date",
]);
/** Whether a date question is about an event still to come (its year is this one or next). One rule for the story reader and the case reader. */export function isUpcomingDateQuestion(questionId: string): boolean {  return UPCOMING_QUESTIONS.has(questionId) || /conference|trial|hearing|mediation/.test(questionId);}

/**
 * "September 20" with no year: the most recent September 20 on or before
 * today, or, for an upcoming event, the next one on or after today. Page
 * review, 2026-10-06: every served person's story gave the day ("I was served
 * on September 20") and no page worked out their deadline, because the story
 * hint offered a date only when the year was written. The assumption is shown
 * with the suggestion, and nothing is used until the user chooses it
 * (CLAUDE.md section 4).
 */
function assumedYearDate(sentence: string, now: Date, upcoming: boolean): string | null {
  // The shared reader and year choices (dates.ts): nearest first, asked, never counted until chosen.
  const offered = offeredDate(sentence, { now, upcoming });
  return offered?.yearMissing ? offered.value : null;
}

/*
 * Every date question gets a cue, not only the hand-written ones above
 * (held-back walkthrough, 2026-10-09: "on september 25 2026 his lawyer served
 * me with a statement of defence and counterclaim" and the page still asked
 * "what date was it served?", because no cue existed for that question). The
 * generic cue is built from the question's own words: the document or event
 * it names ("garnishment", "crossclaim", "questioning") and, for a served,
 * filed or issued question, that verb.
 */
const EXTRA_CUES: Record<string, RegExp> = {
  "sc-date-defendants-claim-served": /\b(defendant'?s claim|counter-?claim|suing me back|sued me back)\b/i,
  "sc-date-learned-of-default": /\b(noted in default|in default)\b/i,
  "sc-date-learned-of-judgment": /\b(default judgment|judgment (?:against me|was made))\b/i,
  "case-date-served-with-crossclaim": /\bcross-?claim\b/i,
  "case-date-served-with-third-party-claim": /\bthird[- ]party claim\b/i,
  "case-date-pre-trial-conference-date": /\bpre-?trial\b/i,
  "case-date-motion-form-served": /\b(?:form 14b|motion form)\b/i,
  "case-date-own-defence-delivered": /\b(?:filed|served|delivered) (?:my|our) (?:statement of )?defen[cs]e\b/i,
};

const SKIP_WORDS = new Set(["notice", "statement", "order", "court", "served", "scheduled", "record", "date", "first", "material", "materials", "other", "party", "parties", "action", "about", "their", "there", "which", "where", "given"]);
const VERBS: Array<[RegExp, RegExp]> = [
  [/\bserved\b/i, /\b(serv(?:ed|e)|got|received|handed|gave me|delivered)\b/i],
  [/\bfiled\b/i, /\bfiled\b/i],
  [/\bissued\b/i, /\b(issued|dated)\b/i],
];

type Cue = { key: RegExp; verb?: RegExp; reject?: (text: string) => boolean };

/*
 * The order-date cue's words must be said as so, about a court (review
 * 2026-10-13): "i hope i won my case on may 14", "if i won", "i think we got
 * a judgment" are not an order; "i won my case at the ltb" is a tribunal's.
 * A full date found here is kept and starts deadlines, so a doubt gives
 * nothing.
 */
const ORDER_HEDGE = /\b(?:not|never|no|didn'?t|didnt|hasn'?t|haven'?t|hope|hoping|hoped|think|thought|if|wish|whether|maybe|might|would|could|should|will|unless|want|wanted|expect|expecting|did)\b/i;
const NOT_A_COURT = /\b(?:ltb|lrb|tribunal|board|arbitrat\w*|hrto|wsib)\b/i;
function orderReject(text: string): boolean {
  if (NOT_A_COURT.test(text)) return true;
  const match = new RegExp(STORY_CUES["case-date-order-made"].source, "i").exec(text);
  if (!match) return false;
  const before = text.slice(0, match.index);
  // The clause: the last sentence before the cue (the shared splitter, so "Ltd." does not end one), after any , ; or ?.
  const clause = (splitSentences(before).pop() ?? "").split(/[,;?]/).pop() ?? "";
  return ORDER_HEDGE.test(clause) || /\?/.test(text.slice(match.index));
}

function genericCue(question: string): Cue | null {
  const head = question.split("?")[0].replace(/,? what date.*$/i, "");
  const noun =
    /served with (?:an? |the )?(.+?)$/i.exec(head)?.[1] ??
    /^If (?:an? |the )?(.+?) (?:was|were|has been|have been|is|asked|made|issued)\b/i.exec(head)?.[1] ??
    "";
  const words = noun
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .split(/[^a-z']+/)
    .filter((word) => word.length >= 5 && !SKIP_WORDS.has(word))
    .map((word) => word.replace(/'s$/, "").replace(/(?:ing|ed|s)$/, "").slice(0, 8));
  if (!words.length) return null;
  // Every naming word must be there: "notice of default hearing" is not any hearing.
  const key = new RegExp(words.map((word) => `(?=[\\s\\S]*\\b${word})`).join(""), "i");
  const verb = VERBS.find(([inQuestion]) => inQuestion.test(head))?.[1];
  return { key, ...(verb ? { verb } : {}) };
}

/** The cue for each date question: its written one, else one built from its wording. */
function cueFor(questionId: string, question: string): Cue | null {
  const written = STORY_CUES[questionId] ?? EXTRA_CUES[questionId];
  if (questionId === "case-date-order-made" && written) return { key: written, reject: orderReject };
  return written ? { key: written } : genericCue(question);
}

/*
 * Words naming a different KIND of moment. Between a served question's words
 * and its date, "filed" or "hearing" means the date belongs to something else;
 * "got" or "received" is the same moment told differently.
 */
const MOMENT_WORDS: Record<string, RegExp> = {
  served: /\b(filed|issued|hearing|conference|trial|mediation|scheduled|questioning)\b/i,
  filed: /\b(served|got|received|issued|hearing|conference|trial|mediation|scheduled)\b/i,
  issued: /\b(served|got|received|filed|hearing|conference|trial|mediation|scheduled)\b/i,
  upcoming: /\b(served|filed|issued|received|got)\b/i,
  other: /\b(served|filed|issued|hearing|conference|trial|mediation|scheduled)\b/i,
};

/** Whether a date question asks when something was served (so how it was served matters). */
export function isServiceDateQuestion(questionId: string, question: string): boolean {
  return momentOf(questionId, question) === "served";
}

function momentOf(questionId: string, question: string): keyof typeof MOMENT_WORDS {
  if (UPCOMING_QUESTIONS.has(questionId) || /scheduled|will it be heard|first day of trial/i.test(question)) return "upcoming";
  if (/\bserved\b|\bdeliver/i.test(question)) return "served";
  if (/\bfiled\b/i.test(question)) return "filed";
  if (/\bissued\b|date is on it/i.test(question)) return "issued";
  return "other";
}

function cueMatches(cue: Cue, text: string): boolean {
  return cue.key.test(text) && (!cue.verb || cue.verb.test(text)) && !cue.reject?.(text);
}

/** Where the cue's own words sit in the text (start and end): the verb if it has one, else the first naming word it matches. */
function cuePositions(cue: Cue, text: string): Array<[number, number]> {
  const source = cue.verb ?? cue.key;
  if (source.source.startsWith("(?=")) {
    const first = /\\b([a-z']+)\)/i.exec(source.source)?.[1];
    if (!first) return [[0, 0]];
    return [...text.matchAll(new RegExp(`\\b${first}`, "gi"))].map((match) => [match.index ?? 0, (match.index ?? 0) + match[0].length]);
  }
  return [...text.matchAll(new RegExp(source.source, "gi"))].map((match) => [match.index ?? 0, (match.index ?? 0) + match[0].length]);
}

/*
 * A date followed straight away (same clause, no comma) by a medical event is
 * that event's date, not the injury's (review 2026-10-13: "september 30 2026 fell, october 1
 * surgery" offered October 1, the surgery, as the day of the injury).
 */
const AFTER_INJURY_EVENT = /^[ \t]*(?:(?:i |we )?(?:had |got |went (?:to|for) )?(?:the |my |a |an )?)?(?:surgery|operation|hospital\w*|doctor|appointment|physio\w*|x-?rays?|mri|cast|follow-?up|clinic|er\b|emergency|treatment|stitches)\b/i;

/**
 * The dated part of the story about one moment: every date in the story, with
 * the words around it (inside its sentence), tested against the cue. The
 * moment's words must be near the date and nothing about a different kind of
 * moment may sit between them, so "they served a motion and the hearing is on
 * December 3" gives December 3 to the hearing question, not the served one.
 */
function datedMention(sentences: string[], cue: Cue, moment: keyof typeof MOMENT_WORDS): { sentence: string; date: string } | null {
  const injuryCue = cue.key === STORY_CUES["sc-date-injury"];
  let best: { sentence: string; date: string; distance: number } | null = null;
  for (const sentence of sentences) {
    for (const span of dateSpans(sentence)) {
      const at = span.index;
      const end = at + span.source.length;
      const from = Math.max(0, at - 110);
      const window = sentence.slice(from, end + 70);
      if (!cueMatches(cue, window)) continue;
      const other = MOMENT_WORDS[moment];
      // A date followed by a medical event ("october 1 surgery") is skipped
      // only when the sentence has another date that can be the injury's;
      // otherwise "i broke my arm on june 5 2026 hospital said..." loses it.
      if (injuryCue && AFTER_INJURY_EVENT.test(sentence.slice(end)) && dateSpans(sentence).length > 1) continue;
      for (const [position, cueEnd] of cuePositions(cue, window).map(([start, stop]) => [start + from, stop + from])) {
        const between = position < at ? sentence.slice(position, at) : sentence.slice(end, position);
        // The cue's own words may be "hearing" (a hearing question); only a
        // DIFFERENT moment's word between them disqualifies.
        const cleaned = cue.key.source.startsWith("(?=") ? between : between.replace(new RegExp(cue.key.source, "gi"), " ");
        if (other.test(cleaned.replace(/^\w+/, ""))) continue;
        // A date BEFORE the cue that is followed straight away by "and" or
        // "then" closes the clause before it: "served on March 3, 2026 and
        // filed my defence on March 20" gives March 3 to the service, not the
        // defence (2026-10-11). "On September 25 his lawyer served me with a
        // defence and counterclaim" still gives the date to the counterclaim.
        if (position > at && /^[\s,]*(?:and|then|but|later)\b/i.test(between)) continue;
        // The gap between the cue's words and the date, measured edge to
        // edge: "september 30 2026 fell, october 1 surgery" is "fell" right
        // after September 30, not nearer October 1 because the gap was
        // measured from the start of each date (review 2026-10-13).
        const distance = position < at ? Math.max(0, at - cueEnd) : Math.max(0, position - end);
        if (!best || distance < best.distance) best = { sentence, date: span.source, distance };
      }
    }
  }
  return best ? { sentence: best.sentence, date: best.date } : null;
}

/*
 * The line the family chat writes into the Timeline when a respondent gives
 * the day they were served (guidedFields.ts, 2026-10-13). It is the person's
 * own answer to "What day were you served?", so it wins over any date the
 * story gives for service, and it is the application's service date even
 * when the story mentions a motion elsewhere (review, 2026-10-13).
 */
export const SERVED_LINE = "I was served with the court papers on: ";

/**
 * THE STORY'S DATES, BY THE STEP PAGE'S DATE QUESTION: the one function a page calls for them (site owner, 10 and 11 Dec
 * 2026). Page 2's step panel, the case page's next-step card and the municipal notice read the story's dates here; the
 * per-question reader and the Timeline join below are private to this file, so no page reads the story's dates its own
 * way. The Timeline is read with the story: the family chat keeps the day a respondent was served there (SERVED_LINE), and
 * that line is the person's own answer.
 *
 * Which reader's value wins for a moment the case's own reading also holds (flow/storyStated.ts storyReadOf; the dates of
 * Small Claims page 2's AI case picture, caseReader.ts) is the site owner's pending decision (11 Dec 2026): letting
 * storyReadOf's rules reader win made a marriage date and a complaint date the day the limitation counts from (review of
 * #728), so nothing here changes a date until the owner decides.
 */
// `timeline` is required (null when the caller has none, as the municipal notice): a page that left it out would lose a
// family respondent's service day, kept only in the Timeline (review of #728, 11 Dec 2026). The compiler holds every
// caller to it.
export function storyDatesOf(story: string | null | undefined, timeline: string | null | undefined, now: Date = new Date()): Record<string, StoryHint> {
  return storyHintsForDates(storyWithTimeline(story, timeline), now);
}

/** The person's story and their Timeline, read together for dates. */
function storyWithTimeline(story: string | null | undefined, timeline: string | null | undefined): string {
  return [story, timeline].filter(Boolean).join("\n");
}

function storyHintsForDates(story: string | null | undefined, now: Date = new Date()): Record<string, StoryHint> {
  const hints: Record<string, StoryHint> = {};
  if (!story) return hints;
  const sentences = splitSentences(story);
  for (const { id: questionId, question } of allDateQuestions()) {
    const cue = cueFor(questionId, question);
    if (!cue) continue;
    // Of the sentences about that moment, the date nearest the moment's words
    // is the useful one ("The papers came on September 25." over "I was
    // served a claim saying ..."); with no date, the first such sentence is
    // quoted as a reminder.
    const dated = datedMention(sentences, cue, momentOf(questionId, question));
    const sentence = dated?.sentence ?? sentences.find((candidate) => cueMatches(cue, candidate));
    if (!sentence) continue;
    const dateText = dated?.date ?? "";
    // The story's day with one reading, in numbers too (dates.ts firstStoryDay; story 15: "03/15/2026").
    const value = firstStoryDay(dateText)?.iso ?? null;
    const assumed = value || !dateText ? null : assumedYearDate(dateText, now, isUpcomingDateQuestion(questionId));
    hints[questionId] = {
      quote: sentence.length > 240 ? `${sentence.slice(0, 237)}…` : sentence,
      value: value ?? assumed,
      ...(assumed ? { yearAssumed: true } : {}),
      ...(value ?? assumed ? {} : { mentionsDate: mentionsDate(sentence) }),
    };
  }
  // "This happened January 13 2025" in its own sentence, after the sentence
  // that says what happened: the date of the event the claim is about
  // (2026-10-12, free finish line: an icy-entrance story's date was never
  // linked, because the injury words and the date sat in different sentences).
  const happened = sentences.find((candidate) => /\b(?:this|it|that|all this)\s+(?:all\s+)?(?:happened|occurred|was)\b/i.test(candidate) && dateSpans(candidate).length > 0);
  if (happened) {
    const dateText = dateSpans(happened)[0]?.source ?? "";
    // The story's day with one reading, in numbers too (dates.ts firstStoryDay; story 15: "03/15/2026").
    const value = firstStoryDay(dateText)?.iso ?? null;
    const assumed = value || !dateText ? null : assumedYearDate(dateText, now, false);
    if (value || assumed) {
      const hint: StoryHint = { quote: happened.length > 240 ? `${happened.slice(0, 237)}…` : happened, value: value ?? assumed, ...(assumed ? { yearAssumed: true } : {}) };
      if (hints["sc-date-injury"] && !hints["sc-date-injury"].value) hints["sc-date-injury"] = hint;
      if (!hints["case-date-act-or-omission"]?.value) hints["case-date-act-or-omission"] = hint;
    }
  }
  // For an injury claim the day of the injury IS the day the claim is based
  // on, as in suggestedDatesFromAnswers (2026-10-09: a dog-bite story gave the
  // date and the starting step asked for it again).
  if (hints["sc-date-injury"]?.value && !hints["case-date-act-or-omission"]?.value) {
    hints["case-date-act-or-omission"] = { ...hints["sc-date-injury"] };
  }
  // A family case's "I was served the papers" is the application, unless the
  // story is about a motion (2026-10-12: the family question has its own id,
  // so a family respondent's service date never reached it).
  if (hints["sc-date-claim-served"]?.value && !hints["case-date-served-with-application"]?.value && !/\bmotion\b/i.test(story)) {
    hints["case-date-served-with-application"] = { ...hints["sc-date-claim-served"] };
  }
  // The person's own answer in the chat, last so nothing above replaces it.
  // The last such line is the latest answer. A line with no usable date is
  // still theirs: it is quoted and nothing is filled in, so the date is asked.
  const servedLine = story
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith(SERVED_LINE.trim()))
    .pop();
  if (servedLine) {
    const dateText = dateSpans(servedLine.slice(SERVED_LINE.trim().length))[0]?.source ?? "";
    // The story's day with one reading, in numbers too (dates.ts firstStoryDay; story 15: "03/15/2026").
    const value = firstStoryDay(dateText)?.iso ?? null;
    const assumed = value || !dateText ? null : assumedYearDate(dateText, now, false);
    hints["case-date-served-with-application"] = {
      quote: servedLine.length > 240 ? `${servedLine.slice(0, 237)}…` : servedLine,
      value: value ?? assumed,
      ...(assumed ? { yearAssumed: true } : {}),
    };
  }
  return hints;
}

/**
 * The date written in one sentence of the person's story, for a form that
 * would otherwise ask "The exact date, if you know it" beside that very
 * sentence (held-back walkthrough, 2026-10-09: "Now the trial is on January
 * 14 2027" was quoted and the date box was empty). A full date, year written,
 * fills the date; a month and day without a year fills only the words, since
 * the year would be a guess. A month and year with no day ("in January 2026") fills only the words too: it is not a
 * day, so no day is guessed (site owner's Chrome test of 29 Oct, OWNER-1; the ask-once check on #584, 29 Nov 2026,
 * found its empty "When, in your words" beside "in January 2026"). The person still records it themselves.
 */
export function dateInSentence(sentence: string | null | undefined): { raw: string; iso: string | null } | null {
  if (!sentence) return null;
  const worded = firstStoryDay(sentence);
  if (worded) return { raw: worded.source, iso: worded.iso };
  const partial = findDayMonthWithoutYear(sentence).find((date) => !date.numeric);
  if (partial) return { raw: partial.source, iso: null };
  const monthYear = monthAndYearIn(sentence);
  return monthYear ? { raw: monthYear, iso: null } : null;
}

/** A written month (a short form with or without its full stop) and a four-digit year: "January 2026", "Sept. 2025".
 *  "May" counts only with its capital, never the verb ("it may 2026"). */
const MONTH_AND_YEAR_OTHER = new RegExp(String.raw`\b(?:${MONTH_NAMES_PATTERN.split("|").filter((name) => name !== "may").join("|")})\b\.?,?\s+\d{4}\b`, "i");
const MONTH_AND_YEAR_MAY = /\bMay\b,?\s+\d{4}\b/;
function monthAndYearIn(sentence: string): string | null {
  const found = [MONTH_AND_YEAR_OTHER.exec(sentence), MONTH_AND_YEAR_MAY.exec(sentence)].filter((match): match is RegExpExecArray => Boolean(match));
  return found.sort((a, b) => a.index - b.index)[0]?.[0] ?? null;
}

/** The one full day (with its year) an answer's words give, as YYYY-MM-DD, or null: a day with no year is asked, never guessed. */
export function fullDayIn(text: string): string | null {
  const worded = firstWordedDate(text);
  return worded ? parseUserDate(worded.source) : null;
}
