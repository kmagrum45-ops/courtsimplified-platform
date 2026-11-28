# Lane A status

Updated after every step (site owner's working agreement, 27 Nov 2026). Every claim is labelled PROVEN (shown by a run,
a check or a command) or NOT PROVEN. Since 28 Nov 2026 it also lists every open PR with each CI check's name, pass or
fail, and the first 30 lines of the error of any failing check.

**Updated:** 28 Nov 2026, afternoon (Toronto): #571 all green; names-whole PR being finished.

## Order of work (site owner, 28 Nov 2026)

1. #571, the name reader never stops the server: merge first. GREEN; Jason told (28 Nov).
2. In progress on fix/names-read-whole (pushed). Local CI found one suite red, `test:date-entry-points`, from the new
   initials rule ("R. v. Jordan" split, "Part V. It" joined); fixed in d4dd3cdd, full local CI re-running. PROVEN.
   A small PR: names read whole (apostrophes, hyphens, accents, initials, particles, any length), with a test through
   every AI route that fails if a name reaches a model call unlabelled, each route listed with its result.
3. Every pattern applied to typed text in the request path, timed on long hostile input; report any over 100 ms.
4. After #571 merges: rerun the two save specs on main.
5. Report, not build: making names exact (the party fields and confirmed facts replaced everywhere by exact match; the
   Understood step listing the people and businesses found, to confirm or add; the pattern reader as a time-limited
   backstop): where in the code, what it changes, how many routes, how it is tested.
6. Then the earlier order ("I have this" saving, and the rest).

## Open PRs and their CI checks (read 28 Nov 2026 with `gh pr checks`, PROVEN)

### #571 the name reader never stops the server, head 90ea9fd2

**All checks pass (PROVEN, `gh pr checks 571`, 28 Nov afternoon):** typecheck-and-build, browser-regression (1) and
(2) and its summary, ask-once (1) to (6) and its summary, carry civil, family, small-claims guest and signed-in, and
totals, matrix (1) to (8) and its report, question-logs before and after, story-pack (1) to (6), Vercel and Vercel
Preview Comments. Ready for Jason to merge, first. Locally: `ci:local` 289 passed, 0 failed,
11 skipped (billed OpenAI steps); the two save specs 3 of 3 passed (main: `understood-other-party` 3 of 3 failed). PROVEN.

Cause, PROVEN: every gated route reads the names in the whole saved case first, on the server's only thread. The name
word backtracked without end (136 s on one hostile sentence), and every copy of the saved text was read again (2.3
million characters, 1,360 distinct lines). The server froze 7.7 to 10 s, and saves sent meanwhile passed their 10-second limit.

### #570 the acceptance script (tests only), head 23984342

All checks pass after the re-run of browser-regression (2), including browser-regression (1) and (2), typecheck-and-build,
ask-once (1) to (6), carry (4) and totals, matrix (1) to (8) and its report, question-logs (2), story-pack (1) to (6) and
Vercel (2). PROVEN. The first failure was the same save timeout #571 fixes (`update-screen-case-file.spec.ts:43`, "signal
timed out").

### The other open PRs

| PR | Head | Checks |
|---|---|---|
| #562 lien and Evidence Act wording | b5ba41bb | all 24 pass: typecheck-and-build, browser-regression (1), (2) and summary, ask-once and (1) to (6), carry (4) and totals, story-pack (1) to (6), Vercel (2) |
| #527 research display | c02b4e20 | all 26 pass: as #562 plus question-logs (after) and (before) |
| #526 D1 follow-ups | 92157a89 | all 26 pass: as #527 |
| #522 exact words, step 1 | 8b836fc6 | all 26 pass: as #527 |
| #523 DRAFT content_reviews | d0d1fc99 | all 10 pass: typecheck-and-build, browser-regression, story-pack (1) to (6), Vercel (2) |
| #513 A2I switches | f28d97d7 | all 10 pass: as #523 |
| #506 defence dates | 656a6e56 | all 10 pass: as #523 |
| #507 read a saved answer | 9f1d84d5 | Vercel (2) pass. **8 cancelled** (shown as fail): typecheck-and-build, browser-regression, story-pack (1) to (6). Run of 29 Oct 2026. Its logs are gone ("log not found"), so there are no error lines. PROVEN |
| #488 real-speed browser tests | 4bbb4c02 | 7 pass. **8 fail**: browser-regression (instant), story-pack (instant), story-pack (slow-1) to (slow-6). Run of 28 Oct 2026. Errors below |

#488 browser-regression (instant), first 30 lines (lines 17 to 30 are the next tests' progress lines):

