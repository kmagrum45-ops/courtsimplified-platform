/**
 * Rule and statute citations for the stage map — quotes only, never paraphrase.
 *
 * *** WHY QUOTES AND NOT SUMMARIES ***
 *
 * A summary of a rule is a new legal statement, written by whoever summarised
 * it. A quote is the rule. `verifyStageMap` reads every quote here back out of
 * the vendored corpus under docs/sources/corpus/ and fails if it is not there —
 * so a provision that was remembered rather than read cannot ship.
 *
 * The quotes are whitespace-normalised. antiword pads words apart and hard-
 * wraps at column 78, so the vendored text of r. 9.01 contains runs of spaces
 * and newlines mid-sentence. The verifier collapses whitespace on BOTH sides
 * before comparing; nothing else about the text may differ.
 *
 * *** TWO URLS, DELIBERATELY ***
 *
 * `sourceId` names the corpus file, which is what gets verified and what
 * `rules:check` watches. `officialUrl` is the human-readable e-Laws page a user
 * follows to check us. They are different addresses for the same law: we verify
 * against a .doc, a person reads a web page. Keeping both means a user is never
 * asked to trust a citation they cannot open.
 *
 * officialUrl is derived from OFFICIAL_URLS by sourceId rather than typed per
 * citation, so a link cannot rot in one block and stay right in forty others.
 */

export type CorpusSourceId =
  | "oreg-258-98-small-claims-rules"
  | "oreg-626-00-monetary-jurisdiction"
  | "limitations-act-2002"
  | "legislation-act-2006"
  | "municipal-act-2001"
  | "city-of-toronto-act-2006"
  | "occupiers-liability-act"
  | "cja-courts-of-justice-act"
  | "holidays-act-canada"
  | "esa-2000-ontario"
  // Added for the claim-type profiles. Each one is vendored -- the ids match
  // docs/sources/corpus/manifest.json -- and each carries its public e-Laws page
  // below, because a citation a user cannot open is not much of a citation.
  | "crown-liability-and-proceedings-act-2019"
  | "libel-and-slander-act"
  | "trustee-act"
  // 2026-10-01: the appeal from a Small Claims judgment is started under the
  // Rules of Civil Procedure (r. 61.04), not the Small Claims rules.
  | "rules-of-civil-procedure"
  // 2026-10-01: the family stage map.
  | "family-law-rules"
  | "family-law-act"
  // 2026-10-26: who answers for the police (the Crown notice in the chat, Charter re-test).
  | "community-safety-and-policing-act"
  | "childrens-law-reform-act"
  | "divorce-act"
  | "family-responsibility-support-arrears-enforcement-act"
  | "evidence-act"
  // 2026-10-05: the notice before suing over an injury from a vehicle
  // (s. 258.3), which the stage map had no stage for.
  | "insurance-act"
  // 2026-10-08: the next-step card's fee, filing and fee-waiver lines
  // (content-library/nextStepPractical.ts). The fee regulations, and the
  // ontario.ca pages that say which portal files where.
  | "oreg-332-16-small-claims-fees"
  | "oreg-293-92-superior-court-fees"
  | "oreg-417-95-family-court-fees"
  // The fees of January 1, 2027 (site owner, 28 Dec 2026, Job 1): the amending regulations (courtFees.ts).
  | "oreg-409-26-small-claims-fees-2027"
  | "oreg-407-26-superior-court-fees-2027"
  | "oreg-408-26-family-court-fees-2027"
  | "ontario-file-small-claims-online"
  | "ontario-file-civil-claim-online"
  | "ontario-fees-family"
  | "ontario-fee-waiver"
  // Walkthrough run 38525903567 (SJ): the next-step card quotes the court's
  // after-judgment guide on naming the garnishee and on what an examination
  // of the debtor is for.
  | "guide-after-judgment"
  // 2026-10-14: the construction lien stages (civilStages.ts, CLAUDE.md s. 2a).
  | "construction-act"
  | "oreg-302-18-construction-act-procedures"
  // 2026-10-16 (C1 follow-up): the mailing address for a Toronto s. 42 (6)
  // notice of claim. A human-snapshot source -- see practicalSources.ts.
  | "toronto-how-to-file-a-claim"
  // 2026-12-08 (site owner's item B0-H): the Superior Court's own page on how
  // Small Claims documents are filed (online, by mail or in person).
  | "scj-filing-for-small-claims"
  // 2026-12-27 (site owner's live test B, item 4): what the court's guide says a defendant can still do once the 20 days
  // have passed (the next-step card, beside r. 11.05 (1)).
  | "guide-replying-to-a-claim";

/** The page a person opens to read the law for themselves. */
export const OFFICIAL_URLS: Record<CorpusSourceId, string> = {
  "oreg-258-98-small-claims-rules": "https://www.ontario.ca/laws/regulation/980258",
  "oreg-626-00-monetary-jurisdiction": "https://www.ontario.ca/laws/regulation/000626",
  "limitations-act-2002": "https://www.ontario.ca/laws/statute/02l24",
  "legislation-act-2006": "https://www.ontario.ca/laws/statute/06l21",
  "municipal-act-2001": "https://www.ontario.ca/laws/statute/01m25",
  "city-of-toronto-act-2006": "https://www.ontario.ca/laws/statute/06c11",
  "occupiers-liability-act": "https://www.ontario.ca/laws/statute/90o02",
  "cja-courts-of-justice-act": "https://www.ontario.ca/laws/statute/90c43",
  "holidays-act-canada": "https://laws-lois.justice.gc.ca/eng/acts/H-5/",
  "esa-2000-ontario": "https://www.ontario.ca/laws/statute/00e41",
  "crown-liability-and-proceedings-act-2019": "https://www.ontario.ca/laws/statute/19c07",
  "libel-and-slander-act": "https://www.ontario.ca/laws/statute/90l12",
  "trustee-act": "https://www.ontario.ca/laws/statute/90t23",
  "rules-of-civil-procedure": "https://www.ontario.ca/laws/regulation/900194",
  "family-law-rules": "https://www.ontario.ca/laws/regulation/990114",
  "family-law-act": "https://www.ontario.ca/laws/statute/90f03",
  "community-safety-and-policing-act": "https://www.ontario.ca/laws/statute/19c01",
  "childrens-law-reform-act": "https://www.ontario.ca/laws/statute/90c12",
  "divorce-act": "https://laws-lois.justice.gc.ca/eng/acts/D-3.4/",
  "family-responsibility-support-arrears-enforcement-act": "https://www.ontario.ca/laws/statute/96f31",
  "evidence-act": "https://www.ontario.ca/laws/statute/90e23",
  "insurance-act": "https://www.ontario.ca/laws/statute/90i08",
  "oreg-332-16-small-claims-fees": "https://www.ontario.ca/laws/regulation/160332",
  "oreg-293-92-superior-court-fees": "https://www.ontario.ca/laws/regulation/920293",
  "oreg-417-95-family-court-fees": "https://www.ontario.ca/laws/regulation/950417",
  "oreg-409-26-small-claims-fees-2027": "https://www.ontario.ca/laws/regulation/r26409",
  "oreg-407-26-superior-court-fees-2027": "https://www.ontario.ca/laws/regulation/r26407",
  "oreg-408-26-family-court-fees-2027": "https://www.ontario.ca/laws/regulation/r26408",
  "ontario-file-small-claims-online": "https://www.ontario.ca/page/file-small-claims-court-documents-online",
  "ontario-file-civil-claim-online": "https://www.ontario.ca/page/file-civil-claim-online",
  "ontario-fees-family": "https://www.ontario.ca/page/family-court-fees",
  "ontario-fee-waiver": "https://www.ontario.ca/page/have-your-court-fees-waived",
  "guide-after-judgment": "https://www.ontario.ca/document/guide-procedures-small-claims-court/after-judgment",
  "construction-act": "https://www.ontario.ca/laws/statute/90c30",
  "oreg-302-18-construction-act-procedures": "https://www.ontario.ca/laws/regulation/180302",
  "toronto-how-to-file-a-claim":
    "https://www.toronto.ca/city-government/accountability-operations-customer-service/complaints-claims-compliments/make-a-claim-against-the-city/how-to-file-a-claim/",
  "scj-filing-for-small-claims": "https://www.ontariocourts.ca/scj/filing-procedures/filing/filing-for-small-claims/",
  "guide-replying-to-a-claim": "https://www.ontario.ca/document/guide-procedures-small-claims-court/replying-claim",
};

