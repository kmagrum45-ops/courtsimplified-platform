# Lane B (forms): status

Lane B builds only the form maps and their explanations (owner's brief, 10 Dec 2026). The rules are `CLAUDE.md` and
`docs/PLAN.md` on `main`. This file lives only on branch `status/lane-b` (Vercel builds off, `vercel.json`).

## Now

- **Job:** building Small Claims maps in the order people reach them. Done and merged: 13A, 15A, 15B, 9B, 11A, 11B, 18A,
  14A, 14B, 14C, 14D, 1B, 1C, 11.2A, 11.3A. Then 20C, 20D, 20E, 20P (#737, in CI), 20H, 20I, 20L, 20M, 20R (built,
  waiting for #737). Then samples for the nine forms mapped before 10 Dec, then Family, then Civil.
- **Merged:** #729 (13A, 15A, 15B), `781f288078ac0504fe7d7fdc06e8fc310cccffcb`; #730 (9B, 11A, 11B, 18A),
  `ec71bcd16992b8daa7db330ba05b75020b76f5a3`; #731 (14A to 14D), `0bb32899170cd33e2f367bef12a0cf19026e51fa`; #736 (1B,
  1C, 11.2A, 11.3A), `23b6006cc922044249291c005ade67d816a42e8a`; all 11 Dec 2026.
- **Waiting for the owner to merge:** #735, the approved wording (13A, 15A, 11B, 18A, 14A, 14B, 14C) as each form's
  `details`, with the first sentence as its `summary`. Every check green. Not rebased onto #734 (the peer session's
  note: wait for the owner).
- **In CI:** #737 (20C, 20D, 20E, 20P). Merged by Lane B when green (no shown wording changes).
- **Built locally, next PR after #737:** 20H, 20I, 20L, 20M, 20R, and `maps/signerBoxes.ts` (one copy of the person's
  own name, address and phone boxes and of who signs; 1B, 1C, 9B, 11.2A, 11.3A, 18A and 14A to 14C drop their copies).
- **Owner decisions, 11 Dec:** wording s. 12 to 14 approved; costs consequences (r. 14.07) never in any form
  description; every future draft gives a summary sentence (50 words) and the details (150 words); no Vercel preview
  checks on Lane B PRs (gates: typecheck-and-build, test:form-maps, the samples).
- **Waiting for an owner decision:** wording s. 15 (1B, 1C, 11.2A, 11.3A), s. 16 (20C, 20D, 20E, 20P), s. 17 (20H, 20I,
  20L, 20M, 20R). In s. 15 and s. 17, 11.2A's "30" and "11.1" and 20L's "15" and "13B" are past the rule index's quote:
  either the index quotes the whole rule (outside Lane B) or the details drop them.

---

# Report 5: Forms 1B, 1C, 11.2A and 11.3A (PR #736, merged 11 Dec 2026)

- **Forms:** Small Claims 1B (Request to Change Attendance Method), 1C (Objection to Request to Change Attendance
  Method), 11.2A (Request for Clerk's Order on Consent), 11.3A (Notice of Discontinued Claim).
- **PR:** #736, merge commit `23b6006cc922044249291c005ade67d816a42e8a`. Every check green: typecheck-and-build (which
  runs `test:form-maps`, 23m16s), changes, browser-regression, Vercel.

## Boxes filled and blank (sample counts)

