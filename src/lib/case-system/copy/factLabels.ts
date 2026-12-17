/**
 * THE NAME OF EACH LINE OF THE CASE FILE, worded for the person's side (round of 10 Dec 2026, Part 1.7): the one table every
 * page that lists the case's facts reads ("What we have so far", "Your case, together", the review, the Change box, the
 * drafts' "Your case changed"). It was held twice, the same words in ChangeAnswer.tsx and CaseFilePanel.tsx.
 *
 * T2, a person being sued, read "Anything filed yet: Yes: Plaintiff's Claim filed" as her own filing; it was the other
 * side's. A line whose meaning changes with the side has a name for each side; the rest read the same for both.
 */
import { knownSideOf, type CaseFile } from "../caseFile/caseFile";
import { OTHER_PARTY_LABEL } from "../caseFile/otherParty";
import type { SlotFact } from "../caseFile/slotFacts";
import type { Side } from "../caseFile/side";
import { AGREEMENT_TERMS_LABEL } from "./askCopy";
import { ownClaimAgainstOf } from "../parties/ownClaimParty";

/** Each fact's name, for a page that does not know the person's side (and for the person bringing the case). */
export const FACT_LABEL: Record<SlotFact, string> = {
  story: "Your story",
  side: "Your side",
  court: "Court",
  stage: "Where the case is",
  filed: "Anything filed yet",
  papers: "Papers you received",
  servedDate: "Day you got the papers",
  claimAgainstYouServedDate: "Day the defendant's claim was served",
  amount: "Amount",
  otherParty: OTHER_PARTY_LABEL,
  children: "Children",
  married: "Married to the other person",
  marriedWhere: "Where you married",
  claimKind: "Kind of claim",
  wants: "What you want",
  whenHappened: "When it happened",
  conferenceDate: "Conference date",
  defenceFiled: "Defence or answer filed",
  outcome: "Outcome you want",
  // Named by whom it is against where the case holds it (factLabel; round of 15 Dec 2026, E7), never "against them".
  defendantsClaim: "A claim of your own",
  urgent: "Anything urgent",
  safety: "Safety concerns",
  courtDate: "Next court date",
  serviceMethod: "How the papers were served",
  evidence: "Evidence you have",
  agreementTerms: AGREEMENT_TERMS_LABEL,
};

/** The lines named for each side: the papers filed in the case are not the person's own filing when they are sued. */
const BY_SIDE: Partial<Record<SlotFact, Record<Side, string>>> = {
  filed: { bringing: "Anything filed yet", responding: "Papers filed in the case" },
};

/** The name of a fact's line for this person's side (knownSideOf, the one side reader); the table's name while the side is not known. */
export function factLabel(fact: SlotFact, file: CaseFile | null | undefined): string {
  // "A claim of your own against TEST Stoneline Concrete Ltd." (round of 15 Dec 2026, E7): the party, by name, from the one
  // reader of whom the claim is against; "A claim of your own" while no name is held.
  if (fact === "defendantsClaim") {
    const name = ownClaimAgainstOf(file)?.name;
    return name ? `${FACT_LABEL.defendantsClaim} against ${name}` : FACT_LABEL.defendantsClaim;
  }
  const side = file ? knownSideOf(file) : null;
  if (!side) return FACT_LABEL[fact];
  return BY_SIDE[fact]?.[side] ?? FACT_LABEL[fact];
}

/**
 * THE DATE QUESTIONS NAMED BY THEIR FACT (round of 15 Dec 2026, C4): a key date is named by its question cut short
 * ("Defence has been filed"), except where those words are a question or not about the day at all. Those three are named
 * by their fact's line, which reads the same for both sides (T2, being sued, read "On what day did the thing your claim is
 * about happen", the suing side's question).
 */
export const DATE_QUESTION_FACT: Readonly<Record<string, SlotFact>> = {
  "case-date-act-or-omission": "whenHappened",
  "sc-date-injury": "whenHappened",
  "sc-date-defendants-claim-served": "claimAgainstYouServedDate",
};
