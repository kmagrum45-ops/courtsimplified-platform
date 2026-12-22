# Fix list item 13: the 17 Small Claims steps with no fee, filing or service line (22 Dec 2026)

Site owner's fix list of 22 Dec 2026, item 13: "The 17 steps missing a fee, filing or service line: check docs/sources;
record "does not apply" with the source, or add the gap to the law map; list all 17."

Nothing here is shown to a user. Each row was read against the saved official text, and a second agent that did not write
it checked every quote word for word (22 Dec 2026: 18 of 21 claims verified; the three it found wrong are corrected
below and marked "corrected"). Any line built from this onto a card is legal wording for `needs-review-wording.md`
and the owner's approval first.

Sources (all under `docs/sources/corpus/`): `oreg-258-98-small-claims-rules.txt` (RULES, O. Reg. 258/98);
`oreg-332-16-small-claims-fees.txt` (FEES, O. Reg. 332/16, s. 1 (2) paras 1 to 22, consolidated 2025-12-19; fees are
adjusted from January 1, 2027 under s. 4 (1)); `oreg-293-92-superior-court-fees.txt`; `limitations-act-2002.txt`;
`ontario-suing-someone-small-claims.txt`; the ontario.ca guides `guide-making-a-claim.txt`, `guide-replying-to-a-claim.txt`,
`guide-after-judgment.txt` (**these three have no entry in `docs/sources/README.md` yet**: listed for the owner).

A "fee does not apply" row rests on this: FEES s. 1 (2) lists 22 clerk's fees (s. 1 (3) adds four for Repair and Storage
Liens Act applications) and none names the step's document. **The regulation does not say an unlisted filing is free;
that is an inference**, so no "No fee" line is shown from it without the owner's yes.

Decisions: **A** = does not apply (with the source); **B** = a gap, recorded in the law map; **lead** = a change to the
step for the owner to decide, not made.

