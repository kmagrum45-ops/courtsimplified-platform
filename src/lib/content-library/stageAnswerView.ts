/**
 * The only way a stage answer reaches a user.
 *
 * *** WHY THERE IS EXACTLY ONE DOOR ***
 *
 * The audit that started this work found the output guard had two call sites
 * while the report described it as "the load-bearing control". A control that
 * everything is supposed to pass through, and that most things do not, is not
 * a control.
 *
 * So there is one function. It reads from the published library, refuses
 * anything not in it, passes every section through the guard, and returns a
 * structure a component renders without deciding anything. A renderer that
 * wants to show a stage answer has nowhere else to get one.
 *
 * *** WHAT IT REFUSES, AND WHY IT FAILS QUIET ***
 *
 *   a stage with no published block   -> nothing, and the caller shows UNKNOWN
 *   a block the guard rejects         -> that section is dropped
 *   every section dropped             -> nothing
 *
 * It returns rather than throws, because a blocked string on a render path
 * should leave a gap, not a stack trace in the middle of somebody's case. The
 * failure mode has to be "we showed less", never "the page broke" — which is
 * also why a dropped section is logged loudly to the console where we see it
 * and the user does not.
 */

import { assertApprovedUserContent } from "./outputGuard";
import { publishedBlockFor, PUBLISHED_RELEASE } from "./publishedLibrary";
import VERDICT_SOURCES from "./published/verdictSources.generated.json";
import { fillSlots, slotsUsed, type StageAnswer } from "./stageAnswers";
import { sourceDisplayFor } from "./sourceDisplay";
import { sentenceRulesIn } from "./sentenceRules";
import type { RuleCitation } from "../case-system/stage-map/citations";
import { findStage, isSpecialStage } from "../case-system/stage-map/stageMap";
import { stageRulesText } from "./stageRules";
import { SCOPE_CONFIDENCE_FLOOR } from "../case-system/stage-map/resolveCasePosition";
import type { CaseDates } from "../case-system/deadlines/deadlineEvents";
import type { ComputedDeadline } from "./computedDeadline";
import { countedDeadlineProse, countedDeadlinesOf } from "../case-system/caseFile/stepDeadlines";
import { isLimitationDeadline } from "./periodWords";
import { periodOpening } from "./stageAnswers";
import { LIMITATION_NOT_COUNTED } from "../case-system/copy/caseWords";
import type { StageDeadline } from "../case-system/stage-map/stageMap";

/**
 * THE TWO-YEAR LIMITATION IN THE FULL ANSWER, ONE SENTENCE (site owner's fix list of 22 Dec 2026, item 4: "Delete "2 years
 * after the day the claim was discovered"; every place shows the counted date from the one owner or links to it"). The
 * "Your deadline" section's limitation paragraph opens "You have 2 years after the day the claim was discovered. The last
 * day is the anniversary of that day ..." (renderDeadlineSection, via periodOpening). That opening is replaced here by the
 * deadline's name and, not counted, the owner's sentence (periodWords.ts, the card and page 2 say the same); counted, the
 * engine's sentence (presumed from the day it happened) follows under "How that was counted". The verified exceptions
 * after the opening are kept word for word. The published text itself is not edited: its promotion gate pins it to
 * renderDeadlineSection.
 */
export function withOneLimitationSentence(text: string, deadlines: readonly StageDeadline[], computed: readonly Pick<ComputedDeadline, "deadlineId">[]): string {
  return deadlines
    .filter((deadline) => isLimitationDeadline(deadline.id) && deadline.length.count > 0 && deadline.direction !== "before")
    .reduce((out, deadline) => {
      const opening = periodOpening(deadline);
      if (!out.includes(opening)) return out;
      const counted = computed.some((item) => item.deadlineId === deadline.id);
      return out.replace(opening, counted ? `${deadline.what}.` : `${deadline.what}. ${LIMITATION_NOT_COUNTED}`);
    }, text);
}

