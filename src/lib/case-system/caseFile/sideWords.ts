/**
 * THE WORDS EACH SIDE IS CALLED BY IN A COURT: the one function (site owner, 16 Nov 2026; Chrome milestone test of #550,
 * row 42: the Family Parties step said "Plaintiff 1 (you)", "Defendant 1", "Add another defendant" while the overview of
 * the same case said "Applicant"). Family: the applicant and the respondent; Small Claims and Civil: the plaintiff and
 * the defendant. The Parties step, the drafts, the start answers, the exhibit book and every form read it.
 *
 * Its own file (5 Dec 2026): it was in parties/parties.ts, which holds the people's names and details, so a file that
 * reaches the AI could not take the court's words for a side without importing the parties record
 * (test:parties-never-to-ai). parties.ts re-exports it, so every existing import is unchanged. No party data here.
 *
 * Pure.
 */
export function sideWordsOf(court: string | null | undefined): { starts: string; responds: string } {
  return court === "family" ? { starts: "Applicant", responds: "Respondent" } : { starts: "Plaintiff", responds: "Defendant" };
}

/**
 * THE SIDE IN WORDS, on every page (side finish 2, 7 Dec 2026): "Bringing the case (plaintiff)" or "Responding to the case
 * (defendant)", with the court's own name for the side (sideWordsOf: applicant and respondent in Family). The case page, the
 * overview's "Your role", the case header, the forms' "from your start answer" line, the review and the chat's card all show
 * the side through this one function, so one story reads the same on every page. The owner's Chrome table found four wordings
 * for one side ("Person bringing the claim", "Prospective plaintiff", "Plaintiff / claimant", "Bringing the case"). Empty when the
 * side is not known. Pure; states no law.
 */
export function sideLabelOf(side: "bringing" | "responding" | null | undefined, court: string | null | undefined): string {
  if (!side) return "";
  const words = sideWordsOf(court);
  return side === "bringing" ? `Bringing the case (${words.starts.toLowerCase()})` : `Responding to the case (${words.responds.toLowerCase()})`;
}
