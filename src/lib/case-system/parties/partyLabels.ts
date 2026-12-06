/**
 * THE WORDS THE PARTIES STEP CALLS EACH SIDE BY (site owner, 6 Dec 2026, round 11, row 109; places list
 * docs/status/places/fix-side-forms.md).
 *
 * The court's own words for a side (the plaintiff and the defendant; Family's applicant and respondent) come from
 * sideWordsOf, and only once the person's side is KNOWN (the case file holds it: caseFile.ts knownSideOf). While it is not,
 * the step used the plaintiff's words by default ("Plaintiff 1 (you)"), which was wrong for a person who was sued: it says
 * "Party 1 (you)" and "Other party" instead, and asks the start question (SideNeeded.tsx).
 *
 * Pure. States no law.
 */
import { PARTY_NEUTRAL } from "../copy/flowCopy";
import { sideWordsOf } from "../caseFile/sideWords";
import type { Side } from "../caseFile/side";

export type PartyLabels = {
  /** The word for a party on the person's own side, and for one on the other side. */
  yours: string;
  other: string;
  /** The buttons and the story offer: "Add another ..." / "Another ...". */
  addOther: string;
  addYours: string;
  anotherOther: string;
};

export function partyLabelsOf(court: string | null | undefined, side: Side | null): PartyLabels {
  if (!side) return { ...PARTY_NEUTRAL };
  const words = sideWordsOf(court);
  const yours = side === "bringing" ? words.starts : words.responds;
  const other = side === "bringing" ? words.responds : words.starts;
  return { yours, other, addOther: `Add another ${other.toLowerCase()}`, addYours: `Add another ${yours.toLowerCase()} on your side`, anotherOther: `Another ${other.toLowerCase()}` };
}
