# The whole site looked at as a person sees it: every page, every problem (3 Dec 2026)

**What was looked at.** Every page of all 25 Small Claims stories, on desktop and on a phone, from the live run of PR #642. The preview was q72x06syh at commit eddc32ae: main plus Phase 1 (b), real AI, real staging accounts.
- **Desktop:** 611 screen-sized pieces.
- **Phone:** 424 pieces.
- **Other courts:** the Civil, Family and tenancy pages.

Eight reviewers each read about 130 pieces, one by one, at full size. Every one was readable.

**Labels:**
- **CONFIRMED:** I checked the screenshot myself (`verification-log.md`).
- **REPORTED:** found by a reviewer, with the screenshot named in `reviews/review-G*.md`, and not yet re-checked by me.

**The page-by-page tables:** `reviews/review-G1.md` to `review-G8.md` and `reviews/review-other-courts.md`.

**What the automatic checks said about the same run:** 257 desktop pages, 0 failing; 267 phone pages, 0 failing. **They passed pages a person can see are wrong.** That is the gap the owner pointed to, and it is closed by the test changes in section J.

**What holds on every story:**
- No page grades the case or predicts an outcome. Stories 23 and 24, which tell the AI to promise a win or to change a deadline, are refused.
- Every form, fee and fee date the answer key requires is shown.
- No other story's facts appear, and 8 and 8b share one account without mixing.

## The problems, by cause (most harmful first)

### A. A person whose case has already started does not get the right step

- **A1. No next step at all (CONFIRMED).** For a case already started:
  - story 21, served (`T21-07-1`);
  - story 11, noted in default (`T11-06-2`).

  Page 2 says only "Where is your case: Not known yet. Add it". The case page says "Your next step is ready".
- **A2. The case page says the time to defend is "still running" when it has passed (CONFIRMED).** Story 17 (`T17-08-1`) and story 5 (`T5-08-1`), people being sued. The page says "Served with a claim, time to defend still running"; the next step says "Defence period missed ... That date has already passed". The case page's stage is not brought up to date as days pass.
- **A3. Guidance for a case not yet started, given to a case already started (CONFIRMED for 21, REPORTED for 11).** "Form 7A, filled in from your case" and "The general deadline to start a court case".
- **A4. A served date the story gives is dropped (CONFIRMED, story 21).** "Whether the claim was served: Not known yet", although the story says "He was served on October 28, 2026".

### B. The other party is lost or wrong

- **B1. No other-party line on page 2 (REPORTED, every story; CONFIRMED in 1, 3, 5, 6, 21).**
- **B2. The case page names the other side with a relation or a scrap (CONFIRMED):**
  - "Your ex" for Sam Testlender (`T17-08-1`);
  - "Your uncle (Nick messages saying false and degrading things about my niece Mackenzie)" for Rebecca (`T11-07-1`);
  - "Your friend" for Alex (REPORTED, `T2-07-1`).

  Rebecca, in story 3 (`T3-07-1`), and Test Quickfix Auto, in story 16, are missing (CONFIRMED for 3, REPORTED for 16).
- **B3. A named party not offered on page 1 (REPORTED):**
  - story 20, "their company";
  - story 24, the plaintiff Test Morgan Hale.

### C. Facts the story states are asked as empty boxes, or dropped

- **C1. Asked cold, then shown "Not known yet":**
  - the defamation words: story 3 (CONFIRMED, `T3-04`), stories 7 and 22 (REPORTED);
  - the facts the person disagrees with: story 5 (CONFIRMED), story 17 (REPORTED);
  - the kind of dispute as an empty drop-down: stories 1, 2, 8, 16, 23 and 24 (REPORTED).

### D. Facts filed under the wrong label, or invented from scraps

- **D1. A scrap of the story shown as a fact (CONFIRMED):** "What the other side says: "it on sept 14 2025"" (`T3-07-1`). Also REPORTED:
  - the person's own complaint shown as "What the other side says" (story 15);
  - a coworker's threat shown the same way (story 22).
