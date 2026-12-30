/**
 * WHETHER ONE SMALL CLAIMS CATALOGUE ITEM SHOWS FOR THIS CASE (site owner, 27 Nov 2026, step 2): its condition (the
 * generated entry, or the default rule: its own claim type) read against the case record. Hidden by default; a fact the
 * record does not hold yet comes back as `ask`, for the one asker to ask once. Used by the new results step (step 3).
 *
 * An item about one step's own business is hidden once the person's step is past it, asking nothing (round of 10 Dec
 * 2026, Part 3.2; stagePast.ts). With no step known it shows as before. An item the person's own answer rules out is hidden
 * too (cpaQuestions.ts ruledOutByAnswers; the owner's Chrome test of 28 Dec 2026, item B). An "If ..." item describing a
 * specific event the story must state is hidden until the person's own "I have this" (eventItems.ts; decision 1, 29 Dec 2026).
 */
import type { CaseFile } from "../caseFile/caseFile";
import { defaultCondition, itemKey, verdictOf, type ApplicabilityAnswers, type ItemCondition, type Verdict } from "./catalogueConditions";
import { GENERATED_CONDITIONS } from "./catalogueConditions.generated";
import { itemStepPast } from "./stagePast";
import { ruledOutByAnswers } from "../caseFile/cpaQuestions";
import { isEventItem } from "./eventItems";

/** The person's own "I have this" on the item (pressed, or a document they linked to it): the element map's "provided". */
const personSaidSo = (record: CaseFile | null, idOrIndex: string | number): boolean =>
  (record?.elementStates?.[String(idOrIndex)] as { state?: string } | undefined)?.state === "provided";

export function conditionFor(claimTypeId: string, list: "element" | "consideration" | "note", idOrIndex: string | number): ItemCondition {
  return GENERATED_CONDITIONS[itemKey(claimTypeId, list, idOrIndex)] ?? defaultCondition(claimTypeId);
}

export function itemApplies(record: CaseFile | null, claimTypeId: string, list: "element" | "consideration" | "note", idOrIndex: string | number, answers: ApplicabilityAnswers = {}, stepId: string | null = null): Verdict {
  if (itemStepPast(itemKey(claimTypeId, list, idOrIndex), stepId)) return { shows: false, ask: [] };
  // An item the person's own answer rules out is hidden, asking nothing (item B of 28 Dec 2026; cpaQuestions.ts).
  if (ruledOutByAnswers(record, claimTypeId, list, idOrIndex)) return { shows: false, ask: [] };
  // An "If ..." item that describes a specific event the story must state is hidden, asking nothing, until the person's own
  // "I have this" or a document they linked to it (site owner, 29 Dec 2026, decision 1; eventItems.ts).
  if (isEventItem(itemKey(claimTypeId, list, idOrIndex)) && !personSaidSo(record, idOrIndex)) return { shows: false, ask: [] };
  return verdictOf(conditionFor(claimTypeId, list, idOrIndex), record, answers);
}