export type RenderedSection = {
  heading: string;
  text: string;
  /** "Your deadline" only: the counted days' sentences at the end of `text` (countedDeadlineProse), and the deadlines they
   *  count. The page leaves them out where the next-step card above shows every one of those deadlines with its "Counted
   *  from" line, so a deadline is shown once (site owner, 31 Dec 2026). */
  countedProse?: string;
  countedIds?: string[];
};

export type RenderedSource = {
  name: string;
  pinpoint: string;
  url: string;
  /** The day the source's text was saved and checked (CLAUDE.md s. 2), YYYY-MM-DD. */
  checkedOn: string;
};

export type RenderedStageAnswer = {
  stageId: string;
  /** The question this answers, shown as the heading. */
  question: string;
  sections: RenderedSection[];
  sources: RenderedSource[];
  /**
   * Shown to the user. `no-source` blocks are honest about being incomplete,
   * and hiding that would defeat the point of having the status.
   */
  status: "verified-draft" | "no-source" | "approved" | "rules-only";
  /**
   * The dates that could be computed, structured, with the provision behind
   * each step.
   *
   * The same content is already in the deadline section as prose, because a
   * caller that renders only `sections` must not silently lose the date. This
   * is here so a renderer can show the working as a list with a link to each
   * rule instead of a paragraph — the difference between "here is your date"
   * and "here is your date and here is how to check it".
   */
  computed: ComputedDeadline[];
  /**
   * The rule itself beside a sentence proved from a guide (sentenceRules.ts,
   * walkthrough run 38525903567, SJ), each rule with its source and checked
   * date. Its sources are in `sources` too.
   */
  sentenceRules: { sentence: string; rules: (RuleCitation & RenderedSource)[] }[];
  /** Provenance, for the footer a regulator or a curious user can read. */
  release: { runId: string; promotedAt: string };
};

const HEADINGS: Array<[keyof StageAnswer, string]> = [
  ["whatsHappening", "Where things stand"],
  ["whatToDoNext", "What to do next"],
  ["yourDeadline", "Your deadline"],
  ["whatHappensAfter", "What happens after"],
];

/**
 * Renders the published answer for a stage, or null if there is not one.
 *
 * `facts` fills the typed slots in a verified template. Filling is done by
 * CODE, after the template has passed the guard — never before, and never by
 * a model. A guard that checked a filled sentence would be approving one
 * user's sentence and no other.
 */
/**
 * What the scope classifier concluded, for the stages that require it.
 *
 * `null` means no scope call was made — which is itself a refusal for any stage
 * carrying `requiresAffirmativeScope`. A caller that cannot say whether the
 * matter is in scope has not established that it is.
 */
export type ScopeVerdict = {
  primaryPath: string;
  confidence: number;
} | null;

/**
 * Why a block was refused, when it was.
 *
 * Returned rather than logged-and-dropped, because two of these refusals have
 * something the reader should be given INSTEAD — a question, and a more general
 * block — and a render door that only says "no" cannot offer either.
 */
export type RenderRefusal =
  | { reason: "not-published" }
  | { reason: "unservable-status"; status: string }
  | { reason: "scope-not-established"; scope: ScopeVerdict }
  | {
      reason: "fact-not-confirmed";
      /** Asked verbatim. From the stage map, never model-written. */
      question: string;
      /** The block to show meanwhile, where the stage records one. */
      generalAlternative: string | null;
    };

export type RenderOutcome =
  | { kind: "rendered"; answer: RenderedStageAnswer }
  | { kind: "refused"; refusal: RenderRefusal };

