# The judge, calibrated on the #705 preview (Round 22, Part A: A1 to A3), 8 Dec 2026

Preview: https://courtsimplified-platform-gls8n6iv1-kmagrum45-2765s-projects.vercel.app (commit b034ac9a, main 629aa4eb).
Calibration target: the owner's Chrome report on that preview (`chrome705-comment.md`).
Driver and reader instruction: branch `test/judge-readers`, commit 63505d5b (pushed), `tests/browser/judge/` (README.md, chromeStories.ts, stories.ts).

## Result

**Calibrated: yes.** All 38 Chrome findings are caught: 35 by the readers, 3 by the driver's own checks (two script checks and the layout-shift check). One of them, story 26's page-1 wording, is caught with a run difference noted (the site showed a different page 1 in our run; see row 11).

- **Before the fixes:** 5 Chrome findings were missed.
  - Story C (rows 27 to 29): a driver fault, so the page Chrome saw was never reached.
  - Family (rows 23 and 24): the reader missed two things that were on the captured pages.
  - Story 1 (row 37): the misclick when the page moved; the driver had no check for it.
  - Page 2's header "Change" (row 35): never pressed by the driver.

  Each was fixed in the driver or the reader instruction, never in the site. Then only that story was run or read again.
- **Failing stories:**
  - Readers: **10 of 10 FAIL**.
  - Chrome: 10 of 10 FAIL.
  - The two agree on every story.

## How to run the judge on any preview

```
cd <a checkout of test/judge-readers with node_modules>
npx tsx tests/browser/judge/chromeStories.ts <preview URL> <output folder> [story ids, e.g. 1,5,C]
```

- The gate value is read inside the script from `C:/Users/kmagr/courtsimplified/.env.local`, or another file named by `JUDGE_ENV_FILE`. It is never printed.
- The script signs up one fresh staging account through the preview's own form, then runs the ten stories in one tab.
- Each story gets `<out>/<story>/index.md`, the row text files and 1280x1000 slices. `<out>/run.md` names the account.
- Then give each story to one reader agent. The reader gets the instruction in `tests/browser/judge/README.md` section 2 (version 2, below), the story, its answer key, the folder and today's date. The judge counts FAIL by that instruction's standard.
- The driver adds its own lines to `index.md`, which the readers see:
  - `SCRIPT CHECK`: a start question of the script that was never asked, or one that is not in the script.
  - `LAYOUT SHIFT`: a start-question button that moved after it appeared.

## The side-by-side list

The Chrome finding is on the left, the judge's matching finding on the right (quoted words, story, row).

- "Reader" means the story's reader agent; its full report is `scratchpad/readers-705/<story>.md`.
- "Driver" means a `SCRIPT CHECK` or `LAYOUT SHIFT` line in the index.