| Form | Sample | Boxes | Filled | Blank, and why |
|---|---|---|---|---|
| 1B | `docs/forms/samples/1B-T1.pdf` | 38 | 4: plaintiffs, defendants, "My name is", "I am a" (plaintiff) | 34. Claim number (2) and court office (4): not held. Hearing type and date (3), reasons (1): by hand. Methods asked for and consent (17): by hand if it applies. Date (2): on the day. Signature (1). The judge's disposition (4): the court office's |
| 1C | `docs/forms/samples/1C-T2.pdf` | 20 | 4: plaintiffs, defendants, "My name is", "I am a" (defendant) | 16. Claim number (1) and court office (3): not held. Hearing (3), the Form 1B objected to (5), reasons (1): by hand. Date (2): on the day. Signature (1) |
| 11.2A | `docs/forms/samples/11.2A-T2.pdf` | 133 | 7, and 2 Form 1A ticks left unticked: Plaintiff No. 1, Defendant No. 1, "This request is filed by" | 124. Claim number (4) and court office (3): not held. Parties' other details (30): 6 **missing** (T2 gives no street addresses), 24 optional. Statements, order ticks, consenting parties and witnesses (25): by hand. Each order's details (40): by hand if it applies. Dates (8): on the day. Signatures (8). The clerk's disposition (6) |
| 11.3A | `docs/forms/samples/11.3A-T1.pdf` | 24 | 3: plaintiffs, defendants, the name at the foot | 21. Claim number (1) and court office (3): not held. Defendants discontinued against and the tick (13): by hand (the plaintiff's decision, even with one defendant). Date (2): on the day. Signature (1). Address and phone at the foot (1): **missing**, T1 gives no street address |

## Facts added to `docs/forms/facts-needed.md` (section (i))

`hearing.type`, `hearing.date`, `attendance.request`, `attendance.consented`, `attendance.objectedTo`,
`consentOrder.relief`, `consentOrder.statements`, `discontinued.defendants`. The reasons on 1B and 1C
(`attendance.reasons`, `attendance.objectionReasons`) are the person's own words and are never suggested from the story.

## Wording waiting for the owner (`docs/forms/wording-needed.md` s. 15)

#### 1B, Request to Change Attendance Method: incomplete (the telephone limit, the objection, what the court may do)

- **Current:** "Used by a party to ask to change how the party, their representative or a witness attends a step. The
  request sets out the party's reasons and is served and filed, with proof of service, at least 30 days before the
  hearing date."
- **Summary (draft, 30 words):** "Used by a party to ask to change the method by which the party, their representative
  or a witness for the party attends a step, setting out the party's reasons."
- **Details (draft, 100 words):** "Used by a party to ask to change the method by which the party, their representative
  or a witness for the party attends a step, setting out the party's reasons. It is served on every other party and
  filed, with proof of service, at least 30 days before the hearing date. Attendance by telephone conference is
  permitted only for a terms of payment hearing, settlement conference, motion or trial management conference. Another
  party may object in Form 1C. The court may grant or reject the request, or direct that the step be conducted by a
  different method permitted for it."
- **Sources:**
  - r. 1.07 (4): "A party may request a change in the method by which the party, the party's representative, or a
    witness for the party, is to attend a step, by serving on every other party and filing, with proof of service, a
    request in Form 1B setting out the party's reasons at least 30 days before the hearing date."
  - r. 1.07 (1), para. 3: "By telephone conference, but only in the case of a terms of payment hearing, settlement
    conference, motion or trial management conference."
  - r. 1.07 (5): "A party may object to a request under subrule (4) by serving on every other party and filing, with
    proof of service, an objection in Form 1C no later than seven days after being served with the request."
  - r. 1.07 (6): "The court may make an order, (a) granting or rejecting the request; or (b) directing that the step be
    conducted by a different method permitted for the step under subrule (1)."

#### 1C, Objection to Request to Change Attendance Method: incomplete (what the court considers)

- **Current:** "Used by a party to object to a request to change how someone attends a step. It is served and filed,
  with proof of service, no later than seven days after being served with the request."
- **Summary (draft, 29 words):** "Used by a party to object to another party's request, in Form 1B, to change the
  method by which a party, their representative or a witness attends a step."
- **Details (draft, 109 words):** "Used by a party to object to another party's request, in Form 1B, to change the
  method by which a party, their representative or a witness attends a step. It is served on every other party and
  filed, with proof of service, no later than seven days after being served with the request. In deciding the request,
  the court considers any objection filed, the availability of telephone conference or video conference facilities,
  the effect of a hearing method on the court's ability to make findings, and whether a party, representative or
  witness is unable to attend by a method of attendance because of infirmity, illness or any other reason."
- **Sources:**
  - r. 1.07 (5), quoted under 1B.
  - r. 1.07 (7): "In making an order under subrule (6), the court shall consider, (a) the availability of telephone
    conference or video conference facilities; (b) the effect of a hearing method on the court's ability to make
    findings; (c) whether a party, representative or witness is unable to attend by a method of attendance because of
    infirmity, illness or any other reason; and (d) any objections filed under subrule (5)."

#### 11.2A, Request for Clerk's Order on Consent: incomplete (the full list of relief, and what the request states)

- **Current:** "Asks the clerk for an order on consent granting certain kinds of relief listed in the rules, such as
  setting aside a noting in default or dismissing an action. The request is signed by all parties. If refused, the
  clerk serves the request on all parties with reasons."
- **Summary (draft, 37 words):** "Used to ask the clerk for an order, on the consent of all parties, granting relief of
  a kind the rules list, such as setting aside a noting in default or default judgment, or dismissing an action."
- **Details (draft, 148 words):** "Used to ask the clerk for an order, on the consent of all parties, granting relief the
  rules list: amending a claim or defence, or adding, deleting or substituting a party, less than 30 days before the
  originally scheduled trial date; setting aside the noting in default or default judgment against a party and any
  specified step to enforce the judgment not yet completed; restoring to the list a matter dismissed under rule 11.1;
  noting that payment has been made in full satisfaction of a judgment or terms of settlement; or dismissing an action.
  The request is signed by all parties, including any party to be added, deleted or substituted, and states that each
  party has received a copy and that no party who would be affected by the order is under disability. If the clerk
  refuses, the clerk serves the request, with reasons, on all the parties."
- **One thing to decide:** `test:form-explanations` checks every number against the rule index's quote for the form,
  and the index quotes r. 11.2.01 (1) only up to "1." (`formRuleIndex.json`, built by
  `scripts/forms/buildFormRuleIndex.ts`). So "30" and "11.1", both in the rule, would fail the check as the index
  stands. Either the index quotes the whole of r. 11.2.01 (1) (outside Lane B's area), or the details leave out the
  30-day condition and the rule number. Say which.
- **Sources:**
  - r. 11.2.01 (1): "The clerk shall, on the filing of a request for clerk's order on consent (Form 11.2A), make an
    order granting the relief sought, including costs, if the following conditions are satisfied: 1. The relief sought
    is, i. amending a claim or defence less than 30 days before the originally scheduled trial date, ii. adding,
    deleting or substituting a party less than 30 days before the originally scheduled trial date, iii. setting aside
    the noting in default or default judgment against a party and any specified step to enforce the judgment that has
    not yet been completed, iv. restoring a matter that was dismissed under rule 11.1 to the list, v. noting that
    payment has been made in full satisfaction of a judgment or terms of settlement, or vi. dismissing an action. 2. The
    request is signed by all parties (including any party to be added, deleted or substituted) and states, i. that each
    party has received a copy of the request, and ii. that no party that would be affected by the order is under
    disability."
  - r. 11.2.01 (3): "Where the clerk refuses to make an order, the clerk shall serve a copy of the request for clerk's
    order on consent (Form 11.2A), with reasons for the refusal, on all the parties."

#### 11.3A, Notice of Discontinued Claim: incomplete (a person under disability, and a later action)

- **Current:** "Used by a plaintiff to discontinue (drop) their claim against a defendant who did not file a defence in
  time. The plaintiff serves it on all defendants who were served with the claim and files it with proof of service."
- **Summary (draft, 31 words):** "Used by a plaintiff to discontinue their claim against a defendant who did not file a
  defence to all or part of the claim with the clerk within the prescribed time."
- **Details (draft, 90 words):** "Used by a plaintiff to discontinue their claim against a defendant who did not file a
  defence to all or part of the claim with the clerk within the prescribed time. It is served on all defendants who
  were served with the claim, and filed with proof of service. A claim may not be discontinued by or against a person
  under disability, except with leave of the court. The discontinuance is not a defence to a later action on the
  matter, unless an order granting leave to discontinue provides otherwise."
- **Sources:**
  - r. 11.3.01 (1): "A plaintiff may discontinue his or her claim against a defendant who fails to file a defence to all
    or part of the claim with the clerk within the prescribed time by, (a) serving a notice of discontinued claim (Form
    11.3A) on all defendants who were served with the claim; and (b) filing the notice with proof of service."
  - r. 11.3.01 (2): "A claim may not be discontinued by or against a person under disability, except with leave of the
    court."
  - r. 11.3.02: "The discontinuance of a claim is not a defence to a subsequent action on the matter, unless an order
    granting leave to discontinue provides otherwise."

The reasons beside the blank boxes: no new words (every one reuses `FORM_BOX_WHY`).

## Samples

`docs/forms/samples/1B-T1.pdf`, `1C-T2.pdf`, `11.2A-T2.pdf`, `11.3A-T1.pdf`, with PNGs and summaries, listed in
`docs/forms/samples/INDEX.md`.

## Found, for others

- **Lane A:** no step lists Form 1C, so it is offered nowhere yet (the sample uses T2, objecting to the other side's 1B).
- **Lane A:** the `details` field (#735) is not yet shown on the forms guide.
- **Lane A:** the "listed on attached Form 1A" tick on 9A, 15A and 11.2A points to a Form 1A that only the 7A card gives.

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
