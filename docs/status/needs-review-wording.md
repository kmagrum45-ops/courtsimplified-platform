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
