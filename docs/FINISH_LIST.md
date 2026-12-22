# The finish list (Phase 0)

**Status: DRAFT for the site owner's review, 22 Dec 2026.** Written from the owner's answers of 22 Dec 2026 (below,
section 1). When the owner approves it, it is the finish line: it replaces the rounds (T4, T5, BIG TEST 1 and the rest)
as the measure of "done", `docs/PLAN.md` points here, and nothing new is built that is not on it. A new finding goes onto
this list under the screen or step it belongs to; it never starts a side change.

## 1. What the site is for (site owner, 22 Dec 2026)

People in Ontario who have a court matter and no lawyer. The site guides each of them the way a lawyer guides a client:
from where they are now, through every step of their case, to the end.

- **Courts, in this order:** Small Claims, then **Family**, then Civil (owner, 27 Nov 2026). Family must be ready for
  real users: family-court litigants are the largest group representing themselves.
- **Both sides, equally:** the person suing and the person being sued each get the full guidance (story, confirmation,
  next step, forms, deadlines, evidence, drafts) in every court.
- **The whole case:** every step the step map holds: starting (or responding to) the case, serving, defence or default,
  settlement conference, trial preparation and trial, and after judgment (collecting or paying).
- **Practical help is part of the job:** what evidence to gather and how to get it (several quotes, dated photos,
  independent reports, records and freedom-of-information requests, title searches), in the site's own words, beside
  the checked legal statements.
- **Privacy and separation:** names, addresses, phones and emails are hidden from the AI; every case is completely
  separate (nothing carried into another case).
- **The Law Society:** build everything now. A feature the LSO has not approved stays behind its switch for real users.
  Everything stays within the LSO's rules (the A2I program and its AI policy). When real people come in is the owner's
  decision.
- **Words:** plain words and the court's own terms; every user-facing text in one store, by id (French later).
- **Never:** say whether the person will win or how strong their case is; state law that is not the official text,
  word for word, with its source; decide anything for the person (everything is a suggestion they confirm).

## 2. The finish lines, in order

