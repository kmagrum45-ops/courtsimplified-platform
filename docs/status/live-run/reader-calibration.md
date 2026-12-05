# Independent reader and navigation checks: calibration (G2c), 6 Dec 2026

**Status: DONE with a short list of exceptions (section 4).** Replaces the earlier planted-defect note (kept as section 5). The owner's own three
Chrome reports on `1a3ba7ab` are still not in the repository; per the owner's decision of 6 Dec the calibration uses the CONFIRMED findings of
`full-review.md` (sections A to J, the #642 run, preview commit `eddc32ae`) plus the four Chrome findings A1 to A4 he gave in words. When he
pastes the original reports they become new checks, not a blocker.

## 1. The reader's standing instruction (used from now on, G2b)

> Today's date is <the day the pages were captured>. You are a stressed person with no lawyer reading these pages. List everything
> wrong, unclear, contradictory, missing, repeated, cut off or unsupported: any fact that differs between pages or from the story, any
> question asked twice or whose answer is already given in the story, any legal statement with no source, any wording that grades
> the case, any layout problem you can see in a screenshot. For EVERY page also do these three checks and report each result, even
> when nothing is wrong: (a) say who the case is against and quote the words where this page names that party; if the page never
> names the other side, say so as a problem; (b) work out every deadline or time limit the page mentions, from today's date and the
> dates on the page or in the story, and say whether it has passed and whether the page says so correctly; (c) say whether any band,
> gap or blank area at the top of the page or between sections looks empty. Quote the exact words and name the page and slice.

Given to the reader: the story text and answer key, the full visible text where it exists (screens JSON) or the screenshots cut into
screen-sized slices (1280 x 1000, 100 px overlap; a whole-page screenshot is shrunk to unreadable text), and today's date. Not given: what a PR
changed, what was found before, that it is a calibration.

The first version of the instruction (no date, no checks a to c) missed the findings marked "round 1: missed" below; the date and the three
checks were added for exactly those misses and are general, not tied to one finding.

## 2. Page findings (CONFIRMED in `full-review.md`), against the reader

Pages: T21-07, T11-06, T11-07, T17-08, T5-08, T3-04, T3-06, T3-07, T12-08, T4-06 (desktop, #642 run), and civil-01/02, family-01/02, tenancy-01
(other courts). Round 1 = two agents with the first instruction; round 2 = the improved instruction on T21-07, T17-08, T5-08, T3-06, T3-07; the
other-courts pass used the improved instruction.

| Finding | Where | Mechanism that must catch it | Result |
|---|---|---|---|
| A1 no next step: "Where is your case: Not known yet. Add it" while the case page says "Your next step is ready" | T21-07, T11-06 | reader | caught, round 1 |
| A2 "time to defend still running" when it has passed | T17-08, T5-08 | reader | round 1: flagged only "no date"; **round 2: caught** (needs today's date) |
| A3 Form 7A "filled in from your case" offered to a case already started | T21-07 | reader | caught, round 1 |
| A4 served date the story gives is dropped | T21-07 | reader | caught, round 1 |
| B1 no other-party line on page 2 | T21-07, T3-06 | reader | round 1: **missed**; round 2: caught (check a) |
| B2 "Your ex" for Sam Testlender | T17-08 | reader | caught, round 1 |
| B2 "Your uncle (Nick messages ...)" for Rebecca | T11-07 | reader | caught, round 1 |
| B2 Rebecca missing from the case page | T3-07 | reader | round 1: **missed**; round 2: caught (check a) |
| C1 defamation words asked cold, then "Not known yet" | T3-04, T3-06 | reader | caught, round 1 |
| C1 facts the person disagrees with, "Not known yet" | T5-08 | reader | caught, round 1 |
| D1 a scrap shown as a fact: "What the other side says: "it on sept 14 2025"" | T3-07 | reader | caught, round 1 |
| D2 the whole story under one label ("What was agreed", "What you want") | T17-08, T21-07 | reader | caught, round 1 |
| E broken sentence: "... 20 days after the day the defence is filed." (Form 10A) | T12-08 | reader | caught, round 1 |
| F1 "What the other side may raise" on the page of the person suing; a cut-off sentence | T4-06 (also T3-06) | reader | caught, round 1 |
| G1 internal file paths a person cannot open ("docs/sources/...pdf") | T3-06 | reader | caught, round 1 |
| G3 first source has no verified date | every page 2 | reader | caught, round 1 |
| I an empty band above "Your case, together" | T21-07, T3-06 | reader | round 1: **missed**; round 2: caught (check c) |
| Civil/Family: two notice boxes stacked | civil-02, family-02 | reader | caught |
| Civil/Family: "Stop initial questions and review" confusing | civil-02 | reader | caught |
| Tenancy: strip says "suing in Small Claims" above the LTB notice | tenancy-01 | reader | caught |
| Civil/Family: save messages contradict ("saved" against "will be saved") | civil, family | reader | **partly**: flagged "Intake saved to your account." as vague; did not state the contradiction |
| J test gaps (a question answered before the first screenshot; typed "I do not know yet") | the harness, not a page | not a visible finding | out of scope for the reader |

Result: of the 21 visible CONFIRMED findings, 16 were caught in round 1, 4 more once the date and checks a to c were added, and 1 is partly caught
(the save-message contradiction). The reader also lists many other items per page; under G2b each stays a failure unless shown to be a false
alarm with evidence (a few are: it read "You're suing" as an odd glyph).

## 3. Navigation findings (Chrome, 1a3ba7ab) against the live specs, on a preview of `1a3ba7ab` (the known-bad build)

Run: `STORY_CHAINS="1:2:3:4,8:8b:10:11" LIVE_SPEC=back-forward bash scripts/browser/liveRun.sh <preview of 1a3ba7ab> ...` (branch
`preview/cal-1a3ba7ab`: that commit's tree plus an empty `[vercel build]` commit). 88 rows, **30 FAIL**.

| Finding | Mechanism | Result on 1a3ba7ab |
|---|---|---|
| A1 Back from page 2 opened another story's page 1; "Another tab changed this intake" with one tab; the tab could not leave | back-forward spec (banner, other story's names, logo with no "Leave site?") | **NOT reproduced**: no row about a banner or another story's names failed. Not caught |
| A2 after F5, answered questions show "Not sure yet" or are gone | back-forward spec (every question shown before is shown again, same answer) | **caught**: rows of "... is gone" (kind of dispute, evidence, the defamation words, finish date, date claim issued, court office) on Back, Forward and refresh, in stories 1, 2, 3, 4, 8, 8b, 10, 11 |
| A3 "a person or a company?" answered itself with the previous story's answer | back-forward spec A3 | **caught**: "the person's own 'a person or a company?' is not asked: answered from another case" in stories 2, 3, 4, 8b, 10, 11 |
| A4 both case-law source links on page 2 returned 404 | a link check | **no mechanism exists**: the repository has a forms probe (official forms) but no check of the source links a page shows. Not caught |

## 4. What cannot be caught yet (listed as the owner asked)

1. **A1** (banner, wrong story's page 1, trapped tab): the spec does not reproduce it on the known-bad build, so it cannot be said to catch it.
   Next: reproduce it with the owner's exact moves, then add it as a failing check.
2. **A4** (404 source links): there is no link check. To build: read every source URL a page shows (the published source display data), request
   each (never a canlii.org or canlii.ca page, by CLAUDE.md s. 2: those are reported "not checked: CanLII's terms"), fail on 404.
3. **The save-message contradiction** is only partly caught.
4. The reader is calibrated on 22 findings from one run. Its precision (false alarms) is NOT MEASURED.

G2c is shown for the site PRs with these exceptions listed; a PR that touches the navigation, the save messages or the sources must add the
missing check first.

## 5. Earlier: planted-defect calibration (6 Dec, story 9, main's tree)

Five defects planted in real pages (a differing amount, a repeated question, a case-strength sentence, an unsourced "Rule 99.99" statement, a
question whose answer is in the story): the reader caught 5 of 5.
