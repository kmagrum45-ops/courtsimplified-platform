/**
 * THE STEP-TO-STAGE MAP (not stepGroups.ts, which holds sets of steps some help belongs to): every step of the step map belongs to exactly one stage group (site owner, 21 Dec 2026, decision 2:
 * "Build the step-to-stage map from the step map (one place), with a CI check that every step has exactly one stage").
 *
 * "Choose another step" lists the person's own steps first ("Your steps"), then, with the existing toggle, the other side's
 * ("The other side's steps"); within each, by stage in court order. "Offers to settle" and "Motions" are always their own
 * groups. The group names are the owner's (copy/flowCopy.ts STEP_GROUP_NAMES), never spelled here.
 *
 * One table, keyed by step id: a step id written twice does not compile (TS1117), so no step has two groups; test:step-groups
 * checks every step (the special ids "unknown" and "out-of-scope" aside, which are never offered) has one, of its own court,
 * and that no id here is not a step. A step whose group the names do not settle carries "call:" (placed by its time in the
 * case); the owner may move any.
 */
import { ALL_STAGES, isSpecialStage, type CaseStage, type StagePathway } from "./stageMap";

/** The stage groups of each court, in court order (site owner, 21 Dec 2026). */
export const STEP_GROUP_ORDER = {
  "small-claims": ["before-start", "starting", "serving", "defence", "settlement-conference", "trial", "after-judgment", "offers", "motions"],
  family: ["before-start", "starting", "serving", "answering", "case-conference", "settlement-conference", "trial-management-conference", "trial", "after-order", "offers", "motions"],
  civil: ["before-start", "starting", "serving", "defence", "discovery", "mediation", "pretrial", "trial", "after-judgment", "offers", "motions"],
} as const satisfies Record<StagePathway, readonly string[]>;

export type StepGroup = (typeof STEP_GROUP_ORDER)[StagePathway][number];

