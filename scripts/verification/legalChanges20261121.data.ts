/**
 * The approved legal wording changes of 2026-11-21 that land in the PUBLISHED answers' prose sections
 * (stageAnswers.published.json: "What is happening", "What to do next", "What happens after"), as data.
 *
 * One entry per change (Part 3 of "CourtSimplified: approved legal wording changes (from the legal review,
 * 2026-11-21)"). `text` is the approved text, word for word. `kind`:
 *   - "replace": `target` (the current text) becomes `text`;
 *   - "after":   `text` is added right after `target` (an anchor sentence that stays);
 *   - "end":     `text` is added at the end of the section;
 *   - "cite":    the wording is unchanged and only the sentence `target`'s supporting quote changes.
 * `quotes` are the passages of the saved official text each new sentence rests on; each must be found word for word
 * in the named saved source (docs/sources/corpus/<sourceId>.txt).
 *
 * "Your deadline" changes and the rules-only pages are not here: they are made at their one source, the stage map
 * (stageMap.ts, civilStages.ts, familyStages.ts, citations.ts), and checked by verifyLegalChanges20261121.ts from it.
 */

export type ProseSection = "whatsHappening" | "whatToDoNext" | "whatHappensAfter";
export type Quote = { sourceId: string; quote: string };
export type ProseChange = {
  n: number;
  stages: string[];
  section: ProseSection;
  kind: "replace" | "after" | "end" | "cite";
  target?: string;
  text: string;
  quotes: Quote[];
  /**
   * The approved text typed a fee, which the one fee owner now shows on the step's card (site owner, 28 Dec 2026, Job 1:
   * courtFees.ts). The answer keeps `kept` (the approved text without the fee; null when it was only the fee), the typed
   * text is gone, and the step's card lists `ids`.
   */
  fee?: { kept: string | null; ids: string[] };
};

const SCC = "oreg-258-98-small-claims-rules";
const FEES = "oreg-332-16-small-claims-fees";
const LIM = "limitations-act-2002";
const INS = "insurance-act";
const RCP = "rules-of-civil-procedure";
const FLR = "family-law-rules";
const FRSAEA = "family-responsibility-support-arrears-enforcement-act";
const CJA = "cja-courts-of-justice-act";

const q = (sourceId: string, ...quotes: string[]): Quote[] => quotes.map((quote) => ({ sourceId, quote }));

const SET_ASIDE_AFTER_MISSED_TRIAL =
  "If a judgment is made against you because you did not attend, you can ask the court to set it aside or vary it. You must make the motion within 30 days after you become aware of the judgment, unless the court extends that time because of special circumstances.";
const R_17_01_4_5 = q(SCC,
  "The court may set aside or vary, on such terms as are just, a judgment obtained against a party who failed to attend at the trial.",
  "the party who failed to attend makes a motion for the order within 30 days after becoming aware of the judgment",
  "the court is satisfied that there are special circumstances that justify the extension");
const ENVELOPE = q(SCC,
  "If an attempt is made to effect personal service at an individual's place of residence and for any reason personal service cannot be effected, the document may be served by, (a) leaving a copy in a sealed envelope addressed to the individual at the place of residence with anyone who appears to be an adult member of the same household;");
const DEFAULT_JUDGMENT_SERVED = "The clerk then serves a copy of a default judgment on you by mail or email.";
const R_8_01_4 = q(SCC, "A default judgment (Form 11B) shall be served by the clerk on all parties named in the claim by mail or by email.");
const CONFER_FAILURE =
  "If you do not confer as required, the court may make any order that is appropriate. This includes postponing the conference until you have conferred, and ordering costs whether or not the conference is postponed.";
const R_17_3_3 = q(FLR,
  "If a party fails to comply with subrule (3.1), the court may, for greater certainty, make any order under subrule 1 (8.1) that is appropriate in the circumstances, including, (a) an order postponing the conference until the requirements of subrule (3.1) are met; and (b) an order for costs, regardless of whether the conference is postponed.");
const CONFERENCE_COSTS =
  "Costs are not awarded at a conference unless a party was not prepared, did not serve the required documents, did not make any required disclosure, made the conference unproductive in another way, or otherwise did not follow the rules. If so, the judge must order that party to pay the costs of the conference immediately and decide the amount.";
const R_17_18 = q(FLR,
  "Costs shall not be awarded at a conference unless a party to the conference was not prepared, did not serve the required documents, did not make any required disclosure, otherwise contributed to the conference being unproductive or otherwise did not follow these rules, in which case the judge shall, despite subrule 24 (1), (a) order the party to pay the costs of the conference immediately; (b) decide the amount of the costs; and (c) give any directions that are needed.");
const SPECIAL_SERVICE_PERSONAL =
  "Unless the court orders otherwise, it must be served by leaving a copy with the person, as rule 6 (3) (a) sets out. It usually must be served by someone other than the party.";
const R_6_4_SUMMONS = [
  ...q(FLR, "by questioning the other party, in which case the party shall serve the other party with a summons to witness (Form 23) by special service in accordance with subrule 6 (4)"),
  ...q(FLR, "Special service of the following documents shall be carried out only by a method set out in clause (3) (a), unless the court orders otherwise:"),
  ...q(FLR, "Subject to subrule (4.2), special service of the following documents shall be carried out by a person other than the party required to serve the document:"),
  ...q(FLR, "Subrule (4.1) does not apply if, (a) the party required to serve the document or the person being served is a person referred to in clause 8 (6) (c) (officials, agencies, etc.); or (b) the court orders otherwise."),
];
const LATE_FILING_QUOTES = q(FLR,
  "The staff at a court office shall refuse to accept a document that a person asks to file after, (a) the time specified in these rules; or (b) the later time specified in a consent under subrule (6), a statute that applies to the case, or a court order.",
  "The parties may, by consent in writing, change any time set out in these rules, except that they may not change a time set out in,",
  "The court may make an order to lengthen or shorten any time set out in these rules or in an order, subject to any limitations provided for by these rules.");
const CHILD_SUPPORT_EVIDENCE = q(FLR,
  "Unless a motion to change a child support order or agreement is proceeding on the consent of the parties and any assignee, if a party asks that an order be made under this rule that is not in accordance with the tables in the applicable child support guidelines, the support recipient and the support payor shall each serve and file the evidence required by the following sections of the applicable child support guidelines, or the evidence that is otherwise necessary to satisfy the court that it should make the order asked for:");
const REG_155_18_STAY = "In an appeal of an order under sections 53.1 to 53.5 of Ontario Regulation 155/18, the order is stayed (paused) until the appeal is decided, unless the court orders otherwise.";
const R_38_45_1 = q(FLR,
  "For an appeal of an order made under sections 53.1 to 53.5 of Ontario Regulation 155/18",
  "the order is stayed until the disposition of the appeal, unless the court orders otherwise.");