/** How each source is named to a user. Shown beside the quote. */
export const SOURCE_NAMES: Record<CorpusSourceId, string> = {
  "oreg-258-98-small-claims-rules": "Rules of the Small Claims Court, O. Reg. 258/98",
  "oreg-626-00-monetary-jurisdiction": "O. Reg. 626/00 (Small Claims Court jurisdiction)",
  "limitations-act-2002": "Limitations Act, 2002, S.O. 2002, c. 24, Sched. B",
  "legislation-act-2006": "Legislation Act, 2006, S.O. 2006, c. 21, Sched. F",
  "municipal-act-2001": "Municipal Act, 2001, S.O. 2001, c. 25",
  "city-of-toronto-act-2006": "City of Toronto Act, 2006, S.O. 2006, c. 11, Sched. A",
  "occupiers-liability-act": "Occupiers' Liability Act, R.S.O. 1990, c. O.2",
  "cja-courts-of-justice-act": "Courts of Justice Act, R.S.O. 1990, c. C.43",
  "holidays-act-canada": "Holidays Act (Canada), R.S.C. 1985, c. H-5",
  "esa-2000-ontario": "Employment Standards Act, 2000, S.O. 2000, c. 41",
  "crown-liability-and-proceedings-act-2019":
    "Crown Liability and Proceedings Act, 2019, S.O. 2019, c. 7, Sched. 17",
  "libel-and-slander-act": "Libel and Slander Act, R.S.O. 1990, c. L.12",
  "trustee-act": "Trustee Act, R.S.O. 1990, c. T.23",
  "rules-of-civil-procedure": "Rules of Civil Procedure, R.R.O. 1990, Reg. 194",
  "family-law-rules": "Family Law Rules, O. Reg. 114/99",
  "family-law-act": "Family Law Act, R.S.O. 1990, c. F.3",
  "community-safety-and-policing-act": "Community Safety and Policing Act, 2019, S.O. 2019, c. 1, Sched. 1",
  "childrens-law-reform-act": "Children's Law Reform Act, R.S.O. 1990, c. C.12",
  "divorce-act": "Divorce Act, R.S.C. 1985, c. 3 (2nd Supp.)",
  "family-responsibility-support-arrears-enforcement-act":
    "Family Responsibility and Support Arrears Enforcement Act, 1996, S.O. 1996, c. 31",
  "evidence-act": "Evidence Act, R.S.O. 1990, c. E.23",
  "insurance-act": "Insurance Act, R.S.O. 1990, c. I.8",
  "oreg-332-16-small-claims-fees": "O. Reg. 332/16 (Small Claims Court fees)",
  "oreg-293-92-superior-court-fees": "O. Reg. 293/92 (Superior Court of Justice and Court of Appeal fees)",
  "oreg-417-95-family-court-fees": "O. Reg. 417/95 (Superior Court of Justice, Family Court fees)",
  "oreg-409-26-small-claims-fees-2027": "O. Reg. 409/26 (Small Claims Court fees from January 1, 2027)",
  "oreg-407-26-superior-court-fees-2027": "O. Reg. 407/26 (Superior Court of Justice and Court of Appeal fees from January 1, 2027)",
  "oreg-408-26-family-court-fees-2027": "O. Reg. 408/26 (Superior Court of Justice, Family Court fees from January 1, 2027)",
  "ontario-file-small-claims-online": "ontario.ca, File Small Claims Court documents online",
  "ontario-file-civil-claim-online": "ontario.ca, File a civil claim online",
  "ontario-fees-family": "ontario.ca, Family court fees",
  "ontario-fee-waiver": "ontario.ca, Have your court fees waived",
  "guide-after-judgment": "ontario.ca, Guide to Procedures in Small Claims Court: After judgment",
  "construction-act": "Construction Act, R.S.O. 1990, c. C.30",
  "oreg-302-18-construction-act-procedures": "O. Reg. 302/18 (Construction Act, procedures for lien actions)",
  "toronto-how-to-file-a-claim": "toronto.ca, How to File a Claim",
  "scj-filing-for-small-claims": "Superior Court of Justice, Filing for Small Claims Court",
  "guide-replying-to-a-claim": "ontario.ca, Guide to Procedures in Small Claims Court: Replying to a claim",
};

export type RuleCitation = {
  sourceId: CorpusSourceId;
  /** How the provision is cited, e.g. "r. 9.01" or "s. 44 (10)". */
  pinpoint: string;
  /**
   * Verbatim from the vendored text, whitespace collapsed. Never edited for
   * readability. Where a quote skips material, the skipped part is marked with
   * " ... " and the verifier checks each run on either side separately.
   */
  quote: string;
};

export function sourceName(citation: RuleCitation): string {
  return SOURCE_NAMES[citation.sourceId];
}

export function officialUrl(citation: RuleCitation): string {
  return OFFICIAL_URLS[citation.sourceId];
}

/** Shorthand for the regulation nearly every stage cites. */
const scc = (pinpoint: string, quote: string): RuleCitation => ({
  sourceId: "oreg-258-98-small-claims-rules",
  pinpoint,
  quote,
});

// ---------------------------------------------------------------- the rules

export const R_3_01_COMPUTATION = scc(
  "r. 3.01",
  "If these rules or an order of the court prescribe a period of time for the taking of a step in a proceeding, the time shall be counted by excluding the first day and including the last day of the period; if the last day of the period of time falls on a holiday, the period ends on the next day that is not a holiday.",
);

export const R_3_02_EXTEND = scc(
  "r. 3.02 (1)",
  "The court may lengthen or shorten any time prescribed by these rules or an order, on such terms as are just.",
);

/** 2026-10-01 audit: lengthening by consent, beside the court's power above. */
export const R_3_02_CONSENT = scc(
  "r. 3.02 (2)",
  "A time prescribed by these rules for serving or filing a document may be lengthened or shortened by filing the consent of the parties.",
);

/** 2026-10-01 audit: when service by leaving a copy at home and mailing takes effect. */
export const R_8_03_EFFECTIVE = scc(
  "r. 8.03 (4)",
  "Service made under subrule (2) or (3) is effective on the fifth day after the document is mailed or verified by courier that it was delivered.",
);

export const R_8_03_SIGNATURE = scc(
  "r. 8.03 (8)",
  "Service under subrule (7) is effective on the date on which receipt of the copy of the claim is verified by signature, as shown in a delivery confirmation provided by or obtained from Canada Post or the commercial courier, as the case may be.",
);

export const R_6_01_PLACE = scc(
  "r. 6.01 (1)",
  "An action shall be commenced, (a) in the territorial division, (i) in which the cause of action arose, or (ii) in which the defendant or, if there are several defendants, in which any one of them resides or carries on business",
);

/** The whole of r. 6.01 (1), (a) and (b): quoted word for word under page 1's court office question for the person bringing a
 *  Small Claims case (round of 10 Dec 2026, Part 4.6; site owner, 13 Dec 2026). */
export const R_6_01_WHERE_TO_START = scc(
  "r. 6.01 (1)",
  "An action shall be commenced, (a) in the territorial division, (i) in which the cause of action arose, or (ii) in which the defendant or, if there are several defendants, in which any one of them resides or carries on business; or (b) at the court's place of sitting that is nearest to the place where the defendant or, if there are several defendants, where any one of them resides or carries on business.",
);

export const R_6_02_NO_DIVISION = scc(
  "r. 6.02",
  "A cause of action shall not be divided into two or more actions for the purpose of bringing it within the court's jurisdiction.",
);

export const R_7_01_COMMENCEMENT = scc(
  "r. 7.01 (1)",
  "An action shall be commenced by filing a plaintiff's claim (Form 7A) with the clerk, together with a copy of the claim for each defendant.",
);

export const R_7_01_ELECTRONIC = scc(
  "r. 7.01 (1.1)",
  "If the plaintiff's claim is filed electronically, the requirement to also file a copy of the claim for each defendant does not apply.",
);

export const R_8_01_TIME_FOR_SERVICE = scc(
  "r. 8.01 (2)",
  "A claim shall be served within six months after the date it is issued, but the court may extend the time for service, before or after the six months has elapsed.",
);

export const R_8_01_MANNER = scc(
  "r. 8.01 (1)",
  "A plaintiff's claim or defendant's claim (Form 7A or 10A) shall be served personally as provided in rule 8.02 or by an alternative to personal service as provided in rule 8.03.",
);

export const R_9_01_DEFENCE = scc(
  "r. 9.01",
  "A defendant who wishes to dispute a plaintiff's claim shall, within 20 days of being served with the claim, (a) serve on every other party a defence (Form 9A); and (b) file the defence, with proof of service, with the clerk.",
);

export const R_10_01_DEFENDANTS_CLAIM = scc(
  "r. 10.01 (2)",
  "The defendant's claim shall be in Form 10A and may be issued, (a) within 20 days after the day on which the defence is filed; or (b) after the time described in clause (a) but before trial or default judgment, with leave of the court.",
);

export const R_10_03_DEFENCE_TO_DEFENDANTS_CLAIM = scc(
  "r. 10.03",
  "A party who wishes to dispute the defendant's claim or a third party who wishes to dispute the plaintiff's claim shall, within 20 days after service of the defendant's claim, (a) serve on every other party a defence (Form 9A); and (b) file the defence, with proof of service, with the clerk.",
);

export const R_11_01_NOTING_IN_DEFAULT = scc(
  "r. 11.01 (1)",
  "If a defendant to a plaintiff's claim or a defendant's claim fails to file a defence to all or part of the claim with the clerk within the prescribed time, the clerk may note the defendant in default on the filing of, (a) a request to note the defendant in default, which may be made in Form 9B; and (b) proof that the claim was served within the court's territorial division, subject to subrule (3).",
);

export const R_11_02_DEFAULT_JUDGMENT = scc(
  "r. 11.02 (1)",
  "If a defendant has been noted in default, the clerk may sign default judgment (Form 11B) in respect of the claim or any part of the claim to which the default applies that is for a debt or liquidated demand in money, including interest if claimed.",
);

export const R_11_03_ASSESSMENT = scc(
  "r. 11.03 (2)",
  "To obtain judgment, the plaintiff may, (a) file a notice of motion and supporting affidavit (Form 15A) requesting a motion in writing for an assessment of damages, setting out the reasons why the motion should be granted and attaching any relevant documents; or (b) file a request for an assessment hearing, which may be in Form 9B.",
);

/**
 * Once noted in default (owner's live test B, 27 Dec 2026, item 4: "what happens once noted in default"). The whole
 * subrule, with its exception; it applies only after the clerk has noted the defendant in default, never the moment the
 * 20 days pass (second-agent check, 27 Dec 2026).
 */
export const R_11_05_NOTED_IN_DEFAULT = scc(
  "r. 11.05 (1)",
  "A defendant who has been noted in default shall not file a defence or take any other step in the proceeding, except making a motion under rule 11.06, without leave of the court or the plaintiff's consent.",
);

/**
 * A defence after the 20 days (owner's live test B, item 4: "filing a late defence before being noted in default"). The
 * guide's checklist (line 130 of the saved page), whose cut-off is being noted in default, as r. 11.01 (1) and r. 11.05 (1)
 * have it; the same guide's earlier sentence about the plaintiff's request is not used (second-agent check, 27 Dec 2026).
 */
export const GUIDE_LATE_DEFENCE: RuleCitation = {
  sourceId: "guide-replying-to-a-claim",
  pinpoint: "Checklist: Replying to a claim",
  quote: "You can try to file your defence after the 20-day period expires. The court office will accept your defence for filing as long as you have not been noted in default.",
};

export const R_11_06_SET_ASIDE = scc(
  "r. 11.06",
  "The court may set aside the noting in default or default judgment against a party and any step that has been taken to enforce the judgment, on such terms as are just, if the party makes a motion to set aside and the court is satisfied that, (a) the party has a meritorious defence and a reasonable explanation for the default; and (b) the motion is made as soon as is reasonably possible in all the circumstances.",
);

export const R_11_1_01_DISMISSAL_FOR_DELAY = scc(
  "r. 11.1.01 (1)",
  "Unless the court orders otherwise, the clerk shall make an order dismissing an action for delay if, by the second anniversary of the commencement of the action, (a) the action has not been disposed of by order; and (b) no step has been taken by the plaintiff under rule 11.03 to obtain judgment, nor has a trial date been requested.",
);

