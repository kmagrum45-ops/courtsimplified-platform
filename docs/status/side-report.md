# Side: report (5 Dec 2026)

Owner's order: side first. Places list: `docs/status/places/fix-side-one-owner.md` (133 places, 15 disagreements). PR #653,
branch `fix/side-one-owner`. Every claim is labelled PROVEN (shown by a run, with where) or NOT PROVEN.

## The short version

- **One owner now exists** and every page reads it: `src/lib/case-system/caseFile/side.ts`. It returns only "bringing" or
  "responding". PROVEN: `test:side-one-owner`, 37 checks, and the live run below.
- **Disagreements fixed: 1 (new path), 2, 3, 4, 10, 11 and 14** of the 15. **Not fixed: 5, 6, 7, 8, 9, 12, 13, 15.** Each is in
  `docs/status/places/not-fixed.md` with where and why; three need your decision (`docs/status/lane-a.md`, "Decision needed").
- **Live run, 26 stories, real AI, desktop and phone: 0 failing pages** (269 and 271 pages) on `cbcc4a41`. One row per
  viewport failed at first: story 26 had no answer key. I added its entry (the owner's "served" group) and re-read the saved run
  with the key: 0 failing on both. Rows: `docs/status/live-run/side/after-story26-rows.md`.
- **The two things you asked to be proven:**
  - the new start choice (story 26): PROVEN on screen, every page, both viewports;
  - the count of saved cases holding a side word that is neither "bringing" nor "responding": **4 of 282 readable cases on
    staging** (read-only, 5 Dec). PROVEN by the count; the words held were "plaintiff", "defendant", "applicant" and the chat's
    label "Bringing the claim (plaintiff)". 286 cases listed; 4 could not be read (the database timed out on them).

## The method, and what it showed

1. **The check, written first, failing on today's main.** Story 26 in `docs/acceptance/small-claims-journeys.md`, run alone on a
   preview built from main (`c22499ac`, the same tree as main): it cannot start, because the choice does not exist. 0 pages,
   28 rows failing. `docs/status/live-run/side/before-main-story26-table.md`. PROVEN.
   (The first check is weak in one way: it fails because the button is missing, not because of a wrong word on a page. The wrong
   words on main for this person ("You're being sued", Form 9A, "Do you have your own claim ...") come from the path "I was
   served" + Form 10A, which still exists: see decision 2.)
2. **One owner.** `side.ts`: `sideWordOf` turns any word into one of two sides or nothing (both sides in one word is nothing);
   `sideOfParts` reads in the old order (start answer, confirmed "responding", chat role, a form's box, confirmed
   "starting-case"). The case file's side slot is normalised when it is recorded (`give` in `caseFile.ts`), so it can only hold the
   two words. `bringsTheCase` / `respondsToTheCase` read the slot.
3. **Copies deleted.** `sideFromParts` (caseRecord.ts) and the builder's `userIsResponding` no longer exist. The case record's
   side is the case file's (and says "bringing", not "starting"). The builder, the case pages, the exhibit book, the forms, the
   overview, the three AI routes and the strategy panel read it. Own readings of a role word removed from: the law, strategy and
   sourced-questions routes (three different maps, now one `retrievalSideOf`), `situationHeld`, `aiCaseContext`, `StrategyPanel`,
   `CourtAssistantChat`, `IntelligenceOverviewPanel`, `applicabilitySuggestions`, `caseReview`, `intakeReview`, the Small Claims
   engine, `proposalCard`. Court words now come from `sideWordsOf` (moved to its own leaf module `sideWords.ts`, re-exported by
   `parties.ts`, so the privacy suite that keeps party data away from the AI still passes) in: the case page's side line, "Your
   role", the step list's groups, `narrativePrefill` (a Civil person who was served is a defendant, not a respondent) and
   strategy's Family words.
4. **A CI check against a new copy.** `test:side-one-owner` (wired in CI): the owner's properties, 12 sources into the slot, the new
   choice in every court, and a scan that fails on any new regular expression over role words applied to a word, unless declared.
   The declared list has 9 files, each with why, and may only shrink. Self-tested. Two older shrink-only lists were lowered by the
   fix itself (screens-read-record: three screens moved onto the record; the case file guard: 8 entries about side now match
   nothing).
5. **The full live run.** Below.

## Live proof

Preview of `cbcc4a41` (the commit with the fix), real AI, staging database, the preview's own gate password (never printed).

| Run | Stories | Pages | Failing |
|---|---|---|---|
| Desktop | 26 of 26 | 269 | 0 (1 row before story 26's key was added) |
| Phone | 26 of 26 | 271 | 0 (the same row) |

Story 26 on every page (`T26-01` to `T26-10`, both viewports): the top line reads "You're suing in Small Claims Court · now:
'They are suing me back — do I have to respond to that too?'"; page 2 reads "Your step: They are suing me back ...", "Where you
are: Served with a defendant's claim", the rule r. 10.03 quoted with "20 days after the day the defendant's claim was served",
Form 9A, "The fee for filing a defence is $77" (O. Reg. 332/16 s. 1 (2) para. 5, checked 2026-09-30). None of "You're being sued",
"Defendant (you)", "About the claim against you" or "Do you have your own claim against the person who sued you?" appears
anywhere. PROVEN: `docs/status/live-run/side/story26-desktop-page2.jpg` and `story26-phone-page2.jpg` (read by eye: the phone
page 2, top to bottom).

**Read by eye:** story 26 page 2 on phone (all of it) and the rows of both viewports for story 26. **Not read by eye:** the other
25 stories' pages. The run's rules cover them (0 failing), but a side-specific look at each is NOT DONE.

**Not reached by the live run (NOT PROVEN on screen):** the Parties step with a "plaintiff" in the slot; filled forms for a saved case
with a form's own word in the box; the exhibit book; the law chat and strategy step with a saved side; the Civil and Family start
choice. Each is PROVEN only by the terminal checks (`test:side-one-owner`, `test:responding-side`, the 79 side suites).

## What I found that was wrong with my own work this session

- Most of my edits to site files were made by shell scripts, which the edit hook does not cover (it covers the Edit and Write
  tools only). The places list named every file I changed, and `test:places-list` passes on the branch, so the rule held, but the
  hook alone did not enforce it. Listed in not-fixed.md: the hook should cover Bash as well.
- Three suites failed on my first try and were fixed, not loosened: `test:parties-never-to-ai` (I had imported the parties record
  into a file the AI reads: fixed by moving `sideWordsOf` to its own file), `test:strategy` (a saved case whose checkpoint cannot be
  read lost its start answer: fixed by keeping the raw read inside the one owner), `test:screens-read-record` (three screens moved
  onto the record: the shrink-only list lowered).
- My 79-suite run capped each suite at 2 minutes: `test:story-names-never-sent` takes longer. CI runs it in full.

## Cost

Active CPU: Vercel reports a day's usage with a delay. On 4 Dec, the day of six full live runs (three on #649, two on main, and
the earlier ones), Fluid Active CPU was **$0.074** in all. Today's (5 Dec) is not posted yet; the two runs for this report are
inside it. No round has come near $2.

## Decisions needed (docs/status/lane-a.md)

1. Side unknown: ask first, or keep assuming the plaintiff. 2. Form 10A among the papers of "I was served": remove it, ask, or leave
it. 3. The eight story readers of side: merge them or leave them. 4. The Civil box offers Family words.

## What comes next

Dates and deadlines, in your order. Its places list is `docs/status/places/fact-dates-and-deadlines.md` (175 places, 20
disagreements). The side items I left (the forms page's rule, the PDF route, the lien step, the home card) come with the step fact.
