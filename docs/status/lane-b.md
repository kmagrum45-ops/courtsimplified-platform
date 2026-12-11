# Lane B (forms): status

Lane B builds only the form maps and their explanations (owner's brief, 10 Dec 2026). The rules are `CLAUDE.md` and
`docs/PLAN.md` on `main`. This file lives only on branch `status/lane-b` (Vercel builds off, `vercel.json`).

## Now

- **Job:** building Small Claims maps in the order people reach them. Done: 13A, 15A, 15B, 9B, 11A, 11B, 18A, 14A, 14B,
  14C, 14D. Then the rest of group (a): 1B, 1C, 11.2A, 11.3A, 20C, 20D, 20E, 20H, 20I, 20L,
  20M, 20P, 20R. Then samples for the nine forms mapped before 10 Dec, then Family, then Civil.
- **Merged:** #729 (13A, 15A, 15B), `781f288078ac0504fe7d7fdc06e8fc310cccffcb`; #730 (9B, 11A, 11B, 18A),
  `ec71bcd16992b8daa7db330ba05b75020b76f5a3`; #731 (14A to 14D), `0bb32899170cd33e2f367bef12a0cf19026e51fa`; all 11 Dec 2026.
- **Waiting for the owner to merge:** #735, the approved wording (13A, 15A, 11B, 18A, 14A, 14B, 14C) as each form's
  `details`, with the first sentence as its `summary` (owner's 50-word decision, 11 Dec). CI running.
- **Next:** 1B, 1C, 11.2A, 11.3A (then the 20-series).
- **Owner decisions, 11 Dec:** wording s. 12 to 14 approved; costs consequences (r. 14.07) never in any form
  description; every future draft gives a summary sentence (50 words) and the details (150 words); no Vercel preview
  checks on Lane B PRs (gates: typecheck-and-build, test:form-maps, the samples).

---

# Report 2: Forms 13A, 15A and 15B (PR #729, merged 11 Dec 2026)

- **Forms:** Small Claims 13A (List of Proposed Witnesses), 15A (Notice of Motion and Supporting Affidavit), 15B
  (Affidavit).
- **PR:** #729, merge commit `781f288078ac0504fe7d7fdc06e8fc310cccffcb`. Every check green (typecheck-and-build, which
  runs `test:form-maps`, browser-regression, Vercel).

## Boxes filled and blank (sample counts)

| Form | Sample | Boxes | Filled | Blank, and why |
|---|---|---|---|---|
| 13A | `docs/forms/samples/13A-T2.pdf` | 40 | 3: plaintiffs, defendants, "My name is" | 37. Claim number (2) and court office (3): not held. 28 witness and other-person boxes: by hand, needing `witnesses[]` and `personsWithKnowledge[]`. Date (2): on the day. Signature (1): by hand. Foot name and address (1): **missing**, because T2 gives no street address |
| 15A | `docs/forms/samples/15A-T1.pdf` | 108 | 11: Plaintiff No. 1 and Defendant No. 1, and both Form 1A ticks (unticked) | 97. Claim number (5) and court office (3): not held. Street and postal codes: missing. Phone, email, representatives, second names: not given. Hearing (3), attending (6), which part (2), order (16): by hand. Deponent (4) and affidavit (2): by hand, sworn, never from the story. Attachments (2). Jurat (21): on the day. Signatures (6): by hand |
| 15B | `docs/forms/samples/15B-T2.pdf` | 42 | 2: plaintiffs, defendants | 40. Claim number (3) and court office (3): not held. Who swears (4), why (1), facts (2): by hand, sworn. Jurat (21): on the day. Signatures (6): by hand |

## Facts added to `docs/forms/facts-needed.md` (section (f))

`witnesses[]`, `personsWithKnowledge[]`, `motion.hearing`, `motion.attending`, `motion.kind` / `motion.order`,
`affidavit.deponent`, `affidavit.purpose`. Each is asked in the form's own words, with "I'm not sure" offered where it
applies. The affidavit's facts are never collected: they are sworn evidence.

## Wording waiting for the owner (`docs/forms/wording-needed.md` s. 12)

**13A, draft:** "A list of the witnesses a party plans to call and of other people who know about the matters in
dispute. The clerk sends a blank one to each party with the notice of settlement conference. Each party serves it on
every other party and files it with the court at least 14 days before the date of the settlement conference."

- r. 13.01 (2): "The clerk shall fix a time, date and place for the settlement conference and serve a notice of
  settlement conference, together with a list of proposed witnesses (Form 13A), on the parties."
- r. 13.03 (2): "At least 14 days before the date of the settlement conference, each party shall serve on every other
  party and file with the court, ... (b) a list of proposed witnesses (Form 13A) and of other persons with knowledge of
  the matters in dispute in the action."
- The form's own page 2: "EACH PARTY MUST SERVE THIS LIST on all other parties and file it with the court at least
  fourteen (14) days before the settlement conference [R. 13.03(2)(b)]."

**15A, draft:** "The form used to bring a motion, combining the notice of motion and a supporting affidavit (sworn
statement). The party bringing the motion gets a hearing date from the clerk before serving it. It is served on every
party who has filed a claim and on any defendant who has not been noted in default at least seven days before the
hearing date, and filed, with proof of service, at least three days before the hearing date. A motion made after
judgment has been signed is served on all parties, including those noted in default. A plaintiff may also use it to
ask for a motion in writing for an assessment of damages."

