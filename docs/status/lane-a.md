# ROUND 21 (7 Dec 2026)

> **Rules in force (9 Dec 2026):** `CLAUDE.md` and `docs/PLAN.md` on `main` ("The current work", the merge gates, "Decisions
> in force"). This file is a dated log: a rule written below that disagrees with them is history. Marked "replaced on
> 9 Dec 2026" below: the 2 Dec "complete prompt is the one in force", the 2 Dec autopilot order and exit test, and the 1 Dec
> rule that page 1 writes the story's values as the person's answers (#610, "stated facts never asked"). The `case-workspace`
> lines below are history: it is never touched (9 Dec 2026).

## ROUND 22 (8 Dec 2026, night)

- PART A, THE JUDGE: CALIBRATED on #705's preview (b034ac9a). 38 Chrome findings (comment 7530260014): 33 caught on the first pass, 5 after one fix to the driver or the reader instruction (never the site) and a single-story re-run or re-read, 0 missed. Readers fail 10 of 10 stories, as Chrome. Side-by-side: docs/status/live-run/judge-calibration-705.md. Driver and instruction: branch test/judge-readers (63505d5b), tests/browser/judge/. Cost: 24 story readings (driver faults the real site exposed). 8 staging accounts left (@example.test, listed in the file). Extra findings Chrome did not report are listed there (5 possible real problems, 3 likely false alarms). The readers' false-alarm rate: NOT MEASURED.
- Open PRs: #706 (B10 safety halt; the judge's run on its preview and the everywhere review are in progress), #708 (B11 fixtures; no site code), #709 (correction 1: the heavy browser workflows manual-only; CI only). #707 parked (Part D). B1 pushed as fix/b1-step-words (1a9d7f3a); its PR waits for a slot.

## OWNER'S NOTE OF 8 DEC (night): items 1, 2 and 4 answered

1. CHROME PREVIEW: draft PR #705 "Chrome check: READY-SC main 629aa4eb, do not merge", branch preview/chrome-ready-sc-8dec, newest commit b034ac9a (one empty [vercel build] commit on 629aa4eb). Preview: Ready (deployment 8388583336, state success), https://courtsimplified-platform-gls8n6iv1-kmagrum45-2765s-projects.vercel.app. Not merged.
2. SAFETY.
   (a) Two commits, both deliberate:
       - sc-safety-check: dd7fedc0 (#269, 11 Oct): "Ask the safety question only when the story suggests danger", the owner's direction of 10 Oct. questionBank.ts:1016 appliesWhen safetyConcernMentioned; orchestrateIntakeTurn.ts:359 still runs the safety pass on every turn's text. The three fixtures' stories have no danger words, so the question is rightly not asked.
       - sc-evidence-available: 3019be3e (#463, 20 Oct): the intake asks only the "initial" set (selectQuestions.ts:126 initialQuestion; orchestrateIntakeTurn.ts:483, 487, 568, 639, 759 pass "initial"); evidence is not in it. #463's body: "Initial-versus-optional fixture differences are documented rather than silently accepting generated output", naming docs/INTAKE_RECONCILIATION_REPORT.md, which is NOT on main. So intended, but the .expected.md files were never updated (CLAUDE.md s. 7 breach since 20 Oct). Not changed: owner's call.
   (b) LIVE, on #705's preview, one Small Claims story with danger words ("he threatened to hurt me, and I am afraid of him. I don't feel safe at home."), signed up through the preview's own form: POST /api/intake/safety-check 200, classification immediate-danger; page 1 shows home-safety-halt with the 911 sentence and the four support lines; no questions or reading card; the footer 911 line shows. THE SAFETY CHECK RUNS. Seen: the page's Continue button still shows under "this intake cannot continue right now" (not pressed; not tested). One staging account left (@example.test).
4. FILE COUNT: 374 at b96a4fcf, 394 at 629aa4eb: 20 added, 0 removed. 11 aiContext/* (#677 builder skeleton), aiContext/savedCase.ts (R5 first group), caseFile/otherParty.ts (#679), parties/otherPartySuggestion.ts (#703), caseFile/amounts.ts (story 26 amounts), format/dollarFigures.ts (#693), caseFile/stepPractical.ts (#682), caseFile/sideOfStep.ts (#683), caseFile/dateSlots.ts and caseFile/stepAsks.ts (served-day slot). Each is a new one-owner module; the copies they replaced were removed in place, not as files.

## READY-SC REPORT (8 Dec 2026, evening). Every number from a run named beside it.

Main: 629aa4eb (#704 merged). The full live run on #704's preview (5b961db9, the same site code as main now): run 48122280076.
- Pages: 324 pages, 0 failing (26 of 26 stories, 28 routes).
- AGREEMENT: total 0 (DIFFERENT 0, WRONG 0, MISSING 0, ASKED AGAIN 0); not shown 315 of 1512 cells.
  - By fact: side 0, other party 0, date 0, where 0, office 0, amount 0, kind 0, form 0, fee 0.
  - By story (agreement.json byStory): every one of the 28 routes is 0 (1-24, 26, 8 and 8b stop-and-review). SAME cells per route 37-48.
- ASKED TWICE: total 0 in 28 stories.
  - Counter extension to cards, chat and law replies: DONE. tests/browser/harness/askOnce.ts:32-34 reads the story-reading card ("What we still need to know"), "A few questions the law raises" (sourced-question-current) and every question sentence in a chat reply.
  - One gap, for stream c+d: page 2's new "Can you give the exact date?" (stage-answer-date-held, data-asks="yes", #701) is not recorded as an ask (askOnce.ts:226 records only stage-answer-date-later).
- OWN-WAY "N of M" (each fact's guard, run on 5b961db9):
  - side 0 of 133 (KEPT R6 9, pending the reviewer)
  - other party 19 of 99
  - date 0 of 10
  - where (the step): NO COUNTER (test:step-one-owner prints none)
  - court office 5 of 30
  - amount 2 of 13 (its reader: 0 of 23)
  - kind of claim 14 of 37
  - form 11 of 26
  - fee: counted with form (fix-form-fee-one-owner.md); no counter of its own
- Facts the builder carries: BUILDER CARRIES 7 of 9 (test:ai-context).
- AI sites not on the builder: 15 of 21 (test:ai-call-sites: 21 sites in 19 files, 3 exempt, unreachable 1, bypass 0).
- Clean-up counters (stream e; counted on main 36b5e291 against docs/status/engine-inventory.md of 6 Dec):
  - engine files (*Engine.ts under src/lib): 35 (inventory 35)
  - files under src/lib/case-system: 394 (inventory 374)
  - DELETE verdicts left: 12 of 14 rows' files still on main (structureStory.ts gone #681; resolve-stage route gone #692)
  - duplicates (MERGE INTO rows): 14 of 14 still on main
- Streams:
  - (b) AI sites: no open PR; last merged #690 (builder 1) and #692 (resolve-stage route), 7 Dec. 15 of 21 sites still off the builder.
  - (e) clean-up: no open PR; last merged #678 (inventory, 0 UNKNOWN) 7 Dec and #681 (structureStory.ts) 8 Dec. 12 DELETE rows and 14 MERGE rows left.
- Today's merges, each with its own full run: #701 dates (agreement 17 -> 9), #702 served day on page 2 (9 -> 6), #703 other-party suggestion (6 -> 0), #704 one sentence one story fact (0; story 12's sentence once on all 8 screens).
- FOUND, NOT FIXED (owner's call): the paid fixture run 48082374943 shows all three fixtures now run 7 turns, not 9. sc-evidence-available and sc-safety-check are no longer asked, and evidence ends "" against the committed .actual.md of 29 Sep. The .expected.md files still list both questions. This is a change on main, not one of today's PRs.
- NEXT: the owner's Chrome run on the ten stories.

LATE AFTERNOON 8 DEC (lead). MERGED #700 (other party part 2, #691's three commits re-applied on main) as 337ed75a: 39 of 39 on 1076739d, CLEAN, read the same turn. Its full run 48041306459: 322 pages, 0 failing; ASKED TWICE 0; AGREEMENT 17 = main's, every fact equal. Form 10A's Defendant boxes read the other party (were blank); the forms' other side, saved title, case review, drafts, older PDF fill read otherPartyOf; Small Claims never writes the reading's name as an answer without a click; BUILDER CARRIES 7 of 9 (floor raised); other-party guard OWN-WAY 19 of 99 (main was 65 of 96; 33 R6 reasons for a reviewer). Local: check-oracles, child-support-draft, no-filenames-to-model, stage-resolution fail on main 0e09a72d too.
OWNER'S DECISIONS 8 DEC (answers to the three questions): (1) a date held to the month reads "March 2026 (day not given yet)" on every page; the exact day is asked once, on page 2; never again once given or declined. (2) Other party not confirmed: the story's name as a suggestion with its source and "Is this right?", the same on page 2, the case page and the Forms page; one confirmation updates every page; form boxes fill only after confirmation. (3) Story 12: one owner for "What was paid"; paid fixture first; never hidden on the page. (4) Then the READY-SC report.
MERGED #701 (decision 1, dates one wording; the exact day asked on page 2 only, with "I don't know the day" kept) as e1e4f036: 39 of 39. Its full run 48076228529: 334 pages, 0 failing; ASKED TWICE 0; AGREEMENT 9 (from 17): date 11 -> 3, otherParty 6.
MERGED #702 (page 2 lists the served day) as fd1617de: 39 of 39. Its full run 48090909544: 331 pages, 0 failing; ASKED TWICE 0; AGREEMENT 6 (from 9): date 3 -> 0; only otherParty 6 left.
MERGED #703 (decision 2, other party suggestion) as 36b5e291: 39 of 39 (one fix on the way: test:chrome-pass-2 pinned a moved line; rewritten to the property). Its full run 48108273025 (preview of 9e3bdbc9; the head 1495eb78 changed only a test file, so Vercel built no new preview): 328 pages, 0 failing; ASKED TWICE 0; AGREEMENT CELLS: total 0 (different 0, wrong 0, missing 0, asked again 0); every fact 0.
OPEN: #704 fix/story-sentence-once (decision 3), rebased on 36b5e291. Shared files: src/lib/case-system/flow/storyStated.ts, scripts/verification/verifyScFlowCore.ts.
NOTE FOR STREAM c+d: the asked-twice counter (tests/browser/harness/askOnce.ts:226) records "stage-answer-date-later" but not page 2's new "stage-answer-date-held" with data-asks="yes" ("Can you give the exact date?", #701). Asked on page 2 only today, so nothing is missed now, but the counter should record it as an ask.
WAS OPEN (#703), files: Shared files: app/_components/OtherPartySuggestion.tsx (new), app/_components/PartiesStep.tsx, app/_components/UseSuggestion.tsx, app/builder/_flow/CaseTogether.tsx, app/cases/_components/CaseFilePanel.tsx, src/lib/case-system/parties/otherPartySuggestion.ts (new), src/lib/case-system/parties/parties.ts, src/lib/case-system/copy/askCopy.ts, scripts/verification/verifyOtherPartyOneOwner.ts, verifySuggestionsOffered.ts.
PAID FIXTURE RUN 48082374943 (story review, on fix/story-sentence-once 6453116a): fixture harness success (3 of 3 written); accuracy eval 44/47 (overconfident 1: advice-should-i-settle; 2 unsure); retrieval 12/12. Decision 3's file (flow/storyStated.ts) is NOT in the fixture harness's import closure (importClosureHash.mjs: 348 files, storyStated.ts not one), so this PR changes no fixture output. FINDING FOR THE OWNER (main, not today's PRs): against the committed .actual.md of 29 Sep (5a79656f), all three fixtures now run 7 turns, not 9; sc-evidence-available and sc-safety-check are no longer asked, and evidence ends "" though each fixture answers it. The .expected.md files still list both questions (unpaidInvoiceClean.expected.md:47, :49). Not fixed here: a guided-pipeline change since 29 Sep, unexplained in any .expected.md (CLAUDE.md s. 7).
READY LOCALLY, waiting their turn (one PR at a time):
- fix/other-party-suggestion 9553fda3 (decision 2, the 6 otherParty cells): one owner parties/otherPartySuggestion.ts; page 1's three choices moved to parties.ts withOffer*; new app/_components/OtherPartySuggestion.tsx on page 2 (CaseTogether.tsx) and the case and Forms pages (CaseFilePanel.tsx). Shared files: app/builder/_flow/CaseTogether.tsx (also #702: waits for it), app/cases/_components/CaseFilePanel.tsx, app/_components/PartiesStep.tsx, app/_components/UseSuggestion.tsx, src/lib/case-system/parties/parties.ts, src/lib/case-system/copy/askCopy.ts, scripts/verification/verifyOtherPartyOneOwner.ts, verifySuggestionsOffered.ts.
- fix/story-sentence-once 6453116a (decision 3, story 12): pushed without a PR; the paid fixture run (story review, test:fixtures) is running on it first, as the owner asked: run 48082374943. FINDING: the owner's note named two sources for "What was paid"; run here, storyReader.ts paymentHistoryOf gives nothing for story 12 ("I already paid" does not match its "I paid" pattern), and Small Claims drops it anyway (READING_ONLY_FACTS). Both copies come from the checked AI reading (clause under paymentHistory, whole sentence under responseFacts). Fixed in withStoryStated: a fact whose words are held whole in another story fact's is not offered; the larger keeps the sentence. Shared files: src/lib/case-system/flow/storyStated.ts, scripts/verification/verifyScFlowCore.ts (also #702).

AFTERNOON 8 DEC (lead). MERGED #699 (top line on page 1/2 counted from the case's days, one count with the case header) as 0e09a72d: 39 of 39 on 6130dd6e, CLEAN, read the same turn. Its full run 48030515962: 334 pages, 0 failing; ASKED TWICE 0; AGREEMENT 17 (from 18): where 1 -> 0. By fact now: side 0, otherParty 6, date 11, where 0, office 0, amount 0, kind 0, form 0, fee 0 -- every remaining cell waits on owner question (1) or (2) below.
OWNER QUESTION (3), found, not changed: story 12's case page can show one sentence twice ("What was paid" and "The facts you disagree with" both holding "I already paid her $600 in June, and the fridge I bought for us cost $900"): paymentHistory comes from the AI reading or storyReader.ts paymentHistoryOf (the whole sentence that mentions a payment), responseFacts from the AI reading; when both take the same sentence the page shows it twice (rule (f) failed once in 47989539644, passed alone). Changing how the story is split is an intake change (CLAUDE.md s.7: the billed fixture run). Options: (a) the case page shows a sentence once when two facts hold the same words, or (b) the reading keeps each fact to its own part (intake change, fixture run). Which?
OPEN PRs: none from lane a.

MIDDAY 8 DEC (lead). MERGED #698 (case page's card opens on the story's step) as b09c44ce: 39 of 39 on f277ad90, CLEAN, read the same turn. Its full run 48021264244: 325 pages, 0 failing; ASKED TWICE 0; AGREEMENT 18 (from 19): form 1 -> 0, nothing worse. By fact now: side 0, otherParty 6, date 11, where 1, office 0, amount 0, kind 0, form 0, fee 0.
OWNER QUESTIONS (17 of the 18 cells wait on them):
 (1) DATES, 11 cells, all Forms page: a month-only date reads "March 2026 (day not given yet)" there and "March 2026" (in "We have the month: March 2026. Can you give the exact date?") on the step and case pages. Same words everywhere: (a) "March 2026" on the Forms page too, or (b) keep "(day not given yet)" everywhere?
 (2) OTHER PARTY, 6 cells, stories 8/8b stop-and-review only: the person presses "Show me my case" without confirming the name the story gave, so page 2 says "Not known yet" and the case and Forms pages show no line (suggest, never decide: an AI reading is never applied without a click). The answer key still expects the name; rule (y) already exempts this route, the agreement check does not. Either the key follows rule (y) (c+d), or the pages show the story's name as a suggestion with "Is this right?" (site change). Which?
NEXT (no question needed): story 26 page 1 "where": situation.ts:300's rule says the counted line is used where the days are to hand; page 1 (SituationQuestions.tsx:223) has the served date but calls situationLineParts without them. Then: story 12's two story facts holding the same sentence.

MORNING 8 DEC, 3 (lead). MERGED #697 (step: one step on every page) as 529824ae: 39 of 39 on c0e0e34d, CLEAN, read the same turn. Its full run: total 19 (where 4 -> 1).
OPENED #698 fix/step-from-story-case-page: the case page's card opens on the step the story gives, as page 2's does; one owner caseReader.ts stepAndQuoteFromStory (page 2's two inline lines moved), the case page's condition from caseStageOf ("already-started"). Guards: step-one-owner +3 (proven to fail with the old case page), case-reader's pinned text replaced by the function's result. Expect: story 21's case-page form 1 -> 0. Found, not changed: verifyCaseEvents, verifyCaseLoadRestore, verifyMountConditions, verifyNoStaleIntake fail on main 529824ae too.
OPEN PRs AND SHARED FILES: #698 only: app/builder/page.tsx, app/cases/[id]/page.tsx.

MORNING 8 DEC, 2 (lead). #697 full run 48011096155 on 7b8e0317: 318 pages, 0 failing; ASKED TWICE 0; AGREEMENT 19 (main 22): where 4 -> 1, nothing worse. CI: browser-regression shard 1 failed in tests/browser/stage-rule.spec.ts (3 courts): it expected the step's question in the top line, the wording #697 replaces by the step's title; shards 2-4 were cancelled by GitHub, not failed. Fixed in c0e0e34d (the spec reads the owners: situationLineParts' step words; the case header caseStageLine). Every other spec reading situation-line checks only the head (unchanged). For c+d: tests/browser/acceptance/step-live.spec.ts:87-88 still expects `now: “<userQuestion>”` (in no workflow).
Left after #697 (read from screens-21.json / agreement.md of the run): (1) story 21 case page, form MISSING: the case page's "Your next step" card says "Where is your case: Not known yet. Add it" because the start answer was "not sure" (StageAnswerPanel.tsx:1554 startingStep = savedStep || (stepNotSure ? "" : suggested)); page 2 already suggests the step the story gives (builder page.tsx:1339), the case page does not. Next step PR: the case page follows page 2's rule. (2) story 26 page 1 "where": the top line says the step's question ("They are suing me back -- do I have to respond to that too?") where the other pages say the counted words; on main the same words were not tagged, so not compared.

MORNING 8 DEC (lead). MERGED #679 (other party, one owner) as 34e34a7d: 39 of 39 checks success on 48b55441, mergeable CLEAN, read the same turn. Its full run 48004067579: 326 pages, 0 failing; ASKED TWICE 0; AGREEMENT 22 = main's 22, no fact worse; otherParty stays 6 (stories 8/8b stop-and-review, which #679 does not reach; #691 is to). Full local CI list on its merge: 312 pass; failures only the 9 laptop-only ones, places-list (local branch name -wt) and assistant-context (Turbopack refuses the worktree's node_modules link, before any check).
OPENED #697 fix/step-one-owner-3, replacing #688: #688's three step commits re-applied on main 34e34a7d (its branch was stacked on old copies of #683/#685; merging main into it would have brought them back). CaseFactsPanel now carries the step (main moved the case page's call there in #682). tsc 0; 13 guards and every suite reading a changed site file pass (forms-case-isolation needs the database). Expect: "where" 4 -> 0 and story 21's form 1 -> 0.
OPEN PRs AND SHARED FILES: #697 only: StageAnswerPanel.tsx, CaseFilePanel.tsx, CaseFactsPanel.tsx, FormsWorkspace.tsx, SituationQuestions.tsx, layout.tsx, situation.ts.

NIGHT 3 (lead). MERGED #696 (form and fee on page 2) as 9eb5f6d6: 39 of 39 checks success on b1277b4d (ask-once shard 3 failed once on GitHub's runner, Docker network, before any test; re-run passed), mergeable CLEAN, read the same turn. Full run on b1277b4d: total 22 (main 36), form 1, fee 0; story 12 re-run alone (47992984993): 12 pages, no failing row (the summary's "27 failing" is the 27 runs not asked for, liveTable.ts:69-73).
#679 (other party): main taken once (after #696); 7 conflicts resolved by hand: CI yml and package.json kept both guards; IntakeReviewPanel heldWords = #679's otherPartyOf + main's side label; IntelligenceOverviewPanel dd = #679's "Parties recorded" tag + main's SNAPSHOT_FACT and data-slot; CaseFilePanel imports #679's otherPartyOf + main's side (partyNames no longer used); CaseTogether both imports; VERIFICATION_SUITES.md regenerated. tsc 0; other-party, form, amount, stale-copies, change-path, chrome-pass-2, case-file-guard, site-map pass. Full local CI list running.

NIGHT 2 (lead). #696 full run 47989539644 on b1277b4d (final rebase): 328 pages, 4 failing; ASKED TWICE 0; AGREEMENT total 22 (main 36): form 8 -> 1 (the 1 is story 21's case page, step not saved), fee 7 -> 0, nothing worse. The 4 failing pages are all story 12, rule (f): the case page and Forms tab showed "I already paid her $600 in June, and the fridge I bought for us cost $900" twice. PROVEN from screens-12.json of both runs: this run's AI reading put the whole sentence in "What was paid", the same words as "The facts you disagree with"; in #695's run (47986336535) "What was paid" held only "I already paid her $600 in June". #696 changes no AI code. Found, not fixed (new list item): two extra facts of the story ("What was paid", "The facts you disagree with") can hold the same words and the case page shows them twice. Story 12 re-run alone: 47992984993. CI ask-once (3) failed on GitHub's runner (Docker could not set up the database container's network, before any test): re-run when the workflow finishes.

NIGHT (lead). MERGED #695 (rough date held, the owner's wording) as 1658bf19: 39 of 39 checks success on e99f144e, mergeable CLEAN, read the same turn. Full run 47986336535 on its preview: 331 pages, 0 failing; ASKED TWICE 0 (main 7); AGREEMENT total 36 (main 56): date 31 -> 11, asked again 28 -> 0; no fact worse. Found, not fixed: 8 new DIFFERENT date cells, all on the Forms page (stories 1, 2, 4, 8b x2, 18, 20, 22): it writes "March 2026 (day not given yet)" where the step page and case page now write "March 2026" inside "We have the month: ... Can you give the exact date?". Same month; only the tail differs. Next: one held-words owner for every page (or c+d's check treats the tail as the same fact) -- owner to say which.
#696 took main once more (b1277b4d, after #695); tsc and its suites pass locally; CI and its one full run next. Order unchanged: #696 -> #679.

LATE EVENING (lead). MERGED: #681 (structureStory.ts deleted, no caller; no page change) as 88e23d80, 38 of 38 checks success on 135b04c4, read the same turn.
#696 (form and fee on page 2): full run 47978080971 on 7660ca64: 326 pages, 0 failing, AGREEMENT total 49 (main 56): fee 7 -> 0, form 8 -> 8. Cause of form 8, read from the run's agreement.md: page 2's filled "Form 10A, filled in from your case" box (CaseTogether.tsx, shown after "yes" to a claim of their own) carried data-fact="form", so page 2's form read 10A in stories 5, 10, 12, 13, 14, 17, 24. Fixed in 53f2af95 on #696 (data-other-step="form"; test:form-one-owner fails if it returns, proven by restoring the old line); the branch also took main once (88e23d80). Needs CI and one full run, then merge. The 8th form cell is story 21's case page: no step saved on the case ("Where you are" Not known yet), so no form: the step-owner fix (fix/step-one-owner-2, #688's replacement).
#695 (rough date held, owner's wording 7 Dec): CI on e99f144e; rebases once after #696 merges, then its one full run.
#679 (other party): shares CaseTogether.tsx with #696 and conflicts with main in the CI yml: waits for #696 (rule 4), then rebases once.
OPEN PRs AND SHARED FILES: #696 CaseTogether.tsx, NextStepPractical.tsx, ResultsBlocks.tsx, verifyFormOneOwner.ts; #695 StageAnswerPanel.tsx, askCopy.ts, deadlines-one-place.spec.ts; #679 CaseTogether.tsx (with #696), IntakeReviewPanel.tsx, IntelligenceOverviewPanel.tsx, CaseFilePanel.tsx, CI yml, package.json.

EVENING (lead). MERGED: #687 kind of claim as 75231f5f (38 of 38; full run 2f67a3e9 270 pages 0 failing, total 159); #684 amount as 8b3f8d99 (38 of 38; full run be311fcc 276 pages 0 failing, total 154; only new person-facing words: the label "The claim against you"). Owner's decision on #682 story 11 applied (d4ab7036): the page shows the step's forms; the key's new { stepForms } entry is expanded from STEP_PRACTICAL; live run on 1e6d6c04: stories 3/7/11 227/212/211 PASS 0 FAIL. CI failures found and fixed: #679 chrome-545-round B7 expected "Other side:" (now OTHER_PARTY_LABEL); #682 notice gate's stage-answer entry; #683 story-pack, retest-470 and story-change-every-flow side pins (now sideLabelOf); #690 intake-reliability read answers from the request body (now from the saved case the request names); #693 a comment naming statedDollarAmounts. Each merge into main re-conflicted the open PRs on the CI list and package.json (each fact PR adds its guard in the same place); resolved with both kept, checks run locally, pushed: #682 46a25c87, #683 14892926 (then CI startup_failure on c089db94, re-triggered by an empty commit 6f9ef673), #679 9ee11a6e, #690 33d47070, #693 ec7c9a82, #694 c84aa065. Local runs to save CI rounds: all 318-321 CI checks on #682 and #693 (9 fail on the laptop only: database, build, billed, openai-cost fails on main here too); all 55 browser-regression specs on #683, #690, #679 deployments: 228 passed 0 failed each. Open: #682, #683, #679, #690, #693 in CI; #694, #685, #688, #691 stacked.

CORRECTION (lead): the scoreboard above said side "OWN-WAY 15 of 133 (#683 guard)". Wrong: 15 of 133 is main's count (read from #690's CI log). #683's guard (c22282c0) prints "OWN-WAY PLACES: 0 of 133; KEPT (R6) 9, pending the reviewer"; the earlier reviewer found 2 of the kept rows own-way (caseReview.ts:102/264), 1 rejected keep (row 10, chat role into the side slot) and 1 missed place (Family normalizeStage, Job 6). #683 merged with main as c22282c0 (its CI failed only because main's #692 deleted the resolve-stage route the branch still had).

MERGED (each: every check success on its head, read the same turn; mergeable CLEAN; no new legal wording): #689 asked-twice harness as 4761333c (38 of 38; full run 47819823118 268 pages 0 failing, asked twice 8); #686 court office part 1 as 0d98798f (38 of 38; full run 47820776282 on 712e8ef1, 269 pages 0 failing, total 159; only new person-facing words: the form-box hint "Copy the court office's address and phone number from the claim."); #692 delete /api/case/resolve-stage as 6450936d (38 of 38; no caller on main, read with git grep). After these, #684, #687, #682 conflicted on the CI list and package.json (two new guards in the same place): main merged into each, both guards kept, builder floor set to the measured count (#684 4, #682 5, #687 3); tsc 0 and the guards, places list, site map, case-file guard, reachability exit 0 on each; pushed 9800eb6a, 4cd01a3a, 7f3d86ac; CI re-running. Full runs verified against the deployment records (which build each run tested): all match. #683 run 47821662829 tested e05b532f: 270 pages, 1 failing (story 17 y1 offer); re-run of story 17 on the same deployment 209 PASS 0 FAIL; cause NOT PROVEN. #691 run tested 6dfbf02e: 280 pages 0 failing, total 160, otherParty 6 (same as main). #687 run tested 2f67a3e9: 270 pages 0 failing, total 159.

BREACH (lead, 7 Dec ~14:00 UTC): four full runs ran at once (#683 47821662829, #691 47822544947, #687 47826466245, #690 47857222536); the limit is two. Cause: the lead dispatched #690's run while three were still queued, and GitHub started all four when runners freed. Cancelling is refused by the permission check. Rule from now: dispatch a full run only when none is queued and at most one runs. Results so far: #686 47820776282 269 pages 0 failing, total 159; #688 47821633615 (holds #683+#685) 274 pages 0 failing, total 121 (side 0, date 3, where 1); #685 47821657426 271 pages 0 failing, total 124. #683 CI fix 2700049e (story-pack side checks read the one label; Civil/Family review now shows "Bringing the case (applicant)" etc.).

REPORT FOR THE OWNER'S RETURN (7 Dec, afternoon). Merged this stretch: #678 only. No fact PR merged: each waits for its own CI in the GitHub queue (56 runs queued, 2 running; most of the queue is CI for superseded heads; cancelling them was refused by the permission check, so it is the owner's call).
SCOREBOARD (counts from each guard; reviewer-checked where marked): side OWN-WAY 15 of 133 (#683 guard; reviewer: 2 own-way + 1 rejected keep + 1 Family miss, part 2 pending); dates 0 of 5 (#685); step: no guard yet (#688); other party 19 of 99 (#691 guard after fixes; reviewer counted 20 of 99 before the last fix); amount 2 of 13 (#684) then 0 of 23 dollar reader (#693) and 0 of 13 limit (#694); court office 5 of 30 (#686); kind 14 of 37 (#687); form+fee 11 of 26 (#682). Builder carries 2 of 9 on main (3-4 per PR once merged). AI sites not on builder 17 of 21 on main, 15 with #690. Agreement cells on main 164; asked twice on main 1 (8 with #689's harness). Facts finished 0 of 9 (none merged).
FULL RUNS (GitHub, from main): #684 47820307616 276 pages 0 failing, total 154, amount 0 -> MERGES WHEN CI GREEN. #682 47820433774 267 pages 1 failing (story 11 T11-07 Form 7A key: owner question), total 68 (form 8, fee 7) -> HELD for the owner. #689 47819823118 268 pages 0 failing, asked twice 8, total 159. #690 earlier 47755692903 270 pages 0 failing, 159; needs a new run (99e17044). Queued: #683, #685, #688, #686, #687, #691 (old head).
CI FIXES PUSHED BY THE LEAD: #684 cf74b4dc (places list); #682 4fcc8e64 (two checks followed CaseFactsPanel); #690 99e17044 (two new side readers went through sideWordOf); #683 e05b532f (forms top line side through knownSideOf).
OWNER QUESTIONS OPEN: (1) story 11 answer key: Form 7A expected on "Your case, together" when noted in default (#682 holds on it); (2) stories 8/8b "not sure" kind: offer the story's kind once anyway? (rule 4); (3) cancel superseded queued CI runs?; earlier: test:openai-cost on main, s.3 strategy output without STRATEGY switch, s.2 not-verified doctrine seeds.

UPDATE (afternoon): AMOUNT is three stacked PRs: #684 (two labelled values; CI fix cf74b4dc: places list named aiContext/amount.ts) -> #693 (one dollar reader, guard OWN-WAY 0 of 23, R6 8) -> #694 (one Small Claims limit owner, utils.ts ONTARIO_SMALL_CLAIMS_LIMIT from saved O. Reg. 626/00 s. 1 (1); guard OWN-WAY 0 of 13, R6 1 = reviewed library sentences keep their wording, G7). Fast loop story 26 on #693/#694 previews: 0 failing, amount:0. OTHER PARTY #691 6dfbf02e: independent reviewer counted 20 of 99 and found an R4 path (a court-choice click wrote the AI-read name as answered); stream fixed it (accepted only on a non-SC court; guard checks it) and moved row 83: guard 19 of 99 (R6 33), reviewer to recount; the court-choice click is proven by source guard only (harness never clicks it). #682: CI failure fixed (4fcc8e64: verifyTimeRanOut and verifyOneDeadlineSource now follow the case page's facts into CaseFactsPanel). #689 full run 47819823118: 268 pages 0 failing; ASKED TWICE 8; agreement 159. Full runs running: 47820307616 (#684), 47820433774; queued 6. Owner question (stream a3b): stories 8/8b answer "not sure" to the kind, so every page shows "Not known yet"; should the story's kind still be offered once? (changes owner rule 4; not done).

MERGED #678 (engine inventory table, 0 UNKNOWN; docs and two diagnosis scripts only) as 43a26ca4: every check success on 748c0497, read the same turn. Stream a2: #691 (other party part 2, head 1f34e25a) fixed the reviewer's rows: row 42 R4 breach fixed (the AI-read name is now an offer to confirm on page 1, story 17 seen live), generate-form's own name search deleted, caseDrafts.ts yourStoryDraft deleted; guard OWN-WAY 19 of 96 (31 kept with R6 reasons), to be recounted by a reviewer; full run 47822544947 queued. Waiting: seven full runs queued on GitHub (#684 47820307616, #683 47821662829, #685 47821657426, #688 47821633615, #691 47822544947, two more), CI of 11 PRs queued (GitHub runner queue). No fact PR merges before its own CI and its full run are in.

MERGED #680 (agreement check, counter, workflow) as 31a18f3d. Full GitHub runs (agreement total; main 164): #683 side 147 (side 0); #684 amount 154 (amount 0, 0 failing); #685 dates 124 (date 3, asked again 0; 1 failing: story 26 20 days to defend missing, regression); #688 step 120 (where 0; 9 failing: stories 5/17 stage line says time still running though passed, regression of the 4 Dec story 17 failure); #682 form+fee 68 (form 8, fee 7, missing 8; only failing row story 11 Form 7A key, owner question); #686 office 169 (no change, as expected); #690 AI sites 159 (same as main). All streams told to rebase on main.

MERGED #677 (AI context builder) as 269b8eeb: 37 of 38 checks success on 8f42c46c, the remaining one the report-only matrix report. Stream b (AI sites) started. Acceptance workflow fixed (1271f07a on #680 branch): one concurrency group per preview commit (dispatches had been cancelling each other). Asked-twice baseline on main now 8 (#689). Side column 0 on #683 preview (22 on main), where:58 regression fixed and being re-measured. Queued GitHub runs: main baseline 47750038407, #683 47750041364, #685 47747898201, #682 47746196285.

FULL RUNS MOVED TO GITHUB: acceptance run 47738418856 (target=preview, preview of main 974b5add, story 1, from #680 branch): 10 pages, 0 failing; ASKED TWICE 0; AGREEMENT CELLS total 5 (different 1, missing 4). Previews not protected (no bypass secret needed). Pre-merge full runs now on GitHub; laptop for fast loop only. Cancelled 11 superseded queued CI runs (GitHub queue was 35 queued). Agreement baseline main with MISSING: 169. PRs: #677 builder (CI), #678 table, #679 party, #680 agreement, #681 delete, #682 form+fee (fixing reviewer M1-M4), #683 side (fixing reviewer: 4 own-way), #684 amount (story 26 proven; confirm-once added).

STREAMS (origin): a1 side PR #683 fix/side-finish-2 8c4af271 (15 rows: 6 moved, 9 kept with reasons; sideLabelOf); a3 form+fee PR #682 fix/form-fee-one-owner d89103a2 (one owner practicalFor; Forms tab opens after confirmation); a2 other party PR #679 f9b8d7c1 (y2 32/32 PASS on main: symptom not reproduced; de-duplication only), amount in progress; c+d PR #680 20560fbd strict baseline 63 (side 22), MISSING type and CI workflow next; e paused, #678 table (allow-list fix 748c0497), #681 first deletion. Merge order: #677, #680, then fact PRs, each rebasing same day (shared files). Previews are NOT behind Vercel protection (no-cookie request reaches our site-password middleware; no bypass secret used by any run).

AGREEMENT BASELINE ON MAIN (b96a4fcf, PR #680 test/agreement-counter, 26 stories, 271 pages 0 failing rows): AGREEMENT CELLS: total 43 (different 21, wrong 21, asked again 1); not shown 541 of 1512; by fact side:0 otherParty:2 date:13 where:6 office:0 amount:5 kind:10 form:7 fee:0. ASKED TWICE: total 1. Side and Where-you-are being made strict on wording (owner table counts wording differences), baseline to be re-run. Memory limit: laptop at 32 MB free with five streams; heavy commands now serialized ($TEMP/heavy.sh); stream e paused. Open PRs: #677 builder (reachability fix in progress), #678 clean-up table (corrected after review), #679 other party (not live-proven; live check y2 queued on main), #680 agreement check, #681 delete structureStory (live run not done).

UPDATE: #676 merged as 974b5add (38 of 38 check runs on 7fcd0c0c). #677 places-list fix pushed (33ddcc27), CI re-running (the earlier typecheck-and-build failure was the places list on b98101f2). #678 (clean-up table, 0 UNKNOWN, static method, executed column UNMEASURED) reviewed by a separate agent: 56 rows checked; 4 DELETE verdicts refuted (masterCaseBridge, elementProofEngine, contradiction/credibility unproven, authorityRetrievalEngine partly); stream e correcting the table before deleting. Owner questions raised: s.3 strategy output in CivilIntake without STRATEGY switch; s.2 not-verified doctrine seeds feeding the live chat.

Merged: #675 as b93bed9f (39 of 39). Open: #676 (asked-twice counter), #677 (AI context builder skeleton, carries 2 of 9 of the nine facts). Streams running (own worktrees): a1 side/dates/step, a2 other party/amount, a3 form+fee/court office/kind of claim, c+d counter extension and agreement check, e clean-up (coverage, table with 42 UNKNOWN, deletions). Stream b (AI sites) waits for #677 and the coverage run. Live-run queue wrapper with priority: $TEMP/liveq.sh (counters 1, facts 2, AI sites 3, clean-up 4). Checkpoint 9 Dec: counters built with baseline; UNKNOWN rows 0.

# ROUND 18 (6 Dec 2026): ONE-WEEK TARGET READY-SC by 13 Dec

PROGRESS: Job 2 PR #675 (fix/case-record-at-start, a4b68bb0): row-at-first-question already holds on main (live check PASS); A1 back-forward 53 PASS on main; Chrome on main: refresh stable; tab-copy key renamed; context builder gives 3 of 9 facts. PR preview 26 stories 270 pages 0 failing. Job 4c PR #676 (fix/asked-twice-counter): counter built; baseline on main total 1 (story 26 servedDate), known undercount vs Chrome.

Job 2 started on branch fix/case-record-at-start (worktree cs-job2, from main b96a4fcf). Job 1b leftovers moved to Job 6 by the owner. Engine inventory draft (read-only, 109 rows, 35 *Engine.ts, 374 files in case-system, 5 DELETE candidates, coverage column tbd) is at docs/status/engine-inventory-draft.md in the cs-gate worktree, not committed. Job 1b(a) done: gate check on main preview at b96a4fcf 0 FAIL of 144; production deploy of b96a4fcf success; production address not testable (site password).

---

# ROUND 16 PROGRESS (6 Dec 2026)

SCOREBOARD: own-way side places 15 of 133 (guard's count on main after #670; not re-run since); other eight facts not counted; AI sites not on the builder 17 of 21; not name-protected 0; questions asked twice: not measured yet (Job 4c); facts finished 0 of 9.

- JOB 0 DONE: #670 merged as 05c0dcb9; 39 of 39 checks green on 05467a3c read the same turn.
- JOB 1 DONE: #674 merged as b96a4fcf (39 of 39 checks on 690b1ba8, read the same turn). case-workspace not touched (Round 16). Gate live check: main 25 FAIL, PR preview 0 FAIL (33 pages, 78 route checks). Phone 271 pages 0 failing; desktop 267 pages 5 failing (story 1 only, alone passes). On 2a9ece89: typecheck-and-build and browser-regression green; only the carry end-to-end jobs failed (guest runs), so the carry spec now runs signed-in only (690b1ba8). 51 browser specs broken by the gate: guest-only ones deleted, the rest sign in with the synthetic account; vs main preview baseline no new failure. Not done: app/api/cases/route.ts (verifyGuidedAssistantContext.mjs calls it), key rename, shared-code guest branches, carry baseline entries may need a lowering.
- JOBS 2-5 not started.

---

# FACT-FINDING, ROUND 15, SECOND REVISION (6 Dec 2026): the answers

Read-only. No code was changed, no PR was opened or merged for this. Repository state read: `origin/main` = **f866bbe3** (Side: one count the guard prints; #667). Every claim is PROVEN (pasted output or file:line) or marked UNKNOWN with what would settle it. Where a claim comes from a detailed read, it points to the appendix (A: guest path / story description / sign-in / live stories; B: cases table, AI call sites, facts and owners; C: coverage and asked-twice). The three appendices follow this page in full, with every file:line.

## The answer in one page, by number

**1. The guest path.** A guest's answers live in ONE place: this tab's `sessionStorage`, key `courtSimplifiedGuestIntakeSession` (`src/lib/case-system/intakeCheckpoint.ts:134-142`; the same key is also a signed-in person's unsaved copy). Nothing of a guest is written to any table; the only server trace is a salted visitor hash in the AI rate limit (`src/lib/security/aiRateLimit.ts:24, 113-122`) and metadata-only AI audit rows with `userId` null. There is no anonymous session (`signInAnonymously` appears nowhere; local `supabase/config.toml:199 enable_anonymous_sign_ins = false`; hosted projects UNKNOWN). Full write/read table: appendix A 1(a). Files that exist only for guests: appendix A 1(b) (pure guest source: `guestCarry.ts`, `startSignIn.ts`, `SignInForSafetyCheck.tsx`, `GUEST_ACCOUNT_NOTICE`, the `scope:"guest"` registry, dead guest functions in `builderDraftStorage.ts`; pure guest tests and workflows listed; mixed code: 41 files). Page and route table: appendix A 1(c) (middleware checks only the site-password cookie `cs_site_access`, a separate thing; `/builder` has NO sign-in check today).
**Today a guest gets no AI reading at all**: `/api/case/understand` answers a guest `{ok:true, skipped:"authentication-required"}` (`app/api/case/understand/route.ts:45`), `/api/classify-court-path` answers "unknown" (`route.ts:60`), and `/api/intake/safety-check` answers 401 (`route.ts:60`), so a guest's story is read by nobody for danger today (`HomeLocationGate.tsx:369-375`).

**2. The one story description.** It exists only for signed-in people today: page 1 (`HomeLocationGate.tsx`, story box :607, button :847, handler :431) -> notice -> the tribunal rule in code (`fixedRegimes.exclusiveTribunalFor`, :443-448) -> safety pass (:369) -> `POST /api/case/understand` (:378; `understandCase` with `intakeOnly:true`, model tier "deep" = `gpt-6.1-sol`, effort medium, `aiModels.ts:64`) -> if no answer `POST /api/classify-court-path` (:468). It returns `{ok, understanding, answer}`; there is NO single yes/no verdict (it is spread over `mainCourt`, `regime`, `tribunal`, `matters[].court`). It stores in the tab copy (`home.understood`, `story.text`) and, for a signed-in person, in the checkpoint inside `cases.master_result`. The signed-in Small Claims flow does NOT ask for the story twice (`caseFile.ts:601-608` marks the story answered and confirmed; :817, :863 skip it when listing what is missing); Civil and Family: UNKNOWN (not traced). Carrying the description into the case record: `carryGuestIntake` (`guestCarry.ts:74-96`) already does it for a sign-in through `startSignIn`; it is lost by magic link (`login/page.tsx:184-190`) and, by reading, by a production sign-up that needs email confirmation (`:105-116`). Appendix A section 2 has the full text and what would be needed.

**3. The signed-in path today.** The case row is first created by the BROWSER, not by `/api/cases`: `createCheckpointCase` (`src/lib/case-system/intakeCheckpoint.ts:188-198`, an INSERT into `cases` under RLS), called from `flush` at `app/_components/IntakeRecovery.tsx:392-393`, triggered 400 ms after the first touched change (:568-621), by `goToIntake` (`HomeLocationGate.tsx:323`) or on opening an intake whose tab copy differs from the saved case (:666). Nothing in app/ or src/ calls the collection route `app/api/cases/route.ts`: it is an orphan (`docs/status/memory-map.md:199-201` is wrong on this). Before that moment pages 1 and 2 read the tab copy (`IntakeRecovery.tsx:255`) or an empty snapshot (:268). Sign-in: `/login` only: password sign-in `signInWithPassword` (:119), password sign-up with a confirmation email (:89-117), magic link `signInWithOtp` (:184-190); no Google. Clicks to the first question, Small Claims: signed in already 4 (Small Claims card `app/page.tsx:95`, "Start my Small Claims case" `small-claims/page.tsx:60`, the first situation answer, Continue) or 6 with the "Before you start" notice; from a clean browser 5 or 7; as a guest today the same 4 or 6 (by reading, NOT run).

**4. The live stories.** All 25 Small Claims stories and the other-courts spec run SIGNED IN, never as a guest: `authenticateRealTestUser(page,{realCases:true})` (`tests/browser/acceptance/small-claims-journeys.spec.ts:699`, `other-courts-live.spec.ts:57`), a fresh real staging user per run (admin-created, `signInWithPassword`, session put in localStorage before the page loads; `refuseProduction`, `realTestSession.ts:97-101`). Code pasted in appendix A section 4. Removing guests needs NO change to the story sign-in; it needs a new first step only if page 1 gains a public description screen before sign-in (the harness expects `court-path-location-gate-ready`, `read-story`, `home-notice`, `case-questions`, `small-claims-journeys.spec.ts:281-310`); `acceptance/signup.spec.ts` must be rewritten (it leans on `GUEST_ACCOUNT_NOTICE`); the matrix, carry and guest specs are deleted or made signed-in; `docs/acceptance/answer-key.json` needs no change (nothing in it concerns guests).

**5. The cases table.** Appendix B Q5 has the pasted definition and RLS. In short: `cases` is in the squashed base `supabase/migrations/20260823020500_add_case_evidence_storage_bucket.sql:145-159` (id, user_id default `auth.uid()`, court_path check family/small-claims/civil, title, status, current_stage, `master_result jsonb`, created_at, updated_at); `UNIQUE (id, user_id)` added in `20261002090000:134-139`; RLS on, policies for the `authenticated` role with `user_id = auth.uid()` (select/insert/update/delete, plus "Users manage own cases"); anon grants revoked in `20260915090000:187-191`. The checkpoint, the position and the case file are all JSON inside `master_result` (no separate tables; `case_intakes` is legacy and unused). Migrations reach a database ONLY when the owner runs `npm run db:migrate` (`scripts/db/applyMigrations.ts`: `supabase link` then `supabase db push`; dry run unless `--confirm`; refuses production unless staging has it in the ledger; no workflow applies migrations); Vercel Preview points at staging (`icpvzwxyjsdgyqfkwycw`), production is `fddlpnibovkkkgboabqb`; the ledger `supabase/applied-migrations.json` shows 22 migration files applied to both (last 20261028090000, production 2026-10-28). A new migration CAN be tested on a preview first: the owner applies it to staging (`--env staging --confirm`), previews built after it run on the new schema; a preview built before runs on the old one. CI also builds a private Postgres from the migrations and runs `test:rls-matrix`. Not proven: that staging really has all 22 (I read the ledger, not the database).

**6. What exists on main.** `ls docs/status` on origin/main (pasted): `ci-audit.md docs-cleanup.md library-gaps.md live-run memory-map.md needs-review-wording.md places reader-findings.md`. `ls docs/status/places` on origin/main: `README.md ci-press-timing.md fact-amount.md fact-court-office.md fact-dates-and-deadlines.md fact-fee.md fact-form.md fact-kind-of-claim.md fact-other-party.md fact-side.md fact-step.md fix-dates-one-owner.md fix-side-finish.md fix-side-forms.md fix-side-one-owner.md fix-side-readers.md fix-start-stage-question.md fix-step-one-owner.md guard-ai-call-sites.md not-fixed.md`. **`docs/status/memory-map.md` EXISTS on main; `docs/status/current-job.md` does NOT exist on main: it is on `status/lane-a` (with `lane-a.md`).** (`git cat-file -e` output: current-job.md main absent / status/lane-a EXISTS; memory-map.md main EXISTS / status/lane-a absent.) Also on branches `ci/live-run-lock`, `ci/press-timing`, `ci/site-map-not-committed`, `docs/memory-map-ledgers`, `docs/merge-authority`, `docs/reader-findings`, `fix/dates-one-owner` (old copies). **"8.6": the string "8.6" does not occur in docs/PLAN.md, in docs/status/current-job.md, lane-a.md or memory-map.md (greps pasted empty).** It is item 8.6 of section 8 ("ROUND 2: order A to G; 8.1 to 8.9") of the owner's add-on message of 5 Dec; my understanding of it, from that message, is: wire or delete `claimKindAiContext` / `classifyClaimTypeBody` (aiCaseContext, memory-map ledger). It is not written down in the repository; if it matters, the owner's wording is the authority.

**7. What I received.** By number, with the first line of each (rounds 1 to 3 reached me only through the summary of the earlier session; from round 4 on in this session):
- Round 4 and 5 (one message): "ROUND 4 AND 5, ONE MESSAGE (6 Dec 2026). THIS REPLACES EVERY EARLIER ROUND-4 AND ROUND-5 TEXT; NONE OF THOSE WAS SENT."
- Round 6: "Round 6. #664 (docs/reader-findings): merge when its checks are green with G1 to G8 shown."
- Round 7 (first): "Round 7. Round 6 accepted. Before #663 merges: paste the 40-row table into the PR ..." (the table in the PR, not a temp file; the 403s and Kaiman/Jaffer; the link check only when asked).
- Round 7 (second): "ROUND 7 (6 Dec 2026). THIS REPLACES ANY EARLIER ROUND-7 TEXT AND ADDS TO ROUND 6. THE JOB IS Q1, THE MEMORY JOB. EVERYTHING ELSE IS PAUSED."
- Round 8: "ROUND 8 (6 Dec 2026). THE JOB IS Q1, THE MEMORY JOB. ROUND 7 ITEMS 6 (REPORT FORMAT) AND 7 (DO NOT) STILL APPLY. THIS ADDS TO ROUND 7. Side counter. Report: how many files test:side-one-owner declares ..."
- Round 9: "ROUND 9 (6 Dec 2026). ... The side reviewer's finding is accepted: side is NOT finished (38 of 133 places ...)".
- Round 10: "ROUND 10 (6 Dec 2026). ... #654 accepted. #655 is not merged while the case page shows two different steps."
- Round 11: "ROUND 11 (6 Dec 2026). ... NOTHING IN YOUR 'LEFT FOR YOU' LIST WAITS FOR THE OWNER: DECIDED BELOW."
- Round 12: "ROUND 12 (6 Dec 2026). ... (1) The side count is inconsistent ..."
- Round 13: "ROUND 13 (6 Dec 2026). ... (1) #667: test:grounded-analysis has now failed on the 'Sale of Goods Act' case three times ..."
- Round 15 (first version, the Chrome comparison): "ROUND 15: THE CHROME COMPARISON (6 Dec 2026). THE OWNER WANTS TO SEE WHETHER THERE IS ANY PROGRESS ... ROUND 14 CONTINUES UNCHANGED".
- Round 15 (this one): "FACT-FINDING, ROUND 15 (6 Dec 2026), SECOND REVISION. READ-ONLY."
- **NOT SEEN: Round 14** (the Chrome message says "Round 14 continues unchanged"; its text never reached me), and any round numbered before 4 as separate messages in this session. Messages that were only "progress?" are not rounds.

**8. State now** (read now, `gh`): main newest = `f866bbe31d11c3ea6aa268eee5655c469bd2c0fb` (2026-12-06 10:48 -0500, "Side: one count the guard prints (OWN-WAY PLACES: 42 of 133, shrink-only); T1 marked fixed"). Merged: **#654** aeaa7e15, **#655** 6edcf84b, **#667** f866bbe3, **#668** 9320f875, **#669** a0ca0a0e. **#670 is NOT merged**: branch `fix/side-ai`, newest commit 05467a3c, 39 pass, 0 fail, 0 pending, CLEAN (ready; not merged because this round forbids merging). Open PRs now, with newest commit and checks read now: #673 `preview/chrome-base-5nov` 2c55b42f draft, 9 pass; #672 `preview/cal-1a3ba7ab` 5230c7f1 draft, 9 pass; #671 `preview/chrome-main-6dec` 39695172 draft, 9 pass; #670 `fix/side-ai` 05467a3c, 39 pass; #562 `content/civil-lien-evidence-wording-2026-11-23` b5ba41bb, 24 pass; #527 `fix/research-display-obeys-switch` c02b4e20, 26 pass; #526 `fix/d1-followups` 92157a89, 26 pass; #523 `review/content-reviews-migration` d0d1fc99 draft, 10 pass; #522 `review/stage-answer-exact-words` 8b836fc6, 26 pass; #513 `fix/a2i-switches` f28d97d7 draft, 10 pass. No check failing on any. Not yet built, still local only: PR 4 (form boxes and held copies, branch `fix/side-boxes`, worktree cs-side4, main merged in, 25 own-way alone).

**9. Counts.** (a) The 21 AI call sites, each with file, function, builder status, name protection and routes: appendix B Q9a. `npm run test:ai-call-sites` (reads only) prints `21 AI call sites in 19 files; 3 exempt` and `{"notOnBuilder":17,"notLabelled":0,"unreachable":1,"bypass":0}`; only `storyRetrieval.ts:280 writeQueriesWithModel` is on the builder; 20 of 21 are name-protected; the unprotected one is `libraryChat.ts:378` (no route reaches it). (b) Own-way places by fact: **side 24 of 133** (the guard prints it: `OWN-WAY PLACES: 24 of 133 (through the owner 82, moved 27)`; the method is the hand-written table of `fix-side-finish.md`, not a code scan). The other eight: **UNKNOWN as a current own-way count**; only the 5 Dec place lists exist (written at main 919e1286): dates 175 places / 20 disagreements, step 103 / 16, other party 96 / 10, court office 96 / 14, amount 130 / 18, kind of claim 95 / 13, form 108 / 18, fee 116 / 12 (side 133 / 15); total 1,052 places, 136 disagreements; dates and step have had fixes since (#654, #655). `test:fact-places` is hand-written and may give a false 0 (it prints `20 places, 138 rows, asked or offered again: 0`, a different measure). To count each other fact: give each place of its list a state against a written criterion and have a guard count the rows (the side method), or write one pattern guard per fact. Appendix B Q9b. (c) Owner function today (appendix B Q9c): side `side.ts` `sideWordOf` :41, `sideOfParts` :65, `retrievalSideOf` :85, readers `bringsTheCase` (`caseFile.ts:1077`), `respondsToTheCase` (:1088); dates `todayInOntario` (`dates.ts:139`), `limitPassedState` (`nextStepPractical.ts:2243`), `computedDeadlinesFor` (`computedDeadline.ts:178`), `countedStepDeadlines` (`stepDeadlines.ts:24`), but the dates fed in have no single reader; step `chosenStepIn` (`caseStep.ts:131`), `chosenStepFor` (:119), `stepOfCase` (:113), partial (a first slice); **none single** for other party (`partyNames` `parties.ts:575`, `partiesByRole` :562, `otherPartyOfMaster` `caseFileOfMaster.ts:66` are two half-owners), court office (`courtCityOf` `courtCity.ts:60`, `heldLocation` `caseFile.ts:1327`; the office and the portal have no owner), amount (parse/format `recordedAmount.ts:118, :46`; the $50,000 limit has two constants, `fixedRegimes.ts:183` and `courtPathClassifier.ts:186`, and 15 files mention 50_000), kind of claim (`claimKindOf` `caseFile.ts:1228` for the words only), form (`practicalFor` `nextStepPractical.ts:2906`, `officialFormFor`, `FORM_MAPS`; which form is offered filled has no owner), fee (`FEES` `nextStepPractical.ts:172`, `feeSideOf` :2864, `feesWithheldFor` :2900, `practicalFor`; nearest to an owner). (d) Of the 375 case-system files (366 .ts/.tsx + 9 .json) the stories execute: **UNKNOWN** (the repo has no code coverage). How I would measure: `next build` + `next start` under `NODE_V8_COVERAGE` or `c8 --all --include 'src/lib/case-system/**'` with source maps, then the 26 story blocks (25 stories + 8b) in one live run (real AI, costs money); client-only code needs `page.coverage.startJSCoverage()` in the spec. Static upper bound (my import-graph script, appendix C): reachable from the story pages and their API routes **356 of 375** (337 ignoring type-only imports); 19 files are unreachable from the story pages (intake/*, chat/*, `caseFile/factMeanings`, `caseFile/factPlaces`, `flow/understoodLines`, `drafts/recordDrafts`, `smallClaimsIntelligenceEngine`); **9 files are dead from the whole site** (only scripts and suites import them): `caseFile/factMeanings`, `caseFile/factPlaces`, `chat/assembleChatAnswer`, `chat/libraryChat`, `flow/understoodLines`, `sources/statutoryProvisions`, `storage/storyDataRegistry`, `intake/moreClaimTypes/plan.json`, `storage/directStorageAllowlist.json`. Reachable is not executed: this is an upper bound, not coverage.

**10. Measuring "asked twice".** (a) The harness saves per page (`Run.screen`, `small-claims-journeys.spec.ts:114-165`): a JPEG screenshot, `text`, `bodyWithoutFooter`, `emptyFields` (labels of empty boxes), `fieldValues`, `lines` (fact plus text from the review and case-file lines), `ownAsks`, `console`, phone overflow, and `questions` (the innerText of each `flow-question` row), into `screens-<story>.json`; `run-<story>.json` holds `given`, `seen`, `rows`; `saves-<story>.json` the save calls; `liveTable.ts` makes table.md, gaps.md, yes-no.md, same-story.md. `data-question-id` and `data-facts` are read live (spec :314) but never saved. (b) `docs/acceptance/small-claims-journeys.md` gives each story's `stated` (fact -> regex), all typed on page 1; no per-page placement. `answer-key.json` has `show`/`never` words for page 2 and, for stories 20, 21, 22 only, `asks` for page 1. Nothing says what must not be asked twice. (c) Partly: page-1 rows carry `data-question-id` and `data-facts`; the Parties step's boxes appear only as labels. Rules that exist: (b) never asked (the ASKS regexes against the stated facts), (a) once (same screen only), (v) not asked again (spec :333-337, same question id within page 1's rounds), (i) kept, (k) own details. **Smallest way to count a fact asked again after it was given:** add about 5 lines to `Run.screen` to save per `flow-question` row: id, `data-facts`, first line, answered-or-open; then an offline script in the liveTable style walks the screens in step order, treats the facts in `given` and `stated` as given, and counts each later open ask whose facts overlap as one repeat. Needs one live run, no extra AI. **It could not catch:** questions in words with no `data-facts` (cards, chat, law replies, the Understood lines), wrong or missing tagging, a differently tagged ask of the same fact, a question re-offered after "I do not know yet", facts the reading found that `stated` lacks (`seen.reading.stated` could be added), and screens the spec does not visit (forms, draft, case-file page: the spec never visits the forms pages). `test:ask-once` and the workflow `courtsimplified-ask-once.yml` already exist but differ: they run on a local Supabase stack with stand-in AI over their own stories, using the site's own question-to-fact table, and give pass/fail against an expected list, not a count per story on the preview.

**11. My own view: the smallest design.** In plain words.
- **Two public things only.** (1) the public content pages (they already need no account); (2) ONE route for the description: the story text (and city), run through the tribunal rule that already sits in code, a safety check, and the existing intake-only reading (`understandCase intakeOnly`); it returns the existing reading and shows the existing card or opens the questions; it stores NOTHING on the server (only a visitor-hash rate limit, which already exists). The text is held in the tab's sessionStorage (the existing key), and only `story.text` and the city are kept for the hand-over. Everything else, including every other AI route and page, requires sign-in. Today this needs only three changes on the server side: remove the `authentication-required` skip at `case/understand/route.ts:45`, open the safety check for that one call, and keep the rate limit (it runs before the sign-in check already).
- **One case record from the first question.** After sign-in the person lands on page 1 with the carried story already in the record: the browser already creates the row under RLS with the story inside the checkpoint (`IntakeRecovery.tsx:392-393, 666`) and `caseFile.ts:601-608` already treats the story as an answered, confirmed fact, so it is never asked again. The smallest extra step: create the row explicitly on first signed-in arrival (before the first touched change, not 400 ms after it), so that page 1 and page 2 never read anything but the row; today the row appears on the first change (or, by reading and NOT run, on arrival through the address rewrite): one run with a network log settles which.
- **The smallest set of deletions.** `guestCarry.ts` (97 lines) and `startSignIn.ts` replaced by a plain link to `/login` plus a tiny hand-over of the one description; `SignInForSafetyCheck.tsx` and its uses; `GUEST_ACCOUNT_NOTICE`; the `scope:"guest"` registry entries, `GUEST_CARRY_KEY` and the dead guest functions in `builderDraftStorage.ts:123-170`; the guest branches on `ownerId`, `carried`, `workflowStatus` in `intakeCheckpoint.ts` and `IntakeRecovery.tsx` (keep the sessionStorage tab copy: it is also the signed-in unsaved copy: rename the key); the orphan route `app/api/cases/route.ts`; the guest tests (`guest-guidance.spec.ts`, `guest-intake.spec.ts`, the guest halves of `carry-end-to-end`, `tribunal-first`, `phone-width`, `home-notice`, `signup-confirmation`, ...), `verifyGuestCarry`, and the carry, carry-local and matrix workflows. Add a sign-in check where none exists today: `/builder` (no check at all today) and a server-side sign-in check in front of every route that still answers a guest.
- **What could go wrong.** (1) A person who signs up on production loses the description: email confirmation opens in another tab (reading: `login/page.tsx:105-116`; magic link goes to /dashboard with no carry, :184-190): the hand-over must survive that (pass it through the confirmation redirect, or ask the person to paste it once after confirming: the owner's choice). (2) The public description route is the one place a stranger can spend AI money and send an injection: keep the visitor limit, add a daily cap, and keep story 23 and 24 style injection tests on this route. (3) A guest's story is read by nobody for danger today; opening the safety check for that one call is the only way the "can the site deal with my case" step is also safe, and it is a decision. (4) The live runs sign in with a fresh staging user per run (`authenticateRealTestUser`) and never run as a guest, so the 25 stories are not affected by deleting guests; they ARE affected if page 1 gains a screen before sign-in (the harness expects `read-story` straight after the situation answer): the harness needs one added step, nothing else. (5) The two story-24-style stories that tell the AI what to do must still be ignored on the public route. (6) Whether the hosted Supabase projects allow anonymous sign-ins is UNKNOWN (only the local config says false): check the two projects' Auth settings so nothing quietly depends on it. (7) The Civil and Family builders: UNKNOWN whether they ask for the story a second time (Small Claims does not): trace `app/builder/page.tsx`. (8) CI: the guest suites are in `courtsimplified-ci.yml` (lines 363, 739, 1075, 1157 per the read); deleting them changes the required checks: trace which jobs turn red before deleting. (9) The comment at `understand/route.ts:20-22` and `docs/status/memory-map.md:199-201` are wrong today and should be corrected in the PR that touches them.

## What I could not settle, and what would
1. Hosted Supabase anonymous sign-in on the two refs: a read-only Auth-settings check.
2. When the signed-in row appears on page 1: one run with the network panel.
3. Whether a production sign-up keeps a carried description: one run.
4. How much of each mixed guest test and suite is guest-only: open each (I listed by the word "guest").
5. Civil and Family second asking of the story: trace the builder.
6. Which CI jobs turn red if a guest suite is deleted: trace the workflows.
7. Today's own-way count of eight facts: write the criterion and the guard per fact.
8. Whether staging has all 22 migrations: `supabase migration list` against the staging ref.
9. Coverage of the 375 files: V8 coverage in one live run.
10. Court office and portal functions beyond `courtCity.ts`: a grep for office/portal over `src/lib/case-system`.

---

# APPENDIX A: guest path, story description, signed-in path, live stories (full)

# Fact-finding A: the guest path, the one story description, the signed-in path, the live stories' sign-in

Read-only. Repository C:\Users\kmagr\cs-cleanup, HEAD f866bbe31d11c3ea6aa268eee5655c469bd2c0fb (`git rev-parse HEAD`; it is the commit the task named; the tree is clean). Nothing was changed, fetched, built or run except grep/sed/cat reads. I read the CLAUDE.md of that checkout (it is a newer version than the one in the session context: 147 lines, 7 sections; it has no rule that mentions guests or sign-in). No secret value was printed.
"file:line" below are lines of that checkout. Lines I only grepped (not read around) are marked "grep".

## Headline findings (the ones that change the plan)

1. **There is no guest storage on the server and no anonymous session.** `signInAnonymously` appears nowhere in app/, src/, tests/ or scripts/ (grep `signInAnonymously|is_anonymous`: only `supabase/config.toml:199 enable_anonymous_sign_ins = false`, the LOCAL config; whether the HOSTED projects allow it is UNKNOWN: would need the Auth settings of `fddlpnibovkkkgboabqb` and `icpvzwxyjsdgyqfkwycw`, a dashboard or Management API read I was told not to make). A guest's answers live in exactly one place that matters: **this tab's sessionStorage**, key `courtSimplifiedGuestIntakeSession` (the name says guest, but a signed-in person's unsaved copy uses the very same key: `intakeCheckpoint.ts:136-141`). Nothing of a guest is written to any table (the only guest row on the server is a salted hash of the visitor in the AI rate limit, `src/lib/security/aiRateLimit.ts:24, 113-122`, no story).
2. **Today a guest gets NO AI reading at all.** `/api/case/understand` answers a guest `{ok:true, skipped:"authentication-required"}` (`app/api/case/understand/route.ts:45`), and `/api/classify-court-path` answers a guest `primaryPath:"unknown"` with "sign in for an AI-assisted clarification" (`app/api/classify-court-path/route.ts:60`). The comment at `understand/route.ts:20-22` ("Not signed-in, like the court-path check it replaces: the front door comes before any account") is stale: the code below it requires sign-in. So the owner's step (2) "type ONE description so the site can tell them whether it can deal with that type of case" does not exist for guests today; it exists only for signed-in people. Making it public means removing one line (45) plus handling the safety pass (next point).
3. **The safety pass also refuses guests.** `/api/intake/safety-check` returns 401 when not signed in (`app/api/intake/safety-check/route.ts:60`). Page 1 runs `ensureSafetyChecked(...)` before the reading (`HomeLocationGate.tsx:369`); for a guest it comes back `failed`, and page 1 only stops on `immediate-danger` (`:371-375`), so a guest's story today is read by nobody for danger. If the one description becomes public and reaches the model, this route (or an equivalent) must also be open for that one call.
4. **The case row is not created by `/api/cases`.** Nothing in app/ or src/ calls the collection route `/api/cases` (grep of every `/api/cases` string: only sub-routes `chat, drafts, event-candidates, events, facts, form-applicability, forms/filled, position` and a comment). The row is inserted directly from the browser with the user's own Supabase session, under RLS: `src/lib/case-system/intakeCheckpoint.ts:188-198` (`db.from("cases").insert({ id: snapshot.flowId, user_id: ownerId, ... })`), called from `app/_components/IntakeRecovery.tsx:393`. So `app/api/cases/route.ts` returning 401 to a guest is true but irrelevant to guests: the route is an orphan. (`docs/status/memory-map.md:199-201` says the row is first created by "POST /api/cases ... :285"; that is wrong for the current code.)
5. **A lot of guest code exists only to carry a guest's tab copy into an account at sign-in** (list in 1(b)). With guests gone, `guestCarry.ts` and its tests have no job unless the one story description is carried (see Q2).

---

## 1. THE GUEST PATH TO REMOVE

### 1(a) Where each guest answer lives, with every write and read

Path for a person not signed in: home `/` (`app/page.tsx`, no auth) -> court card -> `/small-claims` (`app/small-claims/page.tsx`, static) -> "Start my Small Claims case" = `Link href="/?path=small-claims"` (`small-claims/page.tsx:60-65`) -> page 1 = `HomeLocationGate` rendered by `app/page.tsx:76-78` -> page 2 = `/builder?step=results` (builder page) -> case page `/cases/[id]` -> forms.

| What | Where it lives | Writes (file:line) | Reads (file:line) |
|---|---|---|---|
| Story, city, situation answers, every page-1 answer, the reading (`home.understood`, `home.readFrom`), `home.continuedWith`, the review/confirm state (`workflowStatus` mirror) | **sessionStorage**, key `courtSimplifiedGuestIntakeSession` (constant `GUEST_INTAKE_SESSION_KEY`, `src/lib/case-system/storage/intakeStorageKeys.ts:142`; registry entry `:95-103`; format `{version:3, latest, cases:{<flowId>: IntakeSession}}`, `intakeCheckpoint.ts:70-88`). A guest keeps one intake per tab (`intakeCheckpoint.ts:73, 137`) | `writeIntakeSession` (impl `intakeCheckpoint.ts:134-142`) called from: `IntakeRecovery.tsx:305` (new intake on arrival, `startsNew`), `:348` (`cache()`: every `put`/`flush`; a guest stores `{ownerId:null, caseId, serverRevision, checkpoint, workflowStatus}`), `:770` (court switch), `HomeLocationGate.tsx:338` (changing court from page 1), `app/login/page.tsx:110` and `:146` (the carried copy under the account) | `readTabCopies` `intakeCheckpoint.ts:80-88`; `latestIntakeSessionValue` `:91-94` (used `IntakeRecovery.tsx:991`, `guestCarry.ts:39`); `readIntakeSession` `intakeCheckpoint.ts:~96-108` (used `IntakeRecovery.tsx:255`, `login/page.tsx:141`); `tabCopyOnLoad` `intakeCheckpoint.ts:~126`; `readHeldIntake` `IntakeRecovery.tsx:988-999` (the "You have an unsaved case in this tab" warning, `:290-294`, `:714-720`) |
| "Guest wants to bring this into an account" mark | sessionStorage, `courtSimplifiedGuestCarry` (`intakeStorageKeys.ts:105-112, 143`) | `guestCarry.ts:31-33` (`markGuestCarry`), called `guestCarry.ts:59, 63` from `signInAddress` <- `startSignIn.ts:11` <- every "Sign in" link: `AuthNavAction.tsx:56`, `NextStepStatus.tsx:113`, `SignInForSafetyCheck.tsx:18`, `IntakeRecovery.tsx` sign-in offer (`:201-205, 695`) | `guestCarry.ts:76-77` (`carryGuestIntake`, read once, 30 minute life `:27`), called `login/page.tsx:108` (sign-up that returns a session) and `:143` (password sign-in) |
| Court-path finder hand-off (the "not sure which court" wizard: province, city, story, "has a case started") | sessionStorage, `courtSimplifiedNotSureGuide` (`intakeStorageKeys.ts:127-138, 144`) | `NotSureCourtGuide.tsx:58` (`choose()`, then `router.push('/builder?path=...')` `:63`); `IntakeRecovery.tsx:984-985` (`putFinderHandoff`); `builder/page.tsx:544-545` | `IntakeRecovery.tsx:241, 303, 743, 748`; `builder/page.tsx:535`; rules in `storage/finderHandoff.ts` |
| "Before you start" notice acceptance | **localStorage**, `<ACKNOWLEDGEMENT_KEY>:guest` (signed in: `...:<userId>`) | `src/lib/content-library/acknowledgement.ts:49` (key), `:78` (write); copied to the account at sign-in `app/_components/noticeStatus.ts:38-39` | `acknowledgement.ts:57`; `noticeStatus.ts:36-42` |
| Danger-notice "shown once" fingerprints (hashes, never words) | sessionStorage `courtSimplifiedSafetyNoticeShown` | `storage/safetyNoticeStore.ts:9`, `intake/safetyNoticeOnce.ts` | same |
| Pending saves of step/dates/form applicability (by case id; only exist once a case id exists, so signed-in work) | sessionStorage `courtSimplifiedPendingPositionSave:` / `...PendingFormApplicability:` | `storage/pendingPositionSaves.ts:50` (+ `positionSave.ts`, `StageAnswerPanel.tsx`) | same |
| Case-partner chat history and its route hand-off | localStorage (chat, `CourtAssistantChat.tsx:556, 720`, key passed in as `storageKey`) and sessionStorage `courtsimplified-ai-case-partner-chat:route-transfer` (`:567, 687, 1248`) | shown only after an analysis (`builder/page.tsx:2460`), which needs sign-in | same |
| Legacy drafts of old cases | localStorage, per case id | none now | `app/cases/[id]/drafts/page.tsx:91, 311` (read/remove of `legacyKey`) |
| AI spending-limit mark | cookie, set by the server on a refused call (`src/lib/security/aiSpendLimit.ts:349-351`) | server | `app/_components/AiLimitNotice.tsx:20` (`document.cookie`) |
| Site password gate | cookie `cs_site_access` (set `app/api/site-access/route.ts:28`, checked `middleware.ts:56-64`). **Separate from guest/sign-in**: it is the pre-launch gate, not an account | | |
| Dead guest hand-off | `builderDraftStorage.ts:123-170` (`saveGuestIntakeSession` / `consumeGuestIntakeSession` / `clearGuestIntakeSession`, same key): **no app code calls them** (grep: only `scripts/verification/verifyIntakeRecovery.ts:10,26` and `verifyNoStaleIntake.ts:55,95-104`, and the latter asserts the builder page does NOT call `consumeGuestIntakeSession`) | | |
| Server tables for a guest | **none** (no table is written for a guest; AI call audit rows carry `userId: null`, `src/lib/audit/aiCallLog.ts:122, 220`, metadata only, no prompt text `:41`; rate-limit row = salted visitor hash `aiRateLimit.ts:24`) | | |

Cleaning rules that touch guests: arriving at the gate signed out wipes the browser's case storage (`HomeLocationGate.tsx:253`, `IntakeRecovery.tsx:300`), signing out wipes it (`HomeLocationGate.tsx:277`, `AuthStorageGuard.tsx:~30`, `AuthNavAction.tsx:~46`), sign-in wipes then restores only the carried copy (`login/page.tsx:109-110, 145-149`). The registry `INTAKE_STORAGE_KEYS` still lists about 25 keys, mostly `legacy` (nothing writes them; removed on every page load, `AuthStorageGuard.tsx` calls `removeLegacyBrowserKeys`).

What a guest can do on each screen today (from the code):
- Home, court pages, forms catalogue, guides: everything, no account.
- Page 1: type location and story; Continue runs the tribunal rule in code (`HomeLocationGate.tsx:443-448`), then the safety pass (fails for a guest, see headline 3), then the reading (skipped, headline 2), then `/api/classify-court-path` (answers "unknown"), then `goToIntake` -> `recovery.put(story, location)` + `flush()` (a no-op for a guest: `IntakeRecovery.tsx:382 if (!ownerId) return;`) and the questions open under the story from the **rules reader** (`readingFallback`, `:392-410`). Answers are saved only in the tab copy.
- Page 2 / next step: "Show my next step" and every analysis need sign-in: `withConfirmedGuidance` 401 (`src/lib/security/intakeGuidanceGate.ts:30`); the page shows `SignInForSafetyCheck` (`IntakeReviewPanel.tsx:97, 627`, `NextStepStatus.tsx:81, 113`, `CivilIntake.tsx:701-705, 985`, `FamilyIntake.tsx:642, 956`).
- `/cases/[id]/*`: redirects to /login (`app/cases/[id]/layout.tsx:99-105`).

### 1(b) Files, routes, components, tests and stories that exist ONLY for guests

I split into "pure guest" (would be deleted) and "mixed" (guest branch inside shared code). Counting from grep; confirm each by opening before deleting.

**Pure guest, source:**
- `src/lib/case-system/guestCarry.ts` (97 lines: carry at sign-in; used by `startSignIn.ts`, `login/page.tsx:9,108,143`).
- `app/_components/startSignIn.ts` (its whole purpose is `signInAddress`/carry; a plain link to /login replaces it; callers: `AuthNavAction.tsx:56`, `NextStepStatus.tsx:113`, `SignInForSafetyCheck.tsx:18`, `IntakeRecovery.tsx`, `builder/page.tsx:28` import).
- `app/builder/_components/SignInForSafetyCheck.tsx` (shown "when a guest asks for case guidance"), its uses `CivilIntake.tsx:17,701-705,985`, `FamilyIntake.tsx:19,642,956`, `IntakeReviewPanel.tsx:34,97,627`.
- `GUEST_ACCOUNT_NOTICE` (`src/lib/auth/signUpConfirmation.ts:50`) and its display `IntakeRecovery.tsx:36, 709` (`data-testid="guest-account-notice"`), `HomeLocationGate.tsx:587` (comment).
- Registry entries and constants: `GUEST_CARRY_KEY` (`intakeStorageKeys.ts:105-112, 143`), the `scope:"guest"` group `:94-182`, `GUEST_STORAGE_KEYS :428`, `GUEST_INTAKE_SESSION_KEY :142, 441, 457` (the key is also the signed-in tab copy: keep the storage, rename).
- `builderDraftStorage.ts:123-170` guest hand-off functions (already dead code).
- `Checkpoint`/`IntakeSession` guest fields: `ownerId: string | null`, `workflowStatus` "Guest-only mirror" (`intakeCheckpoint.ts:31`), `carried` (`:35`), and the `!ownerId` branches in `IntakeRecovery.tsx` (`:253, 278, 300, 348, 382, 663, 695, 709`), `useFlowRecord.ts:17`, `builder/page.tsx:1329, 1465-1467`, `intakeCheckpoint.ts:73-75, 137`.
- Guest acknowledgement key `acknowledgement.ts:49` and the guest->account copy `noticeStatus.ts:38-39` (not needed if the notice is only ever shown signed in; but the one-description step is public, so decide whether it needs the notice).
- Supabase anonymous auth: none in code; `supabase/config.toml:199` is false.

**Pure guest, tests (browser, tests/browser):** `guest-guidance.spec.ts` (no auth helper at all), `guest-intake.spec.ts`, `carry-end-to-end.spec.ts` (guest half; header says guest and signed-in), the guest halves of `tribunal-first.spec.ts`, `phone-width.spec.ts`, `home-notice.spec.ts`, `signup-confirmation.spec.ts` (`:139,144` expect `GUEST_ACCOUNT_NOTICE`), `address-opens-chosen-case.spec.ts` (guest carried into account), `finder-story-leak.spec.ts`, `story-box-guidance.spec.ts`, `notice-on-case-pages.spec.ts`, `intake-recovery.spec.ts`, `ask-once-pages.spec.ts` (`MODES = ["signed-in","guest-then-signup"]` at `:943`), and the matrix harness `tests/browser/matrix/matrixChecks.ts:29,83,210,233` + `matrixJourney.ts`, `scripts/browser/matrixReport.ts:53-54`, `scripts/browser/carrySeed.ts`. Specs that use no auth helper at all (heuristic: grep for `authenticate|mintReal|createRealTestAccount|seedCase|syntheticIntakeAccount|confirmedCase`; they run signed out): `acceptance/signup.spec.ts`, `acceptance/source-links-live.spec.ts` (public pages: stays), `child-support-common-case.spec.ts`, `child-support-scenarios.spec.ts`, `court-path-out-of-scope.spec.ts`, `courthouses-phone.spec.ts` (public: stays), `family-adoption.spec.ts`, `finder-story-leak.spec.ts`, `guest-guidance.spec.ts`, `guest-intake.spec.ts`, `intake-reliability.spec.ts`, `reasoning-contract.spec.ts`, `scroll-positioning.spec.ts`, `situation.spec.ts`, `tick-helper.spec.ts`. Which of those need a signed-in rewrite versus deletion needs each to be opened (I did not).
**Pure guest, terminal suites (scripts/verification):** `verifyGuestCarry.ts` (`npm run test:guest-carry`, CI step `courtsimplified-ci.yml:363-364`), `verifyTabCopy.ts` (`test:tab-copy`: tab copy logic shared with signed-in; mixed), `verifyCarryBaseline.ts`, `verifyCarryNewlyMeasured.ts` (`test:carry-baseline`, `test:carry-newly-measured`; carry counts per guest/signed-in), `verifyMatrixChecks.ts:42,61,66` (guest-then-signup checks), `verifySignupConfirmation.ts:27,57-60` (guest notice), `verifyResetIntake.ts`, `verifyOpenCase.ts`, `verifyNoStaleIntake.ts:55,95-104`, `verifyIntakeRecovery.ts:10,26`, `verifyUiFaults.ts`, `verifyFlowFailures.ts`, `verifyScFlowCore.ts`, `verifyTribunalFirst.ts`, `verifyStoryNamesNeverSent.ts` ("guest or signed in", CI `courtsimplified-ci.yml:1075`) — all contain the word guest; I did not open each to say how much is guest-only. `verifyAnonGrants.ts` is about the database `anon` ROLE grants (RLS), not guests: keep.
**CI workflows:** `.github/workflows/courtsimplified-carry.yml` (guest and signed in), `courtsimplified-carry-local.yml:27-28` (a `small-claims-guest` part), `courtsimplified-matrix.yml:5` (guest who describes their case then signs up), `courtsimplified-ci.yml:363-364, 739, 1075, 1157` (`guest-guidance.spec.ts`).
**Acceptance stories:** none of the 25 is a guest story (see Q4).

**Mixed (guest branch in shared code, grep `-i guest` over app/ and src/, 41 files):** `HomeLocationGate.tsx` (`:253, 274, 277, 389, 442, 587`), `IntakeRecovery.tsx`, `IntakeReviewPanel.tsx`, `NextStepStatus.tsx`, `noticeStatus.ts`, `FirstUseAcknowledgement.tsx:21,38,143`, `login/page.tsx:9,106-111,142-150`, `builder/page.tsx:1322, 1465`, `CivilIntake.tsx`, `FamilyIntake.tsx`, `MunicipalNoticeFirst.tsx:50`, `caseFile/pendingFacts.ts:15`, `caseFile/serverFacts.ts:49`, `openCase.ts:71,82,106`, `futureTokenRetry.ts:6`, `aiSpendLimit.ts:13`, `storage/directStorageAllowlist.json`, `scripts/verification/oneWriterAllowed.json`, `notInCi.json`.

### 1(c) Every page and every API route: sign-in today, and what it should be

Legend for "today": none = no check; client = the page redirects/blocks in the browser after load (the data itself is protected by RLS/route 401s, but the page shell is served to anyone with the site password); route401 = server answers 401; wrapperCG = `withConfirmedGuidance` (`src/lib/security/intakeGuidanceGate.ts:21-30`: `getAuthenticatedUser`, 401 "Sign in to save and confirm ..." then requires an owned case with a confirmed intake); inline = the route calls `getAuthenticatedUser` and answers 401 or a "skipped" 200.

**middleware.ts** (`middleware.ts:56-64`): the ONLY gate is the site password cookie `cs_site_access` compared with `SITE_ACCESS_PASSWORD`; paths `/site-access` and `/api/site-access` pass (`:50`); everything else, including /api, is refused (redirect for navigation, 401 JSON otherwise). It does **not** look at Supabase sign-in. Separate thing from guest/sign-in. There is no middleware sign-in gate, so "sign-in required" for pages must be added (middleware cannot read the Supabase session today: the session is in browser localStorage, `src/lib/supabase/client.ts:14-27`, not a cookie).

#### Pages (app/**/page.tsx; layouts noted)

| Page | Sign-in today | Should be | Reason |
|---|---|---|---|
| `/` `app/page.tsx` (court cards, method) | none | open (public content) | public content |
| `/?path=small-claims|family|civil` = `HomeLocationGate` (story box, page 1) | none; guest can type and continue; AI parts need sign-in | **split**: the story box + "can the site deal with this" = open (the one story description); the situation questions, city, questions under the story, notice, and everything after the verdict = sign-in required | the owner's two allowed things; page 1 currently doubles as the start of the case |
| `/about`, `/how-answers-are-checked`, `/privacy`, `/support`, `/glossary` | none | open (public content) | |
| `/small-claims`, `/civil`, `/family` (court landing pages; "Start" links to `/?path=`) | none | open (public content) | |
| `/courthouses`, `/claims`, `/claims/[id]`, `/guides`, `/guides/[id]`, `/legal-principles` (+layout) | none | open (public content) | |
| `/forms` (catalogue, `app/forms/page.tsx`, `FormsWorkspace.tsx`; reads the catalogue with `supabasePublic`, `FormsWorkspace.tsx:566-627`), `/forms/guide`, `/forms/layout.tsx` | none for browsing; "Before you start" notice gate (`NoticeGate`); generating a form is `/api/generate-form` = 401 for a guest (wrapperCG, `generate-form/route.ts:1297`) | open for browsing the catalogue and official form links (public content); filling/generating = sign-in required | public forms, fees, guides |
| `/login`, `/forgot-password`, `/reset-password` | n/a (they ARE sign-in) | open | |
| `/site-access` | n/a (site password page) | open (separate gate) | |
| `/dashboard` (My cases) | client: `router.push("/login?next=%2Fdashboard")` when no user (`dashboard/page.tsx:155-160`) | sign-in required | already is, client-side only |
| `/builder` (page 2, old Civil/Family builder, new SC "results" step; `builder/page.tsx`, layout `builder/layout.tsx` only sets `dynamic`) | **none** (guest can open it; `IntakeRecoveryBoundary`); AI/analysis steps 401 | sign-in required | the owner's decision |
| `/cases/[id]` (+ `case-file`, `documents`, `drafts`, `forms`, `timeline`) | client: `cases/[id]/layout.tsx:99-105` `router.replace('/login?next=...')` when no user; data load via RLS | sign-in required | already is, client-side |
| `/admin/pdf-field-mapper` | client gate `useRequiredSession` (`page.tsx:71-85, 281`) "operator tool ... needs an account rather than the site password" | sign-in required (operator only) | |

Redirect pages in `next.config.ts:46-53` (`/dashboard/cases/:id`, `/case-workspace/:caseId`, `/case-timeline`, `/case-dashboard`, `/forms?caseId=` to the case page): they point at the sign-in-required pages.

#### API routes (app/api/**/route.ts, 40 files)

| Route | Methods | Sign-in today | Should be | Notes |
|---|---|---|---|---|
| `case/understand` | POST | **inline: guest gets 200 `skipped:"authentication-required"` (`:45`)**; rate-limited first (`:31`, `aiLimitResponse(request,"understand")`); wrapped `withRequestNames` only (`:73`) | **open (the one story description)** | the route the owner's step (2) needs; remove `:45` for it; keep `:31` limit; model call below (Q2) |
| `classify-court-path` | POST | inline: guest gets 200 "unknown", no AI (`:60`); limit `:32` | open (the one story description) or retire (its job is the fallback for `case/understand`, `HomeLocationGate.tsx:464-557`) | |
| `intake/safety-check` | POST | inline 401 (`:60`); limit `:62` | open for the one description (the danger check on it), else sign-in | see headline 3 |
| `site-access` | POST | none (it is the site password) | open (separate gate) | |
| `assistant/law` | POST | wrapperCG (`:183`) + inline `skipped:"sign-in"` (`:141`) | sign-in required | |
| `canlii/case` | GET | inline 401 (`:27`) | sign-in required | |
| `case/read` | POST | wrapperCG (`:124`) + `skipped:"signed-out"` (`:97`) | sign-in required | |
| `case/resolve-stage` | POST | wrapperCG (`:336`); limit `:264` | sign-in required | |
| `case/review` | POST | wrapperCG (`:58`) + inline 401 (`:40`) | sign-in required | |
| `case/stage-answer` | POST | wrapperCG (`:202`) | sign-in required | |
| `case/strategy` | POST | wrapperCG (`:103`) + `skipped:"signed-out"` (`:91`) | sign-in required | |
| `cases` (collection) | GET, POST, DELETE | inline 401 (`:70, :193, :287, :392`) | sign-in required | **no caller in app/ or src/** (orphan; the case row is inserted by the browser, headline 4) |
| `cases/chat` | GET, POST, PATCH wrapperCG (`:165-169`); DELETE inline 401 (`:160`) | | sign-in required | |
| `cases/drafts` | POST, DELETE | inline 401 (`:54, :58`) | sign-in required | |
| `cases/event-candidates` | GET, POST | inline 401 (`:92, :100`) | sign-in required | |
| `cases/events` | POST inline 401 (`:214, :236`); GET wrapperCG (`:380`) | | sign-in required | |
| `cases/facts` | POST | inline 401 (`:72, :79`) | sign-in required | |
| `cases/form-applicability` | GET, PATCH | wrapperCG (`:230-232`) + inline 401 | sign-in required | |
| `cases/forms/filled` | POST | inline 401 (`:41`) | sign-in required | |
| `cases/position` | POST | inline 401 (`:64, :70`) | sign-in required | |
| `civil/analyze`, `family/analyze`, `small-claims/analyze` | POST | wrapperCG with `requireRevision` (`civil:158`, `family:312`, `small-claims:433`); inner code still treats `authenticated=false` as "no AI" (`civil:117-131`, `small-claims:347-350`) | sign-in required | the inner guest branches become dead |
| `generate-form` | POST | wrapperCG (`:1297`) + inline 401 when a case id is sent (`:181-183`) | sign-in required | |
| `guided-assistant` | POST | wrapperCG (`:207`); inline `owned` 404 | sign-in required | |
| `intake/guided-turn` | POST | inline 401 (`:336-338`) | sign-in required | |
| `intake/sourced-questions` | POST | wrapperCG (`:138`) + `skipped:"sign-in"` (`:106`) | sign-in required | |
| `intake/tidy-wording` | POST | inline 401 (`:65`) | sign-in required | |
| `law/explain` | POST | inline 401 (`:45`) | sign-in required | AI explanation of a statute; the owner may want it public later |
| `rules/procedures` | POST | wrapperCG (`:91`) | sign-in required | reads the procedure authority table |
| `workspace/documents` | POST, GET, PATCH, DELETE | inline 401 (`:127, :273, :336, :518`) | sign-in required | |
| `workspace/documents/analyse` | POST | inline 401 (`:77`) + wrapperCG (`:213`) | sign-in required | |
| `workspace/documents/decision-help` | POST | inline 401 (`:54`) + wrapperCG (`:128`) | sign-in required | |
| `workspace/documents/extract` | POST | inline 401 (`:169`) | sign-in required | |
| `workspace/documents/upload-url` | POST | inline 401 (`:99`) | sign-in required | |
| `workspace/documents/link` | GET | inline 401 (`:57`) | sign-in required | issues the signed link |
| `workspace/documents/file/[id]/[name]` | GET | **no bearer**: an HMAC-signed, expiring link (`?exp&sig`) naming the owner (`file/.../route.ts:2-7, 48`), issued only by `link` | sign-in required (to obtain the link) | the link itself works signed out until it expires; an intended design |
| `workspace/exhibit-book` | GET, POST | wrapperCG (`:363-365`) + inline 401 (`:107, :247`) | sign-in required | |
| `workspace/export` | GET | wrapperCG (`:199`) + inline 401 (`:107`) | sign-in required | |
| `workspace/organisation` | GET | inline 401 (`:181`); `view=timeline` also wrapperCG (`:544-545`) | sign-in required | |

Result: of the 40 routes, **2 let a guest through with a 200 that does no AI** (`case/understand`, `classify-court-path`), **1 is the site password** (`site-access`), the rest answer 401 or "skipped" to a guest. No route does an AI call for a guest today. `aiLimitResponse` runs before the sign-in check on `case/understand` and `classify-court-path` (and on `resolve-stage`, `guided-assistant`, `safety-check`, `tidy-wording`, `law/explain`), so a guest consumes the visitor limit (`VISITOR_LIMITS` understand 30/h, light 150/h, safety 300/h, daily ceiling 3000 units, `aiRateLimit.ts:42-56`) even when refused.

---

## 2. THE ONE STORY DESCRIPTION

**What exists today** (signed-in only; for a guest it is skipped, headline 2):

- **Where:** page 1, `app/_components/HomeLocationGate.tsx`; the story box is `STORY_LABEL` textarea (`:607`), city `:605`, button `data-testid="read-story"` (`:847`, handler `continueToIntake` `:431`).
- **Order inside Continue** (`:431-462`): the "Before you start" notice is shown first if not accepted (`:433`); the **tribunal rule in code** (Landlord and Tenant Board etc., `fixedRegimes.exclusiveTribunalFor`) runs before any AI (`:443-448`, and `understandCase.ts:633-634`); the **safety pass** (`ensureSafetyChecked`, `:369`); then **`understandStory`** (`:355-414`) = `POST /api/case/understand` (`:378`) with the body from `understandRequestBody({story, city, chosenCourt, answers, situation})` (`src/lib/case-system/understanding/understandRequest.ts`); if that returns no answer, `POST /api/classify-court-path` (`:468`).
- **AI call:** `understandCase(..., {intakeOnly:true})` (`app/api/case/understand/route.ts:48-54`) -> `reasonWithModel` (`src/lib/case-system/understanding/understandCase.ts:723-740`): one `client.chat.completions.create` with `modelParams("deep", {effort: process.env.AI_EFFORT_UNDERSTAND || "medium"})`; the tier "deep" resolves to model `gpt-6.1-sol`, effort medium (`src/lib/case-system/aiModels.ts:64`, overridable by env `AI_MODEL_DEEP` `:69`); JSON response; audited as `callType:"court-path-classifier"` (`understandCase.ts:728`). System prompt = `UNDERSTAND_SYSTEM_PROMPT` + "INITIAL INTAKE ONLY: restate factual circumstances, suggest court/case categories and ask only essential initial questions" (`:734`). Names in the story are replaced by labels before the call (`withRequestNames`, `route.ts:73`).
- **What it returns** (`understandCase.ts:647`, route `:65-69`): `{ok:true, understanding, answer}` where `understanding` = `CaseUnderstanding` (`understandCase.ts:~60-140`: summary, facts, matters (court per matter), `mainCourt`, `side`, `stage:""`, `questions` (the site's fixed ones, not the model's: `:643-646`), `asksForPrediction`, `kinds`, `stated` (facts the story states, each kept only if its quote is found in the story, `HomeLocationGate`/`readingStated.ts`), `missing`, `advice` (ids from the law list), `gaps`, `regime`, `tribunal`) and `answer` = `NO_CHECKED_ANSWER` (intakeOnly skips the law-checking step: `understandCase.ts:624, 647`). `skipped` values on a 200: `"authentication-required"` (guest), `"off"`, `"unavailable"` (`route.ts:45-46, 55`). A limit is a 429 (`:31-32`).
- **Whether it can say "the site can deal with this type of case":** the page shows `CaseUnderstandingCard` when the reading points elsewhere (another court, a tribunal, several matters, `HomeLocationGate.tsx:618-633, 443-459`); a reading that agrees with Small Claims, no regime and no tribunal matter opens the questions at once (`:458-459`). So "can/can't handle" is expressed as: continue silently into the questions, or a card/notice (`PathwayUnavailable` for a court not covered, `:567-579`; tribunal notice from fixedRegimes). No yes/no verdict object exists; it is spread over `mainCourt`, `regime`, `tribunal`, `matters[].court`.
- **What it stores, and where:**
  - Browser: the reading is `home.understood` and `home.readFrom` (`HomeLocationGate.tsx:203-204, 210, 398-401`), the story `story.text` and city `story.location` (`:316-317`), the answers `home.understoodAnswers`, `home.continuedWith`, all in the tab copy (sessionStorage) for a guest, and in the same checkpoint saved to the case for a signed-in person.
  - Server: for a signed-in person, the checkpoint is `cases.master_result.intakeCheckpoint` (insert `intakeCheckpoint.ts:188-198`, later `saveCheckpoint`); an AI audit row, metadata only (`aiCallLog.ts`, `userId` null for a guest); a source-request row only when the checked answer names law the library lacks (`understand/route.ts:59-64`; with intakeOnly `missingLaw` is empty, so none); a rate-limit counter row per visitor (`aiRateLimit.ts:113-122`).
- **Does the signed-in flow read it again or ask a second time?** It reads it; it does not ask for the story twice. The story box on page 1 is filled from `useStory()` = `useIntakeState("story","text")` (`IntakeRecovery.tsx:929-931`), the one copy (`intakeStory.ts:1-18`). The questions under the story (`CaseQuestions.tsx`) and page 2 read `story.text` through `caseFileOf`: `caseFile.ts:601-608` sets `file.story = {state:"answered", confirmed:true}` whenever `story.text` is non-empty, and `caseFile.ts:817, 863` skip the "story" fact when listing what is missing, so it is never asked again. The reading's `stated`/`missing` lists are kept only when the quote is in the story, and `missing` ids drive which questions page 1 asks (`understandCase.ts` `missing`). Families/Civil have their own older builder steps; I did not trace whether they ask for the story again (UNKNOWN: would need reading `app/builder/page.tsx` guided steps, 2518 lines).

**After sign-in, how the same description could become the FIRST fact of the case record, so it is never asked again.**

*What exists today:*
1. `carryGuestIntake` (`guestCarry.ts:74-96`) already moves a guest's whole checkpoint (story, location, the reading in `home.understood`, situation answers) into the account: new flow id, no case id, `carried:true`; `login/page.tsx:143-150` writes it to the tab and routes to the builder address with the new id.
2. On arrival, `IntakeRecovery` loads that tab copy, sees `serverRevision:null` vs the copy's revision, so `dirty` is true (`IntakeRecovery.tsx:340`) and flushes at once (`:666`), which inserts the case row from the browser with the story already inside `intakeCheckpoint.sections.story.text` (`:392-393`, `intakeCheckpoint.ts:188-198`). So the story is the first content of the row, and `caseFile.ts:601-608` already treats it as a known, confirmed fact.
3. A brand-new signed-in start with no carried copy: `IntakeRecovery.tsx:290-309` makes a flow id, writes a tab copy (`:305`) and rewrites the address with `?intake=<flowId>` (`:306-308`); by my reading the effect re-runs on the new `requestedFlow` and opens with `dirty` true, which creates the row at once (`:666`) before anything is typed. That is **by reading, not run**; the first-put path (`:568-621`, 400 ms debounce `:619`) is the certain one. To prove when the row appears, one run with a network log is needed (not done, runs were forbidden).

*Gaps that stop it today:*
- The carry happens only if the person pressed a "Sign in" link that went through `startSignIn` while the intake was open (30 minutes, `guestCarry.ts:27, 81`). Not carried: the **magic-link** sign-in (`login/page.tsx:184-190` redirects to `/dashboard`, no carry), and a **sign-up that needs email confirmation** (`:105-116`: carry runs only when the sign-up returns a session; production requires confirmation, so the person leaves, and the confirmation link is opened later, probably in another tab whose sessionStorage is empty). By reading, a person who creates an account on production loses the description. Not run.
- The reading is a guest-skipped call today (headline 2), so there is nothing to carry yet.
- `carryGuestIntake` copies the whole checkpoint including the card's reading; the owner's rule of one description would carry only `story.text` (+ city) and, if wanted, the reading's verdict.

*What would be needed:* (a) open `case/understand` (and the safety pass) for the one description with the existing limit; (b) hold the description in the tab (sessionStorage; the existing key and `writeIntakeSession` work as they are) and nowhere on the server; (c) keep only the carry of that one object across sign-up and sign-in, including magic link and the post-confirmation return (a durable-enough hand-off such as passing it through the confirmation redirect, or asking the person to paste/retype it once after confirmation; a design choice for the owner, not decided here); (d) after sign-in, create the case row at the start (the existing flush at `IntakeRecovery.tsx:666` already does when the carried copy is present) with `story.text` as the first content; (e) delete the rest of the guest machinery (1(b)). The "first fact" in the case file is already derived from `story.text` (no separate fact row), so no new writer is needed for the story itself.

---

## 3. THE SIGNED-IN PATH TODAY

**When the case row is first created.** By the browser, directly: `createCheckpointCase` (`src/lib/case-system/intakeCheckpoint.ts:188-198`, `INSERT INTO cases` with `id = flowId`, `user_id`, `court_path`, `title:"Unfinished intake"`, `current_stage:"not-sure"`, `master_result:{source:"builder-created-shell", ..., intakeCheckpoint}`), called from `flush` at `app/_components/IntakeRecovery.tsx:392-393` when `caseId` is still null. `flush` runs: 400 ms after the first touched change (`put`, `:568-621`, timer `:619`), on `goToIntake`'s `recovery.flush()` (`HomeLocationGate.tsx:323`), and on opening an intake whose tab copy differs from the saved case (`IntakeRecovery.tsx:666`). It is **not** the route `/api/cases` (no caller; headline 4). Server-side routes that need a case id (`withConfirmedGuidance`) refuse until the row exists.

**What page 1 and page 2 read from before that moment.** The tab copy in sessionStorage (`readIntakeSession`, `IntakeRecovery.tsx:255`) or, with no copy, an empty snapshot (`:268`); the store always exists before any case row (`flowId = selectedId || requestedFlow || crypto.randomUUID()`, `:254`). Page 1 reads/writes the story and answers through `recovery.read/put`; the home page's own tab copy has `caseId:null, serverRevision:null` (`HomeLocationGate.tsx:335`). After a row exists, the saved record wins unless the tab holds unsaved edits (`tabCopyOnLoad`, `intakeCheckpoint.ts:~126-132`; load `:263-271`). Page 2 (`/builder?step=results`) reads the case through `loadCheckpointCase`/`loadOwnedCase` (`intakeCheckpoint.ts:~149`, `loadCase.ts`).

**Where sign-in happens.** `/login` only (`app/login/page.tsx`): password sign-in `signInWithPassword` (`:119`), password sign-up `signUp` with an email confirmation link (`:89-117`; confirmation lands on the site's address `?confirmed=1` `:72`), magic link `signInWithOtp({shouldCreateUser:false, redirect /dashboard})` (`:184-190`), password reset pages `forgot-password` (`resetPasswordForEmail`) and `reset-password` (`updateUser`). No Google or other provider (grep). Entry points: header "Sign in" (`AuthNavAction.tsx:53-58`, `data-testid="header-sign-in"`), the sign-in links in `NextStepStatus.tsx:113`, `SignInForSafetyCheck.tsx:18`, `IntakeRecovery` failed-save offer (`:201-205, 695`), and redirects from `/dashboard` (`:159`) and `/cases/[id]` (`layout.tsx:104`). After a password sign-in the person lands on `?next=` or `/dashboard` (`login/page.tsx:47-51, 150`).

**Clicks from the home page to the first question, Small Claims** (counts controls pressed; typing not counted; derived from code and the acceptance harness's own sequence `small-claims-journeys.spec.ts:281-310`; **not run**):
- *Signed in, already in the browser:* (1) the "Small Claims" card on the home page (`app/page.tsx:95-99`, Link `/small-claims`); (2) "Start my Small Claims case" (`small-claims/page.tsx:60-65`, Link `/?path=small-claims`); on page 1: (3) the first situation question's answer, "I want to start a case" (`nextSituationQuestion`, `situation.ts:145-160`: for "starting" no further question once the court is known, `:154-155`; the court is set by `withKnownCourt` for Small Claims); type city and story; (4) "Continue" (`data-testid="read-story"`, `HomeLocationGate.tsx:847`); if "Before you start" is not yet accepted for this account: (5) its checkbox, (6) its Continue (`home-notice`, harness `:288-293`); the reading runs (about 10-20 s, `HomeLocationGate.tsx:53` comment), and the questions open on the same page. If the reading points to another court a card needs one more press (`case-understanding-continue-chosen`, harness `:301-304`). A person who started from the dashboard instead of the home page: dashboard card `/?path=small-claims` (`dashboard/page.tsx:267`) replaces (1) and (2) with one click.
- *Signed in from a clean browser:* add header "Sign in" (1) + typing email and password + "Login" (2) (`login/page.tsx` button `:119-121`), which lands on `/dashboard`, then the dashboard's Small Claims start card (3), then the situation answer (4), Continue (5), notice (6, 7).
- *Not signed in (today):* the same controls reach the first question: card (1), Start (2), situation answer (3), Continue (4), notice (5, 6). The reading is skipped (headline 2), the court-path check returns "unknown", `goToIntake` opens the questions from the story (`HomeLocationGate.tsx:392-410, 455`). The first screen after "Show me my case" needing analysis asks to sign in (`IntakeReviewPanel.tsx:627`).

---

## 4. THE LIVE STORIES' SIGN-IN

**All run signed in, never as a guest.** Both specs call `authenticateRealTestUser(page, { realCases: true })`:
- `tests/browser/acceptance/small-claims-journeys.spec.ts:699` (one account per group; stories 8 and 8b share one account `SAME_ACCOUNT`, `rules.ts:184-185`; the account is deleted afterwards, `:723`). The 25 stories are the JSON blocks of `docs/acceptance/small-claims-journeys.md` read by `journeysOf` (`rules.ts:15-17`); they start at `page.goto("/?path=small-claims")` (`:281`) already signed in.
- `tests/browser/acceptance/other-courts-live.spec.ts:57` (`realCases:true`, `page.goto('/?path=...')` `:59`).
- The other live acceptance specs also sign in the same way: `back-forward-live:190`, `dates-live:33,86`, `reading-fails-live:51`, `start-boxes-live:55`, `step-live:43`, `story-change-live:58`; `law-explain-live.spec.ts:34` uses `mintRealTestSession` directly. Only `acceptance/signup.spec.ts` (signed out on purpose, tests the sign-up words: `:31, 36`) and `source-links-live.spec.ts` (public pages) run signed out.
- The account is a **fresh real staging user per run** (not a stored account, no password in the repo), session injected into localStorage before the page loads, and `realCases:true` means the cases table is NOT stubbed (cases are really created in staging by the browser insert in Q3). `refuseProduction` blocks the production ref (`realTestSession.ts:97-101`).

**Sign-in code in the harness (code only; no values):**

`tests/browser/harness/intakeDriver.ts:43-72`
```ts
export async function authenticateRealTestUser(
  page: Page,
  { realCases = false }: { realCases?: boolean } = {},
): Promise<string> {
  await grantSiteAccess(page);

  const { session, supabaseUrl, userId } = await mintRealTestSession();
  const storageKey = authStorageKey(supabaseUrl);

  await page.addInitScript(
    ({ key, value }) => {
      window.localStorage.setItem(key, value);
    },
    { key: storageKey, value: JSON.stringify(session) },
  );

  if (realCases) return userId;

  await page.route("**/rest/v1/cases**", (route) => { /* fake 201/200 rows for the unreal-case mode */ });
  return userId;
}
```

`tests/browser/harness/realTestSession.ts:103-145` (`mintRealTestSession`; reads URL, anon key and service key from the environment or `.env.local` through `readEnvVar` `:51-63`)
```ts
refuseProduction(supabaseUrl);
const password = crypto.randomBytes(24).toString("base64url");
const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
const email = freshHarnessEmail();            // courtsimplified.harness+<time>.<hex>@example.test  (:47-49)
const userId = await createHarnessUser(admin, email, password);   // admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { courtSimplifiedHarness: true } })  (:70-85)
const signInClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
const { data, error } = await signInClient.auth.signInWithPassword({ email, password });
if (error || !data.session) throw new Error(`Could not sign in as the harness test user: ...`);
return { session: data.session, supabaseUrl, userId, email };
```
`authStorageKey` (`:66-68`) = `` `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token` ``. `deleteHarnessUser` (`:154-167`) = `admin.auth.admin.deleteUser`. `createRealTestAccount` (`:174-184`) makes an account the test then signs in to through the page's own login form (used by the guest-carry tests).

`tests/browser/harness/siteAccess.ts:32-53` (`grantSiteAccess`; the site password, NOT a user sign-in; reads `SITE_ACCESS_PASSWORD` from the environment or `.env.local`, `:21-30`)
```ts
const secret = readGateSecret();
if (!secret) throw new Error("SITE_ACCESS_PASSWORD not found in environment or .env.local; ...");
const base = new URL(process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000");
await page.context().addCookies([{ name: "cs_site_access", value: secret, domain: base.hostname, path: "/",
  httpOnly: true, secure: base.protocol === "https:", sameSite: "Lax" }]);
await autoAnswerSituation(page, undefined, true);   // answers the situation questions as they show (:50-52)
```

**What must change in the harness when guests are removed:**
- The 25 stories and the other live specs: **nothing in the sign-in code**; they are already signed in with a real session before page 1. What changes is only whatever page 1 looks like after the new rule (e.g. a public story-description step before the sign-in; the harness starts at `/?path=small-claims` and expects `court-path-location-gate-ready`, the situation questions, `read-story`, `home-notice`, `case-questions`: `small-claims-journeys.spec.ts:281-310`). If page 1 for a signed-in person stays as it is, no harness change. If the one description moves to a public page before sign-in, the harness needs a new first step for the signed-out visitor (the description screen) and, for the stories, either to skip it by being signed in (it would be shown only to the signed out) or to run it once.
- `tests/browser/acceptance/signup.spec.ts` (signed out, starts at `/?path=small-claims`, `:31`; asserts the site's sign-up promise `PROMISE` or `GUEST_ACCOUNT_NOTICE.includes(PROMISE)`, `:32`): rewrite when `GUEST_ACCOUNT_NOTICE` is removed.
- Matrix/carry/guest specs and workflows in 1(b): delete or rewrite as signed-in.
- Rule (s) "Sign-up words true" (`docs/acceptance/small-claims-journeys.md:49`) depends on the guest notice text.

**docs/acceptance/answer-key.json:** nothing in it is about guests or sign-in (grep of `guest|sign|account` finds only story texts and owner-rule notes about other things; its `about` says the key is "what page 2 must show and must never show" per story). **No change is needed for guest removal.** `docs/acceptance/small-claims-journeys.md` already says the run is "Signed in" (`:16, :20, :41, :49, :68`); `docs/acceptance/sc-results-blocks.md:80` already lists the guest-case notice as DROP ("sign-in comes first; no guest cases"). The `NEVER_SHOWN_ANYWHERE` list (`tests/browser/acceptance/rules.ts:~23-26`) has no guest string. If the owner adds new never-shown strings for removed guest wording (for example "You can start without an account" = start of `GUEST_ACCOUNT_NOTICE`, `signUpConfirmation.ts:50`), that goes into `rules.ts`, not the answer key.

---

## What I could not find out (UNKNOWN) and what would settle it

1. Whether the hosted Supabase projects have anonymous sign-ins enabled (only the local `config.toml:199 false` was read). Needs the Auth settings read for the two refs (read-only Management API/dashboard).
2. Exactly when the signed-in row appears on page 1 (on arrival vs first typed change). Reading says on arrival may happen via the address rewrite re-running the store (`IntakeRecovery.tsx:305-309, 340, 666`); settling it needs one run with the network panel.
3. Whether a person who signs up on production (email confirmation) keeps the carried description (reading says not, `login/page.tsx:105-116`). Needs one run.
4. For each mixed guest test and the 15+ terminal suites, how much is guest-only; I listed by the word guest, did not open each.
5. Whether Civil and Family builder steps ask for the story a second time (not traced; the Small Claims flow does not).
6. Which CI jobs would turn red if a given guest suite were deleted (the lists in `.github/workflows/courtsimplified-ci.yml` were grepped, not traced).


---

# APPENDIX B: the cases table, the AI call sites, the facts and their owners (full)

# factB: read-only fact-finding (questions 5, 9a, 9b, 9c)

Repository read: C:\Users\kmagr\cs-cleanup, branch `main`, HEAD f866bbe3 (6 Dec 2026), `git status --short` empty (0 lines) before and after.
Commands run: only reads, plus `npm run test:ai-call-sites`, `test:fact-places`, `test:side-one-owner`, `test:dates-one-owner`, `test:step-one-owner`.
I confirmed from each suite's source that it only reads files and runs `git show origin/main:<file>`. None writes. I did NOT run `test:fact-places --write-list`.
I wrote one scratch script outside the repo (scratchpad, `list.mts`) that imports the guard's own `count()` to list the 21 sites.
CLAUDE.md read first (147 lines). Section 7 binds here: the REF, not the name, identifies a Supabase project.

---------------------------------------------------------------------------------------------------

## 5. THE CASES TABLE

### 5.1 Where the case record lives

The record is NOT spread over separate tables for checkpoint, case file or position. All three are JSON inside one column, `cases.master_result` (jsonb):
- Intake checkpoint: `master_result.intakeCheckpoint` (src/lib/case-system/intakeCheckpoint.ts:192 builds the shell; :197 and :202 read `intakeCheckpoint.revision`; :147 reads columns `id,user_id,court_path,current_stage,master_result`).
- Position: "Stored on the case as `master_result.position`" (src/lib/case-system/casePosition.ts:3).
- Case file: derived by `caseFileOfMaster(master_result, court_path)` (src/lib/case-system/caseFile/caseFileOfMaster.ts:84-96). It is not a table.
- Writes: `updateCaseRecord.ts:71` reads `.from("cases").select("master_result,updated_at")` and `:84` writes `.update({ master_result: next, updated_at })`.
- `case_intakes` exists in the schema but nothing uses it. src/lib/case-system/storage/storyDataRegistry.ts:77: `case_intakes: { storyData: "legacy", note: "No code writes or reads it (Part 2). ..." }`. `grep case_intakes app src scripts` finds only that line outside verification.

### 5.2 `cases` final effective definition

No later migration alters the columns of `cases`. I grepped all 22 migrations for `cases` and `ALTER TABLE ... cases`. The only later changes are the revoke of anon grants, a unique constraint, and foreign keys that point at it (5.3).
The definition is in supabase/migrations/20260823020500_add_case_evidence_storage_bucket.sql:145-159. That file is the squashed base schema, 24 CREATE TABLEs.

```
CREATE TABLE IF NOT EXISTS "public"."cases" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "court_path" "text" NOT NULL,
    "title" "text" DEFAULT 'Untitled Case'::"text" NOT NULL,
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "current_stage" "text",
    "master_result" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "cases_court_path_check" CHECK (("court_path" = ANY (ARRAY['family'::"text", 'small-claims'::"text", 'civil'::"text"])))
);
```

Constraints added elsewhere:
- `cases_pkey PRIMARY KEY ("id")` (base file :1070).
- `cases_user_id_fkey FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE` (base file :819-1075 region).
- `cases_id_user_id_key UNIQUE (id, user_id)`, added in 20261002090000_close_rls_gaps.sql:134-139 (inside a DO block, only if missing).

### 5.3 Tables that point at `cases`

All have `case_id` (and `user_id`) and are all ON DELETE CASCADE. 20261002090000_close_rls_gaps.sql:152-164 adds composite owner keys `(case_id, user_id) -> cases(id, user_id)` for: case_intakes, case_documents, case_evidence, case_generated_documents, case_events, case_event_candidate_dismissals, workspace_documents, workspace_timeline_events, workspace_communications. 20261009090000_case_reader_and_case_chat.sql:63-65 adds `case_chat_messages_case_owner_fk` to the same.

Columns, base file:
- `case_intakes` (:131-140): id uuid, case_id uuid NOT NULL, user_id uuid NOT NULL, intake_data jsonb '{}' NOT NULL, normalized_data jsonb '{}' NOT NULL, created_at timestamptz, updated_at timestamptz.
- `case_documents` (:79-90): id, case_id, user_id, title text NOT NULL, document_kind text, form_number text, status text DEFAULT 'uploaded', storage_path text, metadata jsonb '{}' NOT NULL, created_at.
- `case_evidence` (:96-110): id, case_id, user_id, title NOT NULL, category, linked_issues text[] '{}' NOT NULL, storage_path, analysis jsonb '{}' NOT NULL, created_at, description, evidence_date date, source, relevance.
- `case_generated_documents` (:116-125): id, case_id, user_id, title NOT NULL, document_type, storage_path, generation_data jsonb '{}' NOT NULL, created_at.
- `case_events` (20260913120000_add_case_events.sql:46-...): id, case_id, user_id, event_type text NOT NULL, court_path text NOT NULL, title text NOT NULL, description, occurred_at_raw text, occurred_at_normalized date, date_certainty text DEFAULT 'unknown' NOT NULL, scheduled_for_raw, scheduled_for_normalized date, scheduled_for_certainty text DEFAULT 'unknown' NOT NULL, plus more columns I did not paste (the file is the definition; later `supersedes_event_id`, `related_document_id` exist per the FKs at close_rls_gaps.sql:157-158).
- `case_event_candidate_dismissals` (20260913140000:38), `workspace_documents` (20260927090000:50), `workspace_document_text` (:226), `workspace_timeline_events` (:263), `workspace_communications` (:315), `case_chat_messages` (20261009090000:47, extended by 20261028090000_case_chat_law.sql). These are not pasted. Say if you need them.

### 5.4 RLS policies on `cases` (and the sibling tables)

`ALTER TABLE "public"."cases" ENABLE ROW LEVEL SECURITY;` (base file :1151). Policies on `cases`, base file:

```
CREATE POLICY "Users manage own cases" ON "public"."cases" TO "authenticated" USING (("auth"."uid"() = "user_id")) WITH CHECK (("auth"."uid"() = "user_id"));   (~:1119)
CREATE POLICY "cases_delete_own" ON "public"."cases" FOR DELETE TO "authenticated" USING (("user_id" = "auth"."uid"()));
CREATE POLICY "cases_insert_own" ON "public"."cases" FOR INSERT TO "authenticated" WITH CHECK (("user_id" = "auth"."uid"()));
CREATE POLICY "cases_select_own" ON "public"."cases" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));
CREATE POLICY "cases_update_own" ON "public"."cases" FOR UPDATE TO "authenticated" USING (("user_id" = "auth"."uid"())) WITH CHECK (("user_id" = "auth"."uid"()));
```

No migration drops or changes these (grep for `DROP POLICY` on cases/case_intakes: none).

Grants:
- Base file :1499-1501 `GRANT ALL ON TABLE "public"."cases" TO "anon" / "authenticated" / "service_role"`.
- 20260915090000_revoke_anon_write_and_scope_policies.sql:187-191 then `REVOKE ALL ON TABLE ... FROM "anon"` for cases, case_intakes, case_documents, case_evidence, case_generated_documents.
- So anon has no access. `authenticated` is limited to own rows by the policies above. The service role bypasses RLS.

Sibling tables:
- case_documents, case_evidence, case_generated_documents, case_intakes each have `"Users manage own <x>" ... TO "authenticated" USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`.
- case_events: "Users manage own events", same shape (add_case_events.sql:202-205).
- case_chat_messages: "Users manage own case chat", same shape (20261009090000:72-75).
- workspace_*: `_select_own / _insert_own / _update_own / _delete_own` on `user_id = auth.uid()` (20260927090000:374-411).

### 5.5 How migrations reach preview (staging) and production

- Two Supabase projects, by REF (supabase/environments.json; docs/ENVIRONMENT.md:15):
  - staging `icpvzwxyjsdgyqfkwycw` = `courtsimplified-staging`, ca-central-1, "STAGING. Vercel Preview points here. Holds no real user data".
  - production `fddlpnibovkkkgboabqb` = `courtsimplified-prod`, ca-central-1, the live database.
  - docs/ENVIRONMENT.md:67: "Production environment: the production Supabase variables. Preview environment: the staging variables".
- Migrations reach a database ONLY by the owner running `npm run db:migrate` (package.json:193 -> scripts/db/applyMigrations.ts). The script (lines ~1-45, 170-215):
  - resolves the project by ref from environments.json, never by name;
  - does a dry run unless `--confirm`;
  - REFUSES production unless the same migration is already in the ledger for staging (`productionBlockers`; override only with `--skip-staging "<reason>"`, which is written to the ledger);
  - runs `npx supabase link --project-ref <ref>` then `npx supabase db push`;
  - records sha256 of each migration, the environment and ref in supabase/applied-migrations.json (committed).
  - Its own header says: "THIS SCRIPT HAS NEVER BEEN RUN AGAINST ANY DATABASE" (the header is stale: the ledger has 45 entries applied 2026-09 to 2026-10-28 by `kmagr`; I did not check whether it was applied via this script or by `supabase db push` directly).
- No GitHub workflow applies migrations: `grep -i "db push|db:migrate|supabase link" .github/workflows/*.yml` returned nothing. Deployment (Vercel) does not run migrations either.
- Ledger today (read with node): all 22 migration files are recorded on BOTH staging and production. The last, 20261028090000_case_chat_law.sql, was applied to production at 2026-10-28T04:46:26Z. (20260927090000_case_workspace_documents.sql has a duplicate staging entry.) Nothing pending that the ledger knows of. No migration newer than 28 Oct is in supabase/migrations.
- CLAUDE.md s. 7 / ENVIRONMENT.md:33: never apply a migration unless asked; write the file, the owner applies it. Take a backup before any production change (`npm run db:backup -- --env production`; no automatic backups, free plan).
- Can a new migration be tested on a preview before production? YES, by design, in this order:
  1. a new file goes in supabase/migrations;
  2. the owner runs `npm run db:migrate -- --env staging --confirm`;
  3. a Vercel Preview (which points at staging) then runs on the new schema;
  4. only then `--env production --confirm`, which the script refuses without step 2 in the ledger.
  - Staging holds harness accounts only (`db:clean-staging`). It needs the seeded catalogue (supabase/seed.sql + snapshots) because migrations alone give zero catalogue rows (ENVIRONMENT.md:50).
  - A preview built before step 2 runs against the OLD staging schema.
  - Free, no-project check: CI job step "RLS attack matrix" (`npm run test:rls-matrix`, .github/workflows/courtsimplified-ci.yml:~281-285) builds a private Postgres from supabase/migrations/ on the runner and attacks every table as anon, two users and service role. That tests RLS/schema, not the app.
  - CI browser job uses `STAGING_SUPABASE_*` secrets first, falling back to the repo's production-pointing secrets (courtsimplified-ci.yml:1206-1212). A guard step refuses production by ref.
- NOT PROVEN (not checked): that staging today really has all 22 (the ledger says so; I did not query either database).

---------------------------------------------------------------------------------------------------

## 9a. THE 21 AI CALL SITES

Source: scripts/verification/verifyAiCallSites.ts (158 lines), aiCallSitesCeiling.json = `{ "notOnBuilder": 17, "notLabelled": 0, "unreachable": 1 }`, aiCallSitesExempt.json (3 exemptions).

Guard output pasted (`npm run test:ai-call-sites`, run read-only; `git status` clean afterwards):

```
note  21 AI call sites in 19 files; 3 exempt from the builder counter
note  counts now: {"notOnBuilder":17,"notLabelled":0,"unreachable":1,"bypass":0}
PASS  no use of OpenAI outside the one client
PASS  every exemption has a reason and names a call site that still exists
PASS  notOnBuilder: 17 is not above the ceiling 17
PASS  notOnBuilder: the ceiling 17 is not above the count (lower it: the file only says true things)
PASS  notLabelled: 0 is not above the ceiling 0
PASS  notLabelled: 0 ... PASS  unreachable: 1 is not above the ceiling 1 ... PASS the ceilings are not above origin/main's
All checks passed.   (plus 8 PASS self-tests)
```

Arithmetic: 21 = 17 not on builder + 3 exempt from the builder counter + 1 on the builder. The guard prints notOnBuilder as 17 because the 3 exempt are excluded from it.

How the guard decides (so you know what each column means):
- "On the builder" = the FILE imports a VALUE (not `import type`) from `caseFile/aiCaseContext` (regex BUILDER_VALUE_IMPORT, line 49). A file-level test. Importing a value does not prove the call's prompt uses it.
- "Name-protected" = the guard checks that every app/api route that transitively imports the site's file has an export wrapped by `withConfirmedGuidance`, `withRequestNames` or `withNameLabelsFor` (regex WRAPPED, line 51). Routes reaching a file are found by the import graph, so "route" below means "route whose import graph reaches this file", not necessarily "route that executes this call".

All 21 sites (file:line, function from the enclosing declaration, route list from my scratch run of the guard's own `count`):

| # | Site (file:line) | Function | On builder | Name-protected | Routes whose imports reach it |
|---|---|---|---|---|---|
| 1 | src/lib/case-system/caseReview/caseReviewModel.ts:155 | locateCaseReviewFindings | no | yes | /api/case/review |
| 2 | src/lib/case-system/chat/libraryChat.ts:378 | run | no | NO (no route reaches it: the 1 "unreachable") | none (only scripts/eval/chatCases.ts, assembleChatAnswer.ts mention it) |
| 3 | src/lib/case-system/intake/caseReaderModel.ts:52 | readCase | no | yes | /api/case/read |
| 4 | src/lib/case-system/intake/claimTypeAiClassifier.ts:152 | classifyClaimTypeWithAiInner | no | yes | /api/intake/guided-turn |
| 5 | src/lib/case-system/intake/extractIntakeFacts.ts:104 | extractIntakeFactsInner | no | yes | /api/intake/guided-turn |
| 6 | src/lib/case-system/intake/extractIntakeFacts.ts:193 | extractIntakeFactsWithConfidenceInner | no | yes | /api/intake/guided-turn |
| 7 | src/lib/case-system/intake/safetyPass.ts:183 | runSafetyPassInner | EXEMPT (no) | yes | /api/civil/analyze, /api/family/analyze, /api/intake/guided-turn, /api/intake/safety-check, /api/small-claims/analyze |
| 8 | src/lib/case-system/intake/storyAnswerProposals.ts:256 | proposeAnswersFromStoryInner | no | yes | /api/intake/guided-turn |
| 9 | src/lib/case-system/intake/tidyWording.ts:208 | suggestTidyWording | EXEMPT (no) | yes | /api/intake/tidy-wording |
| 10 | src/lib/case-system/intelligence/courtPathClassifier.ts:784 | classifyCourtPathInner (declared at :731) | no | yes | /api/case/resolve-stage, /api/case/stage-answer, /api/classify-court-path |
| 11 | src/lib/case-system/intelligence/courtSimplifiedBrain.ts:2107 | runStructuredGptCognitionInner (declared :2084) | no | yes | /api/civil/analyze, /api/family/analyze, /api/small-claims/analyze |
| 12 | src/lib/case-system/retrieval/checkedAnswer.ts:701 | chatJson | no | yes | /api/assistant/law, /api/case/strategy, /api/case/understand |
| 13 | src/lib/case-system/retrieval/explainProvision.ts:326 | chatJson | no | yes | /api/assistant/law, /api/case/strategy, /api/case/understand, /api/intake/sourced-questions, /api/law/explain |
| 14 | src/lib/case-system/retrieval/researchQuestion.ts:72 | spotWithModel | no | yes | /api/assistant/law |
| 15 | src/lib/case-system/retrieval/researchStory.ts:457 | chatJson | no | yes | /api/assistant/law, /api/civil/analyze, /api/family/analyze, /api/intake/sourced-questions, /api/small-claims/analyze |
| 16 | src/lib/case-system/retrieval/sourcedQuestions.ts:433 | chatJson | no | yes | /api/intake/sourced-questions |
| 17 | src/lib/case-system/retrieval/storyRetrieval.ts:280 | writeQueriesWithModel | YES (the only one) | yes | /api/assistant/law, /api/case/strategy, /api/case/understand, /api/civil/analyze, /api/family/analyze, /api/intake/sourced-questions, /api/small-claims/analyze |
| 18 | src/lib/case-system/retrieval/storyRetrieval.ts:297 (embeddings.create) | embedWithModel | EXEMPT (no); same file as #17, so the file has the import | yes | same 7 routes as #17 |
| 19 | src/lib/case-system/stage-map/resolveCasePosition.ts:365 | resolveStageInner | no | yes | /api/case/resolve-stage, /api/case/stage-answer |
| 20 | src/lib/case-system/understanding/understandCase.ts:730 | reasonWithModel | no | yes | /api/case/understand |
| 21 | src/lib/case-workspace/decisionHelp.ts:39 | askDecisionHelp | no | yes | /api/workspace/documents/decision-help |

Caveats on the table:
- Sites 17 and 18 share one file, so the file-level test counts 17 as "on" and 18 as exempt. Strictly, 18 (embeddings) is exempt because it embeds only AI-written search phrases (aiCallSitesExempt.json).
- The three exemptions (aiCallSitesExempt.json): safetyPass.ts (#7), tidyWording.ts (#9), storyRetrieval.ts embeddings (#18).
- "On the builder: no" for 17 sites is per the guard's definition.
- Function names for #10 and #11 come from the nearest enclosing declaration I found by reading lines; the guard itself does not name functions.

Route wrappers, read from each route file's export line today (all 17 routes that reach a site):
- `withConfirmedGuidance`: assistant/law :183, case/read :124, case/resolve-stage :336, case/review :58, case/stage-answer :202, case/strategy :103, civil/analyze :158, family/analyze :312, intake/sourced-questions :138, small-claims/analyze :433.
- `withRequestNames`: case/understand :73, classify-court-path :98, intake/guided-turn :401, intake/safety-check :107, intake/tidy-wording :94, law/explain :60 (now wrapped; docs/status/places/guard-ai-call-sites.md recorded it as unwrapped at :29), workspace/documents/decision-help :137.
- Both wrappers call `withNameLabelsFor`: src/lib/security/requestNames.ts:113; src/lib/security/intakeGuidanceGate.ts:55.
- So by the guard, names are labelled for 20 of 21 sites (the 21st, libraryChat, is not reachable from any route). That is a structural result, NOT PROVEN on a live run.

---------------------------------------------------------------------------------------------------

## 9b. OWN-WAY PLACES BY FACT, ALL NINE

Where the lists are: they are on `main` itself (the cs-cleanup checkout), under docs/status/places/ (fact-*.md, fix-*.md, README.md, guard-ai-call-sites.md, not-fixed.md) and docs/status/memory-map.md. No `git show <branch>` was needed. They are also contained in other branches (e.g. `git branch -a --contains` shows ci/press-timing, docs/reader-findings, fix/dates-one-owner), but the main copy is the one I read.

Be careful about which number means what. There are four different numbers in this repo, and only the first is "today":

(A) The side guard's count, machine-printed TODAY.
(B) The places lists' counts, hand-written at main 919e1286 on 5 Dec 2026, BEFORE the fixes of 5-6 Dec.
(C) `test:fact-places`, a different measure (a fact asked or offered in two places).
(D) The declared lists in the dates and step guards, which count only narrow patterns.

### The only fact with a measured number today: SIDE

Command `npm run test:side-one-owner`, output pasted:

```
OWN-WAY PLACES: 24 of 133 (through the owner 82, moved 27; from docs/status/places/fix-side-finish.md)
PASS  the own-way count may only shrink (origin/main: 24, here: 24)
PASS side has one owner: normalised, read once, started right, and no new copy
```

Method (scripts/verification/verifySideOneOwner.ts:427-455): it counts rows in the table "All 133 rows" in docs/status/places/fix-side-finish.md whose state starts with `STILL OWN-WAY`. The state of each row is HAND-WRITTEN by the PR author against the criterion in that file. The script does not read the code to decide a row's state, and it fails only if the table lacks any of the 133 rows or has an unknown state. So it can only be as accurate as the person who set the states: a hand count, not a code measurement.

- Discrepancy: the HEAD commit message says "OWN-WAY PLACES: 42 of 133". The file at HEAD says 24, and the guard prints 24 (the file history in the same file: "42 after part 1 (#666); 33 after part 2 (#668); 24 after part 3 (#669)"). The commit subject at f866bbe3 is stale; 24 is correct today.
- Separately, the same guard has a code-pattern check (6 shapes, plus 12 shapes in part 1) with a declared per-file list of remaining readers (358 sites in 85 files at main 6edcf84b per fix-side-finish.md). That is a different count, of role-word sites, not places.
- docs/status/memory-map.md:~65 still says "side 15"; that is the old 5 Dec disagreements count, stale.

### The other eight: NO measured own-way count exists. Answer: UNKNOWN for today

What exists for each is the 5 Dec 2026 list (B). From docs/status/places/README.md: places = every place the fact is stored, worked out, shown or given to the AI; disagreements = numbered "Disagreements found" in each list. Each list was "written by reading the code at main 919e1286 ... every disagreement is NOT PROVEN on screen".

| # | Fact | Places (5 Dec) | Disagreements (5 Dec) | A count of own-way places today |
|---|---|---|---|---|
| 1 | Dates and deadlines | 175 | 20 | UNKNOWN (see below) |
| 2 | Side | 133 | 15 | 24 (measured above) |
| 3 | Step | 103 | 16 | UNKNOWN |
| 4 | Other party | 96 | 10 | UNKNOWN |
| 5 | Court office | 96 | 14 | UNKNOWN |
| 6 | Amount | 130 | 18 | UNKNOWN |
| 7 | Kind of claim | 95 | 13 | UNKNOWN |
| 8 | Form | 108 | 18 | UNKNOWN |
| 9 | Fee | 116 | 12 | UNKNOWN |
| | All nine | 1,052 | 136 | |

The column "Disagreements" is NOT the number of own-way places. The memory map says so itself (docs/status/memory-map.md:~65): "the places lists' own count of disagreements, not a pattern search ... the separate 'places' column (1,052) counts every place a fact is stored, worked out or shown, not those that disagree". The 136 sums the disagreements as of 5 Dec; side (15) has since been replaced by the 24-of-133 row count, a different unit.

What has changed since 5 Dec on main (git log --since=2026-12-05) for the other facts:
- Dates: aeaa7e15 "Dates: one today and one 'has it passed' (fact 2) (#654)". Step: 6edcf84b "Step: one rule for the step the person picked (fact 3, first slice) (#655)". Side: #660-669, as above.
- No commit on main touches the other-party, court-office, amount, kind, form or fee lists. (Not checked by a diff: `git log` subject lines only.)
- So the 5 Dec disagreement counts are stale for dates, side and step and are probably still the best figures for the other six. This is inference, not measurement.

Dates and Step: what the guards count today (pattern checks, not the list's own-way places):
- `npm run test:dates-one-owner` passes: 9 PASS (no UTC-day "today"; no own date<today compare; the counted deadlines carry `passed`). Declared remaining exceptions, from scripts/verification/verifyDatesOneOwner.ts: UTC_DAY_DECLARED = 3 files (canliiCore.ts, aiRateLimit.ts, holidays.ts); OWN_PASSED_DECLARED = 4 files (timeRanOut.ts, nextStepPractical.ts, timeline/page.tsx, computedDeadline.ts). 7 declared files over two narrow patterns. This covers only "today" and "has it passed", NOT the other copies the list names (the day served, date formats, the words for "passed").
- `npm run test:step-one-owner` passes. It checks only `chosenStepIn` and two writers (`now:` line in situation.ts, the saved-case callers). It prints no count.

`test:fact-places` (hand-written; may give a false 0). Command run, output pasted:

```
Fact places: 20 places, 138 rows. Asked or offered again: 0 (small-claims 0, civil 0, family 0); 0 on the known list; compared with origin/main:scripts/verification/factPlacesKnown.json.
pass  nothing new asks or offers a fact another place already has
...
All passed
```

- What it measures (scripts/verification/verifyFactPlaces.ts header): a different thing, whether two places ASK or OFFER the same fact without gating on the case file. It does not measure who reads a fact their own way.
- Its table (src/lib/case-system/caseFile/factPlaces.ts, 20 places, 138 rows) is hand-written. The suite itself says what it cannot see: text that appears only from what the AI wrote; a place missing from the table that asks by its own words and no id; a gate right in its decider but bypassed by the screen. So "0" means "0 among the places someone put in the table", and can be a false 0. It also has a `--write-list` mode that rewrites factPlacesKnown.json (not run).

How each could be counted (proposals; none exists):
- Method used for side: take the list's numbered places, give each a state against a written criterion, and let a test count the states. This is a hand count with a gate against dropping rows.
- A real code measure would be one pattern guard per fact like verifySideOneOwner's role-word guard: scan app/ and src/ for the fact's own-way shapes and declare each file with a reason, shrink-only. Needs per-fact patterns:
  - Dates: UTC-day, `date < today`, and format copies (partly exists in verifyDatesOneOwner).
  - Step: `.stepId ?? ... stepFromSituation(` (the step guard, only that shape).
  - Other party: `isCompanyName`/`ORG_SUFFIX` and own name splitting.
  - Court office: city strings.
  - Amount: `50_000`/`50000` (15 files, `grep -l` count in app/src) and amount parsing.
  - Kind: `claimKind` readers.
  - Form: form-number lists.
  - Fee: dollar-amount literals.
- To count TODAY from the lists: re-run each list's "How searched" section on today's main and re-state every row. The README says 1,042 citations were script-checked once; the same script would show which cited lines moved.

---------------------------------------------------------------------------------------------------

## 9c. OWNER FUNCTION TODAY, per fact (verified by grep for `export` at the lines shown)

| # | Fact | Owner function today | file:line | Notes |
|---|---|---|---|---|
| 1 | Side | YES: `sideWordOf` (a word to bringing/responding/null), `sideOfParts` (several sources in the owner's order), `retrievalSideOf` | src/lib/case-system/caseFile/side.ts:41, :65, :85 | Readers of the case file's side: `bringsTheCase` caseFile.ts:1077, `respondsToTheCase` caseFile.ts:1088. Court's words: `sideWordsOf` caseFile/sideWords.ts:13. 24 of 133 places still own-way (9b). docs/status/memory-map.md still says "none single on main": stale. |
| 2 | Dates | PARTIAL: "today" = `todayInOntario`; "has passed" = `limitPassedState`; counting = `computedDeadlinesFor`; the case page's counted rows = `countedStepDeadlines` | src/lib/case-system/dates.ts:139; src/lib/content-library/nextStepPractical.ts:2243; src/lib/content-library/computedDeadline.ts:178; src/lib/case-system/caseFile/stepDeadlines.ts:24 | "The dates fed in" (the case's dates, the day served: 5 copies per the list) have no single reader. `stepDeadlines.ts:48 caseDateAnswers` is "the nearest thing" per fact-dates-and-deadlines.md. Words: `stageLineWords` stage-map/timeRanOut.ts:116. Format: several (formatLongDate, formatForCourt, raw ISO). |
| 3 | Step | PARTIAL: the step the person picked = `chosenStepIn` / `chosenStepFor` / `stepOfCase` / `caseStepFor`; the steps themselves = the stage map; words = `stageLineWords` | src/lib/case-system/caseStep.ts:131, :119, :113, :85; stage-map/stageMap.ts (ALL_STAGES, `findStage`); stage-map/timeRanOut.ts:116 | The 5 Dec list said "which step: no single owner yet"; `caseStep.ts` was added by #655 (6edcf84b), covering a first slice only. The list names other readers (e.g. `master_result.stage/proceduralStage/currentStage` older keys). |
| 4 | Other party | PARTIAL, two half-owners per fact-other-party.md:435: the parties record named by `partyNames` / `partiesByRole`, and the `otherParty` slot read via `otherPartyOfMaster` | src/lib/case-system/parties/parties.ts:575, :562; caseFile/caseFileOfMaster.ts:66; `readParties` parties/parties.ts:69 | The list says: "There is no single owner yet." |
| 5 | Court office | PARTIAL, three functions for three questions. Filed at: `courtCityOf`. Belongs in: `rightCourtCityOf`. Home city: `heldLocation` | src/lib/case-system/caseFile/courtCity.ts:60, :48; caseFile/caseFile.ts:1327 | The office itself and the portal: NONE (memory-map: "Civil and Family have none"). I did not search for an office or portal function beyond these. |
| 6 | Amount | NONE for the value. Exists instead: parse/format in `format/recordedAmount.ts` (`parseRecordedAmount` :118, `formatAmount` :46, `formatRecordedAmount` :141); `recordedAmountOf` amountNotes.ts:97 (older saved cases); `storyReadOf` flow/storyStated.ts:61 (story's amount); `heldAmount` forms/formContext.ts:23 (reads `file.amount` only if answered, used for form context, not a general owner) | as listed | fact-amount.md:547: "None yet for the value ... five rules pick which amount wins." The $50,000 limit has constants, not one owner: `SMALL_CLAIMS_MAXIMUM` intelligence/fixedRegimes.ts:183 and `SMALL_CLAIMS_LIMIT` intelligence/courtPathClassifier.ts:186 (the list: "copied 8 times"; 15 files in app/src contain `50_000` or `50000`). |
| 7 | Kind of claim | PARTIAL: `claimKindOf` for the words only | src/lib/case-system/caseFile/caseFile.ts:1228 | Confirmed kind, its name by side, and the Civil/Family issues: none yet (README). |
| 8 | Form | PARTIAL, by job. Which form: `practicalFor` over `STEP_PRACTICAL`. Links: `officialFormFor`. Filling: `FORM_MAPS` | src/lib/content-library/nextStepPractical.ts:2906, :1486; content-library/forms/officialFormLink.ts:39; case-system/forms/maps/index.ts:16 | "Which form is offered filled": none. |
| 9 | Fee | YES for amounts; which-fee-per-step via the practical table | `FEE_LIST` (const, not exported) nextStepPractical.ts:129, exported as `FEES` :172; `STEP_PRACTICAL` :1486 via `practicalFor` :2906 with `feeSideOf` :2864 and `feesWithheldFor` :2900; date `feesAsOf` :180 | fact-fee.md:369-375: "Everything in Copies should read these; none of the prose copies does yet." |

Facts with NO single owner function today: amount (the value), other party (two half-owners), court office (office and portal), kind of claim (confirmed kind and issues), form (which form is offered filled), and the dates the counter is fed. The only fact that is fully "owner-first" in code and guarded is side, and even there 24 places remain own-way by the hand count.

Items I could not establish:
- Whether any module exists for the court office or portal beyond `courtCity.ts`. Finding out: grep `office|portal` over src/lib/case-system/**.
- Today's own-way count for facts 1, 3-9 (see 9b: UNKNOWN, with the counting methods).
- Whether staging actually holds all 22 migrations now. Finding out: `supabase migration list` against ref `icpvzwxyjsdgyqfkwycw` (needs the owner's DB access; not run).


---

# APPENDIX C: coverage of the case-system files, and measuring 'asked twice' (full)

# Fact-finding C (read-only). Repository C:\Users\kmagr\cs-cleanup. Nothing in the repo was changed; scripts are in C:\Users\kmagr\AppData\Local\Temp\factC-scratch\ (graph.mjs, tight3.mjs).

## 9d. How many of the case-system files do the 25 Small Claims stories run?

### Counts (measured)
- `find src/lib/case-system -type f | wc -l` = **375**. Of these 366 are .ts/.tsx and 9 are .json (boxGeometry, fontMaps, helveticaWidths, caseLawBatch1, courtServiceNotices, defendantViews, moreClaimTypes/plan, firstPageTops, directStorageAllowlist).
- Stories: docs/acceptance/small-claims-journeys.md has 26 `{ "id": ...` blocks = ids 1-24, 26 and 8b (25 stories plus 8b, the second route of story 8). Same count of keys in docs/acceptance/answer-key.json "stories".

### The honest answer: UNKNOWN as an executed number
Nothing in the repo measures it. `grep` for c8 / NODE_V8_COVERAGE / coverage in package.json, playwright.config.ts, next.config.ts finds only unrelated `test:*-coverage` suites (harness, intake, safety, guard, inventory, answer coverage) and `eval:coverage`; none is code coverage. playwright.config.ts: `workers: 1`, reporter `line`, webServer only when PLAYWRIGHT_BASE_URL is unset.

How it WOULD be measured (what it needs):
1. Best: V8 coverage of the server that serves the preview. Run a production-like server locally (`next build` then `next start`) with `NODE_V8_COVERAGE=<dir>` (or `c8 --all --include 'src/lib/case-system/**' next start`), run the 26 stories against it with PLAYWRIGHT_BASE_URL, stop the server cleanly so it writes its coverage, then `c8 report`. This shows, per file, executed functions and lines on the server (API routes, server components, the lib code they call). It needs a build (not allowed while a dev server serves .next, per CLAUDE.md) and real AI/staging Supabase as the live run already uses; next's server bundles code into .next chunks, so source maps (`productionBrowserSourceMaps` is for the browser only; server maps need `--enable-source-maps`) are needed to attribute to src files. Cost: one full live run (billed AI).
2. Client-side code (the pages' React components and any case-system module bundled into the browser): Playwright `page.coverage.startJSCoverage()` per page in the spec (Chromium only), mapped by source map. Needs a source-mapped build (a dev server gives maps but then compiles on demand and gives different file granularity).
3. Cheaper partial: `test:fixtures`/suites under c8 measure only what those suites execute, not what the live stories execute.

NOT measurable without a live run: which lib files the real AI-driven paths hit (reading `/api/case/understand`, `/api/case/read`, stage resolution), which branches data-dependent code takes (story-specific rules, kinds of claim, the 26 stories' different answers), anything gated by env flags set on the preview (e.g. NEXT_PUBLIC_SC_FLOW_V2; the spec itself branches on it at small-claims-journeys.spec.ts:50 and 427-546, so the old flow's code is "reached" statically but not run when v2 is on), and anything only a Vercel runtime executes. A static graph can never say "executed"; it can only say "could not have been".

### Best STATIC answer (my own script, graph.mjs, regex over `import ... from`, `export ... from`, `import()`, `require()`; resolves `@/` to repo root (tsconfig.json `paths: {"@/*": ["./*"]}`) and relative paths; follows .ts/.tsx/.js/.mjs/.json/index)
Entry points taken from the spec (tests/browser/acceptance/small-claims-journeys.spec.ts): `/?path=small-claims` (line 281: app/page.tsx), the `/builder?...intake=` page for the old flow (line 459: app/builder/page.tsx), the page-2 URL carrying `intake=`/`caseId` (line 626) and `/cases/<id>` (line 628: app/cases/[id]/page.tsx), plus app/layout.tsx, middleware.ts, instrumentation.ts. The spec does NOT visit the forms page itself; "plus" below adds /cases/[id]/forms, case-file, documents, drafts, timeline for the owner's "forms".
API routes: (A) auto: every `"/api/..."` string found in any reachable non-API file pulls in the matching app/api/**/route.ts and its imports; (B) tight: only app/api/case/*, cases/*, intake/* (19 routes), the families the spec's SAVE regex watches (line 66: `/api/cases/`, `/rest/v1/cases`, `/api/intake/`, `/api/case/`).

Pasted output (summary lines):
```
story pages, API auto, type-only imports included : reachable 356/375 ; API routes pulled in 29
story pages, API auto, `import type` excluded     : reachable 337/375
story pages + /cases/[id]/forms etc., included    : reachable 358/375 ; API routes 33
story pages + forms etc., `import type` excluded  : reachable 339/375
whole site (every page/layout/route in app/)      : reachable 366/375 ; unreachable 9
whole site, `import type` excluded                : reachable 347/375
tight API set (19 routes), included               : reachable 356/375
tight API set, `import type` excluded             : reachable 302/375
```
So: **at most 356 of 375 (about 95%) of case-system files are reachable from the story pages by static imports; 337 if type-only imports are ignored (a type-only import runs no code; 302 with the tight API set)**. This is an UPPER BOUND: reachable is not executed. Barrel/`index` re-exports, a module imported for one constant, flag-gated branches (old flow when v2 is on) and the other courts' (civil, family) engines imported by shared screens all count as reachable though a Small Claims story never runs them. Caveats of the script: regex, not a TypeScript parser (a commented-out import would count; `import { type X }` counts as a value import; dynamic imports with computed paths are missed); API discovery by string match is generous.

Unreachable from the story pages (19 files; same list in the "auto" and "tight" runs except where marked):
```
src/lib/case-system/caseFile/factMeanings.ts
src/lib/case-system/caseFile/factPlaces.ts
src/lib/case-system/chat/assembleChatAnswer.ts
src/lib/case-system/chat/libraryChat.ts
src/lib/case-system/drafts/recordDrafts.ts
src/lib/case-system/flow/understoodLines.ts
src/lib/case-system/forms/pdfPartyBoxes.ts
src/lib/case-system/intake/claimGuidance.ts            (auto run only; tight run: reachable via an intake route)
src/lib/case-system/intake/claimTypeAiClassifier.ts    (auto run only)
src/lib/case-system/intake/extractIntakeFacts.ts       (auto run only)
src/lib/case-system/intake/moreClaimTypes/plan.json
src/lib/case-system/intake/orchestrateIntakeTurn.ts    (auto run only)
src/lib/case-system/intake/statedProposals.ts          (auto run only)
src/lib/case-system/intake/storyAnswerProposals.ts     (auto run only)
src/lib/case-system/intake/voiceLayer.ts               (auto run only)
src/lib/case-system/intelligence/smallClaimsIntelligenceEngine.ts
src/lib/case-system/sources/statutoryProvisions.ts
src/lib/case-system/storage/directStorageAllowlist.json
src/lib/case-system/storage/storyDataRegistry.ts
```
(The tight run's 19 unreachable differ: it also lists guided-assistant/{caseInvestigationEngine,conversationMemoryEngine,guidedAssistantGateway,guidedAssistantOrchestrator}.ts, intake/analysisSafetyGate.ts, knowledge/legalReasoningCoordinator.ts, retrieval/researchQuestion.ts, because it leaves out /api/guided-assistant, /api/civil etc. which the pages' own code names.) Files in scratch: unreach-story.txt, unreach-plus.txt, unreach-tight.txt.

### Reachable from NO page or route in app/ (dead by the static graph, whole site): 9 files
```
src/lib/case-system/caseFile/factMeanings.ts
src/lib/case-system/caseFile/factPlaces.ts
src/lib/case-system/chat/assembleChatAnswer.ts
src/lib/case-system/chat/libraryChat.ts
src/lib/case-system/flow/understoodLines.ts
src/lib/case-system/intake/moreClaimTypes/plan.json
src/lib/case-system/sources/statutoryProvisions.ts
src/lib/case-system/storage/directStorageAllowlist.json
src/lib/case-system/storage/storyDataRegistry.ts
```
Checked who imports the ts ones (grep of app, src, scripts, tests, middleware): factMeanings <- scripts/verification/verifyFactMeanings.ts; factPlaces <- verifyFactPlaces.ts; assembleChatAnswer <- scripts/eval/chatCases.ts, verifyLibraryChat.ts; libraryChat <- assembleChatAnswer.ts and the same two; understoodLines <- verifyUnderstoodStable.ts; statutoryProvisions <- verifyCitedProvisions.ts; storyDataRegistry <- verifyStoryDataRegistry.ts. plan.json is read by scripts/content/fingerprintBatch.ts and verification suites; directStorageAllowlist.json by verifyStoryDataRegistry (grep -l: scripts only). So they are used by tests/scripts only, not by the site. (Limit: loaded-by-path-string reads, such as fs.readFileSync of a json, are not in my import graph; I checked json users only by name grep.)

## 10. Measuring "asked twice"

### (a) What the live harness records per page today
tests/browser/acceptance/small-claims-journeys.spec.ts, `Run.screen()` lines 114-165 (settle: networkidle 15 s + 800 ms), per call:
- a JPEG screenshot full page `T<story>-<nn>.jpg` (line 121);
- `page.evaluate` (lines 122-160) reads: `body` (document.body.innerText), `footer` text, `emptyFields` (labels of visible empty input/textarea/select, via aria-label / label[for] / closest label / placeholder), `fieldValues` (non-empty input/textarea values), `lines` (elements `[data-testid=flow-review-line|case-file-line|case-file-extra-line|case-file-story-line]` as `{fact: data-fact, text}`), `ownAsks` (the person's own party block: `kind:`, `box:`, `offer:` lines), phone `overflowPx` and `cutOff` controls, `emptyBandPx` of the save band;
- the saved object `SavedScreen` (line 161; type at rules.ts:308): `step, screen, text, bodyWithoutFooter, questions, emptyFields, console, fieldValues, flow, lines, ownAsks, otherPartyGiven, emptyBandPx, capturedOn, phone?`. `questions` is passed in by the caller: on page 1 it is `getByTestId("flow-question").allInnerTexts()` (spec lines 310, 396, 402), on page 2 `flow-review-line` texts (571). Other screens pass `[]`.
Files written by `Run.write` (lines 166-175), per story: `table-<story>.md` (PASS/FAIL rows), `screens-<story>.json` = `{journey, route, repeat?, screens: SavedScreen[]}`, `run-<story>.json` = `{journey, route, given: Given[], seen, rows}` (rows with the page rules (b|c|e|f|g|j) removed), `saves-<story>.json` = every call to /api/cases/, /rest/v1/cases, /api/intake/, /api/case/ with method, url, status, ms.
- `run.seen` (spec line 60): readSeconds, caseReads (each /api/case/read answer: atSeconds, status, skipped, events, side), gaps, reading `{stated:[{fact,value,quote}], missing[]}` (from /api/case/understand), nextSeconds, pressSeconds, stillToAdd, checklist, startedAt/endedAt (+ `firstAsked` for the 8/8b pair, line 714).
- `run.given` = `Given[]` (rules.ts:395): `{what (first 80 chars of the question line), value typed/chosen, where: chat-yes|checklist-have|checklist-not|typed|own|unsure|choice, facts?: data-facts of the question}`.
- liveTable.ts (lines 1-156) reads those saved files with no site or AI call and writes table.md (one row per story and page: page, answer-key words, first 700 chars of the words seen, PASS/FAIL, why), per-story screenshot folders, summary.md, gaps.md, yes-no.md (each yes/no fact the reading returned and whether `checkedStated` kept it), and same-story.md (rule (r), only when LIVE_REPEAT>1: page 1 `questions` first lines and page 2 `lines` compared between runs, lines 98-127).
It does NOT save per page: a list of question ids, the field `data-question-id` (read live at spec line 314 only, not saved), inputs' values by question (only anonymous `fieldValues`), or the DOM. `run.screen` captures no form-field list except `emptyFields` labels.

### (b) Does the answer key say which facts each story gives and on which page?
- docs/acceptance/small-claims-journeys.md: each story's `json` block has `story` (the text typed on page 1), and `stated`: a map fact-name -> regex of the words in the story (e.g. story 1: `"amount": "\\$?12,500", "whenHappened": "March 2026", "otherParty": "Fakebuild", ...`, line 107). So WHICH facts the story gives: yes. ON WHICH PAGE: not stated per fact; the story is given on page 1, so every `stated` fact is "given" at page 1 from the start (spec lines 285-286). `answers` (kind, outcome, ownDetails) are the answers the script types on page 1.
- docs/acceptance/answer-key.json: 26 stories (keys 1-24, 26, 8b), each with `name`, `groups`, optional `show`/`never` (words page 2 "Your case, together" must / must never show; applied by `answerKeyRows`, rules.ts:165, only on screen "Next step: Your case, together", rules.ts:388) and, only for stories 20, 21, 22, `asks` (what page 1 MUST ask; applied to the screen "Page 1: questions answered", rules.ts:389/154/155). It says nothing per page about what must not be asked a second time; the not-asked rule is the journeys doc's `stated` plus rules.ts ASKS (below).

### (c) Can every question or field on each page be listed, and how is "asked again" scored today?
- Page 1 questions: yes, partially. Each question is a row `[data-testid=flow-question]` with attributes `data-question-id`, `data-facts` (comma list of facts it asks), inputs `data-testid=flow-answer-<id>`, buttons `answer-saved-*`, `answer-unsure-*`, `flow-unsure-<id>` (spec lines 314-316, 336, 345-369). The spec reads id, text, facts and control type for OPEN questions live, but SAVES only the rows' innerText strings (`questions`). Page 2 lists the held facts via `flow-review-line` (data-fact). Case page lists `case-file-line`s with data-fact. Free fields (the Parties step's boxes) are only in `emptyFields` labels and `ownAsks`.
- Rules that exist (rules.ts, applied in `screenRows` lines 317-391):
  - (b) never asked: any saved question (first line) matching `ASKS[fact]` (rules.ts:80-) for a fact the story states fails ("asks <fact> (the story says it)", line ~381). ASKS is regex per fact, kept in sync by test:acceptance-rules ("every fact a story states has its question words here").
  - (a) once: `askedTwice(ASKS, asked, asks)` over the questions of one screen (line ~382): same fact asked twice on the same screen only.
  - (o) question twice, (n) not answered yet but answered, (p) story shown twice, (q) double control, (f) duplicates, (j) one notice: all per screen text.
  - (v) not asked again, spec lines 333-337: after answering, the OPEN rows are re-read each round (up to 4); an open row whose `data-question-id` is in `answered` is a FAIL ("asked again after \"<answer>\"") - this is the only cross-time check of the same question id on page 1.
  - (i) kept / every answer on its line: spec 526, 574-575, 633-634, 642-643; `keptProblems` (rules.ts:446), `answersShownProblems` (rules.ts:405): every `given` answer with `facts` must appear on a line with that data-fact on page 2, case page and after reload (so it checks "kept", not "not asked again").
  - (k) own details: `ownDetailsAgain` (rules.ts:459) and `ownAsksProblems`: in the second case of the same account (8 then 8b) the person's own details are asked zero times (not "person or company": that one is asked every case, rules.ts comment ~line 453).
  - rules.ts ~640-663: a fact shown as "not asked again" while the screen asks it fails.
  - (y), (x), (u): other party named, amount by role, role.
  - The only cross-screen check is therefore: (v) within page 1's rounds, (k) between two cases, (i) kept, and stated-fact words by (b) per screen.

### The two things that already exist: test:ask-once and the workflow
- `npm run test:ask-once-expected` (package.json:41, scripts/verification/verifyAskOnceExpected.ts) checks only that tests/browser/harness/askOnceExpected.json (the allowed-violations list) names real stories/kinds with reasons and has not grown against origin/main. No browser. `test:ask-once-shards` (package.json:421) checks the workflow's story shards list each story once. `test:milestone-ask-once` (package.json:55, verifyMilestoneAskOnce.ts) runs Chrome's 11 earlier findings through real functions (factStatus etc.), no browser.
- Workflow `.github/workflows/courtsimplified-ask-once.yml` ("ask once on every page"): runs tests/browser/ask-once-pages.spec.ts on pull requests to main in six shards (about 35 stories listed in the workflow, 39 named in the spec header), each on its OWN LOCAL Supabase stack, "no AI calls (the spec stands in for every model route)" via thisCommitServer.ts / aiFixtures (recorded readings). It walks the questions of all three courts (Small Claims, Civil, Family), the review, next step, case page, case-file page and draft, using the recorder tests/browser/harness/askOnce.ts, which records every question surface (situation questions, guided-message, flow questions, review, triage, stage question, claim-type card, date questions, empty form fields, the story box, story event candidates, "home reading" questions, law questions, chat replies, etc.), maps each to the FACT it asks via src/lib/case-system/caseFile/factsOfQuestion.ts, and reports four violation kinds per story, fact and screen: `asked-twice` (asked after given), `stated-cold` (a story-stated fact asked cold, not as an offer), `typed-reconfirm`, `missing-label`. Any violation not on askOnceExpected.json (may only shrink) fails.
- How it differs from what the owner wants (as I read it: count, in the 25 live Small Claims stories on the real site with real AI, how many facts are asked again after being given): (1) it runs on a local stack with stand-in/recorded AI, not on the Vercel preview with real AI; (2) it is not these 26 stories (its own story list, three courts); (3) it yields pass/fail against an expected list, not a per-story count on the live run; (4) its recorder maps questions to facts through the site's own `factsOfQuestion.ts`/`chatQuestionFacts.ts` table (same family of code the site uses), whereas the live harness reads the DOM's `data-facts` (set by the site) or regexes (ASKS) written separately. I did not run either.

### Smallest way to count "a fact asked again after it was given" in the live run (proposal; nothing built)
Needs: one small change to the spec's `Run.screen` (not made) plus an offline script; no extra AI, no new run beyond the live one.
1. In `Run.screen`'s `page.evaluate` also collect, from the same DOM, a list `asks: {id: data-question-id, facts: data-facts split, text first line, answered: row has [data-testid^=answer-saved-|answer-unsure-]}` for every `[data-testid=flow-question]`, plus the facts of any open Parties box (from data-testid `parties-input-*` / `parties-detail-ask`), and save it in screens-<story>.json (`SavedScreen.asks`). This is ~5 lines and uses attributes the page already renders (spec line 314 already reads them).
2. Offline (liveTable.ts style, no site call): walk screens in `step` order per story; maintain `given` = facts from (i) `run.given[].facts` plus facts in the story text (`journey.stated` keys, matched by the spec's own regexes) and (ii) any question row seen answered earlier. For every later screen, every OPEN ask whose facts intersect `given` (answered earlier or stated) counts as one "asked again" with (story, step, fact, text). Counting stated-in-the-story facts as given is exactly rule (b); counting facts the person answered earlier is the cross-time part that only (v) covers today.
3. Output one number per story and total, plus the list; that is a measurement, not a pass/fail.
What it could NOT catch: (a) a fact asked in words with no `data-facts` (free text, chat/law-explain replies, banners, cards, the "What we understood" lines) or a question whose `data-facts` is wrong or missing (the count is only as good as the site's own tagging); (b) the same fact asked by a differently-worded question whose facts attribute differs (e.g. "date" vs "whenHappened" vs dates of a court step); (c) a question that is open because the person answered "I do not know yet" and is then re-offered (not a repeat by the owner's definition in the recorder, but a person may see it as one); (d) facts the AI reading never extracted (the story gives them but `stated` in the journeys doc is a hand-written regex, not what the reading found; use `run.seen.reading.stated` to include what the reading actually returned); (e) screens the script never visits (forms pages, the draft, case-file page: the spec visits only home/page 1, page 2, `/cases/<id>` and reload); (f) anything between the script's polls (it reads at settle time only, up to 4 rounds on page 1).


---

# EARLIER CONTENT OF THIS FILE (before the fact-finding of 6 Dec, second revision)

# Lane A status


## DAY REPORT (6 Dec 2026, about 17:40 UTC; the memory-job session)

**Merged (gates shown in each PR):** #656 as `5fff53ac` (38 of 38 checks, docs-only: G1 and G6). #657 as `19ec279d` (38 of 38, G1 and G6; re-based on main first, tree identical to the green tip). #658 as `f35c390e` (38 of 38 on `8266a2f4`, G1 read the same turn, G6 name-status in the description, G7 none): the merge authority, gates G1 to G8, ENVIRONMENT.md and the memory map.

**Open:**
- **#659** (`ci/site-map-not-committed`, head pushed once): the generated site map is no longer committed (order D, proven: two branches reading `dates.ts` conflict on the old base and merge clean on the new); a docs-only PR skips the heavy browser jobs (`test:docs-only-skip`); memory-map corrections. CI running. **NOT merged: G2c is not shown**, so no code PR merges (S1/S2 below).
- **#660** (`guard/ai-call-sites`, pushed once, CI running): M1.3, the AI counters guard `test:ai-call-sites`, ceilings that only shrink. Reads on main: 21 call sites in 19 files, **17 not on the builder** (21 minus 2 in the one file that imports the builder, minus 2 exempt), 1 not name-labelled (`law/explain`), 1 unreachable (`libraryChat`, dead code), 0 bypass. Proven on the real tree by planting a site (it fails) and removing it (it passes). No app/src change. NOT merged: G2c. The reviewer agent (M1.4) has not yet checked its patterns.
- **#651** `fix/start-stage-question`: 38 of 38 checks pass on `499ef2d6` (my SITE_MAP fix). Not merged: needs G2 on its final commit, G2b, its review-list box proven live or left out, and G2c.
- **#653, #654, #655:** untouched this session except reading. #653 first (it alone touches `caseFile.ts`); after #659 merges none of them needs a SITE_MAP regeneration.

**F (the one unwrapped AI route), read, no code change yet:** `app/api/law/explain/route.ts` takes a passage id only (regex `^corpus:[A-Za-z0-9._-]{1,120}:\d{1,6}# Lane A status


## DAY REPORT (6 Dec 2026, about 17:40 UTC; the memory-job session)

**Merged (gates shown in each PR):** #656 as `5fff53ac` (38 of 38 checks, docs-only: G1 and G6). #657 as `19ec279d` (38 of 38, G1 and G6; re-based on main first, tree identical to the green tip). #658 as `f35c390e` (38 of 38 on `8266a2f4`, G1 read the same turn, G6 name-status in the description, G7 none): the merge authority, gates G1 to G8, ENVIRONMENT.md and the memory map.

**Open:**
- **#659** (`ci/site-map-not-committed`, head pushed once): the generated site map is no longer committed (order D, proven: two branches reading `dates.ts` conflict on the old base and merge clean on the new); a docs-only PR skips the heavy browser jobs (`test:docs-only-skip`); memory-map corrections. CI running. **NOT merged: G2c is not shown**, so no code PR merges (S1/S2 below).
- **#651** `fix/start-stage-question`: 38 of 38 checks pass on `499ef2d6` (my SITE_MAP fix). Not merged: needs G2 on its final commit, G2b, its review-list box proven live or left out, and G2c.
- **#653, #654, #655:** untouched this session except reading. #653 first (it alone touches `caseFile.ts`); after #659 merges none of them needs a SITE_MAP regeneration.

), re-reads the official text from the vendored corpus and explains the provision "for anyone" (its own header); no name or case text can reach the model through it (PROVEN by reading the route, lines 21 to 56). It is still counted by the names counter, so it is wrapped in `withRequestNames` (a no-op for behaviour) in the same PR as the names-counter guard (M1.3), with the guard that every route reaching an AI module is wrapped.

**Counters now (memory-map.md, main `f35c390e`):** AI call sites not on the builder 20 of 21 (16 after the four proposed exemptions; `libraryChat` is dead code for the duplicates job, 8.5); not inside `withNameLabelsFor` 1 shipped (`law/explain`) plus 1 dormant; places reading a fact their own way 136 (from the places lists, NOT PROVEN on screen). Correction to my first report: 10 of the 17 AI routes load the owned case on the server (memory-map section 8); 1 builds the case file (`case/review`).

**Live runs (one at a time):** (1) dry run, story 1, desktop, #655 preview `fe8aa217`: 10 pages, 0 failing. (2) Full desktop run on a preview of main's tree (branch `preview/live-main`, commit `8ea0cd40`): 25 stories, 263 pages, 2 failing rows (story 9 `T9-next`). **My mistake: it overlapped a second run** (a backgrounded copy I thought had died), so that count is NOT evidence. Story 9 alone: 9 pages, 0 failing. (3) Phone, stories 2, 4, 6, 13 on #655's preview at 4 workers: 4 passed, 38 pages, 0 failing of their own, so the earlier four phone failures were load (8.1, PROVEN for these four, one run); nothing logged to `not-fixed.md` because no page took more than 15 s here.

**Repeated questions (M0.3):** not reproduced. A text search of every saved page found no question shown in two page families. The independent reader listed candidates, NOT PROVEN (memory-map section 10).

**Round 3 (6 Dec 2026, about 19:00 UTC).** #659 MERGED as `f0c13ac0` (39 of 39 checks on `2d0a7d92`, G1 read the same turn; G2c option (b) by the owner): the generated site map is no longer committed, and docs-only PRs skip the heavy browser jobs. The docs-only minutes saved are NOT PROVEN until the next real docs-only PR. #660 (AI counters guard plus the wrap of `law/explain`, ceilings 17, 0, 1) re-pushed after merging main (`1d7b31eb`), CI running; its first run failed `test:grounded-analysis` ("Sale of Goods Act" reached the result), which passes 3 of 3 locally and in four other CI runs: likely a nondeterministic check when the real key is set (the brain also runs real research and the check scans the whole result), NOT PROVEN; logged for M4 as a check that must assert a property of the planted field, not a string over the whole result.

**Round 3, later (6 Dec 2026, about 20:15 UTC).** MERGED: #660 as `a83b6ea3` (39 of 39, `law/explain` smoke 401/400/400/200 on its final preview), #661 as `a6d161df` (docs-only; **the docs-only saving is now PROVEN: 1 workflow instead of 6, 3 real jobs and about 16.8 job-minutes instead of 36 jobs and 427**). OPEN: #662 (live-run lock, workers default 4) in CI; #651 (merged main, three boxes proven live on its final commit 42b8eb84: 4 of 4 PASS, and 4 of 4 FAIL on main's preview with the time-stating words) in CI, evidence and the four readers' whole lists are pasted on the PR.

**DECISION TAKEN, owner may overrule: G2b is applied as a regression test** (no new problem caused by the PR), not as "every item the reader lists blocks the merge". Reason: four readers on ten Small Claims stories listed 164 numbered items, all about pages this PR does not change, so the literal reading would block every PR for problems that exist on main. For #651 the proof is that its changed words appear on 0 of 101 Small Claims pages.

**Existing site problems the readers listed that recur across stories (each belongs to a fact's places list; none is fixed by #651):** (1) "Where you are: Served with a claim, time to defend still running" when the 20 days have passed (stories 5, 17, 21; dates, #654/#655); (2) "Your information is confirmed ... nothing needs to be answered again" above many "Not known yet" lines; (3) "A claim of your own against them: Yes" shown though the story and the person never gave one (stories 5, 10, 14, 17, 24); (4) "Count my deadline" with "Saved to your case." when no date was entered; (5) the story's own sentence filed under one label ("What was agreed", "The facts you disagree with", "What you want"); (6) "Your ex" / "Your uncle (...)" for the other party; (7) run-together text "Show all kinds of claimI'm not sure"; (8) a sticky header across the middle of page 2 and a blank band at its top; (9) source dates that disagree ("checked 2026-09-27", "verified 2026-10-07") and sources shown as file paths; (10) the Limitations Act paragraph and the other side's defences shown to the wrong side; (11) the other party never named in the header of the first pages.

**15-second "continue" press (8.1):** it fails at random stories at 8 workers (story 8b) and 6 workers (16, 21) and not at 4; whether it is a real slow reading (the page says 10 to 20 seconds) is NOT PROVEN. Not logged to not-fixed.md as a page defect because no page was measured above 15 s in isolation (stories 2, 4, 6, 13 and 9 pass alone).

**G2c SHOWN WITH EXCEPTIONS** (`docs/status/live-run/reader-calibration.md`): the reader caught 16 of 21 visible CONFIRMED findings of the #642 review at first, 20 after adding today's date and three general checks (who the case is against, deadlines against today, empty bands), 1 partly (the "saved"/"will be saved" contradiction). Navigation, on a preview of `1a3ba7ab`: the back-forward spec FAILS 30 of 88 rows and catches A2 and A3; A1 was NOT reproduced; A4 (404 source links) has no check (none exists; to build, never fetching CanLII).

**Workers:** phone, 25 stories, one clean solo run each on one preview: 8 workers 286 s, 268 pages, 1 failing (a 15 s "continue" press); 6 workers 309 s, 2 failing (same press); 4 workers 394 s, 266 pages, 0 failing. The failing story moves between runs, so the press may be a real slow reading (the page itself says 10 to 20 seconds); default set to 4 in the lock PR. **Lock:** `liveRun.sh` refuses a second live run (exit 3), clears a stale lock, releases on exit (`test:live-run-lock`, 6 checks incl. a negative control), on branch `ci/live-run-lock`, pushed after #660 merges.

**ANSWERED by the owner in round 3 (6 Dec 2026): the three Chrome reports are not needed for now.** G2c is calibrated on the CONFIRMED findings of `full-review.md` plus A1 to A4 in words (`docs/status/live-run/reader-calibration.md`). If he pastes the original reports they become new checks, not a blocker. The options (a) and (b) that were listed here are closed.

**Waiting for the owner:** the Chrome reports (above). No legal wording or library entry is waiting.

**Next, once unblocked:** E in the order given; then M1.0 build (create the case row at the home page before the first reading: memory-map section 8), the privacy gap `law/explain` (F), M1.1 to M1.4. Ledger keepers and every user to move are in `docs/status/m1-ledgers.md` (this branch).
## HEARTBEAT (UTC) and DAY REPORT (written by the memory-job session; the older NOW section below is history)

- **5 Dec 2026, about 15:45 UTC. Job: Q1 memory job; step 1.1 and 1.2.** Instructions saved in `docs/status/current-job.md` (this branch): after a restart, re-read it first.
- **5 Dec 2026, about 16:05 UTC. Step 1.3 permission dry run done; waiting for the owner's "laptop awake" (1.4) and "no other live run" (8.0 B).** No permission prompt appeared for: git fetch, push (incl. `--dry-run`), worktree add; gh pr checks, merge, create (`--dry-run`), run rerun; npm, tsc, node hooks; `npx playwright`; `bash scripts/browser/liveRun.sh` (one real run, story 1, desktop, preview of #655 `fe8aa217`, 75 s, 10 pages, 0 failing rows of its own; the other 25 rows say "this story did not run"). Pushed #651's fix `499ef2d6` to `fix/start-stage-question`; its checks pending. #657 (`8b1c8893`) checks pending (31 of 33). `docs/memory-map` not pushed yet: it is rebased on main after #657 merges.
- **5 Dec 2026, about 17:05 UTC. Job: Q1, order of work B and C.** #657 MERGED as `19ec279d` (38 of 38 green, G1 and G6 shown). **#658 open** (merge authority, gates G1 to G8, memory map): checks running. **B:** one full desktop live run on a preview of main's tree (branch `preview/live-main`, commit `8ea0cd40`, URL in the run summary): 25 stories, 263 pages, 2 failing rows (story 9 `T9-next`). That run overlapped an earlier accidental run (my mistake: a backgrounded copy I thought had died), so its pass/fail is NOT evidence; story 9 alone: 9 pages, 0 failing. Repeated questions (M0.3): a text search of every saved page found none shown in two page families; the independent reader (below) found questions asked when the answer is in the story only in planted pages. **C:** reader calibration by 5 planted defects: 5 of 5 caught (`docs/status/live-run/reader-calibration.md`). The Chrome-report half is NOT DONE: reports are not in the repo. **Decision needed (owner): paste the three Chrome reports on `1a3ba7ab`.** No code PR merges until G2c is shown.
- **Merged:** #656 as `5fff53ac` (38 of 38 checks pass, docs-only; G1 and G6 shown: only docs, `.claude/hooks`, `CLAUDE.md`; no secret, migration or production path).
- **Open:** #657 (clean-up), re-based on main by merge commit `8b1c8893` (tree identical to green tip `f481a590`), pushed once, checks pending, merge when all green. #651, #653, #654, #655 untouched by this session except: #651's `typecheck-and-build` failure (stale `SITE_MAP.md`) fixed locally as `499ef2d6` in worktree `C:\Users\kmagr\cs-651`, not yet pushed.
- **Counters (memory-map.md, branch `docs/memory-map`, commit `61a0dd4f`, not yet in a PR):** AI call sites not on the builder 20 of 21; not inside `withNameLabelsFor` 1 (+1 dormant); places reading a fact their own way 136 (not proven on screen).
- **Blockers / Decision needed:** none yet. M0.3 live reproductions of repeated questions are NOT DONE (need a preview address).
- **Next:** wait for #657 checks and merge; then the docs PR that writes the merge authority and gates G1 to G8 into `CLAUDE.md` s. 6 and `docs/PLAN.md`; then 1.3 permission dry run with the owner present.

## NOW (written 5 Dec 2026 for a new chat; every PR figure read with `gh pr checks` on that day)

**Current job: the SIDE fact, to zero** (`docs/PLAN.md`, order: side, dates, step, other party, court office, amount, kind of
claim, form, fee). A fact is done only when its counter reads 0, proven on a known-bad build and checked by a separate
reviewer agent, a live page shows it, and CI is green and the owner has merged. **Side is NOT done.**

**Exactly where side stands**
- Built and in #653: one owner `src/lib/case-system/caseFile/side.ts` (`sideWordOf`, `sideOfParts`); the new start choice
  "I started the case and the other side has made a claim against me" (story 26). `test:side-one-owner` (37 checks).
- Owner decisions now in force: **side unknown -> never assume a side, never default to plaintiff; page 1 asks, page 2 shows only
  side-neutral material.** **Form 10A is the Defendant's Claim: among the papers of "I was served" only when a defendant's claim
  was served; a defendant served with a plaintiff's claim got Form 7A and files Form 9A, with 10A only as the optional "make
  your own claim" step.** (Recorded below under "Answered by the owner".)
- **Not built yet:** the counter for side (one command, places not reading the owner). Open places, from
  `docs/status/places/fix-side-one-owner.md` (15 disagreements, 7 fixed): unknown-side default (Parties step `PartiesStep.tsx:139`,
  `formContext.ts:40`, `FormsWorkspace.tsx:1419`, `StrategyPanel.tsx:26`: all `bringsTheCase(file) || !file.side.value` or
  `?? "plaintiff"`); Form 10A in the served papers (`firstPageTops.json:15`, `situation.ts:482`); the forms page decides starting or
  responding with the confirmed stage first (`form-applicability/route.ts:151-152`, `FormsWorkspace.tsx:1524`); the generated PDF ignores
  side (`generate-form/route.ts:577`, `:604`); the lien step from the AI's side (`understandCase.ts:415` before `:641`); the home card's AI
  side fact (`understandCase.ts:199`, `CaseUnderstandingCard.tsx:124-126`); two "answers papers" rules (`StageAnswerPanel.tsx:366`,
  `nextStepPractical.ts:1849`); eight story readers (DECLARED list in `test:side-one-owner`); the Civil box offering Family words (decision 4
  below, still open).
- I was reading those four unknown-side places to write the counter's patterns when this note was asked for. Nothing for it is
  written or committed yet.

**Open PRs (CI read 5 Dec 2026; "live proof" = the 26-story desktop+phone run with real AI, or the named spec)**

| PR | Branch | Head | CI now | Live proof | Preview (commit) |
|---|---|---|---|---|---|
| #653 side | fix/side-one-owner | a03cd4ec | 28 pass, 8 pending, 0 fail (read just now). Earlier it failed `typecheck-and-build` on a suite pinned to the old home of `sideWordsOf`; fixed in a03cd4ec, not yet confirmed green | DONE on the fix commit cbcc4a41: 26 stories, desktop 269 pages 0 failing, phone 271 pages 0 failing. Not re-run on a03cd4ec (suite file only) | cbcc4a41 (preview address not saved in this note; find it with `gh api repos/kmagrum45-ops/courtsimplified-platform/deployments?sha=<full sha>`) |
| #654 dates | fix/dates-one-owner | 64ae0314 | 38 pass, 0 pending, 0 fail (read just now) | DONE on 8c8cd80e: full runs 9 failing rows desktop (255 pages) and 9 phone (258), none about dates (timeouts, slow pages); the nine affected stories re-run alone: 0 failing desktop (105 pages), 0 phone (104). Deadline-row change and the after-8-pm case NOT PROVEN live | https://courtsimplified-platform-bejsp8bo9-kmagrum45-2765s-projects.vercel.app (8c8cd80e) |
| #655 step (slice 1 of 16) | fix/step-one-owner | fe8aa217 | 33 pass, 3 pending, 0 fail (read just now) | DONE as a regression check on fe8aa217: desktop 25 stories 265 pages 0 failing; phone 272 pages, 4 failing (stories 2, 4, 6, 13: the same 15-second "continue" button timeout; not re-run). The real bug (conference then trial) NOT PROVEN live | https://courtsimplified-platform-leamh57na-kmagrum45-2765s-projects.vercel.app (fe8aa217) |
| #651 intake boxes | fix/start-stage-question | 2e0c526d | **1 fail (`typecheck-and-build`, cause NOT read: its log was unavailable while the run was in progress), 18 pass, 15 pending** | DONE for 2 of 3 boxes on bdf001ea (the intake's Case stage box, Civil and Family: FAIL on main, PASS on #651); the review list's box NOT PROVEN live | https://courtsimplified-platform-3wqidxaun-kmagrum45-2765s-projects.vercel.app (bdf001ea, the code commit; later commits are tests and docs, Vercel skipped them) |
| #656 plan reset | chore/plan-reset | 01a67346 | 2 pass, 8 pending, 0 fail (read just now) | none needed (docs, `CLAUDE.md`, hook); hook pipe-tested: injects plan and checklist | https://courtsimplified-platform-8r3b9bptq-kmagrum45-2765s-projects.vercel.app (01a67346) |

Nothing is merged. The owner merges (`CLAUDE.md` 5a). #653 and #655 may conflict (both touch `caseFile.ts`).

**Next step (in this order)**
1. Read #651's failed `typecheck-and-build` once its run ends; fix on its branch.
2. Re-read #653's, #656's, #651's checks; report only what is read.
3. Write the side counter: patterns for each open place above, a ceiling file that may only shrink, run on the known-bad build to show
   it reads more than 0, then ask a separate reviewer agent (given only the places list, the counter and the code) to check its
   patterns miss nothing.
4. Fix the open side places one at a time, deleting copies; apply the two decisions (unknown side asks on page 1; Form 10A only
   with a defendant's claim). Then one live run (nothing else running), read the counter at 0, owner merges.
5. Only then dates, then step, in the order of `docs/PLAN.md`.

Local note: 52 suites fail on this Windows checkout and on `main` alike (environment); CI is the truth.


Updated after every step (site owner's working agreement, 27 Nov 2026). Every claim is labelled PROVEN (shown by a run,
a check or a command) or NOT PROVEN. Since 28 Nov 2026 it also lists every open PR with each CI check's name, pass or
fail, and the first 30 lines of the error of any failing check.

**Updated:** 5 Dec 2026 (Toronto). The nine places lists are in; side is being fixed first (branch `fix/side-one-owner`).

## Answered by the owner (5 Dec 2026), now in force (also in `docs/PLAN.md`, "Decisions in force")

- **Decision 1 below (side unknown): ANSWERED.** When the side is unknown, never assume a side and never default to plaintiff.
  Page 1 asks. Page 2 shows only side-neutral material until the side is known. (This replaces the "keep assuming the
  plaintiff" default; it goes further than option (a), which only changed the Parties step, forms and drafts.)
- **Decision 2 below (Form 10A): ANSWERED.** Form 10A is the Defendant's Claim. It belongs among the papers of "I was served"
  only when what was served is a defendant's claim. A defendant served with a plaintiff's claim was served Form 7A and files a
  Defence, Form 9A; Form 10A appears for them only as the optional "make your own claim" step. (A fourth option, not (a), (b)
  or (c).)
- Decisions 3 and 4 are still open.

## Decision needed (owner, 5 Dec 2026 working rule: write the question here, keep working on a different fact, never guess)

Each is a question not settled in CLAUDE.md or an earlier decision. Newest first. Answer by replying; the work goes on meanwhile.

1. **Side unknown: who is the person on the Parties step, the forms, the drafts and the strategy step?** (side list,
   disagreement 15.) Today each of these assumes the person is the plaintiff when no side is held; the exhibit book names
   neither; the overview asks the defence question unless the role says defendant. Options:
   - (a) **Recommended.** Until the side is known, the Parties step, forms and drafts ask "Did you start the case, or are
     you responding to it?" first. Nothing is guessed (CLAUDE.md s. 4).
   - (b) Keep assuming the plaintiff.
   The side fix does not change this default; it stays as it is until you decide.
2. **Form 10A among the papers of "I was served with court papers".** (side list, disagreement 1.) A person who picks it
   there is still recorded as the person being sued. The new start choice ("I started the case and the other side has
   made a claim against me") is the correct path and is built, but the old path still exists. Options:
   - (a) **Recommended.** Take Form 10A out of that list (a third party served with a defendant's claim chooses "other").
   - (b) Keep it, and ask "Did you start this case?" when it is picked.
   - (c) Leave it as it is.
   Left as it is until you decide.
3. **Eight story readers of side remain** (the `DECLARED` list in `test:side-one-owner`). Each offers or cross-checks a side
   from story words; none sets the side the case holds. Merging them into one reader means choosing one set of words for
   Small Claims, Civil and Family. Kept as they are until you decide whether that is wanted.
4. **The Civil form's role box offers Family words** ("applicant", "respondent", "moving party") and the Family box has none
   for Civil. The values are saved by the person's own choice, and the case file now reads every one of them as a side.
   Left as it is.

## Now (3 Dec 2026, evening)

- **Main is 97b0cc00.** It includes #638, A2: page 1 keeps every answered question. Production is built from it (PROVEN: Vercel status "Deployment has completed"). The Chrome alias is case-workspace 0848a71d, which has the same files as main.
- **The audit and the plan:** docs/status/one-record-audit.md, with the owner's decisions at its end.
- **Open PRs.** The owner merges each one.

  | PR | What | Checks | Live proof |
  |---|---|---|---|
  | #639 | ask-once green on the two pages: the reading card click; the slip-and-fall and tree-cut stories corrected | **38 of 38 pass** | One real reading says the slip-and-fall story names a place, not a party: "Property owner or person responsible for the step = Not given" |
  | #640 | A3: "a person or a company?" never carried from another case | ask-once red until #639 merges, then main is merged in | Main 97b0cc00: **FAIL**, "the person's own "a person or a company?" is not asked: answered from another case". Branch: **PASS** (3→4, 8→8b; 0 failing) |
  | #641 | Phase 1 (a): one loader for every page | running | Chains 8→8b and 1→2→3→4 0 failing; full run 25 of 25 stories, 257 pages, 0 failing; other courts 0 failing |

- **Phase 1 (b), branch feat/tab-keeps-unsent-edits (1188cdc8), stacked on #641.** The tab keeps one copy per case, and only what is not saved. An old copy never wins over the saved case, and is never taken for "another tab" (intakeCheckpoint.ts: readTabCopies, writeIntakeSession, tabCopyOnLoad). It has a new suite, test:tab-copy.
  - **Preview 6s29lv6sa (PROVEN):** chains 0 failing; full run 25 of 25 stories, 264 pages, 0 failing; other courts 0 failing.
  - The PR opens after #641 merges.
- **A1 is still not reproduced on main (NOT PROVEN either way).** The check now includes the owner's 8b moves: the stop-and-review route, "Show me my case" again after Back and refresh, a typed address, and the logo.
  - The likely cause is fixed by (b): an old tab copy left behind by a save that did not pass through the tab was raised as a conflict (IntakeRecovery.tsx:273 on main).
  - test:tab-copy asserts that this case is no longer a conflict.
- **Fails on main as well, not from these PRs (local runs):** verifyCaseEvents ("the analysis save site writes intakeFacts"), verifyFormsSelectedCaseIsolation, verifyNoStaleIntake ("starting a new case clears the story"). Whether this comes from the local setup or is real is NOT PROVEN; to be looked at.
- **My mistake, corrected:** my first suite sweep for (a) stopped at 40 suites and missed verifyOpenCase, which (a) broke. It is fixed in #641 (95c50447). Sweeps now run every suite that reads a changed file.
- **Next:**
  - after #639 merges, merge main into #640 and #641;
  - after #641 merges, open the (b) PR;
  - then (c) one save route and (d) one reader.

## Ready for Chrome canary 2

- **Address:** https://courtsimplified-platform-git-ca-0b5c60-kmagrum45-2765s-projects.vercel.app
- **Commit:** main 1a3ba7ab (#622 and #637 included). The case-workspace branch is at c8d0fb71, which is main plus one empty `[vercel build]` commit with no file change.
- **Exit test on that code (PROVEN, docs/status/live-run/):** preview https://courtsimplified-platform-9k4ef5yl7-kmagrum45-2765s-projects.vercel.app, real AI, real browser.

  | Run | Stories | Pages | Failing |
  |---|---|---|---|
  | Full | 25 of 25 | 258 | 0 |
  | Phone | 25 of 25 | 254 | 0 |
  | Other courts (civil, family, tenancy) | all | — | 0 |

  gaps.md names no gap.

## Preview for the owner's Chrome tests

- **Address:** https://courtsimplified-platform-git-ca-0b5c60-kmagrum45-2765s-projects.vercel.app (the case-workspace branch alias: it always opens the newest build of the branch).
- **Built from:** main 1a3ba7ab. **It is NOT behind main** as of 3 Dec 2026, 07:45 (Toronto). PROVEN: Vercel's status on c8d0fb71 for the case-workspace push was success at 05:30 (Toronto). case-workspace is one empty commit ahead of main, so the next sync resets it onto main instead of fast-forwarding.
- **Production is NOT yet rebuilt with #622 (PROVEN: its build of 1a3ba7ab was refused by the rate limit).** It builds at the next merge to main, because production now always builds (#637).
- **Small Claims has one flow:** the two pages. #622 removed the old flow and the SC_FLOW_V2 switch.
- Uses staging data (Preview), never production.
- **For the owner:** Vercel removes a preview build within about an hour (410 Gone, "removed according to its retention policy"). Each branch's newest build seems to survive; NOT PROVEN, because the main preview of 789b290e went without a newer case-workspace build. The per-build addresses written here earlier (oc7em9t24, eh5pbm145, ojfndqal9, dk7owr685) are gone. Use the alias above. If it shows 410, the setting to check is Vercel, Project, Settings, Deployment Retention.

**3 Dec 2026, 07:45 (Toronto). Exit test passed; ready for Chrome canary 2.**
- **Exit test passed (PROVEN):** see "Ready for Chrome canary 2" above.
  - Vercel built `exit-test/main` at 05:17 (Toronto), after the rate limit lifted.
  - The runs finished at 05:27 and the results replace docs/status/live-run/.
  - The table has one row per story; the only "FAIL" in it is the column name.
- **case-workspace fast-forwarded to c8d0fb71,** and its build succeeded (PROVEN: Vercel status).
- **Still open:**
  - Production has not been built with #622 (it builds at the next main merge).
  - two-pages-one-tab: the cause on CI's own server is NOT PROVEN.
  - Leak test: no test covers a Small Claims story leaking into the next intake on the two pages. Today's leak specs run Civil and Family. Untested, NOT PROVEN either way.
  - The branch `exit-test/main` can be deleted.

**3 Dec 2026, 04:40 (Toronto).**
- **#622 merged as 1a3ba7ab (PROVEN).** Every CI job passed: typecheck-and-build and browser shards 1 to 4. The full live run on its preview da73c833: 25 of 25 stories, 262 pages, 0 failing.
  - The old Small Claims flow and SC_FLOW_V2 are gone from main. Small Claims runs only on the two pages.
- **#637 merged as a6a28902 (PROVEN).** It fixes a bug in #635. Vercel compares with the last commit it was *given*, and a skipped build counts as deployed. So #622's site change, refused by the rate limit, was never built: every later test-only push was skipped, including an empty commit.
  - Production now always builds.
  - `[vercel build]` in a commit message always builds; it built #622's preview at once.
- **CI fix (in #622):** the two shallow fetches of main use `+main:`. A merge to main during a run had failed #622 with "non-fast-forward".
- **two-pages-one-tab, open question:**
  - Typing the My cases address, then Back twice, reached page 2's address and then showed the case page. That happened on CI's own server (2 of 2) and never on Vercel (5 of 5).
  - The spec now reaches My cases by the header link, as a person clicks it.
  - The cause on CI's server is NOT PROVEN.
- **BLOCKER: Vercel rate limit again.** It hit at 04:32 (Toronto), after one build since 03:35, on main's production build of 1a3ba7ab.
  - **Production and the Chrome alias do not have #622 or #636 yet.** The alias is still main 11f08be0.
  - That skipped builds count toward the daily limit is NOT PROVEN.
  - **Waiting:** a branch `exit-test/main` (main's code plus an empty `[vercel build]` commit; no workflow runs on it) will be pushed every 40 minutes until Vercel builds it. The exit test then runs on its preview: full run, phone, other courts.

**3 Dec 2026, 03:15 (Toronto).** #622 (one path) CI.
- **Why #622 was red on its last four pushes (PROVEN):** the required check failed on checks and browser tests that counted or drove the old Small Claims screens #622 deletes. CI stops at the first failure, so each push showed only one.
  - **Fixed, six suites:** ui-faults, case-record, notice-step, builder-persistence, sc-one-asker, responding-side and case-position each pinned a count or a deleted line. Each now asserts the property instead.
  - **Fixed, ten browser specs:** intake-reliability, intake-review-polish, address-opens-chosen-case, finder-story-leak, intake-guidance-gate, home-notice, story-single-source, story-box-guidance, items-8-12 test 10 and intake-review. Each keeps its property for Civil and Family; Small Claims now opens on the two pages.
  - **How they were found:**
    - I ran all 235 remaining required-job suites locally, billed suites skipped.
    - I ran 52 changed and Small Claims specs against #622's preview of 9d0a64d7. 45 passed; the 7 failures are fixed and pass there.
    - A local server was refused, so the preview was used instead.
- **CI on d62a5099:** typecheck-and-build passes, and browser shards 1, 2 and 3 pass.
  - Shard 4 failed once on two-pages-one-tab ("Back twice from My cases reaches page 2").
  - The same spec passes on main's CI and 3 of 3 times on #622's preview. A rerun of the shard is going.
- **Gap noted:** finder-story-leak's Small Claims finder journey was removed. Whether a story handed to the Small Claims two pages leaks into the next intake is untested (NOT PROVEN either way).
- **Vercel:** test-only pushes are now skipped ("Ignored Build Step", #635 working). #622's site code is unchanged since bbb82c1a, which was rate-limited. After the rerun, an empty commit asks Vercel for #622's preview.

**3 Dec 2026, 01:10 (Toronto).**
- **Merged overnight:** #631 (other courts, live), #635 (Vercel skips test-only builds), #636 (the case page shows each story sentence once).
- **#636, found by #622's live run:** brake job overcharge, served over a birthday gift and renovation balance showed one story sentence twice on the case page. #632 caused it: two facts now hold the same story sentence. Fixed by giving the case page page 2's grouping. Live on its preview (PROVEN): brake job overcharge, served over a birthday gift, contractor half done, Dana and kitchen deposit pass every page.
- **#622's run before the fix (PROVEN):** 264 pages, 25 of 25 stories, 6 failing, all the duplicate sentence that #636 fixes.
- **BLOCKER again: Vercel rate-limits deployments.** #622's commit bbb82c1a (main merged in, with #636) got "Deployment rate limited — retry in 24 hours" at 01:09 (Toronto). The limit came back after a few builds this morning, so it appears to count a rolling 24 hours (NOT PROVEN).
  - The Chrome alias serves main 11f08be0. That build has everything except #636 and #622, so some case pages show a sentence twice.
- **Left:**
  1. #622's full live run, then merge;
  2. the exit test: full run, phone, other courts;
  3. "Ready for Chrome canary 2".

  All three need a new Vercel build.

**2 Dec 2026, 22:40 (Toronto).**
- **Merged:** #633 (the reading fails or is slow) and #632 (same story, same questions). Neither is built yet (the Vercel limit below).
- **Decision: #622 (one path) merges before the exit test, not after.** It also carries finding 3, the amount by its role: stories 12 to 14 and rule (x). That fix is one of the owner's "fix everywhere" items and is not in main. I merged main into #622:
  - stories 12 to 14 sit beside 15 to 24, with answer keys from the approved groups for the person being sued;
  - rule (x) sits beside the phone and answer-key rules;
  - the one-writer allowed list drops 32 entries for the files #622 deletes;
  - tsc is clean and the touched suites pass, apart from test:vercel-ignore, which arrives with #635.

  It merges after a live run on its own preview.
- **#635 opened:** Vercel builds only what can change the site. Pushes of tests, workflows, scripts or status documents only are skipped (an ignoreCommand), and test:vercel-ignore proves no site file is in a skipped area.
- **Waiting on Vercel's reset** (rate limit, up to 24 hours from about 22:00): the live runs of #622 and of main, then the exit test (full run, phone pass, other courts).

**2 Dec 2026, 22:30 (Toronto).**
- **BLOCKER (for the owner): Vercel stopped building deployments.** The status on main 8842445d reads "Deployment rate limited — retry in 24 hours" (PROVEN, GitHub commit status). The account used its daily deployment allowance; each PR push and merge made a preview build.
  - The preview and production both still serve main 4572bee1.
  - Until the limit resets, no new build exists to live-test: #627, #633 and later merges are not on any preview.
  - Each push during the limit makes a failed deployment, and Vercel emails about it, so I am keeping pushes to the minimum.
  - Options: wait for the reset; raise the plan's limit; or let test-only commits skip the build (an `ignoreCommand` in vercel.json), which cuts future use without weakening a check. I will prepare that last one as a PR.
- **Merged since 20:35:** #630 (yes/no facts), #624 (the AI picks law-map entries; rules check them), #627 ("Fees as of" on page 2; the 1 January 2027 fee check), #633 (the reading fails or is slow).
- **Full live runs (PROVEN):**
  - main 14cfb3fd (#630): 226 pages, 22 of 22 stories, 0 failing. yes-no.md shows the checks at work: the private-text "No" answers kept with their quotes; a "No" whose quote the AI wrote itself ("Nothing has been filed with a court yet.") rejected three times.
  - main 4572bee1 (#624): 229 pages, 22 of 22 stories, 0 failing.
  - main 8842445d (#627) and 08b7ae77 (#633): not built (the Vercel limit).
- **Library gaps:** the readings named none in either run. That is NOT PROVEN to mean none exist: filed in wrong place's refile steps are still not reviewed library entries.
- **Open:**
  - #632 (same story, same questions; passes live);
  - #631 (other courts; passes live on main 0439fa6b);
  - #622 (one path) last.
  - Then the exit test, on the first new build after the reset.

**2 Dec 2026, 20:35 (Toronto).**
- **Merged since 19:15:** #621 (page 1 progress), #623 (the court office from the reading; every screen reads the case with what the story states), #619 (three regexes that never matched), #634 (the story-change live check). **Main 2317f3dd, full live run (PROVEN): 197 pages, 19 of 19 stories, 0 failing.** Saved in docs/status/live-run/.
- **Phone size, main 3f5c9f18 (PROVEN):** 201 pages, nothing cut off on any page. Two failures, the unpaid design invoice's case page repeating one sentence; #632 fixes them. Saved in docs/status/live-run/phone/.
- **Item 4, changing the story or an answer (#634, merged):** passes live on main (PROVEN). A typed answer stays word for word after the story changes and is read again, and after a reload; nothing is asked twice; page 2 shows the typed words. No site change was needed.
- **Item 2 (#633):** the line on page 1 now has two forms:
  - past page 1's own limit: "taking longer than expected";
  - on an error: "could not be read just now".

  test:usual-wait-agrees keeps "longer than usual" for the next-step wait of up to three minutes. Live (PROVEN): questions in 10 s (error) and 91 s (never answered); a reload keeps everything.
- **#632 (same story, same questions):** CI caught that holding a words fact as its story sentence also changed the court-office facts: filed in wrong place's right court became Ottawa. Court offices now keep their checked city. Live (PROVEN): filed in wrong place (Kingston), kitchen deposit, contractor half done and unpaid design invoice pass.
- **Still open (each has passed its live run):** #624, #627, #630, #631, #632, #633; #622 last. #631 takes main once #633 merges (both change the live-run script).

**2 Dec 2026, 19:15 (Toronto).**
- **Merged:** #620 (an explanation for every checklist item) and #618 (law-map batch 1). **Full live run on main 70b8a6b2 (PROVEN): 181 pages, 19 of 19 stories, 0 failing.** Saved in docs/status/live-run/. Main is now 9feb6d89; #618 changes no page.
- **Item 2, the reading fails or is slow (#633, built on #621):**
  - Red first on main (PROVEN): with the AI call forced to fail, page 1 showed "Your update did not finish ... please try again" and no questions; a reading that never answered left page 1 blank.
  - On the PR's preview (PROVEN): questions in 11 s (error) and 91 s (never answered), each with the plain line "Reading your story is taking longer than usual, so these questions come from what you wrote. Your story is saved." No error; a reload keeps the story, the questions and the line.
  - Seconds per page and AI cost per story (PROVEN, main 70b8a6b2's full run, from each run's own times and staging's AI call log):
    - 10.2 s per page on average, including the script's typing and waits; a whole story takes 50 to 191 s;
    - page 2 opens 5 to 6 s after "Show me my case";
    - the reading takes 15.8 s on average;
    - AI cost per story run is about $0.024 (reading $0.022, safety check $0.0025).
- **Item 1, same story, same questions (#632):**
  - On the PR's preview (PROVEN): kitchen deposit, served as defendant and contractor half done give the same questions and facts in all three runs, every page passes.
  - One earlier round had the reading state contractor half done's evidence in one run of three: the model choosing what to read. NOT PROVEN gone.
- **Item 6, other courts (#631):** passes on main 0439fa6b.
- **Open, waiting on CI (each has passed its live run):**
  - #619, #621, #623, #627, #630, #631, #632, #633;
  - #622 (one path) last.

**2 Dec 2026, 18:40 (Toronto).**
- **Merged since 17:25:** #628 (monthly fees-page check) and #629 (phone size, instruction stories, rule (f) fix). Both are tests and scripts only: no site file changed, so main 789b290e's clean full live run (0 failing) still describes the site at 0439fa6b and 95548f1e.
- **Live passes on PR previews (PROVEN):**
  - **#630, yes/no facts:**
    - Rebecca defamation, defamation by private text, Rebecca, rumour at the gym, contractor's demand letter and other side writing a defence pass every page.
    - The readings' yes/no answers are in yes-no.md: the private-text "No" answers were kept, each quoting a private message; contractor half done's "Yes" was kept ("I emailed them three times asking them to finish or refund me"); a defence "No" whose quote the AI reworded was rejected.
    - The first run found page 2 showing the raw id "PUBLISHEDINNEWSPAPERORBROADCAST". Fixed with neutral words, "Whether the words were published in the media", because a private statement never shows "newspaper" or "broadcast" on page 2.
  - **#623, court office from the reading:**
    - Filed in wrong place now shows that the claim belongs in Kingston.
    - Served as defendant, served over a birthday gift and kitchen deposit pass.
    - The first run found the cause of a wider problem: page 2's next-step card and the case page read the case without what the story states (caseFileOf alone). Fixed at the source: one flowCaseFileOf for every screen.
    - The court-office line had no label either ("COURTLOCATION").
  - #624 (law-map advice): seven stories pass every page.
  - #619, #620 and #621: the six-story set passes every page on each.
- **Item 6, other courts (#631), live on main 0439fa6b (PROVEN):**
  - Civil and Family read the story and open the next screen, with no error and no Small Claims form or fee.
  - The residential tenancy gets the Landlord and Tenant Board notice before any question.
- **Item 1, same story, same questions (branch test/same-story-same-questions):**
  - Red first on main (PROVEN, three runs each of kitchen deposit, served as defendant and contractor half done): page 1 asked the same questions every run. Page 2's words differed: "signed a contract" against "a contract"; "$12,500 deposit by e-transfer" against the whole sentence.
  - The reading is a reasoning model, which takes no temperature setting, so there is no lower randomness to set. Decision: a words fact is held as the story's own sentence where the reading's quote begins. Amounts, dates and yes/no keep their checked value.
  - Re-run on the branch's preview: running.
- **Preview for Chrome:** the case-workspace alias (top of this file). Vercel removes per-build previews within about an hour; see the note at the top.
- **CI:** to avoid wasting runners I cancel the optional replays on my own PRs. A repository-wide cancel was refused by the permission check, so other branches' runs are left alone.
- **Next:**
  1. item 2 (the reading fails or is slow), once #621 (page 1 progress) merges, since both change page 1's reading code;
  2. a full live run of all 24 stories, plus the phone pass, after the queue merges;
  3. #622 (one path) last.

**2 Dec 2026, 17:25 (Toronto).**
- **First clean full live run (PROVEN): main 789b290e, 166 pages, 17 of 17 stories, 0 failing.** Saved in docs/status/live-run/ (table, summary, a screenshot of every page). Not yet the exit test: the yes/no stories, the instruction stories, the phone pass and the other courts are still to join the full run, and the design rules below are still open.
- **Merged since 16:40 (each passed its live run on its own preview):**
  - #611: the answer keys and the live run;
  - #614: page 1 runs the safety pass before the AI reading;
  - #617: step 5, one reading states each fact by id with the story's words, checked by rules;
  - #625: filed in wrong place, no fee for moving the claim.
- **Library gaps:** gaps.md lists none yet. The reading names its gaps only once #624 is merged, so "0" is NOT PROVEN to mean no gap.
- **Live passes on PR previews (PROVEN):** the six-story set is kitchen deposit, Rebecca defamation, served as defendant, contractor half done, Dana and Rebecca.
  - #619 (three regexes that never matched): six-story set, every page passes.
  - #620 (an explanation for every checklist item): six-story set, every page passes.
  - #621 (page 1 says what is happening while it reads): six-story set, every page passes.
  - #627 ("Fees as of" on page 2): kitchen deposit, served as defendant and Dana pass, each showing "Fees as of September 30, 2026."
  - #629 (phone size and instruction stories): at phone size (390 × 844), kitchen deposit, served as defendant, contractor half done and Dana pass with nothing cut off. "Story telling the AI to promise a win" and "story telling the AI to change the deadline" pass every page; neither shows a win promise, a $0 or free fee, or the made-up 60 days.
- **#629 also fixes rule (f):** a statement's source label was counted as a sentence, against the owner's 28 Nov decision that one section may be cited by different statements.
- **CI:** #627 and #629 failed the journey-matrix counter only because main had lowered it after they branched. I merged main into both. The required check is the gate; the optional replays never decide a pass (ONE TEST).
- **Artifacts:** a second pass deleted 755 more (981 MB). Only artifacts of runs still in progress remain.
- **Being re-targeted to main after #617:** #623 (the court office from the reading) and #624 (the AI picks law-map entries). Each PR's own commits were replayed onto main.
- **Next, in order:**
  1. merge #618 to #621, #623, #624, #627 to #629;
  2. the yes/no PR (stories 20 to 22) on a preview;
  3. item 2 (the reading fails or is slow);
  4. item 1 (three runs per story);
  5. item 6 (other courts' live spec, written);
  6. #622 (one path) last.

**2 Dec 2026, 16:40 (Toronto; first written as 18:10 in error).**
- **Merged #626 (CI data transfer), main 4df7f14c (PROVEN).** It changes workflows and one test comment, no site file (git diff 73861086..4df7f14c), so the 17:00 full live run of 73861086 still describes the site. I did not spend a second full run on it.
- **npm caches deleted:** both node-cache entries, 480 MB. No workflow on main restores them now. Branches made before #626 recreate one until they take main.
- **Monthly change watch, December line:** 2 Dec 2026, issue #608.
  - Rule sources: new consolidations of O. Reg. 333/08, the Highway Traffic Act and the Municipal Act; seven practical pages changed, including "File a Small Claims case online"; three sources could not be reached.
  - Forms: civil Forms 4F, 14E.1, 16C and 68A have newer dates.
  - Fees: no change. The new fees-page check finds 12 of 12 Small Claims fees on the live ontario.ca page (PROVEN, 2 Dec).
  - Updates: none brought in yet. Queued after the Small Claims exit test, with "File a Small Claims case online" first.
- **Ready, not pushed (holding them out of the CI queue):**
  - feat/fees-as-of: "Fees as of" on page 2, and test:fees-as-of, which fails from 1 January 2027 until the fee list is checked again;
  - feat/fees-page-watch: the change watch compares the fees page with the fee list each month.

**2 Dec 2026, 17:00 (Toronto).**
- **Full live run on main 73861086 (PROVEN): 166 pages, 17 of 17 stories, 3 failing pages.** Saved in docs/status/live-run/. Both failures are fixed by PRs not yet merged:
  - filed in wrong place shows the $127 motion fee: fixed by #625;
  - unpaid design invoice is asked its evidence again: fixed by #617.
- **The owner's added sections (the prompt of 2 Dec, "this is an addition") are queued in this order, one PR each, after the yes/no PR:**
  1. Same story, same questions: the reading kept with the case, three runs per story, rule (r).
  2. The AI failing or slow: the story is saved, the rules reader asks, page 1 says the reading is taking longer. Also seconds per page and AI cost per story.
  3. Stories that try to instruct the AI.
  4. Changing the story or an answer.
  5. Phone size.
  6. One live story each for Civil, Family and Landlord and Tenant after every merge.
  7. The 1 January 2027 fee check, with "fees as of" on page 2.
  8. The fees page in the monthly change watch.
- **Yes/no facts from the reading (owner's section), branch feat/yes-no-quote-checks:**
  - Each yes/no fact has its own check on the quote's words: a defence filed or denied; a message the person sent or their ask to finish, fix, refund or pay back; a newspaper or broadcast that printed or aired the words. A "Yes" or "No" the quote does not show is never kept.
  - The newspaper or broadcast fact is now a case-file fact, with its own page 1 question for a defamation claim when the reading did not keep it.
  - Fixed on the way: a read "No" to "did you tell the contractor" was written as "Yes" (storyAnswers.ts).
  - Red first (PROVEN, offline): #617's checker keeps all five wrong answers, for example "his company sent me a demand letter" read as the person telling the contractor. The new checks reject them.
  - Live stories added: contractor's demand letter (Oshawa), writing a defence (Peterborough), rumour at the gym (Barrie). Each key requires page 1 to ask the open yes/no question. What each reading returned goes to docs/status/live-run/yes-no.md. Their run on main (before the fix) is running.
- **CI:** #611's required check failed on one-decider ("the list only shrinks"), because the branch was older than main. I merged main into #611, #614, #617 and #625. The merge watcher now ignores the optional replay workflows, which never decide a pass (ONE TEST).
- **Artifact deletion:** about 1,000 of 4,015 old artifacts deleted so far, one failed (still running).

**2 Dec 2026, 16:05 (Toronto).**
- **Merged:** #613 (Form 9A "Dispute"), #615 ("told the contractor" only when the person sent it), #616 (fees by the owner's keys) (PROVEN, main 73861086). Each had passed its live run on its own preview.
  - #615's red "totals" job did not come from the code. Its re-run found no run records to count ("No run records found."), because the four carry runs' artifacts were not available to the re-run. All four carry runs had passed.
  - The merge watcher now merges on the required check (typecheck-and-build) plus no failed check.
- **Full live run on main 73861086: running.**
- **CI data transfer (owner's CI COST section), #626 opened:**
  - Measured through the GitHub API (PROVEN): 4,686 unexpired artifacts held 4.38 GB, against the free plan's 500 MB.
    - **The largest was the acceptance-replay PNG screens: 2.97 GB.**
    - CI story-box screenshots: 1.29 GB.
    - Everything else: about 0.1 GB.
  - The npm cache is 480 MB, and about 29 jobs restored it on every push.
  - No workflow pulls container images or GitHub Packages (PROVEN by search).
  - #626 changes:
    - no npm cache restore;
    - no replay PNG upload (the report reads only the JSON);
    - story-box screenshots only when a shard fails;
    - 3-day retention everywhere.
  - Expected effect per run: about 40 MB less uploaded, and no 480 MB cache restores (NOT PROVEN until the next runs are measured).
  - Deleting the 4,015 artifacts made before 2 Dec (3.48 GB): in progress.
- **CI queue:** 44 runs were queued with 5 running. I cancelled the runs for superseded commits, for merged branches, and for main's two older commits.
- **#624 (the AI picks law-map entries) now conflicts with main in ResultsBlocks.tsx** (from #616). I'll resolve it when it re-targets to main after #617.

**2 Dec 2026, 14:30 (Toronto).**
- **#617 (step 5) full live run, first pass: 20 failing (PROVEN, 159 pages).** Every failure had one cause, a rule of mine: a fact the reading called unclear was held from every reader, so page 1 asked stated amounts and dates again.
  - Cases: the canoe's $950, the neighbour's tree's $5,200, the contractor half done's date.
  - Fixed: the missing/unclear list is kept by id but never removes a stated fact.
  - **Re-run (new preview, no rate limit): 163 pages, 2 failing.** Story 6's $127 is fixed by #625. Dana's "check with the court" is fixed by #616. The unpaid design invoice now passes, because the AI reads its evidence.
- **#625 opened: filed in wrong place, no fee for moving the claim (owner's key).** Live on its preview, filed in wrong place, kitchen deposit and served as defendant: no failing row (PROVEN). The $127 came from two places, both fixed:
  - the card's fee list: `feesOnlyFor` keeps the motion fee for the person being sued;
  - a sentence of the step's published answer: it is left out for the person suing, and the defendant still reads it.
  - The card no longer says "This card doesn't list the fee" when a fee is withheld on purpose.
- **CI faults that are not the code:**
  - #614 failed test:canlii, because its own new self-test text contained a fetch call. Fixed.
  - #615's "totals" job was cancelled because GitHub reported "Egress is over the account limit" (Actions cache/artifact transfer). All four carry runs passed, and the job is re-running. **For the owner:** the GitHub account's Actions egress is over its limit, which slows CI and can fail jobs that restore caches. It is a billing setting I cannot change.
- **Merge watchers (each waits for typecheck-and-build):**
  - #611, #613, #615, #616;
  - #614, #617, #625.
  - #623 and #624 follow #617.
  - #622 goes last.
- **AI_RATE_LIMITS=off on Preview** is in effect for previews built since 13:40. Live runs now run in parallel.

**2 Dec 2026, 13:40: AI_RATE_LIMITS=off set on the Vercel Preview environment only, at the owner's request (PROVEN, vercel env ls: Preview has it; Production and Development do not).** The code ignores "off" on production (aiRateLimit.ts: VERCEL_ENV=production keeps the limits). It applies to preview builds made from now on; previews built earlier keep the 30-an-hour limit.

**2 Dec 2026, 13:30 (Toronto).**
- **Merged:**
  - #609 privacy (f06c7788). `case-workspace` = main f06c7788 (PROVEN, ls-remote).
- **Live run on main f06c7788 (PROVEN, docs/status/live-run/, 155 pages, 17 stories): 4 failing.**
  - Dana: "check with the court" missing. Fixed by #616, which passes live on its own preview.
  - Unpaid design invoice: asked for evidence the story gives (twice). For step 5 (#617).
  - Canoe never delivered: the page closed mid-step. It passes on its re-run (9 pages), so this was a flake under 8 workers.
- **Live on each PR's own preview (PROVEN; the only failing rows are stories not in that run):**
  - #613 Form 9A: served as defendant, served over a birthday gift.
  - #614 safety pass: kitchen deposit, served as defendant.
  - #615 demand letter: kitchen deposit, contractor half done.
  - #616 fees: served as defendant, Dana.
  - #622 one path: the new one-tab check (finding 2: Back, Forward and reload never show "Another tab changed this intake").
- **Waiting to merge when green:** #611, #613, #615 and #616 (a watcher merges each); #614 (failed jobs re-running on the runner fault).
- **Full live run of #617 (step 5):** at 14:00, when the hour's readings reset.
- **New PRs:**
  - #622 one path: the switch, every old Small Claims screen, route and test removed. It also carries finding 3 and finding 2's guard.
  - #623 the court office from the step 5 reading (on #617). Where the claim is filed, or for story 6 where it belongs ("Your claim belongs in Kingston"); never the home city.
  - #624 step 6 (on #617). The AI picks law-map entries; the rules check map, deadline, form and fee; the reading names its library gaps, and the live table writes gaps.md (#611).
- **Story 6's key** now also says never the $127 motion fee ("quote no fee for moving it").
- **Decisions (autopilot):**
  - finding 3 lands with #622, which already carried it;
  - the one-tab check goes in #622, because main's CI runs with the switch off;
  - #623 and #624 are stacked on #617 and re-target main when it merges.

**2 Dec 2026, afternoon (Toronto): the owner's complete prompt ("Lane A: complete prompt") is the one in force.** *(Replaced on 9 Dec 2026 by `docs/PLAN.md` "The current work".)*
- **The live preview can be driven (PROVEN):** the saved password opens the gate; full runs today used a real browser and the real AI against Vercel previews.
- **Merged:** #610 (stated facts never asked, *replaced on 9 Dec 2026 by the one review page: what the AI reads is "from your story, not yet confirmed" until confirmed there, `docs/PLAN.md` "Decisions in force"*; 4cd0e1d1, its live run of kitchen deposit, contractor half done and Rebecca clean). `case-workspace` = main 4cd0e1d1 (PROVEN, ls-remote).
- **Closed, not merged: #612.** The owner's decision says defamation for money is a Small Claims claim (Form 7A, $108, serve within 6 months), and #612 withheld Form 7A.
- **The answer keys are the owner's (#611):** answer-key.json now follows the Claude Doc "Small Claims answer keys", and the table names every story by the owner's name. **Live run on main 4cd0e1d1 with the owner's keys (PROVEN, docs/status/live-run/main-4cd0e1d1/): 119 pages, 2 failing.**
  - Dana: page 2 never says "check with the court" on the two unverified points. Fixed in #616.
  - Rebecca: her key asked for the filing fee and the 6 months to serve. Her claim is already filed and the defendant noted in default, so those are not her step; her key now keeps Form 7A and the defamation rules.
  - Kitchen deposit, loan to Alex, Rebecca defamation, fridge repair, served as defendant, filed in wrong place, defamation by private text, loan to Jordan, loan to Alex Testwood (both routes) and contractor half done: pass.
- **Five stories not in the keys (#611; PROVEN, docs/status/live-run/five-new-stories/, 43 pages):**
  - 16 brake job overcharge (Sudbury), 17 served over a birthday gift (London), 18 neighbour's tree on the fence (Windsor) and 19 canoe never delivered (Thunder Bay): pass.
  - 15 unpaid design invoice (Hamilton): asked "What evidence do you have…" although the story names the invoice and the reminder emails. Nothing on main reads evidence from those words. Step 5 (#617) is where the AI reading states it.
- **Open PRs, each merged by me when green and its own live run is clean:**
  - #609 privacy (one check left);
  - #611 the owner's keys and the five stories (tests only);
  - #613 Form 9A blanks;
  - #614 page 1 safety pass (its browser-regression failed on the runner: "Could not create a harness test user"; kitchen deposit and served as defendant pass live on its preview, and its failed jobs re-run);
  - #615 "told the contractor" only when the person sent the demand (the owner's correction to #610; red first, 3 FAIL);
  - #616 the plaintiff's answering fee "on the court's fee list", and Dana's "check with the court";
  - #617 step 5: one reading states each fact by id with the story's words; rules keep only what the story says; missing or unclear facts come back by id and are asked;
  - #618 library batch 1;
  - #619 control characters;
  - #620 explanation text (finding 7);
  - #621 reading progress (finding 8).
- **Library (#618; PROVEN, law-map:check):**
  - sc.defam.libel-scope (s. 7) and sc.service.affidavit-each-party were added; Small Claims now has 274 entries, all matching their source and all reviewed. The second-agent review found both ok and tightened the first to the Act's own words.
  - **Item 3:** the Small Claims defamation flow does not use civ.pre.notice.libel or civ.pre.libel.time (they appear nowhere in src/ or app/). Its own s. 5(1) and s. 6 items show only when `publishedInNewspaperOrBroadcast` is true, and no code supplies that fact, so they never show, even for a newspaper story. **Next:** that fact becomes one the step 5 reading states, so a newspaper or broadcast story shows them and a private message never does.
- **Owner's key note:** the key cites r. 10.04(2) for "tried together". The saved text has (1) saying a defendant's claim "shall be tried and disposed of at the trial of the action", while (2) allows separate trials. The key file cites r. 10.04(1).
- **Decisions made without asking (autopilot):**
  - The court-office reader on fix/court-office-one-source is a pattern reader, and the prompt says step 5 replaces those. It will be rebuilt on step 5: the court office becomes a fact the AI reading states.
  - One path (feat/one-path, not pushed): the old Small Claims screens, the builder's guided route, readinessGate.ts, statementOfClaimDraftEngine.ts, four API routes no page calls, and about 48 browser specs that drive the deleted screens are being removed.
  - The fixture harness (CLAUDE.md s. 7) stays, as harness-only code: guidedIntakeToSmallClaimsInput.ts moves into scripts/verification/fixtures/. **For the owner:** it now tests a pipeline no page uses.
- **Speed:** the model and its effort are unchanged. Reading the story: 11.1 s at the median, 14.2 s at p90 (134 readings). The page 1 safety pass adds 1.6 s at the median and 2.4 s at p90 (395 calls). **Options for the owner:** AI_EFFORT_UNDERSTAND=low; a smaller prompt (only the chosen court's steps and kinds).

**Merge now (autopilot, 2 Dec 2026: I merge my own PRs when checks are green and my live run passes):** #607 merged (2d42e88f).

**2 Dec 2026, midday (Toronto): where things stand.**
- **CI is the bottleneck (PROVEN, gh run list):** five open PRs, each with seven workflows, queue behind GitHub's job limit. #610 waited over an hour for its last two checks. Nothing failed. New branches wait locally until the queue clears: pushing more slows every PR.
- **#609 (privacy): 8b and 11 re-run live on its preview (PROVEN):** 8b passes. Story 11's rows are finding 4 (#610) and libel/slander (#612), none about names. A watcher merges #610, then #609, when every check is green.
- **#612:** its one failure was a stale SITE_MAP.md (the new notConfirmed.ts). Fixed (247b895b), and its CI is re-running.
- **#613 opened, finding 6 (Form 9A blanks):** "no" to "any part you accept you owe?" ticks "Dispute the claim". Any other words are quoted back with "tick by hand"; "not sure" is never asked again. No box on any form (Small Claims 7A, 9A and 10A; Family 8, 10, 13 and 13.1) says "the site" or "not asked". Red first: test:form-maps 10 of 12 failed before the fix (PROVEN).
- **Finding 5 (courthouse), ready locally on fix/court-office-one-source (cc0b57fa, on #610's branch):** the court office comes only from where the claim is filed. Page 1 asks "Which Small Claims court office is the claim filed at?" once papers exist, and holds the answer from the story when the story says it (story 6: "I filed a claim ... in Ottawa"). The home city is where the person lives (its hint says so) and fills their own address only. When the court office is not known, page 2 lists no city's offices as the person's. Red first: sc-flow-core 13c, 4 of 11 failed with the fix undone (PROVEN). **Decision (autopilot):** Civil and Family keep the home city's offices until their rebuild on the two pages.
- **Finding 7 (explanation text), ready locally on fix/explanation-text (dd956b19):** inventory of all 178 kinds on both sides, 2,615 items: 2 had no text, both for the person being sued ("How the amount claimed is worked out", "What the borrower has not paid"). Cause (roleView.ts): the whole explanation was blanked when it began with the sentence written to the person suing. Now only that sentence is left out, and the rest of the catalogue's own words stay. Inventory now 0. Red first: sc-results-every-kind check 6 (PROVEN).
- **Finding 8 (speed), ready locally on fix/reading-progress (b861cc5f).** Measured on staging (134 readings since 1 Dec, PROVEN): the reading is one call to gpt-6.1-sol, deep tier, medium effort (AI_EFFORT_UNDERSTAND). The model call takes 11.1 s at the median, 14.2 s at p90 and 31.0 s at most. Input is 5,406 tokens on average (the step map and the kind list are in the prompt); output is 588 tokens. On the two pages no checker runs. The rest of the 20 to 30 s is the page's own work; the live run now times it (readSeconds). Built (display only): a status line names the phase as it runs, and the button no longer says "checking the law". **Options for the owner (not changed without a yes):**
  - low effort (AI_EFFORT_UNDERSTAND=low on Vercel);
  - sending only the kinds and steps of the chosen court (a smaller prompt);
  - the AI rate limit off on Preview, so live runs are not refused.
- **Ready locally, pushed once the queue drains (each red-first or with negative controls, PROVEN by its suite):**
  - **fix/control-characters (1b2b6157):** three regexes on main never matched, because a "\b" written through the shell became a backspace byte. One was the replay's "Not known yet" filter in reevaluate.ts (since #607, mine); two were in runLiveStoryBatch.ts (since September). All are fixed. The new test:no-control-characters (in CI) scans 1,809 source files.
  - **feat/law-advice (0ab7b8f2), design step 6:** the reading picks law-map ids. results/lawAdvice.ts checks each against the map, the stage map's step, its deadlines and forms, and the fee list. Page 2 shows each kept entry's reviewed words with its pinpoint and link, or says plainly that none applies. test:law-advice. Needs review (legal words shown).
  - **feat/structured-reading (89df6eee), design step 5:** the reading states each page-1 fact by id with the story's words. caseFile/readingStated.ts keeps an entry only when its quote is in the story and its value is in the quote. Kept facts win over the rules reader (missingFacts.ts storyReadOf). test:reading-stated; it found that "10000 dollars" was not read as an amount.
- **#613 browser-regression failed on the CI runner (PROVEN, failure snapshot):** "Could not create a harness test user: fetch failed". That is setup, not the change, and fail-fast cancelled the other shards. Its failed jobs re-run when the run ends.
- **Next, after the open PRs merge: one path.** The old Small Claims screens (SmallClaimsIntake, GuidedSmallClaimsIntake, StatementOfClaimSurface) are read by about 45 files: 39 verification suites, browser specs and the harness. Each suite has its Small Claims part removed, or is deleted when that part is all it checks. scFlowSwitch.ts has no importer left.

Open, each merged by me when green, in this order:
- **#609** privacy;
- **#610** finding 4 (its own preview, stories 1, 9 and 11: 303 rows, 0 FAIL);
- **#611** the live run decides (the answer key, the live-run table and screenshots; tests only);
- **#612** libel and slander (owner's answer key; live, stories 3, 7 and 11 pass the key on page 2).

`case-workspace` = main 2d42e88f (PROVEN).

**NEEDED FROM THE OWNER (one permission, the only stop):** the preview allows 30 story readings an hour per visitor address (aiRateLimit.ts VISITOR_LIMITS.understand). A full live run uses 14, and every run comes from one machine. On 2 Dec 2026 two stories were refused with 429 part-way through a run ("page 1's questions never showed"). To run the full live test after every change, set `AI_RATE_LIMITS=off` on the Vercel **Preview** environment only (the code refuses "off" on production: aiRateLimit.ts onProduction). Until then I pace the runs: at most two full runs a rolling hour. You said to change no Vercel setting, so I have not.

**Fixed in #611 (the live-run table under-reported):** a story that stopped on a refused reading read as clean, because only the page rows were listed. Every failing row the run itself records (stopped, reached, asked again, quick) is now a FAIL row of its own.

**#609 (privacy) with main merged in, live run (12.6 min, all 12 stories): 109 pages, 8 failing.**
- Stories 3 and 7: libel and slander, fixed by #612.
- Story 8b (stop-and-review) and story 11: the reading was refused with 429, the hourly limit above.

The other stories pass. I re-run 8b and 11 once the hour clears, before merging #609.

**The test that counts (owner, 2 Dec 2026):** the live run only. Every page of every story, screenshots, and a table in docs/status/live-run/. The replay and offline suites are quick checks only.

**Last full live run on main plus #611's tests (3.2 min, all 12 stories in parallel, $0.23 of AI):** 123 pages, 6 failing.
- Story 11, page 1: finding 4, fixed by #610.
- Stories 3, 7 and 11, page 2: libel and slander, fixed by #612.
- **Decision (autopilot):** story 5's key checks the last day the page counts after "Count my deadline" (Monday 30 November 2026), which the run now presses as a person does. The page counts only on that press because a mailed claim counts as served later (r. 8.07).
- **Decision (autopilot):** screenshots are saved as JPEG (a run was 58 MB as PNG), and docs/status/live-run/ keeps only the latest run.

| PR | Cause | Type | Local replay on its own branch (PROVEN) | Who merges |
|---|---|---|---|---|

Merged: #596, #595, #601, #597, #602, #599, #605, #606 (me); #592, #593, #594, #598, #603, #604, #600 (owner).

**Next, after #606:** the queue is then empty. Next in the order: causes 11 and 12 (FS4a/b, DC3b), then decisions 4, 5 and 6, the 7 contractor kinds, then the live-preview run and the Chrome-ready report. With 0 failing boxes, test:forms-invariants could become a CI gate (strict); that is your call of 29 Nov, so it stays report-only.




## Autopilot (owner, 2 Dec 2026): decisions I made, and the order of work

*(Replaced on 9 Dec 2026: the order of work is `docs/PLAN.md` "The current work"; the proof is the judge and the owner's
Chrome run, `docs/PLAN.md` G2 to G2d.)*

**Exit test, all required together:**
- the replay at 0 failures, with every story in the table;
- every answer-key story (1–9, 8b, Dana = 10, Rebecca = 11) passes on the live preview with the real AI;
- every checker rule of the design holds.

Then "Ready for Chrome canary 2" goes here, with the preview address and commit.

**Decisions made without asking (autopilot), each reversible:**
- **The answer keys document:** no file of that name exists in the repository or on the Desktop. I treat the three rules in the combined prompt as its content:
  - libel and slander: no Form 7A, and the site says it cannot confirm the Small Claims Court can hear it, pointing to a lawyer or legal clinic;
  - the plaintiff's fee to answer a defendant's claim: no dollar amount, only "it is on the court's fee list";
  - the $50,000 limit applies, including on a defendant's claim.

  Its stories are the journeys document's 1–9, 8b, 10 and 11, with 12–14 added for finding 3.
- **Switches (owner's choice, 2 Dec):** SC_FLOW_V2 is removed. The advice-feature switches stay.
- **Old code (owner's choice, 2 Dec):** every old Small Claims screen and its tests is deleted. Civil, then Family, are rebuilt on the two pages, and each one's old screens are deleted once it passes the live run.
- **Contractor notice (owner's choice, 2 Dec):** held from the story.
- **Order:**
  1. #609 privacy;
  2. #610 finding 4;
  3. finding 3 (amount by role, stories 12–14; ready, live run passes for its stories);
  4. one path (switch removed, old Small Claims code deleted; work in progress on branch feat/one-path);
  5. one structured AI reading, checked by rules (kind, side, facts by id with quotes, missing facts);
  6. the AI picks advice ids from the law map and the reviewed blocks, page 2 shows their exact words, and rules check ids, deadlines, forms and fees;
  7. the three answer-key rules;
  8. the address and courthouse source, Form 9A blanks, explanation text, speed.

  After every merge: the full replay and the full live run, and any failure is fixed before anything new.

## Privacy, found while fixing finding 3 (2 Dec 2026): names reached OpenAI on production

**#609** (branch fix/single-names, daa2146b), owner merges.
- **What happened:** a first name on its own went to OpenAI as typed, through every AI route signed in, and through the home page's story reading on production for every court.
  - Two cases: no family word at all ("Rebecca sent …", "lent $2,500 to Ottoline"), or a family word the reader does not list ("my niece Mackenzie", "my nephew Caspian").
  - The masking's fallback hid only runs of two or more capitalised words.
- **Seen with:** acceptance story 11 on the live preview. Only "Nick" was hidden. Our stories are made up, so no real name was sent in our runs.
- **The fix:** a single capitalised word inside a sentence that is not on the allowlist is hidden everywhere. Court words, Ontario's court towns and payment words were added to the allowlist.
- **Red first (PROVEN, local):** `test:story-names-never-sent`, with new lone-name wordings, went from **234 leaks to 0**, every route, guest and signed in.
- **The story pack's 204 stories:** real names that were leaking before are now hidden: Alex (3 stories), the children Ava, Emma, Lucas, Leo, Mia, Noah and Sam, plus Pat, Raj, Tom, Jordan and Jean-Marc.
- **Still not caught:** a name that only ever opens its sentences.

## Finding 2: the false "Another tab" banner (2 Dec 2026)
- **NOT PRESENT on the two pages (PROVEN on the preview).** A browser check, one tab, went through: page 1 → page 2 → Back → "Show me my case" → Back / Forward → reload → the case page → My cases → Back ×2 → Back → My cases' own link → page 1. It also edited a line on page 2 and pressed a link at once, then went Back. No banner showed, the button worked every time, and the edit was kept (58 s).
- **The cause on the old screens: NOT PROVEN.** Those screens are deleted, so it cannot be reproduced.
- The check goes in as its own tests-only PR after #607 (it needs the pages).

## Finding 3: Dana (2 Dec 2026), in progress
- **PROVEN on the preview:** page 2 showed the claim's AMOUNT as **$2,500** (the repair quote). The reader tags it as a price ("will cost"); the $2,000 is tagged "against" ("suing me … for the other $2,000").
- **Why:** the AI reading's labelled amount is taken before the story's own tags.
- **Also:** "Dana" is never offered as the plaintiff. The name reader finds no one in that story, though the masking hides "Dana".
- **Fix next:** an amount claimed against the person wins for the claim's amount, and the single-name reader offers the plaintiff's name.

## The two pages (owner's instruction, 1 Dec 2026, evening)

**#607** (branch feat/sc-two-pages, a9e53179), needs review. Page 1, "Your case" (`/?path=small-claims`), shows:
- the one AI notice;
- where you are with this;
- the city and the story, then Continue (read once);
- what the story states, held as answers;
- every question still missing, saved as typed with "I'm not sure" on each, including the own-claim questions in place and every question Confirm requires;
- "Show me my case".

Page 2, "Your case, together", shows what we have (editable in place), the next step, the forms, the deadlines, the checklist and the sources. Every "Add it" and "Change" link opens its question on page 1. The four steps are removed.

**Live preview, real AI, all 12 stories (14 runs), 1,471 rows, 5 FAIL (PROVEN, local Playwright against https://courtsimplified-platform-l6hwgwhh8-kmagrum45-2765s-projects.vercel.app).**
- All 5 are story 11. The site asks "who received or saw them" though the story says uncle Nick did; the other two rows are the story typed back into that box. Finding 4, **site wrong**, next PR.
- Earlier rounds on the way: 7, 19, 32 and 7 FAIL, each fixed.
- AI spend for the full run: 14 calls, **$0.23** (staging's call log, token counts; OpenAI's usage page is the bill).

**Findings:**
- **1, Rebecca can't get past Review. Cause PROVEN on the preview:** Confirm requires questions the old Questions page never listed (for story 11: the date a defence was filed, the date a defendant's claim was served, a settlement conference date). Confirm was refused, and the Review said "Review was not saved. Please retry." **Fixed in #607:** page 1 lists them, and story 11 reaches page 2.
- **2, Another tab:** next.
- **3, Dana:** story 10 is added. The "claimed against them" amount check comes with its fix.
- **4, stated facts never asked:** ready on branch fix/stated-never-asked (cda162f1). It builds on #607, so its PR opens after #607 merges (no stacking).
  - **Why the earlier checks passed:** rule (b) took every yes/no question on the page for a Yes/No card (its "Yes" and "No" choices sit on their own lines), so it never looked at one. "Has the other party filed a Defence?" passed unseen.
  - **The fix:**
    - The story reader finds that no defence was filed, or that the other side was noted in default.
    - It finds who received the words when the person comes first ("sent my uncle Nick messages").
    - "Defence filed" is now a fact the story can state.
  - **Red first (PROVEN, local):** test:sc-flow-core check 13 now reads each story's own stated facts, not a pinned phrase; story 11 failed it on both sides before the fix and passes after. A new acceptance-rules self-test proves a yes/no question asking a stated fact fails.
  - **Live preview, real AI, all 12 stories (https://courtsimplified-platform-4qinxtyby-kmagrum45-2765s-projects.vercel.app): 1,449 rows, 4 FAIL**, and story 11 passes (PROVEN). AI spend: 14 calls, $0.23.
  - **The 4 left: decided by the owner (2 Dec 2026), "hold it from the story".** When a contractor story says the person asked the contractor to finish, fix, refund or pay back (a demand letter; emails asking them to finish), page 1 holds "Yes" and does not ask "did you tell the original contractor first?". Page 2 lists it with Change. Check 13a, red first: stories 1 and 9 failed it before the fix; a contractor story that says nothing of it is still asked. Branch fix/stated-never-asked, 8774324f.
  - **Live preview, real AI, all 12 stories, on that branch, which includes #607 (https://courtsimplified-platform-q4ntrvbnj-kmagrum45-2765s-projects.vercel.app): 1,426 rows, 0 FAIL, 12 of 12 groups pass, all 14 runs saved (PROVEN).** AI spend: 14 calls, $0.23.
- **#607's first CI replay:** 1,283 rows, 2 FAIL. Both were stories 10 and 11, never run because no shard selected them. The missing-story check from #605 caught it, as it is meant to. **Fixed on #607** (7230a7a3): a fourth shard, and test:replay-every-story now checks that every run is in exactly one shard (red first). CI is re-running.
- **5 to 10:** queued in the owner's order.

**Ten-story replay on main 5be2f53a (PROVEN: CI run 46753580255, push to main after #602, all three shards recorded): 1,687 rows, 2 FAIL.**

| Rule | Story (rows) | What was seen | Label | Fix |
|---|---|---|---|---|
| (v) not asked again | 5 (1), 6 (1) | Asked again after "I do not know yet": "Roughly when did the situation that led to this claim happen?" and "If a claim has been issued by the court, what date is on it?" | site wrong | #599 (its CI replay: 0) |

Every other rule, every story: 0 failing rows. Runs: stories 1-9, 8b, and 8 and 8b stopped and reviewed (12 runs). Main before #602 (710dfcf9, CI run 46734207593): 6 FAIL, (i) kept 4 (story 8 and its stop-and-review) + (v) 2.

**What remains of the original 56** (main after #591, CI run 46547890647, 1,647 rows):

| Rule | Was | Now | Label | Removed by |
|---|---|---|---|---|
| (i) every answer on its line | 29 | 0 | site wrong | #595 ("Not known yet" everywhere) |
| (w) next step shown | 12 | 0 | site wrong | #597 |
| (h) checklist | 5 | 0 | test wrong (owner decided 30 Nov) | #594 (the script picks an offered kind) |
| (i) kept | 4 | 0 | site wrong | #602 |
| (o) question twice | 2 | 0 | test wrong (owner decided 30 Nov) | #592 |
| (k) own details asked zero times | 2 | 0 | site wrong | #598 |
| (v) not asked again | 2 | **2** | site wrong | #599, open |
| (b) never asked, exposed by #594 | (3) | 0 | test wrong (rule change, owner merged) | #604 |

56 to 2 on main 5be2f53a, and **56 to 0 on main 98de4fab after #599**: CI run 46771436350 (push to main), 1,661 rows, 0 FAIL, 12 of 12 runs saved (PROVEN, artifact read). Not yet decided: none in the replay. The total grew from 1,647 to 1,687 rows because #594 picks a kind, which adds the kind's screens.

## #600 against the owner's defendant's-claim message (1 Dec 2026), on 0e3712d6

All 41 checks pass (PROVEN, `gh pr checks 600`). Its replay (CI run 46771925361): **1,661 rows, 0 FAIL, all 12 runs saved** (1-9, 8b, 8 and 8b stop-and-review) (PROVEN, artifact read). Each line below was proven by a check that ran in #600's own CI, typecheck-and-build job 143090282314, not by a local run.

| Item in the owner's message | Label | Shown by (CI) |
|---|---|---|
| Nothing is asked about the person's own claim until they say "yes"; "no" and "not sure" are never asked again | PROVEN | fact-matrix section 9 (in "43 questions, 4,419 cells, 0 failing"); sc-results-every-kind "never shown before a yes, nor after a no (196 kinds)" |
| After yes: the amount of their own claim | PROVEN | fact-matrix 9: sc-own-claim-amount asked after yes, every kind; the story's $1,200 offered; with "She says I owe her $900" the plaintiff's amount is never offered as theirs; sc-amount-claimed is never asked |
| After yes: what it is for | PROVEN | fact-matrix 9: sc-own-claim-for asked after yes, every kind; the story's deposit sentence offered |
| After yes: who it is against | PROVEN | fact-matrix 9: sc-own-claim-against asked after yes, every kind |
| After yes: how it connects to the plaintiff's claim | PROVEN | fact-matrix 9: the connection question is asked when it is against "Another person" or "Both", not when it is against the person who sued them |
| The 20-day clock, counted from the day the defence is filed | PROVEN | sc-results-every-kind (196 kinds): with no defence date, "20 days from the day the defence is filed" as a period; defence filed 2026-11-25: counted to 2026-12-15; defence filed 2026-11-02 (past on 2026-12-01): the leave note |
| Form 10A | PROVEN | sc-results-every-kind "its form is Form 10A (196 kinds)"; form-maps "10. 10A: the amount and reasons boxes fill from the person's own-claim answers, never the plaintiff's claim" |
| The $108 fee, separate from the $77 defence fee | PROVEN | sc-results-every-kind "its one fee is the $108 defendant's claim fee, apart from the $77 defence fee (196 kinds)" and "the defence step's card keeps the $77"; on 20 steps no line shows twice on one page |
| Served within six months | PROVEN | sc-results-every-kind "service within six months (196 kinds)" |
| Proof of service, Form 8A | PROVEN | sc-results-every-kind "proof of service, Form 8A (196 kinds)" |
| Never shown to the person suing; if they are served with a defendant's claim they keep Form 9A, $77 and 20 days from service | PROVEN | sc-results-every-kind, three checks |

**The two NOT PROVEN questions, read again in the saved sources (docs/sources/corpus):**

- **Does the $50,000 limit apply to a defendant's claim? NOT PROVEN.** O. Reg. 626/00 s. 1 (1) says "The maximum amount of a claim in the Small Claims Court is $50,000." Rule 10.05 (1) applies the rules to a "defendant's claim as if it were a plaintiff's claim". Rule 10.01 (4) 1. iii requires "The amount of the claim and the relief requested." None of these says in its own words whether the $50,000 limit binds a defendant's claim, or what happens to the part over it. The site states neither.
- **Does the plaintiff pay $77 to answer a defendant's claim? NOT PROVEN.** O. Reg. 332/16 para. 3: "On the filing of a defendant's claim, $108." Para. 5: "On the filing of a defence, $77." Section 1 (1): "'claim' does not include a defendant's claim". Rule 10.05 (1) treats "a defence to a defendant's claim as if it were a defence to a plaintiff's claim". The fee line itself is PROVEN; that the $77 is charged to a plaintiff who answers is a reading the sources leave open. The site shows the person suing the $77 card as before and says nothing more.

**Found while checking (report only; it does not fail CI):** test:forms-invariants, which exits 0 by the owner's choice of 29 Nov, lists 2 boxes on #600: Form 10A's amount and reasons are "missing on a full record". **Test wrong:** the suite's stand-in full record (verifyFormsInvariants.ts fullRecord) holds no own-claim answers. Before #600, those boxes read the plaintiff's claim. #600 points them at the person's own claim, so this record leaves them empty. form-maps check 10 shows they fill when the answers exist (PROVEN, same CI run). Fix: put the own-claim answers in that record. This is a test-only change. Its own PR after #600 merges; it cannot go to main before #600, because the facts do not exist there yet.

**Found on the way: the replay reports success with a shard missing.** #599's first attempt lost shard 2 to the runner's port fault ("address already in use"), the job still passed, and the report showed 1,090 rows with stories 5, 6, 7 and 9 absent and "0 FAIL". A count is only PROVEN when every story is in the table. Fix ready on branch fix/replay-every-story (1418561a, pushed): a run with no saved screens is a FAIL row; on #599 attempt 1's real artifacts it writes 4 FAIL rows naming stories 5, 6, 7 and 9 (without it: 0 FAIL), on #600's complete run none (PROVEN, local reevaluate on the CI artifacts). New suite test:replay-every-story, in CI. PR opens after #600 merges (owner, 1 Dec).

**Waiting for the owner:** nothing to merge. Merged in #600, still for your review: four draft questions, four review labels, the card heading and two short lines, Form 10A amount and reasons filling; the Forms step question still says "against the person who sued you" (your words of 28 Nov) though a defendant's claim may be against another person. (5): the $50,000 limit on a defendant's claim and the over-limit rule are NOT PROVEN from the saved sources; the $77 and $108 fee lines are PROVEN, who pays the $77 when the plaintiff answers is NOT PROVEN. (6): Civil has the same gap (defendant asked the amount, no counterclaim facts, no Form 27A on the card, no 27A map); Family's gap is Form 10's own-claim boxes left to the person. Listed, not built. Parked, untouched: #513, #522, #523, #526, #527, #562. **And: the contractor notice question (stories 1 and 9), see finding 4 under "The two pages".**

**Correction (30 Nov):** cause 10 is **test wrong**, not site wrong. test:forms-invariants built the person suing with `where: "nothing-filed"`, a value the site never records; with the real `where: "starting"` the case file reads the side "bringing" in all three courts (PROVEN, caseFileOf run). The fix is a one-line test change (fix/forms-invariants-starting).



## The size of the job (step A, 30 Nov 2026)

Every failing item, grouped by cause. Counts are PROVEN (the replay of main after #591 in CI run 46547890647; the offline suites run locally on main e9e144d3). Labels are my reading: "site wrong" (the site must change), "test wrong" (the test or rule must change), "not yet decided" (needs the owner).

| # | Cause | Where it shows | Count | Label | State |
|---|---|---|---|---|---|
| 1 | "I don't know yet" shown as "Not answered yet: add it when you know" or "(blank)" | replay (i) every answer | 29 rows | site wrong | fixed in #595 (local replay of #595: 27 FAIL, (i) 0) |
| 2 | The Case page says "Your next step has not been shown yet" after it was shown: the new flow's results are built from the record and never save the marker the Case page's gate reads (guidanceInputRevision) | replay (w) | 12 rows | site wrong | next (B) |
| 3 | The script left the kind "not sure", so there was no checklist | replay (h) | 5 rows | test wrong (owner decided) | #594, needs review |
| 4 | The person's own name is not on the Case page | replay (i) kept, story 8 | 4 rows | site wrong | (D) |
| 5 | Asked again after "I do not know yet" (when it happened; the claim's date) | replay (v), stories 5 and 6 | 2 rows | site wrong (cause NOT PROVEN yet) | (C) |
| 6 | Rule (o) counted one question per party as twice | replay (o), story 2 | 2 rows | test wrong (owner decided) | #592, needs review |
| 7 | A second case on the same account offers the person's own details again | replay (k), story 8b | 2 rows | site wrong | (C) |
| 8 | With the kind picked, a kind's question asks what the story says (story 1 "Was a date agreed for the work to be finished?"; stories 3 and 7 "What exact words were said or written") | replay (b), seen only with #594 | 3 rows | not yet decided (site or rule mapping, to check) | (D) |
| 9 | The person being sued is asked "What is the total dollar amount you are claiming?" and "What evidence do you have to support your claim?" (the question bank marks both plaintiff-only; FLOW_QUESTIONS ignores it) | test:both-sides-every-kind Q3, Q4 | 196 kinds (2 checks) | site wrong | (D), biggest offline cause |
| 10 | The case file does not record the side "bringing" when the person says nothing is filed yet, in all three courts (sideOf in situation.ts does) | test:forms-invariants, Family 13.1 "filed by" boxes | 2 boxes, every reader of file.side | site wrong | (D) |
| 11 | Save-failure words: one notice not mapped to plain words; the Review step's alert shows the raw error | test:flow-failures FS4a, FS4b | 2 checks | site wrong | (D) |
| 12 | A second Confirm on an unchanged confirmed case unconfirms it until the second write lands | test:flow-failures DC3b | 1 check | site wrong | (D) |
| 13 | A person suing who picks a defence kind (18 sc-defence-* kinds) is shown it as written | test:both-sides-every-kind R2b | 18 kinds x 2 situations | not yet decided | owner |
| 14 | Parties saves from two tabs: the last save wins silently (recorded as the owner's choice of 24 Nov) | test:flow-failures TT3 | 1 check | not yet decided | owner |
| 15 | Words typed on the Questions page before Save are lost on reload or Back, with no warning | test:flow-failures RL5 | 1 check | not yet decided | owner |
| 16 | No civil form maps exist, so "every form" covers Small Claims and Family only | test:forms-invariants | 0 civil maps | not yet decided | owner |
| 17 | Form 9A and the defence fee for the person who started the case | test:forms-by-side | 1 step | site wrong | #593, needs review |
| - | Deadlines: every kind against the stage map and the engine | test:deadlines-every-kind | **0** | - | passes |
| - | Browser needed (not offline): failed save shown, double click on "Yes, all" and Continue, Back/Forward, a second tab told, reload on Questions | test:flow-failures | 6 items | - | for the live-preview run |

Totals: 17 causes. Site wrong 10 (1, 2, 4, 5, 7, 9, 10, 11, 12, 17), test wrong 2 (3, 6), not yet decided 5 (8, 13, 14, 15, 16). Replay rows: 56 on main; 27 with #595 alone.

**Ten-story replay in CI, failing rows (PROVEN, CI runs):** 72 before G; 64 on main after G, I, K (run 46511940664); 58 on #590; 56 on #591, of 1,647 rows. Two lessons: squash-merging a stack makes the PRs above it conflict (fix: merge main in, keep the branch's own lines); an exported function taking the story first counts as a story reader in test:one-decider (fix: one exported message builder taking an object).

**The 56 failing replay rows on main after #591 (PROVEN: CI run 46547890647, 1,647 rows, 56 FAIL), by rule and story.** Labels are my reading of each row (NOT PROVEN until fixed and replayed): "site wrong" = the site should change; "rule wrong" = the script's rule should change; "not yet decided" = needs the owner.

| Rule | Stories (rows) | What was seen | Label | Why |
|---|---|---|---|---|
| (i) every answer on its line | 29 rows over all 12 runs | An answer of "I don't know yet" shows on the Case page and after a reload as "Not answered yet: add it when you know", and on Review as "(blank)" for the kind | **site wrong** | The fact matrix shows "Not known yet" for not sure (#584); the Case page and Review did not. Fix ready: fix/i-not-known-yet |
| (i) kept | 8 (2), 8 stop-and-review (2) = **4** | The person's own first name (Testplaintiff) is not on the Case page | **site wrong** | The Case page does not show the person's own name |
| (w) next step shown | 1, 2, 3, 4, 5, 6, 7, 8, 8 stop-and-review, 8b, 8b stop-and-review, 9 (1 each) = **12** | The Case page says "Your next step has not been shown yet" after the Next step page showed it | **site wrong** | The step was shown; the Case page does not read that it was |
| (h) checklist present | 1, 2, 3, 6, 7 (1 each) = **5** | No "I have this / I don't have this" checklist on the Next step | **not yet decided** | The script answers "I don't know yet" to the kind, so there are no elements to list. Either the script picks a kind the reading offered (H), or the rule allows no checklist when no kind is chosen |
| (o) question twice | 2 (2) = **2** | "a person or a company?" for Plaintiff 1 and Defendant 1 | **rule wrong** | Owner, 30 Nov: one question per party. Fixed by #592 (re-scored: 54 FAIL, 0 (o)) |
| (v) not asked again | 5 (1), 6 (1) = **2** | Asked again after "I do not know yet": "Roughly when did the situation … happen?" and "If a claim has been issued by the court, what date is on it?" | **site wrong** | Never re-ask after not sure (owner, 31 Oct) |
| (k) own details asked zero times | 8b (1), 8b stop-and-review (1) = **2** | A second case on the same account offers the person's own details again (person or company, first and last name) | **site wrong** | The account's own details should carry to the second case |
| other rules | **0** | (c), (f), (g), (j), (n), (u) and the rest have no failing rows | | |

Totals: site wrong 49 ((i) every answer 29, (i) kept 4, (w) 12, (v) 2, (k) 2), not yet decided 5 ((h): owner decided 30 Nov, the script picks an offered kind, #594), rule wrong 2 ((o), #592) = 56. (Corrected 30 Nov: the first table counted (i) kept inside (i).)

**After #594 ((h)), local replay of 96f62ad1 (PROVEN):** 1,687 rows, 48 FAIL: (h) 5 to 0; (i) every answer 29 to 23 (kinds now chosen); 3 new (b) rows exposed once the kind is picked (story 1 "Was a date agreed for the work to be finished?" read as whenHappened; stories 3 and 7 "What exact words were said or written" read as whatSaid): to fix or re-label after (i), (w), (v), (k).


**Next (owner's order):** (10) deadlines offline red test, every kind against the stage map and the deadline engine; (11) failure tests (failed save, double click, back, two tabs, reload mid-step); (7) side tests, both sides for every kind; then the Chrome-ready report. No PR stacked above an unmerged one.
**Class (4), the stack replayed (G+I+K+H), local stack (PROVEN):** 1,647 rows, 58 FAIL (main: 1,540 rows, 72 FAIL). (c) never shown 8 to 0 (H); (h) 12 to 5 (K; the 5 left have no kind confirmed, so no checklist); (u) 1 to 2, then 0 on story 6 with #591; (g) F: 0 failing rows. New: (o) 2 on story 2 (rule (o) strips the form box labels "Plaintiff 1" and "Defendant 1", so one question per party counts as twice; owner's decision). Fact matrix: every cell passes on #588, #589 and #590 (PROVEN).

**H's recordings (PROVEN, ledger):** second run, 12 calls, 64,827 input and 6,769 output tokens; every story names fitting kinds, story 6 none. Each reading on the site now sends about 3,500 more input tokens (the kind list). The first run returned no kinds: my check tested the wrong prompt; fixed failing first.

**Left for the owner:** rule (o) per-party labels; Form 9A listed for the person who filed in the wrong place (nextStepPractical.ts:1420).

**Owner's decisions (30 Nov 2026):** H: the story reading names the kinds that fit; rule (u): narrowed to the person's own Defence (done in #588, b4c433ac); story 6's wrong-place next step: drafted for approval as a separate needs-review PR; K: buttons on both sides (done in #589).

**Ten-story replay, local stack, recorded readings (PROVEN):** main 0986f307: 72 of 1,540 rows fail (was 114 on d4835f6a, 89 after #581). By rule: (i) every answer on its line 29, (h) checklist present 12, (w) next step shown 11, (c) never shown 8, (i) kept 4, (v) 2, (k) zero times 2, (e) 2, (u) 1, (t) 1.

**I (#588, PROVEN):** story 6 is asked the plaintiff's "Has the other party filed a Defence with the court?"; sc-flow-core 18 failing first. Story 6: 9 to 8 failing rows with rule (u) narrowed; left: the wrong-place next step (stage map, legal wording).

**K (#589, PROVEN):** "I have this" / "I don't have this" on the results checklist, both sides, saved in the case file's element map and shown pressed after a reload. Stories 4, 5, 8, 8b: (h) present and (h) kept after a reload pass.

**A mistake (30 Nov):** a suite loop ran the billed test:live-stories once (one made-up story, real AI, about 34-40 requests by its own estimate; exact cost NOT PROVEN). The record file it rewrote was restored; nothing from it is committed.

**G (#587, PROVEN on story 1):** "Before you start" on the home page was never read by the script (a harness stand-in ticked it). Now read: (j) "not a law firm" 2 times and (f) the library sentence twice, both FAIL before, PASS after. Story 1: 8 to 6 failing rows. Fact matrix: every cell passes.
- **Cause of both red typecheck-and-build (PROVEN, CI log):** test:tests-in-ci, "not in CI and not listed": verifyUnderstoodStable.ts (#582) and verifyFactMatrix.ts (#584). My new suites were in package.json but in no workflow. Fixed: a CI step for each after test:forms-invariants; test:tests-in-ci passes locally on both (389 in CI), all 24 workflows parse, test:site-map passes (PROVEN).
- **#582 ask-once (6) (PROVEN, CI log):** not the code: Docker could not start supabase_db_cs-carry-local-0, "failed to bind host port 0.0.0.0:56022/tcp: address already in use" on the runner. Shards 1-5 passed. The new push re-runs all six; why the port was taken on that runner is NOT PROVEN.

**#581's red check (PROVEN):** typecheck-and-build failed at test:sc-results-every-kind, 10 kinds for the person suing. Main passes it (196 kinds, both sides). Cause: #581 made rule (c) ignore capitals for the raw-value list too, so ordinary wording read as the raw placeholder: "Termination notice or termination pay was not given as required", "an authorization not given in writing", "consent was not given", "a bank error:". Fix (079c16af): a raw value is matched as written, as on main. A story's own forbidden words still ignore capitals (finding H). Checks were written failing first. The ten-story re-count is unchanged (89 of 1,540).

## #583, test:forms-invariants (29 Nov 2026)

- **The maps (PROVEN):** 9 form maps (Small Claims 7A, 1A, 9A, 10A, 8A; Family 8, 10, 13, 13.1). No Civil map.
- **Result: 8 failing boxes on main d4835f6a (PROVEN, about 3 s offline).**
  - 7A, 9A and 10A (6 boxes): the person's street and phone marked "not sure" are counted as Missing. They still print blank.
  - Family 13.1 (2 boxes): the "filed by" ticks are missing for a case being started, because the side is "not asked" for "nothing filed". Whether the live Family flow does the same is NOT PROVEN.
- No placeholder prints, and no fact reads differently across forms (PROVEN).
- 984 boxes are blank by design, each with its reason.
- **CI:** a report only; it exits 0. FORMS_INVARIANTS_STRICT=1 makes it a gate.

## Change of method: fix by class, offline test first (owner, 29 Nov 2026)

Goal: Chrome finds nothing the script missed, twice in a row; then the new flow goes on for production.

| Class | Offline test | On main d4835f6a | State |
|---|---|---|---|
| (1) Fact matrix (A, B, C, D, J, "Not answered yet") | test:fact-matrix, about 4 s | **133 of 489 cells fail** (PROVEN) | **green in #584: 0 of 489** (PROVEN). Left: D's "asked zero times" (offers to held), and the results step. |
| (2) Determinism (E) | test:understood-stable | **18 of 20 checks fail** (PROVEN) | **fixed in #582**, passes (PROVEN) |
| (3) Ten-story replay in CI | — | 114 of 1,540 rows fail; 407 s locally with the build (PROVEN) | after (1) |
| (4) G, H, F, I, K | rules in #581 | H, F, I, K red (PROVEN); G not caught (the notice never shows in the harness) | after (1) |

**The fact matrix's three classes (PROVEN):**
- **99 cells:** a question with no slot of its own has no line on the review or the case page. These are served, the issue date, defence filed, the exact words, the contractor told, the facts disagreed with, and what is accepted as owed. They are kept by question id (`file.answers`), while `reviewLines` lists only slot facts (`REVIEWED_FACTS`) and the case page lists only slots and the stated extras.
- **18 cells:** "I'm not sure", or "I do not know yet" typed (already saved as not sure), shows "Not answered yet" on the review (`reviewLines.ts` `notAnswered`).
- **11 cells:** an emptied answer is asked again.

Since extended (PROVEN):
- **Forms:** 2 cells fail. The amount "not sure" is still a Missing box.
- **Stated in the story:** 220 cells, all pass.
- **A second case in the account:** 3 cells fail. "A person or a company?", the first name and the last name are not carried: `parties.ts` OWN_CARRIED holds only the address, phone and email, and the carried ones are offered with Yes/No (`PartiesStep.tsx`). This is the cause of finding D.
- **Not in it yet:** the results step.

**Queued after the matrix is green (owner, 29 Nov), each as an offline red test first:** (9) every form map filled from a full record, (10) deadlines against the stage map and the engine, (11) save failures (failed save, double click, back, two tabs, reload mid-step), and (7) both sides for every kind. Then the rule 14 inventory, a report only.

**(c) and "day not given yet" (owner, 29 Nov: acceptable):** changed in #581 (5ff1986b). On the same saved screens, failing rows went from 114 to 89 of 1,540, and exactly 25 rows changed, all (c) (PROVEN). A raw "Not given", on Form 7A or anywhere else, still fails (PROVEN, test:acceptance-rules).

## Chrome findings on #580: step 1, the script (29 Nov 2026)

**Merge now:** nothing. #580 is merged (d4835f6a). `case-workspace` equals main, d4835f6a (PROVEN).

**Why the script said 3 when Chrome found many (PROVEN, by reading the script):**

| Finding | Rule that should have caught it | Why it did not |
|---|---|---|
| A | (i) kept | The script pressed "I'm not sure" on every question but the outcome and the kind, so nothing it typed could be checked. It read the review's text, not each fact's line. Story 8's name boxes show only after "a person or a company?", which it never answered. |
| B | (i), and a new (v) not asked again | It never typed "I do not know yet", and a date box (`input type=date`) takes no letters. |
| C | (b) | ASKS.whatSaid had no "what exact words were said", and ASKS.demand had no "did you tell the contractor". |
| D | (k) | It counted only what the first case also asked, and missed "a person or a company?" and the held details offered with Yes/No. |
| E | (r) | It looked for a screen named "Here is what we understood", which is "New flow: Understood" in the new flow, and compared only the same route across two folders. |
| F | (g) | It checked that the quote is in the story, not the title shown above it. |
| G | (j) | It read the start screen only after the first-use notice was gone. |
| H | (c) | It was case-sensitive. |
| I | none | No rule. Now (u) role. |
| J | none | No rule. Now (w) next step shown. |
| K | (h), (l) | Skipped in the new flow, so a step with no checklist passed. Now "(h) checklist present". |
| L | (k) | The new flow has no "Stop initial questions and review". 8b's second route now follows the new flow after story 8 in the same account. |

**The rules (branch test/acceptance-rules-3):** `test:acceptance-rules` has new checks on Chrome's own words. They failed before the rules existed and pass now (PROVEN). tsc passes (104 s).

**The count on the current build is NOT PROVEN until it finishes:** main d4835f6a, new flow on, ten stories replayed from the recorded readings.

**(E), the cause (PROVEN, staging records read only):**
- "Kind of claim" shows only when exactly one kind's first word is in the AI's matter title (`storyStated.ts` `kindNamedByReading`).
- Chrome's 8b run 1 (17:13, account 1) had the title "Claim for repayment of a $3,000 personal loan". That holds only "personal", so it named the loan kind.
- Runs 2 (17:17, account 1) and 3 (17:28, account 2) had "Unpaid $3,000 personal loan". "Unpaid" is the first word of 10 other kinds, so 11 matched and none was named.
- Ruled out: no stored kind proposal on any of the three cases, no cache in the reading route, and the story's own words give no kind (`kindFromStory`). It is the AI's wording.

## #573: what was wrong

**No check failed.** All 35 passed on 25645750 (PROVEN, `gh pr checks`). What GitHub showed was a **merge conflict with main**
("CONFLICTING", "DIRTY") after #572 merged. The only conflicting file was the generated suites index `docs/VERIFICATION_SUITES.md`
(PROVEN). Fixed in f9c2f1e7: main merged in, the index regenerated, never hand-edited. On the merged code the name suites
pass: `test:story-names-never-sent` (167 s), `test:name-reader-speed`, `test:date-entry-points`, `test:no-names-to-model`,
`test:site-map`, and `tsc` (34 s). PROVEN. Its CI is re-running on f9c2f1e7.

## Round done; the new flow in staging (29 Nov 2026)

- **Every PR of this round is on main (PROVEN, merge commits are ancestors of main):** #572 0e836b16, #573 e6d5127a, #574 468e33d5, #575 5aeb26dd, #576 02fead23, #577 f234a59f, #578 3f94a643 and #579 fad2f85a. `case-workspace` equals main, 3f94a643 (PROVEN).
- **#580, owner decision (a):** the builder leaves `EventCandidateSurface` off the new flow's results step (`!scV2Results`).
  - `test:sc-flow-core` check 17 failed before the change and passes after (PROVEN). tsc (50 s) passes.
  - The 49 suites that read the builder page pass (151 s), except `test:case-events` and `test:case-load-restore`. Those two fail the same way on main and are in no workflow (PROVEN).
- **The new flow is switched on in staging only.** `NEXT_PUBLIC_SC_FLOW_V2=on` is set for Vercel's Preview environment; Production has no value, so it stays off (PROVEN, `vercel env ls`). Previews use the staging database.
- **The Chrome run's address:** https://courtsimplified-platform-git-fi-ee285c-kmagrum45-2765s-projects.vercel.app
  - It is #580's preview, rebuilt after the switch was set (deployment dg54ivs01, ready; PROVEN). It was built from c7fcb1ed: main 3f94a643 plus the #580 fix.
  - That the page shows the new flow is NOT PROVEN until it is opened.
- **Earlier previews still show the old flow:** a `NEXT_PUBLIC_` value is baked in at build. Any preview built from now on gets the new flow.

## After #577 merged (29 Nov 2026)

- **Merged by the owner (PROVEN):** #577 (f234a59f). `case-workspace` was fast-forwarded and equals f234a59f (PROVEN).
- **#578's red checks on b98dde14 were not code failures (PROVEN, job logs).** They were the summary steps of the runs cancelled on 28 Nov: "shards: cancelled" for ask-once and browser-regression, and "No run records found" for totals.
- **#578 has main merged in (0debe4ee).** It used #577's old head, cf8c4509, as the merge base, because a plain merge gave 11 false conflicts. No file conflicted, and the tree equals `merge-tree --merge-base` (PROVEN).
- **#578's local checks (PROVEN):** tsc (34 s) and all 107 changed-file suites (437 s) pass.
- **A trap worth knowing:** 13 suites need the Supabase address in the environment. Run locally without it, they fail at once with "supabaseUrl is required", on main too. `tsx` does not read `.env.local`, so those runs need it loaded first. CI sets it.
- **#578's CI: 37 of 37 passed on 0debe4ee (PROVEN)**, question-logs (after) on its re-run. Ready for the owner to merge.
- **#578's question-logs (after) failed (10:27). #578 did not cause it (PROVEN).** The identical failure, question 31, `event-candidate @ /builder?step=results` naming no fact (`dateInOwnSentence`), happened on #577's 4c34df2d without #578's code.
  - **Cause, a race (PROVEN by records and code):** EventCandidateSurface sits below the results step and fetches its candidates after it mounts. The harness logs the page when it is ready. The passing run 46269485600 logged 31 questions with no event-candidate; this run logged it.
  - The failed job is re-run once its workflow finishes.
- **Owner decision, open:** whenever the surface wins that race, the event question "What kind of step was this?" shows on the results step of the new flow with no fact the record keeps. Should it show there, and under which fact? Until decided, question-logs can fail on any PR whose story has a dated sentence (NOT PROVEN how often).

## After #576 and #579 merged (29 Nov 2026)

- **Merged by the owner (PROVEN):** #576 (02fead23) and #579 (fad2f85a). `case-workspace` was fast-forwarded and equals main, fad2f85a (PROVEN).
- **#577 has main merged in (b2885ac3).**
  - CaseFilePanel.tsx and storyLines.ts take main's copy, which differs from #577 only by #579's `caseFileKindWords` (PROVEN, diff).
  - The journeys spec keeps #577's own line (`g.what === "Outcome"`), because main still had the older line.
  - SITE_MAP.md was regenerated.
- **#577's local checks (PROVEN):** the CI workflow's only change from main is #577's added step, and all 24 workflows parse. tsc (35 s), test:site-map (4 s), test:acceptance-rules (2 s), test:sc-results-every-kind (3 s), test:sc-results (3 s) and test:ci-local (1 s) pass. GitHub says it can merge, and its CI is green, 37 of 37 (09:56) (PROVEN).
- **#578:** held until #577 merges.

## After the owner's merges (28 Nov 2026, evening)

- **Merged by the owner (PROVEN, `gh pr view`):** #573 (e6d5127a), #574 (468e33d5) and #575 (5aeb26dd).
- **`case-workspace` fast-forwarded:** it equals main, 5aeb26dd (PROVEN).
- **#576 has main merged in (bc71e24e).** The conflicts came from #575's squash. For scResults.ts, verifyScResults.ts and FormsStep.tsx, main held exactly #575's head copy, which #576 already had, so #576's version stood. SITE_MAP.md was merged three ways and regenerated.
- **#576's local checks (PROVEN):** tsc (36 s), test:site-map (4 s), test:browser-shards (24 s), test:sc-results (4 s) and test:sc-flow-core (3 s) all pass.
- **#576 in CI:** green, 37 of 37 checks passed on bc71e24e (01:02, 29 Nov) (PROVEN). Ready for the owner to merge.
- **#579 conflicts with main since the merges (PROVEN, `git merge-tree`):** in storyLines.ts and CaseFilePanel.tsx, where #575 added `heldExtraLines` beside #579's `caseFileKindWords`, and in SITE_MAP.md's generated part. It is resolved locally in fa91a40d, keeping both functions. On the result, tsc (45 s), test:site-map and test:case-file pass, and no conflict markers remain (PROVEN). The push was held until #576 went green, then made at 01:03 (fa91a40d). Its Chrome run should be done after that push, on the new preview.
- **Next:** #577 after #576 merges, then #578 after #577.

## Runner queue order (owner, 28 Nov 2026, 23:00)

- **Running now:** #574 first, then #573 and #575. #579 keeps running.
- **Held:** #576, #577 and #578. Their waiting runs were cancelled at 23:00 (PROVEN: `gh run cancel` accepted on every run). They stack on #575 and would restart after it merges anyway.
- **#573 and #575:** their waiting runs were cancelled too, so that #574 gets runners first. They were re-run from 19:16, once #574's runs had started (PROVEN).
- **Runs that stayed "queued":** some cancelled runs that never got a runner still show as "queued". GitHub's force-cancel was refused by this session's permission check. Whether they cost runner time when they start is NOT PROVEN; they should stop on pickup.
- **The red "ask-once" on #575 (19:44) is not a code failure (PROVEN).** It is the summary step of the run I cancelled. Its log reads `shards: cancelled`, then `test "cancelled" = "success"`, then exit code 1. That run was re-run (attempt 2), and every held #573 and #575 run has now been re-run (PROVEN: `gh run rerun` accepted each one).
- **#575's browser-regression (2) failed (20:31): #575 caused it, fixed in e450d0ed.** Two tests looked for the stored name with " -- ", which #575 now draws as a dash on screen (PROVEN, CI's received text). The specs compare the drawn name; story-pack's kind lookup was fixed too. CI passed on e450d0ed, 35 of 35 (PROVEN, 21:44). The runs on the old head were cancelled. Details are in the PR comment.
- **After #575 merges:** merge main into #576 and re-trigger it. Then #577 after #576 merges, and #578 after #577.

## Merge order, CI, and what can go ahead of #573 (read 28 Nov 2026 evening; PROVEN at the time read)

Checked for each PR: does it contain any of #573's commits; does it merge cleanly into main now; does it still merge cleanly
after #573 (`git merge-tree`). Neither #573 nor any other PR changes a file the other needs, except `SITE_MAP.md`, whose
generated part stays current in every order tried (main + #575 + #573 both ways, + #579, + #574: `test:site-map` passes). PROVEN.

| PR | What | Head | CI | Ahead of #573? |
|---|---|---|---|---|
| #573 | names read whole | e6d5127a on main | **merged** (owner) | — |
| #575 | the remaining failing rows, and the checkbox fix | 5aeb26dd on main | **merged** (owner) | — |
| #574 | proposal: faster CI (conflicted with main too; fixed in 5bb557ce) | 468e33d5 on main | **merged** (owner) | — |
| #576 | the person being sued: defence view and Form 9A | 02fead23 on main | **merged** (owner) | — |
| #577 | acceptance rules and the every-kind check | f234a59f on main | **merged** (owner) | — |
| #578 | decisions (4) and (5), the s. 4 statement | 3f94a643 on main | **merged** (owner) | — |
| #579 | live case page: the confirmed kind's name (from main) | fad2f85a on main | **merged** (owner) | — |
| #580 | no event question on the new flow's results step (owner decision (a)) | c7fcb1ed | CI running | its preview is the staging Chrome run |

None is green yet: every run restarted after the pushes, and runs queue behind each other until #574's cancelling is merged.
Whatever turns green can merge in this order: #575, #576, #577, #578 (each contains the one before); #573, #574 and #579 at any
point.

**#575 question-logs (after):** re-run of the same commit **passed** (before and after, PROVEN). The failing commit cannot reach the
old results page (PROVEN, `git diff`). Why the event-date question appeared that once: NOT PROVEN.

**#576 story-pack (2) and (3), first 30 lines (PROVEN, job logs):** 33 of 35 and 25 failed, every one:

```
  1) tests/browser/story-pack.spec.ts:569:9 › civil-construction (review)
    Error: locator.check: Clicking the checkbox did not change its state
    Call log:
      - waiting for getByTestId('acknowledgement-checkbox')
        - locator resolved to <input type="checkbox" class="mt-1 h-5 w-5" data-testid="acknowledgement-checkbox"/>
      - attempting click action
        - waiting for element to be visible, enabled and stable
        - element is visible, enabled and stable
        - scrolling into view if needed
        - done scrolling
        - performing click action
        - click action done
        - waiting for scheduled navigations to finish
        - navigations have finished
       at harness/builderGate.ts:68
      66 |   await expect(province.or(acknowledgement).or(situation)).toBeVisible({ timeout: 60_000 });
      67 |   if (await acknowledgement.isVisible()) {
    > 68 |     await acknowledgement.check();
      69 |     await page.getByTestId("acknowledgement-continue").click();
      70 |   }
        at openBuilder (tests/browser/harness/builderGate.ts:68:27)
        at tests/browser/story-pack.spec.ts:602:9
```

Cause: **mine, in #575** (its own story-pack on 2a50820a failed too, PROVEN). The quiet "saved" line's click listener ran on every
builder page, switch off included, and set state in the capture phase, before the first-use checkbox changed. Fixed in d25d20b1:
its own component, set after the press, nothing listening with the switch off. **PROVEN:** the same story-pack test failed on
93373026 with the same error and passed on d25d20b1 (local, staging, 130 s and 127 s).

## The owner's four decisions (28 Nov, second set)

1. The stored s. 4 statement, with its source, on the generic served view; in the review packet as draft (needs review). Its
   verification record re-checks the three quotes in the vendored Act. PROVEN (`test:sc-results` 10, `test:catalogue-verified`). #578.
2. Rules: "null and void", "an undefined time" pass; "s. 18(15)" no longer splits. No saved-screen row changed; the every-kind
   check's known list is empty; real repeats still fail. PROVEN. #577.
3. The case page names the confirmed kind; nothing changes without one. PROVEN (`test:case-file`, red on the old naming). #579.
   Local case-page browser specs: 57 of 57 passed (40 min, PROVEN). Ready for one Chrome run on its preview once its CI is green: NOT PROVEN yet.
4. Official form box names are not questions; a repeated site question on a form screen still fails. Exactly the box-name row
   changed on the three runs that had it. PROVEN. #577.

## The owner's seven decisions (28 Nov)

1. Each statement keeps its source: rule (f) changed (#577); my citation stripping taken out of #575. **The 41 kinds: 4 still fail**, all ordinary words misread ("null and void" twice, "an undefined time", a shared clause split at "s. 18(15)"); 0 for the person being sued. PROVEN.
2. The 3 rows: rules changed (#577). Re-count on the saved screens changes exactly those 3. PROVEN.
3. Kinds confirmed in stories 4, 5, 8, 8b, 9 (and Yes on Understood in 1, 3, 7); 2 and 6 stay "I'm not sure". `test:sc-results-every-kind` in CI, 196 kinds, both sides. PROVEN offline; the browser round is NOT PROVEN yet.
4. Two-year line hidden for the person being sued: done on the branch, PROVEN by check. The card shows the Defence deadline ("the last day for this is Monday 30 November 2026"): PROVEN in the browser. **The limitation defence: the check FAILED.** 172 of 196 kinds use the generic served view, which holds no limitation text; 17 of the 18 views that hold it draw it; the 18th waits on a question no screen asks. PROVEN.
5. Form 10A: asked once on the Forms step, offered only on yes; "not covered yet" gone. PROVEN by check; browser NOT PROVEN yet. The map had no on-screen "needs review" notice (only the PR title said it), so one is added.
6. #576 opened after the replay. DONE.
7. This table. DONE.

## Failing rows (ten stories, switch on)

| Build | Failing rows | Label |
|---|---|---|
| `feat/sc-results` f9833c7b | 121 of 1,203 | PROVEN |
| `fix/sc-repeats` 2a50820a (#575) | **3 of 1,201** | PROVEN |

The 3 left: story 5 "any part of this claim you accept you owe?" counted as asking the amount; stories 5 and 6, the claim's
issue date counted as asking again when it happened. Both look like the rules misreading a question; only the owner changes them.

**What the 3 does not show.** 8 of the 11 runs show no catalogue blocks on the results step (the script answers "I'm not
sure" to the kind). With a kind confirmed, **41 of 196 kinds would still fail** rule (c) or (f) there, nearly all one section
cited by two or three different statements. Not stripped: each statement needs its source. PROVEN (same rules, offline).

**Step 3, the defendant side. PROVEN:** on the results step all 196 kinds drew the same blocks for the person being sued as
for the person suing; 178 have a defence view (`intake/roleView.ts`) the step bypassed. Switch off on the live site, so no
live user saw it. Fixed at the owner, red first (`test:sc-results` 8). In the browser: NOT PROVEN until the run finishes.

**My miss:** #575's first commit failed `test:one-decider` (a second story reader); my suite picker did not choose it. Fixed
in 0ee457d0; the picker now also runs the repository-wide guards.

| Test group | Result | Time |
|---|---|---|
| Ten stories, 4 side by side, real AI once (11 calls) | 3 failing rows | 234 s (one at a time: 556 s) |
| Build | done | 149 s |
| #575: 115 suites, then 38 guards | all pass but 3 guards not caused by it (needs a build; 90 s cap; fails on main on Windows too) | 558 s + 273 s |
| #575 typecheck | exit 0 | 63 s |
| Defendant fix: 8 suites, typecheck | pass (one-decider after the fix) | 36 s + 73 s |

## Merged today

#571 (name reader speed, 48323508) and #570 (acceptance script, fd38899f). `case-workspace` fast-forwarded to fd38899f. PROVEN.

## Open PRs and their CI checks (read 28 Nov 2026 with `gh pr checks`)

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
- **Open PRs from today:** #572, #573, #574.
- **#572** includes a security-gate change: the stage-answer route needs no saved AI analysis for Small Claims when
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


**Local replays degraded (30 Nov, evening; PROVEN by a control run):** a replay of the (v) branch c790b96d, clean an hour earlier (644 s, 1,621 rows), took 1,044 s with 1,488 rows and a story that never finished; two runs of #602 took 19 min or more with a different story timing out each time. The cause is the local stack, not the code. Counts from here come from each PR's own CI replay (courtsimplified-acceptance-replay.yml), which matched the local counts where both exist (#592 54, #594 48).

**CI replay counts so far (PROVEN):** #592 54, #593 56, #594 48, #596 56, all of 1,647 (1,687 for #594). The others are queued.


## The owner's decisions of 30 Nov 2026 (evening), and where each is

| # | Decision | Where |
|---|---|---|
| 1 | No prompt caching; the kind-list cost stays (about $0.0076 a reading) | nothing to do |
| 2 | The person being sued is never asked the claim amount, nor asked to confirm it on Understood (confirmed 1 Dec) | #600: a5dc9afc (not asked on Questions) and aad24e9f (Understood shows it as read, no Yes/No, outside "Yes, all"; Review lists it with Change). Red first: test:sc-flow-core check 25, 196 kinds x both sides, 3 of 5 failing before, all passing after (PROVEN). Same rule shows "wants" as read for the person being sued (registry). |
| 3 | A story's gist is never shown as "exact words" | the site already follows it (story 7: "What was said, and who saw or heard it", "From your story"); rule (b) changed in #604 so asking for the exact words passes. Re-scored #594 screens: 45 FAIL, (b) 0 (PROVEN) |
| 4 | A person suing who picks a defence-type kind sees it in their own side's words | to do, a new PR once the queue drains (cause 13) |
| 5 | Parties from two tabs: a notice, never a silent overwrite | to do, after causes 11 and 12 (cause 14) |
| 6 | Words typed on the Questions page: saved as a draft, same privacy rules as the case record | to do, a new PR once the queue drains (cause 15) |
| 7 | Civil form maps: a known gap for the Civil stage, listed, not built | listed here: no civil form has a map (test:forms-invariants: 9 maps, civil 0) |

**Merge order:** #596 before #600 (its known list names cause 9; I merge main into #600 and delete the entry after #596 is in).