/** 2026-10-01 audit: the exceptions a reader must see beside the two-year clock. */
export const R_11_1_01_DISMISSAL_EXCEPTIONS = scc(
  "r. 11.1.01 (2)",
  "Subrule (1) does not apply if, (a) an offer to settle the action has been accepted and filed; (b) the defence contains an admission of liability for the plaintiff's claim in the action and a proposal of terms of payment under subrule 9.03 (1); or (c) at the time the clerk would otherwise be required under that subrule to dismiss the action, the plaintiff is under disability.",
);

export const R_13_01_SETTLEMENT_CONFERENCE = scc(
  "r. 13.01 (1)",
  "A settlement conference shall be held in every defended action.",
);

/*
 * Added after the pipeline could not support "you will receive a notice with
 * the date and time". The statement is true and this is where it lives — it
 * was simply not in the stage's citation list, so the drafter had no way to
 * reach it. Found by reading why a sentence failed, not by auditing the map.
 */
export const R_13_01_CLERK_FIXES = scc(
  "r. 13.01 (2)",
  "The clerk shall fix a time, date and place for the settlement conference and serve a notice of settlement conference, together with a list of proposed witnesses (Form 13A), on the parties.",
);

export const R_13_01_EXCEPTION = scc(
  "r. 13.01 (4)",
  "Subrules (1) to (3) do not apply if the defence contains an admission of liability for all of the plaintiff's claim and a proposal of terms of payment under subrule 9.03 (1).",
);

export const R_10_04_TRIED_TOGETHER = scc(
  "r. 10.04 (1)",
  "A defendant's claim shall be tried and disposed of at the trial of the action, unless the court orders otherwise.",
);

export const R_13_01_TIMING = scc(
  "r. 13.01 (3)",
  "The settlement conference shall be held within 90 days after the first defence is filed.",
);

export const R_13_02_FAILURE_TO_ATTEND = scc(
  "r. 13.02 (5)",
  "If a party who has received a notice of settlement conference fails to attend the conference, the court may, (a) impose appropriate sanctions, by way of costs or otherwise; and (b) order that an additional settlement conference be held, if necessary.",
);

export const R_13_02_DEFENDANT_TWICE_ABSENT = scc(
  "r. 13.02 (6)",
  "If a defendant fails to attend a first settlement conference, receives notice of an additional settlement conference and fails to attend the additional settlement conference, the court may, (a) strike out the defence and dismiss the defendant's claim, if any, and allow the plaintiff to prove the plaintiff's claim; or (b) make such other order as is just.",
);

export const R_13_03_DISCLOSURE = scc(
  "r. 13.03 (2)",
  "At least 14 days before the date of the settlement conference, each party shall serve on every other party and file with the court, (a) a copy of any document to be relied on at the trial, including an expert report, not attached to the party's claim or defence; and (b) a list of proposed witnesses (Form 13A) and of other persons with knowledge of the matters in dispute in the action.",
);

/*
 * The two things a Small Claims party does counted back from the trial date
 * (held-back walkthrough, 2026-10-09: a defendant with a January 14 trial was
 * told "at least 10 days before the trial" and never given the date).
 */
export const R_18_02_EVIDENCE_30_DAYS = scc(
  "r. 18.02 (1)",
  "A document or written statement or an audio or visual record that has been served, at least 30 days before the trial date, on all parties who were served with the notice of trial, shall be received in evidence, unless the trial judge orders otherwise.",
);

export const R_8_01_7_SUMMONS_10_DAYS = scc(
  "r. 8.01 (7)",
  "A summons to witness (Form 18A) shall be served personally by the party who requires the presence of the witness, or by the party's representative, at least 10 days before the trial date; at the time of service, attendance money calculated in accordance with the regulations made under the Administration of Justice Act shall be paid or tendered to the witness.",
);

export const R_13_07_SET_DOWN = scc(
  "r. 13.07",
  "At or after the settlement conference, the clerk shall provide the parties with a notice stating that one of the parties must request a trial date if the action is not disposed of within 30 days after the settlement conference, and pay the fee required for setting the action down for trial.",
);

export const R_16_01_TRIAL_DATE = scc(
  "r. 16.01 (1)",
  "The clerk shall fix a date for trial and serve a notice of trial on each party who has filed a claim or defence if, (a) a settlement conference has been held; and (b) a party has filed a request to the clerk (Form 9B) to fix a date for trial and has paid the required fee.",
);

export const R_17_01_FAILURE_TO_ATTEND_TRIAL = scc(
  "r. 17.01 (2)",
  "If an action is called for trial and a party fails to attend, the trial judge may, (a) proceed with the trial in the party's absence; (b) if the plaintiff attends and the defendant fails to do so, strike out the defence and dismiss the defendant's claim, if any, and allow the plaintiff to prove the plaintiff's claim, subject to subrule (3); (c) if the defendant attends and the plaintiff fails to do so, dismiss the action and allow the defendant to prove the defendant's claim, if any",
);

/*
 * *** THE TWO HOLIDAY DEFINITIONS ARE NOT THE SAME, AND THE DIFFERENCE DECIDES
 * *** REAL DATES
 *
 * r. 1.02 makes ANY SATURDAY OR SUNDAY a holiday, and includes Civic Holiday.
 * Legislation Act s. 88 (2) makes only SUNDAY a holiday, and has no Civic
 * Holiday at all.
 *
 * So a period ending on a Saturday runs to Monday under the Small Claims rules
 * and expires that Saturday under the Legislation Act. On a 10-day municipal
 * notice — a statutory period — assuming the friendlier rule loses the claim.
 * This is why every deadline in the stage map records which regime counts it.
 *
 * The substitution rules differ too. r. 1.02 moves New Year's, Canada Day and
 * Remembrance Day to the following Monday when they fall on a Saturday OR a
 * Sunday, and gives Christmas both the Monday and the Tuesday. s. 88 (3)-(5)
 * shifts only for Sunday, and defers Canada Day to the federal Holidays Act.
 */

export const R_1_02_HOLIDAY = scc(
  "r. 1.02 (1)",
  "\"holiday\" means, (a) any Saturday or Sunday, (b) New Year's Day, (b.1) Family Day, (c) Good Friday, (d) Easter Monday, (e) Victoria Day, (f) Canada Day, (g) Civic Holiday, (h) Labour Day, (i) Thanksgiving Day, (j) Remembrance Day, (k) Christmas Day, (l) Boxing Day, and (m) any special holiday proclaimed by the Governor General or the Lieutenant Governor,",
);

export const R_1_02_HOLIDAY_SUBSTITUTION = scc(
  "r. 1.02 (1)",
  "and if New Year's Day, Canada Day or Remembrance Day falls on a Saturday or Sunday, the following Monday is a holiday, and if Christmas Day falls on a Saturday or Sunday, the following Monday and Tuesday are holidays, and if Christmas Day falls on a Friday, the following Monday is a holiday;",
);

/*
 * *** THE REMEDY THAT WAS FIVE LINES BELOW THE RULE WE CITED ***
 *
 * `both:missed-trial` cited only r. 17.01 (2) — what the judge MAY do when
 * somebody fails to attend — and so the block told the reader "the rules do
 * not set out a step for this". An independent review found r. 17.01 (4) and
 * (5) immediately below it: the court may set aside the judgment, and there is
 * a HARD 30-DAY CLOCK from becoming aware of it.
 *
 * Telling a frightened person there is no remedy, in wording designed to sound
 * trustworthy, while a 30-day limit runs, is the most damaging thing in this
 * review. The cause was a citation list that stopped one subrule short.
 */
export const R_17_01_SET_ASIDE = scc(
  "r. 17.01 (4)",
  "The court may set aside or vary, on such terms as are just, a judgment obtained against a party who failed to attend at the trial.",
);

export const R_17_01_SET_ASIDE_30_DAYS = scc(
  "r. 17.01 (5)",
  "The court may make an order under subrule (4) only if, (a) the party who failed to attend makes a motion for the order within 30 days after becoming aware of the judgment; or (b) the party who failed to attend makes a motion for an extension of the 30-day period mentioned in clause (a) and the court is satisfied that there are special circumstances that justify the extension.",
);

/*
 * 2026-10-01 audit: `defendant:judgment-against-me` (judgment after a hearing
 * the defendant took part in) cited only r. 11.06, which sets aside DEFAULT
 * judgments and does not apply. The routes that do apply after a trial are a
 * motion for a new trial (r. 17.04, 30 days, two narrow conditions), an appeal
 * to the Divisional Court above the prescribed amount (CJA s. 31, O. Reg.
 * 626/00 s. 2, Rules of Civil Procedure r. 61.04 for the 30 days), and, for a
 * debtor who cannot pay, an order as to payment (r. 20.10 (7)) or a variation
 * on changed circumstances (r. 20.02 (1)).
 */
export const R_17_04_NEW_TRIAL = scc(
  "r. 17.04 (1)",
  "A party may make a motion for a new trial within 30 days after a final order is made.",
);

export const R_17_04_CONDITIONS = scc(
  "r. 17.04 (5)",
  "The conditions referred to in clause (4) (a) are: 1. There was a purely arithmetical error in the determination of the amount of damages awarded. 2. There is relevant evidence that was not available to the party at the time of the original trial and could not reasonably have been expected to be available at that time.",
);

export const R_20_02_STAY_VARY = scc(
  "r. 20.02 (1)",
  "The court may, (a) stay the enforcement of an order of the court, for such time and on such terms as are just; and (b) vary the times and proportions in which money payable under an order of the court shall be paid, if it is satisfied that the debtor's circumstances have changed.",
);

export const R_20_10_ORDER_AS_TO_PAYMENT = scc(
  "r. 20.10 (7)",
  "After the examination or if the debtor's consent is filed, the court may make an order as to payment.",
);

/** How an unpaid money order is enforced (stageSequence.ts: judgment, then enforcement). */
export const R_20_03_ENFORCEMENT = scc(
  "r. 20.03",
  "In addition to any other method of enforcement provided by law, (a) an order for the payment or recovery of money may be enforced by, (i) a writ of seizure and sale of personal property (Form 20C) under rule 20.06, (ii) a writ of seizure and sale of land (Form 20D) under rule 20.07, and (iii) garnishment under rule 20.08; and (b) a further order as to payment may be made under subrule 20.10 (7).",
);

