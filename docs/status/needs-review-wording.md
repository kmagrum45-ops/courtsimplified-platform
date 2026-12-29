# Legal wording that needs the site owner's review

Written 4 Dec 2026 at the site owner's request (decision 3): "I cannot read PR descriptions, only the repo."

What it covers: every legal sentence added or changed by #645, #647, #648 and the PR that adds this file. Lists from older
PRs (#557, #559, the 22 and 23 Nov lien and Evidence Act wording) are still in those PRs' descriptions and are not
copied here yet.

How to read a row:
- **Where it shows**: the page and the person who sees it.
- **Exact words**: what the screen shows. `{city}` is filled from the case.
- **Source**: the rule and pinpoint the line cites, with the official link.
- **Quote or ours**:
  - **quote**: the rule's own words, word for word.
  - **ours**: our own paraphrase of the rule.
  - **ours, no law**: our words that state no rule.

Nothing here is marked reviewed by code or by Claude. Only the owner's saved review marks an item reviewed.

Links: Small Claims rules (O. Reg. 258/98) https://www.ontario.ca/laws/regulation/980258 · Small Claims fees
(O. Reg. 332/16) https://www.ontario.ca/laws/regulation/160332 · Rules of Civil Procedure https://www.ontario.ca/laws/regulation/900194 ·
Family Law Rules https://www.ontario.ca/laws/regulation/990114 · O. Reg. 302/18 https://www.ontario.ca/laws/regulation/180302

## 1. Shown now

| # | Where it shows | Exact words | Source | Quote or ours | PR |
|---|---|---|---|---|---|
| 1 | Next-step card, "Where and how to file", Small Claims, the person suing | The right Small Claims court location is the one where the claim arose, or where the defendant lives or carries on business -- not simply where you live. Living in a city does not, by itself, make that city the proper court location. | r. 6.01 (1), O. Reg. 258/98: "An action shall be commenced, (a) in the territorial division, (i) in which the cause of action arose, or (ii) in which the defendant or, if there are several defendants, in which any one of them resides or carries on business" | ours (paraphrase of r. 6.01 (1)); #647 changed "your claim" to "the claim" | #647 |
| 2 | Same place, the person being sued (story 17) | The right Small Claims court location is the one where the claim arose, or where the defendant lives or carries on business. | r. 6.01 (1), as in row 1 | ours (paraphrase of r. 6.01 (1)) | #647 |
| 3 | Next-step card, Small Claims, once the court office's city is recorded | The claim is filed in {city}. The Small Claims court office there: | none | ours, no law (a fact the person gave) | #647 |
| 4 | Page 2, "Your own claim" box, the person being sued | If the plaintiff disputes your own claim, they answer it with a defence (Form 9A). The fee to file a defence: $77 | r. 10.03, O. Reg. 258/98: "A party who wishes to dispute the defendant's claim or a third party who wishes to dispute the plaintiff's claim shall, within 20 days after service of the defendant's claim, (a) serve on every other party a defence (Form 9A); and (b) file the defence, with proof of service, with the clerk." · Fee: O. Reg. 332/16, s. 1 (2), para. 5: "On the filing of a defence, $77." | ours for the first sentence (paraphrase of r. 10.03); the fee is the regulation's amount | #645, #647 |
| 5 | Page 2, "Your own claim" box, the deadline line | The defendant's claim shall be in Form 10A and may be issued, (a) within 20 days after the day on which the defence is filed; or (b) after the time described in clause (a) but before trial or default judgment, with leave of the court. | r. 10.01 (2), O. Reg. 258/98 | quote | #645 |
| 6 | Next-step card, Small Claims, the plaintiff served with a defendant's claim, "What it costs" | Filing a defence: $77 | O. Reg. 332/16, s. 1 (2), para. 5: "On the filing of a defence, $77." | quote (amount); the label "Filing a defence" is ours | #645 |
| 7 | Story 6 card (claim filed in the wrong place), "The rule for this step" | An action shall be tried in the place where it is commenced, but if the court is satisfied that the balance of convenience substantially favours holding the trial at another place than those described in subrule (1), the court may order that the action be tried at that other place. | r. 6.01 (2), O. Reg. 258/98 | quote | #645 |
| 8 | Story 6 card, "The rule for this step" | If, when an action is called for trial, settlement conference or trial management conference, the judge finds that the place where the action was commenced is not the proper place of trial, the court may order that the action be tried in any other place where it could have been commenced under this rule. | r. 6.01 (3), O. Reg. 258/98 | quote | #645 |
| 9 | Story 6 card, the Form 15A line | A motion shall be made by a notice of motion and supporting affidavit (Form 15A). | r. 15.01 (1), O. Reg. 258/98 | quote | #645 |
| 10 | Story 6 card, "What it costs", the person who filed | Filing a motion (paid by the person bringing it): $127 | O. Reg. 332/16, s. 1 (2), para. 4: "On the filing of a notice of motion served on another party, a notice of motion without notice or a notice of motion for a consent order (except a notice of motion under the Wages Act), $127." | quote (amount); the label is ours | #645 |
| 11 | Story 6 card, both sides | The claim belongs in {city}. The Small Claims court office there: | none | ours, no law (where the person says it belongs) | #645 |
| 12 | Story 6 card, the person who filed | Ask the court office how to have your claim moved. | none: no rule names how to move a claim (docs/SOURCING_NOTES.md) | ours, no law | #645 |
| 13 | Next-step card, Small Claims, when no court office is recorded | Your court office is the one named at the top of the claim. It is not recorded here yet. | none | ours (about the claim form; no rule cited) | #645 |
| 14 | Questions page, the person being sued | Which Small Claims court office is the claim filed at? It is named at the top of the claim. | none | ours (a question; the second sentence is about the claim form) | #645 |
| 15 | Next-step card, "Where you are", once the time to defend or answer has passed (Small Claims, Civil, Civil lien, Family). The same words, starting with a capital, are on the case page ("Where the case is"), the printable case file, the dashboard ("Court stage"), the timeline ("Your step"), and in the case facts given to the AI in the chat and the strategy step (this PR) | the 20 days to serve and file a defence have passed (counted from November 2, 2026, the day you were served) | The count is the map's; the date is the deadline engine's; the words of what the time was for are in rows 18 to 21 | ours around the rule's words (owner's wording of 4 Dec) | #648 |
| 16 | Same line, at a "time missed" step, when the day served is not known | more than 20 days have passed since you were served | as row 15 | ours (owner's wording of 4 Dec) | #648 |
| 17 | Same line, when the counted last day has not passed (also at the step where the time is still running), on the same pages as row 15 | you were served on November 2, 2026. The 20 days end on November 23, 2026. | as row 15 | ours (owner's wording of 4 Dec, decision 2) | this PR |
| 18 | Row 15's words, Small Claims | serve and file a defence | r. 9.01, O. Reg. 258/98: "A defendant who wishes to dispute a plaintiff's claim shall, within 20 days of being served with the claim, (a) serve on every other party a defence (Form 9A); and (b) file the defence, with proof of service, with the clerk." | the rule's words, shortened (owner kept "serve and file", 4 Dec) | #648 |
| 19 | Row 15's words, Civil | deliver a statement of defence | r. 18.01, Rules of Civil Procedure: "a statement of defence (Form 18A) shall be delivered, (a) within twenty days after service of the statement of claim, where the defendant is served in Ontario; ..." | the rule's words, shortened | #648 |
| 20 | Row 15's words, Civil lien | deliver a statement of defence to the lien claim | O. Reg. 302/18, s. 2 (5): "The time for delivering a statement of defence to a lien claim, crossclaim, counterclaim or third party claim shall be 20 days." | the rule's words, shortened | #648 |
| 21 | Row 15's words, Family | serve and file an answer | r. 10 (1), Family Law Rules: "A person against whom an application is made shall serve an answer (Form 10, 33B, 33B.1, 33B.2 or 33D.3) on every other party and file it within 30 days after being served with the application." | the rule's words, shortened | #648 |

## 2. Held until approved (not shown)

| # | Where it showed | Exact words | Source | Quote or ours | Held by |
|---|---|---|---|---|---|
| 22 | Civil chat: it stood in place of a model sentence saying the simplified procedure "must" be used | If your claim is only for money or property, $200,000 or less means it must go under the simplified procedure (Rule 76). | r. 76.02 (1), Rules of Civil Procedure: "The procedure set out in this Rule shall be used in an action if the following conditions are satisfied: 1. The plaintiff's claim is exclusively for one or more of the following: i. Money. ii. Real property. iii. Personal property. 2. The total of the following amounts is $200,000 or less exclusive of interest and costs:" | ours (paraphrase of r. 76.02 (1)); not a reviewed library entry | this PR (libraryOwned.ts). The model's sentence is still never shown, and nothing stands in its place |
| 23 | Civil amount note, starting a claim, amount over $50,000 and up to $200,000 | Row 22's sentence, then: Your statement of claim must then say the action is brought under Rule 76. | r. 76.02 (1) as row 22; r. 76.02 (4): "The statement of claim (Form 14A, 14B or 14D) or notice of action (Form 14C) shall indicate that the action is being brought under this Rule." | ours (paraphrase); the second sentence is held with the first because it depends on it | this PR (amountNotes.ts). The note now ends: "That is more than the Small Claims Court's $50,000 limit, so the claim is started in the Superior Court." |

## 3. Still shown: the same rule in our own words (your decision)

Decision 3 named row 22's sentence only. These two sentences in the same civil amount note also paraphrase r. 76.02. They
are still shown, so you can decide whether they follow it.

| # | Where it shows | Exact words | Source | Quote or ours |
|---|---|---|---|---|
| 24 | Civil amount note, starting a claim, $50,000 or less | If you start it in the Superior Court with leave, and it is only for money or property, it goes under the simplified procedure (Rule 76), and your statement of claim must say so. | r. 76.02 (1) and (4), as rows 22 and 23 | ours (paraphrase). The sentence before it, s. 23 (1.1) of the Courts of Justice Act, is a quote |
| 25 | Civil amount note, starting a claim, over $200,000 | That is more than $200,000, so the simplified procedure (Rule 76) is not required. You may still choose it. If you do, your statement of claim must say so. | r. 76.02 (1); r. 76.02 (3): "The procedure set out in this Rule may be used in any other action at the option of the plaintiff, subject to subrules (4) to (9)."; r. 76.02 (4) | ours (paraphrase) |

If they should be held too, the change is the same as row 23. If you approve rows 22 and 23, they are restored from their
own words here, unchanged.

## 4. Item B0-H: how a Small Claims document is filed (8 Dec 2026)

Branch `content/b0h-small-claims-filing`. Sources saved 8 Dec 2026: the court's page
https://www.ontariocourts.ca/scj/filing-procedures/filing/filing-for-small-claims/ (`scj-filing-for-small-claims`) and the
Ministry's page https://www.ontario.ca/page/file-small-claims-court-documents-online (`ontario-file-small-claims-online`,
re-saved; it still has the Toronto and outside-Toronto sections). Why the Toronto split stays: docs/SOURCING_NOTES.md,
"Small Claims filing methods, item B0-H".

### Shown now

**Rows 26 to 30 approved as written by the site owner, 8 Dec 2026 (#712).**

| # | Where it shows | Exact words | Source | Quote or ours |
|---|---|---|---|---|
| 26 | Next-step card, Small Claims, "Where and how to file", first line (every step that files a paper, every city) | You can file Small Claims Court documents online, by mail or in person. | Superior Court of Justice, "Filing for Small Claims Court" (heading of the same name): "You can file Small Claims Court documents in three ways: online, by mail or in person." | ours (the court's sentence, "in three ways" left out) |
| 27 | Stage answer, the person suing, claim drafted not filed ("How do I actually file my claim"), "What to do next" | You can file your Plaintiff's Claim (Form 7A) online, by mail or in person. | as row 26; and r. 7.01 (1), O. Reg. 258/98: "An action shall be commenced by filing a plaintiff's claim (Form 7A) with the clerk" | ours (paraphrase of both). Replaces "On paper, you file your Plaintiff's Claim (Form 7A) in person or by mail at the court office, with copies for you and each defendant." |
| 28 | Same answer, the sentence after row 27 (unchanged words, moved up) | Online, you do not need extra copies; Toronto uses the Ontario Courts Public Portal, and other regions use the Small Claims Court Submissions Online portal. | r. 7.01 (1.1), O. Reg. 258/98: "If the plaintiff's claim is filed electronically, the requirement to also file a copy of the claim for each defendant does not apply." · ontario.ca, "Overview": "Starting October 14, 2025, all online filings for the Toronto region must be submitted using the Ontario Courts Public Portal. The Small Claims Court Submissions Online portal will continue to be available to file court documents online for Small Claims Court cases in other regions outside of Toronto." | ours (paraphrase) |
| 29 | Same answer, after row 28 | By mail or in person, you file it at the court office, with copies for you and each defendant. | Guide to Procedures in Small Claims Court, making a claim: "File both the original claim and supporting documents, and a copy for yourself and each defendant, in person or by mail with the court" and "take or mail the claim and supporting documents, and copies for yourself and each defendant, to the Small Claims Court office." · r. 7.01 (1): "An action shall be commenced by filing a plaintiff's claim (Form 7A) with the clerk, together with a copy of the claim for each defendant." | ours (paraphrase). The old sentence's second half, in the court's order |
| 30 | Legal principles page (/legal-principles), Small Claims, "Responding to a Claim" | Small Claims Court documents, the Defence included, can be filed online, by mail or in person. Online, Toronto-region cases use the Ontario Courts Public Portal (since October 14, 2025), and cases elsewhere use the Small Claims Court Submissions Online portal. | as rows 26 and 28 (the page lists both sources with the date 2026-12-08) | ours (paraphrase). Replaces "The Defence can be filed in person, or online: through the Ontario Courts Public Portal for Toronto-region cases (since October 14, 2025), and through the Small Claims Court Submissions Online portal elsewhere." (it left out mail) |

### Held until approved (not shown)

The court's page says these words. The Ministry's page, saved the same day, says the E-Filing Service Portal it names
closed on June 8, 2025, and that a filer outside Toronto asks for a fee waiver inside Submissions Online.

**Site owner's decision, 8 Dec 2026 (#712): rows 31 and 32 stay out.** The court page's sentences about the E-Filing
Service Portal are out of date (ontario.ca: closed June 8, 2025), and they are never restored from the court page
(docs/SOURCING_NOTES.md, "Small Claims filing methods, item B0-H"). Row 33 stays out until the Notice's current address
is found.

| # | Exact words (the court's page, heading "Plaintiff’s claims") | Quote or ours | Why held |
|---|---|---|---|
| 31 | There are two online filing portals: one for plaintiff’s claims and one for all other documents. | quote | ontario.ca: "Starting June 8, 2025, the ServiceOntario Small Claims Court E-Filing Service Portal will no longer be available. After this date, all Small Claims Court documents must be submitted for online filing and/or issuance through the Small Claims Court Submissions Online portal on Justice Services Online ( JSO )." |
| 32 | Most plaintiff’s claims can be filed through the Small Claims Court E-Filing Service Portal . This portal cannot accept your plaintiff’s claim if: you are requesting a fee waiver at the same time, you are claiming interest of more than 35% per year, or any of the defendants are under a legal disability (more information on this below). | quote | As row 31; and ontario.ca (outside Toronto): "If you are submitting a document and applying for a fee waiver certificate at the same time, choose " Fee waiver request " for any document that would normally have a fee." The court page's "more information on this below" has nothing below it |
| 33 | The Consolidated Notice to the Profession and Public Regarding the Small Claims Court | not saved | Its only link (ontario.ca) is a 404 on 8 Dec 2026 |

## 5. Form explanations approved on 11 Dec 2026 (Lane B, step 6)

The site owner approved these on 11 Dec 2026 (reviewing Lane B report 4). They are in the forms library
(`src/lib/content-library/forms/formSummaries.json`). Each form's **details** are the approved text word for word. Its
**summary** is that text's first sentence (the owner's decision on the 50-word summary limit, 11 Dec 2026). Today the
forms guide (`/forms/guide`) shows only the summary; no page shows the details yet. Drafts, quotes and sources:
`docs/forms/wording-needed.md` s. 12 to 14.

| # | Form | Exact words (details; the summary is the first sentence) | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 34 | Small Claims 13A | A list of the witnesses a party plans to call and of other people who know about the matters in dispute. The clerk sends a blank one to each party with the notice of settlement conference. Each party serves it on every other party and files it with the court at least 14 days before the date of the settlement conference. | r. 13.01 (2), 13.03 (2) (b), O. Reg. 258/98; the form's page 2 NOTE | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 35 | Small Claims 15A | The form used to bring a motion, combining the notice of motion and a supporting affidavit (sworn statement). The party bringing the motion gets a hearing date from the clerk before serving it. It is served on every party who has filed a claim and on any defendant who has not been noted in default at least seven days before the hearing date, and filed, with proof of service, at least three days before the hearing date. A motion made after judgment has been signed is served on all parties, including those noted in default. A plaintiff may also use it to ask for a motion in writing for an assessment of damages. | r. 15.01 (1), (2), (3), (6), 11.03 (2) (a) | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 36 | Small Claims 11B | The judgment the clerk may sign against a defendant who has been noted in default, for a debt or a set amount of money, including interest if claimed. The plaintiff fills it in and files it to ask the clerk to sign it. The clerk serves it on all parties named in the claim by mail or email. | r. 11.02 (1), (3), 8.01 (4); the form's page 3 instructions | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 37 | Small Claims 18A | Used by a party to require a person in Ontario to attend a trial as a witness, at the time and place or by the method stated in it. The clerk issues it at the party's request. It may also require the witness to bring to the trial the documents or other things in their possession, control or power relating to the matters in question that are listed in it. It is served personally at least 10 days before the trial date, with attendance money paid or offered to the witness. | r. 18.03 (1), (2), 8.01 (7); the form's page 2 | ours (paraphrase; "at the time and place or by the method stated in it" is the owner's change, from r. 18.03 (1)) | approved by the owner, 11 Dec 2026 |
| 38 | Small Claims 14A | A form that may be used to make an offer to settle a case. An offer may be made at any time and is served on the party it is made to. If it is not accepted, it is not mentioned to the trial judge until all questions of liability and the relief to be granted, other than costs, have been determined. | r. 14.01, 14.01.1 (2), 14.02 (1), 14.04 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 39 | Small Claims 14B | A form that may be used to accept an offer to settle. It is served on the party who made the offer, at any time before the offer is withdrawn or before the court disposes of the claim it was made in. | r. 14.01.1 (2), 14.05 (1) | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 40 | Small Claims 14C | A form that may be used to withdraw an offer to settle. It is served on the party the offer was made to, at any time before the offer is accepted. | r. 14.01.1 (2), 14.03 (1) | ours (paraphrase) | approved by the owner, 11 Dec 2026 |

## 6. Form explanations approved on 11 Dec 2026, second round (Lane B, step 6)

The site owner approved these on 11 Dec 2026 (reviewing Lane B report 5), "as drafted". They are in the forms library
(`src/lib/content-library/forms/formSummaries.json`): each form's summary and details, word for word as drafted in
`docs/forms/wording-needed.md` s. 15, with the rules quoted there. Today the forms guide (`/forms/guide`) shows only the
summary; no page shows the details yet.

| # | Form | Exact words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 41 | Small Claims 1B | Summary: Used by a party to ask to change the method by which the party, their representative or a witness for the party attends a step, setting out the party's reasons. Details: Used by a party to ask to change the method by which the party, their representative or a witness for the party attends a step, setting out the party's reasons. It is served on every other party and filed, with proof of service, at least 30 days before the hearing date. Attendance by telephone conference is permitted only for a terms of payment hearing, settlement conference, motion or trial management conference. Another party may object in Form 1C. The court may grant or reject the request, or direct that the step be conducted by a different method permitted for it. | r. 1.07 (1) para. 3, (4), (5), (6), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 42 | Small Claims 1C | Summary: Used by a party to object to another party's request, in Form 1B, to change the method by which a party, their representative or a witness attends a step. Details: Used by a party to object to another party's request, in Form 1B, to change the method by which a party, their representative or a witness attends a step. It is served on every other party and filed, with proof of service, no later than seven days after being served with the request. In deciding the request, the court considers any objection filed, the availability of telephone conference or video conference facilities, the effect of a hearing method on the court's ability to make findings, and whether a party, representative or witness is unable to attend by a method of attendance because of infirmity, illness or any other reason. | r. 1.07 (5), (7), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 43 | Small Claims 11.2A | Summary: Used to ask the clerk for an order, on the consent of all parties, granting relief of a kind the rules list, such as setting aside a noting in default or default judgment, or dismissing an action. Details: Used to ask the clerk for an order, on the consent of all parties, granting relief the rules list: amending a claim or defence, or adding, deleting or substituting a party, less than 30 days before the originally scheduled trial date; setting aside the noting in default or default judgment against a party and any specified step to enforce the judgment not yet completed; restoring to the list a matter dismissed under rule 11.1; noting that payment has been made in full satisfaction of a judgment or terms of settlement; or dismissing an action. The request is signed by all parties, including any party to be added, deleted or substituted, and states that each party has received a copy and that no party who would be affected by the order is under disability. If the clerk refuses, the clerk serves the request, with reasons, on all the parties. | r. 11.2.01 (1), (3), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 44 | Small Claims 11.3A | Summary: Used by a plaintiff to discontinue their claim against a defendant who did not file a defence to all or part of the claim with the clerk within the prescribed time. Details: Used by a plaintiff to discontinue their claim against a defendant who did not file a defence to all or part of the claim with the clerk within the prescribed time. It is served on all defendants who were served with the claim, and filed with proof of service. A claim may not be discontinued by or against a person under disability, except with leave of the court. The discontinuance is not a defence to a later action on the matter, unless an order granting leave to discontinue provides otherwise. | r. 11.3.01 (1), (2), 11.3.02, O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |

## 7. Form explanations approved on 11 Dec 2026, third round (Lane B, step 6)

The site owner approved these on 11 Dec 2026 (reviewing Lane B report 6), "word for word", after checking every rule
quote against the saved rules and 20R against its printed form. They are in the forms library
(`src/lib/content-library/forms/formSummaries.json`): each form's summary and details, word for word as drafted in
`docs/forms/wording-needed.md` s. 16 and s. 17, with the rules quoted there. Today the forms guide (`/forms/guide`)
shows only the summary; no page shows the details yet.

| # | Form | Exact words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 45 | Small Claims 20C | Summary: Issued by the clerk to a bailiff, at the creditor's request, when there is default under an order for the payment or recovery of money, to seize and sell the debtor's personal property. Details: Issued by the clerk to a bailiff, at the creditor's request, when there is default under an order for the payment or recovery of money, to seize and sell the debtor's personal property. The request is supported by an affidavit for enforcement request (Form 20P) stating the amount still owing, and the bailiff enforces the writ for the amount owing, post-judgment interest and the bailiff's fees and expenses. If more than six years have passed since the order was made, it may be issued only with leave of the court. The writ shows the creditor's name, address and telephone number, and those of the creditor's representative, if any. It expires on the sixth anniversary of its issue unless it is renewed before then by filing a request to renew (Form 20N) with the bailiff. | r. 20.06 (1), r. 20.06 (1.1), r. 20.06 (1.3), r. 20.06 (2), r. 20.06 (3), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 46 | Small Claims 20D | Summary: Issued by the clerk, at the creditor's request, to the sheriff the creditor specifies, when an order for the payment or recovery of money is unsatisfied, for the seizure and sale of the debtor's land. Details: Issued by the clerk, at the creditor's request, to the sheriff the creditor specifies, when an order for the payment or recovery of money is unsatisfied, for the seizure and sale of the debtor's land. The request is supported by an affidavit for enforcement request (Form 20P) stating the amount still owing. If more than six years have passed since the order was made, it may be issued only with leave of the court. It expires on the sixth anniversary of its issue unless it is renewed; one way is to file a request to renew (Form 20N) with the sheriff before it expires. | r. 20.07 (1), r. 20.07 (1.1), r. 20.07 (3), r. 20.07 (4), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 47 | Small Claims 20E | Summary: Issued by the clerk, naming a garnishee, so that a creditor can enforce an order for the payment or recovery of money by garnishment of debts payable to the debtor by other persons. Details: Issued by the clerk, naming a garnishee, so that a creditor can enforce an order for the payment or recovery of money by garnishment of debts payable to the debtor by other persons. The creditor files an affidavit for enforcement request (Form 20P), naming one debtor and one garnishee, with the clerk of a court in the territorial division in which the debtor resides or carries on business, and a certificate of judgment (Form 20A) if the order was made in another territorial division. If more than six years have passed since the order was made, or its enforcement is subject to a condition, it may be issued only with leave of the court. The creditor serves it on the garnishee with a garnishee's statement (Form 20F), and on the debtor with the affidavit within five days of serving the garnishee. | r. 20.08 (1), r. 20.08 (3), r. 20.08 (2.1), r. 20.08 (4), r. 8.01 (8), r. 20.08 (6.1), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 48 | Small Claims 20P | Summary: A sworn affidavit stating the amount still owing, which supports a creditor's request to the clerk to enforce an order for the payment or recovery of money. Details: A sworn affidavit stating the amount still owing, which supports a creditor's request to the clerk to enforce an order for the payment or recovery of money. It supports a request for a certificate of judgment (Form 20A), a writ of seizure and sale of personal property (Form 20C) or of land (Form 20D), or a notice of garnishment (Form 20E). For a garnishment, it names one debtor and one garnishee and states, among other things, the date of the order and the amount awarded, the rate of post-judgment interest, the payments received since the order, the amount owing, and the creditor's belief that the garnishee is or will become indebted to the debtor, with the grounds. It is served on the debtor together with the notice of garnishment. | r. 20.04 (1), r. 20.08 (3) (a), r. 8.01 (8) (a), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 49 | Small Claims 20H | Summary: Issued by the clerk, at the creditor's request, when there is default under an order for the payment or recovery of money, directed to the debtor or another person to be examined. Details: Issued by the clerk, at the creditor's request, when there is default under an order for the payment or recovery of money, directed to the debtor or another person to be examined. The request is accompanied by an affidavit for enforcement request (Form 20P) and, if the order was made in another territorial jurisdiction, a certificate of judgment (Form 20A). The creditor serves it on the debtor or person to be examined personally or by an alternative to personal service, together with a blank financial information form (Form 20I) if the person to be examined is the debtor and the debtor is an individual. The person served must be prepared to answer questions about matters such as the reason for nonpayment, the debtor's income and property, and the debts owed to and by the debtor. An officer or director of a corporate debtor may be examined on the debtor's behalf. | r. 20.10 (1), r. 20.10 (2), r. 8.01 (10), r. 8.01 (11), r. 20.10 (4), r. 20.10 (4.1) (a), r. 20.10 (5), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 50 | Small Claims 20I | Summary: A financial information form that a debtor who is an individual completes for an examination, serving it on the creditor requesting the examination but not filing it with the court. Details: A financial information form that a debtor who is an individual completes for an examination, serving it on the creditor requesting the examination but not filing it with the court. The debtor also provides a copy of it to the judge presiding at the examination hearing, and brings to the hearing the documents necessary to support the information in it. The creditor serves a blank copy on the debtor together with the notice of examination (Form 20H). The clerk also serves it on a defendant who is an individual together with the notice of a terms of payment hearing; the defendant completes it and serves it on the creditor before the hearing, but does not file it with the court. | r. 20.10 (4.1) (b), r. 20.10 (4.2), r. 8.01 (11), r. 9.03 (3), r. 9.03 (4.2), r. 9.03 (4.3), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 51 | Small Claims 20L | Summary: Served on the debtor by the creditor when the debtor fails to make payments under an order for periodic payment, or on the defendant by the plaintiff when the defendant fails to make payment in accordance with a proposal of terms of payment in the defence. Details: Served on the debtor by the creditor when the debtor fails to make payments under an order for periodic payment, or on the defendant by the plaintiff when the defendant fails to make payment in accordance with a proposal of terms of payment in the defence. For an order for periodic payment, the creditor files a copy of it together with an affidavit of default of payment (Form 20M), and the order terminates on the day that is 15 days after the debtor is served, unless a consent (Form 13B) in which the creditor waives the default is filed within the 15-day period. For a proposal the plaintiff did not dispute, the clerk signs judgment for the unpaid balance of the undisputed amount once the plaintiff files an affidavit of default of payment swearing, among other things, that 15 days have passed since the notice was served. | r. 20.02 (3), r. 20.02 (4), r. 9.03 (2), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 52 | Small Claims 20M | Summary: A sworn affidavit of default of payment, filed by a plaintiff or creditor when payments are not made in accordance with a proposal of terms of payment in the defence, or under an order for periodic payment. Details: A sworn affidavit of default of payment, filed by a plaintiff or creditor when payments are not made in accordance with a proposal of terms of payment in the defence, or under an order for periodic payment. For a proposal the plaintiff did not dispute, the clerk signs judgment for the unpaid balance of the undisputed amount on its filing, with the plaintiff swearing that the defendant failed to make payment in accordance with the proposal, to the amount paid by the defendant and the unpaid balance, and that 15 days have passed since the defendant was served with a notice of default of payment (Form 20L). For an order for periodic payment, the creditor files it together with a copy of the notice of default of payment served on the debtor. | r. 9.03 (2), r. 20.02 (3), O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |
| 53 | Small Claims 20R | Summary: Served by the creditor on the garnishee and on the clerk immediately once the amount owing under an order that is enforced by garnishment is paid. Details: Served by the creditor on the garnishee and on the clerk immediately once the amount owing under an order that is enforced by garnishment is paid. It names the garnishee, the court location whose clerk receives it, the date of the notice of garnishment or notice of renewal of garnishment being ended, and the debtor, and tells the garnishee that the garnishment is terminated and not to make any further payments under it. | r. 20.08 (20.2); Form 20R's printed words, O. Reg. 258/98 | ours (paraphrase) | approved by the owner, 11 Dec 2026 |

## 8. Form explanations approved on 12 Dec 2026 (Lane B, Family 14, 14A, 35.1)

The site owner approved these on 12 Dec 2026 (reviewing Lane B report 10), "word for word", after checking every quote
against `docs/sources/corpus/family-law-rules.txt`. They are in the forms library
(`src/lib/content-library/forms/formSummaries.json`, `family`): each form's summary and details, word for word as drafted in
`docs/forms/wording-needed.md` s. 19, with the rules quoted there. Family 14C's revised details wait for approval and
are not in the library. Today the forms guide (`/forms/guide`) shows only the summary; no page shows the details yet.

| # | Form | Exact words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 54 | Family 14 | Summary: The notice of motion a party uses to bring a motion, which, whether made with or without notice, requires the notice of motion and an affidavit (Form 14A) and may be supported by additional evidence. Details: The notice of motion a party uses to bring a motion, which, whether made with or without notice, requires the notice of motion and an affidavit (Form 14A) and may be supported by additional evidence. If a motion is limited to procedural, uncomplicated or unopposed matters, the party making it may use a motion form (Form 14B) instead of a notice of motion and affidavit. For a motion with notice, the party making it serves the documents on all other parties not later than six days before the motion date, and files them as soon as possible after service, but not later than four days before the motion date. A response to a motion made using a notice of motion is served and filed not later than four days before the motion date. | r. 14 (9), r. 14 (10), r. 14 (11) (a), (b), r. 14 (11.3), O. Reg. 114/99 | ours (paraphrase) | approved by the owner, 12 Dec 2026 |
| 55 | Family 14A | Summary: The general affidavit, in which the person signing it swears or affirms statements of fact in numbered paragraphs, used with a notice of motion (Form 14) and wherever else the rules call for an affidavit in Form 14A. Details: The general affidavit, in which the person signing it swears or affirms statements of fact in numbered paragraphs, used with a notice of motion (Form 14) and wherever else the rules call for an affidavit in Form 14A. An affidavit for use on a motion contains, as much as possible, only information within the personal knowledge of the person signing it. It may also contain information the person learned from someone else, but only if the source of the information is identified by name and the affidavit states that the person believes the information is true, and, on a contempt motion, the information is not likely to be disputed. | r. 14 (9) (a), r. 14 (18), r. 14 (19); Form 14A's printed words, O. Reg. 114/99 | ours (paraphrase) | approved by the owner, 12 Dec 2026 |
| 56 | Family 35.1 | Summary: An affidavit that a party making a claim about decision-making responsibility, parenting time or contact with a child serves and files with the application, answer or motion to change a final order that contains the claim. Details: An affidavit that a party making a claim about decision-making responsibility, parenting time or contact with a child serves and files with the application, answer or motion to change a final order that contains the claim. If the child or any party to the case has been involved in a child protection case or has received services from a child protection agency, the party also serves and files an affidavit in Form 35.1A, which is not filed in the continuing record. A person who claims decision-making responsibility for a child and is not the child's parent attaches to Form 35.1 a police records check obtained not more than 60 days before starting the claim, or, if it was requested for the claim but has not been received, proof of the request. | r. 35.1 (1), r. 35.1 (2), r. 35.1 (3), O. Reg. 114/99 | ours (paraphrase) | approved by the owner, 12 Dec 2026 |

## 9. Family conference forms: Form 17E and Form 13B (approved by the owner, 12 Dec 2026)

The owner asked for these on 12 Dec 2026: Form 17E only where r. 17 (13) paras. 3 and 5 give it, and Form 13B before a
settlement conference only in a property claim (r. 13 (14), (14.0.1) (a)). They are shown beside the form on the
next-step card (`src/lib/content-library/nextStepPractical.ts`, `TMC_BRIEF_WHEN`, `NFP_WHEN_SETTLEMENT`,
`NFP_WHEN_TRIAL`). Form 13B is folded under "Only if the case has that kind of claim" when the person's words name no
property claim. Each cite carries the rule's own words; `test:next-step-practical` reads each quote back from
`docs/sources/corpus/family-law-rules.txt`.

| # | Where it shows | Exact words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 57 | Next-step card, Family, trial management conference, beside Form 17E | Form 17E, the trial management conference brief, is for a conference in the Ontario Court of Justice. In the Superior Court of Justice or its Family Court, it is used only in a case that r. 17 (11.2) takes out of the trial scheduling endorsement form rule: a child protection case, a case to be scheduled for an uncontested trial, an enforcement, or a request to enforce a family arbitration award, unless a court order requires that form in the case. In any other Superior Court case, the papers for the conference are the trial scheduling endorsement form, completed and endorsed, if not already filed; an offer to settle all outstanding claims; and an outline of your opening statement. | r. 17 (13), paras. 3 to 5; r. 17 (11.2), (12), O. Reg. 114/99 | ours (paraphrase); the cite quotes paras. 3 to 5, (11.2) and (12) paras. 1-2 | approved by the owner, 12 Dec 2026 (merged in #767) |
| 58 | Next-step card, Family, settlement conference, beside Form 13B (or folded under it) | Form 13B, the net family property statement, is needed only from a party to a property claim under Part I of the Family Law Act, and not when that claim arises within a family arbitration claim. In that case, each party serves and files it before the settlement conference: six days before if you asked for the conference (or, if no party asked, you are the applicant or made the motion), and four days before otherwise. If you already served one and nothing in it has changed, serve and file an affidavit saying that it has not changed and is still true, instead. | r. 13 (14), (14.0.1) (a), (14.1), O. Reg. 114/99 | ours (paraphrase); the cite quotes (14), (14.0.1) (a) and (14.1) | approved by the owner, 12 Dec 2026 (merged in #767) |
| 59 | Next-step card, Family, trial scheduled, beside Form 13B (or folded under it) | Form 13B, the net family property statement, is needed only from a party to a property claim under Part I of the Family Law Act, and not when that claim arises within a family arbitration claim. In that case, each party serves and files it 30 days before the earlier of the start of the trial and the trial sitting. If you already served one and nothing in it has changed, serve and file an affidavit saying that it has not changed and is still true, instead. | r. 13 (14), (14.0.1) (b), (14.1), O. Reg. 114/99 | ours (paraphrase); the cite quotes (14), (14.0.1) (b) and (14.1) | approved by the owner, 12 Dec 2026 (merged in #767) |
| 60 | Next-step card, Family, settlement conference, beside Form 13C (or folded with 13B) | Form 13C, the comparison of net family property statements, is for parties who served and filed net family property statements (Form 13B). They file a joint one no later than six days before the settlement conference. If they cannot agree on a joint one, each party serves and files their own: six days before if you asked for the conference (or, if no party asked, you are the applicant or made the motion), and four days before otherwise. | r. 13 (14.2), (14.3), O. Reg. 114/99 | ours (paraphrase); the cite quotes (14.2) and (14.3). Not asked for by the owner: added so the card does not show 13C while 13B is folded | approved by the owner, 12 Dec 2026 (merged in #767) |

## 10. The two-year limitation, counted from the day it happened (approved by the owner, 12 Dec 2026)

The site owner wrote this sentence and approved it word for word on 12 Dec 2026 (round of 10 Dec, item 1.6), after
checking it against `docs/sources/corpus/limitations-act-2002.txt` lines 110-134 (s. 4, s. 5 (1), s. 5 (2)). The "and"
between "you first knew" and "a reasonable person ... first ought to have known" is deliberate: s. 5 (1) takes the earlier
of the two days, so the start moves later only if both are later. It is the deadline template
`presumed-discovery-from-injury` (`src/lib/case-system/deadlines/deadlineTemplates.ts`), shown wherever the two-year limit
is counted from the day it happened: the next-step card (after the counted date, or after the "If <day> is right" line),
the full answer's "Your deadline", and the Small Claims results step. It counts from the "when it happened / the act"
moment (T1: the sale, August 15, 2026), never the first date in the story.

| # | Where it shows | Exact words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 61 | Next-step card, full answer and results step, with the two-year limit counted from the day it happened | We count your two years from the day the thing your claim is about happened, because the law presumes you knew of your claim that day unless you prove otherwise (Limitations Act, 2002, s. 5 (2)). They start later only if, on a later day, you first knew, and a reasonable person in your situation first ought to have known, that the loss happened, that the other person caused it, and that a court case was the right way to fix it (s. 4 and s. 5 (1)); you would have to prove that. | Limitations Act, 2002, s. 4, s. 5 (1), s. 5 (2) | ours (the owner's own words); the citations quote s. 4, s. 5 (1) and s. 5 (2) | approved by the owner, 12 Dec 2026 |

## 11. Service lines shown by who is served (round of 10 Dec 2026, Part 3.3; no new words)

The card's "how to serve" lines now show only for who the papers are served on (the other party's kind in the parties
record, and an address outside Ontario). No word changes. One existing line is split at its full stop into two lines, each
with the same quote, so the second sentence can be left out for a person:

| # | Where it shows | Exact words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 62 | Next-step card, Small Claims, serving a claim, when a person is served or nothing is known about who is served | To serve a person personally, leave a copy with them. | r. 8.02 (a), O. Reg. 258/98 | ours (unchanged words; was the first sentence of one line) | needs review |
| 63 | Same card, only while nothing is known about who is served (until the case holds that a party is under 18: Part 3.6) | A person under disability, such as a minor, is served another way. | r. 8.02 (a), O. Reg. 258/98 | ours (unchanged words; was the second sentence) | needs review |
| 64 | Next-step card, Civil, serving a statement of claim, when a person is served or nothing is known | To serve a person personally, leave a copy with them. | r. 16.02 (1) (a), Rules of Civil Procedure | ours (unchanged words; first sentence) | needs review |
| 65 | Same card, only while nothing is known about who is served | A person under disability, such as a minor, is served another way. | r. 16.02 (1) (a), Rules of Civil Procedure | ours (unchanged words; second sentence) | needs review |

## 12. Where the person bringing a Small Claims case will file (round of 10 Dec 2026, Part 4.6)

The site owner decided 4.6 on 13 Dec 2026 (option A, both bases of r. 6.01 (1) suggested) and approved the question and the
plain line (rows 66 and 67) word for word that day. The quote (row 68) is the rule's own words, read from
`docs/sources/corpus/oreg-258-98-small-claims-rules.txt` lines 865-873. The other rows are our words: two are parts of the
approved line, the rest state no law. Page 1 ("What we still need to know"), the person bringing a Small Claims case, before
anything is filed.

| # | Where it shows | Exact words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 66 | Page 1, the question | Which Small Claims court office will you file your claim at? | none | ours, no law | approved by the owner, 13 Dec 2026 |
| 67 | Page 1, under the question | You can start your claim where the problem happened, where the person you are suing (or any one of them) lives or does business, or at the court location nearest to where they live or do business. | r. 6.01 (1), O. Reg. 258/98 | ours | approved by the owner, 13 Dec 2026 |
| 68 | Page 1, under the plain line, open | An action shall be commenced, (a) in the territorial division, (i) in which the cause of action arose, or (ii) in which the defendant or, if there are several defendants, in which any one of them resides or carries on business; or (b) at the court's place of sitting that is nearest to the place where the defendant or, if there are several defendants, where any one of them resides or carries on business. | r. 6.01 (1), O. Reg. 258/98 (`citations.ts` `R_6_01_WHERE_TO_START`) | quote | the rule's words; shown as the owner directed, 13 Dec 2026 |
| 69 | Page 1, a suggested office's label for (a) (i) | Where the problem happened | r. 6.01 (1) (a) (i) | ours (part of row 67) | approved by the owner, 14 Dec 2026 |
| 70 | Page 1, a suggested office's label for (a) (ii) | Where the person you are suing lives or does business | r. 6.01 (1) (a) (ii) | ours (part of row 67) | approved by the owner, 14 Dec 2026 |
| 71 | Page 1, a suggested city with no Small Claims office of its own | {city} has no Small Claims court office of its own in the official list. The office for the area that includes {city} may be in another town: choose it from the list. You can also file at the court location nearest to where they live or do business (see (b) in the rule below). | r. 6.01 (1) (b) | ours (the last part is row 67's words) | approved by the owner, 14 Dec 2026, in this changed form |
| 72 | Page 1, beside each suggestion | From your story, not yet confirmed · From the address you gave for them, not yet confirmed | none | ours, no law | approved by the owner, 14 Dec 2026 |
| 73 | Every Small Claims form, the court phone box, when the office's page lists no phone (47 Sheppard) | The court's location page lists no Small Claims phone number for this office. Write it in by hand if you have one. | none | ours, no law | approved by the owner, 14 Dec 2026 |
| 74 | Form 7A, the court boxes, before the person chose | Choose the court office you will file at on “What we still need to know” and it fills in here. | none | ours, no law | approved by the owner, 14 Dec 2026 |

## 13. A combined kind's lines in the part the story names (round 3.5 wording, approved by the owner, 14 Dec 2026)

The owner approved W1 to W9 on 14 Dec 2026, in the owner's own form, for the kind "Damage by a drone, ball or sports
equipment" (`intake/moreClaimTypes/sc-property-damage-2.ts`, lines 1328 to 1460, unchanged). The words are in
`src/lib/case-system/copy/kindPartWording.ts`. A case screen (page 2's lists, the case page's overview) shows them only
when the story fit names one part. When the story names both parts or neither, the library line shows unchanged. Each row
changes only the quoted piece; the rest of its sentence, and the source it cites, stay as the library writes them.

| # | Where it shows | Library words | The ball part / the drone part | Source | Quote or ours | Status |
|---|---|---|---|---|---|---|
| 75 | Page 2, an element's name | The person flying or playing did not take reasonable care | The person playing did not take reasonable care / The person flying the drone did not take reasonable care | the element's own (Mustapha v. Culligan, 2008 SCC 27) | ours, no law (names the person) | approved by the owner, 14 Dec 2026 |
| 76 | Page 2 and the case page, that element's explanation | …who was flying the drone or playing, where… | …who was playing, where… / …who was flying the drone, where… | as row 75 | ours, no law | approved by the owner, 14 Dec 2026 |
| 77 | Page 2 and the case page, an evidence category | Who was flying or playing | Who was playing / Who was flying the drone | none | ours, no law | approved by the owner, 14 Dec 2026 |
| 78 | Page 2, that category's reason | Shows whether balls or drones had come over before. | Shows whether balls had come over before. / Shows whether drones had come over before. | none | ours, no law | approved by the owner, 14 Dec 2026 |
| 79 | Page 2, an element's name | The drone, ball or equipment caused the damage | The ball or equipment caused the damage / The drone caused the damage | the element's own (its sourceUrl in the library, unchanged) | ours, no law (names the thing) | approved by the owner, 14 Dec 2026 |
| 80 | Page 2, an evidence example | The ball or drone parts, kept | The ball or equipment, kept / The drone parts, kept | none | ours, no law | approved by the owner, 14 Dec 2026 |
| 81 | Page 2, a consideration's name | A child was flying or playing | A child was playing / A child was flying the drone | the item's own (Parental Responsibility Act, 2000, s. 2) | ours, no law (names the activity) | approved by the owner, 14 Dec 2026 |
| 82 | Page 2, the defence topic | …the ball or drone was not theirs… | …the ball or equipment was not theirs… / …the drone was not theirs… | the item's own (r. 9.02, O. Reg. 258/98) | ours, no law | approved by the owner, 14 Dec 2026 |
| 83 | No case screen today (who brings it shows only on the library pages, which have no story) | …damaged by a drone, a golf ball, a baseball or other sports equipment. | …damaged by a golf ball, a baseball or other sports equipment. / …damaged by a drone. | none | ours, no law | approved by the owner, 14 Dec 2026 |
| 84 | Page 2, an evidence example | Photos of earlier balls or damage | (the library line, unchanged) / Photos of earlier drones or damage | none | ours, no law | approved by the owner, 14 Dec 2026 (3.5 last line) |

## 14. The parent's name when the child did it (round of 10 Dec 2026, Part 3.6, second part)

Shown on the Parties step, on the first other party's entry, for the person suing in Small Claims, only when page 2 shows
the child item ("A child was flying or playing" or "The person who did it is under 18": `results/scResults.ts LEADING_ITEMS`, read by
`parentAsk`). The words are in `src/lib/case-system/copy/flowCopy.ts CHILD_PARENT_NAME_HINT`. They are offered with Yes / No /
I'm not sure (the story's "under 18" is not yet confirmed): Yes keeps it as the person's answer and the offer is not made
again; No or "I'm not sure" takes the story's "under 18" away on every page. The s. 2 (1) sentence is shown with the child
item's source, the Act on ontario.ca (https://www.ontario.ca/laws/docs/00p04_e.doc), and its checked day; it matches s. 2 (1)
as saved (docs/sources/corpus/parental-responsibility-act-2000.txt, lines 27 to 35).

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 85 | Page 1, the Parties step, the other party's entry, with Yes / No / I'm not sure | Your story says the person who did it is under 18 (not yet confirmed). Under the Parental Responsibility Act, 2000, s. 2 (1), the owner of property a child damaged may bring a Small Claims Court action against a parent of the child. If you are claiming against a parent, enter the parent's name here. | Parental Responsibility Act, 2000, s. 2 (1) (https://www.ontario.ca/laws/docs/00p04_e.doc) | ours (the s. 2 (1) sentence a plain version of the section) | approved by the owner, word for word, 15 Dec 2026 (in place of wording A) |

## 15. The kind's points, read by the person being sued (round of 15 Dec 2026, A4)

A kind written for the person suing names people from their side ("you" is the person suing; "the other side", "the
other person", "the other party", "the other neighbour", "owner", "co-owner" or "roommate" is the person being sued). Shown to
the person being sued under "What you may be able to raise", 30 of the 300 points would name the wrong person; each shows
in its point-of-view version (`src/lib/case-system/copy/raisePointWording.ts`). The library's line stays for the person
suing. The other 270 show in the library's own words (no new wording). The site owner approved the first two names word
for word and the same point-of-view change for the rest (15 Dec 2026); none changes meaning.

| # | Where it shows | Words (library → shown to the person being sued) | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 86 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-group-prize-dispute`, point `defence-says-not-in-pool-for-that-draw`) | name: “The Defence says you were not in the pool for the winning draw” → “That the person suing was not in the pool for the winning draw”<br>“This topic is about a Defence whose reasons say you had left the group” → “This topic is about a Defence whose reasons say the person suing had left the group”<br>“or that you were not in the group for that draw.” → “or that the person suing was not in the group for that draw.” | https://www.ontario.ca/laws/docs/980258_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | names approved word for word by the owner, 15 Dec 2026 |
| 87 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-minor-assault-or-battery`, point `consent-or-excuse-batt`) | name: “The other person says you agreed to the contact, or that it was not their fault” → “That the person suing agreed to the contact, or that it was not your fault”<br>“When the Defence says you agreed to the contact” → “When the Defence says the person suing agreed to the contact” | docs/sources/decisions/non-marine-underwriters-v-scalera-2000-SCC-24.html.txt (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | names approved word for word by the owner, 15 Dec 2026 |
| 88 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-commercial-tenancy-dispute`, point `dispute-commercial-classification`) | name: “The other party disputes that the tenancy is commercial rather than residential” → “Disputing that the tenancy is commercial rather than residential” | https://www.ontario.ca/page/renting-commercial-property-ontario (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 89 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-overpayment-not-refunded`, point `says-money-was-owed-overpay`) | name: “The other side says the extra money was owed under an agreement” → “That the extra money was owed under an agreement” | docs/sources/kerr-v-baranow-2011-SCC-10.pdf (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 90 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-overpayment-not-refunded`, point `change-of-position-overpay`) | name: “The other side says it already used the money in good faith” → “That you already used the money in good faith” | docs/sources/garland-v-consumers-gas-2004-SCC-25.pdf (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 91 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-settlement-agreement-unpaid`, point `disputes-terms-or-payment-settlement`) | name: “The other side says the terms were different, or that it has paid” → “That the terms were different, or that you have paid” | https://www.ontario.ca/laws/docs/980258_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 92 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-joint-expense-share`, point `disputes-share-jointexp`) | name: “The other person disputes their share, or says it was a gift” → “Disputing your share, or saying it was a gift” | https://www.ontario.ca/laws/docs/980258_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 93 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-water-from-neighbouring-property`, point `shared-fault-wn`) | “or when the other side says the person claiming contributed to the damage.” → “or when you say the person claiming contributed to the damage.” | https://www.ontario.ca/laws/docs/elaws_statutes_90n01_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 94 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-retaining-wall-failure`, point `shared-fault-rw`) | “or when the other side says the person claiming contributed to the damage” → “or when you say the person claiming contributed to the damage” | https://www.ontario.ca/laws/docs/elaws_statutes_90n01_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 95 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-damage-by-tenant-guest-or-roommate`, point `shared-fault-tg`) | “or when the other side says the person claiming contributed to it.” → “or when you say the person claiming contributed to it.” | https://www.ontario.ca/laws/docs/elaws_statutes_90n01_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 96 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-drone-ball-or-sports-equipment`, point `shared-fault-ds`) | “or the other side says the person claiming contributed to the damage.” → “or you say the person claiming contributed to the damage.” | https://www.ontario.ca/laws/docs/elaws_statutes_90n01_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 97 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-short-term-rental-dispute`, point `short-stay-set-off`) | name: “Money the other side says they are owed in return” → “Money you say you are owed in return” | https://www.ontario.ca/laws/docs/90c43_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 98 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-rooming-or-boarding-house`, point `rooming-house-set-off`) | name: “Money the other side says they are owed in return” → “Money you say you are owed in return” | https://www.ontario.ca/laws/docs/90c43_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 99 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-student-residence`, point `student-housing-set-off`) | name: “Money the other side says they are owed in return” → “Money you say you are owed in return” | https://www.ontario.ca/laws/docs/90c43_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 100 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-home-purchase-closing-dispute`, point `home-purchase-mitigation`) | “When the other side says the seller could have resold sooner” → “When you say the seller could have resold sooner” | docs/sources/decisions/southcott-estates-v-toronto-catholic-district-school-board-2012-SCC-51.english.txt (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 101 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-franchise-dispute`, point `set-off-franchise`) | name: “The other side says money is owed the other way” → “That money is owed the other way” | https://www.ontario.ca/laws/docs/90c43_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 102 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-partnership-or-joint-venture-breakup`, point `gift-or-contract-partner`) | name: “The other side says there was a reason to keep the money” → “That there was a reason to keep the money” | docs/sources/decisions/kerr-v-baranow-2011-SCC-10.english.txt (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 103 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-charity-or-fundraising-dispute`, point `was-a-gift-charity`) | name: “The other person says the money was a gift to them, or they had a reason to keep it” → “That the money was a gift to you, or you had a reason to keep it” | docs/sources/decisions/kerr-v-baranow-2011-SCC-10.english.txt (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 104 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-charity-or-fundraising-dispute`, point `dispute-charity`) | name: “The other person disputes the claim” → “Disputing the claim” | https://www.ontario.ca/laws/docs/980258_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 105 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-elder-financial-abuse`, point `was-a-gift-elder`) | name: “The other person says the money was a gift” → “That the money was a gift” | docs/sources/decisions/kerr-v-baranow-2011-SCC-10.english.txt (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 106 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-minor-assault-or-battery`, point `everyday-contact-batt`) | name: “The other person says it was only the ordinary contact of everyday life” → “That it was only the ordinary contact of everyday life” | docs/sources/decisions/non-marine-underwriters-v-scalera-2000-SCC-24.html.txt (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 107 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-harassment-or-cyberbullying`, point `no-intent-har`) | name: “The other person says they did not mean to cause harm” → “That you did not mean to cause harm” | docs/sources/decisions/merrifield-v-canada-2019-ONCA-205.txt (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 108 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-harassment-or-cyberbullying`, point `truth-har`) | name: “The other person says what they posted was true” → “That what you posted was true” | docs/sources/decisions/grant-v-torstar-2009-SCC-61.english.txt (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 109 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-harassment-or-cyberbullying`, point `public-interest-motion-har`) | name: “The other person asks the court to dismiss the claim as being about public interest expression” → “Asking the court to dismiss the claim as being about public interest expression” | https://www.ontario.ca/laws/docs/90c43_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 110 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-copyright-or-intellectual-property`, point `fair-dealing-cop`) | “When the other side says the work was used for” → “When you say the work was used for” | https://www.ontario.ca/laws/docs/980258_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 111 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-shared-well-or-septic`, point `dispute-sw`) | name: “The other neighbour disputes the claim” → “Disputing the claim”<br>“When the other neighbour files a Defence (Form 9A).” → “When you file a Defence (Form 9A).” | https://www.ontario.ca/laws/docs/980258_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 112 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-condo-water-or-noise-damage`, point `corporation-repairs-and-deductible`) | “When the other owner says the corporation or its insurer is responsible for the repair” → “When you say the corporation or its insurer is responsible for the repair” | https://www.ontario.ca/laws/docs/98c19_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 113 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-roommate-or-shared-house`, point `roommate-set-off`) | name: “Money the other roommate says they are owed in return” → “Money you say you are owed in return” | https://www.ontario.ca/laws/docs/90c43_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 114 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-co-owner-dispute`, point `co-owner-set-off`) | name: “Money the other co-owner says they are owed in return” → “Money you say you are owed in return”<br>“When the other co-owner says they paid more of the mortgage, taxes or repairs at another time.” → “When you say you paid more of the mortgage, taxes or repairs at another time.” | https://www.ontario.ca/laws/docs/90c43_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |
| 115 | Page 2, "What you may be able to raise", the person being sued (kind `sc-claim-copyright-or-intellectual-property`, point `unaware-cop`) | name: “The other side says they did not know” → “That you did not know”<br>“and the other side says it did not know the use infringed copyright.” → “and you say you did not know the use infringed copyright.” | https://www.ontario.ca/laws/docs/980258_e.doc (unchanged) | ours, point of view only (the rule, decision and quotation unchanged) | approved as a point-of-view change by the owner, 15 Dec 2026 |

## 16. The limitation text: the sexual-assault example, "made to whom" and s. 13 (8) (F4, approved by the owner, 17 Dec 2026)

Where it shows: the step page's "Your deadline" and the next-step card, beside the two-year limit, on six Small Claims steps
and on Civil's, for the person suing; and the "What to do next" of Small Claims' and Civil's "the time limit may have
passed" steps. Chosen for the person in one place (`stage-map/limitationSentences.ts`). Source: Limitations Act, 2002,
https://www.ontario.ca/laws/docs/02l24_e.doc (saved 2026-09-27, docs/sources/corpus/limitations-act-2002.txt).

| # | Exact words | When | Source | Quote or ours | PR |
|---|---|---|---|---|---|
| 116 | For example, a claim based on a sexual assault has no limitation period. (Civil: "... has no time limit.") | only for the two assault kinds (`sc-claim-minor-assault-or-battery`, `civil-claim-assault-and-battery`; no kind is for sexual assault alone) | s. 16 (1): "There is no limitation period in respect of, ... (h) a proceeding based on a sexual assault;" | ours (unchanged words; only when it shows is new) | approved by the owner, 17 Dec 2026 |
| 117 | It must be made to you or your agent. (Civil: "It must also have been made to you or your agent.") | when the story names no bankruptcy (the full sentence naming an official receiver or trustee under the Bankruptcy and Insolvency Act (Canada) otherwise) | s. 13 (9): "This section does not apply unless the acknowledgment is made to the person with the claim, the person's agent or an official receiver or trustee acting under the Bankruptcy and Insolvency Act (Canada) before the expiry of the limitation period applicable to the claim." | ours (a shortening; drops the receiver and trustee when no bankruptcy is named) | approved by the owner, 17 Dec 2026 |
| 118 | It must happen before time runs out, and an admission must go to you or your agent. | Small Claims "the time limit may have passed", "What to do next", when the story names no bankruptcy (else "... you, your agent or a bankruptcy trustee.") | s. 13 (9), as row 117 | ours (the same shortening as row 117 applied to this answer's own wording) | approved by the owner, 17 Dec 2026 |
| 119 | An admission of a fixed sum counts even if they refuse, or do not promise, to pay. | last in each admission passage, after the "For a fixed sum ..." part-payment sentence, for everyone | s. 13 (8): "Subject to subsections (9) and (10), this section applies to an acknowledgment of liability in respect of a claim for payment of a liquidated sum even though the person making the acknowledgment refuses or does not promise to pay the sum or the balance of the sum still owing." | ours (plain words of s. 13 (8)) | approved by the owner, 17 Dec 2026 |
| 120 | Some claims have no time limit at all (Limitations Act, 2002, s. 16). | in place of the published answers' other sexual-assault sentences ("For example, there is no time limit for a claim based on a sexual assault.", "Some claims have no time limit at all, such as a claim based on a sexual assault.", "This limit does not cover claims with no limitation period, such as a case to enforce a court order or one based on a sexual assault."), for every kind but the two assault kinds | s. 16 (1): "There is no limitation period in respect of, ..." | ours | approved by the owner, 17 Dec 2026 |
| 120a | There is also none for other sexual misconduct if, at the time, the person was a minor. The same applies if the other person had charge of them or was in a position of trust or authority over them. It also applies if the person depended on the other person in some way. There is no time limit for a claim based on an assault if, at the time, the person was a minor. The same applies if the two had an intimate relationship, or the person depended on the other person in some way. | only for the two assault kinds (`sc-claim-minor-assault-or-battery`, `civil-claim-assault-and-battery`); left out for every other kind, in all six published answers that hold them | s. 16 (1) (h.1): "a proceeding based on any other misconduct of a sexual nature if, at the time of the misconduct, the person with the claim was a minor or any of the following applied ...: (i) the other person had charge of the person with the claim, (ii) the other person was in a position of trust or authority in relation to the person with the claim, (iii) the person with the claim was financially, emotionally, physically or otherwise dependent on the other person;" (h.2): "a proceeding based on an assault if, at the time of the assault, the person with the claim was a minor or any of the following applied ...: (i) they had an intimate relationship, (ii) the person with the claim was financially, emotionally, physically or otherwise dependent on the other person;" | ours (unchanged words; only when they show is new) | approved by the owner, 18 Dec 2026 (same rule and owner as row 116) |

Sources (owner, 17 Dec 2026): each answer's source list names every provision its sentences rely on (s. 13 (8) and s. 13 (9), not one per section): `scripts/content/buildVerdictSources.ts`, for every published answer (130 provisions listed before, 791 now, across 113 answers).

## 17. Legal terms explained beside the term (round of 15 Dec 2026, F7, phase 1; approved by the owner, 17 Dec 2026)

Eleven terms (leave of the court, noted in default, default judgment, set aside, territorial division, under disability,
writ of seizure and sale, garnishment, examination hearing, originating process, special party) open to their glossary
entry's first sentence and a link to the glossary, on rule quotes, the step card, the full answer and the form
descriptions (`src/lib/content-library/glossary/termExplanations.ts`). Every other explanation is the glossary's existing
opening, unchanged. Numbered from 121: rows 116 to 120 are section 16 (F4, #868).

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 121 | Glossary "set aside" and its explanation | "Cancelled by the court, as if it had not been made." (replaces "To cancel an order, judgment or step so that it no longer has effect.") | RCP r. 19.03 (1); O. Reg. 258/98 r. 15.03 (3) (the entry's sources) | ours | APPROVED (owner, 17 Dec) |
| 122 | Glossary "disability" and the explanation of "under disability" (Small Claims and Civil only) | "A person under disability is a minor; someone who is mentally incapable (under section 6 or 45 of the Substitute Decisions Act, 1992) about an issue in the case, whether or not they have a guardian; or an absentee (under the Absentees Act)." (replaces "A legal status, not a medical label. A party is under disability if, for example, they are a minor or are mentally incapable about an issue in the case.") | O. Reg. 258/98 r. 1.02 (1) "disability"; RCP r. 1.03 (1) "disability" (both quotes now the full definition) | ours, from the definition | APPROVED (owner, 17 Dec) |
| 123 | Glossary "special party" and its explanation (Family only) | "A special party is a party, other than a child party, who is or appears to be mentally incapable (under the Substitute Decisions Act, 1992) about an issue in the case and who, as a result, requires legal representation." | FLR r. 2 (1) "special party" (quote now the full definition) | the rule's words | APPROVED (owner, 17 Dec) |
| 124 | Glossary "special party", its later sentences (the glossary allows 80 words; the approved opening is 4 words longer) | "The court can authorize someone suitable to represent them or, if none is willing, the Public Guardian and Trustee, with its consent. An offer to settle made or accepted by a special party does not bind them until the court approves." (was "a suitable person", "if no appropriate person is willing", "is not binding on them") | FLR r. 4 (2), (3); r. 18 (12) | ours | APPROVED (owner, 18 Dec 2026) |
| 125 | Under an opened term | "More in the glossary" (the link) | none (not law) | ours | APPROVED (owner, 18 Dec 2026) |

## 18. Separate grounds on a kind's list (round of 15 Dec 2026, F2; approved by the owner, 17 Dec 2026)

On the 56 kinds whose sorting a second agent checked against the sources each item cites (record:
`docs/status/f2-grounds-check.json`; `src/lib/case-system/intake/claimGrounds.ts`), page 2's "What you will need to show",
the kind library page and the case page's "Points the court may need clarified" show the separate grounds together under
the first line, then the items needed whichever ground is used under the second. The person being sued sees the list as
before. Numbered from 126: rows 116 to 120 are section 16 (F4, #868), 121 to 125 section 17 (F7, #869).

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 126 | Above a kind's separate grounds | "Each of these is a separate ground the law may give for this kind of claim; a claim can rest on one or more of them." | each item's own cited source (the check record) | ours | APPROVED (owner, 17 Dec) |
| 127 | Above the items needed whichever ground is used | "You need these whichever ground you use." | as above | ours | APPROVED (owner, 17 Dec) |
| 128 | Last, above a cleared kind's other items | "Other points that may come up" | none (a heading) | ours | APPROVED (owner, 18 Dec) |
| 129 | Beside an item that is part of the ground above it (7 items, `docs/status/f2-parts-check.json`) | "Part of the ground above" | each item's own source (the check record) | ours | owner's words (18 Dec) |
| 130 | Used item bought privately (`sc-claim-marketplace-private-sale`), "The amount claimed and how it is calculated", still under "You need these" | the shared amount wording (Ontario's Small Claims Court guide: "Calculate and explain the amount of money and any interest you are claiming." and the $50,000 sentence), then "This part of the checklist is about the price paid, what the item is actually worth or costs to fix, and the documents those figures come from."; the Sale of Goods Act s. 51 sentences are no longer here | Guide to procedures in the Small Claims Court, "Making a claim -- How to fill out the claim form" | quote (the guide), unchanged words | owner, 18 Dec 2026 (placement); words as before |
| 131 | Same kind, the ground "The item did not match the description, or was not the seller's to sell", at its end | "Under s. 51(1) of the Sale of Goods Act, where there is a breach of warranty by the seller, or the buyer elects, or is compelled, to treat a breach of a condition as a breach of warranty, the buyer may set up the breach against the seller in diminution or extinction of the price, or maintain an action against the seller for damages for the breach. The measure of damages is the estimated loss directly and naturally resulting in the ordinary course of events from the breach (s. 51(2)). For a breach of warranty of quality, that loss is, in the absence of evidence to the contrary, the difference between the value of the goods at the time of delivery to the buyer and the value they would have had if they had answered to the warranty (s. 51(3))." (moved, word for word, from the amount item) | Sale of Goods Act, s. 51 (1)-(3); the record moved with it (`docs/sources/catalogue-verification/sc-goods-and-services-2.json`) | ours, close to the Act (unchanged words) | owner, 18 Dec 2026 (placement); words as before |
| 132 | Rooming or boarding house; mobile home park: "Whether the room is a rental unit under the Act" and its mobile-home twin | moved from "Other points that may come up" to "You need these whichever ground you use." (no words changed) | Residential Tenancies Act, 2006, s. 2 (1) "rental unit" (b); s. 2 (4) | placement only | owner, 18 Dec 2026 |

## 19. The limitation moment: one rule for every story (site owner, 20 Dec 2026, T4 round item 5)

The site owner's answer of 20 Dec 2026, "What the person sees (T4)". Counted from the day of the act or omission the claim is
based on (`caseFile/limitationStart.ts` limitationEventOf); a later day the person first found out is shown, never counted
(laterStartOf). Checked against `docs/sources/corpus/limitations-act-2002.txt` lines 110-134: s. 4 ("after the second
anniversary of the day on which the claim was discovered"), s. 5 (1) (the earlier of the day the person first knew and the
day a reasonable person first ought to have known), s. 5 (2) ("presumed to have known ... on the day the act or omission on
which the claim is based took place, unless the contrary is proved"). Row 61's sentence is replaced by row 133.

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 133 | Next-step card, full answer and results step, with the two-year limit counted from the day it happened (`deadlineTemplates.ts` `presumed-discovery-from-injury`; replaces row 61) | "You have two years from the day you knew, or ought to have known, about your claim (Limitations Act, 2002, s. 4 and s. 5 (1)). The law presumes that is the day it happened, unless you can show otherwise (s. 5 (2))." | s. 4, s. 5 (1), s. 5 (2) (corpus lines 110-134) | the owner's words; the two bracketed citations are ours, added so each section the words rest on is named and quoted in its citation (test:presumed-limitation) | owner's words, 20 Dec 2026; the brackets need review |
| 134 | Under that deadline, wherever it is listed (`flowCopy.ts` COUNTED_FROM with the last day; `app/_components/CountedFrom.tsx`) | "Counted from <day> (<the event's label>): your last day is <the engine's last day>." On a statutory last day an office keeping weekday hours is closed, "the last day counted is <day>.", the card's closed-day line following. Before "Yes, this is right" the event carries "(from your story, not yet confirmed)". T4: "Counted from Thursday, May 14, 2026 (He finished the fence) (from your story, not yet confirmed): your last day is Monday, May 15, 2028." | the deadline engine's date (Legislation Act s. 88 (2), s. 89 (1)); the event is the person's own | the owner's sentence; three differences are ours: (1) the event in brackets is the reading's label ("He finished the fence"), not the owner's "the fence was finished"; (2) the last day is the engine's, Monday, May 15, 2028, not the owner's "Sunday, May 14, 2028" (the owner asked that the weekday and any weekend move come from the deadline owner); (3) screens write the weekday (owner, 16 Dec 2026) | needs review |
| 135 | Below that line, when the story gives a later day the person first saw the problem (`flowCopy.ts` LATER_START) | "Your story says you first saw the problem on <day>. If you can show you could not have known before then, the two years may start that day instead (Limitations Act, s. 4 and 5(1)). We count from the earlier date so you don't miss it." | s. 4, s. 5 (1) | the owner's words, with the day | owner's words, 20 Dec 2026 |
| 136 | The preparation bar's "Still to do" and the case check, when the step's limitation deadline is not counted from a confirmed date (`caseWords.ts` CASE_CHECK_WORDS.limitationNotCounted; PR #930) | "Your two-year deadline isn't counted yet. Confirm the date on Your case, together." | Limitations Act, 2002, S.O. 2002, c. 24, Sched. B, s. 4, https://www.ontario.ca/laws/statute/02l24 (the map's basic limitation deadlines, every one two years; test:case-check asserts it) | ours (the site owner's words, 21 Dec 2026) | approved by the site owner, 21 Dec 2026 |

## 20. One sentence for the two-year deadline (site owner's fix list of 22 Dec 2026, item 4)

"Delete "2 years after the day the claim was discovered"; every place shows the counted date from the one owner or links
to it." No new words: the owner's sentence of 21 Dec 2026 (row 136) now also shows wherever the limitation is not counted
yet, in place of the stage map's period words. Counted, rows 133 to 135 are unchanged. Places list:
`docs/status/places/fix-one-deadline-sentence.md`; check: `test:one-deadline-sentence`.

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 137 | Page 2's Deadlines box (`scResults.ts` limitationLine), the next-step card's period line (`StageAnswerPanel.tsx` periodItem, Civil) and the full answer's "Your deadline" (`stageAnswerView.ts` withOneLimitationSentence, Civil and Family), when the two-year limit is not counted yet; replaces "2 years after the day the claim was discovered." and, in the full answer, "You have 2 years after the day the claim was discovered. The last day is the anniversary of that day, 2 years later. If that day was February 29, the anniversary is February 28, except in a leap year." | "The general deadline to start a court case. Your two-year deadline isn't counted yet. Confirm the date on Your case, together." (counted, the full answer keeps "The general deadline to start a court case." and the counted sentence follows under "How that was counted") | the owner's words (row 136); the deadline's name is the stage map's | ours (owner's) | approved words, new places: needs review |

## 21. Library text under the heading it answers (site owner's fix list of 22 Dec 2026, item 11)

Three Small Claims checklist explanations answered another heading (the court's $50,000 limit). Nothing new is written:
two are given the guide's words other amount elements already carry, one keeps its own words without the limit. Checked
against `docs/sources/corpus/guide-making-a-claim.txt` lines 60 and 61. Places list:
`docs/status/places/fix-library-under-right-heading.md`; check: `test:library-headings`.

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 138 | "What you will need to show", the case check and "Still to do": "The amount claimed reflects the injury or damage" (dog bite) and "The amount claimed reflects the overcharge or repair loss" (vehicle repair), `claimTypes.ts` GUIDE_AMOUNT_EXPLANATION, replacing "Small Claims Court's jurisdiction covers claims for money, up to $50,000, not counting interest and costs." | "Ontario's Small Claims Court guide says the reasons for a claim should "calculate and explain the amount of money and any interest you are claiming", with copies of supporting documents attached to the claim. This part of the checklist is about the amount claimed and how it is calculated." | ontario.ca, Guide to procedures in Small Claims Court, making a claim (saved: guide-making-a-claim.txt, lines 60, 61) | quote, with our framing (already shown under loss-amount-goods and loss-amount-services) | needs review |
| 139 | The same places: "Services were provided, or money was loaned or is owed" (`claimTypes.ts` services-or-money-provided), the limit sentence removed | "Ontario's Small Claims Court guide says the reasons for a claim should "give a full explanation of what happened, including the dates and places and nature of the occurrences involved." This part of the checklist is about the work or service that was done, or the money that was advanced, and the records that show it." | the same, line 60 | quote, with our framing (unchanged words after the cut) | needs review |
| 145 | Page 2 once confirmed, and the Overview's checklist (fix list of 22 Dec 2026, items 2 and 3; branch fix/page-two-facts-only). No new words: page 2 folded shows STORY_CONFIRMED, the one filled button GO_TO_NEXT_STEP and the link CASE_DETAILS_LINK; the exact day is asked in the fact's own line with EXACT_DAY_ASK (the end of HELD_ROUGH_DATE, split out), ADD_EXACT_DATE and DONT_KNOW_EXACT_DAY; a checklist answer that does not save says STORY_EVENTS_COPY.failed (RESULTS_ELEMENT_NOT_SAVED) | "Confirmed. These are now your answers." / "Go to your next step" / "Your case details" / "Can you give the exact date?" / "Add the date" / "I don't know the day" / "This could not be saved. Try again." | None (screen words, no legal statement) | Ours, all approved before; only their place is new | needs review (placement only) |
| 143 | The Forms tab, one line per form (`flowCopy.ts` FORMS_STEPS.line; `app/cases/_components/CaseFormLines.tsx`; fix list of 22 Dec 2026, item 3) | "Form <number>: <the court's title>, <n> box(es) filled, <n> to fill by hand" (the counts only for a form the case fills; one box: "1 box filled") | none (not law; the title is the court's own) | the owner's words of 22 Dec 2026, plural for one box ours | needs review |
| 144 | The Forms tab: the line's button, and the folded catalogue (FORMS_STEPS.open, close, all) | "Open" / "Close"; "All court forms" | none (not law) | "Open" the owner's; "Close" ours; "All court forms" from the option the owner chose on 22 Dec 2026 | needs review |
| 146 | The Forms tab's one header line (`caseWords.ts` FORMS_HEADER; `caseFile/formsHeader.ts`; site owner, 22 Dec 2026) | "You're suing <the other party> for <amount> · <city> court office · Your case details"; the person being sued: "You're being sued by <the other party> for <amount> · ..." (no name held: "You're being sued for <amount>"); a part the case does not hold is left out | None (screen words, no legal statement) | Ours: the person suing's line is the owner's own example; the person being sued's follows its pattern | needs review (the person being sued's words) |

## 22. The people the story names: "also involved" (site owner's fix list of 22 Dec 2026, item 6b)

The owner's words: "businesses that provided a service are "others involved", not witnesses". No law is stated. Places
list: `docs/status/places/fix-person-details-attach.md`.

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 140 | Page 2's "Witnesses and others" and the Parties step's people, the role's name (`flowCopy.ts` CASE_PEOPLE.role.involved) | "Also involved" | none (not law) | ours, from the owner's "others involved" | needs review |
| 141 | Under it (CASE_PEOPLE.roleHint.involved) | "A person or business that was part of what happened, such as a tow company or a car rental, but did not see or hear it." | none (not law) | ours | needs review |
| 142 | The add button (CASE_PEOPLE.add.involved) | "Add someone else involved" | none (not law) | ours | needs review |

## 23. The site owner's decisions 1 and 2 of 22 Dec 2026: the bar's signature reminder, the interest boxes, the document rule

Decision 1: "do NOT count the signature and the date signed ... Show them under 'Still to do' as a reminder only"; the
interest start date and rate are filled from the confirmed record (Form 7A and 10A; the Courts of Justice Act tick, or "an
agreement at the rate of" with the rate). Decision 2: the two "amount claimed" entries quote r. 7.01 (2), para. 2, in the
official words, checked by a second agent (supported). Places list: `docs/status/places/test-fix-list-22dec-all.md`;
checks: `test:case-check` section 12, `test:story-values-wait` section 7, `test:reading-stated` section 34,
`test:catalogue-verified`.

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 147 | The preparation bar's "Still to do", one line per current-step form the person signs (`caseWords.ts` CASE_CHECK_WORDS.signWhenFiling) | "When you file: sign and date Form <N>." | none (not law) | the owner's words | approved 22 Dec 2026 |
| 148 | Form 7A / 10A, the interest box not chosen (`formBoxCopy.ts` FORM_BOX_WHY.interestUnderOther) | "Your interest is claimed under the other choice, so this box stays unticked." | none (not law) | ours | needs review |
| 149 | Form 7A / 10A, the rate box when the interest is under the Act (FORM_BOX_WHY.interestRateNotAgreed) | "Your interest is claimed under the Courts of Justice Act, so no rate goes here." | none (not law) | ours | needs review |
| 150 | Page 2's lines for the story's interest (`flowCopy.ts` UNDERSTOOD_EXTRA_LABELS) | "Interest claimed from"; "Interest claimed under"; "Interest rate agreed" | none (not law) | ours | needs review |
| 151 | "What you will need to show", the case check and "Still to do": the dog bite and vehicle repair "amount claimed" entries (`claimTypes.ts` GUIDE_AMOUNT_EXPLANATION) | "The Rules of the Small Claims Court say: "If the plaintiff's claim is based in whole or in part on a document, a copy of the document shall be attached to each copy of the claim, unless it is unavailable, in which case the claim shall state the reason why the document is not attached." (O. Reg. 258/98, r. 7.01 (2), para. 2)." | O. Reg. 258/98, r. 7.01 (2), para. 2 (https://www.ontario.ca/laws/docs/980258_e.doc; docs/sources/corpus/oreg-258-98-small-claims-rules.txt lines 920-923) | quote (the owner's approval of 22 Dec 2026; the owner's sentence was a shorter paraphrase, the official words are used) | approved 22 Dec 2026, word for word |

## 24. Fixes from the paid run of 22 Dec 2026 (branch test/fix-list-22dec-all, PR #942)

The paid live run of 22 Dec 2026 (desktop 51220747902, phone 51220752083) showed T2, the person being sued, the question
"How is your claim against the other person connected to the claim made against you?", which reads as if she were the one
suing (row (sued)). The words now name her own claim. Check: the run's (sued) row.

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 152 | Page 1, the person being sued with a claim of their own (`questionBank.ts` sc-own-claim-connection) | "How is your own claim against the other person connected to the claim made against you?" | none (not law) | ours | needs review |

## 25. Form 7A's reasons as numbered paragraphs (A1a; the A1 frames approved by the owner with changes a-g, 20 Dec 2026)

Owner, 23 Dec 2026: "proper numbered paragraphs like a lawyer would do ... it uses their story to itemize it properly
without putting in new information". Built by code in `forms/claimReasons.ts`; every other word is the person's own. What
the reasons must hold comes from O. Reg. 258/98, r. 7.01 (2) 1 and Form 7A's own box (both quoted in the file's header),
neither changed. Rows 153 to 156 are the approved frames' words; rows 157 and 158 are new and need review.

| # | Where it shows | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 153 | Form 7A reasons and the claim draft, paragraph 1 (frame 1; change f) | "I am {name}." / "We are {names}." / "The defendant is {name}." / "The defendants are {names}." / "I dealt with {contact}, {title}." | none (not law) | ours | approved 20 Dec 2026 (frame 1, change f) |
| 154 | Form 7A reasons, last paragraph (frame 7) | "I claim {amount}." / "We claim {amount}." | none (not law) | ours | approved 20 Dec 2026 (frame 7, change f) |
| 155 | Form 7A reasons, last paragraph (change e), only when the confirmed record claims the Act's interest and the person's own words do not already say so | "I also claim interest under the Courts of Justice Act and my costs." | none (states what the person claims) | ours | approved 20 Dec 2026 (change e) |
| 156 | The same, several plaintiffs (change f) | "We also claim interest under the Courts of Justice Act and our costs." | none | ours | approved 20 Dec 2026 (change e with change f) |
| 157 | Form 7A reasons, paragraph 1, when the person's own party is a company | "The plaintiff is {company}." | none (not law) | ours | approved 23 Dec 2026 (owner: "Approved wording: row 157") |
| 158 | Form 7A reasons, the person's own sentence where they described the one defendant before naming them ("a guy named Jordan Pell") | "the defendant" | none (not law) | ours | approved 23 Dec 2026 (owner: "row 158 \"the defendant\" replacing the person's description") |

## 26. The drafted reasons, Forms 7A and 9A (A1b; owner, 23 Dec 2026: "build A1b ... exactly to the frames approved on 20 Dec with changes a-g")

The AI's paragraphs are the person's own words in the approved frames' shapes, each sentence checked by code (forms/reasonsDraft.ts); the rows below are the words code adds, and the screen's words. The frames' own words (rows 159 to 164) are the approved frames'; their exact sentence forms as built here, and every screen line, are ours and need review.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 159 | Form 7A drafted reasons, the amount paragraph (frame 7, the code's calculation) | "I claim {amount}, worked out as follows: {item}: {amount}. Less {item}: {amount}. Amount claimed: {amount}." (several plaintiffs: "We claim ...") | none (not law) | ours (frame 7) | approved 20 Dec 2026 (frame 7); the "Less" line form needs review |
| 160 | Form 9A drafted reasons, paragraph 1 (9A frame 1; change f) | "I am {name}, the defendant." / "We are {names}, the defendants." / "The defendant is {company}." then "The plaintiff is {name}." / "The plaintiffs are {names}." | none (not law) | ours (9A frame 1) | approved 20 Dec 2026 (9A frame 1); the company and several-party forms need review |
| 161 | Form 9A drafted reasons, what the person accepts (9A frame 2), only from their own answer: a plain "no", or one amount with no denial | "I do not accept that I owe any of the amount claimed." / "I accept that I owe {amount} of the {amount} claimed." | none (states the person's own answer) | ours (9A frame 2) | approved 20 Dec 2026 (9A frame 2) |
| 162 | Form 9A drafted reasons, what the person asks for (9A frame 4), only from their own answer to "What do you want to happen with the claim against you?" | "I ask that the claim be dismissed." / "I ask to pay only {amount}." / "I ask for time to pay, on the terms set out on this form." | none (states the person's own answer) | ours (9A frame 4) | approved 20 Dec 2026 (9A frame 4) |
| 163 | Forms 7A and 9A drafted reasons, the documents paragraph (frame 8), only from exhibits the person numbered | "The documents I rely on are attached: Exhibit {n}: {name} ({date}); ..." (several: "we rely on") | none (not law) | ours (frame 8) | approved 20 Dec 2026 (frame 8) |
| 164 | The AI's instructions (intelligence/reasonsDraftModel.ts): the 7A frames 2 to 6 with changes a to d, the 9A "what happened" frame, and the rules (no law, no filing lines, the person's words) | as in the file; never shown to a person | O. Reg. 258/98 r. 7.01 (2) 1 quoted in the instructions ("in concise and non-technical language"; "the date, place and nature of the occurrences on which the claim is based") | quote (the rule) and ours | needs review |
| 165 | The filled Form 7A or 9A, the button | "Draft the reasons on Form {N} as numbered paragraphs" | none | ours | needs review |
| 166 | While it drafts | "Drafting your reasons. This can take up to a minute." | none | ours | needs review |
| 167 | Above the offered draft (s. 4) | "A suggested draft, made only from your own words and your confirmed case. Read it, then choose." | none | ours | needs review |
| 168 | The two choices | "Use these reasons" / "Keep my own words" | none | ours | needs review |
| 169 | Once chosen, and its undo | "The reasons on Form {N} are the drafted paragraphs you chose." / "Go back to my own words" | none | ours | needs review |
| 170 | When no draft is offered | "A draft could not be made just now. Your form keeps its reasons as they are. You can try again." / "The draft did not match your case exactly, so it was not offered. Your form keeps its reasons as they are." / "That could not be saved just now. Please try again." | none | ours | needs review |

## 27. The owner's fix list of 24 Dec 2026 (live Chrome test of T5 on 07c79c0; branch fix/owner-list-25dec)

No new legal sentence: every row is the site's own words or the owner's. The later-start line (item 2) is the approved
LATER_START line, unchanged; it now also shows with the engine seizing (code: limitationStart.ts showsTheLoss).

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 171 | Above the offered draft (s. 4), replaces row 167 (item 7: never "your words" for what the AI drafted) | "A suggested draft, made only from your confirmed case. Read it, then choose." | none | ours, no law | approved by the owner, 25 Dec 2026 |
| 172 | The Form 7A draft (Drafts page), the reasons heading once the drafted paragraphs are chosen (item 7) | "Reasons for the claim, drafted from your confirmed case" | none | ours, no law (the owner's words "Drafted from your confirmed case") | approved by the owner, 25 Dec 2026 |
| 173 | Every draft's parties, under a party's name when they have another name (item 7) | "Also known as: {name}" | Form 7A's own box label | ours, no law | approved by the owner, 25 Dec 2026 |
| 174 | Filled Form 7A, under the defendant's name box (item 7; the words of row "alsoKnownAsByHand", moved to the defendant's line) | "Write '{name}' by hand in the defendant's 'Also known as' box." | none | ours, no law (unchanged words) | approved by the owner, 25 Dec 2026 |
| 175 | Filled Forms 7A, 9A and 10A, a company's "under 18" box (item 7; the name boxes' existing words) | "Not used for a company." | none | ours, no law (unchanged words) | approved by the owner, 25 Dec 2026 |
| 176 | The evidence checklist, under an item the person's confirmed evidence covers (item 6) | "From the evidence you listed: {their item, in their words}" | none | ours, no law | approved by the owner, 25 Dec 2026 |
| 177 | The Documents page, the evidence the person said they have (item 6) | heading "The evidence you said you have"; "Add a file for each one when you have it."; button "Upload a file for this"; "Uploading…"; "{file}: Added to your documents." | none | ours, no law | approved by the owner, 25 Dec 2026 |
| 178 | Page 1's heading when it asks nothing (item 9) | "Check what we read from your story" | none | the owner's words | approved by the owner, 25 Dec 2026 |
| 179 | Page 1 while the story is read (item 9; measured: 22 saved readings, 20 s to 33 s) | "Reading your story. This usually takes under a minute." | none | the owner's words | approved by the owner, 25 Dec 2026 |
| 180 | Page 2 and the Overview, the money lines (item 4): two facts on one line take both labels, joined as every shared line is; the claim's parts under the amount, each in the person's own words | "{figure} for {their words}" (e.g. "$6,850 for the replacement engine") | none | the person's words | approved by the owner, 25 Dec 2026 |

## 28. The owner's fix 2 of 25 Dec 2026 (branch fix/costs-asked-for-25dec)

No new legal sentence.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 181 | Page 2 and the Overview, under the amount, when "What you want" is folded into it and asks for them (fix 2) | "Court costs: asked for"; "Interest: asked for" (only when no interest line of its own is held) | none | the owner's words ("Court costs: asked for"); the interest line in the same form, ours | needs review |

## 29. The owner's round of 25 Dec 2026 (live Chrome test of T5 on d44bf9b7; branch fix/owner-round-25dec)

The one legal text is row 182, the vehicle-repair kind's new checklist item. It was drafted only from saved official text
(Consumer Protection Act, 2002, ss. 1, 2(1) and 9(1): docs/sources/corpus/consumer-protection-act-2002.txt; Ontario's "Guide
for auto repair businesses": docs/sources/corpus/cpo-guide-auto-repair.txt). A second agent checked it, and the owner
approved the corrected text on 25 Dec 2026. Every other row is the owner's words or the site's own, with no law.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 182 | The vehicle-repair kind's checklist (item 3), element `repair-work-quality` | name "Work that was not of reasonably acceptable quality, and the damage that followed"; the CPA s. 9(1), s. 1 and s. 2(1) sentences and the guide's warranty sentence, as recorded in catalogue-verification.json; "This part of the checklist is about what was wrong with the work and the damage it caused."; four evidence groups (a diagnosis or report, the repair invoice, photos, the original work order) | CPA 2002 ss. 1, 2(1), 9(1); ontario.ca guide | quotes, word for word; the last sentence ours | approved by the owner, 25 Dec 2026 |
| 183 | The Documents page, under each piece of evidence (item 4) | "Shows: {checklist item}"; "Not linked to a checklist item yet."; "Change"; "Which checklist item does this show?"; "None of these"; "That could not be saved. Please try again." | none | ours, no law | needs review |
| 184 | The checklist, under an item (item 3) | "Part of the amount you are claiming:" then "{their words}: {figure}" | none | ours, no law; the parts in the person's words | needs review |
| 185 | The calculation line of the drafted Form 7A reasons (item 6(a)) | "{label} ({figure} {their word} less the {figure} {their word})", e.g. "Work I never agreed to ($2,140 charged less the $680 estimate): $1,460.00" | none | the owner's form, the person's words and figures | approved by the owner, 25 Dec 2026 (the owner's example) |
| 186 | Above the download of Form 7A or 9A while a checked draft is offered and not chosen (item 7) | "You haven't chosen the drafted reasons yet." | none | the owner's words | approved by the owner, 25 Dec 2026 |
| 187 | The affidavit outline, "Documents you refer to", while nothing is uploaded (item 8) | "{their evidence, in their words} (not uploaded yet)" | none | the owner's words | approved by the owner, 25 Dec 2026 |
| 188 | Page 1, the person's other name box, and the Overview's line (item 10) | "Other name you use (also known as)" | none | the owner's words | approved by the owner, 25 Dec 2026 |
| 189 | Filled Forms 7A, 9A and 10A, the person's own "under 18" box when their story says they are over 18 (item 12) | "Not ticked: you said you are over 18." | none | the owner's words | approved by the owner, 25 Dec 2026 |

## 30. Amount parts, batch 1 (owner's decision 4 on #946; batch approved 26 Dec 2026; branch content/amount-parts-batch-1)

Drafted from saved official text only: Ontario's Small Claims Court guide, "Making a claim"
(docs/sources/corpus/guide-making-a-claim.txt, lines 33, 57, 58, 60). A second agent checked the draft on 25 Dec 2026; the
owner approved the corrected batch on 26 Dec 2026, with square brackets for a changed first letter.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 190 | Every catalogue entry quoting the guide mid-sentence (42 copies in 35 entries' text, through shared constants: 112 verification records re-fingerprinted) | "[c]alculate and explain the amount of money and any interest you are claiming"; "[f]ill in the amount that you are claiming" (was "calculate ...", "fill ...") | guide, lines 57 and 60 | quote, changed first letter in brackets | approved by the owner, 26 Dec 2026 |
| 191 | New part on "Cancelled contract: deposit or payment not refunded" (amount-unpaid-refund) and on "An overpayment or duplicate payment not refunded" (amount-unpaid-overpay) | name "The amount claimed is accurate and remains unpaid"; the explanation of the verified part on sc-claim-unpaid-debt-services, word for word (amountPartText.ts), with the brackets of row 190 | guide, lines 33, 57, 58, 60 | quotes plus the verified part's own sentences | approved by the owner, 26 Dec 2026 |
| 192 | The two new parts' evidence | refund: "What you paid" / "Shows what was paid and not refunded." / Receipt; Card or bank statement; E-transfer confirmation. Overpayment: "How the extra amount is worked out" / "Shows what was paid, what was owed, and the difference." / A written calculation of the difference; The bill or invoice that was owed | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 193 | Eight existing parts marked as their kind's amount part (loss-amount-goods, loss-amount-services, b2b-amount-and-interest, deposit-amount-unpaid-deposit, loss-defp, rent-arrears-amount, payments-missed-settlement, loss-wr) | no words changed | — | — | approved by the owner, 26 Dec 2026 |

## 31. Amount parts, batch 2 (owner's decision 4 on #946; batch approved 26 Dec 2026, two rows held; branch content/amount-parts-batch-2)

A second agent checked the draft on 26 Dec 2026: 9 passed and 1 failed. The failure was the gig kind, whose candidate part is one of its separate grounds; it was corrected to a new part. The owner approved the batch on 26 Dec 2026 and held the two rows the check called borderline (the claim back of a person sued, and the roommate kind) for the architect's decision.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 194 | New part on "A gig platform that will not pay" (amount-gig), among the items needed whichever ground is used, placed right after platform-terms-gig | the shared text of row 191 (amountPartText.ts), word for word | guide, lines 33, 57, 58, 60 | quotes plus the verified part's own sentences | approved by the owner, 26 Dec 2026 |
| 195 | amount-gig's evidence | "What you were not paid" / "Shows each job and the pay or tips missing for it." / Platform earnings statements; Job or trip records; Screenshots of the pay shown | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 196 | Seven existing parts marked as their kind's amount part (invoice-unpaid-amount, lessons-or-care-given-and-amount-owing, hours-and-amount-caregiver, dues-unpaid-amount, loss-amount-dog-bite, share-of-prize-unpaid, money-or-property-employer) | no words changed | — | — | approved by the owner, 26 Dec 2026 |
| 197 | HELD: proving-your-own-claim-back (sc-defence-want-to-claim-back) and money-owed-or-property-kept (sc-claim-roommate-or-shared-house) as amount parts | no words changed | — | — | held for the architect, 26 Dec 2026 |

## 32. Amount parts, batch 3 and the held rows (owner's decision 4 on #946; decided 26 Dec 2026; branch content/amount-parts-batch-3)

A second agent checked the draft twice on 26 Dec 2026: 5 pass, 4 weak pass, 1 fail, then 6 pass, 4 weak pass, 0 fail after the corrections. On 26 Dec 2026 the owner approved rows 1-3 and 5-10 and decided row 4 and the held rows. The evidence lines of the new parts on the ticket kind, the co-owners, the home purchase, the claim back and the roommate kinds follow the pattern of rows 5-8. They make no legal statement and were not shown word for word before shipping; they are listed here for review. Their headings say "claimed", not "owed", so they do not assume the other side owes the money (second-agent check of batch 4, 26 Dec 2026).

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 198 | Five existing parts marked as their kind's amount part (short-stay-money-owed, gift-value-ring, refund-not-received-ecb, share-claimed-joint, value-of-items-belongings) | no words changed | — | — | approved by the owner, 26 Dec 2026 |
| 199 | New part on eleven kinds (amount-tix, amount-d2d, amount-tsv, amount-sol, amount-tra, amount-etransfer, amount-tow, amount-coowner, amount-homepurchase, amount-claimback, amount-roommate) | the shared text of row 191 (amountPartText.ts), word for word | guide, lines 33, 51, 57, 58, 60 | quotes plus the verified part's own sentences | approved by the owner, 26 Dec 2026 |
| 200 | Evidence of amount-d2d, amount-tsv, amount-sol | "What was paid and not given back" / "Shows the total paid under the agreement and what is still owed back." / A written total of every payment, with dates; A list of any money already given back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 201 | Evidence of amount-tra | "What was paid and not repaid" / "Shows the total paid for the travel service and what has not come back." / A written total of what you paid, with dates; A note of any credit or part repayment | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 202 | Evidence of amount-etransfer | "The amount sent and not returned" / "Shows how much was sent and how much, if any, came back." / A written total of each transfer sent; A note of any money already given back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 203 | Evidence of amount-tow | "What you paid to get the vehicle back" / "Shows the towing and storage charges paid." / A written total of the towing and storage charges; Proof of how the charges were paid | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 204 | Evidence of amount-tix | "What was paid and not given back" / "Shows the total paid for the ticket and what is still owed back." / A written total of every payment, with dates; A list of any money already given back | none | ours, no law | owner approved "an evidence line like rows 5-8", 26 Dec 2026; these words need review |
| 205 | Evidence of amount-coowner | "Each owner's share and what is claimed" / "Shows what each owner paid, each owner's share, and the difference." / A written calculation of each owner's share; A list of any money already paid back | none | ours, no law | owner decided a new part, 26 Dec 2026; these words need review |
| 206 | Evidence of amount-homepurchase | "How the amount claimed is worked out" / "Shows each sum claimed and how the total was reached." / A written calculation of the total claimed; A list of any money already given back | none | ours, no law | owner decided a new part, 26 Dec 2026; these words need review |
| 207 | Evidence of amount-claimback | "How the amount you claim back is worked out" / "Shows each sum you claim back and how the total was reached." / A written calculation of the total you claim; A list of any money already paid to you | none | ours, no law | owner decided a new part, 26 Dec 2026; these words need review |
| 208 | Evidence of amount-roommate | "Each person's share and what is claimed" / "Shows each person's share of the costs and what you claim was not paid." / A written calculation of each person's share; A list of what each person paid, with dates | none | ours, no law | owner decided a new part, 26 Dec 2026; these words need review |
| 209 | HELD for the architect: home-purchase-amount-within-limit, the sentence "A claim for a larger amount, or for something other than money, is outside it (see the notes)." to be replaced by CJA s. 23 (1) quoted word for word | see the PR and the report | docs/sources/corpus/cja-courts-of-justice-act.txt, lines 1273-1279 | quote | approved by the owner, 26 Dec 2026; done in section 33, row 219 |

## 33. Amount parts, batch 4 and the home purchase line (owner's decision 4 on #946; approved 26 Dec 2026; branch content/amount-parts-batch-4)

A second agent checked the draft on 26 Dec 2026: 3 pass, 4 weak pass, 1 fail (the credit report part states the liability rule, so it got a new part instead of a flag; slanted evidence headings were made neutral). On 26 Dec 2026 the owner approved batch 4 as recommended, the shared-well flag, the check skipping the kinds the Small Claims Court does not hear, and the home purchase line. The skip covers two kinds (benefits, parking); the three Landlord and Tenant Board kinds stay on the list, because their own notes give a case Small Claims does hear (a home the Residential Tenancies Act exempts, s. 5), found by the second check of the PR and held for the owner. The evidence lines are plain words with no law.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 210 | Two existing parts marked as their kind's amount part (money-lost-noncompete, not-done-and-amount-sw) | no words changed | — | — | approved by the owner, 26 Dec 2026 |
| 211 | New part on seven kinds (amount-crd, amount-apd, amount-bnk, amount-fun, amount-fam, amount-rea, amount-partner) | the shared text of row 191 (amountPartText.ts), word for word | guide, lines 33, 51, 57, 58, 60 | quotes plus the verified part's own sentences | approved by the owner, 26 Dec 2026 |
| 212 | Evidence of amount-crd | "How the cost of the error is worked out" / "Shows each sum the error cost and how the total was reached." / A written total of each sum claimed; A list of any money already paid back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 213 | Evidence of amount-apd | "What is claimed from the airline and not yet paid" / "Shows each sum claimed and what the airline has paid so far." / A written total of each sum claimed; A list of any money already received from the airline | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 214 | Evidence of amount-bnk | "The amount lost and not put back" / "Shows each sum taken or charged that you dispute, and what the bank has put back." / A written total of each sum lost; A list of any money already put back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 215 | Evidence of amount-fun | "What was paid and what is claimed back" / "Shows the total paid and each sum claimed back." / A written total of every payment, with dates; A list of any money already given back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 216 | Evidence of amount-fam | "How the money lost is worked out" / "Shows each sum lost and how the total was reached." / A written total of each sum lost; A list of any money already paid back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 217 | Evidence of amount-rea | "How the amount claimed is worked out" / "Shows each sum claimed and how the total was reached." / A written calculation of the total claimed; A list of any money already given back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 218 | Evidence of amount-partner | "Your share and what you claim" / "Shows what you put in and took out, and the difference you claim." / A written total of what you put in and took out; A list of any money already paid back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 219 | home-purchase-amount-within-limit, replacing row 209's sentence | "Under s. 23 (1) of the Courts of Justice Act, the Small Claims Court "(a) has jurisdiction in any action for the payment of money where the amount claimed does not exceed the prescribed amount exclusive of interest and costs; and (b) has jurisdiction in any action for the recovery of possession of personal property where the value of the property does not exceed the prescribed amount." The prescribed amount is $50,000 (O. Reg. 626/00, s. 1 (1)). A claim for a larger amount is outside it (see the notes)." | docs/sources/corpus/cja-courts-of-justice-act.txt, lines 1273-1279; docs/sources/corpus/oreg-626-00-monetary-jurisdiction.txt, s. 1 (1) | quote, with our sentences naming the limit and the citation | approved by the owner, 26 Dec 2026 |

## 34. Amount parts, batch 5 (owner's decision 4 on #946; approved 26 Dec 2026; branch content/amount-parts-batch-5)

A second agent checked the draft on 26 Dec 2026: 4 pass, 3 weak, 1 fail (the lien part has the short-stay shape, so it is a flag, not a new part). On 26 Dec 2026 the owner approved batch 5 as drafted, the copyright flag, and the check skipping the mobile home park kind, on condition that a new part never removes or contradicts a kind's forum note: none is changed. The evidence lines are plain words with no law.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 220 | Three existing parts marked as their kind's amount part (unpaid-price-as-money-claim, student-housing-money-owed, damages-cop) | no words changed | — | — | approved by the owner, 26 Dec 2026 |
| 221 | New part on five kinds (amount-apb, amount-nhd, amount-lpf, amount-condocorp, amount-sublet) | the shared text of row 191 (amountPartText.ts), word for word | guide, lines 33, 57, 58, 60 | quotes plus the verified part's own sentences | approved by the owner, 26 Dec 2026 |
| 222 | Evidence of amount-apb | "What is claimed for the baggage and not yet paid" / "Shows each sum claimed and what the airline has paid so far." / A written total of each sum claimed; A list of any money already received from the airline | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 223 | Evidence of amount-nhd | "How the cost of the defects is worked out" / "Shows each repair cost claimed and how the total was reached." / A written total of each repair cost claimed; A list of any repairs or payments the builder already made | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 224 | Evidence of amount-lpf | "How the amount claimed is worked out" / "Shows each sum claimed and how the total was reached." / A written calculation of the total claimed; A list of any money already given back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 225 | Evidence of amount-condocorp | "How the amount claimed is worked out" / "Shows each sum claimed and how the total was reached." / A written calculation of the total claimed; A list of any money already paid back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 226 | Evidence of amount-sublet | "Each person's share and what is claimed" / "Shows each person's share of the costs and what you claim was not paid." / A written calculation of each person's share; A list of what each person paid, with dates (row 208's approved line) | none | ours, no law | approved by the owner, 26 Dec 2026 |

## 35. Amount parts, batch 6, the exempt tenancies (owner's decision 4 on #946; approved 26 Dec 2026; branch content/amount-parts-batch-6)

On 26 Dec 2026 the owner approved batch 6 as drafted and decided that no ground is added for a home the Residential Tenancies Act exempts (s. 5) until one is drafted from docs/sources and shown to the architect; the gap is recorded in docs/law-map/gap-rta-exempt-home-ground-2026-12-26.md. No forum note or other part is changed. The evidence lines are plain words with no law.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 227 | New part on four kinds (amount-tenantformer, amount-rooming, amount-landlordformer, amount-ld) | the shared text of row 191 (amountPartText.ts), word for word | guide, lines 33, 57, 58, 60 | quotes plus the verified part's own sentences | approved by the owner, 26 Dec 2026 |
| 228 | Evidence of amount-tenantformer and amount-rooming | "How the amount claimed is worked out" / "Shows each sum claimed and how the total was reached." / A written total of each sum claimed; A list of any money already paid back | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 229 | Evidence of amount-landlordformer | "What is claimed from the former tenant" / "Shows each sum claimed, such as rent or repair costs, and what has been paid." / A written total of each sum claimed; A list of any payments received | none | ours, no law | approved by the owner, 26 Dec 2026 |
| 230 | Evidence of amount-ld | "How the amount claimed is worked out" / "Shows each sum claimed for the belongings and how the total was reached." / A written total of each sum claimed; A list of any belongings or money already given back | none | ours, no law | approved by the owner, 26 Dec 2026 |

## 36. A missed defence: the day it ended and what can still be done (owner's live test B, 27 Dec 2026, item 4; branch fix/owner-live-27dec-deadline)

The next-step card, once the step's counted time has passed (Small Claims, Civil and Family running-time steps, and the step each leads to). The quotes were checked word for word against the saved sources by a second agent on 27 Dec 2026 (it advised the guide's checklist sentence over the same guide's line 42, whose cut-off is the plaintiff's request, not being noted in default).

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 231 | Next-step card, first line, once the counted day has passed (all three courts) | "The {count} {unit} to {what the time was for} ended on {weekday, date}." For Small Claims: "The 20 days to serve and file a defence ended on Monday, November 23, 2026." | the stage map's count and words (r. 9.01; Civil and Family their own rules), the deadline engine's day | ours, no law (the owner's sentence, with the map's words "serve and file a defence" where the owner wrote "file your Defence") | approved by the owner, 27 Dec 2026 (keep the map's words "serve and file a defence", r. 9.01) |
| 232 | Next-step card, above the quotes (Small Claims defence) | "What can still be done, in the official words:" | none | ours, no law | approved by the owner, 27 Dec 2026 |
| 233 | Next-step card, first quote (Small Claims defence) | "You can try to file your defence after the 20-day period expires. The court office will accept your defence for filing as long as you have not been noted in default." | ontario.ca, Guide to Procedures in Small Claims Court: Replying to a claim, "Checklist: Replying to a claim" (saved 2026-09-27, docs/sources/corpus/guide-replying-to-a-claim.txt line 130) https://www.ontario.ca/document/guide-procedures-small-claims-court/replying-claim | quote | approved by the owner, 27 Dec 2026 |
| 234 | Next-step card, second quote (Small Claims defence) | "A defendant who has been noted in default shall not file a defence or take any other step in the proceeding, except making a motion under rule 11.06, without leave of the court or the plaintiff's consent." | O. Reg. 258/98, r. 11.05 (1) https://www.ontario.ca/laws/regulation/980258 | quote | approved by the owner, 27 Dec 2026 |

## 37. The person being sued over a tree or branch from their land that came down (owner's live test B, 27 Dec 2026, item 8; approved the same day; branch content/sc-defence-fallen-tree)

The owner said yes on 27 Dec 2026: "Add the defendant view "Being sued over a tree or branch from your land that came down", map it, keep its three procedural notes (quoted rules; the dates still come from the deadline map). Remove Forestry Act s. 10(3) ... Lands as "needs review"." The kind is sc-defence-sued-over-a-fallen-tree (moreClaimTypes/sc-defendant-side-2.ts); defendantViews.json maps sc-claim-neighbours-tree-fell to it, so a person being sued over a neighbour's tree sees it instead of the generic served view. Every quote was matched word for word by script and checked by a second agent (docs/law-map/sc-defence-fallen-tree-draft-2026-12-27.md, the sources table sentence by sentence); test:catalogue-verified checks each against the saved text.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 235 | The kind's name (checklist heading, case page, Forms) | "Being sued over a tree or branch from your land that came down" | none | ours, no law | needs review |
| 236 | Part "The person suing has to show the tree was not looked after with reasonable care" | the burden sentence every defendant kind of the file already uses (the Superior Court's steps guide, "in every civil case the plaintiff has the burden of proof ..."; the draft's other sentence from the same page said "lawsuit", never shown in Small Claims); Mustapha para. 3 (the four elements); Ryan para. 28 (the standard of care); then "This part of the checklist is about whose tree it was, what condition it was in before it came down, what you knew or could see about it, and what was done to look after it." | ontariocourts.ca Steps to a civil case; Mustapha v. Culligan, 2008 SCC 27; Ryan v. Victoria (City), [1999] 1 S.C.R. 201 (saved under docs/sources/decisions) | quotes, with our own heading and last sentence (no law) | needs review |
| 237 | Part "The person suing has to show what caused the damage" | Clements paras. 8-9 (the "but for" test, "robust common sense"); then "This part of the checklist is about why the tree or branch came down, including the weather that day, and what it hit." | Clements v. Clements, 2012 SCC 32 | quotes, our heading and last sentence | needs review |
| 238 | Part "How the amount claimed is worked out" | r. 7.01 (2) (the amount and relief; a document attached); then "This part of the checklist is about each cost the person suing claims -- removal, repair or replacement -- and the invoices, quotes and photos attached to the claim." | O. Reg. 258/98, r. 7.01 (2) | quotes, our last sentence | needs review |
| 239 | Six points for the person being sued: "Disputing the claim" (rr. 9.01, 9.02 (1)); "What reasonable care depends on" (Ryan para. 28); "The damage has to come from a lack of care" (Clements para. 8); "The tree grew on the property line" (Forestry Act s. 10 (2) only; s. 10 (3) left out on the owner's decision); "More than one person may share the fault" (Negligence Act ss. 1, 3); "Someone else may be responsible" (Negligence Act s. 5; r. 10.01 (1)-(2)) | each quotes its rule; each has a "when this comes up" line in our words | as named | quotes, our headings and "when this comes up" lines (no law) | needs review |
| 240 | Three procedural notes | the replying guide ("If you ignore the claim ..."; "You have 20 calendar days ..."); Line Fences Act s. 22 (1)-(5) and s. 26; Limitations Act, 2002 ss. 4, 5 (2) with "Section 5(1) sets out when a claim is discovered". The dates themselves come from the deadline map, never from these notes | ontario.ca Replying to a claim; Line Fences Act; Limitations Act, 2002 | quotes (one pointer sentence, ours) | needs review |
| 241 | Evidence lines of the three parts ("How the tree was looked after", "What you were told about the tree", "The weather that day", "The break and what it hit", "Their figures", "Your own figures"), with their reasons and examples | plain words, as in the kind | none | ours, no law | needs review |

## 38. Amount parts, batch 7: the first damages batch (owner's damages text of 26 Dec 2026; batch approved as drafted 27 Dec 2026; branch content/amount-parts-batch-7)

The owner approved on 26 Dec 2026 one shared damages text, "The amount claimed and how it is shown" (quotes of Ontario's Small Claims Court guide, guide-getting-ready-for-court.txt lines 300, 66, 226, 227 and guide-making-a-claim.txt line 60), and on 27 Dec 2026 its use without guide line 66 on the two defamation kinds, harassment and privacy ("No new words: the sentence is only left out for those four kinds"), then batch 7 as drafted. The text is held once (amountPartText.ts); the short version is made from it in code (test:evidence-links check 7). Each kind's part has its own verification record naming its version. The evidence lines are plain words with no law. No other part or forum note is changed.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 242 | The damages text: new part on six kinds (amount-batt, amount-hosp, amount-scmed, amount-sccos, amount-scprod, amount-scfood) | "The amount claimed and how it is shown" / Ontario's Small Claims Court guide says: "A non-liquidated claim is ..." It says to "[c]alculate and explain ..." It also says: "You have to prove the amount owing. ..." It says that "[e]vidence that may help prove your case at trial might include: ..." and gives "[e]xamples of documents ...": "hospital records, ... property damage." This part of the checklist is about the amount claimed and how it is shown. | guide, getting-ready-court lines 300, 66, 226, 227; making-claim line 60 | quotes; the name, joining words and last sentence ours, no law | approved by the owner, 26 Dec 2026 (text) and 27 Dec 2026 (batch) |
| 243 | The damages text without guide line 66: new part on four kinds (amount-defo, amount-def, amount-har, amount-priv; on privacy placed before damages-priv) | row 242's text with "It also says: "You have to prove the amount owing. ... repair the damage."" left out, nothing else changed | guide lines 300, 60, 226, 227 | quotes, as row 242 | approved by the owner, 27 Dec 2026 |
| 244 | Evidence of amount-defo | "How the amount claimed is shown" / "Shows what was said or posted, who saw or heard it, and what followed." / Copies of what was said or posted, and where; The names of people who saw or heard it; Notes or records of effects on work, health or reputation; Records of any costs | none | ours, no law | approved by the owner, 27 Dec 2026 |
| 245 | Evidence of amount-def | as row 244, with the first example "Copies or notes of what was said or written, and to whom" | none | ours, no law | approved by the owner, 27 Dec 2026 |
| 246 | Evidence of amount-har | "How the amount claimed is shown" / "Shows what was done, said or posted, who saw or heard it, and what followed." / Copies of the messages, posts or other conduct, and where; The names of people who saw or heard it; Notes or records of effects on work, health or reputation; Records of any costs | none | ours, no law | approved by the owner, 27 Dec 2026 |
| 247 | Evidence of amount-priv | "How the amount claimed is shown" / "Shows what was looked at, taken or shared, who it reached, and what followed." / Records of what was looked at, taken or shared, and where; The names of anyone the information was shared with; Notes or records of effects on work, health or reputation; Records of any costs | none | ours, no law | approved by the owner, 27 Dec 2026 |
| 248 | Evidence of amount-batt, amount-hosp, amount-scmed, amount-sccos, amount-scprod, amount-scfood | "How the amount claimed is worked out" / "Shows each sum claimed and how the total was reached." / A written total of each sum claimed; A list of any payments already received | none | ours, no law | approved by the owner, 27 Dec 2026 |

## 39. Page 2's events: a line that does not read as saved after "Yes, this is right" (owner's retest of test B, 27 Dec 2026, item 1; branch fix/owner-retest-b-27dec)

The owner asked that "every line must confirm with the one press, or the page must say plainly why not". The fix makes every line confirm; this message shows only if one still does not read back as saved, naming it, instead of the page staying silent.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 249 | Page 2, under "What happened, in order", after "Yes, this is right", when a line does not read back as saved | "These could not be added to your Timeline: “{label}”, “{label}”. You can remove them here and add them on your Timeline." | none | ours, no law | needs review |

## 40. "Check my case file" and the later steps on the Forms tab (owner's retest of test B, 27 Dec 2026, items 5 and 9; branch fix/owner-retest-b-check-step)

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 250 | Case page, under "Check my case file", after a run that added nothing to "Things to sort out" above it | "The full read of your case found nothing more than the list above." | none | ours, no law | needs review |
| 251 | Forms tab, under each step listed after the person's ("Steps that usually come next" and "Later steps") | "May come next if: {the map's own words for the move that brings it}", e.g. "May come next if: The plaintiff files a request to note you in default (Form 9B)." | the move's words are the stage map's (stageSequence.ts StageMove.when, each quoting its rule), already shown in "What can happen next" | ours ("May come next if:", the owner's words "may come next if…"), the rest the map's | needs review |

## 41. The served claim's upload button; the Case file's fees heading (owner's retest of test B, 27 Dec 2026, item 10; branch fix/owner-retest-b-evidence-small)

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 252 | Preparation bar, "Still to do", the person sued: the served claim's upload button | "Upload the Plaintiff's Claim you were served with" (was "Upload your Plaintiff's Claim (Form 7A) and every attached page") | none | ours, no law (the owner's words) | the owner's own words, 27 Dec 2026 |
| 253 | Case file, the fees' own heading | "What it costs" (the next-step card's heading, now one text read by both) | none | ours, no law | unchanged words, new place |

## 42. Form 9A's reasons: the plaintiff's claim as the plaintiff's, "I owe nothing" once; strategy topics whole (owner's retest of test B, 27 Dec 2026, items 2 and 6; branch fix/owner-retest-b-reasons-strategy)

The owner gave the sentence for item 2 himself: "The plaintiff claims $3,200, saying that a branch from my maple tree fell on her garage roof on August 14, 2026." The frame is code; the amount and the words after "saying that" are the person's own, as written. Change g's sentence (the person's own denial) no longer prints when frame 2 already says it and it names no one else. Item 6 changes no words: a topic in the "could not confirm" line is now the whole first sentence instead of its first 80 characters.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 254 | Form 9A reasons box (Drafts page, Forms tab, the PDF), the person being sued: after frame 2 | "The plaintiff claims {the amount as they wrote it}, saying that {their words after "because" or "saying"}." ("The plaintiffs claim" for more than one); replaces their sentence "She claims $N because ..." among their own paragraphs | none | ours, no law (the owner's words, 27 Dec 2026) | the owner's own words, 27 Dec 2026 |

## 43. A further party's entry: one address for several (owner's live test of L-1, 27 Dec 2026, item 3; branch fix/l1-party-rows)

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 255 | Page 1's Parties step, on each further party's entry on the same side, when the first one holds an address | "Same address as {Defendant 1}" (the court's own word for the side and the number), copying the address and phone | none | ours, no law (the owner's words) | the owner's own words, 27 Dec 2026 |

## 44. "X of Y": who the claim is against, and whether a business is incorporated (owner's live test of L-1, 27 Dec 2026, item 2; branch fix/l1-party-rows)

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 256 | Page 1's Parties step, on the story's person's entry, when the story names a person with a business name that has no company word (Inc., Ltd., Corp., Limited, Incorporated, LLP) | "Who are you making the claim against?" with three buttons: "{TEST Mike Doyle}, using the business name {TEST Brightline Renovations} too"; "{TEST Brightline Renovations}, the business"; "Both: {TEST Mike Doyle} and {TEST Brightline Renovations}" | none | ours, no law (the question is the owner's words; the buttons are ours) | needs review |
| 257 | Under that question | "If a person carries on business in a business name other than his or her own name, a proceeding may be commenced by or against the person using the business name." Rules of the Small Claims Court, O. Reg. 258/98, r. 5.06 (1), with "checked {date}" | O. Reg. 258/98 r. 5.06 (1), corpus oreg-258-98-small-claims-rules.txt line 855; https://www.ontario.ca/laws/regulation/980258 | quote (test:stage-map reads it back out of the saved text) | needs review |
| 258 | Page 1's Parties step, on a business entry on the other side whose name has no company word | "Is {TEST Brightline Renovations} incorporated?" with "Yes", "No", "I don't know"; after "No" or "I don't know" the name box is labelled "Business name" instead of "Company's full legal name" | none | ours, no law | needs review |

## 45. Two questions asked once on page 1: the start date in writing, and a letter that cancelled (owner's L-1 round, 27 Dec 2026, items 5 and 6; branch fix/l1-cpa-questions)

The owner asked for both questions on 27 Dec 2026 (L-1, Laura Bennett). The first is asked only when the kind's checklist cites Consumer Protection Act, 2002 s. 26 (1) (b) (its words, corpus consumer-protection-act-2002.txt line 985: "does not begin performance of his, her or its obligations within 30 days after the commencement date specified in the agreement"; s. 26 (2) at lines 991-995 when no date is specified) and the story gives a start day and a written paper without saying the day was in it. The second is asked only when the kind's checklist has a cancellation part and the story's letter or email does not already say it cancelled. Neither question quotes or states law; the answer decides only which document is offered as proof of cancelling.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 259 | Page 1, asked once (cpaQuestions.ts startInWritingWords; question bank "sc-start-date-in-writing") | "Was the {day} start date written in the {paper}?" (L-1: "Was the October 1, 2026 start date written in the quote?"), answers Yes / No / I'm not sure | none | ours, no law | needs review |
| 260 | Page 1, asked once (cpaQuestions.ts letterCancelledWords; question bank "sc-letter-cancelled") | "Did your {day} {paper} say you were cancelling the agreement?" (L-1: "Did your November 10, 2026 letter say you were cancelling the agreement?"), answers Yes / No / I'm not sure | none | ours, no law | needs review |

## 46. Form 7A's last paragraph always opens with the claim; "the defendants" for several (owner, 27 Dec 2026, night, item 1; branch fix/owner-27dec-night-bundle)

No new frame words: the claim (row 154) and the calculation line (row 159) are the frames the owner approved on 20 Dec 2026, and "the defendants" is change f. What changes is where they show. Live L-1's reasons ended "I want my $4,500 deposit back, plus interest." with no "I claim", because 24 Dec's rule let the person's own sentence stand in for the claim; the owner's item 1 replaces that rule.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 261 | Form 7A reasons (Drafts page, Forms tab, the PDF), last paragraph, with or without a chosen draft | "I claim {amount}." always first; "I claim {amount}, worked out as follows: {part}: {amount}. ... Amount claimed: {amount}." when the person's own sentence gives two or more "$N for {what}" parts that add up to the amount (each part's label is their words after "for", less a leading "the", "a", "an" or "my"); the person's own sentence asking for the amount follows only when it says more than the amount (L-1: "I claim $4,500.00. I want my $4,500 deposit back, plus interest.") | none (not law) | ours (frames 154, 159) | frames approved 20 Dec 2026; placement per owner 27 Dec 2026, night, item 1 |
| 262 | Form 7A drafted reasons (Form 9A: the plaintiffs), with more than one defendant | the draft's "the defendant" printed as "the defendants" ("was", "is", "has" as "were", "are", "have"; "the defendant's" as "the defendants'") | none (not law) | ours (change f) | change f approved 20 Dec 2026 |
| 263 | Form 7A reasons, last paragraph (the owner, 27 Dec 2026, night, decision 1) | Change e's sentence ("I also claim interest under the Courts of Justice Act and my costs.") is no longer printed; the person's sentence asking for the amount, and their own interest sentence, are left out when they only repeat the amount, the interest or the costs and Form 7A's interest box carries the interest (its printed words: "The plaintiff also claims prejudgment interest from (Date) under: ... and postjudgment interest, and court costs", SCR 7.01-7A, docs/sources/forms/scr-7a-aug22-en-fil.pdf). Kept: other relief ("the return of ..."), amounts the claim does not write (T4's parts), and interest while the box carries none (L-1) | Form 7A's printed words | quote (the form's) | owner decision 27 Dec 2026, night, 1 |

## 47. Interest suggested when the story asks for it and names no agreed rate (owner, 27 Dec 2026, late night, decision 1; branch fix/interest-cja-suggestion)

The owner approved the rule: suggest ticking "the Courts of Justice Act", from the day the cause of action arose (the same day the two years count from), both from the story, not yet confirmed, with the source shown. The two quotes are word for word from the saved official texts. The lead-in before each quote is ours.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 264 | Page 2, under "Interest claimed under: Courts of Justice Act" (a suggestion only) | "Suggested because your story asks for interest and names no agreed rate. Form 7A's instructions say:" | none (not law) | ours | needs review |
| 265 | Page 2, same line | "You and the defendant may have a contract that sets an annual interest rate. If so, use that rate. If not, claim the Courts of Justice Act interest rate" (linked: "Form 7A, Plaintiff's Claim (Aug. 1, 2022), instructions") | Form 7A (SCR 7.01-7A, Aug. 1, 2022), instructions; docs/sources/forms/scr-7a-aug22-en-fil.pdf (README row 1145) | quote | rule approved 27 Dec 2026; words need review |
| 266 | Page 2, under "Interest claimed from: {day}" (a suggestion only) | "Suggested as the day you said it happened. The Courts of Justice Act, s. 128 (1), says interest is" (first draft "Suggested as the day your two years are counted from." changed: the independent check found it states a Limitations Act point the quote does not support) | none (not law) | ours | approved by the site owner, 27 Dec 2026 |
| 267 | Page 2, same line | "calculated from the date the cause of action arose to the date of the order" (linked: "Courts of Justice Act, s. 128 (1)") | Courts of Justice Act, R.S.O. 1990, c. C.43, s. 128 (1); docs/sources/corpus/cja-courts-of-justice-act.txt lines 6108-6111 | quote | rule approved 27 Dec 2026; words need review |
| 268 | Form 7A reasons, last paragraph | The person's sentence that only asks for the amount and interest is left out only after the interest is confirmed (before, a story value still waiting for "Yes, this is right" also counted). L-1, confirmed: "I claim $4,500.00." T3 with its drafted calculation, confirmed: "I claim $9,700.00, worked out as follows: ... Amount claimed: $9,700.00." (its sentence repeated the figures and asked for interest) | none (not law) | ours (rule of decision 1) | rule approved 27 Dec 2026 |

## 50. Page 1 when the safety check could not run (owner, 28 Dec 2026, item 2; branch fix/reading-stops-on-failed-safety)

The owner: "if the safety check fails, the page must say so plainly and offer 'Try again', not hang." Shown in page 1's stopped-reading box, with "Try again", under the existing "Our safety check could not run just now" notice. Ours, no law.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 271 | Page 1, when the safety check could not run twice (the story is not read) | "Our safety check could not run, so we have not read your story yet. Your story is saved." | none (not law) | ours | approved by the site owner, 28 Dec 2026; REMOVED 29 Dec 2026 with the safety check (section 56) |

## 51. Page-1 answer labels, never an internal name (site owner, 28 Dec 2026, item 1; branch fix/page-one-labels)

Live L-1 (Lane B, TL-1-09 and TL-1-10) showed "letterCancelled" and "startDateWritten" as labels on page 2. The two labels below are the owner's own words. A page-1 question with no approved label now shows its question's own words (question bank, rows 259 and 260 for these two) instead of an id; today that is only "sc-estimate-exceeded" ("Did the other side give you an estimate of the price before doing the work, and then charge you more than that estimate?"), which has no short label yet.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 272 | Page 2, the case page, the Case file, page 1's still-to-answer note: label for the start-date-in-writing answer (flowCopy.ts FLOW_ANSWER_LABELS.startDateWritten) | "Start date written in the agreement" | none | ours, no law | approved by the site owner, 28 Dec 2026 |
| 273 | Same places: label for the letter-cancelled answer (FLOW_ANSWER_LABELS.letterCancelled) | "Your letter said you were cancelling" | none | ours, no law | approved by the site owner, 28 Dec 2026 |
| 274 | Page 2, the case page, the Case file, page 1's still-to-answer note: label for the estimate-exceeded answer (flowCopy.ts FLOW_ANSWER_LABELS.estimateExceeded) | "Charged more than the estimate" | none | ours, no law | approved by the site owner, 28 Dec 2026 |

## 52. Form 9A, "Why I/we disagree", when the reasons already say it (site owner, 28 Dec 2026, item 2; branch fix/batch-28dec-reasons-order)

Live S3 repeated paragraphs 3 and 4 in the box. The box now prints only the sentences of the person's confirmed answer that the numbered reasons do not already tell, in their words; when the reasons tell all of it, it points to them. Who did it in a drafted 7A or 9A (item 1) prints a party's confirmed name in place of "the defendant": no new words.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 275 | Form 9A, "Why I/we disagree with all or part of the claim", when every sentence of the answer is told in the reasons (claimReasons.ts whyDisagreeOf) | "See paragraph {N} above." / "See paragraphs {N} and {M} above." | none (not law; a cross-reference to the form's own numbered paragraphs) | ours | needs review |

## 53. The other side's details by name when there are two or more (site owner, 28 Dec 2026, items 4 to 6; branch fix/batch-28dec-party-lines)

Live L-1: page 2 showed neither defendant's phone, the case page showed each address twice, and Mike's business name was on no page. Each one's phone and email now use the existing labels ("Phone number of {name}", "Email address of {name}"); each address stays on "Their address" under the name, once. One new label:

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 276 | Page 2, the case page and the Case file, with two or more on the other side: a party's business or other name (storyLines.ts otherPartyContactLines) | "Business name or other name of {name}" | none (not law; the one-party label is "Business name or other name they use") | ours | needs review |

## 48. A story event that is a contact with the other side, pre-ticked on page 2 (owner, 27 Dec 2026, late night, decision 2, option A; branch fix/story-contacts-a)

The owner chose option A: code pre-ticks an event whose own words plainly state a contact (who sent it, and how), the tick is visible and can be unticked, and a ticked event is saved as a Communication log entry by "Yes, this is right". No AI change. The headline is the log's own (communicationLog.ts contactHeadline); the sentence around it is ours.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 269 | Page 2, "What happened, in order", under an event the story states as a contact (a tick, on until unticked) | "A contact with the other side: {headline}. It goes in your Communication log too." (headline the log's own, e.g. "Sent by text message", "Received by email", "Phoned. No answer.") | none (not law) | ours | approved by the site owner, 28 Dec 2026 |

## 49. "Your side of what happened" on page 2 without what page 2 already lists (owner, 27 Dec 2026, late night, decision 3, B4b option B; branch fix/your-side-each-fact-once)

Page 2 leaves out a sentence of the side that names the day of an event it lists, or that is about an item of evidence it lists. The person's whole answer stays in its Change box and in Form 9A. S3: "An arborist inspected the tree on June 2, 2026 and wrote that it was healthy." is left out; "There was a severe windstorm and an Environment Canada wind warning on the night the branch fell." stays.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 270 | Page 2, "Your side of what happened", when every sentence of it is already listed as an event or as evidence | "Each part of it is listed below." | none (not law) | ours | approved by the site owner, 28 Dec 2026 |

## 54. Case strategy: every part shown, and the true wait (owner's Chrome test of 28 Dec 2026, item H; branch fix/checklist-follows-facts)

Each of the four parts runs side by side for up to 150 seconds (checkedAnswer.ts ANSWER_TIME_MS), so "up to two minutes" was
short; a part with nothing confirmed was left off the page (S3's "Steps, tools and timing"). Now each part keeps its heading
and says why it is empty.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 277 | Case strategy, while it is being built (replaces "... This can take up to two minutes.") | "Working through each side and checking every statement against the official law. This can take up to three minutes." | none (not law) | ours | needs review |
| 278 | Case strategy, under a part's heading when nothing in it could be confirmed | "Nothing for this part could be confirmed against the official law this time." | none (not law) | ours | needs review |
| 279 | Case strategy, under a part's heading when everything it found was about the person's own step, form or deadline (shown on the step card, CLAUDE.md s. 2a) | "What this part found about your next step, its form and its deadline is on your step card." | none (not law) | ours | needs review |

## 55. The Consumer Protection Act s. 10 point on every consumer kind (owner's Chrome test of M-1, 28 Dec 2026, item A; branch fix/estimate-point-any-consumer-kind)

No new words: the s. 10 item already verified on 7 Oct 2026 (sc-goods-and-services-3.ts estimate-exceeded-dmg, against the
vendored Act, s. 10 (1), (2), (3)) is now one shared copy, placed on the 37 Small Claims kinds whose own text applies the Act
and which had no s. 10 item. It still shows only on the person's own Yes to the estimate question. Listed so the placement
is reviewed, as legal text reaching new kinds.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 280 | The checklist's points for the other side, on the 37 consumer kinds (among them a moving company, storage, a gym, a wedding vendor), after the person's Yes to "Did the other side give you an estimate ... and then charge you more than that estimate?" | "The business charges more than its estimate" and the item's text "Under s. 10(1) of the Consumer Protection Act, 2002, if a consumer agreement includes an estimate, the supplier shall not charge the consumer an amount that exceeds the estimate by more than 10 per cent. ..." (unchanged) | Consumer Protection Act, 2002, s. 10 (1), (2), (3) (https://www.ontario.ca/laws/docs/02c30_e.doc, consolidation from 2025-12-11) | ours, verified against the Act 2026-10-07 | needs review (placement) |

## 56. Removed: the story safety check and every safety, crisis and emergency panel (site owner, 29 Dec 2026; branch fix/remove-safety-check)

No new words. The owner removed the story safety check and every safety, crisis and emergency panel, in all three courts,
and kept one place for these resources: the footer line "If you feel you are in immediate danger, call 911" and its link to
/support (both unchanged). Listed so the removal is seen. Gone from every page: the danger halt page and its message (911
and the helplines), the safety notice (once, when the story named danger), the distress acknowledgment, "Our safety check
could not run just now" and row 271, the Family "Support if family violence is part of your situation" box, the Family
page's "If you or a child may be unsafe, safety comes first. If you are in immediate danger, call 911.", the assault claim
kind's supports note (draft, 911 and the helplines), the Small Claims question "Has the other party threatened you, or done
anything that makes you feel unsafe?", and the "do I have a case?" notice on the Civil and Family forms (its flag came from
the same AI call). The /support page shows the same list, word for word, now kept in supportLines.ts.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 281 | Every page that showed one of the panels above | (removed; no words replace them) | none | none | removal decided by the site owner, 29 Dec 2026 |

## 57. The whole site's daily AI limit says the site is busy (site owner, 29 Dec 2026, item 1; branch fix/ai-limits-site-50)

The owner: "When the whole-site limit fires, the page says plainly that the site is busy today ... not the per-person
words." Shown in the AI limit banner (AiLimitNotice, every page) and as the refused call's message, only when the whole
site's day ($50 from this change) refused. The person's and address's day keep the owner's words of 10 Nov. Ours, no law.

| # | Where | Words | Source | Quote or ours | Status |
|---|---|---|---|---|---|
| 282 | The AI limit banner and refused AI help, when the whole site's daily limit is reached | "The site is very busy today, so AI help is paused for everyone until tomorrow. Your case is saved, and the rest of the site still works." | none (not law) | ours | needs review |