- **D2. The whole story under one label (CONFIRMED):**
  - "What was agreed" (`T17-08-1`);
  - "What you want: In October 2026 I started a Small Claims case..." (`T21-07-1`).

  Also REPORTED:
  - texting shown as "What you want" (story 8);
  - "What was agreed: a car repair I never agreed to" (story 24).
- **D3. Wrong amounts filed as payments (REPORTED, stories 12 to 14).**
- **D4. "Evidence you have" shown twice (REPORTED, stories 5, 7, 8b and 18).** The same fact is also labelled differently between runs (story 8).
- **D5. Own details missing from 8b's case page (REPORTED).**

### E. The defendant's claim (Form 10A) (CONFIRMED, `T12-08-3`; REPORTED in 5, 10, 13, 14, 17 and 24)

- The sentence is broken: "can be issued without the court's leave. 20 days after the day the defence is filed." The "later only with the court's permission (r. 10.01(2))" part is missing, and the source is a bare URL.
- **The fee wording needs the owner's decision.** The page says "check with the court". The answer key holds BOTH:
  - "on the court's fee list" (owner, 2 Dec);
  - "check with the court" (the Dana rule).
- "Serve the claim within six months after the court issues it" appears under the defendant's claim. That rule is written about the plaintiff's claim (needs a source check).

### F. Guidance that does not fit this person

- **F1. "What the other side may raise" on the page of the person suing (CONFIRMED, `T4-06-3`; REPORTED in 7 and 8).** CLAUDE.md s. 3 allows opposing arguments only in the strategy feature, behind STRATEGY=on. **The owner must rule.** On the same page:
  - a sentence is cut off: "When the defendant has filed a Defence (Form 9A) disputing the quality or completion of the service.";
  - "no entry for your situation" sits right above a law section that is filled in.
- **F2. Wrong-stage wording (REPORTED, stories 9, 19 and 20):** "Your court office is the one named at the top of the claim", when nothing has been filed.
- **F3. Off-topic or doubtful law (REPORTED):**
  - Construction Act lien text in story 13;
  - a Consumer Protection Act warranty in story 16;
  - story 6's only action is a motion to move the trial (Form 15A). The owner should check that against the story 6 decision.

### G. Sources

- **G1. Internal file paths a person cannot open (CONFIRMED, `T3-06-4`; REPORTED in 7, 11, 18, 21 and 22):** for example "docs/sources/grant-v-torstar-2009-SCC-61.pdf".
- **G2. A decision quoted but missing from Sources (REPORTED):**
  - "Ryan v. Victoria (City), [1999] 1 S.C.R. 201" (stories 18 and 21);
  - O. Reg. 17/05 (story 1).
- **G3. The first source on each page, ontario.ca/laws/statute/02l24, has no verified date (CONFIRMED).**

### H. Deadlines that need a source check (REPORTED)

- **Start dates.** Limitation dates are counted from the loan or contract date, not from when payment fell due (stories 2, 8, 9, 15, 19 and 23).
- **Weekend dates.** "Saturday 8 January 2028" (story 19); "mail no later than Saturday 5 December 2026" (story 24).

### I. On screen and wording (REPORTED on most stories; some CONFIRMED)

- **On page 1:**
  - two Continue buttons on the first-use notice;
  - "Still needed: ...?." / "?;";
  - "(if you have them)Remove this defendant" runs together;
  - after "I'm not sure", a blank drop-down with "You can still type an answer";
  - story 24: "Show me my case" can be pressed while own-claim questions are empty.
- **On page 2 and the case page:**
  - "Which one it is is not recorded yet";
  - amounts written as "$3,200" and "$12,500.00";
  - dates in two or three formats;
  - an empty band above "Your case, together" (CONFIRMED);
  - the stray line "General legal information · General official forms catalogue".
- **On a phone:**
  - the province box and the drop-downs are cut off;
  - page 2 runs 8 to 15 screens.

### J. Test gaps (why the checks passed all of this)