- r. 15.01 (1): "A motion shall be made by a notice of motion and supporting affidavit (Form 15A)."
- r. 15.01 (2): "The moving party shall obtain a hearing date from the clerk before serving the notice of motion and
  supporting affidavit under subrule (3)."
- r. 15.01 (3): "The notice of motion and supporting affidavit, (a) shall be served on every party who has filed a
  claim and any defendant who has not been noted in default, at least seven days before the hearing date; and (b) shall
  be filed, with proof of service, at least three days before the hearing date."
- r. 15.01 (6): "A motion that is made after judgment has been signed shall be served on all parties, including those
  who have been noted in default."
- r. 11.03 (2) (a): "file a notice of motion and supporting affidavit (Form 15A) requesting a motion in writing for an
  assessment of damages".

**15B:** checked against r. 1.06 (5) and r. 15.01 (4). No change proposed.

## Samples

`docs/forms/samples/13A-T2.pdf`, `15A-T1.pdf`, `15B-T2.pdf`, with PNGs and summaries, listed in
`docs/forms/samples/INDEX.md`.

## Found, for others

- With MuPDF set, the French check fails on 15A's "Year (yy)" ("œuvre" read back as "œuvr"), and on 18A in #730. The
  map fills neither box. This is for the owner of `textFit.ts` (`facts-needed.md`).
- On 9A and 15A, the "listed on attached Form 1A" tick points to a Form 1A that only the 7A card gives
  (`FilledForm7A.tsx:16`). This is for the owner of the screens.

---


# Report 1: every Small Claims form in the catalogue (10 Dec 2026)

**Read from `main` at ffa5dc85.** Nothing was built for this report.

**Where each part comes from.**

- **The catalogue:** `src/lib/content-library/forms/officialFormLinks.json`, the ontariocourtforms.on.ca list fetched
  2026-10-04. It holds 52 entries marked small-claims. Six of them (74.1A to 74.1F) are Civil small-estate forms that the
  title filter caught, so **46 Small Claims forms**.
- **The rule for each form:** `formRuleIndex.json`, which quotes `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`
  (O. Reg. 258/98).
- **Who fills each form in:** the ontario.ca Small Claims guides saved in `docs/sources/corpus/guide-*.txt`, quoted with
  the file and line.
- **The steps, sides and deadlines:** `STEP_PRACTICAL` (`src/lib/content-library/nextStepPractical.ts`, what
  `practicalFor` reads) and `CASE_STAGES` (`src/lib/case-system/stage-map/stageMap.ts`), read by importing them.

**Counts.** (a) the person fills it in: **29**, five of them already mapped (7A, 8A, 1A, 9A, 10A). (b) the court, the
clerk or someone who is not a party fills it in: **4**. (c) rarely used by people who represent themselves: **13**.

## (a) The person fills it in (29)

"Map" says whether a form map exists. "Steps" are the next-step table's steps that list the form, with the step's
side. "Deadline" is the step map's own deadline for that step; "none" means the step map gives none for this form.