```
  1) tests/browser/story-single-source.spec.ts:92:5 › first click on Continue to intake proceeds when the understanding step is skipped

    TimeoutError: page.waitForURL: Timeout 60000ms exceeded.
    =========================== logs ===========================
    waiting for navigation until "load"
    ============================================================

      101 |   await page.getByLabel("Tell us what happened in your own words").fill(ORIGINAL);
      102 |   await page.getByRole("button", { name: "Continue to Family intake" }).click();
    > 103 |   await page.waitForURL(/\/builder\?/, { timeout: 60_000 });
          |              ^
      104 |   expect(understood, "the understanding route answered").toBe(1);
      105 |   await expect(page.getByText("Your update did not finish")).toHaveCount(0);
      106 | });
        at /home/runner/work/courtsimplified-platform/courtsimplified-platform/tests/browser/story-single-source.spec.ts:103:14

    Error Context: test-results/story-single-source-first--76c54-derstanding-step-is-skipped/error-context.md


[155/182] tests/browser/story-single-source.spec.ts:110:5 › Back after a correction never shows the old story's reading as current
[156/182] tests/browser/items-8-12.spec.ts:100:9 › 8. Small Claims (questions): a story with threats and fear shows the safety notice on the first screen, and it stays open on the results and the case page
(next 9 lines: further items-8-12 progress lines)
```

#488 story-pack (instant), first 30 lines:

```
  1) tests/browser/story-pack.spec.ts:467:9 › sc-deck-owed (questions)

    Error: chat: the evidence reply quotes the person's own words -- CourtSimplified could not respond right now. Please try again in a moment.

    expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      136 |     appendRecord("findings.jsonl", { run, where, what, detail: detail.replace(/\s+/g, " ").slice(0, 300) });
      137 |   }
    > 138 |   expect.soft(ok, `${where}: ${what}${detail ? ` -- ${detail.replace(/\s+/g, " ").slice(0, 200)}` : ""}`).toBe(true);
          |                                                                                                           ^
      139 | }
        at note (/home/runner/work/courtsimplified-platform/courtsimplified-platform/tests/browser/story-pack.spec.ts:138:107)
        at /home/runner/work/courtsimplified-platform/courtsimplified-platform/tests/browser/story-pack.spec.ts:523:41

    Error Context: test-results/story-pack-sc-deck-owed-questions-/error-context.md

[2/196] tests/browser/story-pack.spec.ts:467:9 › sc-deck-owed (review)
CHAT-DIAG sc-deck-owed (review) 429 http://localhost:3100/api/guided-assistant {"ok":false,"error":"The site has reached its limit for today. Please try again tomorrow.","limited":"daily"}
CHAT-DIAG sc-deck-owed (review) console ["CourtSimplified guided assistant request failed.",{"message":"The site has reached its limit for today. Please try again tomorrow."}]
```

The story-pack failures on #488 are the site's own daily AI limit (HTTP 429, `"limited":"daily"`): 40 answers in story-pack (instant), 22 in story-pack (slow-1). PROVEN for those two. story-pack (slow-2) to (slow-6): their logs were not read, so their cause is NOT PROVEN.

## Now

- **The three-column table (all ten stories, current rules):** main 9c714ec9 **428** failing of 1,387; #568 switch on
  **190** of 760; `feat/sc-results` switch on **121** of 1,203. The results step is reached in 11 of 11, under 20
  seconds in 11 of 11, Forms leads on in 11 of 11, one notice on every screen. PROVEN. Report, with every failing row
  by component: https://github.com/kmagrum45-ops/courtsimplified-platform/pull/570#issuecomment-7235105708
- **Open PRs:** #571 (merge first) and #570, both for Jason to merge when green.
- **Held for review, no PR:** `fix/understood-saves`, `feat/catalogue-conditions`, `feat/sc-results` (which carries
  both). It includes a security-gate change: the stage-answer route needs no saved AI analysis for Small Claims when
  SC_FLOW_V2 is on; a confirmed intake still is (`test:intake-guidance-gate`).
- **Deadlines block:** the owner's three changes are done: snow-and-ice lines open with "If snow or ice was involved:"
  (8); the two-year limitation once for every confirmed kind; the condo encumbrancer notice stays cut under the
  owner's test (no stated period of its own), with a one-line change if the owner wants it kept.
- **Largest causes left:** " -- " in stored text (33 rows, every court); "Intake saved to your account" on the first
  screen (22); "Not given" on Form 7A (11); the story shown more than once (17 + 12); the case page missing what was
  paid and what was tried (12).

## For review now

- **The 35 deadline items, kept or cut with the reason (row D):** `docs/acceptance/sc-deadline-items.md` on
  `feat/sc-results` (23 kept, 12 cut):
  https://github.com/kmagrum45-ops/courtsimplified-platform/blob/feat/sc-results/docs/acceptance/sc-deadline-items.md
- **The block table, with the approved changes to L, D and Z:** `docs/acceptance/sc-results-blocks.md` on `feat/sc-results`:
  https://github.com/kmagrum45-ops/courtsimplified-platform/blob/feat/sc-results/docs/acceptance/sc-results-blocks.md
- **Catalogue conditions:** `docs/acceptance/catalogue-conditions-review.md` on `feat/catalogue-conditions` (75f7023e).

## The one counting method

The shared acceptance script's rules (`docs/acceptance/small-claims-journeys.md` on `test/acceptance-script`), applied
to the saved visible text of every screen by `tests/browser/acceptance/reevaluate.ts`, so every column is counted the
same way.