const R_27_4_SUBRULES = "Rule 27 (4) lists them as subrules 13 (6), (7) or (7.1), (11), (12), (15) and (16). Subrule 13 (6) has since been revoked.";
const R_27_4 = q(FLR,
  "If a party is required under this rule to give a financial statement, the following subrules apply with necessary changes: 13 (6) (full disclosure) 13 (7) or (7.1) (income tax documents) 13 (11) (insufficient financial information) 13 (12) (updating financial statement) 13 (15) (correcting and updating) 13 (16) (order to file statement)",
  "Revoked: O. Reg. 69/15, s. 3 (7).");
const R_14_19 = q(FLR,
  "The affidavit may also contain information that the person learned from someone else, but only if, (a) the source of the information is identified by name and the affidavit states that the person signing it believes the information is true; and (b) in addition, if the motion is a contempt motion under rule 31, the information is not likely to be disputed.");

/**
 * Change 125 (site-wide wording rule): the rule's own word, with the plain word in brackets for stay, suspend and
 * forthwith; "immediately" and "as soon as" as the rule says them. Meaning unchanged, so each new sentence carries the
 * quote its old sentence was already verified with (`quotes: []` = carry the old sentence's verified quote(s)).
 */
const w = (stage: string, section: ProseSection, target: string, text: string): ProseChange =>
  ({ n: 125, stages: [stage], section, kind: target ? "replace" : "end", target: target || undefined, text, quotes: [] });