/** Restoring an action the clerk dismissed for delay, on everyone's consent (stageSequence.ts). */
export const R_11_2_01_RESTORE_ON_CONSENT = scc(
  "r. 11.2.01 (1)",
  "The clerk shall, on the filing of a request for clerk's order on consent (Form 11.2A), make an order granting the relief sought, including costs, if the following conditions are satisfied: 1. The relief sought is, ... iv. restoring a matter that was dismissed under rule 11.1 to the list",
);


// ---------------------------------------------------------------- Small Claims steps from the law map (2026-10-13)
export const R_15_01_MOTION_FORM = scc(
  "r. 15.01 (1)",
  "A motion shall be made by a notice of motion and supporting affidavit (Form 15A).",
);
export const R_15_01_HEARING_DATE_FIRST = scc(
  "r. 15.01 (2)",
  "The moving party shall obtain a hearing date from the clerk before serving the notice of motion and supporting affidavit under subrule (3).",
);
export const R_15_01_SERVE_FILE = scc(
  "r. 15.01 (3)",
  "The notice of motion and supporting affidavit, (a) shall be served on every party who has filed a claim and any defendant who has not been noted in default, at least seven days before the hearing date; and (b) shall be filed, with proof of service, at least three days before the hearing date.",
);
export const R_15_01_RESPONSE = scc(
  "r. 15.01 (4)",
  "A party who prepares an affidavit (Form 15B) in response to the moving party's notice of motion and supporting affidavit shall serve it on every party who has filed a claim or defence and file it, with proof of service, at least two days before the hearing date.",
);
export const R_15_02_HEARING = scc(
  "r. 15.02",
  "A motion may be conducted, (a) with the attendance of parties by a method determined under rule 1.07; or (b) in writing, (i) if these rules provide for the motion to be in writing, or (ii) if the judge determines that it is fair and reasonable for the motion to be in writing.",
);
export const R_9_03_ADMIT_PROPOSE = scc(
  "r. 9.03 (1)",
  "A defendant who admits liability for all or part of the plaintiff's claim but wishes to arrange terms of payment may in the defence admit liability and propose terms of payment.",
);
export const R_9_03_NO_DISPUTE = scc(
  "r. 9.03 (2)",
  "If the plaintiff does not dispute the proposal within the 20-day period referred to in subrule (3), (a) the defendant shall make payment in accordance with the proposal as if it were a court order; (b) the plaintiff may serve a notice of default of payment (Form 20L) on the defendant if the defendant fails to make payment in accordance with the proposal;",
);
export const R_9_03_DISPUTE = scc(
  "r. 9.03 (3)",
  "The plaintiff may dispute the proposal within 20 days after service of the defence by filing with the clerk and serving on the defendant a request to clerk (Form 9B) for a terms of payment hearing before a referee or other person appointed by the court.",
);
export const R_9_03_FINANCIAL_FORM = scc(
  "r. 9.03 (4.3)",
  "Where a defendant receives a financial information form under subrule (4.2), he or she shall complete it and serve it on the creditor before the hearing, but shall not file it with the court.",
);
export const R_16_1_01_TMC = scc(
  "r. 16.1.01 (1)",
  "At any time after the filing of a request to fix a date for trial, the court may, on its own initiative, direct that a trial management conference be held before a judge.",
);
export const R_16_1_01_TMC_PARTICIPATE = scc(
  "r. 16.1.01 (2)",
  "A party and the party's representative, if any, shall participate in the trial management conference, unless the court directs otherwise.",
);
export const R_16_1_01_TMC_MISSED = scc(
  "r. 16.1.01 (4)",
  "If a party who has received notice of the trial management conference fails to attend the conference, the court may impose appropriate sanctions, by way of costs or otherwise.",
);
export const R_16_1_02_TMC_PURPOSES = scc(
  "r. 16.1.02 (1)",
  "The purposes of a trial management conference are, (a) to assess the parties' readiness for trial; (b) to assist the parties in effective preparation for trial; (c) to provide full disclosure between the parties of the relevant facts and evidence; (d) to resolve or narrow the issues in the action; (e) to expedite the disposition of the action; (f) to encourage settlement of the action; and (g) to set the trial date, if necessary.",
);
export const R_14_01_1_FORMS = scc(
  "r. 14.01.1 (2)",
  "An offer to settle may be in Form 14A, an acceptance of an offer to settle may be in Form 14B and a notice of withdrawal of an offer to settle may be in Form 14C.",
);
export const R_14_02_ANY_TIME = scc(
  "r. 14.02 (1)",
  "An offer to settle may be made at any time.",
);
// Discontinuing, amending and striking out (rules 11.3, 12, 13.09), from the law map, 2026-10-13.
export const R_11_3_01_DISCONTINUE = scc(
  "r. 11.3.01 (1)",
  "A plaintiff may discontinue his or her claim against a defendant who fails to file a defence to all or part of the claim with the clerk within the prescribed time by, (a) serving a notice of discontinued claim (Form 11.3A) on all defendants who were served with the claim; and (b) filing the notice with proof of service.",
);
export const R_11_3_01_DISABILITY = scc(
  "r. 11.3.01 (2)",
  "A claim may not be discontinued by or against a person under disability, except with leave of the court.",
);
export const R_11_3_02_EFFECT = scc(
  "r. 11.3.02",
  "The discontinuance of a claim is not a defence to a subsequent action on the matter, unless an order granting leave to discontinue provides otherwise.",
);
export const R_13_09_AFTER_CONFERENCE = scc(
  "r. 13.09",
  "After a settlement conference has been held, a claim against a party who is not in default shall not be withdrawn or discontinued by the party who brought the claim without, (a) the written consent of the party against whom the claim is brought; or (b) leave of the court.",
);
export const R_12_01_AMEND = scc(
  "r. 12.01 (1)",
  "A plaintiff's or defendant's claim and a defence to a plaintiff's or defendant's claim may be amended by filing with the clerk an amended claim or defence that meets the following requirements: 1. It shall be marked \"Amended\". 2. Any additions shall be underlined, and any other changes identified.",
);
export const R_12_01_SERVE = scc(
  "r. 12.01 (2)",
  "The amended claim or defence shall be served by the party making the amendment on all parties, including any parties in default, in accordance with subrule 8.01 (14).",
);
export const R_12_01_TIME = scc(
  "r. 12.01 (3)",
  "Filing and service of the amended claim or defence shall take place at least 30 days before the originally scheduled trial date, unless, (a) the court, on motion, allows a shorter notice period; or (b) a clerk's order permitting the amendment is obtained under subrule 11.2.01 (1).",
);
export const R_12_01_NO_RESPONSE_NEEDED = scc(
  "r. 12.01 (5)",
  "A party who is served with an amended claim or defence is not required to amend the party's defence or claim.",
);
export const R_12_02_STRIKE = scc(
  "r. 12.02 (1)",
  "The court may, on motion, strike out or amend all or part of any document that, (a) discloses no reasonable cause of action or defence; (b) may delay or make it difficult to have a fair trial; or (c) is inflammatory, a waste of time, a nuisance or an abuse of the court's process.",
);
export const R_12_02_ORDERS = scc(
  "r. 12.02 (2)",
  "In connection with an order striking out or amending a document under subrule (1), the court may do one or more of the following: 1. In the case of a claim, order that the action be stayed or dismissed. 2. In the case of a defence, strike out the defence and grant judgment.",
);
export const R_12_02_OWN_INITIATIVE = scc(
  "r. 12.02 (3)",
  "The court may, on its own initiative, make the order referred to in paragraph 1 of subrule (2) staying or dismissing an action, if the action appears on its face to be inflammatory, a waste of time, a nuisance or an abuse of the court's process.",
);
export const R_12_02_SUBMISSION = scc(
  "r. 12.02 (4)",
  "Unless the court orders otherwise, an order under subrule (3) shall be made on the basis of written submissions in accordance with the following procedures: 1. The court shall direct the clerk to send notice by mail to the plaintiff that the court is considering making the order. 2. The plaintiff may, within 20 days after receiving the notice, file with the court a written submission, no more than four pages in length, responding to the notice. 3. If the plaintiff does not file a written submission that complies with paragraph 2, the court may make the order without any further notice to the plaintiff or to any other party.",
);
export const R_14_02_COSTS_7_DAYS = scc(
  "r. 14.02 (2)",
  "The costs consequences referred to in rule 14.07 apply only if the offer to settle is served on the party to whom it is made at least seven days before the trial commences.",
);
export const R_14_03_WITHDRAW = scc(
  "r. 14.03 (1)",
  "An offer to settle may be withdrawn at any time before it is accepted, by serving a notice of withdrawal of an offer to settle on the party to whom it was made.",
);
export const R_14_05_ACCEPT = scc(
  "r. 14.05 (1)",
  "An offer to settle may be accepted by serving an acceptance of an offer to settle on the party who made it, at any time before it is withdrawn or before the court disposes of the claim in respect of which it is made.",
);
export const R_14_06_BREACH = scc(
  "r. 14.06",
  "If a party to an accepted offer to settle fails to comply with the terms of the offer, the other party may, (a) make a motion to the court for judgment in the terms of the accepted offer; or (b) continue the proceeding as if there had been no offer to settle.",
);
export const R_14_07_PLAINTIFF_OFFER = scc(
  "r. 14.07 (1)",
  "When a plaintiff makes an offer to settle that is not accepted by the defendant, the court may award the plaintiff an amount not exceeding twice the costs of the action, other than disbursements, if the following conditions are met: 1. The plaintiff obtains a judgment as favourable as or more favourable than the terms of the offer. 2. The offer was made at least seven days before the trial. 3. The offer was not withdrawn and did not expire before the trial.",
);
export const R_14_07_DEFENDANT_OFFER = scc(
  "r. 14.07 (2)",
  "When a defendant makes an offer to settle that is not accepted by the plaintiff, the court may award the defendant an amount not exceeding twice the costs awardable to a successful party, other than disbursements, from the date the offer was served, if the following conditions are met: 1. The plaintiff obtains a judgment as favourable as or less favourable than the terms of the offer. 2. The offer was made at least seven days before the trial. 3. The offer was not withdrawn and did not expire before the trial.",
);
export const R_20_08_GARNISHMENT = scc(
  "r. 20.08 (1)",
  "A creditor may enforce an order for the payment or recovery of money by garnishment of debts payable to the debtor by other persons.",
);
/*
 * Six years after the order (walkthrough run 38500825561, JU: "within 6
 * years of the order" was never connected to the known judgment date).
 * Each read word for word from oreg-258-98-small-claims-rules.txt, 2026-10-13.
 */
