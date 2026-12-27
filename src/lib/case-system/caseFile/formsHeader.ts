/**
 * THE FORMS TAB'S ONE HEADER LINE (site owner, 22 Dec 2026, on the fix list's item 3): the facts the 7 Dec 2026 rule asks the
 * Forms page to show (side, other party, amount, court office; the form and fee are its lines and card) as ONE line at the
 * top, linking to the Overview, never as a list of facts. The full facts list is the Overview's only.
 *
 *   "You're suing TEST Rideau Auto Care Inc. for $8,895 · Ottawa court office · Your case details"
 *
 * Each part comes from the fact's one owner, over the CONFIRMED case file the Forms tab already reads (caseFileOfMaster
 * through casePractical.ts): the side from knownSideOf, the other party from otherPartyOf (a name held, never a description),
 * the amount from amountShownOf (the amount slot, or the story's figure shown to the person being sued), the court office from the step's office (casePracticalOf courtCity). A part
 * the case does not hold is left out, never "Not known yet" (the line points to the Overview, where that is said).
 */
import { formatRecordedAmount } from "../format/recordedAmount";
import { amountShownOf } from "./amounts";
import { knownSideOf, type CaseFile } from "./caseFile";
import { otherPartyOf } from "./otherParty";
import type { Side } from "./side";

export type FormsHeader = {
  /** The person's side, when the case knows it. */
  side: Side | null;
  /** The other party's name(s) as one line, "" when the case holds no name. */
  party: string;
  /** The amount the case holds, as the person gave it ("$8,895"), "" when none. */
  amount: string;
  /** The court office's city, "" when not chosen. */
  office: string;
};

export function formsHeaderOf(file: CaseFile | null | undefined, office: string): FormsHeader {
  if (!file) return { side: null, party: "", amount: "", office: office.trim() };
  const held = otherPartyOf(file);
  return {
    side: knownSideOf(file),
    // Every other party, as a sentence says them ("You're suing TEST Mike Doyle and TEST Brightline Renovations for $4,500";
    // the owner's live test of L-1, 27 Dec 2026, item 4).
    party: held.names.length ? held.together : "",
    // Written as money, "$4,500" (the paid live run of 22 Dec 2026, 51220747902: T1 read "for 4500"); words that are not a
    // plain sum stay as the person typed them (formatRecordedAmount).
    // The person being sued's amount as the flow shows it, never asked of them (amounts.ts amountShownOf; item 5 (f) of 27 Dec 2026).
    amount: formatRecordedAmount(amountShownOf(file)),
    office: office.trim(),
  };
}