export const CHANGE_125: ProseChange[] = [
  // STAY
  w("defendant:judgment-against-me", "whatsHappening",
    "Serving and filing a notice of appeal puts the money parts on hold until the appeal ends, unless an appeal judge lifts it.",
    "Serving and filing a notice of appeal stays (pauses) the money parts of the order until the appeal is decided, unless a judge of the appeal court orders that the stay does not apply."),
  w("civil:defendant:default-judgment-against-me", "whatHappensAfter",
    "If the court refuses to set aside the judgment, an appeal from that refusal does not by itself put the judgment on hold. Putting it on hold is called a stay.",
    "If the court refuses to set aside the judgment, an appeal from that refusal does not by itself stay (pause) the judgment."),
  w("civil:plaintiff:judgment-unpaid", "whatHappensAfter",
    "If a notice of appeal is delivered, the parts of the order for paying money are put on hold. The hold lasts until the appeal is decided.",
    "If a notice of appeal is delivered, it stays (pauses) the parts of the order for paying money until the appeal is decided."),
  w("civil:plaintiff:judgment-unpaid", "whatHappensAfter",
    "It does not cover parts that award support or enforce a support order.",
    "The stay does not cover parts that award support or enforce a support order."),
  w("civil:plaintiff:judgment-unpaid", "whatHappensAfter",
    "A judge of the appeal court may order that the hold does not apply.",
    "A judge of the appeal court may order that the stay does not apply."),
  w("civil:plaintiff:judgment-unpaid", "whatHappensAfter",
    "While an order is on hold, no steps may be taken under it or to enforce it, except as a judge of the appeal court orders or as the rules allow.",
    "While an order is stayed, no steps may be taken under it or to enforce it, except as a judge of the appeal court orders or as the rules allow."),
  w("civil:plaintiff:judgment-unpaid", "whatHappensAfter",
    "But no instruction or direction to enforce the writ may be given to a sheriff until the hold ends.",
    "But no instruction or direction to enforce the writ may be given to a sheriff while the stay remains in effect."),
  w("civil:plaintiff:judgment-unpaid", "whatHappensAfter",
    "An appeal from an order refusing to set aside a default judgment does not put that judgment on hold, but a court order may do so.",
    "An appeal from an order refusing to set aside a default judgment does not stay that judgment, but it may be stayed by order."),
  w("civil:defendant:judgment-being-enforced", "whatHappensAfter",
    "If you deliver a notice of appeal from the order, any part of it that says to pay money is put on hold until the appeal is decided.",
    "If you deliver a notice of appeal from the order, it stays (pauses) any part of the order that says to pay money until the appeal is decided."),
  w("civil:defendant:judgment-being-enforced", "whatHappensAfter",
    "But in that case, the default judgment may be put on hold by an order.",
    "But in that case, the default judgment may be stayed by order."),
  w("civil:defendant:judgment-being-enforced", "whatHappensAfter",
    "A judge of the appeal court may also order that the hold does not apply.",
    "A judge of the appeal court may also order that the stay does not apply."),
  ...(["civil:both:judgment-given", "civil:both:appeal-in-progress"] as const).flatMap((stage) => {
    const section: ProseSection = stage === "civil:both:judgment-given" ? "whatHappensAfter" : "whatsHappening";
    return [
      w(stage, section,
        stage === "civil:both:judgment-given" ? "Delivering a notice of appeal puts part of the order on hold until the appeal is decided." : "Delivering the notice of appeal puts part of the order on hold until the appeal is decided.",
        "Delivering a notice of appeal stays (pauses) part of the order until the appeal is decided."),
      w(stage, section, "The hold covers any part for paying money.", "The stay covers any part for paying money."),
      w(stage, section, "This hold does not apply to an appeal from an order refusing to set aside a default judgment.", "This stay does not apply to an appeal from an order refusing to set aside a default judgment."),
      w(stage, section, "A judge of the appeal court may order that the hold does not apply, on terms that are just.", "A judge of the appeal court may order that the stay does not apply, on terms that are just."),
    ];
  }),
  w("civil:plaintiff:wants-to-discontinue", "whatHappensAfter",
    "the court may put it on hold until they are paid.",
    "the court may order a stay (pause) of the later action until they are paid."),
  w("family:both:served-with-notice-of-appeal", "whatHappensAfter",
    "Serving a notice of appeal does not put a support order on hold, or an order that enforces one. It does put any other payment order in the order under appeal on hold until the appeal is decided.",
    "Serving a notice of appeal does not stay (pause) a support order or an order that enforces one. It does stay (pause), until the appeal is decided, any other payment order in the order under appeal."),
  w("family:applicant:uncontested-or-joint-divorce", "whatHappensAfter",
    "If those arrangements have not been made, it holds back the divorce until they are.",
    "If those arrangements have not been made, it must stay (pause) the granting of the divorce until they are."),
  // SUSPEND
  w("family:both:served-with-contempt-motion", "whatHappensAfter",
    "An order for jail or a fine may be put on hold on conditions.",
    "A contempt order for jail or a fine may be suspended (paused) on appropriate conditions."),
  w("civil:defendant:judgment-being-enforced", "whatToDoNext",
    "At the hearing, the court may, for example, change or pause periodic payments.",
    "At the hearing, the court may, for example, change or suspend (pause) periodic payments."),
  w("civil:defendant:judgment-being-enforced", "whatToDoNext",
    "Once the sheriff gets it, the sheriff must pause payments to the creditor under the notice until the motion is decided or abandoned.",
    "Once the sheriff gets it, the sheriff must suspend (pause) payments to the creditor under the notice until the motion is decided or abandoned."),
  // FORTHWITH
  w("civil:both:motion-scheduled", "whatHappensAfter",
    "Serve that notice of motion right away after the order comes to your attention.",
    "Serve that notice of motion forthwith (right away) after the order comes to your attention."),
  w("civil:both:discovery", "whatToDoNext", "Then you must serve a supplementary affidavit right away.", "Then you must forthwith (right away) serve a supplementary affidavit."),
  w("civil:both:discovery", "whatToDoNext", "If you get one, you must at once name a date within five days after it was served.", "If you get one, you must forthwith (right away) name a date within five days after it was served."),
  w("civil:plaintiff:ready-to-set-down", "whatToDoNext", "Then you file the trial record with proof of service right away.", "Then you file the trial record with proof of service forthwith (right away)."),
  w("civil:plaintiff:ready-to-set-down", "whatToDoNext", "You then file it with proof of service right away.", "You then file it with proof of service forthwith (right away)."),
  w("civil:both:simplified-procedure-after-defence", "whatToDoNext", "You must then file the notice right away, with proof of service.", "You must then file the notice forthwith (right away), with proof of service."),
  w("civil:both:served-with-amended-pleading", "whatsHappening", "Unless the court orders otherwise, it must be served right away on every party.", "Unless the court orders otherwise, it must be served forthwith (right away) on every party."),
  w("civil:both:served-with-amended-pleading", "whatHappensAfter", "Proof that the amended pleading was served must be filed right away.", "Proof that the amended pleading was served must be filed forthwith (right away)."),
  w("civil:defendant:judgment-being-enforced", "whatHappensAfter",
    "When the amount owing is paid, a creditor using garnishment must right away serve a notice of termination of garnishment (Form 60J) on the garnishee and the sheriff.",
    "When the amount owing is paid, a creditor using garnishment must forthwith (right away) serve a notice of termination of garnishment (Form 60J) on the garnishee and the sheriff."),
  // IMMEDIATELY / AS SOON AS
  w("family:applicant:application-filed-not-served", "whatToDoNext", "You must serve the application on every other party right away.", "You must serve the application on every other party immediately."),
  w("family:applicant:application-filed-not-served", "whatHappensAfter", "You then change the application to match and serve it on that respondent right away.", "You then change the application to match and serve it on that respondent immediately."),
  w("family:applicant:service-failed", "whatsHappening", "You must then make the needed change to the application and serve it on that respondent right away.", "You must then make the needed change to the application and serve it on that respondent immediately."),
  w("family:applicant:service-failed", "whatHappensAfter", "Unless the court orders otherwise, you must serve the order right away on all parties it affects.", "Unless the court orders otherwise, you must serve the order immediately on all parties it affects."),
  w("family:both:order-made-without-notice", "whatToDoNext",
    "Unless the court orders otherwise, the order must be served right away on every party affected, along with all the documents used on the motion.",
    "Unless the court orders otherwise, the order must be served immediately on every party affected, along with all the documents used on the motion."),
  w("family:both:settlement-conference-scheduled", "whatHappensAfter",
    "In that case, if a judge runs the conference, the judge must order that party to pay the costs of the conference right away.",
    "In that case, if a judge runs the conference, the judge must order that party to pay the costs of the conference immediately."),
  w("family:both:missed-or-unconfirmed-conference", "whatToDoNext",
    "In that case, the judge must order that party to pay the costs of the conference right away, decide the amount, and give any directions needed.",
    "In that case, the judge must order that party to pay the costs of the conference immediately, decide the amount, and give any directions needed."),
  w("family:both:support-order-not-paid", "whatToDoNext", "Whoever files or refiles a support order there must give notice right away.", "Whoever files or refiles a support order there must give notice immediately."),
  w("family:both:document-disclosure-requested", "whatToDoNext", "If so, you must right away serve a new affidavit with the correct list.", "If so, you must immediately serve a new affidavit with the correct list."),
  w("family:both:questioning", "whatHappensAfter", "If so, you must give the correct and complete information in writing to all parties right away.", "If so, you must give the correct and complete information in writing to all parties immediately."),
  w("family:applicant:amending-own-application", "whatHappensAfter", "Under rule 8, an application must be served right away on every other party.", "Under rule 8, an application must be served immediately on every other party."),
  w("family:both:served-with-notice-of-garnishment", "whatsHappening", "The garnishee must also right away send the other person a notice to co-owner of debt (Form 29C).", "The garnishee must also immediately send the other person a notice to co-owner of debt (Form 29C)."),
  w("family:both:served-with-notice-of-garnishment", "whatToDoNext", "The Director or clerk must pay out money received right away, even if a dispute has been filed.", "The Director or clerk must pay out money received immediately, even if a dispute has been filed."),
  w("civil:both:motion-scheduled", "whatToDoNext", "File them right away, with proof of service.", "File them immediately, with proof of service."),
  w("plaintiff:default-judgment-signed", "whatsHappening", "You can start right away.", "You can start immediately."),
  w("defendant:judgment-against-me", "whatsHappening", "If you must pay money, you are the debtor, and the creditor can enforce right away.", "If you must pay money, you are the debtor, and the creditor can enforce immediately."),
  w("family:before-filing:deciding-where-to-start", "whatHappensAfter", "It applies if a child may be taken out of Ontario right away.", "It applies if there is immediate danger that a child may be removed from Ontario."),
  w("family:both:case-in-wrong-municipality", "whatToDoNext",
    "Then the case must be moved right away to a place the rules name, unless the court orders otherwise.",
    "Then, immediately after the motion is heard, the case must be transferred to a place the rules name, unless the court orders otherwise."),
  w("family:both:financial-disclosure-missing", "whatsHappening",
    "must serve a new or corrected one right away.",
    "must serve a new or corrected one as soon as they discover the problem."),
];