/**
 * The refusing version of `renderStageAnswer`, for callers that can act on WHY.
 *
 * *** THE TWO GATES THAT LIVE HERE AND NOT IN THE CALLER ***
 *
 * Both were put at the render door on purpose: this is the only way a stage
 * answer reaches a user, so a gate here holds for every caller — the route, the
 * chat, the eval, and whatever is added next. A gate in the route would have to
 * be remembered in the chat.
 *
 * 1. THE FORUM GATE. A stage marked `requiresAffirmativeScope` renders only where
 *    the classifier affirmatively said "small-claims". Not "did not say
 *    out-of-scope" — said it. See the field's comment in stageMap.ts for why this
 *    is per-stage: the criminal-complaint story came back as "civil", which is
 *    affirmative, while the municipal-notice story came back "unknown" and must
 *    still reach its block.
 *
 * 2. THE HIGH-STAKES AMBIGUITY RULE. A stage marked `requiresConfirmedFact`
 *    renders only where that fact came FROM THE USER. The model may not supply
 *    it. Asked about "a city sidewalk" the chat returned the City of Toronto
 *    block, and s. 42 (6) names the Toronto city clerk while every other
 *    municipality is s. 44 (10) and a different clerk.
 */
export function renderStageAnswerOrRefuse(
  stageId: string,
  facts: Record<string, string> = {},
  dates: CaseDates = {},
  scope: ScopeVerdict = null,
): RenderOutcome {
  const stage = findStage(stageId);

  if (stage?.requiresAffirmativeScope) {
    // The court whose procedure the block describes must be the court the case
    // is in: Small Claims guidance for a Small Claims case, civil for civil,
    // family for family (2026-10-01, when the civil and family maps arrived).
    const established =
      scope !== null &&
      scope.primaryPath === (stage.pathway ?? "small-claims") &&
      scope.confidence >= SCOPE_CONFIDENCE_FLOOR;

    if (!established) {
      console.error(
        `[stageAnswerView] refused ${stageId}: scope not established ` +
          `(${scope ? `${scope.primaryPath} @ ${scope.confidence}` : "no scope call"})`,
      );
      return { kind: "refused", refusal: { reason: "scope-not-established", scope } };
    }
  }

  const required = stage?.requiresConfirmedFact;
  if (required && !facts[required.key]) {
    console.error(`[stageAnswerView] refused ${stageId}: "${required.key}" not confirmed`);
    return {
      kind: "refused",
      refusal: {
        reason: "fact-not-confirmed",
        question: required.question,
        generalAlternative: required.generalAlternative ?? null,
      },
    };
  }

  const answer = renderPublishedBlock(stageId, facts, dates);
  return answer
    ? { kind: "rendered", answer }
    : { kind: "refused", refusal: { reason: "not-published" } };
}

/**
 * Renders the published answer for a stage, or null if there is not one.
 *
 * The convenience wrapper over `renderStageAnswerOrRefuse`. Passes the scope
 * verdict through, so the forum gate applies to this door too — a caller cannot
 * evade it by choosing the simpler function.
 */
export function renderStageAnswer(
  stageId: string,
  facts: Record<string, string> = {},
  dates: CaseDates = {},
  scope: ScopeVerdict = null,
): RenderedStageAnswer | null {
  const outcome = renderStageAnswerOrRefuse(stageId, facts, dates, scope);
  return outcome.kind === "rendered" ? outcome.answer : null;
}

