import type { StagePathway } from "./stageMap";
import { sentences } from "../sentences";

/**
 * The step this user most likely means, from the stage they confirmed and the
 * side they are on. A SUGGESTION: it is pre-selected and its answer shown, and
 * the list stays open for them to pick another (CLAUDE.md section 4).
 *
 * Page walkthrough, 2026-10-04: a served Small Claims defendant confirmed "I
 * was served and need to respond" and still saw nothing about the time to
 * defend, because this panel showed nothing until they found the right
 * question in a list that opened with plaintiff and injury-notice questions.
 *
 * Small Claims only, where the stage answers are published; "" means no
 * suggestion, and the panel waits for the user to choose, as before.
 */
/**
 * The step the person's own words name, when they name one the stage alone
 * cannot tell apart. Walkthrough, 2026-10-08: a defendant whose story said "I
 * have been noted in default" was suggested the ordinary defence step (and
 * asked to find "noted in default" in a list); a father whose story asked to
 * change his final support order was suggested a motion for a temporary
 * order; a respondent with a case conference got the settlement conference.
 * Only phrases that name a procedural event count -- never a guess about the
 * case -- and the result is still only a suggestion.
 */
export function stepNamedInStory(courtPath: StagePathway, responding: boolean, story: string): string {
  const text = story.toLowerCase().replace(/\s+/g, " ");
  if (!text.trim()) return "";
  const notedInDefault = /\bnoted (?:me |us |him |her |them |the defendant )?in default\b/.test(text);
  // A default judgment that has happened, not one the person fears.
  const defaultJudgment =
    /\bdefault judg(?:e)?ment\b[^.]{0,30}\b(?:signed|entered|obtained|granted|issued|against (?:me|us))\b/.test(text) ||
    /\b(?:got|obtained|has|have|signed) (?:a )?default judg(?:e)?ment\b/.test(text);
  // The other side's claim back against the person (held-back walkthrough,
  // 2026-10-09: "now i got served with something called a defendants claim"
  // and "served me with a statement of defence and counterclaim" were both
  // left to find their step in a list).
  const servedWithClaimBack = /\b(?:defendant'?s claim|counter-?claim|suing me back|sued me back)\b/.test(text);
  const crossclaim = /\bcross-?claim\b/.test(text);
  const thirdPartyClaim = /\bthird[- ]party claim\b/.test(text);
  if (courtPath === "small-claims") {
    if (!responding && servedWithClaimBack) return "plaintiff:served-with-defendants-claim";
    if (responding && defaultJudgment) return "defendant:default-judgment-against-me";
    if (responding && notedInDefault) return "defendant:noted-in-default";
    if (!responding && notedInDefault) return "plaintiff:defendant-noted-in-default";
    return "";
  }
  if (courtPath === "civil") {
    if (responding && defaultJudgment) return "civil:defendant:default-judgment-against-me";
    if (responding && notedInDefault) return "civil:defendant:noted-in-default";
    if (!responding && notedInDefault) return "civil:plaintiff:defendant-noted-in-default";
    if (/\bsummary judg(?:e)?ment\b/.test(text)) return "civil:both:summary-judgment-motion";
    if (!responding && servedWithClaimBack) return "civil:plaintiff:served-with-counterclaim";
    if (responding && crossclaim) return "civil:defendant:served-with-crossclaim";
    if (responding && thirdPartyClaim) return "civil:defendant:served-with-third-party-claim";
    return "";
  }
  // Family.
  // 2026-10-13, walkthrough: "i pay 900 a month child support from a court
  // order in 2022 ... how do i get it lowered" was sent to "bringing a motion"
  // (Form 14): "lowered" and "it" were not caught. An existing order plus a
  // wish to change it, anywhere in the story, is a motion to change -- unless
  // the order is a temporary one, which a motion to change does not cover.
  const hasOrder = /\b(?:court order|support order|final order|custody order|parenting order|order (?:from|in|made in) (?:19|20)\d\d|(?:19|20)\d\d order|ordered (?:me )?to pay)\b/.test(text);
  const wantsChange = /\b(?:lower(?:ed|ing)?|reduc(?:e|ed|ing)|chang(?:e|ed|ing)|var(?:y|ied)|increas(?:e|ed|ing)|adjust(?:ed|ing)?)\b/.test(text);
  const changeFinal =
    /\bmotion to change\b/.test(text) ||
    /\b(?:change|vary|lower|reduce|increase)\b[^.]{0,40}\b(?:final |support |child support |spousal support |parenting |custody )*order\b/.test(text) ||
    (hasOrder &&
      wantsChange &&
      !/\btemporary order\b/.test(text) &&
      !/\b(?:no|not a|never had a|without a|don'?t have a|do not have a)\s+(?:court |support |custody |parenting )?order\b/.test(text));
  if (changeFinal) return /\bserved\b[^.]{0,40}\bmotion to change\b/.test(text) ? "family:both:served-with-motion-to-change" : "family:both:asking-to-change-final-order";
  if (/\btrial management conference\b/.test(text)) return "family:both:trial-management-conference-scheduled";
  if (/\bsettlement conference\b/.test(text)) return "family:both:settlement-conference-scheduled";
  if (/\bcase conference\b/.test(text)) return "family:both:case-conference-scheduled";
  return "";
}

/**
 * The step the person's own words name (stepNamedInStory), with the sentence of theirs that names it ("" when the words
 * that decide it span sentences). Small Claims page 2 falls back to it when the case reader's AI reading names no step:
 * the same story, read the same way by the AI, named "noted in default" 5 times in 5, then 0 in 4, then 2 in 4 (story 11,
 * 3 and 4 Dec 2026), so a step the story names in words never rests on the model alone.
 */
export function stepAndQuoteNamedInStory(courtPath: StagePathway, responding: boolean, story: string): { step: string; quote: string } {
  const step = stepNamedInStory(courtPath, responding, story);
  if (!step) return { step: "", quote: "" };
  const quote = sentences(story).map((sentence) => sentence.trim()).find((sentence) => stepNamedInStory(courtPath, responding, sentence) === step) ?? "";
  return { step, quote };
}

export function suggestedStageFor(
  courtPath: StagePathway,
  confirmedStage: string | null,
  responding: boolean,
  /** The person's own words; a procedural event they name decides the step (stepNamedInStory). */
  story = "",
): string {
  const named = stepNamedInStory(courtPath, responding, story);
  if (named) return named;
  /*
   * Civil and family were left to choose for themselves until 2026-10-06,
   * because their steps had no written answers. Every step now shows at least
   * its deadlines and rules (stageRules.ts), so each court suggests the step
   * its confirmed stage points to, the same way Small Claims does.
   */
  if (courtPath === "civil") {
    switch (confirmedStage) {
      case "starting-case":
        return responding ? "civil:defendant:served-defence-period-running" : "civil:plaintiff:claim-drafted-not-issued";
      case "responding":
        return "civil:defendant:served-defence-period-running";
      case "conference":
        return "civil:both:pretrial-scheduled";
      case "motion":
        return "civil:both:motion-scheduled";
      case "trial":
        return "civil:both:trial-date-set";
      case "enforcement":
        return responding ? "civil:defendant:judgment-being-enforced" : "civil:plaintiff:judgment-unpaid";
      default:
        return "";
    }
  }
  if (courtPath === "family") {
    switch (confirmedStage) {
      case "starting-case":
        return responding ? "family:respondent:served-time-to-answer-running" : "family:before-filing:deciding-where-to-start";
      case "responding":
        return "family:respondent:served-time-to-answer-running";
      case "conference":
        return "family:both:case-conference-scheduled";
      case "motion":
        return responding ? "family:both:responding-to-a-motion" : "family:both:bringing-a-motion";
      // Urgent: the motion step, whose answer sets out the urgent route (no
      // wait for a case conference where the court finds urgency or
      // hardship, r. 14). It suggested no step at all before (free finish
      // line, 2026-10-12: an applicant who feels unsafe got an empty card).
      case "urgent":
        return responding ? "family:both:responding-to-a-motion" : "family:both:bringing-a-motion";
      case "trial":
        return "family:both:trial-scheduled";
      case "enforcement":
        return "family:both:support-order-not-paid";
      default:
        return "";
    }
  }
  const side = responding ? "defendant" : "plaintiff";
  switch (confirmedStage) {
    case "responding":
      return "defendant:served-defence-period-running";
    case "starting-case":
      return responding ? "defendant:served-defence-period-running" : "plaintiff:claim-drafted-not-filed";
    case "conference":
      return `${side}:awaiting-settlement-conference`;
    case "trial":
      return `${side}:trial-date-set`;
    case "enforcement":
      return responding ? "defendant:judgment-against-me" : "plaintiff:judgment-in-my-favour-unpaid";
    default:
      return "";
  }
}

