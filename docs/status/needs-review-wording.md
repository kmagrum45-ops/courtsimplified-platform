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
