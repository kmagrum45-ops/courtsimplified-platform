/**
 * THE LAW FOR THIS CASE, CHOSEN BY THE AI BY ID AND CHECKED BY RULES (site owner, 2 Dec 2026, combined prompt for Lane A:
 * "The AI picks advice by id from docs/law-map/small-claims.json ... The site displays each entry's exact reviewed words
 * with its source and pinpoint. The AI never writes legal text, and a missing entry is said plainly. Rules code is only a
 * checker. It rejects an AI id not in the law map; a deadline that doesn't match the deadline engine; a form that doesn't
 * match the stage map; a fee not in FEE_LIST").
 *
 * The reading (understanding/understandCase.ts) returns `advice`: ids from the list it is given (adviceCatalogue below).
 * Nothing the model writes is shown: page 2 shows each kept entry's `says` (reviewed by a second agent against the saved
 * provision; docs/law-map/README.md), its pinpoint and its official link. Each id is checked here, and every rejected id
 * is kept with its reason (for the run's table, never for the person):
 *   not in the map          an id the Small Claims law map does not hold;
 *   not checked             an entry whose provision is not matched in the saved source, or not reviewed;
 *   procedure               a step, start, motion or enforcement entry: procedure comes only from the stage map
 *                           (CLAUDE.md s. 2a), never a second copy;
 *   no official link        an entry whose source has no official page here (a decision saved only as a file);
 *   deadline                a deadline entry whose rule is not behind a deadline the stage map gives this step (the
 *                           deadline engine counts that one, on the card);
 *   form                    an entry naming a form the stage map's step does not list;
 *   fee                     a fee entry that states an amount (the amount is courtFees.ts's, on the card).
 * Pure. States no law of its own.
 */
import { dollarFiguresIn } from "../format/dollarFigures";
import lawMap from "../../../../docs/law-map/small-claims.json";
import { OFFICIAL_URLS, SOURCE_NAMES, type CorpusSourceId } from "../stage-map/citations";
import { findStage } from "../stage-map/stageMap";
import { practicalFor } from "../../content-library/nextStepPractical";

type MapItem = {
  id: string;
  kind: string;
  title: string;
  says: string;
  source?: { corpusId?: string; pinpoint?: string; expect?: string; decision?: string };
  form?: string;
  review?: { verdict?: string; date?: string; fixed?: string };
};

const ITEMS = (lawMap as { items: MapItem[] }).items;
const BY_ID = new Map(ITEMS.map((item) => [item.id, item]));

/** The most the reading may pick; the rest are dropped. */
export const MAX_ADVICE = 6;
/** Procedure: the stage map's alone (CLAUDE.md s. 2a). */
const PROCEDURE_KINDS = new Set(["step", "start", "motion", "enforcement"]);

export type AdviceLine = { id: string; title: string; says: string; pinpoint: string; sourceName: string; url: string; reviewedOn: string };
export type AdviceRejection = { id: string; why: "not in the map" | "not checked" | "procedure" | "no official link" | "deadline" | "form" | "fee" };
export type AdviceCheck = { kept: AdviceLine[]; rejected: AdviceRejection[] };

const official = (corpusId: string | undefined): corpusId is CorpusSourceId => Boolean(corpusId && corpusId in OFFICIAL_URLS);
/** Reviewed against its provision: an "ok", or a corrected entry (fixed from the source). */
const reviewed = (item: MapItem) => Boolean(item.review && (item.review.verdict === "ok" || item.review.fixed));
/** "r. 9.01 (1)" and "r. 9.01(1)" alike, so one provision cited two ways is the same. */
const pinKey = (pinpoint: string) => pinpoint.replace(/\s+/g, "").toLowerCase();
const samePin = (a: string, b: string) => { const x = pinKey(a), y = pinKey(b); return x === y || x.startsWith(`${y}(`) || y.startsWith(`${x}(`); };
const dollars = (text: string) => dollarFiguresIn(text).map((figure) => figure.value);

/** The entries the reading may choose from: every entry that could pass the first checks, as "id: title". */
export function adviceCatalogue(): string {
  return ITEMS.filter((item) => reviewed(item) && official(item.source?.corpusId) && !PROCEDURE_KINDS.has(item.kind))
    .map((item) => `${item.id}: ${item.title}`)
    .join("\n");
}

/** Whether an id is one the reading may pick at all (the reading's own parser keeps only these). */
export function isAdviceId(id: unknown): id is string {
  return typeof id === "string" && BY_ID.has(id);
}

/** Each id the reading picked, checked; the kept ones carry the entry's own reviewed words, pinpoint and link. */
export function checkedAdvice(ids: readonly string[], step: { stepId: string; responding: boolean }): AdviceCheck {
  const kept: AdviceLine[] = [];
  const rejected: AdviceRejection[] = [];
  const stage = step.stepId ? findStage(step.stepId) : undefined;
  const stepRules = (stage?.deadlines ?? []).map((deadline) => deadline.rule);
  const stepForms = new Set((step.stepId ? practicalFor(step.stepId, "small-claims", "", step.responding, "", "", { sideKnown: true })?.forms ?? [] : []).map((form) => form.number));
  for (const id of [...new Set(ids)].slice(0, MAX_ADVICE)) {
    const item = BY_ID.get(id);
    if (!item) { rejected.push({ id, why: "not in the map" }); continue; }
    if (!reviewed(item) || !item.source?.pinpoint) { rejected.push({ id, why: "not checked" }); continue; }
    if (PROCEDURE_KINDS.has(item.kind)) { rejected.push({ id, why: "procedure" }); continue; }
    const corpusId = item.source.corpusId;
    if (!official(corpusId)) { rejected.push({ id, why: "no official link" }); continue; }
    if (item.kind === "deadline" && !stepRules.some((rule) => rule.sourceId === corpusId && samePin(rule.pinpoint, item.source!.pinpoint!))) { rejected.push({ id, why: "deadline" }); continue; }
    if (item.form && !stepForms.has(item.form)) { rejected.push({ id, why: "form" }); continue; }
    // A fee entry that states an amount is never kept: a fee's amount has one owner, courtFees.ts, picked by the day in
    // Ontario and shown on the step's card (site owner, 28 Dec 2026, Job 1). A law-map entry's own amount would be a copy,
    // and would not say when the fee changes (the January 1, 2027 fees).
    const aboutFees = corpusId === "oreg-332-16-small-claims-fees" || /\bfees?\b/i.test(item.says);
    if (aboutFees && dollars(item.says).length > 0) { rejected.push({ id, why: "fee" }); continue; }
    kept.push({ id, title: item.title, says: item.says, pinpoint: item.source.pinpoint, sourceName: SOURCE_NAMES[corpusId], url: OFFICIAL_URLS[corpusId], reviewedOn: item.review?.fixed ?? item.review?.date ?? "" });
  }
  return { kept, rejected };
}

/**
 * Whether the law block says "The site's checked law list has no entry for your situation yet" (flowCopy.ts LAW_FOR_YOU.none):
 * only when no law at all is shown for the case (the owner's live test of T5, 24 Dec 2026, item 3: it showed under a step
 * card quoting its rules). Law shown: an entry of this list kept, the kind's rules below the block ("The law for this kind of
 * claim"), or a step on the card above, whose rules and sources the card always shows. Pure.
 */
export function showsNoLawEntry(shown: { kept: number; lawBelow: boolean; stepShown: boolean }): boolean {
  return shown.kept === 0 && !shown.lawBelow && !shown.stepShown;
}