export const STEP_GROUP_OF: Record<string, StepGroup> = {
  // Small Claims
  "before-filing:deciding-whether-to-sue": "before-start",
  "before-filing:notice-municipality": "before-start",
  "before-filing:notice-toronto": "before-start",
  "before-filing:notice-snow-ice-private": "before-start",
  "before-filing:notice-vehicle-injury": "before-start",
  "before-filing:notice-deadline-missed": "before-start",
  "before-filing:limitation-period-may-have-passed": "before-start",
  "before-filing:claim-exceeds-small-claims-limit": "before-start",
  "plaintiff:claim-drafted-not-filed": "starting",
  "both:filed-in-wrong-place": "starting", // call: found once the claim is filed
  "plaintiff:claim-issued-not-served": "serving",
  "plaintiff:service-attempted-failed": "serving",
  "plaintiff:six-month-service-window-expired": "serving",
  "plaintiff:served-awaiting-defence": "defence",
  "plaintiff:defence-period-expired-no-defence": "defence",
  "plaintiff:defendant-noted-in-default": "defence",
  "plaintiff:assessment-of-damages-needed": "defence",
  "plaintiff:default-judgment-signed": "defence",
  "plaintiff:defence-filed": "defence",
  "plaintiff:served-with-defendants-claim": "defence",
  "plaintiff:defendant-proposed-terms": "defence",
  "defendant:served-defence-period-running": "defence",
  "defendant:defence-period-expired-not-yet-noted": "defence",
  "defendant:noted-in-default": "defence",
  "defendant:default-judgment-against-me": "defence",
  "defendant:defence-filed": "defence",
  "defendant:considering-defendants-claim": "defence",
  "defendant:admitted-and-proposed-terms": "defence",
  "both:amending-a-claim-or-defence": "defence", // call: a claim or defence, changed once filed
  "plaintiff:wants-to-discontinue": "defence", // call: usually once the claim is served or defended
  "plaintiff:action-dismissed-for-delay": "defence", // call: the clerk's dismissal while the claim waits after defence or default
  "plaintiff:court-considering-dismissal": "defence", // call: as above
  "plaintiff:awaiting-settlement-conference": "settlement-conference",
  "plaintiff:settlement-conference-held": "settlement-conference",
  "defendant:awaiting-settlement-conference": "settlement-conference",
  "both:missed-settlement-conference": "settlement-conference",
  "both:trial-management-conference": "trial", // call: Small Claims has no group of its own for it; it comes before the trial
  "plaintiff:trial-date-set": "trial",
  "defendant:trial-date-set": "trial",
  "both:missed-trial": "trial",
  "plaintiff:judgment-in-my-favour-unpaid": "after-judgment",
  "plaintiff:debtor-examination": "after-judgment",
  "defendant:judgment-against-me": "after-judgment",
  "defendant:judgment-being-enforced": "after-judgment",
  "both:offer-to-settle": "offers",
  "both:bringing-a-motion": "motions",
  "both:responding-to-a-motion": "motions",
  "both:motion-to-strike-out": "motions",

  // Civil
  "civil:before-filing:deciding-whether-to-sue": "before-start",
  "civil:before-filing:notice-required-before-suing": "before-start",
  "civil:before-filing:limitation-period-may-have-passed": "before-start",
  "civil:plaintiff:crown-misfeasance-leave-needed": "before-start", // call: leave is asked when the claim is started
  "civil:plaintiff:lien-claimant": "before-start", // call: the lien comes before the lien action
  "civil:defendant:lien-registered-on-title": "before-start", // call: as above, for the owner of the land
  "civil:plaintiff:claim-drafted-not-issued": "starting",
  "civil:plaintiff:certificate-of-pending-litigation": "starting", // call: usually asked for with the claim
  "civil:plaintiff:claim-issued-not-served": "serving",
  "civil:plaintiff:service-attempted-failed": "serving",
  "civil:plaintiff:served-awaiting-defence": "defence",
  "civil:plaintiff:defence-period-expired-no-defence": "defence",
  "civil:plaintiff:defendant-noted-in-default": "defence",
  "civil:plaintiff:defence-received": "defence",
  "civil:plaintiff:served-with-counterclaim": "defence",
  "civil:defendant:served-with-lien-claim": "defence",
  "civil:defendant:served-defence-period-running": "defence",
  "civil:defendant:defence-delivered": "defence",
  "civil:defendant:served-with-third-party-claim": "defence",
  "civil:defendant:served-with-counterclaim-as-new-party": "defence",
  "civil:defendant:served-with-crossclaim": "defence",
  "civil:defendant:defence-period-expired-not-noted": "defence",
  "civil:defendant:noted-in-default": "defence",
  "civil:defendant:default-judgment-against-me": "defence",
  "civil:both:served-with-amended-pleading": "defence", // call: pleadings, changed once delivered
  "civil:both:amending-a-pleading": "defence", // call: as above
  "civil:plaintiff:wants-to-discontinue": "defence", // call: usually once the claim is served or defended
  "civil:defendant:action-discontinued-counterclaim-pending": "defence", // call: as above
  "civil:both:discovery": "discovery",
  "civil:both:served-with-request-to-admit": "discovery",
  "civil:both:simplified-procedure-after-defence": "discovery", // call: what comes after the defence in a simplified action
  "civil:both:mandatory-mediation": "mediation",
  "civil:both:case-management": "mediation", // call: Toronto, Ottawa and Windsor case management, alongside mediation
  "civil:plaintiff:ready-to-set-down": "pretrial", // call: set down for trial comes before the pre-trial conference
  "civil:both:pretrial-scheduled": "pretrial",
  "civil:plaintiff:struck-off-trial-list": "pretrial", // call: struck from the list it was set down on
  "civil:plaintiff:action-dismissed-for-delay": "pretrial", // call: the registrar's dismissal of an action not set down
  "civil:defendant:action-dismissed-counterclaim-pending": "pretrial", // call: as above
  "civil:both:trial-date-set": "trial",
  "civil:both:missed-trial": "trial",
  "civil:both:judgment-given": "after-judgment",
  "civil:plaintiff:judgment-unpaid": "after-judgment",
  "civil:defendant:judgment-being-enforced": "after-judgment",
  "civil:both:appeal-in-progress": "after-judgment", // call: after the judgment, though not enforcement
  "civil:both:offer-to-settle": "offers",
  "civil:both:motion-scheduled": "motions",
  "civil:both:summary-judgment-motion": "motions",
  "civil:both:interlocutory-order-made": "motions",
  "civil:both:motion-to-strike-or-dismiss": "motions",
  "civil:both:asking-for-injunction": "motions",
  "civil:defendant:sued-over-public-expression": "motions", // call: the anti-SLAPP motion
  "civil:defendant:plaintiff-delaying": "motions", // call: the defendant's motion to dismiss for delay
  "civil:both:lawyer-removed-from-record": "motions", // call: a lawyer is removed by a motion

  // Family
  "family:before-filing:deciding-where-to-start": "before-start",
  "family:before-filing:property-claim-time-limit": "before-start",
  "family:both:case-in-wrong-municipality": "before-start", // call: where the case is heard, decided at the start
  "family:applicant:uncontested-or-joint-divorce": "starting", // call: started without an answer
  "family:applicant:amending-own-application": "starting", // call: the application, changed
  "family:applicant:application-filed-not-served": "serving",
  "family:applicant:service-failed": "serving",
  "family:both:served-with-automatic-order": "serving", // call: served with the application
  "family:applicant:served-waiting-for-answer": "answering",
  "family:applicant:no-answer-filed": "answering",
  "family:applicant:answer-received": "answering",
  "family:respondent:served-time-to-answer-running": "answering",
  "family:respondent:answer-time-missed": "answering",
  "family:respondent:answer-filed": "answering",
  "family:respondent:served-with-amended-application": "answering",
  "family:both:withdrawing-a-claim": "answering", // call: an application, answer, reply or motion, withdrawn
  "family:both:case-conference-scheduled": "case-conference",
  "family:both:missed-or-unconfirmed-conference": "case-conference", // call: any conference; the first is the case conference
  "family:both:financial-disclosure-missing": "case-conference", // call: disclosure is exchanged before the conferences
  "family:both:document-disclosure-requested": "case-conference", // call: as above
  "family:both:served-with-request-to-admit": "case-conference", // call: as above
  "family:both:questioning": "case-conference", // call: as above
  "family:both:childrens-lawyer-report": "case-conference", // call: usually asked for at a conference
  "family:both:notice-of-approaching-dismissal": "case-conference", // call: a case with no conference yet
  "family:both:notice-case-may-be-stayed-or-dismissed": "case-conference", // call: as above
  "family:both:settlement-conference-scheduled": "settlement-conference",
  "family:both:trial-management-conference-scheduled": "trial-management-conference",
  "family:both:trial-scheduled": "trial",
  "family:both:binding-judicial-dispute-resolution": "trial", // call: a hearing in place of the trial
  "family:both:final-order-made": "after-order",
  "family:both:support-order-not-paid": "after-order",
  "family:both:asking-to-change-final-order": "after-order",
  "family:both:served-with-motion-to-change": "after-order",
  "family:both:motion-to-change-response-time-missed": "after-order",
  "family:both:served-with-notice-of-default-hearing": "after-order",
  "family:both:served-with-licence-suspension-notice": "after-order",
  "family:both:served-with-notice-of-garnishment": "after-order",
  "family:both:served-with-request-for-financial-statement": "after-order",
  "family:both:served-with-financial-examination-appointment": "after-order",
  "family:both:served-with-contempt-motion": "after-order", // call: enforcing an order
  "family:both:served-with-notice-of-appeal": "after-order", // call: after the order, though not enforcing or changing it
  "family:both:offer-to-settle": "offers",
  "family:both:bringing-a-motion": "motions",
  "family:both:responding-to-a-motion": "motions",
  "family:both:order-made-without-notice": "motions",
  "family:both:responding-to-summary-judgment": "motions",
  "family:both:appealing-temporary-order": "motions", // call: a temporary order is made on a motion
};