export const R_20_08_2_1_GARNISHMENT_LEAVE = scc(
  "r. 20.08 (2.1)",
  "If more than six years have passed since the order was made, or if its enforcement is subject to a condition, a notice of garnishment may be issued only with leave of the court.",
);
export const R_20_06_1_1_WRIT_PERSONAL_LEAVE = scc(
  "r. 20.06 (1.1)",
  "If more than six years have passed since the order was made, a writ of seizure and sale of personal property may be issued only with leave of the court.",
);
export const R_20_07_1_1_WRIT_LAND_LEAVE = scc(
  "r. 20.07 (1.1)",
  "If more than six years have passed since the order was made, a writ of seizure and sale of land may be issued only with leave of the court.",
);
export const R_1_02_ORDER_INCLUDES_JUDGMENT = scc("r. 1.02 (1)", "\"order\" includes a judgment;");
export const R_20_10_EXAMINATION = scc(
  "r. 20.10 (1)",
  "If there is default under an order for the payment or recovery of money, the clerk of a court in the territorial division in which the debtor or other person to be examined resides or carries on business shall, at the creditor's request, issue a notice of examination (Form 20H) directed to the debtor or other person.",
);
export const R_20_10_EXAM_TOPICS = scc(
  "r. 20.10 (4)",
  "The debtor, any other persons to be examined and any witnesses whose evidence the court considers necessary may be examined in relation to, (a) the reason for nonpayment; (b) the debtor's income and property; (c) the debts owed to and by the debtor; (d) the disposal the debtor has made of any property either before or after the order was made; (e) the debtor's present, past and future means to satisfy the order; (f) whether the debtor intends to obey the order or has any reason for not doing so; and (g) any other matter pertinent to the enforcement of the order.",
);
export const R_20_04_CERTIFICATE = scc(
  "r. 20.04 (1)",
  "If there is default under an order for the payment or recovery of money, the clerk shall, at the creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing, issue a certificate of judgment (Form 20A) to the clerk at the court location specified by the creditor.",
);

export const S_CJA_31_APPEAL: RuleCitation = {
  sourceId: "cja-courts-of-justice-act",
  pinpoint: "s. 31",
  quote:
    "An appeal lies to the Divisional Court from a final order of the Small Claims Court in an action, (a) for the payment of money in excess of the prescribed amount, excluding costs; or (b) for the recovery of possession of personal property exceeding the prescribed amount in value.",
};

export const S_APPEAL_LIMIT: RuleCitation = {
  sourceId: "oreg-626-00-monetary-jurisdiction",
  pinpoint: "s. 2 (1)",
  quote: "For the purposes of clause 31 (a) of the Act, the prescribed amount is $5,000.",
};

/** Rule 77 (civil case management): its purpose, for the step's link to the rule (conference audit, 2026-10-26). */
export const RCP_77_01_PURPOSE: RuleCitation = {
  sourceId: "rules-of-civil-procedure",
  pinpoint: "r. 77.01 (1)",
  quote:
    "The purpose of this Rule is to establish a case management system that provides case management only of those proceedings for which a need for the court's intervention is demonstrated and only to the degree that is appropriate, as determined in reliance on the criteria set out in this Rule.",
};

export const R_61_05_CERTIFICATE: RuleCitation = {
  sourceId: "rules-of-civil-procedure",
  pinpoint: "r. 61.05 (1)",
  quote:
    "the appellant shall serve and file, with proof of service, with the notice of appeal an appellant's certificate respecting evidence (Form 61C) setting out only the portions of the evidence that, in the appellant's opinion, are required for the appeal.",
};

export const R_63_01_STAY: RuleCitation = {
  sourceId: "rules-of-civil-procedure",
  pinpoint: "r. 63.01 (1)",
  quote:
    "The delivery of a notice of appeal from an interlocutory or final order stays, until the disposition of the appeal, any provision of the order for the payment of money, except a provision that awards support or enforces a support order.",
};

export const R_61_04_FILE_10_DAYS: RuleCitation = {
  sourceId: "rules-of-civil-procedure",
  pinpoint: "r. 61.04 (4)",
  quote:
    "The notice of appeal, with proof of service, shall be filed in accordance with subrule 4.05 (4) (leaving in or mailing to court office) in the Registrar's office within ten days after service.",
};

/** RCP's holiday definition (r. 1.03) is word-for-word the Small Claims one, so the engine's rules-regime arithmetic is correct for r. 61.04's 30 days. */
export const R_RCP_3_01_HOLIDAY: RuleCitation = {
  sourceId: "rules-of-civil-procedure",
  pinpoint: "r. 3.01 (1) (c)",
  quote: "where the time for doing an act expires on a holiday, the act may be done on the next day that is not a holiday;",
};

export const R_61_04_APPEAL_30_DAYS: RuleCitation = {
  sourceId: "rules-of-civil-procedure",
  pinpoint: "r. 61.04 (1)",
  quote:
    "An appeal to an appellate court shall be commenced by serving a notice of appeal in Form 61A.2 (Court of Appeal) or 61A.3 (Divisional Court) together with the certificate required by subrule 61.05 (1), within 30 days after the making of the order appealed from, unless a statute or these rules provide otherwise,",
};

/*
 * Same class of error: `both:filed-in-wrong-place` quoted only r. 6.01 (1),
 * concluded nothing said how to fix filing in the wrong place, and recorded
 * the stage as having no source. Subrules (2) and (3) of the same rule are the
 * remedy.
 */
export const R_6_01_TRIED_ELSEWHERE = scc(
  "r. 6.01 (2)",
  "An action shall be tried in the place where it is commenced, but if the court is satisfied that the balance of convenience substantially favours holding the trial at another place than those described in subrule (1), the court may order that the action be tried at that other place.",
);

export const R_6_01_JUDGE_MAY_MOVE = scc(
  "r. 6.01 (3)",
  "If, when an action is called for trial, settlement conference or trial management conference, the judge finds that the place where the action was commenced is not the proper place of trial, the court may order that the action be tried in any other place where it could have been commenced under this rule.",
);

/*
 * Substituted service. The block on failed service understated the test as
 * "if personal service is impractical"; the rule requires that personal
 * service OR AN ALTERNATIVE to it be impractical, so a user who had tried only
 * personal service would bring a motion that fails.
 */
export const R_8_04_SUBSTITUTED_SERVICE = scc(
  "r. 8.04",
  "If it is shown that it is impractical to effect prompt service of a claim personally or by an alternative to personal service, the court may allow substituted service.",
);

// ------------------------------------------------------------- the statutes

/*
 * Day counting for STATUTORY periods.
 *
 * r. 3.01 counts time for "these rules" — it does not reach the Municipal Act
 * or Occupiers' Liability Act notice periods. Those are counted under the
 * Legislation Act, 2006, and the two regimes are not identical, so the stage
 * map records which one governs each deadline rather than assuming one rule
 * covers everything.
 *
 * *** THE SATURDAY TRAP ***
 *
 * s. 88 (2) lists the holidays, and SATURDAY IS NOT ONE OF THEM — only Sunday.
 * So a 10-day notice period ending on a Saturday is NOT extended by s. 89 (1).
 * What can extend it is s. 89 (2), and only where the place for filing or
 * serving is closed. Anyone reasoning "it lands on a weekend, so I have until
 * Monday" is reasoning from the wrong rule, and on a 10-day notice period that
 * error bars the claim. Part 4's engine must implement s. 88 and s. 89 as
 * written, not as weekend intuition suggests.
 */

export const S_LEGISLATION_88_HOLIDAYS: RuleCitation = {
  sourceId: "legislation-act-2006",
  pinpoint: "s. 88 (2)",
  quote:
    "The following days are holidays: 1. Sunday. 2. New Year's Day. 2.1 Family Day. 3. Good Friday. 4. Easter Monday. 5. Victoria Day. 6. Canada Day. 7. Labour Day. 8. Thanksgiving Day. 9. Remembrance Day. 10. Christmas Day. 11. Boxing Day.",
};

export const S_LEGISLATION_89_1_HOLIDAY: RuleCitation = {
  sourceId: "legislation-act-2006",
  pinpoint: "s. 89 (1)",
  quote:
    "Time limits that would otherwise expire on a holiday are extended to include the next day that is not a holiday.",
};

export const S_LEGISLATION_89_2_CLOSED: RuleCitation = {
  sourceId: "legislation-act-2006",
  pinpoint: "s. 89 (2)",
  quote:
    "Time limits for registering or filing documents or for doing anything else that expire on a day when the place for doing so is not open during its regular hours of business are extended to include the next day the place is open during its regular hours of business.",
};

export const S_LEGISLATION_89_3_BETWEEN: RuleCitation = {
  sourceId: "legislation-act-2006",
  pinpoint: "s. 89 (3)",
  quote:
    "A reference to a number of days between two events excludes the day on which the first event happens and includes the day on which the second event happens",
};

export const S_LEGISLATION_89_6_MONTHS: RuleCitation = {
  sourceId: "legislation-act-2006",
  pinpoint: "s. 89 (6)",
  quote:
    "The number of months is counted from the specified day, excluding the month in which the specified day falls. 2. The period includes the day in the last month counted that has the same calendar number as the specified day or, if that month has no day with that number, its last day.",
};

/*
 * The Legislation Act reaches regulations too — s. 46 says so expressly, and
 * s. 47 makes that subject to a contrary intention. r. 3.01 is a contrary
 * intention about counting DAYS and about which days are holidays; it says
 * nothing about counting MONTHS, so s. 89 (6) supplies that for the six-month
 * service window in r. 8.01 (2).
 */
export const S_LEGISLATION_46_APPLIES: RuleCitation = {
  sourceId: "legislation-act-2006",
  pinpoint: "s. 46",
  quote: "Every provision of this Part applies to every Act and regulation.",
};

