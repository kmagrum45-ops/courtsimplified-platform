import type { TogetherGroup } from "../copy/flowCopy";

/**
 * WHICH OF PAGE 2'S GROUPS EACH LINE IS IN (site owner's live test of 20 Dec 2026, T4, item 3: "You · The other side ·
 * Witnesses and others · What happened · Money · Court · Your evidence"). The parties' and the people's lines are drawn in
 * their own groups (CaseTogether.tsx); every line here is one of the last four, by its fact. Every fact page 2 can list has
 * its group here (test:one-confirmation). In the case file module, beside the other maps by fact (factTypes.ts FACT_TYPES):
 * it names facts, it reads none. Drawn by flow/reviewLines.ts reviewGroupOf: a new fact must be placed, never fall into a group by default.
 */
export const REVIEW_GROUP_OF_FACT: Readonly<Record<string, Exclude<TogetherGroup, "you" | "other" | "people">>> = {
  claimKind: "happened", whenHappened: "happened", completionDate: "happened", noticeToContractor: "happened",
  publication: "happened", publishedInNewspaperOrBroadcast: "happened", responseFacts: "happened", settlementEfforts: "happened",
  // What was agreed is in Money, first (the owner's live test of T5, 24 Dec 2026, item 4: "One Money group: agreed/estimate,
  // charged, paid, claimed").
  agreementTerms: "money", amount: "money", wants: "money", contractPrice: "money", amountPaid: "money", interestFrom: "money", interestUnder: "money", interestRate: "money", paymentHistory: "money", claimAgainst: "money",
  admission: "money", ownClaimAmount: "money", estimateExceeded: "money",
  // Items 5 and 6 of L-1 (27 Dec 2026): what the agreement said is in Money with what was agreed; the letter is what happened.
  startDateWritten: "money", letterCancelled: "happened",
  side: "court", claimServed: "court", claimIssuedDate: "court", claimAgainstYouServedDate: "court", servedDate: "court",
  courtLocation: "court", courtFileNumber: "court", defenceFiled: "court", defenceFiledDate: "court", conferenceDate: "court",
  ownClaimFor: "court", ownClaimAgainst: "court", ownClaimConnection: "court", outcome: "court",
  evidence: "evidence",
};