function renderPublishedBlock(
  stageId: string,
  facts: Record<string, string>,
  dates: CaseDates,
): RenderedStageAnswer | null {
  const block = publishedBlockFor(stageId);
  if (!block) return null;

  const status = block.verification.status;
  if (status !== "verified-draft" && status !== "no-source" && status !== ("approved" as string)) {
    // needs-human and draft are not servable. Reaching here means something
    // promoted a block it should not have; refuse rather than trust it.
    console.error(`[stageAnswerView] refused a "${status}" block for ${stageId}`);
    return null;
  }

  /*
   * What can be computed from the dates we were given, before any section is
   * built, so the deadline section can carry it and the structured form can go
   * back with the answer.
   *
   * `findStage` rather than the block: the deadlines are stage-map data, hand
   * authored, every quote checked by test:stage-map. The block's deadline text
   * is rendered FROM that data, so reading the periods back out of the prose
   * would be parsing our own output.
   */
  const stage = findStage(stageId);
  // The one count (stepDeadlines.ts countedDeadlinesOf, site owner 31 Dec 2026).
  const counted = stage
    ? countedDeadlinesOf(
        // The court's own timetable is not a date the reader must meet, so it
        // gets no "the last day for this is" sentence (2026-10-01 audit).
        stage.deadlines.filter((deadline) => deadline.actor !== "court"),
        dates,
        `stageAnswerView:${stageId}`,
      )
    : [];
  const computed = counted.map((entry) => entry.computed);

  const sections: RenderedSection[] = [];

  for (const [field, heading] of HEADINGS) {
    const raw = block[field];
    if (typeof raw !== "string" || !raw) continue;

    // GUARD THE TEMPLATE, THEN FILL. Never the other way round.
    const approved = assertApprovedUserContent(raw, `stageAnswerView:${stageId}:${String(field)}`);
    if (!approved) continue;

    const needed = slotsUsed(approved);
    if (needed.some((slot) => !facts[slot])) {
      /*
       * A template whose values are missing is dropped, not rendered with a
       * hole. "Serve the claim by {date}" with no date is worse than silence:
       * it looks like guidance and tells the reader nothing.
       */
      console.error(
        `[stageAnswerView] dropped ${stageId}:${String(field)} — no value for ${needed
          .filter((slot) => !facts[slot])
          .join(", ")}`,
      );
      continue;
    }

    const slotted = needed.length > 0 ? fillSlots(approved, facts) : approved;
    const filled = field === "yourDeadline" && stage ? withOneLimitationSentence(slotted, stage.deadlines, computed) : slotted;

    /*
     * *** THE COMPUTED DATE GOES HERE, AND NOWHERE ELSE ***
     *
     * The period text above is a published block section. The promotion gate
     * requires it byte-identical to what `renderDeadlineSection` produces from
     * the stage map, which is what stops the most consequential sentence in a
     * block from drifting. So the computed date is APPENDED to it at render
     * time rather than woven into it: the reviewed words are untouched, and
     * what follows them is a set of separately reviewed templates filled with
     * this reader's own dates.
     *
     * Order matters. The period comes first because it is true for everybody
     * and it is what the rule says. The date comes second because it depends on
     * a date the reader gave us, which may be wrong.
     */
    if (field === "yourDeadline" && computed.length > 0) {
      const prose = countedDeadlineProse(counted, `stageAnswerView:${stageId}`);
      sections.push(prose ? { heading, text: `${filled}\n\n${prose}`, countedProse: prose, countedIds: counted.map((entry) => entry.id) } : { heading, text: filled });
      continue;
    }

    sections.push({ heading, text: filled });
  }

  if (sections.length === 0) return null;

  const sentenceRules = sentenceRulesShown(sections);
  return {
    stageId,
    question: block.userQuestion,
    sections,
    sources: withDeadlineSources(
      [
        ...block.citations,
        ...sentenceRules.flatMap((entry) => entry.rules),
        // Any source a sentence was proved from that the generated list could
        // not place in one provision: listed by name, so none goes unshown.
        ...(block.verification.verdicts ?? []).flatMap((verdict) => (verdict.sourceId ? [{ sourceId: verdict.sourceId, pinpoint: "" }] : [])),
      ],
      stageId,
    ),
    status: status as RenderedStageAnswer["status"],
    computed,
    sentenceRules,
    release: { runId: PUBLISHED_RELEASE.runId, promotedAt: PUBLISHED_RELEASE.promotedAt },
  };
}

/**
 * A step's deadlines and rules, for a step with no published answer
 * (stageRules.ts). Called only after `renderStageAnswerOrRefuse` refused with
 * "not-published" -- so the forum gate and the confirmed-fact rule have
 * already passed for this step -- and through the same guard.
 */
/**
 * The answer's own citations, then every provision its deadlines rest on --
 * the rule, its exceptions and how the time is counted -- once each. The
 * deadline prose names the discovery rule and the no-limit exceptions; their
 * sections were missing from the source list (held-back walkthrough,
 * 2026-10-09: "the listed Limitations Act source limited to 's. 4'").
 */