export const S_LEGISLATION_89_7_LEAP: RuleCitation = {
  sourceId: "legislation-act-2006",
  pinpoint: "s. 89 (7)",
  quote:
    "The anniversary of an event that took place on February 29 falls on February 28, except in a leap year.",
};

// --- when the named holidays actually fall. See scripts/rules/holidaySources.ts
// --- for the five whose dates no statute we could find states at all.

export const S_HOLIDAYS_ACT_4_VICTORIA: RuleCitation = {
  sourceId: "holidays-act-canada",
  pinpoint: "s. 4",
  quote:
    "The first Monday immediately preceding May 25 is a legal holiday and shall be kept and observed as such throughout Canada under the name of",
};

export const S_HOLIDAYS_ACT_2_CANADA_DAY: RuleCitation = {
  sourceId: "holidays-act-canada",
  pinpoint: "s. 2",
  quote: "July 1, not being a Sunday, is a legal holiday",
};

export const S_HOLIDAYS_ACT_3_REMEMBRANCE: RuleCitation = {
  sourceId: "holidays-act-canada",
  pinpoint: "s. 3",
  quote: "November 11, being the day in the year 1918",
};

export const S_ESA_FAMILY_DAY: RuleCitation = {
  sourceId: "esa-2000-ontario",
  pinpoint: "s. 1 (1)",
  quote: "Family Day, being the third Monday in February.",
};

export const S_LIMITATIONS_4_BASIC: RuleCitation = {
  sourceId: "limitations-act-2002",
  pinpoint: "s. 4",
  quote:
    "Unless this Act provides otherwise, a proceeding shall not be commenced in respect of a claim after the second anniversary of the day on which the claim was discovered.",
};

/** 2026-10-01 audit: the two years is "unless this Act provides otherwise"; s. 16 is the starkest case. */
export const S_LIMITATIONS_16_NONE: RuleCitation = {
  sourceId: "limitations-act-2002",
  pinpoint: "s. 16 (1) (h)",
  quote: "There is no limitation period in respect of, ... (h) a proceeding based on a sexual assault;",
};

export const S_LIMITATIONS_5_DISCOVERY: RuleCitation = {
  sourceId: "limitations-act-2002",
  pinpoint: "s. 5 (1)",
  quote: "A claim is discovered on the earlier of,",
};

export const S_LIMITATIONS_5_2_PRESUMPTION: RuleCitation = {
  sourceId: "limitations-act-2002",
  pinpoint: "s. 5 (2)",
  quote:
    "A person with a claim shall be presumed to have known of the matters referred to in clause (1) (a) on the day the act or omission on which the claim is based took place, unless the contrary is proved.",
};

export const S_MONETARY_LIMIT: RuleCitation = {
  sourceId: "oreg-626-00-monetary-jurisdiction",
  pinpoint: "s. 1 (1)",
  quote: "The maximum amount of a claim in the Small Claims Court is $50,000.",
};

/** Page review 2026-10-07: the amount the user recorded, set against the court's limit (amountNotes.ts). */
export const S_CJA_23_1_1_LEAVE: RuleCitation = {
  sourceId: "cja-courts-of-justice-act",
  pinpoint: "s. 23 (1.1)",
  quote:
    "An action that is within the Small Claims Court's jurisdiction shall not, despite subsection 11 (2), be commenced in the Superior Court of Justice except with leave of the Superior Court of Justice as provided in the rules of court.",
};

// --- the pre-suit notice provisions. See scripts/rules/noticeSources.ts for
// --- why they are handled apart from every other deadline in the product.

export const S_MUNICIPAL_44_10_NOTICE: RuleCitation = {
  sourceId: "municipal-act-2001",
  pinpoint: "s. 44 (10)",
  quote:
    "No action shall be brought for the recovery of damages under subsection (2) unless, within 10 days after the occurrence of the injury, written notice of the claim and of the injury complained of, including the date, time and location of the occurrence, has been served upon or sent by registered mail to, (a) the clerk of the municipality",
};

export const S_MUNICIPAL_44_11_DEATH: RuleCitation = {
  sourceId: "municipal-act-2001",
  pinpoint: "s. 44 (11)",
  quote:
    "Failure to give notice is not a bar to the action in the case of the death of the injured person as a result of the injury.",
};

export const S_MUNICIPAL_44_12_EXCUSE: RuleCitation = {
  sourceId: "municipal-act-2001",
  pinpoint: "s. 44 (12)",
  quote:
    "Failure to give notice or insufficiency of the notice is not a bar to the action if a judge finds that there is reasonable excuse for the want or the insufficiency of the notice and that the municipality is not prejudiced in its defence.",
};

export const S_MUNICIPAL_44_9_SIDEWALK: RuleCitation = {
  sourceId: "municipal-act-2001",
  pinpoint: "s. 44 (9)",
  quote:
    "Except in case of gross negligence, a municipality is not liable for a personal injury caused by snow or ice on a sidewalk.",
};

export const S_TORONTO_42_6_NOTICE: RuleCitation = {
  sourceId: "city-of-toronto-act-2006",
  pinpoint: "s. 42 (6)",
  quote:
    "No action shall be brought for the recovery of damages under subsection (2) unless, within 10 days after the occurrence of the injury, written notice of the claim and of the injury complained of, including the date, time and location of the occurrence, has been served upon or sent by registered mail to, (a) the city clerk",
};

export const S_TORONTO_42_5_SIDEWALK: RuleCitation = {
  sourceId: "city-of-toronto-act-2006",
  pinpoint: "s. 42 (5)",
  quote:
    "Except in case of gross negligence, the City is not liable for a personal injury caused by snow or ice on a sidewalk.",
};

/*
 * *** THE CITATION LIST STOPPED ONE SUBRULE SHORT. AGAIN. ***
 *
 * The Toronto stage cited s. 42 (6) (the 10-day bar), s. 42 (5) (no liability
 * for snow and ice on a sidewalk) and s. 42 (8) (reasonable excuse) — and not
 * s. 42 (7), the death exception, although the Municipal Act stage beside it
 * cites both of its equivalents, s. 44 (11) and s. 44 (12).
 *
 * This is the third time in this work that a missing adjacent subrule has been
 * the defect: r. 17.01 (4)-(5) produced a block saying the rules set out no step
 * for a missed trial, and r. 6.01 (2)-(3) produced the same claim in a comment.
 * Here it meant a family bringing a claim after a fatal injury could be shown a
 * ten-day bar with no mention that the bar does not apply to them.
 */
export const S_TORONTO_42_7_DEATH: RuleCitation = {
  sourceId: "city-of-toronto-act-2006",
  pinpoint: "s. 42 (7)",
  quote:
    "Failure to give notice is not a bar to the action in the case of the death of the injured person as a result of the injury.",
};

export const S_TORONTO_42_8_EXCUSE: RuleCitation = {
  sourceId: "city-of-toronto-act-2006",
  pinpoint: "s. 42 (8)",
  quote:
    "Failure to give notice or insufficiency of the notice is not a bar to the action if a judge finds that there is reasonable excuse for the want or the insufficiency of the notice and that the City is not prejudiced in its defence.",
};

/*
 * 2026-10-05. An injury from a vehicle. Found from a live run: a person hit by
 * a city bus was shown only the general two-year limitation. The notice that
 * applies is not the Municipal Act's ten days (s. 44 (10) is for damages under
 * s. 44 (2), a highway or bridge out of repair) but this one: notice of the
 * intention to sue, within 120 days, and an application for accident
 * benefits. Unlike the three notices above it does not bar the action --
 * s. 258.3 (9) -- so the deadline is "changes-what-happens-next".
 */
export const S_INSURANCE_258_3_1_NOTICE: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (1)",
  quote:
    "An action for loss or damage from bodily injury or death arising directly or indirectly from the use or operation of an automobile shall not be commenced unless, (a) the plaintiff has applied for statutory accident benefits; (b) the plaintiff served written notice of the intention to commence the action on the defendant within 120 days after the incident or within such longer period as a court in which the action may be commenced may authorize, on motion made before or after the expiry of the 120-day period;",
};

export const S_INSURANCE_258_3_1_ON_REQUEST: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (1) (c)-(f)",
  quote:
    "(c) the plaintiff provided the defendant with the information prescribed by the regulations within the time period prescribed by the regulations; (d) the plaintiff has, at the defendant's expense, undergone examinations by one or more persons selected by the defendant who are members of Colleges as defined in the Regulated Health Professions Act, 1991, if the defendant requests the examinations within 90 days after receiving the notice under clause (b); (e) the plaintiff has provided the defendant with a statutory declaration describing the circumstances surrounding the incident and the nature of the claim being made, if the statutory declaration is requested by the defendant; and (f) the plaintiff has provided the defendant with evidence of the plaintiff's identity, if evidence of the plaintiff's identity is requested by the defendant.",
};

export const S_INSURANCE_258_3_2_COPY_TO_INSURER: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (2)",
  quote:
    "An insured who receives a notice under clause (1) (b) shall give a copy of the notice to the insurer within seven days of receiving the notice.",
};

export const S_INSURANCE_258_3_4_CONTENTS: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (4)",
  quote: "The notice under clause (1) (b) shall inform the person to whom it is given of the obligation under subsection (2).",
};

export const S_INSURANCE_258_3_5_LIMITS: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (5)",
  quote:
    "An examination under clause (1) (d) shall not be unnecessarily repetitious and shall not involve a procedure that is unreasonable or dangerous.",
};

export const S_INSURANCE_258_3_6_QUESTIONS: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (6)",
  quote: "A person examined under clause (1) (d) shall answer the questions of the examiner relevant to the examination.",
};

export const S_INSURANCE_258_3_7_REPORT: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (7)",
  quote:
    "If a person who performs an examination under clause (1) (d) gives a report on the examination to the defendant, the defendant shall ensure that the plaintiff receives a copy of the report within 60 days after the defendant receives the report.",
};

export const S_INSURANCE_258_3_10_SERVICE: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (10)",
  quote: "Section 33 applies, with necessary modifications, to the service of a notice under clause (1) (b).",
};

export const S_INSURANCE_258_3_8_INTEREST: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (8)",
  quote:
    "In an action for loss or damage from bodily injury or death arising directly or indirectly from the use or operation of an automobile, no prejudgment interest shall be awarded under section 128 of the Courts of Justice Act for any period of time before the plaintiff served the notice under clause (1) (b).",
};

