# My checks of the reviewers' findings, by eye at full size

## G5 (stories 12, 13, 14)

| # | Finding | My check | Verdict |
|---|---|---|---|
| G5-1 | "The date the person was served is never asked" | Story 12's setup is `start: "served:small-claims-7A"`, with no date, so the test answered the "where you are" question "when did you get the papers?" with "unknown" (`startOf`, small-claims-journeys.spec.ts). That question is answered before the first screenshot, so no screenshot shows it (`T12-01-1` starts at the empty city and story boxes). | **Not a site bug.** The date was asked and answered "unknown", so "Not known yet" is right. **New test gap**: the "where you are" questions are never screenshotted. |
| G5-2 | The fee to answer a defendant's claim does not follow the owner's wording | `T12-08-3`: "Whether the $50,000 limit applies to your own claim, and what the plaintiff pays to answer it, are not confirmed here: check with the court." The owner's decision is "on the court's fee list". | **CONFIRMED** |
| G5-3 | The Form 10A sentence is broken | `T12-08-3`: "A defendant's claim (Form 10A) can be issued without the court's leave. 20 days after the day the defence is filed." The word "within" is missing. There is no "later only with the court's permission (r. 10.01(2))". The source is a bare URL. | **CONFIRMED** |
| G5-6 | Guidance for the person suing is shown to the person sued | `T12-08-3`, under "Serving it on the other side" for the person's own claim: "Serve the claim within six months after the court issues it" (r. 8.01 (2)). That rule is written about the plaintiff's claim. | **CONFIRMED on screen**; needs a source check for whether it applies to a defendant's claim |

## G1 (stories 1, 2, 3)

| # | Finding | My check | Verdict |
|---|---|---|---|
| G1-1 | An invented fact on the case page | `T3-07-1`: "What the other side says: "it on sept 14 2025" (from your story)". It is a broken scrap of the person's own sentence, shown as the other side's position. Rebecca, the other party, is absent from "What we have so far". | **CONFIRMED** |
| G1-2 | Sources a person cannot open | `T3-06-4`: the Sources box lists "docs/sources/grant-v-torstar-2009-SCC-61.pdf" and "docs/sources/hill-v-church-of-scientology-1995-2-SCR-1130.pdf", which are internal file paths. The first source, ontario.ca/laws/statute/02l24, has no verified date. | **CONFIRMED** |

## G6 (stories 15 to 18)

| # | Finding | My check | Verdict |
|---|---|---|---|
| G6-1 | Wrong name for the other party | `T17-08-1`: "The other party: Your ex (from your story)". The story says "My ex-roommate Sam Testlender". | **CONFIRMED** |
| G6-2 | The case page contradicts the next step on the defence deadline | `T17-08-1`: "served November 2, 2026". "Where the case is: Served with a claim, time to defend still running". The run date is 3 Dec 2026, so 20 days have passed, and the next step says the period is missed. | **CONFIRMED** (the case page's stage line is not brought up to date as the days pass) |
| G6-3 | The whole story filed under "What was agreed" | `T17-08-1`: "What was agreed · The claim against you: My ex-roommate Sam Testlender says I owe him $2,300 ... gift ...". | **CONFIRMED** |

## G2 (stories 4 to 7)

| # | Finding | My check | Verdict |
|---|---|---|---|
| G2-5 | The person suing is shown the defendant's procedure, and a sentence is broken | `T4-06-3`: "What the other side may raise: The provider disputes that the service was left unfinished or substandard ... Under rule 9.01, a defendant who wishes to dispute the claim serves the Defence ... When the defendant has filed a Defence (Form 9A) disputing the quality or completion of the service." The last sentence is cut off. | **CONFIRMED** |
| G2-6 | Opposing arguments outside the strategy feature (CLAUDE.md s. 3) | The same section, "What the other side may raise", is on the suing person's next step. | **CONFIRMED on screen**. **The owner must rule**: s. 3 allows opposing arguments only inside the strategy feature, behind STRATEGY=on. |
| G2-x | The "no law entry" line contradicts the next section | `T4-06-3`: "The law for your situation: The site's checked law list has no entry for your situation yet.", followed at once by "The law for this kind of claim", which is filled in. | **CONFIRMED** |
| G2-1 | The stage disagrees between pages (story 5, the served defendant) | The same as G6-2, which I checked by eye on story 17. | **CONFIRMED (the same cause)** |

## G7 (stories 19 to 21)

| # | Finding | My check | Verdict |
|---|---|---|---|
| G7-1 | No next step for a case already started and served | `T21-07-1`: "What happens next at your exact step: Where is your case: Not known yet. Add it". No step is given. Form 7A is offered for a claim already issued. | **CONFIRMED** (the most serious kind: the person gets no step) |
| G7-2 | The served date the story gives is dropped | `T21-07-1`: "Whether the claim was served: Not known yet". The story says "He was served on October 28, 2026". | **CONFIRMED** |
| G7-x | A wrong sentence under "What you want" | `T21-07-1`: "What you want: In October 2026 I started a Small Claims case in Peterborough against my former roommate, Test Dale Morrow, for $1,800 for a TV he broke." | **CONFIRMED** |
