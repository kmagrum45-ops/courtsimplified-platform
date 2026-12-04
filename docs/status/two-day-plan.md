# Small Claims working start to finish: the two-day plan (3 to 5 Dec 2026)

**Goal.** A person tells their story once. The site:
- reads it once;
- keeps every fact in one record;
- asks only what is missing, once;
- shows every fact they gave, in the right place, on every page;
- gives the right step, form, fee and deadline from the verified map;
- never mixes cases or people.

This holds on desktop and phone, through Back, Forward and refresh, and for every one of the 25 stories. Small Claims first, so the same method fixes Civil and Family next.

## The finish line (the only definition of "done")

1. **Every automatic check passes:**
   - the live run of all 25 stories, desktop and phone, with real AI, 0 failing;
   - the back-and-forward chains (the owner's 8b moves), 0 failing;
   - the other courts, still passing;
   - CI green.
2. **The same story gives the same result.** Three live runs of each story give the same facts in the same places.
3. **Every page has been looked at by eye**, sliced to screen size, desktop and phone, with no problem of the kinds in the 3 Dec review (A to I).
4. **Every legal sentence is right:**
   - from the saved official text, word for word;
   - second-agent checked;
   - the owner has seen anything new before it goes live.

Nothing is called done or ready before all four, with the evidence saved in `docs/status/live-run/`.

## The rules for this work (each one from a mistake made before)

1. **Start from a failing live check.** Every change begins with a check that fails on main, in a real browser with real AI, and ends with it passing on the preview. A check that only reads code does not count.
2. **Test as a person uses the site.**
   - Click links rather than type addresses.
   - Run several cases in one tab: Back, Forward, refresh.
   - Use the phone size.
   - Answer with the story's own words.
   - Screenshot every screen, the start questions included.
3. **Look at every changed page by eye** before saying anything works. The words on a page passing a rule is not enough.
4. **Fix the cause in the shared piece, never one screen.** One record, one reader, one save route, one loader:
   - no new copy of a fact;
   - no new reader;
   - the guards (`test:one-loader`, `test:one-save-route`, `test:tab-copy`, `test:one-writer`, `test:case-file-guard`) fail CI on any new one.
5. **Legal text from the saved official text only:**
   - word for word;
   - second-agent checked;
   - shown to the owner before it goes live;
   - a gap is listed, never filled from memory.
6. **Before every push:**
   - run every suite that reads a changed file, with no limit;
   - run tsc;
   - write regex code with the Edit tool only (the shell turns `\b` into a backspace).
7. **Small pull requests:**
   - each under about 400 lines outside tests;
   - main always deployable;
   - the owner merges.
8. **No new features, no side work.** Anything found that is not on this plan goes on a list.
9. **Report plainly.** Label every claim PROVEN, with the run and screenshot, or NOT PROVEN. Never "green and ready" on a partial run.
10. **Every half day,** a short report to the owner: done, proven, next, blocked.

## The work, by stream

Three streams run at once, each in its own worktree and branch, so they do not collide. I run the core stream, check the others' work by eye, and merge it in order.

### Stream 1: the core, one reading into one record (me)

| # | Piece | Proven by |
|---|---|---|
| 1a | #643, cause A: a started case gets its step (with L1 and L2, if the owner does not stop them) | stories 11 and 21 green; all 25 green; pages by eye |
| 1b | **The reader:** the AI reads the story into the fact record (`factRecord.ts`). Each fact carries the person's own words, checked word for word by code (`caseReader.ts` `isQuote`). Saved through `POST /api/cases/facts` with source "story" and the quote. Names stay hidden from the AI as labels and are restored after. | three runs of each story give the same facts; no fact without a real quote |
| 1c | **Page 1 asks only the empty facts** of this kind of case. A story fact shows as "From your story" with Change. Answers go into the record. | no stated fact asked cold, in any story, in any run |
| 1d | **Page 2 and the case page read only the record**, with one fixed label per fact. The other party comes from the parties record, by name, never a relation word or a scrap. | a new live rule: every story names its other party on both pages; every value sits under its own label |
| 1e | **One stage for every page** (cause A2). The case page's stage comes from the same facts and is worked out again as the days pass. | stories 5 and 17: the case page and the next step agree |
| 1f | **The switch on, then delete** the old readers, the scattered copies and the copy-ranking merge | all checks green after the deletion |

### Stream 2: the law shown to the person (an agent, under rule 5; checked by me and a second agent)

1. **The defendant's claim (Form 10A).** The broken sentence is rebuilt from r. 10.01's own words, with "later only with the court's permission".
2. **The plaintiff's answer to a defendant's claim** is a defence: **$77**, O. Reg. 332/16 s. 1 (2) item 5 (owner's decision 1). "Check with the court" stays only for whether the $50,000 limit applies.
3. **"What the other side may raise"** is removed from the page of the person suing while STRATEGY is off (decision 2).
4. **Story 6** follows decision 3: r. 6.01 (1) to (3); ask the court office; no "no moving fee"; Form 15A not the only step; never Form 9A.
5. **Sources:**
   - only public links, each with its checked date;
   - every decision quoted is listed;
   - no internal file paths.
6. **Guidance by side and stage:**
   - no defendant's procedure on the page of the person suing;
   - no "court office named at the top of the claim" before a claim exists;
   - no off-topic law (Construction Act liens, Consumer Protection Act warranty);
   - "Serve within six months" is not under a defendant's claim unless the rule's text says so.
7. **Deadline start dates** (review H): each checked against the rule's own text. A wrong one is fixed. One the rule does not settle is listed for the owner.

### Stream 3: the screen (an agent; checked by me by eye)

All from the 3 Dec review, section I:
- **Page 1:**
  - one Continue button on the first-use notice;
  - "Still needed" punctuation ("?." and "?;");
  - links run together;
  - "I'm not sure" leaves a blank drop-down;
  - "Show me my case" can be pressed while own-claim questions are empty;
  - the phone's cut-off province box and drop-downs.
- **Page 2 and the case page:**
  - "Which one it is is not recorded yet";
  - one amount format, with cents only when there are cents;
  - one date format;
  - the empty band above "Your case, together";
  - the stray "General legal information · General official forms catalogue" line;
  - "no entry for your situation" above a law section that is filled in;
  - page 2's length on a phone.
- **The tenancy strip:** "suing in Small Claims" shown above the Landlord and Tenant Board notice.

### Stream 4: the tests that catch all of this (me, alongside stream 1)

- **Screenshots:** the start questions are screenshotted.
- **Answers:** the run answers every stated fact with the story's own words.
- **New live rules:**
  - the other party is named on page 2 and the case page;
  - no relation word or scrap is shown as a value;
  - the stage agrees across pages and with today's date;
  - one label per fact across runs;
  - a started case always gets a step;
  - sources are public links with dates;
  - no stated fact is asked cold.
- **The three-run consistency check.**
- **The review by eye** of every page (the 3 Dec method: slice, read every piece, check the findings), run at the end of each day.

## The two days

**Day 1:**
- #643 finished and merged.
- Streams 2 and 3 open their PRs.
- 1b, the reader, live with the three-run check.
- 1c, page 1.
- Stream 4's new rules in the live run.
- Evening: a full live run and a review by eye.
- A report to the owner.

**Day 2:**
- 1d, page 2 and the case page, from the record only.
- 1e, one stage.
- 1f, the switch on and the deletion.
- Streams 2 and 3 merged.
- Then repeat until the finish line holds: full live run times three, phone, chains, other courts, the review by eye of every page, fix what it finds.
- A final report with the evidence.

**What can block it:**
- **A library gap** the owner must approve. Listed at once; the step shows the honest gap line until then.
- **An owner decision.** Asked once, with the choices.
- **Vercel's daily build limit.** The `[vercel build]` commit and spacing out pushes.

Each is reported the moment it happens, not at the end.

## Progress (3 Dec 2026, evening)

| Piece | PR | State |
|---|---|---|
| 1a: a started case gets its step, with L1 and L2 | #643 | PROVEN on preview 7665b73f: 24 of 25 stories; the one fail was story 21's key reading the new r. 11.01 (1) line as an instruction. Key narrowed and tested both ways; stories 11 and 21 rerun 2 of 2. L1 (story 21) and L2 (story 11) cards checked by eye. CI running. |
| 1b/1d: only checked facts, each under its own label; case page lists the record; page 2 names the other party | #644 | Causes traced by running the readers on all 25 stories. Suites pass. Live run on its preview running. Changes the owner's rule (r): see the PR. |
| Stream 2: the law shown to the person | #645 | Suites pass. Second-agent quote check running. Needs the owner's review before it goes live. |
| Stream 3: the screen | #646 | 14 items; 12 fully, 2 partly. Suites pass. Live run and review by eye to come. |

Merge order: #643, #644, #645, #646 (each rebased on the last).

## Progress (4 Dec 2026, early)

- **#643 MERGED** (owner's instruction): CI 38/38; live 24/25 then 2/2 after the key fix; L1 and L2 cards checked by eye. The merge note names the quote check (caseReader.ts :109-113, :119-120, :136-138; caseReaderModel.ts :80-97).
- **#644** (one reading for every page; other side by label; the defendant's own side): live on 28636cf7, 24/25 with rule (y) added; the run itself was fixed to press Yes on the offered name as a person does (104 rows of (y) were the run's fault, not the site's). Stories 8 and 8b pass with (y) limited to a confirmed name. Story 17 checked by eye: Sam Testlender and "The facts you disagree with" on page 2 and the case page. Open: story 15's "I emailed reminders" read as evidence in one run and not another (three-run check).
- **#645**: owner's three decisions done (motion sentence hidden; "also" sentence gone, r. 6.01 (2), (3) on the card; decision dates are court-site save dates or none, test:decision-saves, monthly report). New line for the owner's approval: r. 15.01 (1) behind Form 15A on story 6.
- **#646**: the "Still needed" note repeated every question (rule (o)); now short labels. Desktop 25/25, 0 failing. Phone: a chosen drop-down showed twice; now shown once in full with Change.
- All three merged with main after #643; live runs on the new previews running.

## Progress, 3 Dec 2026 late evening (CI and the first live run of the merged branches)

- #644 live run on c72229bc (with #643): 257 pages, 1 FAIL (story 11, next step after a reload). Cause found and fixed
  (622775f0): page 2's address carries the intake, not the case, so a reload read the story again with the AI; that
  reading found no step and the card lost its details. The reading is now stored with its intake revision and reused.
  test:case-reader guards it (fails on the old page).
- #644 CI: test:one-decider (the story-first storyReading export; now storyReadOf(record), the one reading); ask-once
  sc-chrome3-s1-fall ($5,000 + $450 + $18.45 asked again: the reading's checked total was no longer read; now held in
  readStated, quoted in the story's sentence; test:reading-stated 13, fails with the fix off); intake-review-polish (a
  read during navigation, test only). Fixed in 37cac83e.
- #645 CI: test:published-library (the release hash after the owner's two removed sentences). Hash and note recorded
  (8be4374a), -- needs review.
- #646 CI: test:presumed-limitation pinned the old date words; now built with formatLongDate (e730493e).
- Vercel refused previews for a while (free plan build limit); building again now.
- Found, not fixed (stream 1e, one stage for every page): story 11's summary shows "Where the case is: Not known yet"
  though page 2 read "noted in default" from the story: the case reader's step is not held as the record's stage.
- Live runs running one at a time: #644 (37cac83e), #645, #646 desktop and phone; then #644 again on 622775f0.

## Progress, 4 Dec 2026 early morning (#644: every live page clean, desktop and phone)

- #644 at d9184efc: full live run, desktop 264 pages 0 FAIL, phone 258 pages 0 FAIL (25 of 25 stories each).
- Causes found and fixed on the way, each with a check that fails on the old code:
  - story 11: the AI case reader named "noted in default" 5 in 5, then 0 in 4, then 2 in 4 on the same input; page 2 now
    falls back to the step the story names in words (stepAndQuoteNamedInStory). The run records each case-reader answer.
  - story 11 after a reload: page 2 read the story again with the AI; the stored reading is reused (storedPictureFor).
  - story 9: a sentence inside a longer line showed twice; the lines join (togetherBySentence).
  - story 15: "I emailed reminders" asked as evidence though the story says it; sent messages are read as evidence
    (reversible choice: stories 1, 8, 9 also get it, joined with what they tried to settle it).
  - story 8, phone: Yes on the other side's name was lost. Traced: the focus moving into that entry folded the person's
    own entry at the press and the button moved 244 px before the release. onFocus now waits for the press
    (afterPointer); test:ui-faults checks every onFocus. (The touch-timing change of 2666596b was not this cause.)
  - the live run swallowed 17 failed presses; each now reports, and Yes is checked by what the page shows.
- Still open: the stray "Intake saved to your account." line above page 2; story 8's "What was agreed" starts
  mid-sentence; "Where the case is: Not known yet" on story 11's summary (stream 1e); four local suites failing on main
  and not in CI (case-events, case-load-restore, mount-conditions, no-stale-intake).

## 4 Dec: merging #644, #645, #646 (owner said "go")

- #644 squash-merged into main (4424f3ad) after 38/38 CI and a live run of 0 FAIL on desktop (264 pages) and phone (258 pages).
- case-workspace synced to main (319be096; tree identical to main).
- #645: main merged in (508efa03), no conflicts; test:site-map, test:no-conflict-markers and tsc pass locally; CI running. The owner's "go" covers the plan that merges #645, including the r. 15.01 (1) line behind Form 15A on story 6.
- Next: merge #645 on green, bring main into #646, merge #646 on green, then a combined phone and desktop live run on main.
- Still open: the orphan $127 fee sentence in the published answer (follow-up PR).
- 4 Dec, later: #645 merged (07cd72dd) after a rerun of ask-once shard 2 (first run: the runner's port 56022 was already in use, no test ran); 38/38.
- #646: main merged in with three conflicts, both sides kept (ResultsBlocks imports; officeBelongsIn/officeAskHowToMove from main with #646's officeNotKnown wording; SITE_MAP written part three-way merged, generated part regenerated). 12 related suites, tsc, site-map pass locally. CI 38/38. Merged (413e2dea).
- Live run on #646's preview (tree identical to main after the merge): desktop 25/25 stories, 260 pages, 0 FAIL; phone 25/25, 263 pages, 0 FAIL. Story 6 desktop page 2 and story 17 phone page 2 read by eye.
- case-workspace synced (0fcb74fa, tree identical to main).
- Seen by eye, still open: "Intake saved to your account." line above page 2; facts lines begin lowercase (story 8 agreed, story 17 disagree); story 17 "Defence period missed" under "I have been sued"; orphan "$127 notice of motion fee" sentence at the top of story 6's step card; person being sued told "where your claim arose" (step content).

## 4 Dec, evening: owner's items 1-5 (screen words)

- Owner decisions (4 Dec): item 3 wording ("Where you are: the 20 days ... have passed (counted from <date>, the day you were served)"; no date known: "more than 20 days have passed since you were served"; nothing about what to do in that line; same shape for every went-wrong stage). Items 1, 2, 4, 5 in one PR; sweep for "your claim" wording; live results and screenshots before merging.
- #647 (items 1, 2, 4, 5), ba1be3eb: live desktop 258 pages 0 FAIL, phone 268 pages 0 FAIL; every page ran the new rules (saved notice, band, capital, fee, sued), 0 FAIL; on main's screens they failed 25/76/2/14. Sweep: 1 wrong sentence on screen, 6 code places fixed, list of those left and why in the PR. Read by eye: story 6 desktop page 2, story 17 phone page 2. CI running. Not merged: owner reads first.
- #648 (item 3), f26e5db6: stage-map/timeRanOut.ts; four went-wrong links (SC r. 9.01, civil r. 18.01, lien O. Reg. 302/18 s. 2 (5), family FLR r. 10 (1)); "serve and file a defence" (r. 9.01's words) instead of the owner's "file a defence", flagged in the PR. Live run in progress.
- Needs review in both PRs: the legal wording listed in each PR body.

## 4 Dec, night: owner said go (merge #647, #648) and gave decisions 1-4

- #647 squash-merged (4d425fa1) after 38/38 CI.
- #648: main merged in (5ec542ce); rules.ts and verifyAcceptanceRules.ts conflicts, both sides kept; tsc, test:time-ran-out, test:acceptance-rules, test:site-map pass; CI running. Merge on green, then sync case-workspace, then one combined live run.
- Decision 1: "serve and file a defence" kept (owner checked r. 9.01).
- Decisions 2-4 on a follow-up branch, fix/stage-line-dates (opened as a PR once #648 is merged):
  - 2: when the counted day has not passed, "Where you are: you were served on <date>. The 20 days end on <date>." (running and went-wrong steps). test:time-ran-out: never disagrees with the engine's count, never left out (62 checks). Live rule "(stage line)": never "still running" beside a passed date, never an end date the page marks passed, every card has its line.
  - 3: docs/status/needs-review-wording.md (25 rows). The civil "If your claim is only for money or property..." sentence is our paraphrase, not a reviewed entry: hidden in the chat (libraryOwned.ts) and the civil amount note (amountNotes.ts) until approved; two sibling r. 76.02 paraphrases listed for the owner's decision.
  - 4: cause found: the story's dates arrive after the card is drawn and the step reloads; "Loading..." sat above the old card. The old card is now hidden (not removed) while it reloads. Live rule "(loading)": fails on the #648 phone capture of story 17, passes on all other pages of the four saved runs.
- #648 merged (4f705a5c) after 38/38 CI; case-workspace synced (86ec87e9, tree identical to main).
- Combined live run on main's code (#648 preview 5ec542ce, tree identical to main): desktop 263 pages, phone 269, 0 FAIL; #649's new rules on those pages: 0 FAIL.
- #649 opened (decisions 2-4). Its first live run found story 17's case page still saying "time to defend still running" beside "served November 2, 2026": fixed at the source (timeRanOut.ts stageLineWords + stepDeadlines.ts caseStageLine, used by the case page, printable case file, dashboard, overview, timeline and the AI's case facts). Live rule now reads every such line against the capture day.
- #649 at 2c154df4: live desktop 261, phone 262, 0 FAIL. Waiting for CI and the owner's read before merging.
- #649 at 2ce001e6 (case page panel takes the stage line from the page; the case file guard had flagged a dateAnswers prop): CI 38/38; live desktop 257, phone 259, 0 FAIL. Not merged: waiting for the owner's read.