export const S_INSURANCE_258_3_9_COSTS: RuleCitation = {
  sourceId: "insurance-act",
  pinpoint: "s. 258.3 (9)",
  // "non- compliance" is the vendored text's own hyphenation, kept verbatim.
  quote:
    "Despite subsection (1), a person may commence an action without complying with subsection (1), but the court shall consider the non- compliance in awarding costs.",
};

export const S_OLA_6_1_NOTICE: RuleCitation = {
  sourceId: "occupiers-liability-act",
  pinpoint: "s. 6.1 (1)",
  quote:
    "No action shall be brought for the recovery of damages for personal injury caused by snow or ice against a person or persons listed in subsection (2) unless, within 60 days after the occurrence of the injury, written notice of the claim, including the date, time and location of the occurrence, has been personally served on or sent by registered mail to at least one person listed in subsection (2).",
};

export const S_OLA_6_1_2_WHO: RuleCitation = {
  sourceId: "occupiers-liability-act",
  pinpoint: "s. 6.1 (2)",
  quote:
    "The persons referred to in subsection (1) are the following: 1. An occupier. 2. An independent contractor employed by the occupier to remove snow or ice on the premises during the relevant period in which the injury occurred.",
};

export const S_OLA_6_1_5_DEATH: RuleCitation = {
  sourceId: "occupiers-liability-act",
  pinpoint: "s. 6.1 (5)",
  quote:
    "Failure to give notice in accordance with subsection (1) is not a bar to the action in the case of the death of the injured person as a result of the injury.",
};

export const S_OLA_6_1_6_EXCUSE: RuleCitation = {
  sourceId: "occupiers-liability-act",
  pinpoint: "s. 6.1 (6)",
  quote:
    "Failure to give notice in accordance with subsection (1) or insufficiency of the notice is not a bar to the action if a judge finds that there is reasonable excuse for the want or the insufficiency of the notice and that the defendant is not prejudiced in its defence.",
};

/* ---------------------------------------------------------------------------
 * CLAIM-BARRING PROVISIONS FOR THE CLAIM-TYPE PROFILES
 *
 * Every quote below was extracted FROM THE VENDORED TEXT by a script, not
 * transcribed. Transcribing a 400-character statutory sentence by hand is an
 * invitation to drop a word, and a dropped word in a claim-barring provision is
 * the worst kind of error this repository can make.
 *
 * Two of these are scoping provisions rather than deadlines, and they are here
 * because without them the deadlines beside them would be stated far too widely:
 *
 *   S_LS_7_SCOPE      — ss. 5 (1) and 6 apply ONLY to Ontario newspapers and
 *                       Ontario broadcasts. A profile that told everyone
 *                       defamed online that they had six weeks would frighten
 *                       people who have two years; one that told a newspaper
 *                       case it had two years would end the claim.
 *   S_CLPA_18_4_PROPERTY — the Crown's general rule is 60 days BEFORE starting;
 *                       for a property-duty claim it is 10 days AFTER the event.
 *                       Same section, opposite shape.
 * ------------------------------------------------------------------------- */

/** The Act's own heading for s. 18, shown above its words (Jason, 2026-10-27: option (b), nothing of ours). */
export const S_CLPA_18_HEADING: RuleCitation = {
  sourceId: "crown-liability-and-proceedings-act-2019",
  pinpoint: "s. 18",
  quote: "Notice of claim for damages required",
};

export const S_CLPA_18_1_NOTICE: RuleCitation = {
  sourceId: "crown-liability-and-proceedings-act-2019",
  pinpoint: "s. 18 (1)",
  quote:
    "No proceeding that includes a claim for damages may be brought against the Crown unless, at least 60 days before the commencement of the proceeding, the claimant serves on the Crown, in accordance with section 15, notice of the claim containing sufficient particulars to identify the occasion out of which the claim arose.",
};

export const S_CLPA_18_3_EXTENSION: RuleCitation = {
  sourceId: "crown-liability-and-proceedings-act-2019",
  pinpoint: "s. 18 (3)",
  quote:
    "If a notice of claim is served under subsection (1) before the expiry of a limitation period applicable with respect to the claim but the 60-day period referred to in that subsection ends after the expiry of the limitation period, the limitation period is extended to the last instant of the seventh day following the end of the 60-day period.",
};

export const S_CLPA_18_4_PROPERTY: RuleCitation = {
  sourceId: "crown-liability-and-proceedings-act-2019",
  pinpoint: "s. 18 (4)",
  quote:
    "Despite subsection (1), no proceeding that includes a claim for damages may be brought against the Crown under clause 8 (1) (b) unless the notice required by subsection (1) is served on the Crown in accordance with section 15 no later than 10 days after the occurrence of the event out of which the claim arises.",
};

/*
 * WHO THE CROWN NOTICE IS FOR (Charter re-test 2026-10-26). The chat raised the 60-day notice
 * in s. 18 for a claim against a municipal police service without saying it is a notice to the
 * Crown. These are the Acts' own words for who "the Crown" is, and who answers for which police.
 */
export const S_CLPA_1_CROWN: RuleCitation = {
  sourceId: "crown-liability-and-proceedings-act-2019",
  pinpoint: "s. 1",
  quote: "\"Crown\" means the Crown in right of Ontario",
};

export const S_CSPA_47_1_BOARD_LIABLE: RuleCitation = {
  sourceId: "community-safety-and-policing-act",
  pinpoint: "s. 47 (1)",
  quote: "A police service board is liable for the acts or omissions of members of its police service committed in the course of their employment.",
};

export const S_CSPA_49_1_BOARD_SUED: RuleCitation = {
  sourceId: "community-safety-and-policing-act",
  pinpoint: "s. 49 (1)",
  quote: "A police service board may contract, sue and be sued in its own name.",
};

export const S_CSPA_63_1_OPP_CROWN: RuleCitation = {
  sourceId: "community-safety-and-policing-act",
  pinpoint: "s. 63 (1)",
  quote: "The Crown in right of Ontario is liable for the acts or omissions of members of the Ontario Provincial Police committed in the course of their employment.",
};

export const S_LS_5_1_NOTICE: RuleCitation = {
  sourceId: "libel-and-slander-act",
  pinpoint: "s. 5 (1)",
  quote:
    "No action for libel in a newspaper or in a broadcast lies unless the plaintiff has, within six weeks after the alleged libel has come to the plaintiff's knowledge, given to the defendant notice in writing, specifying the matter complained of, which shall be served in the same manner as a statement of claim or by delivering it to a grown-up person at the chief office of the defendant.",
};

export const S_LS_6_LIMITATION: RuleCitation = {
  sourceId: "libel-and-slander-act",
  pinpoint: "s. 6",
  quote:
    "An action for a libel in a newspaper or in a broadcast shall be commenced within three months after the libel has come to the knowledge of the person defamed, but, where such an action is brought within that period, the action may include a claim for any other libel against the plaintiff by the defendant in the same newspaper or the same broadcasting station within a period of one year before the commencement of the action.",
};

export const S_LS_7_SCOPE: RuleCitation = {
  sourceId: "libel-and-slander-act",
  pinpoint: "s. 7",
  quote:
    "Subsection 5 (1) and section 6 apply only to newspapers printed and published in Ontario and to broadcasts from a station in Ontario.",
};

export const S_TRUSTEE_38_3_LIMITATION: RuleCitation = {
  sourceId: "trustee-act",
  pinpoint: "s. 38 (3)",
  quote:
    "An action under this section shall not be brought after the expiration of two years from the death of the deceased.",
};

// ------------------------------------------------------------ civil and family counting
//
// Moved here from civilStages.ts and familyStages.ts (2026-10-05) so the
// deadline engine can cite them when it computes civil and family dates.

const civilRule = (pinpoint: string, quote: string): RuleCitation => ({
  sourceId: "rules-of-civil-procedure",
  pinpoint,
  quote,
});

const familyRule = (pinpoint: string, quote: string): RuleCitation => ({
  sourceId: "family-law-rules",
  pinpoint,
  quote,
});

/** Days between two events, "at least" included, and the next-day rule for holidays. */
export const RCP_3_01_COUNT = civilRule(
  "r. 3.01 (1) (a), (c)",
  "(a) where there is a reference to a number of days between two events, they shall be counted by excluding the day on which the first event happens and including the day on which the second event happens, even if they are described as clear days or the words \"at least\" are used; ... (c) where the time for doing an act expires on a holiday, the act may be done on the next day that is not a holiday;",
);

/** Periods of seven days or less: holidays (which include Saturdays and Sundays) are not counted. */
export const RCP_3_01_SHORT = civilRule(
  "r. 3.01 (1) (a), (b)",
  "(a) where there is a reference to a number of days between two events, they shall be counted by excluding the day on which the first event happens and including the day on which the second event happens, even if they are described as clear days or the words \"at least\" are used; (b) where a period of seven days or less is prescribed, holidays shall not be counted;",
);

export const RCP_1_03_HOLIDAY = civilRule(
  "r. 1.03 (1)",
  "\"holiday\" means, (a) any Saturday or Sunday, (b) New Year's Day, (b.1) Family Day, (c) Good Friday, (d) Easter Monday, (e) Victoria Day, (f) Canada Day, (g) Civic Holiday, (h) Labour Day, (i) Thanksgiving Day, (j) Remembrance Day, (k) Christmas Day, (l) Boxing Day, and (m) any special holiday proclaimed by the Governor General or the Lieutenant Governor,",
);

export const F_R3_1_COUNTING = familyRule(
  "r. 3 (1)",
  "In these rules or an order, the number of days between two events is counted as follows: 1. The first day is the day after the first event. 2. The last day is the day of the second event.",
);

export const F_R3_2_SHORT = familyRule(
  "r. 3 (2)",
  "If a rule or order provides a period of less than seven days for something to be done, Saturdays, Sundays and other days when all court offices are closed do not count as part of the period.",
);

export const F_R3_3_CLOSED = familyRule(
  "r. 3 (3)",
  "If the last day of a period of time under these rules or an order falls on a day when court offices are closed, the period ends on the next day they are open.",
);

// --- Rule 76, set against the amount the user recorded (amountNotes.ts,
// --- page review 2026-10-07).