/** A step's stage group, or null for a step the map does not hold (test:step-groups keeps that to the special ids). */
export function stepGroupOf(stepId: string): StepGroup | null {
  return STEP_GROUP_OF[stepId] ?? null;
}

/** The steps the person's side takes or meets: their side's, and either side's. A side not yet known reads as starting. */
export function isOwnStep(stage: { side: string }, responding: boolean): boolean {
  const own = responding ? ["defendant", "respondent"] : ["plaintiff", "applicant"];
  return stage.side === "both" || own.includes(stage.side);
}

export type ChooserGroup<T> = { mine: boolean; group: StepGroup; options: T[] };

/**
 * The chooser's groups: the person's own steps by stage in court order, then the other side's, also in court order. Empty
 * groups are left out; every option is in exactly one group.
 */
export function chooserGroupsOf<T extends { id: string; side: string }>(court: StagePathway, options: readonly T[], responding: boolean): ChooserGroup<T>[] {
  const order = STEP_GROUP_ORDER[court] as readonly StepGroup[];
  const groups: ChooserGroup<T>[] = [];
  for (const mine of [true, false]) {
    for (const group of order) {
      const inGroup = options.filter((option) => isOwnStep(option, responding) === mine && stepGroupOf(option.id) === group);
      if (inGroup.length) groups.push({ mine, group, options: inGroup });
    }
  }
  return groups;
}

/** Every step the chooser can offer, per court (the step map's, special ids aside): what test:step-groups walks. */
export function choosableSteps(): CaseStage[] {
  return ALL_STAGES.filter((stage) => !isSpecialStage(stage.id));
}