| Code | Stories | Rows | Failing rows | How |
|---|---|---|---|---|
| main 9c714ec9 (before #568) | all 10 | 1,387 | **428** | rerun of 27 Nov, saved screens. PROVEN |
| #568, switch off | all 10 + 8b second route | 1,540 | **509** | 27 Nov run. PROVEN |
| #568, switch on, first count | all 10 + 8b second route | 846 | 239 | 27 Nov run; every story stops at Forms. PROVEN |
| #568, switch on, recounted with the rule (b) fix | same saved screens | 760 | **190** | 49 rows were the script's, not the site's (below). PROVEN |

Main's saved screens have no field values, so (p), (q), (k) are under-counted there. Without those three rules: main
403 / 1,132, switch off 413 / 1,179. PROVEN. Report: https://github.com/kmagrum45-ops/courtsimplified-platform/pull/568#issuecomment-7232708828

## Correction

I said the biggest front-half cause was that confirming on Understood does not record the stated facts, so Questions
asks them again. **That was wrong.** A probe through the real write path and story 1's saved screens show the facts are
recorded and Questions does not ask them again (PROVEN). The real fault: the review showed a confirmed month and year
("March 2026") as "Not answered yet", and left out what was agreed, paid and tried to settle it. Most Questions (b)
rows were the script reading the kind question's option list.

## Finished

- **Build order step 1 (front half)**, branch `fix/understood-saves` (ef3c8c0d, from main, pushed, no PR):
  - the review shows every fact confirmed on Understood, in the words confirmed, through one function
    (`flow/reviewLines.ts`, the shared `slotText`): "March 2026 (day not given yet)", the amount as "$12,500.00",
    what was agreed, what was paid, what was tried. PROVEN by `test:sc-flow-core` 11, red on the old review (6 fails),
    green now (664 checks);
  - one notice in the new flow: the AI notice as stored, with the "Read more" link to /privacy; the legal information
    notice is not drawn when the switch is on for Small Claims. NOT PROVEN until the rerun.
- **Rule (b) checked and fixed** (`test/acceptance-script` 1c66e3f5): it counted the Understood step's once-offer lines,
  the review's lines and the kind question's option list as questions. Fixed; real re-asks still fail. PROVEN by
  `test:acceptance-rules` 10 (red on the old rules). Still real on the saved run: the defamation question "What exact
  words…, who received or saw them, and when did that happen?" asks a date and audience the story gives (stories 3, 7);
  "What evidence do you have" for 8b. Left as they are: story 5 "accept you owe … the amount" and the (a) date-word
  matches (stories 5, 6), likely script, NOT PROVEN.
- **Build order step 2 (results step)**, branch `feat/sc-results` (07ab1796, pushed, no PR; on top of
  `feat/catalogue-conditions` and with `fix/understood-saves` merged in): Forms has "See your next step"; `?step=results`
  draws the stage map's next-step card at the stage the situation answers settle, then the deadlines, the checklist,
  the law (considerations and notes), what you can do next and the sources, from the record by rules. No AI call
  (PROVEN by `test:sc-results` 5, red on an added AI import); each item once, deadlines soonest first, nothing without
  a confirmed kind (PROVEN by `test:sc-results`, red on a duplicate). That it works in the browser: NOT PROVEN until the
  rerun.
- **Deadline items:** 23 kept, 12 cut, each with its reason (`results/deadlineLines.ts`). A kept deadline that is an
  element (6) is drawn once, in the deadlines, not in the checklist (chosen, reversible).
- **Sign-up check (rule (s))**: on staging the site promises an email link and signs in at once. PROVEN. Staging skips
  confirmation by design; production requires it (not run there).

## In progress

- `ci:local` on `test/acceptance-script`, then the tests-only PR (owner's item 5).
- Then build order step 3: story 8 on the new build first, then all ten, and the three-column table.

## Pushed, waiting

| Branch | Commit | What | Next |
|---|---|---|---|
| `test/acceptance-script` | 23984342 | the acceptance script (tests only) | PR #570 open |
| `fix/understood-saves` | ef3c8c0d | step 1: review keeps confirmed facts; one notice | held for the owner's review |
| `feat/catalogue-conditions` | 75f7023e | conditions | held for the owner's review |
| `feat/sc-results` | (head) | the results step (+ the two above); all ten rerun | held for review |
| `feat/sc-results-step` | 11c040f6 | the block table before approval (superseded by `feat/sc-results`) | none |
| `fix/save-plain-words` | 2d0b4e78 | item D: no raw save errors, one retry | held |
| `fix/have-this-every-element` | fdcfdb9f | the "I have this" crash fix (WIP) | step 4 |
| `fix/shared-causes` | 3b36e6c1 | "For:" once; "Not given" dropped (WIP, paused) | paused |

## Blocked

- Seeing the new flow on a Vercel preview needs `NEXT_PUBLIC_SC_FLOW_V2=on` on Preview (a Vercel setting; not changed
  by me). The local runs build it with the switch on instead.
