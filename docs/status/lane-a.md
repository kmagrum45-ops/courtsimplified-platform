# Lane A status

Updated after every step (site owner's working agreement, 27 Nov 2026). Every claim is labelled PROVEN (shown by a run,
a check or a command) or NOT PROVEN. Since 28 Nov 2026 it also lists every open PR with each CI check's name, pass or
fail, and the first 30 lines of the error of any failing check.

**Updated:** 28 Nov 2026, morning (Toronto), after reading #570's failing check.

## Open PRs and their CI checks (read 28 Nov 2026 with `gh pr checks`, PROVEN)

### #570 the acceptance script (tests only), head 23984342

| Check | Result |
|---|---|
| typecheck-and-build | pass |
| browser-regression (1) | pass |
| **browser-regression (2)** | **fail** (1 of 252 tests), **re-run started 28 Nov**, result pending |
| browser-regression | fail (the summary of (1) and (2) only) |
| ask-once, ask-once (1) to (6) | pass |
| carry (civil), carry (family), carry (small-claims-guest), carry (small-claims-signed-in), totals | pass |
| matrix (1) to (8), matrix report | pass |
| question-logs (after), question-logs (before) | pass |
| story-pack (1) to (6) | pass |
| Vercel, Vercel Preview Comments | pass |

browser-regression (2), first 30 lines of the error (lines 17 to 30 are the next tests' progress lines):

```
  1) tests/browser/update-screen-case-file.spec.ts:43:5 › "Update my next steps" on the case page shows "What we have so far" with the answer just added -- small-claims

    TimeoutError: page.waitForResponse: Timeout 60000ms exceeded while waiting for event "response"

      68 |     // next steps rest on (open finding, local run of 24 Nov). Not the evidence box: evidence is optional for the next
      69 |     // steps (intakeReview.ts OPTIONAL), so adding it never made them out of date.
    > 70 |     const sent = page.waitForResponse((response) => response.url().includes("/api/cases/facts") && response.request().method() === "POST", { timeout: 60_000 });
         |                       ^
      71 |     await page.getByTestId("sc-intake-goal").fill("Synthetic: repayment of the $5,000 for the roof work");
      72 |     await page.getByTestId("sc-intake-goal").blur();
      73 |     expect((await sent).ok(), "the new answer was not saved").toBe(true);
        at /home/runner/work/courtsimplified-platform/courtsimplified-platform/tests/browser/update-screen-case-file.spec.ts:70:23

    Error Context: test-results/update-screen-case-file--U-ded31--just-added----small-claims/error-context.md


[215/252] tests/browser/finder-story-leak.spec.ts:59:7 › a story handed to one intake is gone once a new intake opens -- small-claims
[216/252] tests/browser/finder-story-leak.spec.ts:59:7 › a story handed to one intake is gone once a new intake opens -- civil
[217/252] tests/browser/finder-story-leak.spec.ts:59:7 › a story handed to one intake is gone once a new intake opens -- family
[218/252] tests/browser/finder-story-leak.spec.ts:72:5 › the reported journey through the real finder, without Home in between -- small-claims
[219/252] tests/browser/finder-story-leak.spec.ts:93:7 › refreshing the same intake at "Before you start" keeps the story for that person -- small-claims
[220/252] tests/browser/finder-story-leak.spec.ts:93:7 › refreshing the same intake at "Before you start" keeps the story for that person -- civil
[221/252] tests/browser/finder-story-leak.spec.ts:93:7 › refreshing the same intake at "Before you start" keeps the story for that person -- family
[222/252] tests/browser/finder-story-leak.spec.ts:105:5 › opening a saved case's address drops a hand-off meant for another intake
[223/252] tests/browser/tick-helper.spec.ts:29:5 › the helper passes when a box asking the same fact leaves after a tick
[224/252] tests/browser/tick-helper.spec.ts:35:5 › the helper fails when a box asking a different fact leaves after a tick
[225/252] tests/browser/tick-helper.spec.ts:40:5 › the helper fails when one tick ticks a second box
[226/252] tests/browser/items-8-12.spec.ts:103:9 › 8. Small Claims (questions): a story with threats and fear shows the safety notice on the first screen, once: not again on the case page
```

**Cause: an intermittent save timeout on staging, not #570.**

- **#570 does not touch this code.** It changes only the acceptance script, its docs and suite, `notInCi.json`, `verifyCanlii.ts` and two workflow files. It does not change this spec or any product code. PROVEN (`gh pr diff 570 --name-only`).
- **The page shows the save timing out.** The failed run's error context shows the alert "signal timed out" with "Retry saving intake". The save to `/api/cases/facts` has a 10-second limit in the browser (`CASE_REQUEST_TIMEOUT_MS`, `positionSave.ts:64`; `IntakeRecovery.tsx:339-343`). The save timed out before staging answered, so no response came. PROVEN that the page showed the timeout. NOT PROVEN which request timed out.
- **The same shard passed elsewhere.** It passed on main's latest run (65a3424a, #570's base, run 46087502040) and on #570's previous commit (ec39993f, run 46109657478). PROVEN.
- **The same line has failed the same way on two other branches:** `names-unhidden` 7555c0b2 (25 Nov, run 45693080165) and `one-asker-story-facts` 07cd4714 (27 Nov, run 45991288186). PROVEN.
- **No test change.** The test is right to fail when a save does not reach the account. Retrying or a longer wait would hide a real product fault: the open #567 save timeout, and the raw "signal timed out" message (rule (c)). The fault is product code, which this task does not touch.

Other shard on main's latest run: browser-regression (1) failed `understood-other-party.spec.ts:46` ("Kind of claim you chose" not found). It failed the same way on #570's previous commit (run 46109657478) and on `one-asker-registry` and `one-asker` runs. It passed on #570's latest run. PROVEN. Its cause: NOT PROVEN.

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
- **Open PR:** #570, the acceptance script, tests only. For Jason to merge once browser-regression (2) passes; its
  failure was an intermittent staging save timeout, not #570 (above), and the job is re-running.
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