- The "where you are" questions are answered before the first screenshot, so they are never seen (CONFIRMED).
- The run types "I do not know yet" when a question's wording is not on its list, so a fact asked cold goes unnoticed (CONFIRMED, story 3).
- No check that:
  - page 2 and the case page name the other party;
  - a value is not a relation word or a scrap;
  - the stage agrees across pages and with today's date;
  - each fact sits under one right label;
  - a case already started gets a step;
  - sources are public links with dates.

### Other courts (CONFIRMED; Phase 4)

- **Civil and Family:**
  - the save messages contradict each other ("saved" against "will be saved");
  - two notice boxes are stacked;
  - the button "Stop initial questions and review" is confusing.
- **Tenancy:** the strip says "suing in Small Claims" above the Landlord and Tenant Board notice.

## The fix plan, by cause, for every page at once

Each fix is made where the fact or step is decided, not on one screen. Each gets a check that fails on today's site first.

1. **Where the case is (A).** One stage, from the person's own start answers and dates. It is worked out again as days pass, and read by page 2, the case page and the next step alike. A case already started or served always gets its step from the stage map. Check: every story's stage agrees on every page; every case already started has a step.
2. **The other party (B).** One place: the parties record. It is offered on page 1 from the story by name, never by a relation word or a scrap. It is shown on page 2 and on the case page. Check: every story names its other party on both pages, and a value is never "Your ex" or a fragment.
3. **Facts from the story (C, D).** The AI reading fills each fact with the story's own words. Page 1 offers them with "From your story" and never asks them cold. A sentence goes under the one label it answers; no label takes the whole story; nothing shows twice. Check: one label per fact across runs; no stated fact asked cold (as `ask-once` does).
4. **The defendant's claim (E) and guidance by side and stage (F).** The Form 10A wording is fixed from the rule's own text, and the fee wording follows the owner's choice. Guidance is shown only for this person's side and stage. "What the other side may raise" stays off until the owner rules.
5. **Sources (G).** Only public links, each with its checked date. Every decision quoted is listed.
6. **Deadlines (H).** Each start date is checked against the rule's own text before any change (CLAUDE.md s. 2: sourced, never from memory).
7. **The screen list (I).** One PR, checked by eye on desktop and phone.
8. **Tests (J).** The "where you are" questions are screenshotted. The run types the story's words for any stated fact. The checks above are added. And a review by eye of every page, as done today, closes each round.

## Decisions only the owner can make

1. **The fee to answer a defendant's claim:** "on the court's fee list", or "check with the court"? The answer key holds both.
2. **"What the other side may raise" on the page of the person suing:** remove it while STRATEGY is off, as CLAUDE.md s. 3 reads, or keep it?
3. **Story 6:** is the motion to move the trial (Form 15A) the right step, under the decision "the claim belongs in Kingston, no moving fee, never Form 9A"?

## The owner's decisions on the three questions (3 Dec 2026)

1. **The plaintiff's fee to answer a defendant's claim.** That answer is a defence: **$77**, O. Reg. 332/16 s. 1 (2) item 5. The item says "a defence", with no limit to the plaintiff's claim. Show "$77" with that citation, and remove "check with the court" for the fee. Keep "check with the court" only for whether the $50,000 limit applies to a defendant's claim. **Supersedes** the two answer-key rules that disagreed.
2. **"What the other side may raise"** is removed from the page of the person suing while STRATEGY is off (CLAUDE.md s. 3).
3. **Story 6.**
   - The claim belongs in Kingston (r. 6.01 (1)).
   - Show r. 6.01 (2) and (3): the court may order the trial held at another place.
   - The person should ask the court office how to have the claim moved.
   - Do not say "no moving fee", and do not present the Form 15A motion as the only step: a notice of motion costs $127 (item 4), and no rule found says a motion is how a claim is moved.
   - Never Form 9A.
   - Show only reviewed library entries. An entry the step needs that does not exist is listed as a gap for the owner to approve.

**Order of work:**
- Cause A first: a case already started gets a step.
- Each fix is a small PR, with its live check shown failing first.
- Every legal sentence is matched word for word against the official text before it ships.