| Form | Name | Map | Steps (side) | Rule (quoted) | Deadline (step map) | Files / serves |
|---|---|---|---|---|---|---|
| 1A | Additional Parties | yes | no step of its own; comes with 7A (`FILED_BY` "with-7A") | r. 1.06 (3): "the remaining parties shall be listed in Form 1A, which shall be appended to the form immediately following the first page." | none of its own (the form it is attached to) | with the form it is attached to |
| 1B | Request to Change Attendance Method | no | plaintiff:awaiting-settlement-conference (plaintiff) | r. 1.07 (4): "by serving on every other party and filing, with proof of service, a request in Form 1B setting out the party's reasons at least 30 days before the hearing date." | **none** (see gap G3) | the party asking; serves every other party; files with proof of service |
| 1C | Objection to Request to Change Attendance Method | no | **no step** (gap G3) | r. 1.07 (5): "by serving on every other party and filing, with proof of service, an objection in Form 1C no later than seven days after being served with the request." | none | the party objecting; serves every other party; files with proof of service |
| 7A | Plaintiff's Claim | yes | before-filing:deciding-whether-to-sue, before-filing:notice-deadline-missed, before-filing:claim-exceeds-small-claims-limit, plaintiff:claim-drafted-not-filed (plaintiff) | r. 7.01 (1): "An action shall be commenced by filing a plaintiff's claim (Form 7A) with the clerk, together with a copy of the claim for each defendant." r. 8.01 (1): "shall be served personally as provided in rule 8.02 or by an alternative to personal service as provided in rule 8.03." | deadline:basic-limitation (2 years, Limitations Act s. 4); deadline:serve-claim-six-months (6 months after issue, r. 8.01 (2)) | plaintiff files; plaintiff serves |
| 8A | Affidavit of Service | yes | plaintiff:claim-issued-not-served, plaintiff:service-attempted-failed, plaintiff:served-awaiting-defence (plaintiff) | r. 8.09.1 (2): "Service of a document may be proved by an affidavit of service (Form 8A) of the person who served it." | none of its own | sworn by the person who served; filed with the document it proves (gap G1) |
| 9A | Defence | yes | defendant:served-defence-period-running, defendant:defence-period-expired-not-yet-noted, defendant:admitted-and-proposed-terms (defendant); plaintiff:served-with-defendants-claim (plaintiff); both:filed-in-wrong-place (responding side only) | r. 9.01: "within 20 days of being served with the claim, (a) serve on every other party a defence (Form 9A); and (b) file the defence, with proof of service, with the clerk." r. 10.03: the same "within 20 days after service of the defendant's claim". | deadline:defence-20-days; deadline:sc-defence-with-proposal-20-days; deadline:defence-to-defendants-claim-20-days (all 20 days) | defendant (or plaintiff answering a defendant's claim) serves every other party, then files with proof of service |
| 9B | Request to Clerk | no | plaintiff:served-awaiting-defence, plaintiff:defence-period-expired-no-defence, plaintiff:defendant-noted-in-default, plaintiff:assessment-of-damages-needed, plaintiff:settlement-conference-held, plaintiff:defendant-proposed-terms (plaintiff) | r. 11.01 (1) (a): "a request to note the defendant in default, which may be made in Form 9B"; r. 11.03 (2) (b): "file a request for an assessment hearing, which may be in Form 9B"; r. 9.03 (3): "within 20 days after service of the defence by filing with the clerk and serving on the defendant a request to clerk (Form 9B) for a terms of payment hearing"; r. 16.01 (1) (b): "a party has filed a request to the clerk (Form 9B) to fix a date for trial and has paid the required fee" (gap G9) | deadline:sc-dispute-proposal-20-days (terms of payment hearing only) | plaintiff files with the clerk; served on the defendant only for a terms of payment hearing |
| 10A | Defendant's Claim | yes | defendant:considering-defendants-claim (defendant) | r. 10.01 (2): "shall be in Form 10A and may be issued, (a) within 20 days after the day on which the defence is filed; or (b) after the time described in clause (a) but before trial or default judgment, with leave of the court." r. 8.01 (1) (served like 7A) | deadline:issue-defendants-claim-20-days (20 days after the defence is filed) | defendant files; serves personally or by an alternative |
| 11A | Affidavit for Jurisdiction | no | plaintiff:defence-period-expired-no-defence (plaintiff) | r. 11.01 (3): "the clerk shall not note any defendant in default until it is proved by an affidavit for jurisdiction (Form 11A) filed with the clerk, or by evidence presented before a judge, that the action was properly brought in that territorial division." | none | plaintiff files with the clerk; the rule names no service |
| 11B | Default Judgment | no | plaintiff:defence-period-expired-no-defence, plaintiff:defendant-noted-in-default (plaintiff) | r. 11.02 (1): "the clerk may sign default judgment (Form 11B) in respect of the claim or any part of the claim to which the default applies that is for a debt or liquidated demand in money, including interest if claimed." Guide (`guide-making-a-claim.txt:221`): "you can fill out a Default Judgment [Form 11B] and file it with the clerk". | none | plaintiff fills and files; the clerk signs; r. 8.01 (4): "shall be served by the clerk on all parties named in the claim by mail or by email." |
| 11.2A | Request for Clerk's Order on Consent | no | plaintiff:action-dismissed-for-delay (plaintiff); defendant:noted-in-default, defendant:default-judgment-against-me, defendant:judgment-against-me (defendant) | r. 11.2.01 (1): "The clerk shall, on the filing of a request for clerk's order on consent (Form 11.2A), make an order granting the relief sought, including costs, if the following conditions are satisfied". Guide (`guide-making-a-claim.txt:247`): "signed by all of the parties". | none of its own | filed by a party, signed by all parties; if refused, the clerk serves it (r. 11.2.01 (3)) |
| 11.3A | Notice of Discontinued Claim | no | plaintiff:wants-to-discontinue (plaintiff) | r. 11.3.01 (1): "(a) serving a notice of discontinued claim (Form 11.3A) on all defendants who were served with the claim; and (b) filing the notice with proof of service." | none (the rule sets none) | plaintiff serves all defendants served with the claim; files with proof of service |
| 13A | List of Proposed Witnesses | no | plaintiff:defence-filed, plaintiff:awaiting-settlement-conference (plaintiff); defendant:defence-filed, defendant:awaiting-settlement-conference (defendant); both:missed-settlement-conference (both) | r. 13.03 (2): "At least 14 days before the date of the settlement conference, each party shall serve on every other party and file with the court, ... (b) a list of proposed witnesses (Form 13A) and of other persons with knowledge of the matters in dispute in the action." r. 13.01 (2): the clerk serves a blank 13A with the notice of settlement conference. | deadline:settlement-conference-disclosure-14-days (14 days before the conference) | each party serves every other party and files |
| 14A | Offer to Settle | no | both:offer-to-settle (both) | r. 14.01.1 (2): "An offer to settle may be in Form 14A" | deadline:sc-offer-7-days-before-trial (7 days before trial, r. 14.02 (2), for the costs consequences) | the party offering serves it; not filed (step `files: false`) |
| 14B | Acceptance of Offer to Settle | no | both:offer-to-settle (both) | r. 14.01.1 (2): "an acceptance of an offer to settle may be in Form 14B" | the step's 7-day deadline is the offer's, not the acceptance's | the party accepting serves it |
| 14C | Notice of Withdrawal of Offer to Settle | no | both:offer-to-settle (both) | r. 14.01.1 (2): "a notice of withdrawal of an offer to settle may be in Form 14C." | none of its own | the party withdrawing serves it |
| 14D | Terms of Settlement | no | plaintiff:settlement-conference-held (plaintiff) | r. 14.01.1 (3): "The terms of an accepted offer to settle may be set out in terms of settlement (Form 14D)." | none | signed by the parties; guide (`guide-getting-ready-for-court.txt:140`): "file it with the court" (gap G6) |
| 15A | Notice of Motion and Supporting Affidavit | no | 12 steps: plaintiff:service-attempted-failed, plaintiff:six-month-service-window-expired, plaintiff:defendant-noted-in-default, plaintiff:assessment-of-damages-needed, plaintiff:action-dismissed-for-delay (plaintiff); defendant:noted-in-default, defendant:default-judgment-against-me, defendant:judgment-against-me, defendant:judgment-being-enforced (defendant); both:missed-trial, both:filed-in-wrong-place, both:bringing-a-motion, both:motion-to-strike-out (both) | r. 15.01 (1): "A motion shall be made by a notice of motion and supporting affidavit (Form 15A)." r. 11.03 (2) (a): a motion in writing for an assessment of damages. | deadline:sc-motion-serve-7-days and deadline:sc-motion-file-3-days (r. 15.01 (3)), on both:bringing-a-motion and both:motion-to-strike-out only (gap G4) | the moving party serves and files with proof of service |
| 15B | Affidavit | no | both:responding-to-a-motion, both:missed-trial (both) | r. 15.01 (4): "A party who prepares an affidavit (Form 15B) in response to the moving party's notice of motion and supporting affidavit shall serve it on every party who has filed a claim or defence and file it, with proof of service, at least two days before the hearing date." r. 1.06 (5): the general affidavit "unless another form is specified." | deadline:sc-motion-response-2-days (2 days before the hearing) | the responding party serves and files with proof of service; sworn by the person making it |
| 18A | Summons to Witness | no | plaintiff:trial-date-set (plaintiff); defendant:trial-date-set (defendant) | r. 18.03 (1): "may serve the person with a summons to witness (Form 18A) requiring him or her to attend the trial". r. 8.01 (7): "shall be served personally by the party who requires the presence of the witness, or by the party's representative, at least 10 days before the trial date; at the time of service, attendance money ... shall be paid or tendered to the witness." | deadline:trial-summons-10-days (10 days before trial) | the party needing the witness serves it personally; guide (`guide-getting-ready-for-court.txt:243`): "You can fill out and file a Summons to Witness [Form 18A]" |
| 20C | Writ of Seizure and Sale of Personal Property | no | plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid (plaintiff) | r. 20.06 (1): "the clerk shall, at the creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing, issue to a bailiff a writ of seizure and sale of personal property (Form 20C)". Guide (`guide-after-judgment.txt:268`): "You fill out a Writ of Seizure and Sale of Personal Property [Form 20C]". | deadline:sc-enforce-six-years-leave (6 years, r. 20.08 (2.1)) | creditor fills; the clerk issues it to a bailiff |
| 20D | Writ of Seizure and Sale of Land | no | same two plaintiff steps | r. 20.07 (1): "the clerk shall at the creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing, issue to the sheriff specified by the creditor a writ of seizure and sale of land (Form 20D)." Guide (`guide-after-judgment.txt:309`): "You fill out a Writ of Seizure and Sale of Land [Form 20D]". | the same 6-year deadline | creditor fills; the clerk issues it to the sheriff |
| 20E | Notice of Garnishment | no | same two plaintiff steps | r. 20.08 (4): "the clerk shall issue a notice of garnishment (Form 20E) naming as garnishee the person named in the affidavit." r. 8.01 (8): served by the creditor on the debtor (with Form 20P) and on the garnishee (with Form 20F). Guide (`guide-after-judgment.txt:204`): "You fill out a Notice of Garnishment [Form 20E]". | the same 6-year deadline | creditor fills and serves; the clerk issues |
| 20H | Notice of Examination | no | plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid, plaintiff:debtor-examination (plaintiff) | r. 20.10 (1): "shall, at the creditor's request, issue a notice of examination (Form 20H) directed to the debtor or other person." r. 8.01 (10): "shall be served by the creditor on the debtor or person to be examined personally ... or by an alternative to personal service". Guide (`guide-after-judgment.txt:114`): "You fill out a Notice of Examination [Form 20H]". | the 6-year deadline on two steps; none on plaintiff:debtor-examination | creditor fills and serves; the clerk issues |
| 20I | Financial Information Form | no | plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid (plaintiff: serves it blank); defendant:judgment-against-me (defendant: fills it) | r. 20.10 (4.1) (b): the debtor who is an individual shall "complete a financial information form (Form 20I) and, (i) serve it on the creditor requesting the examination, but not file it with the court, and (ii) provide a copy of it to the judge". r. 8.01 (11): the creditor serves it blank with the notice. | none | the debtor fills it and serves it on the creditor; not filed (gap G7) |
| 20L | Notice of Default of Payment | no | plaintiff:defence-filed (plaintiff) (gap G2) | r. 9.03 (2) (b): "the plaintiff may serve a notice of default of payment (Form 20L) on the defendant if the defendant fails to make payment in accordance with the proposal". r. 20.02 (3): the same under an order for periodic payment. | none | plaintiff (creditor) serves it; files a copy with 20M under r. 20.02 (3) |
| 20M | Affidavit of Default of Payment | no | plaintiff:defence-filed (plaintiff) (gap G2) | r. 9.03 (2) (c): "the clerk shall sign judgment for the unpaid balance of the undisputed amount on the filing of an affidavit of default of payment (Form 20M) by the plaintiff swearing, ... (iii) that 15 days have passed since the defendant was served with a" notice of default. | none (the rule's 15 days are not in the step map) | plaintiff swears and files |
| 20P | Affidavit for Enforcement Request | no | plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid, plaintiff:debtor-examination (plaintiff) | r. 20.04 (1), 20.06 (1), 20.07 (1): each enforcement request is "supported by an affidavit for enforcement request (Form 20P) stating the amount still owing". r. 8.01 (8) (a): served "together with a sworn affidavit for enforcement request (Form 20P), on the debtor" with a notice of garnishment. Guide (`guide-after-judgment.txt:115`): "You fill out an Affidavit for Enforcement Request [Form 20P]". | the 6-year deadline on two steps | creditor swears and files; served on the debtor with a notice of garnishment |
| 20R | Notice of Termination of Garnishment | no | plaintiff:judgment-in-my-favour-unpaid (plaintiff) | r. 20.08 (20.2): "Once the amount owing under an order that is enforced by garnishment is paid, the creditor shall immediately serve a notice of termination of garnishment (Form 20R) on the garnishee and on the clerk." | none ("immediately" is in the rule, not the step map) | creditor serves on the garnishee and the clerk |

## (b) The court, the clerk, or someone who is not a party fills it in (4)

| Form | Name | Who | Rule (quoted) |
|---|---|---|---|
| 18B | Warrant for Arrest of Defaulting Witness | the trial judge | r. 18.03 (6): "the trial judge may, by warrant (Form 18B) directed to all police officers in Ontario, cause the witness to be apprehended" |
| 20J | Warrant of Committal | the clerk | r. 20.11 (8) (b): "the clerk shall issue a warrant of committal (Form 20J)" |
| 20F | Garnishee's Statement | the garnishee (for example an employer), not a party | r. 20.08 (11): "A garnishee referred to in subrule (12) shall, within 10 days after service of the notice of garnishment, file with the court a statement (Form 20F)". The creditor only serves it blank (r. 8.01 (8) (b)). |
| 20A | Certificate of Judgment | the clerk issues it; **who completes it is unconfirmed** | r. 20.04 (1): "the clerk shall, at the creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing, issue a certificate of judgment (Form 20A)". The saved guide (`guide-after-judgment.txt:95`) says only that it "is required" when the debtor is in another court's area. Neither says the creditor fills it in, so it is not in (a). |

## (c) Rarely used by people who represent themselves (13)

| Form | Name | Why rare (from its rule) |
|---|---|---|
| 1A.1 | Additional Debtors | an attachment to enforcement forms when there are too many debtors (r. 1.06 (4)) |
| 4A | Consent to Act as Litigation Guardian | only when a party is under disability (r. 4.01 (3), 4.02 (2)) |
| 4B | Affidavit (Motion for Payment Out of Court) | only for money payable to a person under disability (r. 4.08 (3)) |
| 5A | Notice to Alleged Partner | only when suing a partnership by its firm name (r. 5.03 (1)) |
| 8B | Lawyer or Paralegal's Certificate of Service | only a lawyer or paralegal may use it (r. 8.09.1 (3)) |
| 13B | Consent | consent to disclose conference matters, or to final judgment at the conference (r. 13.03 (4), 13.05 (4), 16.1.02 (3)) |
| 20B | Writ of Delivery | only after an order to deliver personal property (r. 20.05 (1)); **no step lists it** |
| 20E.1 | Notice of Renewal of Garnishment | renewing a garnishment before it expires (r. 20.08 (5.2)); no step |
| 20G | Notice to Co-owner of Debt | only when a garnishee reports a co-owner (r. 20.08 (14)); no step |
| 20K | Identification Form | to help police find a witness or a person named in a warrant (r. 18.03 (6.1), 20.11 (8)); no step |
| 20N | Request to Renew Writ of Seizure and Sale | renewing a writ before it expires (r. 20.06 (3), 20.07 (4)); no step |
| 20O | Direction to Enforce Writ of Seizure and Sale of Personal Property | filed with the bailiff to enforce a writ (r. 20.06 (4)); no step |
| 20Q | Notice of Garnishment Hearing | served by whoever asks for a garnishment hearing (r. 20.08 (15.1)); no step |

## For Lane A: where the step map or the next-step table is missing a form or disagrees with the rule

Lane B changes none of these. Each is the step map's or the next-step table's to fix.

- **G1. Form 8A is missing wherever a rule says "with proof of service" on the person's own filing.** It is listed only
  on three plaintiff service steps. The rules: r. 9.01 (b) "file the defence, with proof of service" (the defendant's
  three defence steps and plaintiff:served-with-defendants-claim); r. 15.01 (3) and (4) (every 15A and 15B step);
  r. 11.3.01 (1) (b) (plaintiff:wants-to-discontinue); r. 1.07 (4) and (5) (1B and 1C). `FILED_BY` already says 8A is
  "either" side.
- **G2. 20L and 20M sit on the wrong step.** They are listed on plaintiff:defence-filed (any defence). Rule 9.03 (2) ties
  them to a defence that admits the claim and proposes terms, which the plaintiff did not dispute:
  plaintiff:defendant-proposed-terms lists only 9B. Under an order for periodic payment (r. 20.02 (3)),
  plaintiff:judgment-in-my-favour-unpaid quotes them in its `also` lines but does not list the forms. The 15 days of
  r. 9.03 (2) (c) (iii) are not in the step map.
- **G3. 1B and 1C.** 1B is listed only on plaintiff:awaiting-settlement-conference. It is missing from
  defendant:awaiting-settlement-conference, both trial-date-set steps and the motion steps. r. 1.07 (4) applies to any
  step with a hearing date. 1C is on no step. The step map has neither deadline: 30 days before the hearing for 1B, and
  7 days after being served for 1C.
- **G4. 15A's service and filing deadlines** (r. 15.01 (3): serve 7 days and file 3 days before the hearing) are on
  both:bringing-a-motion and both:motion-to-strike-out only. The ten other steps that list 15A carry none.
- **G5. 15B on both:missed-trial.** The step's deadline is the person's own motion (r. 17.01 (5), Form 15A). Rule
  15.01 (4) makes 15B the affidavit in response to someone else's motion. Either the step means both directions (and
  should say so), or 15B does not belong there.
- **G6. 14D** is listed only on plaintiff:settlement-conference-held. It is missing from both:offer-to-settle
  (r. 14.01.1 (3): "The terms of an accepted offer to settle may be set out in terms of settlement (Form 14D)") and from
  the defendant side.
- **G7. 20I and 20F are listed among the creditor's forms.** The creditor serves 20I blank (r. 8.01 (11)) and 20F blank
  (r. 8.01 (8) (b)). The debtor fills 20I (r. 20.10 (4.1)); the garnishee fills 20F (r. 20.08 (11)). Fine for a "serve
  these" list, but neither is a form the plaintiff fills in. For the debtor, 20I is on defendant:judgment-against-me.
  There is no step for "I was served with a notice of examination".
- **G8. Forms listed before their rule's moment.** 9B is listed on plaintiff:served-awaiting-defence, while the defence
  time still runs; r. 11.01 (1) allows noting in default only once it has run. 11B is listed on
  plaintiff:defence-period-expired-no-defence, before noting; r. 11.02 (1) says "If a defendant has been noted in
  default". This may be intended (the next papers), but the card does not say so.
- **G9. 9B on plaintiff:settlement-conference-held is right** (r. 16.01 (1) (b): "a party has filed a request to the clerk
  (Form 9B) to fix a date for trial and has paid the required fee"). But `formRuleIndex.json` misses that mention,
  because the rule's text wraps and double-spaces "(Form  9B)". That is the index builder's
  (`scripts/forms/buildFormRuleIndex.ts`) and outside Lane B's area. The defendant has no settlement-conference-held step
  of its own.
- **G10. No step reaches 20B, 20E.1, 20G, 20K, 20N, 20O or 20Q.** Listed in (c), for when the enforcement steps grow.
