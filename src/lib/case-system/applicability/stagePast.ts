/**
 * ONCE A STEP IS PAST, ITS HELP IS HIDDEN (round of 10 Dec 2026, Part 3.2).
 *
 * T2 had filed her defence (step `defendant:defence-filed`) and page 2 still showed the 20 days to respond, being noted
 * in default, papers that did not reach her (r. 8.10) and proposing terms of payment in the Defence (r. 9.03). Each of
 * those catalogue items is about one step's own business, and that step was behind her.
 *
 * Here, beside the generated conditions (so the catalogue and its legal wording are never changed), each such item
 * names its own steps: the stage-map steps it is help for. An item is past when the person's step can be reached from
 * its own steps through the stage sequence's moves (stageSequence.ts movesFrom) and is not one of them. With no step
 * known, or a step the sequence does not reach from the item's steps, the item shows as before.
 *
 * Which items: a survey of every Small Claims item whose words name the 20 days, noting in default, r. 8.10, r. 9.03,
 * default judgment or setting aside (141 items, 26 distinct statements). Only items whose whole subject is the step's
 * business are listed; the r. 9.01 / r. 9.02 sentences that open a substantive defence (105 items) are not step help.
 * The list is in docs/status/places/fix-stage-past-help-hidden.md with the survey. Checked by test:catalogue-conditions.
 */
import { movesFrom } from "../stage-map/stageSequence";
import { itemKey, type ItemKey } from "./catalogueConditions";

/** The person sued, before their Defence is filed: the 20 days running, or run out and not yet noted in default. */
const BEFORE_DEFENCE = ["defendant:served-defence-period-running", "defendant:defence-period-expired-not-yet-noted"] as const;
/** Rule 8.10 is raised on a motion to set aside the consequences of default or for more time: before the Defence, and once noted in default or a default judgment is signed. */
const PAPERS_DID_NOT_REACH_YOU = [...BEFORE_DEFENCE, "defendant:noted-in-default", "defendant:default-judgment-against-me"] as const;

const note = (claimTypeId: string, index: number): ItemKey => itemKey(claimTypeId, "note", index);

/** Each step-bound item's own steps. */
export const ITEM_STEPS: Readonly<Partial<Record<ItemKey, readonly string[]>>> = {
  // The time to respond and what happens if nothing is filed; when service is counted (the 20 days run from it).
  [itemKey("sc-defence-served-and-confused", "element", "time-to-respond-confused")]: BEFORE_DEFENCE,
  [itemKey("sc-defence-served-and-confused", "element", "when-service-counted-confused")]: BEFORE_DEFENCE,
  // Proposing terms of payment is done in the Defence (r. 9.03 (1)).
  [itemKey("sc-defence-served-and-confused", "consideration", "agree-and-want-to-pay-confused")]: BEFORE_DEFENCE,
  [itemKey("sc-defence-sued-for-more-than-owed", "element", "admit-part-propose-terms-more")]: BEFORE_DEFENCE,
  [itemKey("sc-defence-sued-by-a-bank-or-lender", "consideration", "admit-part-and-propose-payments")]: BEFORE_DEFENCE,
  // Rule 8.10: the papers did not come to the person's notice in time.
  [itemKey("sc-defence-served-and-confused", "consideration", "papers-never-reached-you-confused")]: PAPERS_DID_NOT_REACH_YOU,
  [itemKey("sc-defence-default-judgment-against-you", "element", "papers-did-not-reach-you-default")]: PAPERS_DID_NOT_REACH_YOU,
  // The Superior Court of Justice's "the Defence is filed ... within 20 calendar days from the date the claim was served".
  [note("sc-defence-served-and-confused", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-sued-for-something-you-did-not-do", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-sued-for-more-than-owed", 0)]: BEFORE_DEFENCE,
  // Ontario's guide to replying to a claim: "if you ignore the claim ...".
  [note("sc-defence-sued-by-a-collection-agency", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-sued-by-a-bank-or-lender", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-debt-already-paid-or-not-yours", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-sued-as-guarantor", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-sued-by-an-insurer", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-sued-as-parent-owner-or-employer", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-sued-by-a-contractor", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-sued-by-a-former-partner", 0)]: BEFORE_DEFENCE,
  [note("sc-defence-money-you-say-was-a-gift", 0)]: BEFORE_DEFENCE,
};

/** Whether `stepId` lies past `ownSteps`: reached from them through the stage sequence's moves, and not one of them. */
export function stepIsPast(ownSteps: readonly string[], stepId: string | null | undefined): boolean {
  if (!stepId || ownSteps.includes(stepId)) return false;
  const seen = new Set<string>(ownSteps);
  const queue = [...ownSteps];
  while (queue.length) {
    for (const move of movesFrom(queue.shift() as string)) {
      if (move.to === stepId) return true;
      if (!seen.has(move.to)) { seen.add(move.to); queue.push(move.to); }
    }
  }
  return false;
}

/** Whether this item's step is behind the person (false for an item bound to no step, or with no step known). */
export function itemStepPast(key: ItemKey, stepId: string | null | undefined): boolean {
  const own = ITEM_STEPS[key];
  return Boolean(own) && stepIsPast(own as readonly string[], stepId);
}