function withDeadlineSources(
  citations: ReadonlyArray<{ sourceId: string; pinpoint: string }>,
  stageId: string,
): RenderedSource[] {
  const stage = findStage(stageId);
  const fromDeadlines = (stage?.deadlines ?? []).flatMap((deadline) => [
    ...(deadline.rule ? [deadline.rule] : []),
    ...(deadline.exceptions ?? []),
    ...(deadline.computation ? [deadline.computation] : []),
  ]);
  const seen = new Set<string>();
  const out: RenderedSource[] = [];
  // The provisions the release proved the answer's other sentences from
  // (scripts/content/buildVerdictSources.ts): the walkthrough flagged "a
  // defendant's claim may be issued within 20 days after your defence is
  // filed" with r. 10.01 missing from the list, though proved from it.
  const fromVerdicts = (VERDICT_SOURCES as Record<string, { sourceId: string; pinpoint: string }[]>)[stageId] ?? [];
  // Walkthrough run 38525903567: this list kept only the stage map's own
  // sources (citations.ts SOURCE_NAMES), so a sentence proved from a Small
  // Claims guide ("guide-after-judgment") showed no source at all. Every
  // source now resolves through the one table, with its checked date
  // (sourceDisplay.ts); test:published-library fails on any cited source
  // that does not.
  // A citation with no pinpoint (a verdict's source) only when its source is not listed already.
  const all = [...citations, ...fromDeadlines, ...fromVerdicts];
  const ordered = [...all.filter((citation) => citation.pinpoint), ...all.filter((citation) => !citation.pinpoint)];
  const sourcesListed = new Set<string>();
  for (const citation of ordered) {
    const key = `${citation.sourceId}|${citation.pinpoint}`;
    const shown = sourceDisplayFor(citation.sourceId);
    if (seen.has(key) || !shown || (!citation.pinpoint && sourcesListed.has(citation.sourceId))) continue;
    seen.add(key);
    sourcesListed.add(citation.sourceId);
    out.push({ name: shown.name, pinpoint: citation.pinpoint, url: shown.url, checkedOn: shown.checkedOn });
  }
  return out;
}

/** The rules beside the rendered sentences that have them (sentenceRules.ts), each with its source and checked date. */
function sentenceRulesShown(sections: RenderedSection[]): RenderedStageAnswer["sentenceRules"] {
  const text = sections.map((section) => section.text).join("\n");
  return sentenceRulesIn(text).map((entry) => ({
    sentence: entry.sentence,
    rules: entry.rules.flatMap((rule) => {
      const shown = sourceDisplayFor(rule.sourceId);
      return shown ? [{ ...rule, name: shown.name, url: shown.url, checkedOn: shown.checkedOn }] : [];
    }),
  }));
}

export function renderStageRulesOnly(stageId: string, dates: CaseDates = {}): RenderedStageAnswer | null {
  const stage = findStage(stageId);
  if (!stage || isSpecialStage(stageId)) return null;
  const text = stageRulesText(stage);
  const context = `stageRulesOnly:${stageId}`;

  const counted = countedDeadlinesOf(
    stage.deadlines.filter((deadline) => deadline.actor !== "court"),
    dates,
    context,
  );
  const computed = counted.map((entry) => entry.computed);

  const sections: RenderedSection[] = [];
  const deadlines = text.deadlines ? assertApprovedUserContent(text.deadlines, `${context}:deadlines`) : null;
  if (deadlines) {
    const prose = counted.length > 0 ? countedDeadlineProse(counted, context) : "";
    const shown = withOneLimitationSentence(deadlines, stage.deadlines, computed);
    sections.push({ heading: "Your deadline", text: prose ? `${shown}\n\n${prose}` : shown });
  }
  const rules = text.rules ? assertApprovedUserContent(text.rules, `${context}:rules`) : null;
  if (rules) sections.push({ heading: "The rules for this step", text: rules });
  const title = assertApprovedUserContent(text.title, `${context}:title`);
  if (sections.length === 0 || !title) return null;

  return {
    stageId,
    question: title,
    sections,
    sources: withDeadlineSources(stage.rules, stageId),
    status: "rules-only",
    computed,
    sentenceRules: [],
    release: { runId: "stage-map", promotedAt: "" },
  };
}