| # | Step | Missing | Decision | Source, pinpoint, words (checked) |
|---|---|---|---|---|
| 1 | before-filing:deciding-whether-to-sue | serve | A: nothing is issued yet, so nothing is served. Lead: the step shows the Form 7A filing and fee; `claim-drafted-not-filed` carries the service lines; one of the two to match the other. | RULES r. 7.01 (1) "An action shall be commenced by filing a plaintiff's claim (Form 7A) with the clerk"; r. 8.01 (2) "A claim shall be served within six months after the date it is issued" |
| 2 | before-filing:limitation-period-may-have-passed | fee, file, serve | A, A, A: a question of time, not a step that files or serves. | Limitations Act, 2002, s. 4 "a proceeding shall not be commenced in respect of a claim after the second anniversary of the day on which the claim was discovered" |
| 3 | before-filing:claim-exceeds-small-claims-limit | fee, file | B (in the law map already: `sc.fees.claim`, reviewed; the Superior Court fee is in FEE_LIST as `civ-claim`). Each route files a claim and pays a fee; the step needs `files: true` and both fee sets, each named by its route. Serve: A at this step (as row 1). | FEES s. 1 (2) para 1 "On the filing of a claim by an infrequent claimant, $108."; O. Reg. 293/92 s. 1 (1) para 1 i "A statement of claim, notice of action or notice of application, $243."; ontario-suing-someone-small-claims.txt line 29 "you can still file in Small Claims Court if you are willing to waive the amount over $50,000" |
| 4 | plaintiff:claim-issued-not-served | fee, file | Fee A (no item names serving or an affidavit of service). File A: serving is not a filing; proof of service is filed when asking to note default. | RULES r. 8.09.1 (2) "Service of a document may be proved by an affidavit of service (Form 8A) of the person who served it."; r. 11.01 (1) (b) "proof that the claim was served within the court's territorial division" |
| 5 | plaintiff:six-month-service-window-expired | serve | B (in the law map already: `sc.deadline.motion-service`, `sc.motion.without-notice`, both reviewed): the motion to extend time is served on a defendant not noted in default, unless made without notice; then the order is served within five days. | RULES r. 15.01 (3) (a) "shall be served on every party who has filed a claim and any defendant who has not been noted in default, at least seven days before the hearing date"; r. 15.03 (1) "if the nature or circumstances of the motion make notice unnecessary or not reasonably possible"; r. 15.03 (2) "within five days after the order is signed" |
| 6 | plaintiff:defence-period-expired-no-defence | serve | A: the plaintiff files; the clerk serves the default judgment; a defendant noted in default need not be served. Lead: `notServed` (clerk serves), as on `defendant-noted-in-default`. | **Corrected:** RULES r. 8.01 (4) "shall be served by the clerk on all parties named in the claim by mail or by email" (r. 11.02 (3) points to it); r. 11.05 (3) "need not be served with any other document, except the following" |
| 7 | plaintiff:assessment-of-damages-needed | serve | A: the rule says file; the clerk fixes the date and sends the notice of hearing. Lead: `notServed`. | RULES r. 11.03 (2) "the plaintiff may, (a) file a notice of motion and supporting affidavit (Form 15A) ... or (b) file a request for an assessment hearing"; r. 11.03 (4) "the clerk shall fix a date for the hearing and send a notice of hearing to the plaintiff" |
| 8 | plaintiff:defence-filed | fee | A for Forms 13A and 20L (no item names them). **Unsure for Form 20M:** FEES para 8 is "For the filing of a request for default judgment by an infrequent claimant, $94."; neither text calls the Form 20M filing a request for default judgment. Not shown either way. Lead: Forms 20L and 20M look like `plaintiff:defendant-proposed-terms`'s (r. 9.03 (2): a defence admitting liability and proposing terms), not this step's. | **Corrected:** RULES r. 9.03 (2) (c) "the clerk shall sign judgment for the unpaid balance of the undisputed amount on the filing of an affidavit of default of payment (Form 20M)" (not r. 13.03 (2)) |
| 9 | plaintiff:settlement-conference-held | serve | A: the party files Form 9B and pays the fee; the clerk serves the notice of trial. Lead: `notServed`. | RULES r. 16.01 (1) (b) "a party has filed a request to the clerk (Form 9B) to fix a date for trial and has paid the required fee"; r. 16.01 (2) "The clerk shall serve the notice of trial by mail or email." |
| 10 | both:responding-to-a-motion | fee | A: para 4 charges for filing the notice of motion only; no item names the responding affidavit (Form 15B). | FEES para 4 "On the filing of a notice of motion served on another party, a notice of motion without notice or a notice of motion for a consent order ... $127." |
| 11 | plaintiff:defendant-proposed-terms | fee | A: no item names a terms of payment hearing; paras 6 and 7 name "a trial or an assessment hearing". | FEES paras 6, 7 "For the fixing of a date for a trial or an assessment hearing"; RULES r. 9.03 (3) "by filing with the clerk and serving on the defendant a request to clerk (Form 9B) for a terms of payment hearing" |
| 12 | both:trial-management-conference | fee, file, serve | A, A, A: the court directs it on its own initiative; the clerk fixes it and serves notice. (A party must still take part, r. 16.1.01 (2).) | RULES r. 16.1.01 (1) "the court may, on its own initiative, direct that a trial management conference be held before a judge"; r. 16.1.01 (3) "The clerk shall fix a time and date for the trial management conference and serve notice" |
| 13 | both:offer-to-settle | fee, file | A, A: rule 14 works by serving. | RULES r. 14.01 "A party may serve on any other party an offer to settle a claim on the terms specified in the offer."; **corrected:** r. 14.04 does not say the offer is not filed; it says "no communication about it or any related negotiations shall be made to the trial judge" until liability and relief are decided. Lead only: r. 11.1.01 (2) (a) "an offer to settle the action has been accepted and filed" |
| 14 | plaintiff:debtor-examination | serve | **B, added to the law map:** `sc.service.exam-notice-manner` (r. 8.01 (10)); the timing is `sc.deadline.exam-service` (r. 8.01 (12)). Needs its own service kind (the `originating` lines quote r. 8.01 (1), about claims). Lead: the certificate of judgment fee ($30, para 12) when the order was made in another territorial division. | RULES r. 8.01 (10) "shall be served by the creditor on the debtor or person to be examined personally as provided in rule 8.02 or by an alternative to personal service as provided in rule 8.03"; r. 8.01 (12) (a) "at least 30 days before the date fixed for the examination", (b) "shall be filed, with proof of service, at least three days before" |
| 15 | plaintiff:wants-to-discontinue | fee | A for Forms 11.3A and 11.2A (no item names them). Unsure: if the court's leave is needed (r. 13.09 (b)) and sought by motion, para 4 ($127) applies; r. 13.09 does not say leave is sought by motion. | RULES r. 11.3.01 (1) "(a) serving a notice of discontinued claim (Form 11.3A) on all defendants who were served with the claim; and (b) filing the notice with proof of service" (against a defendant who has not filed a defence); r. 13.09 "without, (a) the written consent ... or (b) leave of the court" |
| 16 | both:amending-a-claim-or-defence | form, fee | Form A: the amended document is the original 7A, 9A or 10A marked "Amended". Fee A: the official guides say no fee. Unsure: a motion for less than 30 days' notice before trial is $127 (para 4). | RULES r. 12.01 (1) "may be amended by filing with the clerk an amended claim or defence ... 1. It shall be marked "Amended"."; guide-making-a-claim.txt line 175 "A plaintiff may amend a claim without paying a fee and without obtaining an order from the court to amend, as long as:"; guide-replying-to-a-claim.txt line 117 "You may amend your defence without paying a fee and without obtaining an order from the court to do so, as long as:" |
| 17 | plaintiff:court-considering-dismissal | fee, file, serve | **File B, added to the law map:** `sc.step.court-dismiss-written-submission`. Where and how to file it: not in the saved sources, unconfirmed. Fee A. Serve A: the court may direct the clerk to send copies. | RULES r. 12.02 (4) para 2 "The plaintiff may, within 20 days after receiving the notice, file with the court a written submission, no more than four pages in length"; **corrected:** para 4 (not 5) "the court may direct the clerk to send a copy of the submission by mail to any other party" |

## Count

- A (does not apply, with the source): 13 steps fully or in part (1, 2, 4, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, and 3, 17
  in part).
- B (gaps): 4 steps (3, 5, 14, 17). Two already in the law map and reviewed (3, 5); two added today, matching the saved
  text (`npm run law-map:check`) and reviewed by a second agent (14: ok; 17: one dropped condition, "a written submission
  that complies with paragraph 2", corrected from the source).
- Unsure, not shown: 3 (8: whether para 8 covers Form 20M; 15 and 16: the $127 motion fee only if a motion is needed).

## Leads for the owner (no code changed)

1. `noFee: true` on steps 4, 10, 11, 13, 16, which would show a "no fee" line: rests on the inference above. Owner to decide.
2. `notServed` (the clerk serves) on steps 6, 7, 9: r. 8.01 (4), r. 11.03 (4), r. 16.01 (2).
3. Step 1 against `claim-drafted-not-filed`: one to match the other.
4. Forms 20L and 20M: probably `defendant-proposed-terms`'s, not `defence-filed`'s.
5. The three ontario.ca guide files need `docs/sources/README.md` entries.