1. **Small Claims, fully, for both sides** (section 4), proven on live stories with the real AI.
2. **Family**, to the same standard (the same list, with Family's steps, forms and stories).
3. **Civil**, to the same standard.
4. **Beta:** the 20-case set across all three courts, both sides, passes (the 20 cases already exist in
   `scripts/eval/freeFinishLine.ts`; section 6).

## 3. On every screen, always

These hold on every screen, both sides, desktop and phone. A screen that breaks one is not done.

1. **Asked once.** Nothing the person has said (in the story, an answer or a confirmation) is asked again, on any page,
   after Back or reload.
2. **One answer per fact.** Each fact (side, court, step, dates, other party, court office, amount, kind of claim, form,
   fee, deadline) reads the same on every page, in every form box and in every AI answer.
3. **What the story gave is shown, never asked.** A detail the story gives appears as a line "from your story, not yet
   confirmed" until page 2's one "Yes, this is right"; no empty box asks for it.
4. **Sourced law only.** Every legal statement is the official text's words, with its source and pinpoint, or it is
   not shown. A step the map lacks says "not covered yet".
5. **No grading.** No strengths, weaknesses, chances or predictions, anywhere.
6. **Suggestions, never decisions.** Everything the AI gives is a suggestion the person confirms or changes.
7. **Nothing for the other side or another court above their own.** The person's own next step comes first.
8. **Nothing broken shows.** No raw error, "undefined", empty heading, blank panel or endless "working".
9. **One filled button per screen:** the next thing to do.
10. **Fits a phone** (412 px wide) with nothing cut off.
11. **Not slow:** the reading answers within the wait the owner set (150 s, then "longer than usual", 240 s then
    "Try again"); every other screen within a few seconds.
12. **Private and separate:** no name, address, phone or email reaches the AI; nothing from another case appears.

## 4. Finish line 1: Small Claims, both sides

### 4.1 The person's path, screen by screen

Each screen, and what must be right on it, for both sides. "Core" = needed for beta (owner, 22 Dec 2026, decision 3).

| # | Screen | What must be right |
|---|---|---|
| 1 | **Page 1: the story** (home, Small Claims) | The person picks the court, gives their city, answers the start questions (starting, served, already going) and writes the story. The reading finishes within the wait; never an empty fallback. |
| 2 | **Page 1: the parties** | Every detail the story gives is a line with "Change"; only what the story did not give is asked. Both sides' names, other names, addresses, kind (person or company). |
| 3 | **Page 2: "Your case, together"** (core: one confirmation) | Everything read from the story, grouped, with its sentence; "What happened, in order"; the day asked only where the story gave a month; one "Yes, this is right" confirms it all. |
| 4 | **Overview** (core: court, stage, next step; preparation bar; "Check my case file") | The court, the person's side, the step they are at, and the next step: its form, the deadline counted from their real dates (or "passed"), where and how to file, the fee, how to serve, what to prepare. The preparation bar and the case check count from the one case check. The case details list lives here only. |
| 5 | **Forms** (core: forms filled) | The form(s) the step names, every box filled from the record or saying what is missing and where to add it; the PDF downloads with every box right (accents included). |
| 6 | **Deadlines** (core) | Every deadline of the step, counted from the person's dates; a passed date says so; a date not yet known says what it waits for. |
| 7 | **Evidence and documents** (core: checklist, documents, exhibit order, exhibit book) | What the person must show (the elements, sourced), what they have, what is missing; uploaded documents read and labelled; exhibit order; the exhibit book builds. No grading. |
| 8 | **Practical evidence help** (core) | For each missing piece: how to get it (quotes, dated photos, independent reports, records and FOI requests, title searches), in plain words; named institutions only from their own official page, linked. |
| 9 | **Timeline / events** (core) | The confirmed events, in order, the same list as page 2; the step re-suggested when a new event is recorded. |
| 10 | **Case file** (core) | The printable case file: key dates, the facts, the documents, all from the one record. |
| 11 | **Drafts** (core: drafts from the record) | The step's drafts (claim reasons, defence, affidavit outline) from the record only, as drafts the person edits; no invented fact. |
| 12 | **Strategy** | Built, behind its switch; **not** a beta requirement. |

### 4.2 Every step of the case

The step map holds **48 Small Claims steps** (`stage-map/stageMap.ts`, grouped by `stepStages.ts`). For **each** step,
for the side it belongs to, the site must show:

1. **the form**, filled from the record;
2. **the deadline**, counted from real dates;
3. **where and how to file**;
4. **the fee**;
5. **how to serve**;
6. **what to prepare**.

| Stage (owner's approved names) | Steps (person suing / person sued / either) |
|---|---|
| Before you start | 8 / 0 / 0 (deciding whether to sue, the four pre-suit notices, a missed notice, limitation may have passed, over the limit) |
| Starting a claim | 1 / 0 / 1 (claim drafted, filed in the wrong place) |
| Serving the claim | 3 / 0 / 0 |
| Defence or default | 11 / 7 / 1 (including the defendant's claim, admitting and proposing terms, amending, discontinuing, dismissal notices) |
| Settlement conference | 2 / 1 / 1 |
| Trial | 1 / 1 / 2 (trial date, trial management conference, missed trial) |
| After judgment (collecting or paying) | 2 / 2 / 0 (judgment unpaid, debtor examination; judgment against me, being enforced) |
| Motions | 0 / 0 / 3 |
| Offers to settle | 0 / 0 / 1 |

**Not yet measured:** whether each of the 48 steps has all six of these on screen. Measuring it is the first task after
approval (section 7, task A): one table, step by step, each of the six marked present or "not covered yet". A gap goes
into the law map to be sourced and added, never written from recall.

### 4.3 The stories

Proven on live stories: T1 to T5, plus enough more to cover the main Small Claims kinds on **both sides**, with
documents (owner, 22 Dec 2026, decision 2). What exists today (`docs/acceptance/small-claims-journeys.md`, 31 stories;
the kind is my reading of each story, for the owner to check):

| Kind | Person suing | Person sued |
|---|---|---|
| Debt (an unpaid invoice, rent or money owed) | 15 (freelance invoice, Hamilton) | 12 (roommate's rent) |
| Services / contractor | **T3** (basement, Ottawa), **T4** (fence, Barrie), 1, 9, 20, Q1 | **T2** (patio, London), 13 (renovation company), 10 (deck, with own claim) |
| Goods / sale | **T1** (used car, Hamilton), 19 (canoe never arrived), 6 | **none** |
| Property damage | **B1** (baseball, Ottawa), D1 (drone), 18 (tree) | 14 (parking-lot accident), 5 (landlord says apartment damage) |
| Car repair | **T5** (Ottawa), 16 (brakes, Sudbury) | 24 only (it is the AI-instructions test, not a plain story) |
| Deposit / loan | 8 (neighbour loan), 8b, 2, 1 (deposit) | 17 (ex-roommate says a gift was a loan) |

**Gaps:**
- **Goods / sale, person sued:** no story. One new story needed (a seller sued by a buyer).
- **Car repair, person sued:** no plain story. One new story needed (a shop's customer sued for an unpaid repair bill, or
  a shop sued by a customer).
- **Documents:** **no live story uploads a document today.** At least one story per side per kind needs its documents
  (a receipt, an invoice, photos, the claim that was served).
- **Later steps:** only T2 starts past the defence (settlement conference). No story reaches trial or after judgment.
  The walk-through must carry each core story forward: the person records what happened next (served, defence filed,
  conference date, trial date, judgment) and the site moves to the next step with its form, deadline, filing, fee,
  service and preparation.

**The finish set (proposed):** one story for each cell, T-quality (full names, addresses, dates, amounts, as T4 and T5
are written): T1, T2, T3, T4, T5, B1, 15, 12, 14, 8, 17, plus the two new stories; each with documents. New story texts
are the owner's to approve before they are used.

## 5. How finish line 1 is proven

1. **A live run with the real AI** is the only pass (owner, 2 Dec 2026): the finish set, desktop and phone, on
   GitHub's machines (`target=build`).
2. **Replay is never proof.** Recorded AI answers may be used as a cheap early check during development; every such
   result is labelled **"replay, not proof"** and never counts as a pass or a merge gate (owner, 22 Dec 2026).
3. **Look at it as a person would.** Every live run saves a screenshot of every page (desktop and phone). Before a
   round is reported, the screenshots of at least one full T-story walk-through are looked at, and anything confusing,
   repeated, empty, slow or wrong is listed, even if every row passed (owner, 22 Dec 2026, decision 4).
4. **The owner's Chrome tests are the final check.**
5. **Paid runs are spent once per finished batch**, not per change: fixes are batched, and a batch gets one live run,
   desktop and phone.

## 6. Then Family, then Civil, then beta

- Family: the same sections 3 to 5 with Family's 47 steps, its forms (28 Family form maps exist) and its own stories,
  both sides (applicant and respondent), with documents.
- Civil: the same with its 53 steps.
- Beta acceptance: the 20-case set across the three courts, both sides. Its four mechanical checks already run for free
  (`npm run eval:free-finish-line`, no browser, no AI). Measured 22 Dec 2026 on main d91f2c3a5: next form named 20/20,
  where to file, fee and service 20/20, deadline counted from the story 7/7, never re-asks a story date 20/20. Those
  checks run the code the pages call, not the AI reading and not the screens; the screens and the reading are what the
  live runs and the walk-through prove.

## 7. The work, in order, after approval

- **A. Measure (free).** First results: `docs/status/task-a-2026-12-22.md`. The 48-step table of section 4.2; for each core story, one screenshot walk-through listed
  screen by screen against section 4.1. The result is the one list of what is wrong.
- **B. Testing at low cost.** The live run already has a recorded-reading switch (`ACCEPTANCE_AI=record|replay`,
  owner, 28 Nov 2026). Use it for development checks only, labelled "replay, not proof" (section 5).
- **C. Fix the reading so it works for any story** (Phase 2 of the route of 22 Dec 2026, to be approved): keep the
  checks that enforce the owner's rules; remove the patterns written for one story's wording; held-back stories never
  tuned against.
- **D. Fix the list from A,** in batches, each with one live run.
- **E. The two new stories and the documents** (section 4.3), once the owner approves their texts.
- **F. The owner's Chrome pass** on the finish set.
- Then Family (section 6).

## 8. Frozen until finish line 1

- No new features, rules or rounds outside this list.
- The interest-from-story PR (not pushed) waits; it is on this list under Forms (Form 7A's interest boxes).
- Strategy stays as it is, behind its switch.
- Civil and Family work waits, except fixes to shared pieces that Small Claims needs.

## 9. Questions for the owner

1. Is the finish set in section 4.3 right (which existing stories, and the two new ones)?
2. Should the full live run keep all 31 stories, or run only the finish set (fewer paid readings), with the other
   stories run once at the end of each finish line?
3. Which documents should each finish-set story carry (I would propose: T1 the bill of sale, T2 the claim served, T5 the
   repair invoice, 15 the invoice, 12 the e-transfer receipt, 14 the body shop estimate)?