export const PROSE_CHANGES: ProseChange[] = [
  // ---------------------------------------------------------------- Small Claims
  { n: 8, stages: ["plaintiff:trial-date-set"], section: "whatToDoNext", kind: "replace",
    target: "The court can issue a Summons to Witness (Form 18A) for a fee, and you serve it personally at least 10 days before trial, with attendance money.",
    text: "The court can issue a Summons to Witness (Form 18A); the fee is $33. You serve it personally at least 10 days before trial, with attendance money.",
    fee: { kept: "The court can issue a Summons to Witness (Form 18A). You serve it personally at least 10 days before trial, with attendance money.", ids: ["sc-summons"] },
    quotes: [...q(FEES, "On the issue of a summons to a witness, $33."), ...q(SCC, "A summons to witness (Form 18A) shall be served personally by the party who requires the presence of the witness, or by the party's representative, at least 10 days before the trial date;")] },
  { n: 9, stages: ["plaintiff:trial-date-set"], section: "whatHappensAfter", kind: "after",
    target: "If you do not attend, the judge may go ahead, dismiss the action and let the defendant prove their own claim, if any, or make another just order.",
    text: SET_ASIDE_AFTER_MISSED_TRIAL, quotes: R_17_01_4_5 },
  { n: 10, stages: ["before-filing:notice-deadline-missed"], section: "whatToDoNext", kind: "replace",
    target: "The fee is $108, or $228 if you already filed 10 or more claims at that office this calendar year.",
    text: "The fee is $108, or $228 if you have already filed 10 or more claims at that court office this calendar year.",
    quotes: q(FEES, "has already filed 10 or more claims in the same office in that calendar year"),
    fee: { kept: null, ids: ["sc-claim", "sc-claim-frequent"] } },
  { n: 11, stages: ["before-filing:limitation-period-may-have-passed"], section: "whatHappensAfter", kind: "replace",
    target: "The two years stop while you have no litigation guardian and are a minor, or can't sue due to a physical, mental or psychological condition.",
    text: "The two years do not run while you are a minor and have no litigation guardian for the claim. They also do not run while a physical, mental or psychological condition makes you unable to start a case, and you have no litigation guardian for the claim.",
    quotes: q(LIM,
      "The limitation period established by section 4 does not run during any time in which the person with the claim, (a) is a minor; and (b) is not represented by a litigation guardian in relation to the claim.",
      "The limitation period established by section 4 does not run during any time in which the person with the claim, (a) is incapable of commencing a proceeding in respect of the claim because of his or her physical, mental or psychological condition; and (b) is not represented by a litigation guardian in relation to the claim.") },
  { n: 12, stages: ["before-filing:limitation-period-may-have-passed"], section: "whatHappensAfter", kind: "replace",
    target: "The 15 years also stop in some cases, like while the other side wilfully hides the loss, but you must prove that.",
    text: "The 15 years do not run while you are a minor, or unable to start a case because of a physical, mental or psychological condition, and have no litigation guardian. They also do not run while the other side wilfully hides the loss, what caused it or who did it, or wilfully misleads you about whether a case is a fitting way to remedy it. You must prove that one of these applies.",
    quotes: q(LIM,
      "The limitation period established by subsection (2) does not run during any time in which, (a) the person with the claim, (i) is incapable of commencing a proceeding in respect of the claim because of his or her physical, mental or psychological condition, and (ii) is not represented by a litigation guardian in relation to the claim; (b) the person with the claim is a minor and is not represented by a litigation guardian in relation to the claim; or (c) the person against whom the claim is made, (i) wilfully conceals from the person with the claim the fact that injury, loss or damage has occurred, that it was caused by or contributed to by an act or omission or that the act or omission was that of the person against whom the claim is made, or (ii) wilfully misleads the person with the claim as to the appropriateness of a proceeding as a means of remedying the injury, loss or damage.",
      "The burden of proving that subsection (4) applies is on the person with the claim.") },
  { n: 13, stages: ["before-filing:notice-vehicle-injury"], section: "whatToDoNext", kind: "cite",
    target: "The notice must tell that person that, if they are insured, they must give their insurer a copy within seven days of getting it.",
    text: "The notice must tell that person that, if they are insured, they must give their insurer a copy within seven days of getting it.",
    quotes: q(INS,
      "An insured who receives a notice under clause (1) (b) shall give a copy of the notice to the insurer within seven days of receiving the notice.",
      "The notice under clause (1) (b) shall inform the person to whom it is given of the obligation under subsection (2).") },
  { n: 14, stages: ["defendant:served-defence-period-running"], section: "whatsHappening", kind: "after",
    target: "The first day is not counted, and if the last day is a holiday, the time ends on the next day that is not one.",
    text: "Under the Small Claims Court rules, every Saturday and Sunday counts as a holiday.",
    quotes: q(SCC, "\"holiday\" means, (a) any Saturday or Sunday") },
  { n: 14, stages: ["defendant:served-defence-period-running"], section: "whatsHappening", kind: "after",
    target: "If you ignore a claim, the plaintiff can get judgment with no further notice, as if there had been a trial.",
    text: DEFAULT_JUDGMENT_SERVED, quotes: R_8_01_4 },
  { n: 15, stages: ["defendant:defence-period-expired-not-yet-noted"], section: "whatHappensAfter", kind: "after",
    target: "The plaintiff can then get default judgment without further notice to you.",
    text: DEFAULT_JUDGMENT_SERVED, quotes: R_8_01_4 },
  { n: 16, stages: ["defendant:defence-filed"], section: "whatHappensAfter", kind: "replace",
    target: "If you miss the first conference and a second one you had notice of, the court may strike out your defence or make another just order.",
    text: "If you miss a first conference and then a second one you had notice of, the court may strike out your defence, dismiss your defendant's claim, if any, and let the plaintiff prove their claim. Or it may make some other order that is just.",
    quotes: q(SCC, "strike out the defence and dismiss the defendant's claim, if any, and allow the plaintiff to prove the plaintiff's claim", "make such other order as is just") },
  { n: 17, stages: ["defendant:trial-date-set"], section: "whatHappensAfter", kind: "end",
    text: SET_ASIDE_AFTER_MISSED_TRIAL, quotes: R_17_01_4_5 },
  { n: 19, stages: ["plaintiff:claim-issued-not-served"], section: "whatToDoNext", kind: "replace",
    target: "If you cannot serve a person at home, you can leave a copy with an adult who lives there, in a sealed envelope addressed to them.",
    text: "If you try to serve a person personally at their home and cannot, you can leave a copy in a sealed envelope addressed to them with anyone there who appears to be an adult member of their household.",
    quotes: ENVELOPE },
  { n: 20, stages: ["plaintiff:service-attempted-failed"], section: "whatToDoNext", kind: "replace",
    target: "If you cannot serve them at home, you can leave a copy with an adult who lives there, in a sealed envelope addressed to them.",
    text: "If you tried to serve them personally at their home and could not, you can leave a copy in a sealed envelope addressed to them with anyone there who appears to be an adult member of their household.",
    quotes: ENVELOPE },
  { n: 21, stages: ["plaintiff:claim-issued-not-served"], section: "whatToDoNext", kind: "end",
    text: "If the person you are suing is a partnership, you leave a copy with one of the partners, or with a person who seems to manage its main place of business. If it is a sole proprietorship, you leave a copy with the owner, or with a person who seems to manage its main place of business. Other kinds of parties, such as a municipality, a minor or a mentally incapable person, are served in the ways set out in rule 8.02 of the Rules of the Small Claims Court.",
    quotes: q(SCC,
      "on a partnership, by leaving a copy of the document with, (i) any one or more of the partners, or (ii) a person at the principal place of business of the partnership who appears to be in control or management of the place of business",
      "on a sole proprietorship, by leaving a copy of the document with, (i) the sole proprietor, or (ii) a person at the principal place of business of the sole proprietorship who appears to be in control or management of the place of business",
      "If a document is to be served personally, service shall be made,",
      "on a municipal corporation, by leaving a copy of the document with the chair, mayor, warden or reeve of the municipality") },
  { n: 124, stages: ["defendant:judgment-against-me"], section: "whatToDoNext", kind: "replace",
    target: "On a motion (Form 15A), the court may pause enforcement on just terms, or change when and how much you pay if things change.",
    text: "On a motion (Form 15A), the court may stay (pause) the enforcement of an order of the court, for such time and on such terms as are just, or change when and how much you pay if things change.",
    quotes: q(SCC, "stay the enforcement of an order of the court, for such time and on such terms as are just", "vary the times and proportions in which money payable under an order of the court shall be paid") },

  // ---------------------------------------------------------------- Civil
  { n: 24, stages: ["civil:plaintiff:claim-drafted-not-issued"], section: "whatsHappening", kind: "replace",
    target: "That 15-year period does not run during some times. One is when the person with the claim cannot sue because of their condition and has no litigation guardian.",
    text: "That 15-year period does not run during some times, including these two. One is while you are a minor and have no litigation guardian. The other is while a physical, mental or psychological condition makes you unable to start a case, and you have no litigation guardian.",
    quotes: q(LIM,
      "(a) the person with the claim, (i) is incapable of commencing a proceeding in respect of the claim because of his or her physical, mental or psychological condition, and (ii) is not represented by a litigation guardian in relation to the claim; (b) the person with the claim is a minor and is not represented by a litigation guardian in relation to the claim;") },
  { n: 25, stages: ["civil:defendant:served-defence-period-running"], section: "whatToDoNext", kind: "replace",
    target: "You must also plead anything you rely on to defeat the claim that might surprise the plaintiff, or raise a new issue, if you left it out.",
    text: "You must also plead anything you rely on to defeat the claim if leaving it out might surprise the plaintiff or raise a new issue.",
    quotes: q(RCP, "which, if not specifically pleaded, might take the opposite party by surprise or raise an issue that has not been raised in the opposite party's pleading") },
  { n: 26, stages: ["civil:defendant:served-with-third-party-claim"], section: "whatHappensAfter", kind: "after",
    target: "Once you have delivered a third party defence, you must be served with all later documents in the main action.",
    text: "After that, judgment in the main action on consent, or after the defendant in the main action is noted in default, can be obtained only on notice to you.",
    quotes: q(RCP, "judgment in the main action on consent or after the noting of the defendant in default may be obtained only on notice to the third party") },
  { n: 28, stages: ["civil:defendant:action-discontinued-counterclaim-pending"], section: "whatHappensAfter", kind: "after",
    target: "The discontinuance is not a defence to a later action, unless the order giving leave or a consent filed by the parties says otherwise.",
    text: "If your crossclaim or third party claim is treated as dismissed, that is not a defence to a later action, unless the court orders otherwise in those 30 days. If the plaintiff has to pay costs of the discontinued action and sues you again about the same subject before paying them, the court may order a stay (pause) of the subsequent action until the costs of the discontinued action have been paid.",
    quotes: q(RCP, "A deemed dismissal under this rule is not a defence to a subsequent action unless the court orders otherwise during the thirty-day period.", "may order a stay of the subsequent action until the costs of the discontinued action have been paid") },
  { n: 29, stages: ["civil:defendant:plaintiff-delaying"], section: "whatHappensAfter", kind: "after",
    target: "The dismissal is not a defence to a later action, unless the order dismissing the action says otherwise.",
    text: "If your crossclaim or third party claim is treated as dismissed, that is not a defence to a later action, unless the order dismissing the action says otherwise. If a crossclaim or third party claim is treated as dismissed, any party to it may make a motion about its costs within 30 days after that. If the action was dismissed with costs and the plaintiff sues you again about the same subject before paying them, the court may order a stay (pause) of the subsequent action until the costs of the dismissed action have been paid.",
    quotes: q(RCP,
      "is not a defence to a subsequent action unless the order dismissing the action provides otherwise",
      "If a crossclaim or third party claim is deemed to be dismissed, any party to the crossclaim or third party claim may, within thirty days after the deemed dismissal, make a motion respecting the costs of the crossclaim or third party claim.",
      "may order a stay of the subsequent action until the costs of the dismissed action have been paid") },
  { n: 31, stages: ["civil:defendant:action-dismissed-counterclaim-pending"], section: "whatHappensAfter", kind: "after",
    target: "The dismissal of the action for delay is not a defence to a later action, unless the order dismissing it says otherwise.",
    text: "If the action was dismissed with costs and the plaintiff sues you again about the same subject before paying them, the court may order a stay (pause) of the subsequent action until the costs of the dismissed action have been paid.",
    quotes: q(RCP, "may order a stay of the subsequent action until the costs of the dismissed action have been paid", "Rules 24.03 to 24.05 (effect of dismissal for delay), other than subrule 24.04 (1.1), apply to an action dismissed under subrule (1).") },
  { n: 32, stages: ["civil:both:motion-scheduled"], section: "whatHappensAfter", kind: "after",
    target: "At the hearing, the judge or officer may grant the order asked for, or dismiss or adjourn the motion, in whole or in part.",
    text: "If the moving party serves a notice of motion but does not file it, or does not come to the hearing, the motion is treated as abandoned, unless the court orders otherwise. If a motion is abandoned or treated as abandoned, a responding party who was served is entitled to the costs of the motion forthwith (right away), unless the court orders otherwise.",
    quotes: q(RCP,
      "A party who serves a notice of motion and does not file it or appear at the hearing shall be deemed to have abandoned the motion unless the court orders otherwise.",
      "Where a motion is abandoned or is deemed to have been abandoned, a responding party on whom the notice of motion was served is entitled to the costs of the motion forthwith, unless the court orders otherwise.") },
  { n: 35, stages: ["civil:both:offer-to-settle"], section: "whatHappensAfter", kind: "end",
    text: "Say a plaintiff settles with at least one defendant but not all of them, and the case goes on. This is a partial settlement agreement. The plaintiff must tell every other plaintiff and defendant who is not part of it the terms of the agreement, but not the amount. If the hearing has started, this must be done immediately. If not, it must be done within 7 days after the agreement is reached, or before any party to it takes another step in the case, whichever comes first. As soon as possible after that, and at least 7 days before the next court date, the plaintiff must record the terms in Form 49E, then serve it on every other party and file it with proof of service. If the plaintiff does not, the court may make orders such as costs, more discovery at the plaintiff's expense, or a stay (pause) of the proceeding.",
    quotes: q(RCP,
      "\"partial settlement agreement\" means a settlement agreement in a proceeding, whether written or unwritten, where, (a) at least one plaintiff and at least one defendant are parties to the agreement, (b) at least one defendant is not a party to the agreement,",
      "shall disclose the terms of the agreement, other than the monetary value of the settlement, if any, to every other plaintiff and defendant who is not a party to the agreement, (a) immediately after the agreement is reached, if the hearing of the proceeding has commenced; or (b) if the hearing of the proceeding has not commenced, no later than the earlier of, (i) seven days after the agreement is reached, and (ii) the taking of any further step in the proceeding by any party to the agreement.",
      "as soon as possible after the disclosure, and in any event no later than seven days before the next date on which the parties are scheduled to appear in court",
      "If a plaintiff fails to comply with subrule (4) or (5), the court may, on any other party's motion, (a) make an order for costs, regardless of the outcome of the proceeding; (b) order or permit further examinations for discovery, to be conducted at the plaintiff's expense;") },

  // ---------------------------------------------------------------- Family
  { n: 41, stages: ["family:respondent:answer-time-missed"], section: "whatToDoNext", kind: "after",
    target: "The court may make an order to lengthen or shorten a time set in the rules, subject to any limits the rules set.",
    text: "So to file a late answer, you need the other parties' written consent to a later time, or a court order giving you more time.",
    quotes: LATE_FILING_QUOTES },
  { n: 43, stages: ["family:respondent:answer-filed"], section: "whatToDoNext", kind: "after",
    target: "You also do not have to do this if there is a risk of domestic violence by a party who has no licensed representative.",
    text: CONFER_FAILURE, quotes: R_17_3_3 },
  { n: 44, stages: ["family:applicant:answer-received"], section: "whatToDoNext", kind: "after",
    target: "You also do not have to do this if there is a risk of domestic violence by a party who has no licensed representative.",
    text: CONFER_FAILURE, quotes: R_17_3_3 },
  { n: 45, stages: ["family:respondent:served-with-amended-application"], section: "whatsHappening", kind: "replace",
    target: "After an answer is filed, an applicant can amend without the court's permission in one way.",
    text: "After an answer is filed, an applicant can amend without the court's permission in one way, except in a child protection case.",
    quotes: q(FLR, "If an answer has been filed, by serving and filing an amended application in the manner set out in rule 8 and also filing the consent of all parties to the amendment.", "In a child protection case, if a significant change relating to the child happens after the original document is filed, (a) the applicant may serve and file an amended application, an amended plan of care or both") },
  { n: 46, stages: ["family:respondent:served-with-amended-application"], section: "whatToDoNext", kind: "after",
    target: "If the amendment adds one of these claims against you, you must serve and file a financial statement within the time for serving and filing an answer, even if you do not serve an answer.",
    text: "If your amended answer adds one of these claims, you must usually serve and file a financial statement with it.",
    quotes: q(FLR, "the party making the claim shall serve and file a financial statement (Form 13 or 13.1) with the document that contains the claim", "the party making the claim is not required to file a financial statement, unless the application, answer or motion also contains a property claim or a claim for exclusive possession of the matrimonial home and its contents.") },
  { n: 51, stages: ["family:both:case-conference-scheduled"], section: "whatHappensAfter", kind: "end",
    text: CONFERENCE_COSTS, quotes: R_17_18 },
  { n: 52, stages: ["family:both:financial-disclosure-missing"], section: "whatToDoNext", kind: "after",
    target: "To do so, they must serve the other party with a summons to witness (Form 23) by special service.",
    text: SPECIAL_SERVICE_PERSONAL, quotes: R_6_4_SUMMONS },
  { n: 54, stages: ["family:both:asking-to-change-final-order"], section: "whatToDoNext", kind: "after",
    target: "If the order or agreement was assigned, you must serve the assignee as if it were a party.",
    text: "If you do not serve the assignee, the court may later, on the assignee's motion, set aside the changed order as far as it affects the assignee's financial interest. You would have to prove it should not be set aside, and the assignee would usually get its full costs.",
    quotes: q(FLR,
      "The court may at any time, on motion by the assignee with notice to the other parties, set aside the changed order to the extent that it affects the assignee’s financial interest.",
      "The party who asked for the change has the burden of proving that the changed order should not be set aside.",
      "If the changed order is set aside, the assignee is entitled to full recovery of its costs of the motion to set aside, unless the court orders otherwise.") },
  { n: 55, stages: ["family:both:asking-to-change-final-order"], section: "whatToDoNext", kind: "after",
    target: "File the certificate no later than six days before a case conference.",
    text: "If you ask for a child support order that does not follow the tables in the child support guidelines, both the support recipient and the support payor must serve and file the evidence the guidelines require for that kind of order, or other evidence the court needs to make it. This does not apply if the motion is on the consent of the parties and any assignee.",
    quotes: CHILD_SUPPORT_EVIDENCE },
  { n: 57, stages: ["family:both:served-with-motion-to-change"], section: "whatToDoNext", kind: "after",
    target: "File the certificate no later than four days before a case conference.",
    text: "If either party asks for a child support order that does not follow the tables in the child support guidelines, both the support recipient and the support payor must serve and file the evidence the guidelines require for that kind of order, or other evidence the court needs to make it. This does not apply if the motion is on the consent of the parties and any assignee.",
    quotes: CHILD_SUPPORT_EVIDENCE },
  { n: 59, stages: ["family:both:trial-scheduled"], section: "whatHappensAfter", kind: "end",
    text: "If you serve a summons on the opposing party and they do not come to or stay in court as required, or refuse to be sworn or affirm, to answer a proper question, or to bring a document or thing named in the summons, the court may make a final order in favour of the party calling them, adjourn the case, or make any other appropriate order, including a contempt order.",
    quotes: q(FLR, "When an opposing party has been served with a summons under subrule (3), the court may make a final order in favour of the party calling the witness, adjourn the case or make any other appropriate order, including a contempt order, if the opposing party, (a) does not come to or remain in court as required by the summons; or (b) refuses to be sworn or to affirm, to answer any proper question or to bring any document or thing named in the summons.") },
  { n: 60, stages: ["family:both:support-order-not-paid"], section: "whatToDoNext", kind: "after",
    target: "If it is not filed there, the person owed the money may.",
    text: "A support deduction order can be enforced only by the Director, whether or not it is filed there.",
    quotes: q(FRSAEA, "Subject to section 4, no person other than the Director shall enforce a support deduction order, whether the order is filed in the Director’s office or not.") },
  { n: 61, stages: ["family:both:support-order-not-paid"], section: "whatToDoNext", kind: "cite",
    target: "Who uses these ways depends on where the order is.",
    text: "Who uses these ways depends on where the order is.",
    quotes: [...q(FRSAEA, "Subject to section 4, no person other than the Director shall enforce a support order that is filed in the Director’s office."), ...q(FLR, "If the Director enforces an order under the Family Responsibility and Support Arrears Enforcement Act, 1996, anything in these rules relating to enforcement by the person in whose favour the order was made applies to the Director.")] },
  { n: 63, stages: ["family:both:appealing-temporary-order"], section: "whatToDoNext", kind: "after",
    target: "If so, the motion for leave is combined with the notice of appeal.",
    text: "In that case, the time to serve the notice of motion for leave is 30 days instead of 15.",
    quotes: q(FLR, "6. The time period referred to in subrule 62.02 (5) for serving the notice of motion for leave to appeal shall be 30 days.", "the motion for leave to appeal shall be combined with the notice of appeal and heard together with the appeal") },
  { n: 65, stages: ["family:both:appealing-temporary-order"], section: "whatHappensAfter", kind: "end",
    text: "On an appeal to the Divisional Court, delivering a notice of appeal stays (pauses) any part of the order for the payment of money until the appeal is decided, except a part that awards support or enforces a support order.",
    quotes: q(RCP, "The delivery of a notice of appeal from an interlocutory or final order stays, until the disposition of the appeal, any provision of the order for the payment of money, except a provision that awards support or enforces a support order.") },
  { n: 69, stages: ["family:both:order-made-without-notice"], section: "whatsHappening", kind: "replace",
    target: "The other three are about serious harm from giving notice, or from the delay that serving it takes, such as when a child may soon be taken out of Ontario.",
    text: "The other three are about serious consequences from giving notice, or from the delay that serving it takes. Examples are an immediate danger that a child will be taken out of Ontario, or to the health or safety of a child or of the party making the motion.",
    quotes: q(FLR,
      "there is an immediate danger of a child’s removal from Ontario, and the delay involved in serving a notice of motion would probably have serious consequences;",
      "there is an immediate danger to the health or safety of a child or of the party making the motion, and the delay involved in serving a notice of motion would probably have serious consequences; or (d) service of a notice of motion would probably have serious consequences.") },
  { n: 71, stages: ["family:both:served-with-notice-of-appeal"], section: "whatHappensAfter", kind: "end", text: REG_155_18_STAY, quotes: R_38_45_1 },
  { n: 72, stages: ["family:both:final-order-made"], section: "whatHappensAfter", kind: "after",
    target: "It does stay any other payment order made under the order, until the appeal is decided.", text: REG_155_18_STAY, quotes: R_38_45_1 },
  { n: 73, stages: ["family:both:appealing-temporary-order"], section: "whatHappensAfter", kind: "after",
    target: "It does stay any other payment order made under the temporary order, until the appeal is decided.", text: REG_155_18_STAY, quotes: R_38_45_1 },
  { n: 75, stages: ["family:both:served-with-licence-suspension-notice"], section: "whatToDoNext", kind: "after",
    target: "If so, the court may still make the order if you or your lawyer undertakes to serve and file it within 20 days.",
    text: "If the proof of income is not served and filed within the 20 days, the court may, on the Director's motion, change or end the order to refrain without proof of a material change in circumstances.",
    quotes: q(FRSAEA, "When an undertaking is made under subsection (8), the court may change or terminate the order to refrain, without proof of a material change in circumstances, on motion by the Director, if, (a) the 20-day period has expired and the proof of income has not been served and filed;") },
  { n: 76, stages: ["family:both:served-with-notice-of-garnishment"], section: "whatsHappening", kind: "after",
    target: "The notice stays in effect until it is withdrawn or stopped under rule 29, or until the court orders otherwise.",
    text: "Paying off the full amount owed when the notice was served does not end it. It keeps covering future periodic payments.",
    quotes: q(FLR, "A notice of garnishment continues to attach future periodic payments even though the total amount owed when it was served is fully paid up.") },
  { n: 77, stages: ["family:both:childrens-lawyer-report"], section: "whatHappensAfter", kind: "end",
    text: "If a party disputes the facts in the report, the Children's Lawyer must, if the court directs it, attend the hearing on behalf of the child and have the person who did the investigation or meeting attend as a witness. The Children's Lawyer may also do this without a direction.",
    quotes: q(CJA, "Where a party to the proceeding disputes the facts set out in the report, the Children's Lawyer shall if directed by the court, and may when not so directed, attend the hearing on behalf of the child and cause the person who conducted the investigation or meeting under subsection (1) to attend as a witness.") },
  { n: 78, stages: ["family:both:served-with-request-for-financial-statement"], section: "whatToDoNext", kind: "replace",
    target: "They are the rules on full disclosure, income tax documents, insufficient financial information, updating a financial statement, correcting and updating, and an order to file a statement.",
    text: R_27_4_SUBRULES, quotes: R_27_4 },
  { n: 79, stages: ["family:both:binding-judicial-dispute-resolution"], section: "whatHappensAfter", kind: "after",
    target: "It starts with settlement talks, with the judge helping the parties settle issues by agreement.",
    text: "During the hearing, the judge may say how the court might decide the case. To decide an issue, the judge may ask a party or witness more questions, and a party may suggest questions. But no party has a presumptive right to call a witness or to cross-examine. The judge does not have to give detailed reasons for a decision.",
    quotes: q(FLR,
      "In attempting to resolve issues at the hearing, the judge may express a view on how the court might decide the case.",
      "the judge may ask a party or witness any further questions in order to obtain further evidence, and a party may suggest questions to be asked, but there is no presumptive right of a party to call a witness to give evidence or to cross- examine.",
      "The judge is not required to provide detailed reasons when determining an issue.") },
  { n: 83, stages: ["family:both:bringing-a-motion"], section: "whatToDoNext", kind: "after",
    target: "An affidavit must, as much as possible, contain only what the person signing it knows personally.",
    text: "It may also contain information the person learned from someone else, but only if the source is named and the affidavit says the person believes the information is true. On a contempt motion, that information must also be not likely to be disputed.",
    quotes: R_14_19 },
  { n: 84, stages: ["family:both:bringing-a-motion"], section: "whatToDoNext", kind: "after",
    target: "Unless the court orders otherwise, you must serve all the evidence in support of the motion with the notice of motion.",
    text: "The other party then serves all its evidence in response. You may then serve evidence replying only to new matters raised in that evidence. Unless the court orders otherwise, no other evidence may be used.",
    quotes: q(FLR, "The following restrictions apply to evidence for use on a motion, unless the court orders otherwise:", "2. The party responding to the motion shall then serve all the evidence in response. 3. The party making the motion may then serve evidence replying to any new matters raised by the evidence served by the party responding to the motion. 4. No other evidence may be used.") },
  { n: 85, stages: ["family:both:responding-to-a-motion"], section: "whatToDoNext", kind: "replace",
    target: "For a contempt motion under rule 31, rule 14 (19) adds one more condition for this kind of information.",
    text: "On a contempt motion under rule 31, that information must also be not likely to be disputed.",
    quotes: R_14_19 },
  { n: 87, stages: ["family:both:trial-management-conference-scheduled"], section: "whatToDoNext", kind: "after",
    target: "You also do not have to if there is a risk of domestic violence by a party with no licensed representative.",
    text: CONFER_FAILURE, quotes: R_17_3_3 },
  { n: 88, stages: ["family:both:trial-management-conference-scheduled"], section: "whatHappensAfter", kind: "end",
    text: CONFERENCE_COSTS, quotes: R_17_18 },
  { n: 89, stages: ["family:both:motion-to-change-response-time-missed"], section: "whatToDoNext", kind: "after",
    target: "The court may also make an order to lengthen a time, subject to any limits in the rules.",
    text: "So to file a late response, you need the other parties' written consent to a later time, or a court order giving you more time.",
    quotes: LATE_FILING_QUOTES },
  { n: 90, stages: ["family:both:case-in-wrong-municipality"], section: "whatToDoNext", kind: "replace",
    target: "The court may move the case, or one step in it, to another place if that is much more convenient.",
    text: "The court may move the case, or one step in it, to another place if that is substantially more convenient.",
    quotes: q(FLR, "If it is substantially more convenient to deal with a case or any step in the case in another municipality, the court may, on motion, order that the case or step be transferred there.") },
  { n: 91, stages: ["family:both:case-in-wrong-municipality"], section: "whatHappensAfter", kind: "replace",
    target: "The judge must find that the balance of convenience favours that place.",
    text: "The judge must find that the preponderance of convenience favours that place.",
    quotes: q(CJA, "the preponderance of convenience favours having the matter dealt with by that court in that place") },
  { n: 93, stages: ["family:both:served-with-notice-of-default-hearing"], section: "whatHappensAfter", kind: "after",
    target: "The court may suspend a jail order on conditions.",
    text: "If you do not obey a condition, the recipient may bring a motion, served on you by special service, and the court may issue a warrant of committal against you.",
    quotes: q(FLR, "If the recipient, on a motion with special service in accordance with subrule 6 (4) on the payor, states by affidavit (or by oral evidence, with the court’s permission) that the payor has not obeyed a condition that was imposed under subrule (8), the court may issue a warrant of committal against the payor,") },
  { n: 94, stages: ["family:both:served-with-notice-of-default-hearing"], section: "whatHappensAfter", kind: "end",
    text: "Going to jail under one of these orders does not cancel the arrears.",
    quotes: q(FRSAEA, "Imprisonment of a payor under clause (10) (h) or (i) does not discharge arrears under an order.") },
  { n: 95, stages: ["family:both:served-with-contempt-motion"], section: "whatsHappening", kind: "after",
    target: "Unless the court orders otherwise, the notice of contempt motion (Form 31) must be served together with a supporting affidavit, by special service.",
    text: "Unless the court orders otherwise, it must be served by leaving a copy with you, as rule 6 (3) (a) sets out. It usually must be served by someone other than the party.",
    quotes: [...q(FLR, "The notice of contempt motion (Form 31) shall be served together with a supporting affidavit, by special service in accordance with subrule 6 (4), unless the court orders otherwise."), ...R_6_4_SUMMONS.slice(1)] },
  { n: 96, stages: ["family:both:document-disclosure-requested"], section: "whatHappensAfter", kind: "end",
    text: "The same right to examine and get a copy applies to any document mentioned in your application, answer, reply, notice of motion or affidavit.",
    quotes: q(FLR, "Subrule (2) also applies, with necessary changes, to a document mentioned in a party’s application, answer, reply, notice of motion or affidavit.") },
  { n: 98, stages: ["family:both:questioning"], section: "whatsHappening", kind: "after",
    target: "To question the other party, the party must serve them with a summons to witness (Form 23) by special service.",
    text: SPECIAL_SERVICE_PERSONAL, quotes: R_6_4_SUMMONS },
  { n: 99, stages: ["family:both:questioning"], section: "whatToDoNext", kind: "after",
    target: "The notice gives the name of the person to be questioned and the address, date and time.",
    text: "Unless the court orders otherwise, a person being questioned may be asked about any matter in dispute in the case. They may also be asked for the names of people who might know about the claims, the witnesses and expert witnesses a party plans to call, and, if relevant, any insurance policy that may pay part of an order. Addresses of those people and witnesses may be asked for only with the court's permission.",
    quotes: q(FLR,
      "Unless the court orders otherwise, a person to be questioned may be asked about, (a) the names of persons who might reasonably be expected to know about the claims in the case and, with the court’s permission, their addresses; (b) the names of the witnesses whom a party intends to call at trial and, with the court’s permission, their addresses; (c) the names, addresses, findings, conclusions and opinions of expert witnesses whom a party intends to call or on whose reports the party intends to rely at trial; (d) if it is relevant to the case, the existence and details of any insurance policy under which the insurance company may be required to pay all or part of an order for the payment of money in the case or to pay back to a party money that the party has paid under an order; and (e) any other matter in dispute in the case.") },
  { n: 100, stages: ["family:both:questioning"], section: "whatHappensAfter", kind: "after",
    target: "Then that party cannot use the refused information as evidence unless the court gives permission.",
    text: "The court must give that permission unless using the information would harm another party or cause an unacceptable delay in the trial. It may attach conditions, including an adjournment.",
    quotes: q(FLR, "The court shall give permission unless the use of the information would cause harm to another party or an unacceptable delay in the trial, and may impose any appropriate conditions on the permission, including an adjournment if necessary.") },
  { n: 101, stages: ["family:both:served-with-financial-examination-appointment"], section: "whatToDoNext", kind: "replace",
    target: "Some parts of rule 13 apply to this statement, such as full disclosure and income tax documents.",
    text: `Some parts of rule 13 also apply to this statement. ${R_27_4_SUBRULES}`, quotes: R_27_4 },
  { n: 102, stages: ["family:both:served-with-financial-examination-appointment"], section: "whatsHappening", kind: "after",
    target: "The recipient can serve an appointment for a financial examination (Form 27C) when a payment order is in default.",
    text: "A recipient may hold only one financial examination of you in a six-month period, unless the court gives permission for more.",
    quotes: q(FLR, "A recipient may conduct only one financial examination of a payor and one financial examination of any other person in a six-month period, or more often with the court’s permission.") },
];