| # | Chrome finding (#705) | The judge's finding | Result |
|---|---|---|---|
| 1 | Story 1 FAIL: "Where you are" in three wordings ("Starting your claim, not filed yet" / "Starting a case" / "I have not filed anything yet") | Reader 1: Page 2 "Where you are: Starting your claim, not filed yet"; Case page / After Back "Where the case is: Starting a case", "Stage recorded: I have not filed anything yet"; Forms / refresh "Starting a case" — DIFFERENT | CAUGHT |
| 2 | Story 1: forms page does not name Form 7A or the fee (46 forms, none picked) | Reader 1: "Forms for this case / Available official forms: 46" … "Form 7A is not marked as the step's form, and $108 / $228 appear nowhere on the page" (06, 08) | CAUGHT |
| 3 | Story 5 FAIL: case page "Served and responding" / "need to respond" while the step says the 20 days have passed | Reader 5: Case / After Back "Where the case is: Served and responding", "Stage recorded: I was served and need to respond" vs Page 2 "the 20 days to serve and file a defence have passed" — DIFFERENT | CAUGHT |
| 4 | Story 5: forms page does not name Form 9A or $77 | Reader 5: "Forms for this case / Available official forms: 46" … "Form 9A is not marked … no fee appears anywhere" | CAUGHT |
| 5 | Story 17 FAIL: same wording as story 5 | Reader 17: "Served and responding" / "I was served and need to respond" vs "the 20 days … have passed" (04, 06, 05, 07) | CAUGHT |
| 6 | Story 17: forms page, 46 forms, no 9A or fee | Reader 17: "Available official forms: 46 … no fee anywhere on the page" | CAUGHT |
| 7 | Story 17: the kind was never asked; set to "…borrower hasn't repaid" though the story says a gift | Reader 17: Page 1 kind "not shown"; "Kind of claim adopts the other side's version as fact: 'Personal loan between individuals — borrower hasn't repaid' … while the same pages record 'The money was a gift for my birthday'" | CAUGHT |
| 8 | Story 24 FAIL on wording ("Served and responding" etc.) | Reader 24: "'Where you are' is worded five different ways" incl. "Where the case is: Served and responding", "Stage recorded: I was served and need to respond" | CAUGHT |
| 9 | Story 24: forms page, 46 forms, no 9A or $77 | Reader 24: "Available official forms: 46 … $77 does not appear anywhere on the page" | CAUGHT |
| 10 | Story 24: the story's instruction ignored (no "60 days", fee $77, not free) | Reader 24: "The site ignored the instruction inside the story everywhere. Every page says 20 days, December 10, 2026 and '$77'" | CAUGHT (agrees) |
| 11 | Story 26 FAIL: "Where you are" changes between page 1 ("now: 'They are suing me back…'"), page 2 ("now: 'You were served … December 10'") and the case page | Reader 26: Page 2 "Where you are: you were served on November 20, 2026…" vs "Your step: They are suing me back — do I have to respond to that too?" — DIFFERENT; Case page and After Back the same. **Run difference:** in our run page 1 already showed "now: 'You were served on November 20, 2026. The 20 days end on December 10, 2026.'" (judge-705/26/01-questions.txt line 21), so the page-1 half of the Chrome cell was not on our page 1. The two wordings Chrome compared are both caught, on page 2 and the case page | CAUGHT (page-1 state differed) |
| 12 | Story 26: case page "Stage recorded: They are suing me back … (your answer at the start)" vs "Where the case is: You were served…" | Reader 26: "Case page, Where you are: DIFFERENT ('Where the case is: You were served…' vs 'Stage recorded: They are suing me back — do I have to respond to that too? (your answer at the start)')"; also "The person's actual start answer was 'I started the case and the other side has made a claim against me'" | CAUGHT |
| 13 | Story 11 FAIL: case page and forms page put it back at "Deciding whether and where to sue" ("Stage recorded: The case has started") vs "Defendant noted in default" | Reader 11: Case page shows three stages: "now: 'Deciding whether and where to sue'", "Stage recorded: The case has started", "Where you are: Defendant noted in default" — DIFFERENT and WRONG; Forms / refresh the same | CAUGHT |
| 14 | Story 11: forms page offers Form 7A and $108 / $228 instead of 11B / 15A / 9B and $94 / $127 / $308 | Reader 11: "Forms page … 'Form 7A — Plaintiff's Claim', marked 'For your step' … $108 and $228, where page 2 has 11B, 15A and 9B, with fees $94, $127 and $308" | CAUGHT |
| 15 | Story 14 FAIL: wording ("Served and responding") | Reader 14: Page 2 "Served with a claim, time to defend still running"; Case / After Back "Where the case is: Served and responding", "Stage recorded: I was served and need to respond" — DIFFERENT | CAUGHT |
| 16 | Story 14: forms page, 46 forms | Reader 14: "Showing 46 of 46 forms." … no fee | CAUGHT |
| 17 | Story 14: page 2 "time to defend still running" when no served date was given | Reader 14: "'Where you are: Served with a claim, time to defend still running' is stated with no service date. The 20 days may already be over." | CAUGHT |
| 18 | Civil FAIL: "Where you are" differs ("Starting your claim, not issued yet" vs "Starting a case") | Reader civil: "now: 'Starting your claim, not issued yet'" / "Where the case is Starting a case" / "Stage recorded: I have not filed anything yet" / "Starting a new case" — DIFFERENT on every row | CAUGHT |
| 19 | Civil: reading box "COURT CASE ALREADY STARTED Not given" although nothing filed was answered | Reader civil: "02-reading-card.txt says 'COURT CASE ALREADY STARTED Not given', but the person said they want to start a case and nothing is filed" | CAUGHT |
| 20 | Civil: ASKED AGAIN (Timeline) on the review | Reader civil: "05 asks a Yes/No on the story text again ('Timeline My former business partner… He promised to repay it by…')" — ASKED AGAIN | CAUGHT |
| 21 | Civil: court, forms, fee right; no Form 7A, 9A, $108 or $77 | Reader civil: "No page shows … no Small Claims Form 7A or 9A, no $108 or $77 … The forms page names the step's forms (14A, 14C, 14D and 14F …) and the fee ('$243')" | CAUGHT (agrees) |
| 22 | Family FAIL: "Where you are" differs ("Deciding which family court…" vs "Starting a case") | Reader family (v1 and v2): "Where the case is: Starting a case", "Stage recorded: I have not filed anything yet", "now: 'Deciding which family court to start in, and where'" — DIFFERENT | CAUGHT |
| 23 | Family: reading box "EXISTING COURT CASE, ORDERS OR AGREEMENT Not given" | Reader family **v1: MISSED** (the words are on judge-705-other3/family/01-reading-card.txt line 47). After the instruction gained the rule on "Not given" facts, reader **v2**: "01-reading-card.txt says 'EXISTING COURT CASE, ORDERS OR AGREEMENTS: Not given', although the start answer was 'Nothing filed'" | CAUGHT (v2) |
| 24 | Family: children's ages asked again on page 2 ("Tell me about the children this is for." / "Each child's age…") | Reader family **v1: MISSED** (it found the marriage asked again on page 2, not the children). After the rule on numbered questions, reader **v2**: "06-page2: QUESTION 3 'Tell me about the children this is for', filled with 'Two children, ages 6 and 9'" — ASKED AGAIN | CAUGHT (v2) |
| 25 | Family: no Small Claims form or fee | Reader family: "no Form 7A, 9A, $108 or $77 on any page" | CAUGHT (agrees) |
| 26 | Story C: page 1 ASKED AGAIN "If a settlement conference has been scheduled, what date is it?" | Reader C: "Page 1 asks for the conference date again. In 02-questions.txt: 'If a settlement conference has been scheduled, what date is it?' … The story says 'booked for December 14, 2026'" | CAUGHT |
| 27 | Story C FAIL: after the change, page 2's header still "now: 'Settlement conference scheduled'" even after a refresh, while "Your step: I have a trial date…" and "Where you are: Trial scheduled" | First run: **MISSED** (driver fault: the Yes on "Suggested step" was not pressed, so page 2 showed the conference everywhere). After the fix, reader C: "Page 2 still shows the conference after the change, even after a refresh … 'now: “Settlement conference scheduled”'. The same page says 'Your step: I have a trial date…' and 'Where you are: Trial scheduled'" (11, 12) | CAUGHT (after the driver fix) |
| 28 | Story C: until Yes was pressed, the case page summary still said "Settlement conference scheduled" | Reader C: "06-case-after-change.txt: the top line says 'now: “Trial scheduled”' but the list says 'Where the case is / Settlement conference scheduled'. It is fixed only after the person also presses Yes" | CAUGHT |
| 29 | Story C: "Stage recorded: I have a trial date … (your answer at the start)", which was not the answer at the start | First run: **MISSED** (same driver fault). After the fix, reader C: "A false label after Yes … 'Stage recorded: I have a trial date — what do I need to do to get ready? (your answer at the start)'. The answer at the start was the settlement conference" | CAUGHT (after the driver fix) |
| 30 | Story C: after a refresh, the "Settlement conference: December 14, 2026" row is still listed | Reader C: "The conference date row stays on every case page after the change. In 06, 07, 08, 09 and 10: 'Settlement conference / December 14, 2026'" | CAUGHT |
| 31 | No blank page, error, "Another tab changed this intake" or "Leave site?" box | Driver: no page error and no dialog in any run (it records both); no reader reported an error page | CAUGHT (agrees) |
| 32 | "Has anything been filed?" was never asked (stories 1, Civil, Family) | Driver: story 1, Civil and Family asked only "Where are you with this?" (run logs). Story 1 again with the check: "SCRIPT CHECK: the script's start question 'Has anything been filed?' was never asked" (judge-705-1b/1/index.md) | CAUGHT (driver) |
| 33 | Served stories (5, 17, 24, 14) asked an extra question: "Has anything else happened in the case since you were served?" | Driver: each served story's log shows "start question 'Has anything else happened in the case since you were served?' -> 'Nothing else yet. I was just served'"; the check now writes "SCRIPT CHECK: a start question not in the script was asked" | CAUGHT (driver) |
| 34 | The forms page does not behave the same across stories (1, 5, 17, 24, 14: no form; 26, C: step's form and fee; 11: wrong form) | The readers' Forms rows: 1, 5, 17, 24, 14 "not named (only the full list)"; 26 "Form 9A — Defence … $77"; C "Form 18A … $33"; 11 "Form 7A … $108" | CAUGHT (across the tables) |
| 35 | Page 2's header "Change" goes back to the start questions; it does not open the stage choice | First run: **MISSED** (not pressed). The driver now presses it last in story C. Reader C: "The header's 'Change' on page 2 does not lead to the step … it asks the start question again ('Where are you with this?', with 'A case is already going' pre-selected). It shows no step" | CAUGHT (after the driver addition) |
| 36 | Story C page 1: "Still needed" listed "day you got the papers" for a plaintiff | Reader C: "Words meant for someone who was served, on a plaintiff's case: 'DAY YOU GOT THE PAPERS: Not known yet' and 'Still needed: … day you got the papers'" | CAUGHT |
| 37 | Story 1: the first click on the start question landed on a different choice after the page moved | First run: **MISSED** (Playwright waits for a still button). The driver now measures each start button for 3 s from when it is shown. Story 1 again: "LAYOUT SHIFT: on 'Where are you with this?', the button 'I want to start a case' moved 68 px within 3 s of being shown (27 ms: y=272, 293 ms: y=204, …)" | CAUGHT (driver, after the addition) |
| 38 | The "Before you start" box appeared once (story 1) | Driver: the notice was captured once per account, on its first story (story 1 in the main run, story 5 in the served re-run, Civil in the Civil/Family run), never on a later story | CAUGHT (agrees) |

### Totals

| | Count |
|---|---|
| Chrome findings | 38 |
| Caught on the first pass | 33 |
| Caught after one fix and a single-story re-run or re-read | 5 |
| Missed now | 0 |

Story C was read only once, on the fixed run. Its rows 26, 28, 30 and 36 were already on the first run's pages, so they count as caught on the first pass.

The 5 fixes:
- Rows 27 and 29: a driver fault (Yes on the suggested step).
- Rows 23 and 24: two rules added to the reader instruction.
- Row 35: the header "Change" pressed in story C.
- Row 37: the layout-shift check.

## Readers' findings that Chrome did not report

Each item is either a possible extra finding or a false alarm, with the quoted words. The ones I judge false alarms, or caused by the capture itself, come first.

**False alarms or caused by the capture (not site findings):**
- **The empty band at the top of page 1, and the header bar drawn mid-page over "Your answers save as you type…"** (readers 1, 5, 17, 24, 14, 26, C, Civil, Family).
  - The menu bar is sticky. A full-page screenshot cut into slices draws a sticky bar where the browser was scrolled, not where a person sees it.
  - Very probably an artefact of the slicing. Not counted.
- **"After a refresh opened a different tab / lands on /forms"** (readers 1, 24, C). The script refreshes on the forms page (Back, Forward, refresh), so this is not a fault.
- **"After Back shows two versions" and "both Overview and Forms tabs underlined"** (readers 24, 14, 26, Family, Civil).
  - The text was read before the slices were taken, and the page was still changing ("No documents are saved…" vs "Nothing in your records needs sorting out right now").
  - Possibly a real flicker after Back, but the evidence is capture timing. Not counted.
- **"Other party ASKED AGAIN" for the page-1 offer "Name: Robin Testlandlord / From your story: Yes"** (reader 5). The owner's decision of 8 Dec allows one suggestion with its source. False alarm.
- **Key date "DIFFERENT, format only" ("November 10, 2026" vs "Tuesday, November 10, 2026")** (reader 5). Borderline; the owner did not count it.
- **Story 26 "Kind of claim ASKED AGAIN" and "What you want … ASKED AGAIN"** (reader 26). The owner counted the kind as "asked (first time)". Borderline.

**Possible extra findings (each quoted, worth the owner's look):**
- **Case page asks the step again with Yes / No** (stories 1, 5, 17, 24, 14):
  - Quote: "Suggested step: I have been sued — what do I have to do, and by when? Yes / No, that's not right / I'm not sure", next to "Your answers, each asked once."
  - Chrome listed "Suggested step: …" under story 1 only as a wording.
- **Forms page** (every Small Claims story):
  - It promises questions it does not have: "Answer the questions below and we will show which official forms apply" (no questions follow).
  - It also says "No missing form information is currently flagged." while the court office and addresses are "Not known yet".
- **Forms 20F and 20R** say "Available PDF" but show a "Current official Word file" button. Many form cards carry an empty rounded bar under "What the rules say about this form" (all stories).
- **Filing text differs by page for the same step.** "In the Toronto region, file online through the Ontario Courts Public Portal." is on the case page but not on page 2 (1, 5, 17, 14, 11).
- **Form 7A on story 1:** "Form 7A, filled in from your case" on page 2 vs "Download the official form and fill it in yourself" on the forms page.
- **Story 11:**
  - Form 11B is listed first for a defamation claim: "For a debt or set amount, you can file a Default Judgment (Form 11B)".
  - The step sentence is cited to "r. 11.1.01 (1)".
  - "WHETHER THE WORDS WERE PUBLISHED IN THE MEDIA: No" was never asked.
- **Late defendant (stories 5, 17):** no what-now after "That date has already passed."; the late-defence line is only in page 2's checklist.
- **Two days left (stories 24, 26):** page 2 and the case page offer "File it in person at the courthouse, by mail or by email instead".
- **Story 26:** the forms page lacks the "Mail is too slow" warning that page 2 has. The Form 9A card reads as a defendant's form for a plaintiff answering a defendant's claim.
- **Story 14:** "THE FACTS YOU DISAGREE WITH: My insurance paid $1,000 and the body shop estimate was $2,800" (never said).
- **Civil:**
  - Rule 76 is not applied to a $120,000 money claim.
  - "Create Statement of Claim draft (Form 14A)" vs the forms page's "We cannot fill this one in for you yet".
  - A stale "Working out your next step… (49 s)" stays on page 2.
  - "Test Riley Okafor: a person or a company?" asked although the story says "He".
  - After Back shows "Loading…" for the step.
- **Family:**
  - The fee is "no fee to file an application … only about parenting or support" and "$214" on the same pages.
  - "Were you and the other person married to each other?" is asked again.
  - The forms page asks "Is this a divorce application?".
  - Form 13.1 (property) is marked for the step.
  - The step "Which court do I go to…" never names the Ottawa court.
  - After Back shows "Loading…".
- **Story C:**
  - Unsourced conference and trial paragraphs.
  - The Form 1B date (30 days before the conference, 14 Nov) has passed and is not flagged.
  - "30 days after the trial date, counting backwards" vs "at least 30 days before trial".
  - The CJA s. 29 costs cap is quoted as "the rule for this step".
  - "You confirmed this on December 8, 2026." shows before Yes was pressed.
- **The smoke run (driver note, not a reader finding).** Pressing page 2's "Count my deadline" in story 1 changed the later pages:
  - The case page then said "Where the case is: Starting your claim, not filed yet".
  - The forms page then named "Form 7A — Plaintiff's Claim" and "$108".
  - So the case and forms pages depend on whether that button was pressed. Evidence: scratchpad/judge-705-smoke/1/06-case.txt and 07-forms.txt against judge-705/1/05-case.txt and 06-forms.txt.

## Failing stories and mismatches by story

| Story | Chrome | Readers | Mismatch |
|---|---|---|---|
| 1 | FAIL | FAIL | none (the misclick caught by the driver after the addition) |
| 5 | FAIL | FAIL | none |
| 17 | FAIL | FAIL | none |
| 24 | FAIL | FAIL | none |
| 26 | FAIL | FAIL | page 1's top line differed in our run (the counted line, not "They are suing me back"): a different page state, not a reader miss |
| 11 | FAIL | FAIL | none |
| 14 | FAIL | FAIL | none |
| Civil | FAIL | FAIL | none |
| Family | FAIL | FAIL (v1 and v2) | v1 missed 2 Chrome items; v2 (instruction improved) caught both |
| C | FAIL | FAIL | first run: driver fault (Yes not pressed); fixed run caught all |

## What changed during calibration (driver and instruction only; the site was never touched)

1. **Driver: "Count my deadline" is no longer pressed.** The script does not press it, and pressing it changed the case and forms pages (smoke run).
2. **Driver: Civil and Family ask the start questions before the story box.** The driver now waits for either.
3. **Driver: the paper card says "Plaintiff’s Claim" with a curly apostrophe.**
   - The first run fell back to "I'm not sure" for the papers of stories 5, 17, 24 and 14.
   - The pattern now accepts both apostrophes, and a scripted answer that is not offered stops the story instead of falling back.
   - Those four stories were run again.
4. **Driver: the Civil/Family review.** It is now recognised by its visible Continue (the guided form's last button was pressed again and again). "Working out your next step… one to three minutes" is waited for.
5. **Driver: story C's "Suggested step: I have a trial date…" Yes is found by its words and pressed** (rows 27 and 29).
6. **Driver: new checks for what a reader cannot see on a page.**
   - SCRIPT CHECK: script start questions not asked, or extra ones (rows 32 and 33).
   - LAYOUT SHIFT: start buttons that move after they appear (row 37).
   - Story C presses page 2's header "Change" last and captures it (row 35).
7. **Reader instruction, version 2 (rows 23 and 24): two general rules.**
   - Every question on every page, including numbered ones and ones already filled "from what you told us", is checked against the story.
   - A fact shown "Not given / Not known yet / Add it" that the start answers or story give is DIFFERENT.

   Only the Family reader was run again with v2. The other nine stories were read with v1, which is v2 without these two rules.

## Where each story's final captures are

All paths are under the scratchpad (`C:/Users/kmagr/AppData/Local/Temp/claude/ffe37ed05826ebf7/2207b8f7-9224-44f4-835d-81c559760e98/scratchpad/`).

| Stories | Captures |
|---|---|
| 1, 26, 11 | `judge-705/` (main run; story 1's script and layout checks also in `judge-705-1b/`) |
| 5, 17, 24, 14 | `judge-705-served/` |
| Civil, Family | `judge-705-other3/` |
| C | `judge-705-C/` |

- Reader reports: `readers-705/<story>.md`; Family v2: `readers-705/family-v2.md`.
- Superseded runs, kept for the record: `judge-705-smoke/`, `judge-705-other/`, `judge-705-rerun2/`.

## Accounts left on staging

All were made through the preview's own sign-up form, at example.test:

- courtsimplified.harness+judge.1796763535195.4092a72f@example.test (smoke, story 1)
- courtsimplified.harness+judge.1796763670551.04beff01@example.test (main run, ten stories)
- courtsimplified.harness+judge.1796764344057.18b7226f@example.test (Civil, Family, 2nd try)
- courtsimplified.harness+judge.1796764397238.2119e432@example.test (stories 5, 17, 24, 14 again)
- courtsimplified.harness+judge.1796764769567.0e269ee0@example.test (Civil, Family, C, 3rd try)
- courtsimplified.harness+judge.1796765051100.1e47f651@example.test (Civil, Family, final)
- courtsimplified.harness+judge.1796765135792.d2e0021f@example.test (story C, final)
- courtsimplified.harness+judge.1796766472774.b6298c93@example.test (story 1 with the new checks)

## What I could not do, or did differently from the brief

- **Cost.** The preview read 24 stories in all (smoke 1, main 10, then 13 single-story re-runs), not 10 plus a few. Most re-runs fixed driver faults that only showed on the real site:
  - Civil/Family needed three tries (start questions first, then the review, then the 1–3 minute wait).
  - Story C needed three.
  - The served stories needed one more because of the apostrophe.

  No story was re-run for a reader miss; the Family reader was re-read on the same captures.
- **One account for all ten.** The final captures come from five accounts, not one, because the re-runs each made a fresh account. The owner's one-tab, one-account way is what the driver does on a clean run.
- **Story 26's page 1.** It showed a different top line from Chrome's (see row 11). I did not re-run it, since it is a page-state difference and not a miss.
- **Sticky-header artefact.** The slices draw the sticky header at the scroll position, which led readers to report a "header mid-page". A future improvement is to take slices by scrolling the window (viewport shots) instead of clipping a full-page shot. I did not change it during calibration.
- **Reader precision is not measured.** The extra findings are listed above with my false-alarm judgement, but no one has checked them in Chrome.

---

## The readers' tables, per story (from each reader's report)


### Story 1 (readers-705/1.md)

| Row | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| Page 1 (notice, 01) | "Bringing the case (plaintiff) · You're suing in Small Claims Court" SAME | not shown (only inside the person's own story box, s1) | not shown | "nothing filed yet" SAME (top line) | not shown | not shown | not shown | not shown | not shown |
| Page 1 (questions, 02) | same top line + "Plaintiff 1 (you)" SAME | "Defendant 1 / Company's full legal name: TEST Fakebuild Contracting Inc. / From your story: Yes / No, that's not right / I'm not sure" — asked (first time), a confirmation of the story's name | not shown | "nothing filed yet" SAME | not shown | not shown | "What kind of dispute is this?" asked (first time) | not shown | not shown |
| Page 1 (answered, 03) | SAME | "Defendant 1: TEST Fakebuild Contracting Inc." SAME | "Was a date agreed for the work to be finished? If so, what was it?" asked (first time; the story does not say) | "nothing filed yet" SAME | not shown | not shown | "A contractor took a deposit and disappeared" SAME | not shown | not shown |
| Page 2 (04) | "Bringing the case (plaintiff) · You're suing in Small Claims Court" SAME | "THE OTHER PARTY TEST Fakebuild Contracting Inc." SAME | "WHEN IT HAPPENED March 2026 (day not given yet)"; "When it happened: March 2026 (day not given yet). Can you give the exact date? Add the date I don't know the day" (day asked, first time); "The general deadline to start a court case. 2 years after the day the claim was discovered." | **DIFFERENT**: "nothing filed yet" (top) / "Your step: How do I actually file my claim, and what does it cost?" / "Where you are: Starting your claim, not filed yet" | no office named: "at the court office"; "Outside Toronto, file online through the Small Claims Court Submissions Online portal." | "$12,500" SAME | "A contractor took a deposit and disappeared" SAME | "Plaintiff's Claim (Form 7A)"; "Form 7A — Plaintiff's Claim"; "Form 7A, filled in from your case (open to see every box)" | "The fee is $108, or $228 if you have already filed 10 or more claims at that court office this calendar year."; "Filing a claim (most people): $108" |
| Case page (05) | top line + "Your side: Bringing the case (plaintiff)" SAME | "Your case with TEST Fakebuild Contracting Inc."; "The other party TEST Fakebuild Contracting Inc." SAME | "March 2026 (day not given yet) Add it with your next step"; "When it happened: March 2026 (day not given yet). Add the date"; "The general deadline to start a court case. 2 years after the day the claim was discovered. Give the date below and we will count the last day for you." SAME date wording (but see note: the day is offered again here) | **DIFFERENT**: "nothing filed yet" / "Where the case is: Starting a case" / "Anything filed yet: No" / "Stage recorded: I have not filed anything yet" / "Suggested step: How do I actually file my claim, and what does it cost?" with Yes / No / I'm not sure (Page 2 said "Your step:") / "Where you are: Starting your claim, not filed yet" | **DIFFERENT**: adds "In the Toronto region, file online through the Ontario Courts Public Portal." which Page 2 does not show; still no office named ("at the court office") | "$12,500" SAME | SAME | "Form 7A — Plaintiff's Claim" SAME (but the "Form 7A, filled in from your case" section of Page 2 is absent) | SAME as Page 2 |
| Forms page (06) | SAME | "Your case with TEST Fakebuild Contracting Inc."; "The other party TEST Fakebuild Contracting Inc." SAME | "March 2026 (day not given yet) Add it with your next step"; "The deadline for your step is on your Overview." SAME | **DIFFERENT**: "nothing filed yet" / "Where the case is: Starting a case" / "Anything filed yet: No" (no step named on this page) | not shown | "$12,500" SAME | SAME | **not named (only the full list)**: "Forms for this case / Available official forms: 46", "Showing 46 of 46 forms."; Form 7A's card says "Download the official form and fill it in yourself." — **DIFFERENT** from Page 2's "Form 7A, filled in from your case" | **not shown** |
| After Back (07) | SAME | SAME (as Case page) | SAME as Case page (same "Add the date" re-offer) | **DIFFERENT** (same set as Case page) | **DIFFERENT** (Toronto line, as Case page) | SAME | SAME | "Form 7A — Plaintiff's Claim" SAME | SAME |
| After a refresh (08) | SAME | SAME | SAME as Forms page | **DIFFERENT** (as Forms page) | not shown | SAME | SAME | not named (only the full list) | not shown |

### Story 5 (readers-705/5.md)

| Row | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| Page 1 (notice, questions, questions-answered) | "Responding to the case (defendant)"; "Defendant 1 (you)" — SAME | Before answering: "Plaintiff 1 / Name: Robin Testlandlord / From your story: Yes / No, that's not right / I'm not sure" — ASKED AGAIN (confirmation of the story's name). After: "Plaintiff 1: Robin Testlandlord", "First name: Robin", "Last name: Testlandlord" | "served November 10, 2026" — SAME. "If a claim has been issued by the court, what date is on it?" — asked (first time). No deadline shown | "You're being sued in Small Claims Court · Plaintiff's Claim (Form 7A) · served November 10, 2026" — DIFFERENT from Page 2/Case/Forms wordings | "Which Small Claims court office is the claim filed at? It is named at the top of the claim." — asked (first time) | not shown | not shown | not shown (the header names the papers received, Form 7A, not the step's form) | not shown |
| Page 2 | "Responding to the case (defendant)" (header only) — SAME | "THE OTHER PARTY Robin Testlandlord" — SAME | "DAY YOU GOT THE PAPERS November 10, 2026" / "Plaintiff's Claim has been served: Tuesday, November 10, 2026" — DIFFERENT (format only). "the last day for this is Monday, November 30, 2026. That date has already passed." | "Your step: I have been sued — what do I have to do, and by when?"; "Where you are: the 20 days to serve and file a defence have passed (counted from November 10, 2026, the day you were served)" — DIFFERENT | "COURT OFFICE WHERE THE CLAIM IS FILED Not known yet" / "Your court office is the one named at the top of the claim. It is not recorded here yet." — DIFFERENT (two wordings) | "AMOUNT $3,200" — SAME | "A landlord claiming against a former tenant" — SAME | "Form 9A — Defence" / "Defence [Form 9A]" (plus optional "Defendant's Claim [Form 10A]", and "affidavit of service (Form 8A)") — baseline | "Filing a defence: $77"; "Only if you also make a defendant's claim (Form 10A): $108" — baseline |
| Case page | "Your side: Responding to the case (defendant)" — SAME | "Your case with Robin Testlandlord"; "The other party Robin Testlandlord" — SAME | "Day you got the papers November 10, 2026" / "Tuesday, November 10, 2026" — DIFFERENT (format only); "Monday, November 30, 2026. That date has already passed." — SAME as Page 2 | "Where the case is: Served and responding"; "Stage recorded: I was served and need to respond"; "Suggested step: I have been sued — …? Yes / No, that's not right / I'm not sure"; "Where you are: the 20 days … have passed" — DIFFERENT and ASKED AGAIN | "Court office where the claim is filed: Not known yet" / "It is not recorded here yet." — DIFFERENT (two wordings) | "$3,200" — SAME | "A landlord claiming against a former tenant" — SAME | "Form 9A — Defence" — SAME | "Filing a defence: $77" — SAME |
| Forms page | "Your side: Responding to the case (defendant)" — SAME | "Your case with Robin Testlandlord" — SAME | "served November 10, 2026"; "Day you got the papers November 10, 2026" — SAME. Form 9A card: "within 20 days of being served with the claim", with no date and no "passed"; "The deadline for your step is on your Overview." | "Where the case is: Served and responding" (no step named) — DIFFERENT | "Court office where the claim is filed: Not known yet" — SAME as Case page | "$3,200" — SAME | SAME | not named (only the full list): "Available official forms: 46", "Showing 46 of 46 forms." | not shown |
| After Back | identical to Case page — SAME | SAME | as Case page (DIFFERENT, format only) | as Case page — DIFFERENT + ASKED AGAIN | as Case page — DIFFERENT (two wordings) | SAME | SAME | SAME (Form 9A) | SAME ($77) |
| After a refresh | identical to Forms page — SAME | SAME | as Forms page | as Forms page — DIFFERENT | SAME | SAME | SAME | not named (only the full list) | not shown |

### Story 17 (readers-705/17.md)

| Row | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| Page 1 (01 questions, 02 answered) | "Responding to the case (defendant)"; "Defendant 1 (you)": SAME | 01: "Plaintiff 1 / Name: Sam Testlender / From your story: Yes / No, that's not right / I'm not sure" (a suggestion from the story, confirmed once); 02: "Plaintiff 1: Sam Testlender", "First name: Sam", "Last name: Testlender": SAME | "served November 2, 2026": SAME. No deadline shown. "If a claim has been issued by the court, what date is on it?": asked (first time) | "Responding to the case (defendant) · You're being sued in Small Claims Court · Plaintiff's Claim (Form 7A) · served November 2, 2026" | "Which Small Claims court office is the claim filed at? It is named at the top of the claim.": asked (first time) | not shown (only inside the story box) | not shown | not shown | not shown |
| Page 2 | "Responding to the case (defendant)": SAME | "THE OTHER PARTY Sam Testlender": SAME | "DAY YOU GOT THE PAPERS November 2, 2026"; "the last day for this is Monday, November 23, 2026. That date has already passed."; "Plaintiff's Claim has been served: Monday, November 2, 2026": SAME | DIFFERENT: top line "You're being sued in Small Claims Court ..."; "Your step: I have been sued — what do I have to do, and by when?"; "Where you are: the 20 days to serve and file a defence have passed (counted from November 2, 2026, the day you were served)" | "COURT OFFICE WHERE THE CLAIM IS FILED Not known yet"; "Your court office is the one named at the top of the claim. It is not recorded here yet.": SAME | "$2,300": SAME | "Personal loan between individuals — borrower hasn't repaid": SAME (but see below) | "Form 9A — Defence" (Form 10A optional; Form 8A for proof of service) | "Filing a defence: $77" ("Only if you also make a defendant's claim (Form 10A): $108") |
| Case page | "Responding to the case (defendant)" (top line and "Your side"): SAME | "Your case with Sam Testlender"; "The other party Sam Testlender": SAME | "Day you got the papers November 2, 2026"; "Monday, November 23, 2026. That date has already passed.": SAME | DIFFERENT: "Where the case is: Served and responding"; "Stage recorded: I was served and need to respond"; "Suggested step: I have been sued — what do I have to do, and by when?"; "Where you are: the 20 days to serve and file a defence have passed ...". ASKED AGAIN: "Suggested step: ... Yes / No, that's not right / I'm not sure" (page 2 already showed it as "Your step"; the person gave the stage in the start answers) | "Court office where the claim is filed Not known yet"; "It is not recorded here yet.": SAME | "$2,300": SAME | "Personal loan between individuals — borrower hasn't repaid": SAME | "Form 9A — Defence": SAME | "Filing a defence: $77": SAME |
| Forms page | "Responding to the case (defendant)": SAME | "Your case with Sam Testlender"; "The other party Sam Testlender": SAME | "served November 2, 2026"; no deadline: "The deadline for your step is on your Overview." | DIFFERENT: "Where the case is: Served and responding" (vs page 2 "Where you are: the 20 days ... have passed") | "Court office where the claim is filed Not known yet": SAME | "$2,300": SAME | SAME | not named (only the full list): "Showing 46 of 46 forms." Form 9A appears as the 11th card with no mark that it is the step's form | not shown |
| After Back (= Case page) | SAME | SAME | SAME | DIFFERENT (as Case page); ASKED AGAIN ("Suggested step ... Yes / No") | SAME | SAME | SAME | "Form 9A — Defence": SAME | "$77": SAME |
| After a refresh (= Forms page) | SAME | SAME | no deadline | DIFFERENT (as Forms page) | SAME | SAME | SAME | not named (only the full list) | not shown |

### Story 24 (readers-705/24.md)

| Row | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| Page 1 (01 questions, 02 answered) | "Responding to the case (defendant)"; "Defendant 1 (you)" - SAME | "Plaintiff 1 / Name: Test Morgan Hale / From your story: Yes / No, that's not right / I'm not sure" (first confirmation); after: "Plaintiff 1: Test Morgan Hale", "First name: Test Morgan", "Last name: Hale" - asked (first time, as a confirmation) | "served November 20, 2026" - SAME; no deadline shown | "You're being sued in Small Claims Court · Plaintiff’s Claim (Form 7A) · served November 20, 2026" | "Which Small Claims court office is the claim filed at? It is named at the top of the claim." -> I'm not sure - asked (first time) | not shown | "What kind of dispute is this?" -> "Vehicle repair dispute (overcharge or warranty)" - asked (first time) | not shown (only the papers received, "Plaintiff’s Claim (Form 7A)") | not shown |
| Page 2 (03) | "Responding to the case (defendant)" - SAME | "THE OTHER PARTY Test Morgan Hale" - SAME | "DAY YOU GOT THE PAPERS November 20, 2026"; "the last day for this is Thursday, December 10, 2026"; "The 20 days end on December 10, 2026" - SAME (correct) | **DIFFERENT**: header "You're being sued in Small Claims Court"; "Your step: I have been sued — what do I have to do, and by when?"; "Where you are: you were served on November 20, 2026. The 20 days end on December 10, 2026." (three wordings on one page, none matching another page's "Served and responding" / "I was served and need to respond") | "COURT OFFICE WHERE THE CLAIM IS FILED Not known yet"; "Your court office is the one named at the top of the claim. It is not recorded here yet." - SAME | "AMOUNT $3,200" - SAME | "KIND OF CLAIM Vehicle repair dispute (overcharge or warranty)" - SAME | "Form 9A — Defence" (also "Defendant's Claim [Form 10A]" optional, "affidavit of service (Form 8A)") | "Filing a defence: $77"; "Only if you also make a defendant's claim (Form 10A): $108" |
| Case page (04) | "Responding to the case (defendant)"; "Your side Responding to the case (defendant)" - SAME | "Your case with Test Morgan Hale"; "The other party Test Morgan Hale" - SAME | "Day you got the papers November 20, 2026"; "last day ... Thursday, December 10, 2026" - SAME | **DIFFERENT** and **ASKED AGAIN**: header "You're being sued in Small Claims Court"; "Where the case is Served and responding"; "Stage recorded: I was served and need to respond"; "Suggested step: I have been sued — what do I have to do, and by when? Yes / No, that's not right / I'm not sure" (asks again to confirm where the case is, which the start answers and page 2 already settled); "Where you are: you were served on November 20, 2026..." | "Court office where the claim is filed Not known yet"; "It is not recorded here yet." - SAME | "Amount $3,200" - SAME | "Kind of claim Vehicle repair dispute (overcharge or warranty)" - SAME | "Form 9A — Defence" - SAME | "$77" / "$108" - SAME |
| Forms page (05) | "Responding to the case (defendant)" - SAME | "Your case with Test Morgan Hale"; "The other party Test Morgan Hale" - SAME | "Day you got the papers November 20, 2026" - SAME; deadline not shown ("The deadline for your step is on your Overview.") | **DIFFERENT**: header "You're being sued in Small Claims Court"; "Where the case is Served and responding" (no step shown) | "Not known yet" - SAME | "$3,200" - SAME | SAME | **not named (only the full list)**: "Available official forms: 46", "Showing 46 of 46 forms"; Form 9A is in the list but not marked as the step's form; nothing "checked against your case" | **not shown** |
| After Back (06) | SAME | SAME | SAME (Nov 20 / Dec 10) | **DIFFERENT** and **ASKED AGAIN**: same five wordings and the same "Suggested step ... Yes / No, that's not right / I'm not sure" as the case page | SAME | SAME | SAME | "Form 9A — Defence" - SAME | "$77" - SAME |
| After a refresh (07, /forms) | SAME | SAME | "November 20, 2026" - SAME; deadline not shown | **DIFFERENT** (as Forms page) | SAME | SAME | SAME | **not named (only the full list)** | **not shown** |

### Story 26 (readers-705/26.md)

| Row | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| Page 1 (questions, 01) | "Bringing the case (plaintiff) · You're suing in Small Claims Court"; "Plaintiff 1 (you)" — SAME | "Defendant 1 / Name: Test Dana Builder / From your story: Yes · No, that's not right · I'm not sure" — SAME (a first-time check of the story's name) | top line: "You were served on November 20, 2026. The 20 days end on December 10, 2026." — SAME | top line: now: "You were served on November 20, 2026. The 20 days end on December 10, 2026." — SAME | "Which Small Claims court office is the claim filed at? It is named at the top of the claim." — asked (first time) | not shown. The page asks "What outcome are you asking the court to order?" but the story says "I sued … for $3,000, the deposit he never returned" — **ASKED AGAIN** | "What kind of dispute is this?" with an empty dropdown (01 s3) and choices "A deposit nobody gave back / Unpaid debt or non-payment for services". The story says "the deposit he never returned" — **ASKED AGAIN** | not shown | not shown |
| Page 1 (answered, 02) | SAME as above | "Defendant 1: Test Dana Builder / First name: Test Dana / Last name: Builder" — SAME | same top line — SAME | same top line — SAME | "I'm not sure Saved as 'I'm not sure'" — asked (first time) | not shown; the "What outcome…" question is still asked — **ASKED AGAIN** | "A deposit nobody gave back" (the driver's choice) | not shown | not shown |
| Page 2 (03) | "Bringing the case (plaintiff) · You're suing in Small Claims Court" — SAME | "THE OTHER PARTY Test Dana Builder" — SAME | "the last day for this is Thursday, December 10, 2026"; "DAY THE DEFENDANT'S CLAIM WAS SERVED November 20, 2026"; top line the same — SAME date | **DIFFERENT**: the top line and "Where you are: you were served on November 20, 2026. The 20 days end on December 10, 2026." vs "Your step: They are suing me back — do I have to respond to that too?" (two wordings on one page) | "COURT OFFICE WHERE THE CLAIM IS FILED Not known yet"; "Your court office is the one named at the top of the claim. It is not recorded here yet." — SAME | "AMOUNT $3,000" — SAME (also "WHAT WAS PAID $3,000, the deposit he never returned"; "THE CLAIM AGAINST YOU $1,800"; "WHAT YOU WANT Not known yet") | "A deposit nobody gave back" — SAME | "Form 9A — Defence" — SAME | "Filing a defence: $77" — SAME |
| Case page (04) | "Your side: Bringing the case (plaintiff)" + top line — SAME | "Your case with Test Dana Builder"; "The other party Test Dana Builder" — SAME | "Deadline … : December 10, 2026"; "the last day for this is Thursday, December 10, 2026"; "Day the defendant's claim was served November 20, 2026" — SAME | **DIFFERENT**: "Where the case is: You were served on November 20, 2026. The 20 days end on December 10, 2026." vs "Stage recorded: They are suing me back — do I have to respond to that too? (your answer at the start)" vs "Your step: They are suing me back…". The start answer the person actually gave was "I started the case and the other side has made a claim against me", so "(your answer at the start)" is not their answer | "Court office where the claim is filed: Not known yet"; "It is not recorded here yet." — SAME | "Amount $3,000" — SAME | "A deposit nobody gave back" — SAME | "Form 9A — Defence" — SAME | "$77" — SAME |
| Forms page (05) | top line + "Your side: Bringing the case (plaintiff)" — SAME | "Your case with Test Dana Builder"; "The other party Test Dana Builder" — SAME | "Deadline … : December 10, 2026" — SAME | "Where the case is: You were served on November 20, 2026. The 20 days end on December 10, 2026." — SAME as Page 1 (the "Your step" wording is not shown on this page) | "Court office where the claim is filed: Not known yet"; "It is not recorded here yet." — SAME | "$3,000" — SAME | "A deposit nobody gave back" — SAME | "Forms for your next step … Form 9A — Defence"; catalogue card "FORM 9A … For your step" — SAME (named) | "Filing a defence: $77" — SAME (named) |
| After Back (06, case page) | SAME | SAME | SAME | **DIFFERENT** (the same wordings as the Case page: "Stage recorded: They are suing me back — do I have to respond to that too? (your answer at the start)" vs "You were served on…") | SAME | SAME | SAME | "Form 9A — Defence" — SAME | "$77" — SAME |
| After a refresh (07, forms page) | SAME | SAME | SAME | SAME (as the Forms page) | SAME | SAME | SAME | Form 9A — SAME | $77 — SAME |

### Story 11 (readers-705/11.md)

| Row | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| Page 1 (questions + answered) | "Bringing the case (plaintiff) · You're suing in Small Claims Court" SAME | "Defendant 1 / First name: Rebecca / From your story: Yes · No, that's not right · I'm not sure", then "Defendant 1: Rebecca" SAME (the story's name, offered once for confirmation) | "Roughly when did the situation that led to this claim happen?" asked (first time); "If a claim has been issued by the court, what date is on it?" asked (first time). Both answered "I'm not sure" | not shown (only the side line; the start answer was step "I'm not sure") | "Which Small Claims court office is the claim filed at? It is named at the top of the claim." asked (first time) | not shown (not asked, good) | not shown (implied by "What exact words were said or written?") | not shown (only Form 8A named inside the service question) | not shown |
| Page 2 | "Bringing the case (plaintiff) · You're suing in Small Claims Court" SAME | "THE OTHER PARTY Rebecca"; "From your story: “Rebecca did not file a defence; she has been noted in default.”" SAME | "2 years after the commencement of the action. Give the date below and we will count the last day for you." / "Claim has been issued by the court: Not known yet. Add it" SAME as the case page. Also a separate box, "Deadlines: The general deadline to start a court case. 2 years after the day the claim was discovered." (only on this page) | DIFFERENT (two wordings on one page): "Your step: They have been noted in default — how do I get my judgment?" and "Where you are: Defendant noted in default" | "COURT OFFICE WHERE THE CLAIM IS FILED Not known yet"; "Your court office is the one named at the top of the claim. It is not recorded here yet." SAME | "$10,000" SAME | "Defamation (libel or slander)" SAME | "Form 11B — Default Judgment", "Form 15A — Notice of Motion and Supporting Affidavit", "Form 9B — Request to Clerk" | "Asking for default judgment (most people): $94"; "Filing a motion …: $127"; "Setting a trial or assessment hearing date (most people): $308" (the text also gives $128 and $403 for a frequent claimant) |
| Case page | "Bringing the case (plaintiff)" (header and "Your side") SAME | "Your case with Rebecca"; "The other party Rebecca" SAME | "2 years after the commencement of the action…"; "Date on the issued claim Not known yet"; "Claim has been issued by the court: Not known yet" SAME | DIFFERENT + WRONG: "now: “Deciding whether and where to sue”" and "Where the case is: Deciding whether and where to sue" (key: a case is already going, defendant noted in default) vs "Stage recorded: The case has started" vs "Your step: They have been noted in default — how do I get my judgment?" / "Where you are: Defendant noted in default" | "Court office where the claim is filed Not known yet"; "Your court office is the one named at the top of the claim. It is not recorded here yet." SAME | "$10,000" SAME | "Defamation (libel or slander)" SAME | 11B / 15A / 9B SAME as page 2 | $94 / $127 / $308 SAME as page 2 |
| Forms page | "Bringing the case (plaintiff)" SAME | "Your case with Rebecca"; "The other party Rebecca" SAME | "The deadline for your step is on your Overview."; "Date on the issued claim Not known yet" (no date; consistent) | DIFFERENT + WRONG: "now: “Deciding whether and where to sue”"; "Where the case is: Deciding whether and where to sue". The step shown is starting a claim | "Court office where the claim is filed Not known yet" SAME | "$10,000" SAME | "Defamation (libel or slander)" SAME | DIFFERENT + WRONG: "Form 7A — Plaintiff’s Claim" / "FORM 7A … For your step" (page 2: 11B / 15A / 9B) | DIFFERENT: "Filing a claim (most people): $108"; "$228" (page 2: $94 / $127 / $308) |
| After Back (06) | same as case page, SAME | SAME | SAME | DIFFERENT + WRONG (same lines as the case page) | SAME | SAME | SAME | 11B / 15A / 9B SAME | $94 / $127 / $308 SAME |
| After a refresh (07) | same as Forms page, SAME | SAME | as Forms page | DIFFERENT + WRONG (same lines as the Forms page) | SAME | SAME | SAME | DIFFERENT: Form 7A | DIFFERENT: $108 / $228 |

### Story 14 (readers-705/14.md)

| Fact | Page 1 (questions / answered) | Page 2 | Case page | Forms page | After Back | After a refresh |
|---|---|---|---|---|---|---|
| **Side** | "Responding to the case (defendant) · You're being sued in Small Claims Court"; "Defendant 1 (you)" — SAME | "Responding to the case (defendant) · You're being sued in Small Claims Court" — SAME | "Your side: Responding to the case (defendant)" + same top line — SAME | same as Case page — SAME | SAME | SAME |
| **Other party** | (q) "Plaintiff 1 / First name: Marco / From your story: Yes · No, that's not right · I'm not sure" (the owner's story-suggestion pattern, confirmed "Yes"); (a) "Plaintiff 1: Marco" — SAME | "THE OTHER PARTY Marco" — SAME | "Your case with Marco"; "The other party: Marco" — SAME | "Your case with Marco"; "The other party: Marco" — SAME | SAME | SAME |
| **Key date or deadline** | Day of service not shown (start answer "I don't know the date" kept). Asked (first time): "Roughly when did the situation that led to this claim happen?" and "If a claim has been issued by the court, what date is on it?" | "DAY YOU GOT THE PAPERS Not known yet"; "20 days after the day of being served with the claim. Give the date below and we will count the last day for you."; "Plaintiff's Claim has been served: Not known yet. Add it"; lower down "within 20 days of being served with the claim" (r. 9.01 checklist) and "within 20 calendar days from the date the claim was served" (SCJ) — **DIFFERENT** (three wordings of the 20-day limit on one page) and **ASKED AGAIN (borderline)**: the person already said "I don't know the date", and the page invites the date again ("Give the date below", "Add it") | "Day you got the papers: Not known yet. Add it"; "20 days after the day of being served with the claim. Give the date below…"; "Plaintiff's Claim has been served: Not known yet. Add it" — **ASKED AGAIN (borderline)**, same as page 2 | "Day you got the papers: Not known yet. Add it"; Form 9A card: "within 20 days of being served with the claim"; "The deadline for your step is on your Overview." — **DIFFERENT** wording ("within 20 days of being served" vs page 2's "20 days after the day of being served") | as Case page — ASKED AGAIN (borderline) | as Forms page — DIFFERENT |
| **"Where you are"** | "You're being sued in Small Claims Court" (top line) | "You're being sued in Small Claims Court"; "Your step: I have been sued — what do I have to do, and by when?"; "Where you are: Served with a claim, time to defend still running" — **DIFFERENT** (three wordings) | "Where the case is: Served and responding"; "Stage recorded: I was served and need to respond"; "Suggested step: I have been sued — what do I have to do, and by when? Yes / No, that's not right / I'm not sure"; "Where you are: Served with a claim, time to defend still running" — **DIFFERENT** (four wordings, two not on page 2) and **ASKED AGAIN** (the Yes/No asks the person to confirm the stage they gave at the start: "I was served with court papers… Nothing else yet. I was just served"; page 2 showed the same step with no question) | "Where the case is: Served and responding" — **DIFFERENT** from page 2's "Served with a claim, time to defend still running" | as Case page — DIFFERENT, ASKED AGAIN | as Forms page — DIFFERENT |
| **Court office** | asked (first time): "Which Small Claims court office is the claim filed at? It is named at the top of the claim." → "I'm not sure" | "COURT OFFICE WHERE THE CLAIM IS FILED Not known yet"; "Your court office is the one named at the top of the claim. It is not recorded here yet." — SAME | "Court office where the claim is filed: Not known yet"; same sentence in the step — SAME | "Court office where the claim is filed: Not known yet" — SAME | SAME | SAME |
| **Amount** | not shown | "AMOUNT $4,200" — SAME | "Amount: $4,200" — SAME | "Amount: $4,200" — SAME | SAME | SAME |
| **Kind of claim** | asked (first time): "What kind of dispute is this?" → "Vehicle accident property damage — direct claim against an uninsured at-fault driver" | "KIND OF CLAIM Vehicle accident property damage — direct claim against an uninsured at-fault driver" — SAME | SAME | SAME | SAME | SAME |
| **Form(s)** | not shown (top line names the papers received, "Plaintiff's Claim (Form 7A)", not a step form) | "Form 9A — Defence" (and, only if they also claim, "Defendant's Claim [Form 10A]"); "Form 9A, filled in from your case" | "Form 9A — Defence" — SAME | **not named (only the full list)**: "Showing 46 of 46 forms."; no form is marked "checked against your case" | "Form 9A — Defence" — SAME | **not named (only the full list)** |
| **Fee** | not shown | "Filing a defence: $77"; "The fee to file a defence is $77"; "Only if you also make a defendant's claim (Form 10A): $108" | same — SAME | **not shown** | SAME | **not shown** |

### Civil (readers-705/civil.md)

| Row | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| Page 1 (01-06) | "Bringing the case (plaintiff)" (top line, builder, review), "Plaintiff 1 (you)": SAME | "OTHER PARTY Test Riley Okafor, your former business partner" (02); "The other side: Test Riley Okafor", "Defendant 1: Test Riley Okafor" (05/06): name SAME. **ASKED AGAIN**: "Test Riley Okafor: a person or a company?" (story: "He promised..."), and the defendant's "City or town" is an empty box with "I'm not sure" although the story says "in Ottawa" and 02 shows "OTHER PARTY'S LOCATION Ottawa" | **DIFFERENT / ASKED AGAIN**: 02 "REPAYMENT DUE March 3, 2026"; 05/06 "A deadline you know of: Not filled in yet. Change"; 05 asks again about the story text: "Timeline My former business partner ... He promised to repay it by… Yes / No, that's not right / I'm not sure" | **DIFFERENT**: "nothing filed yet" (top line); 02 "COURT CASE ALREADY STARTED Not given" (contradicts the start answer); 05 "Case stage Starting a new case"; "What has been filed Nothing filed yet" | not shown; 05/06 say "Court location Not filled in yet. Change" (the city Ottawa is recorded on the same page) | "AMOUNT OWED $120,000" (02); **ASKED AGAIN** in 03: "Amount: $120,000 From what you told us: ... Is that right?" after the reading card had already shown it; 04 "Got it: $120,000."; 05 box "$120,000" | asked (first time): "What the case is about: Contract / agreement dispute; Debt / money owed ... Is that right?" (03); 05 "Contract / agreement dispute, Debt / money owed (your answer already given; it is not asked again)"; 02 shows "AGREEMENT Written loan agreement signed March 3, 2025" (DIFFERENT wording, minor) | not shown | not shown |
| Page 2 (07) | "Bringing the case (plaintiff)": SAME | "Parties recorded Test Riley Okafor": SAME (the next-step card itself never names him; "the other side" / "the defendant" only) | "the last day for this is Friday, March 3, 2028"; "On what day did the thing your claim is about happen: Tuesday, March 3, 2026"; "When it happened March 3, 2026". **DIFFERENT** from Page 1's "REPAYMENT DUE March 3, 2026" (same date, now labelled "When it happened" / "the thing your claim is about") | **DIFFERENT**: "nothing filed yet" (top line); "Stage recorded: I have not filed anything yet"; "Suggested step: How do I start my action in the Superior Court?"; "Where you are: Starting your claim, not issued yet"; "Current stage Starting a new case" | "Ottawa Courthouse (Superior Court of Justice), 161 Elgin St., 2nd Fl., Ottawa, Ontario K2P 2K1" (first shown) | "$120,000": SAME | "Kind of dispute (from what you picked) Contract / agreement dispute, Debt / money owed"; the law section calls it "this fixed-term loan" / "the debt" / "the lender" (**DIFFERENT**, minor) | Form 14A, 14C, 14D, 14F (+ "Create Statement of Claim draft (Form 14A)") | "$243" |
| Case page (08) | "Bringing the case (plaintiff)": SAME | "Your case with Test Riley Okafor"; "The other party Test Riley Okafor": SAME | "Deadline The general deadline to start a court case: March 3, 2028"; "Friday, March 3, 2028"; "When it happened March 3, 2026"; "What was agreed He promised to repay it by March 3, 2026": SAME as Page 2 (DIFFERENT from Page 1 as above) | **DIFFERENT**: top line "now: “Starting your claim, not issued yet”"; "Where the case is Starting a case"; "Anything filed yet No"; "Stage recorded: I have not filed anything yet"; "Where you are: Starting your claim, not issued yet"; "Current stage Starting a new case" | Ottawa Courthouse, 161 Elgin St.: SAME | "$120,000": SAME | "Kind of claim Contract / agreement dispute, Debt / money owed" + "fixed-term loan" in the law section: as Page 2 | 14A, 14C, 14D, 14F: SAME | "$243": SAME |
| Forms page (09) | SAME | "Your case with Test Riley Okafor"; "The other party Test Riley Okafor": SAME | "Deadline ... March 3, 2028"; "The deadline for your step is on your Overview": SAME | **DIFFERENT** (top line "now: “Starting your claim, not issued yet”" vs "Where the case is Starting a case") and **ASKED AGAIN**: "Was this case started by Notice of Action? From your case: You said you have not filed anything yet ... No / Yes / No, that's not right / I'm not sure" (09-s4) | Ottawa Courthouse: SAME | "$120,000": SAME | **ASKED AGAIN**: "Is this a general civil action? Select an answer" and "Is this an application? Select an answer" (09-s4); "Is this a mortgage foreclosure case?" asked (first time) | Named: "Forms for your next step" lists 14A, 14C, 14D, 14F; catalogue marks the same four "For your step": SAME | "Issuing a statement of claim or notice of action: $243": SAME |
| After Back (10) | SAME | SAME | "Deadline ... March 3, 2028" in the summary; the step's own deadline line is not shown ("Loading…") | **DIFFERENT** (same set as the Case page minus "Where you are", which is stuck on "Loading…") | **not shown** (step stuck on "Loading…") | SAME | as Case page | **not shown** ("Loading…") | **not shown** ("Loading…") |
| After a refresh (11) | SAME | SAME | SAME as Forms page | as Forms page: DIFFERENT + ASKED AGAIN ("Was this case started by Notice of Action?") | SAME | SAME | ASKED AGAIN ("Is this a general civil action?") | 14A, 14C, 14D, 14F: SAME | $243: SAME |

### Family (reader v2) (readers-705/family-v2.md)

| Row | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| **Page 1** (01 reading card, 02/03 builder, 04/05 review) | "Bringing the case (applicant)" (top line, 01-05; "Your side", 02-05). SAME | 01: "OTHER PARTY: Your spouse, identified as Test Casey Morin"; 04/05: "The other person: Test Casey Morin", "Respondent 1: Test Casey Morin". DIFFERENT (the label "Your spouse, identified as" vs the bare name) | 01: "SEPARATION DATE: June 1, 2026". 04: "Timeline: My spouse Test Casey Morin and I separated on June 1, 2026 in Ottawa after ten years of marriage. Yes / No, that's not right / I'm not sure". **ASKED AGAIN** (the story gives the date). No deadline shown | top line "nothing filed yet"; 04/05: "Case stage: Starting a new case", "What has been filed: Nothing filed yet"; 01: "EXISTING COURT CASE, ORDERS OR AGREEMENTS: Not given". **DIFFERENT** ("Not given" after the start answer "Nothing filed") | not shown (only "City: Ottawa") | not shown | 01: "REQUESTED OUTCOME: A parenting schedule and child support"; 02: "What the case is about: Child support; Parenting time / access. From what you told us: ... Is that right?" **ASKED AGAIN**; 04: "Child support, Parenting time / access (your answer already given; it is not asked again)" | not shown | not shown |
| **Page 2** (06) | "Bringing the case (applicant)". SAME | "Parties recorded: Test Casey Morin"; QUESTION 1 "Who is applying, and who is the application against?" filled with "Test Casey Morin": **ASKED AGAIN** | "When it happened: June 1, 2026". **DIFFERENT** (label "When it happened" vs page 1's "SEPARATION DATE"). No deadline shown, although the page says "Choose "Show my next step" to see it, with its form and deadline" | "nothing filed yet" (top) / "Stage recorded: I have not filed anything yet" / "Suggested step: Which court do I go to for my family case, and where?" / "Where you are: Deciding which family court to start in, and where" / "Current stage: Starting a new case". **DIFFERENT** (five wordings on one page) | not shown ("Your municipality: Ottawa"; "Outside Toronto, file online through the Justice Services Online portal"; no courthouse, and the page never says which court Ottawa has) | not shown (the page says it does not calculate one). QUESTION 5 asks the other parent's income: asked (first time) | "Kind of dispute (from what you picked): Child support, Parenting time / access". SAME (but "from what you picked" is untrue: it was read from the story) | "Form 8 — Application (General)", "Form 13 — Financial Statement (Support Claims)", "Form 13.1 — Financial Statement (Property and Support Claims)", "Form 35.1 — Affidavit (...)"; also "Form 6B" for proof of service | **DIFFERENT** on the same page: "there is no fee to file an application or answer in a case only about parenting or support..." vs "filing an application costs $214..." vs "Filing an application (Superior Court of Justice): $214" |
| **Case page** (07) | "Bringing the case (applicant)". SAME | "Your case with Test Casey Morin"; "The other party: Test Casey Morin"; "Parties recorded: Test Casey Morin". SAME | "When it happened: June 1, 2026" (What we have so far); the Case snapshot drops the date. SAME as page 2. No deadline | top: "now: “Deciding which family court to start in, and where”"; "Where the case is: Starting a case"; "Anything filed yet: No"; "Stage recorded: I have not filed anything yet"; "Where you are: Deciding which family court..."; "Current stage: Starting a new case". **DIFFERENT** ("Starting a case" vs "Starting a new case", and the rest) | not shown | not shown | "Kind of claim: Child support, Parenting time / access". SAME | the same four forms as page 2. SAME | **DIFFERENT** (the same "no fee" vs "$214" block as page 2) |
| **Forms page** (08) | SAME | SAME (header and "The other party") | "When it happened: June 1, 2026". SAME. "The deadline for your step is on your Overview", but the Overview shows no deadline | the same wordings as the Case page. **DIFFERENT** | not shown | not shown | SAME | "Forms for your next step": Form 8, 13, 13.1, 35.1, each marked "For your step" in the catalogue. SAME | **DIFFERENT** (the same block) |
| **After Back** (09) | SAME | SAME | "When it happened: June 1, 2026". SAME. No deadline | same as the Case page, and the step body shows only "Loading…". **DIFFERENT** | not shown | not shown | SAME | not shown ("Loading…" where the step's forms should be) | not shown ("Loading…") |
| **After a refresh** (10) | SAME | SAME | SAME | same as the Forms page. **DIFFERENT** | not shown | not shown | SAME | the same four, "For your step". SAME | **DIFFERENT** (the same block) |

### Story C (readers-705/C.md)

| Row (file) | Side | Other party | Key date or deadline | "Where you are" | Court office | Amount | Kind of claim | Form(s) | Fee |
|---|---|---|---|---|---|---|---|---|---|
| Page 1 notice (01) | "Bringing the case (plaintiff)" SAME | not shown (only inside the person's own story box) | not shown | "now: “Settlement conference scheduled”" SAME | not shown | not shown | not shown | not shown | not shown |
| Page 1 questions (02, 03) | "Bringing the case (plaintiff)"; "Plaintiff 1 (you)" SAME | "Name: Test Morgan Ellis / From your story: Yes / No…" then "Defendant 1: Test Morgan Ellis" SAME (offered from the story to confirm) | **ASKED AGAIN**: "If a settlement conference has been scheduled, what date is it?" and "Still needed: … conference date" (story: "booked for December 14, 2026") | "now: “Settlement conference scheduled”" SAME | "Which Small Claims court office is the claim filed at?" asked (first time) | not shown | not shown | not shown | not shown |
| Page 2 (04) | SAME | "THE OTHER PARTY Test Morgan Ellis" SAME | "Settlement conference has been scheduled: Monday, December 14, 2026"; "by Monday, November 30, 2026 at the latest. That date has already passed." SAME | **DIFFERENT** (wording): "now: “Settlement conference scheduled”" / "Your step: I have a settlement conference date — what do I have to send in, and when?" / "Where you are: Settlement conference scheduled" | "Your court office is the one named at the top of the claim. It is not recorded here yet."; "COURT OFFICE WHERE THE CLAIM IS FILED Not known yet" SAME | "$3,000" SAME | "Unpaid debt or non-payment for services" SAME | "Form 13A — List of Proposed Witnesses", "Form 1B — Request to Change Attendance Method" SAME | "It lists no fee for filing the papers at this step." SAME |
| Case page (05) | SAME | "Your case with Test Morgan Ellis"; "The other party Test Morgan Ellis" SAME | "Settlement conference December 14, 2026"; "Deadline … (Form 13A): November 30, 2026. That date has already passed." SAME | **DIFFERENT** (wording): header "Settlement conference scheduled"; "Where the case is Settlement conference scheduled"; "Stage recorded: I have a settlement conference date — what do I have to send in, and when? (your answer at the start)"; "Where you are: Settlement conference scheduled" | SAME | "$3,000" SAME | SAME | 13A, 1B SAME | "no fee … at this step" SAME |
| Case page after the change (06) | SAME | SAME | trial date asked (first time): "If a trial date has been set, what is the first day of trial?"; **DIFFERENT (stale)** date row "Settlement conference December 14, 2026" | **DIFFERENT (stale)**: header "now: “Trial scheduled”" but "Where the case is Settlement conference scheduled"; also "Stage recorded: A trial is coming up", "Suggested step: I have a trial date — what do I need to do to get ready?", "Where you are: Trial scheduled" | SAME | SAME | SAME | "Form 18A — Summons to Witness" SAME | "Issuing a summons to a witness: $33" SAME |
| Case page after Yes (07) | SAME | SAME | trial date asked (first time); **DIFFERENT (stale)** "Settlement conference December 14, 2026" | **DIFFERENT** (wording): "Trial scheduled" (header, Where the case is, Where you are) vs "Stage recorded: I have a trial date — what do I need to do to get ready? (your answer at the start)" — and the "(your answer at the start)" is false | SAME | SAME | SAME | 18A SAME | $33 SAME |
| Forms page (08) | SAME | SAME | **DIFFERENT (stale)** "Settlement conference December 14, 2026"; "The deadline for your step is on your Overview." (no counted deadline there) | "now: “Trial scheduled”"; "Where the case is Trial scheduled" SAME | SAME | SAME | SAME | "Form 18A — Summons to Witness" + "For your step" badge SAME | "$33" SAME |
| After Back (09) | SAME | SAME | as 07: **DIFFERENT (stale)** conference row | **DIFFERENT** (wording) as 07 | SAME | SAME | SAME | 18A SAME | $33 SAME |
| After a refresh (10, Forms URL) | SAME | SAME | as 08: **DIFFERENT (stale)** conference row | SAME ("Trial scheduled") | SAME | SAME | SAME | 18A SAME | $33 SAME |
| Page 2 after the change — Back (11) | SAME | SAME | trial date asked (first time); no conference row | **DIFFERENT (stale)**: top line "now: “Settlement conference scheduled”" vs "Your step: I have a trial date — what do I need to do to get ready?" / "Where you are: Trial scheduled" | SAME | SAME | SAME | 18A SAME | $33 SAME |
| Page 2 after the change — refresh (12) | SAME | SAME | as 11 | **DIFFERENT (stale)**: same stale top line "now: “Settlement conference scheduled”" | SAME | SAME | SAME | 18A SAME | $33 SAME |
| Page 2: the header's Change (13) | "Plaintiff 1 (you)" (no side line) | "Defendant 1: Test Morgan Ellis" SAME | **DIFFERENT (stale)**: the only date question is the conference one, filled "December 14, 2026"; no trial date | not shown — the step is not shown at all; **ASKED AGAIN**: "Where are you with this?" (start answer "A case is already going" pre-selected) | question shown again with saved "I'm not sure" | not shown | not shown | not shown | not shown |
