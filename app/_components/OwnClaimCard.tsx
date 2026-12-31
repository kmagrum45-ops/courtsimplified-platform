"use client";

/**
 * THE PERSON BEING SUED'S OWN CLAIM, after their yes (site owner, 1 Dec 2026): its deadline, what the plaintiff pays to
 * answer it, and the step's own practical card (its form, its fee, how to serve it). One card, drawn the same on the case
 * page and the Forms page (page 2 drew it too until the fix list of 22 Dec 2026, items 2 and 3, made page 2 the facts and
 * one button) (site owner, 15 Dec 2026: "Filing a defendant's claim: $108" must show
 * on the case page and the Forms page exactly as on page 2; the two pages drew no own-claim card, so the fee was missing
 * there). What it says comes from one owner, results/ownClaimStep.ts (the step, its deadline and fees from the stage map
 * and nextStepPractical.ts); this file is layout only.
 */
import NextStepPractical, { Source } from "./NextStepPractical";
import { CountedDeadline } from "./CountedFrom";
import { feeLineParts } from "../../src/lib/content-library/courtFees";
import { courtCityOf } from "../../src/lib/case-system/caseFile/courtCity";
import type { CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { ownClaimStep } from "../../src/lib/case-system/results/ownClaimStep";
import { todayInOntario } from "../../src/lib/case-system/dates";
import { OWN_CLAIM_ANSWER_FEE, OWN_CLAIM_CARD_HEADING, OWN_CLAIM_CHECK_WITH_COURT, OWN_CLAIM_DEADLINE_PASSED, OWN_CLAIM_PARTY_UNNAMED } from "../../src/lib/case-system/copy/flowCopy";
import { ownClaimAgainstOf } from "../../src/lib/case-system/parties/ownClaimParty";

export default function OwnClaimCard({ record, shownStepId = null, city = "", alsoLeaveOut = [], className = "rounded-2xl border border-[#d8e6df] bg-white p-4" }: {
  record: CaseFile | null | undefined;
  /** The step the page's main card shows: when it is the own claim's step, this card is not drawn (that card says it). */
  shownStepId?: string | null;
  /** The person's city, as the page's main card is given it. */
  city?: string;
  /** What the page already lists elsewhere (practicalKeys, e.g. "form:small-claims-10A" on the Forms tab, whose form lines list
   *  each form once; fix list of 22 Dec 2026, item 3): left out of the card, so nothing is said twice. */
  alsoLeaveOut?: readonly string[];
  className?: string;
}) {
  const ownClaim = ownClaimStep(record, todayInOntario(), shownStepId, city);
  if (!ownClaim) return null;
  // Whom the claim is against (round of 15 Dec 2026, E7): named in the defence line, and its kind picks the service lines
  // (r. 10.02: served "on every person against whom it is made"; a company, the corporation lines).
  const against = ownClaimAgainstOf(record);
  return (
    <section data-testid="results-own-claim" data-step={ownClaim.stepId} className={className}>
      <h3 className="font-bold text-[#10231f]">{OWN_CLAIM_CARD_HEADING}</h3>
      {/* The one deadline line, with its "Counted from" line (site owner, 31 Dec 2026): the own claim's deadline is on no other card. */}
      <CountedDeadline as="p" testId="own-claim-deadline" date={ownClaim.deadline.date} found={ownClaim.deadline.countedFrom} className="mt-2 text-sm text-[#16302b]">{ownClaim.deadline.words}</CountedDeadline>
      {ownClaim.deadline.leave ? <p data-testid="own-claim-leave" className="mt-1 text-sm text-[#8a4b12]">{OWN_CLAIM_DEADLINE_PASSED} {ownClaim.deadline.leave}</p> : null}
      <Source cite={ownClaim.deadline.rule} />
      {ownClaim.answerFee ? (
        // What the party the claim is against pays to answer it: another step's fee, not the case's (fix/own-claim-card-tags).
        <div data-testid="own-claim-answer-fee" data-other-step="fee" data-fee="sc-defence" className="mt-2 text-sm text-[#16302b]">
          {(() => {
            // The line's parts from the one owner (courtFees.ts feeLineParts), under this card's own label.
            const line = feeLineParts(ownClaim.answerFee.fee, OWN_CLAIM_ANSWER_FEE.replace("{party}", against?.name || OWN_CLAIM_PARTY_UNNAMED).replace("{form}", ownClaim.answerFee.form));
            return `${line.label}${line.amount}${line.end}${line.change ? ` ${line.change}` : ""}`;
          })()}
          <Source cite={ownClaim.answerFee.rule} />
          <Source cite={ownClaim.answerFee.fee.cite} />
        </div>
      ) : null}
      <p data-testid="own-claim-check-with-court" className="mt-1 text-sm text-[#16302b]">{OWN_CLAIM_CHECK_WITH_COURT}</p>
      {/* The form, its fee and how to serve it: the stage's own practical card (nextStepPractical.ts), the same as every step's. */}
      <NextStepPractical stepId={ownClaim.stepId} court="small-claims" city={city} courtCity={courtCityOf(record)} responding sideKnown leaveOut={[...ownClaim.leaveOut, ...alsoLeaveOut]} otherStep served={against?.served ?? null} />
    </section>
  );
}