export const RCP_76_02_1_MANDATORY = civilRule(
  "r. 76.02 (1)",
  "The procedure set out in this Rule shall be used in an action if the following conditions are satisfied: 1. The plaintiff's claim is exclusively for one or more of the following: i. Money. ii. Real property. iii. Personal property. 2. The total of the following amounts is $200,000 or less exclusive of interest and costs:",
);

export const RCP_76_02_3_OPTIONAL = civilRule(
  "r. 76.02 (3)",
  "The procedure set out in this Rule may be used in any other action at the option of the plaintiff, subject to subrules (4) to (9).",
);

export const RCP_76_02_4_SAY_SO = civilRule(
  "r. 76.02 (4)",
  "The statement of claim (Form 14A, 14B or 14D) or notice of action (Form 14C) shall indicate that the action is being brought under this Rule.",
);

// ---- Rules-only pages: quotes added by the approved legal changes of 2026-11-21 (changes 103 to 114), word for word
// from the saved Rules of the Small Claims Court. Where a page now shows a subrule in full, it has its own constant, so
// the shorter quote other places rest on (stageSequence.ts) is unchanged.
export const R_15_01_AFTER_JUDGMENT = scc(
  "r. 15.01 (6)",
  "A motion that is made after judgment has been signed shall be served on all parties, including those who have been noted in default.",
);
export const R_15_01_SUPPLEMENTARY = scc(
  "r. 15.01 (5)",
  "The moving party may serve a supplementary affidavit on every party who has filed a claim or defence and file it, with proof of service, at least two days before the hearing date.",
);
export const R_15_05_ADJOURNMENT = scc(
  "r. 15.05",
  "A motion shall not be adjourned at a party's request before the hearing date unless the written consent of all parties is filed when the request is made, unless the court orders otherwise.",
);
export const R_9_03_NO_DISPUTE_FULL = scc(
  "r. 9.03 (2)",
  "If the plaintiff does not dispute the proposal within the 20-day period referred to in subrule (3), (a) the defendant shall make payment in accordance with the proposal as if it were a court order; (b) the plaintiff may serve a notice of default of payment (Form 20L) on the defendant if the defendant fails to make payment in accordance with the proposal; and (c) the clerk shall sign judgment for the unpaid balance of the undisputed amount on the filing of an affidavit of default of payment (Form 20M) by the plaintiff swearing, (i) that the defendant failed to make payment in accordance with the proposal, (ii) to the amount paid by the defendant and the unpaid balance, and (iii) that 15 days have passed since the defendant was served with a notice of default of payment.",
);
export const R_9_03_NO_APPEARANCE = scc(
  "r. 9.03 (6)",
  "If the defendant does not appear at the hearing, the clerk may sign default judgment against the defendant for the part of the claim that has been admitted and shall serve a default judgment (Form 11B) on the defendant in accordance with subrule 8.01 (4).",
);
export const R_9_03_DEFAULT_ON_ORDER = scc(
  "r. 9.03 (7)",
  "Unless the referee or other person specifies otherwise in the order as to terms of payment, if the defendant fails to make payment in accordance with the order, the clerk shall sign judgment for the unpaid balance on the filing of an affidavit by the plaintiff swearing to the default and stating the amount paid and the unpaid balance.",
);
export const R_16_1_01_TMC_COSTS = scc(
  "r. 16.1.01 (5)",
  "The court may award costs against a person who attends a trial management conference if, in the opinion of the court, the person is so inadequately prepared as to frustrate the purposes of the conference.",
);
export const R_16_1_02_TMC_DISCUSS = scc(
  "r. 16.1.02 (2)",
  "At the trial management conference, the parties and their representatives shall openly and frankly discuss the issues involved in the action.",
);
export const R_14_01_1_WRITING = scc(
  "r. 14.01.1 (1)",
  "An offer to settle, an acceptance of an offer to settle and a notice of withdrawal of an offer to settle shall be in writing.",
);
export const R_14_03_DEEMED_WITHDRAWN = scc(
  "r. 14.03 (2)",
  "If an offer to settle specifies a date after which it is no longer available for acceptance, and has not been accepted on or before that date, the offer shall be deemed to have been withdrawn on the day after that date.",
);
export const R_14_07_SELF_REPRESENTED = scc(
  "r. 14.07 (3)",
  "If an amount is awarded under subrule (1) or (2) to a self- represented party, the court may, despite rule 19.05, also award the party an amount not exceeding $1,500 as compensation for inconvenience and expense.",
);
export const R_20_10_REQUEST_DOCUMENTS = scc(
  "r. 20.10 (2)",
  "The creditor's request shall be accompanied by, (a) an affidavit for enforcement request (Form 20P) setting out, (i) the date of the order and the amount awarded, (ii) the territorial division in which the order was made, (iii) the rate of postjudgment interest payable, (iv) the total amount of any payments received since the order was granted, and (v) the amount owing, including postjudgment interest; and (b) a certificate of judgment (Form 20A), if the order was made in another territorial jurisdiction.",
);
export const R_20_10_ORDER_IN_FORCE = scc(
  "r. 20.10 (8)",
  "While an order as to payment is in force, no step to enforce the judgment may be taken or continued against the debtor by a creditor named in the order, except issuing a writ of seizure and sale of land and filing it with the sheriff.",
);
export const R_20_11_REFUSES = scc(
  "r. 20.11 (1)",
  "If a person on whom a notice of examination has been served under rule 20.10 attends the examination but refuses to answer questions or to produce records or documents, the court may order the person to attend before it for a contempt hearing.",
);
export const R_20_11_FAILS_TO_ATTEND = scc(
  "r. 20.11 (2)",
  "If a person on whom a notice of examination has been served under rule 20.10 fails to attend the examination, the court may order the person to attend before it for a contempt hearing under subsection 30 (1) of the Courts of Justice Act.",
);
export const R_20_08_PAY_CLERK = scc(
  "r. 20.08 (9)",
  "A garnishee who admits owing a debt to the debtor shall pay it to the clerk in the manner prescribed by the notice of garnishment, and the amounts paid into court shall not exceed the portion of the debtor's wages that are subject to seizure or garnishment under section 7 of the Wages Act.",
);
export const R_20_08_HEARING = scc(
  "r. 20.08 (15)",
  "At the request of a creditor, debtor, garnishee, co-owner of the debt or any other interested person, the clerk shall schedule a garnishment hearing.",
);
export const R_20_02_PERIODIC_IN_FORCE = scc(
  "r. 20.02 (2)",
  "While an order for periodic payment is in force, no step to enforce the judgment may be taken or continued against the debtor by a creditor named in the order, except issuing a writ of seizure and sale of land and filing it with the sheriff.",
);
export const R_20_02_PERIODIC_TERMINATES = scc(
  "r. 20.02 (4)",
  "An order for periodic payment terminates on the day that is 15 days after the creditor serves the debtor with the notice of default of payment, unless a consent (Form 13B) in which the creditor waives the default is filed within the 15-day period.",
);
export const R_11_2_01_DISMISS_ON_CONSENT = scc(
  "r. 11.2.01 (1)",
  "The clerk shall, on the filing of a request for clerk's order on consent (Form 11.2A), make an order granting the relief sought, including costs, if the following conditions are satisfied: 1. The relief sought is, ... vi. dismissing an action. 2. The request is signed by all parties (including any party to be added, deleted or substituted) and states, i. that each party has received a copy of the request, and ii. that no party that would be affected by the order is under disability.",
);
export const R_12_01_AMEND_FULL = scc(
  "r. 12.01 (1)",
  "A plaintiff's or defendant's claim and a defence to a plaintiff's or defendant's claim may be amended by filing with the clerk an amended claim or defence that meets the following requirements: 1. It shall be marked \"Amended\". 2. Any additions shall be underlined, and any other changes identified. 3. A copy of any document on which the amended claim or defence is based shall be attached to it, or, if the document is not available, the amended claim or defence shall state the reason why the document is not attached.",
);
export const R_12_01_DOCUMENT_AGAIN = scc(
  "r. 12.01 (1.1)",
  "Paragraph 3 of subrule (1) applies even if a copy of the document was attached to a previously filed version of the claim or defence.",
);
export const R_12_01_ADDED_PARTY = scc(
  "r. 12.01 (4)",
  "A person added as a party shall be served with the claim as amended, except that if the person is added as a party at trial, the court may dispense with service of the claim.",
);
export const R_12_02_ORDERS_FULL = scc(
  "r. 12.02 (2)",
  "In connection with an order striking out or amending a document under subrule (1), the court may do one or more of the following: 1. In the case of a claim, order that the action be stayed or dismissed. 2. In the case of a defence, strike out the defence and grant judgment. 2.1 In the case of a motion, order that the motion be stayed or dismissed. 3. Impose such terms as are just.",
);
export const R_12_02_SUBMISSION_FULL = scc(
  "r. 12.02 (4)",
  "Unless the court orders otherwise, an order under subrule (3) shall be made on the basis of written submissions in accordance with the following procedures: 1. The court shall direct the clerk to send notice by mail to the plaintiff that the court is considering making the order. 2. The plaintiff may, within 20 days after receiving the notice, file with the court a written submission, no more than four pages in length, responding to the notice. 3. If the plaintiff does not file a written submission that complies with paragraph 2, the court may make the order without any further notice to the plaintiff or to any other party. 4. If the plaintiff files a written submission that complies with paragraph 2, the court may direct the clerk to send a copy of the submission by mail to any other party. 5. A party who receives a copy of the plaintiff's submission may, within 10 days after receiving the copy, file with the court a written submission, no more than four pages in length, responding to the plaintiff's submission, and shall send a copy of the responding submission by mail to the plaintiff, and, on the request of any other party, to that party.",
);
export const R_12_02_MAILED_RECEIVED = scc(
  "r. 12.02 (6)",
  "A document required under this rule to be sent by mail shall be mailed in the manner described in subrule 8.07 (1), and is deemed to have been received on the fifth day after it is mailed.",
);
// The owner's live test of L-1, 27 Dec 2026, item 2: a person sued under the business name they carry on business in
// (page 1's "Who are you making the claim against?", PartiesStep.tsx; corpus oreg-258-98-small-claims-rules.txt line 855).
export const R_5_06_BUSINESS_NAME = scc(
  "r. 5.06 (1)",
  "If a person carries on business in a business name other than his or her own name, a proceeding may be commenced by or against the person using the business name.",
);
