/**
 * THE ONE BUILDER OF WHAT AN AI CALL IS TOLD ABOUT THE CASE (owner's Round 20, rule R5, 7 Dec 2026).
 *
 * Every AI call gets its case facts from here, built from the case record (the case file), never from a screen's state, never from
 * words of its own. One module per fact (side.ts, dates.ts, step.ts, otherParty.ts, amount.ts, courtOffice.ts, kindOfClaim.ts, form.ts,
 * fee.ts), each reading its value from the fact's ONE owner; this index only assembles them. A fact's job (Job 4a) fills its module and
 * flips its CARRIES flag, so "facts the builder carries" (printed by npm run test:ai-context) counts how many of the nine the AI is given
 * from the same owner as the pages. The AI only proposes: what it says about a fact is a suggestion with its source until the person
 * confirms it (CLAUDE.md s. 4); every call is name-protected and sent with store:false (openaiClient.ts).
 */
import type { CaseFile } from "../caseFile";
import { CARRIES as SIDE, sideForAi, type SideForAi } from "./side";
import { CARRIES as DATES, datesForAi, type DatesForAi } from "./dates";
import { CARRIES as STEP, stepForAi, type StepForAi } from "./step";
import { CARRIES as OTHER_PARTY, otherPartyForAi, type OtherPartyForAi } from "./otherParty";
import { CARRIES as AMOUNT, amountForAi, type AmountForAi } from "./amount";
import { CARRIES as COURT_OFFICE, courtOfficeForAi, type CourtOfficeForAi } from "./courtOffice";
import { CARRIES as KIND_OF_CLAIM, kindOfClaimForAi, type KindOfClaimForAi } from "./kindOfClaim";
import { CARRIES as FORM, formForAi, type FormForAi } from "./form";
import { CARRIES as FEE, feeForAi, type FeeForAi } from "./fee";
import { storyForAi } from "./story";

/** The nine facts, in the owner's order, each with whether its module returns the value read from the fact's owner. */
export const BUILDER_FACTS = [
  { fact: "side", carries: SIDE },
  { fact: "dates", carries: DATES },
  { fact: "step", carries: STEP },
  { fact: "other party", carries: OTHER_PARTY },
  { fact: "court office", carries: COURT_OFFICE },
  { fact: "amount", carries: AMOUNT },
  { fact: "kind of claim", carries: KIND_OF_CLAIM },
  { fact: "form", carries: FORM },
  { fact: "fee", carries: FEE },
] as const;

export type CaseContextForAi = {
  story: string;
  side: SideForAi;
  dates: DatesForAi;
  step: StepForAi;
  otherParty: OtherPartyForAi;
  courtOffice: CourtOfficeForAi;
  amount: AmountForAi;
  kindOfClaim: KindOfClaimForAi;
  form: FormForAi;
  fee: FeeForAi;
};

export function caseContextForAi(file: CaseFile): CaseContextForAi {
  return {
    story: storyForAi(file),
    side: sideForAi(file),
    dates: datesForAi(file),
    step: stepForAi(file),
    otherParty: otherPartyForAi(file),
    courtOffice: courtOfficeForAi(file),
    amount: amountForAi(file),
    kindOfClaim: kindOfClaimForAi(file),
    form: formForAi(file),
    fee: feeForAi(file),
  };
}
