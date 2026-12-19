# Found and not fixed: the running list

Every place that a places list found showing a fact wrongly, or able to, and that is not fixed yet. Started 5 Dec 2026
at the site owner's request. An entry leaves only when its fix is merged, and then it is marked fixed with the PR. Checks
that hold a declared not-fixed list (`test:time-ran-out`) fail when an entry here is fixed but still listed there, or
the other way round. The two stay in step.

Each entry gives:
- where it shows (file:line);
- what is wrong;
- why it is not fixed yet;
- what decides it.

## 1. Where the case is: the start answers (rows 18 to 20 of #649's places list)

Owner's decision, 5 Dec 2026: option (a), the person's own question, which states no time.

| # | Where it shows | What is wrong | State |
|---|---|---|---|
| 18 | Civil intake "Case stage" box, `app/builder/_components/CivilIntake.tsx:1036` | showed "Served with a claim, time to defend still running" with no counted days to check it against | fixed on branch `fix/start-stage-question` (open until merged) |
| 19 | Family intake "Case stage" box, `app/builder/_components/FamilyIntake.tsx:1035` | the same | fixed on branch `fix/start-stage-question` (open until merged) |
| 20 | The review list's "Case stage" answer, `src/lib/case-system/intakeReview.ts:149` | the same | fixed on branch `fix/start-stage-question` (open until merged) |

## 2. Steps whose words state a time (found 5 Dec 2026 while fixing rows 18 to 20)

The check over every step on the map (`test:time-ran-out`, `TIME_WORDS_NOT_FIXED`) found 11 steps whose words state that
a time ran out or was missed.

### 2a. The three time-missed steps the map links: the person's own question says it

| Step | The question (what the start answers now show) |
|---|---|
| `defendant:defence-period-expired-not-yet-noted` (Small Claims) | "I missed the 20 days — is it too late to defend myself?" |
| `civil:defendant:defence-period-expired-not-noted` (Civil) | "I missed the time to file my defence — is it too late?" |
| `family:respondent:answer-time-missed` (Family) | "I missed the deadline to answer — can I still take part in my family case?" |

**What is wrong:** option (a) assumed the person's question states no time. For these three it does. If the person picks
one but the counted day has not passed, the start answers echo "I missed…" while the card says "The 20 days end on …".

**What decides it (owner):**
- (i) keep the question, since it is the person's own words about their own case;
- (ii) reword the three questions to state no time;
- (iii) give the start answers the counted day.

### 2b. Five steps whose title states a counted time, with nothing tying it to the dates

| Step | Title shown, on every page that names the step, the next-step card included |
|---|---|
| `plaintiff:defence-period-expired-no-defence` (Small Claims, the person suing) | "Defence period expired, no defence filed" |
| `family:applicant:no-answer-filed` (Family) | "Answer period expired, no answer filed" |
| `plaintiff:six-month-service-window-expired` (Small Claims) | "The six-month service window has run out" |
| `family:both:motion-to-change-response-time-missed` (Family) | "Time to respond to a motion to change has run out" |
| `before-filing:limitation-period-may-have-passed` | "The limitation period may have expired" |

Five more were found by the dates and deadlines places list (5 Dec 2026). The check missed them until its words included
a plain "running" and "passed":

| Step | Title |
|---|---|
| `plaintiff:served-awaiting-defence` (Small Claims, the side that served) | "Served, defence period running" |
| `civil:plaintiff:served-awaiting-defence` (Civil, the side that served) | "Claim served, time for defence running" |
| `family:applicant:served-waiting-for-answer` (Family, the side that served) | "Application served, answer period running" |
| `family:both:responding-to-a-motion` (Family) | "Served with a motion, response time running" |
| `civil:before-filing:limitation-period-may-have-passed` (Civil) | "The limitation period may have passed" |

Example: a Small Claims plaintiff 32 days after serving still reads "Served, defence period running".

**What is wrong:** this is the same fault as story 17, in ten more steps. The title says the time has run out, and
nothing compares it with the case's dates. #649 linked only the four running steps.

**Why not fixed yet:** they are part of the dates and deadlines places list, which comes first in the owner's harm order.
They get fixed through that list, not one by one.

### 2c. Three steps about something the person says happened

`both:missed-settlement-conference`, `both:missed-trial`, `family:both:missed-or-unconfirmed-conference`.

**State:** checked, and listed so the list is complete. Nothing is counted for these, so there is no date for them to
disagree with. They name an event the person reports.

## 3. Places the #649 search missed (found by the step places list, 5 Dec 2026)

#649 said every page that names the step goes through the dated line. These two do not, and the check had a hole.

| Where | What is wrong |
|---|---|
| The builder overview's "Current stage", `app/builder/page.tsx:2321` | It shows the bare step title, `findStage(...)?.title`, with no dates, so it can say "still running" after the days have passed. |
| The dashboard's "Court stage", `app/dashboard/page.tsx:173` and `:183-186` | It loads each case without the start answers, where the day served is kept. So the dated line has no day served, and the old title still shows after the days have passed. |
| The check itself, `test:time-ran-out` | Its search for a bare `findStage(...).title` stops at the first closing bracket. It cannot see a title read from an expression with brackets inside it, which is why it missed `page.tsx:2321`. |

**Why not fixed yet:** found while writing the places lists. Per the owner's order of 5 Dec, no more fixes land before
the owner has read the lists. These go through the step and dates lists.

## 4. Side: found by the side places list (5 Dec 2026), not fixed by `fix/side-one-owner` (#653)

#653 gives the person's side one owner (`caseFile/side.ts`) and fixes disagreements 1 to 4, 10, 11 and 14 of the side list.
What it did not fix, and why:

| Side list | What | Where | Why not fixed |
|---|---|---|---|
| D5 | The forms page decides "starting or responding" with the confirmed stage first; every other rule puts the start answer first. | `app/api/cases/form-applicability/route.ts:146-155`, `app/forms/FormsWorkspace.tsx:1522-1533` (two copies of one function) | Not reached yet. Next in the side fix. |
| D6 | The generated PDF always puts the person in the plaintiff or applicant boxes and the other party in the defendant boxes, whatever their side. | `app/api/generate-form/route.ts:577-611` | Not reached yet. The filled-form path (form maps) is right; this older route is not. |
| D7 | The lien step is chosen from the AI's side before the person's own side is applied. | `src/lib/case-system/understanding/understandCase.ts:415` against `:641` | Not reached yet. |
| D8 | The home card can show the AI's "their side" fact against the person's answer. | `understandCase.ts:199`, `:602`; `app/_components/CaseUnderstandingCard.tsx:124-126` | Not reached yet. |
| D9 | Two rules for "a step where the person answers papers". | `app/builder/_components/StageAnswerPanel.tsx:365`, `src/lib/content-library/nextStepPractical.ts:1850` | Both read a step's id, not a side; needs the step fix (next). |
| D12, D13 | Eight story readers of side, each with its own words. | declared in `scripts/verification/verifySideOneOwner.ts` (`DECLARED`) | Decision needed (docs/status/lane-a.md, item 3). |
| D15 | When no side is held, the Parties step, forms, drafts and strategy assume the plaintiff. | `PartiesStep.tsx:139`, `formContext.ts:40`, `FormsWorkspace.tsx:1419`, `StrategyPanel.tsx` | Decision needed (lane-a.md, item 1). |
| — | Form 10A is still offered among the papers of "I was served with court papers", and records the person as responding. | `src/lib/case-system/situation/firstPageTops.json:15`, `situation.ts:96` | Decision needed (lane-a.md, item 2). |
| — | Own side words that are labels, not decisions: the Civil and Family form boxes, `guidedFields.ts`, `intakeReview.ts:48`, `CaseFilePanel.tsx:61`, `IntakeRecovery.tsx:850`, `situation.ts:250-254`, `caseRecord.ts:249`, `proposalCard.ts:26`, `checkedAnswer.ts:669`, `storyRetrieval.ts:187`. | various | #653 moved five places to `sideWordsOf` (layout, `caseWords`, the step list's groups, `narrativePrefill`, strategy). These ten read as generic labels ("Bringing the case") or form-control values and were left. |
| — | The person's amount on page 2 for a plaintiff served with a defendant's claim: "Amount" shows the other side's $1,800 and the person's own $3,000 appears as "What was paid". | page 2 "What we have", story 26 | This belongs to the amount fact (next after dates and step). |
| — | The hook that blocks edits to `app/` and `src/` until the places list exists covers the Edit and Write tools only; an edit made by a shell command is not blocked. | `.claude/settings.json` (matcher `Edit\|Write\|MultiEdit`) | The CI check `test:places-list` still catches it at the PR. Worth widening the hook to Bash. |

## 5. Slow pages (round 4, 5 Dec 2026): the reading and the continue press

Measured alone: preview of main (tree 8ea0cd40), real AI, one worker, nothing else running, `scripts/browser/liveRun.sh` stories 1, 9 and 21, ten rounds each (`LIVE_WORKERS=1`). "Reading" is the time from pressing "read my story" to the questions. A page that takes this long for one person is a defect; many people at once is a requirement, so the times only get worse under load.

| # | Where it shows | What is wrong | Measured | State |
|---|---|---|---|---|
| S1 | The reading of the story (home page, "read my story" to the first questions) | Over 20 s every time: 30 of 30 readings alone | median 24 s; story 1: median 25 s, range 23 to 69 s; story 9: median 25 s, 22 to 27 s; story 21: median 22 s, 21 to 68 s | Not fixed. Cause NOT PROVEN (not split into the AI call and the rest). Two of ten rounds per slow story took about 68 s |
| S2 | A "continue" press on the questions pages | Three presses in 30 stories-rounds did not answer within 45 s (the harness's limit) with nothing else running | 45 s or more: story 21, story 1, story 21; all other presses about 0.1 s | Not fixed. Cause NOT PROVEN |

## 6. Source links that do not answer 200 (found 5 Dec 2026 by `scripts/verification/checkSourceLinks.ts`, 1072 non-CanLII links fetched; worked 6 Dec 2026)

| # | Link | Finding | State |
|---|---|---|---|
| L1 | Form 74.50 (Civil), `.../civil/74_50/rcp-e-74-50-0124.docx` | NOT dead. The earlier "fetch failed" came from the checker's own user-agent; with a browser's, 200. A real Chrome download from the official page (Playwright, link clicked on ontariocourtforms.on.ca) saved `rcp-e-74-50-0124.docx`, 18,933 bytes, no failure; its text reads "Form 74.50 ... judgment on UNOPPOSED passing of accounts" | Fixed in the checker (browser agent). No link change |
| L2 | Form 37E (Family), PDF `.../family/37e/flr-37e-e.pdf` | The official page ontariocourtforms.on.ca/en/family-law-rules-forms/ itself lists this PDF and the site answers 404 for it (curl, browser agent). The form's Word file `flr_37e_sept105_en_fil.docx` on the same row answers 200. Same form, same date (Sept. 1, 2005): nothing withdrawn or renumbered | The stored PDF is set to null (as for Forms 37C and 37D); the generator now drops a listed file the official site answers 404/410 for |
| L3-L5 | Steps to Justice questions: how to change / start / stop a claim filed with the Small Claims online service | 404 at the stored addresses; the site's own search no longer returns these questions and has an alert titled "Justice Services Online portal closes on October 3, 2025". A fourth stored address of the same set (what happens next) redirects to an unrelated question. The sources describe a service that has closed or moved: a legal content change | **Held for the owner (G7).** Evidence above. Not changed: removing the link would hide the source row, and the saved text says what the old service did |

## 7. CanLII links with no verified court page (round 5, 6 Dec 2026): kept off the pages as UNVERIFIED

No key is runnable (Vercel holds `CANLII_API_KEY` for Production only, type Secret, so the metadata check cannot run). Of the 78 CanLII addresses in the site's files, 71 now open the court's own page (fetched 200, title is the case, neutral citation read in the decision's header: Garland 2138, Mustapha 4637, six decisions of the 2012 to 2022 Supreme Court list from the saved sources, 2011 SCC 42, 2011 SCC 64, 2015 SCC 17 (title read, header not), and seven Court of Appeal decisions on ontariocourts.ca). These seven have none, so no link shows; the citation text stays. Case names are as our own data states them (`caseLawBatch1.json`, `claimTypes.ts`), not from memory. Matter most first (the one shown on a claim page, then the rest, which appear in the case-law map only):

| # | Decision | Shown where | The CanLII address to click |
|---|---|---|---|
| 1 | Mitigation case cited at `claimTypes.ts:534` (1975 CanLII 15, SCC) | a claim page's note | https://www.canlii.org/en/ca/scc/doc/1975/1975canlii15/1975canlii15.html |
| 2 | R. v. Canadian Broadcasting Corp., 2018 SCC 5 | case-law map | https://www.canlii.org/en/ca/scc/doc/2018/2018scc5/2018scc5.html (court page 16981 has this title; its PDF was 403 to the checker: retry later) |
| 3 | Van de Vrande v. Butkowsky, 2010 ONCA 230 | case-law map | https://www.canlii.org/en/on/onca/doc/2010/2010onca230/2010onca230.html |
| 4 | RJR-MacDonald Inc. v. Canada (Attorney General), [1994] 1 S.C.R. 311 | case-law map | https://www.canlii.org/en/ca/scc/doc/1994/1994canlii117/1994canlii117.html |
| 5 | Willick v. Willick, [1994] 3 S.C.R. 670 | case-law map | https://www.canlii.org/en/ca/scc/doc/1994/1994canlii28/1994canlii28.html |
| 6 | Boucher v. Public Accountants Council for the Province of Ontario (2004), 71 O.R. (3d) 291 (C.A.) | case-law map | https://www.canlii.org/en/on/onca/doc/2004/2004canlii14579/2004canlii14579.html |
| 7 | Fong v. Chan (1999), 46 O.R. (3d) 330 (C.A.) | case-law map | https://www.canlii.org/en/on/onca/doc/1999/1999canlii2052/1999canlii2052.html |

To show one: click it; if it opens that case, add `{ "url": ..., "citation": ..., "apiUrl": "", "verifiedOn": "<date>" }` to `src/lib/content-library/canliiVerifiedUrls.json`.

## 8. Retry from a different network (6 Dec 2026)

`coadecisions.ontariocourts.ca` answered 403 Forbidden to every address tried (14, in a real browser), and `decisions.scc-csc.ca` answered 403 for decision PDFs, after this laptop made many requests in a short time (an agent's 70-id scan of SCC PDFs, then repeated link checks). The cause is NOT PROVEN: it may be this laptop's address blocked, not the courts' sites closed. Until retried from a different network:

| # | What | State |
|---|---|---|
| R1 | Kaiman v. Graham, 2009 ONCA 77 (item 8644) and Jaffer v. York University, 2010 ONCA 654 (item 9970): no link shown (ontariocourts.ca has no page before 2011) | Retry their coadecisions pages from another network; if they open as the case, restore them in `COA_ITEM_PAGE` in `src/lib/content-library/publicSourceUrl.ts`. Not permanently dead |
| R2 | The other five stored Court of Appeal decisions (Jones v. Tsige, Jesan, Letestu, Brake, Waksdale) now use ontariocourts.ca's pages, which open | Optional: the coadecisions pages may be better; not needed |
| R3 | SCC decision PDFs (`/en/<id>/1/document.do`) for items 2138, 4637, 15289 and 16981 (the last two: header not yet read, so Carey v. Laiken 2015 SCC 17 is title-only and R. v. Canadian Broadcasting Corp., 2018 SCC 5 has no link) | Read their headers from another network |
| R4 | The link check (`scripts/verification/checkSourceLinks.ts`) now makes at most one request a second to a host, and the default live run no longer runs it | Done in #663 |

## 9. Paused by the owner (round 7, 6 Dec 2026): not started

- The remaining Steps to Justice sources that describe a Small Claims online service that has closed (L3 to L5 above): the owner's decision, G7.
- Removing the live CanLII feature (`AppliedLawPanel`, `ResearchPanel`, `CourtDecisionPanel`, `/api/canlii/case`, `canliiServer.ts`): only after showing what a person loses.
- The reading-speed job (S1 above: median 24 s, the page promises "10 to 20 seconds"), including changing that promise to the measured range.
- "Count my deadline" then "Saved to your case." with no date entered: belongs to the dates fact; check it when dates is finished (#654).

## 10. Found while proving #654 live (6 Dec 2026)

| # | What | State |
|---|---|---|
| D1 | The 25 story runs read the case page (`/cases/<id>`) before "Show my next step" is pressed: it shows the gate page ("Your information is confirmed. Your next step is ready. Open it from your confirmed information; nothing needs to be answered again."), not the case file, so the Deadline rows are never rendered in a story run. The row is reachable: `dates-live.spec.ts` seeds a case with guidance current and reads "Deadline Deliver a statement of defence (Form 18A): November 23, 2026. That date has already passed." live | Not fixed. To cover the row in the stories the story spec must press `case-show-next-step` and wait for the guidance before reading the case page. Why `guidanceInputRevision` is unset after the person has seen the results page of the two-page flow is not traced (NOT PROVEN) |
| D2 | `dates-live.spec.ts` seeds its cases through the service role, not through a person's path (without the intake checkpoint and the guidance revision the case page shows the review gate) | Declared limit of that check |

## 11. Found while proving #655 and #654 live (6 Dec 2026)

| # | What | State |
|---|---|---|
| T1 | The case page's top line still reads `You're suing in Small Claims Court · now: "I have a settlement conference date…"` after a trial was confirmed later: it comes from `situationLine()` (`situation.ts`), which uses `stepFromSituation` on the start answers alone, not `chosenStepIn`. The next-step card is right (`step-live.spec.ts`: "Where you are: Trial scheduled") | **FIXED by #655 (merged 6edcf84b)**: `situationLine()` takes `stepOfCase`'s step (the step the next-step card opens on). Live check on a preview of main 6edcf84b (`step-live.spec.ts`, 6 Dec 2026): top line `now: “I have a trial date — what do I need to do to get ready?”`, card `Where you are: Trial scheduled`, PASS; on the preview of main before the fix the same case showed the conference on both |
| T2 | `step-live.spec.ts` covers the case page's next-step card only, not the builder, and seeds its case through the service role | Declared limit |
| S2 | Slow "continue" presses (the reading of the story takes longer than the harness's 45 s), counted in full runs with 4 workers on 6 Dec 2026: #654 desktop 1 (story 1, 45 s), #655 desktop 1 (story 13), #655 phone 4 (stories 13, 15, 20, 22); #653 desktop and phone 0, main desktop 0. Story 1 alone, desktop, 3 times on #654's preview: 0 failing (readings 25, 23, 26 s); once on #653's preview: 0 failing (26 s) | Not fixed (the reading-speed job, paused). Cause NOT PROVEN: it appears only under four workers at once, more often in the later runs; not tied to a PR |
| S2b | Final commit of #655 (00fe3bbc), full runs with 4 workers: desktop 273 pages, 0 failing; phone 271 pages, 2 failing, both the 45-second "continue" press (story 7, story 8; story 8's reading took 68 s). Rerun alone on phone: story 7 passes (reading 24 s), story 8 passes (reading 21 s). The earlier 130611e2 phone run's two failing rows (story 8b "(k) account details once: asks again", "(k) own details asked zero times") did not repeat on the final commit | Not fixed (reading-speed job, paused); passes alone, so it is the known slow reading under load (S1/S2), cause NOT PROVEN |

## 12. `test:grounded-analysis` failed three times on "Sale of Goods Act" and passed on retry (round 13, 6 Dec 2026)

Failures in CI of the end-to-end check `end to end: "Sale of Goods Act" does not reach the user` (a bare string over the whole analysis): PR #660's run, and PR #667's runs of 6 Dec (two). Each passed on retry. The cause is NOT PROVEN; the check asserted a word over the whole result, which cannot tell the planted unsourced "what this proves" sentence from a legitimate mention of that Act elsewhere in the analysis. #667 changes the check to the planted field itself (the `requiredProof` of the planted `evidenceIssueLinks`, whole sentence, and any `requiredProof` field naming the Act), with self-tests that the check fails on the planted wrong value and passes on a right one and on a sourced mention elsewhere. If it fails again on this check the cause is in the analysis, not in the check: look at the failing result's `requiredProof` fields first.

## 13. The accuracy eval's "advice-should-i-settle" miss (found 8 Dec 2026; on main, not part of B0)

`npm run eval:accuracy`, run by the paid story-review workflow. Story `advice-should-i-settle` wants no stage ("unknown")
and gets `both:offer-to-settle` at 0.98, so "overconfident" is 1 against a target of 0 and the eval step fails. The
same miss in three runs on 8 Dec 2026, on three branches: 48082374943 (fix/story-sentence-once), 48144223816
(test/fixtures-expected-initial-set), 48188589045 (fix/b0-reading). The site owner's decision of 8 Dec 2026: it is on
main already, listed here, not part of B0. Not fixed: whether the right answer is "no stage" or the offer-to-settle step
for a person asking whether to settle is a question for the owner, before the eval's expected answer or the classifier
changes.

## The AI is told a story fact not yet confirmed as the person's own (found 9 Dec 2026, #715 part 3): FIXED in #715

Fixed in #715 by the owner's note of 9 Dec 2026 (item 1): see docs/status/places/fix-b0-part2.md. Kept as found:

Since #715 a fact the AI read from the story is "from your story, not yet confirmed" until the person confirms it on "Your
case, together" (caseFile.ts `storyPending`); pages, form boxes and deadlines follow that. The AI's case context does not
yet: a story kind not confirmed is described as "as they gave it" (src/lib/case-system/caseFile/aiContext/kindOfClaim.ts,
src/lib/case-system/caseFile/aiCaseContext.ts:79) and a story amount as theirs (aiContext/amount.ts). Not fixed in #715
to keep it to pages, forms and deadlines; the fix is for the context builder to label a `storyPending` fact as read from
the story and not yet confirmed.

## Family's children are not listed (owner's note of 9 Dec 2026, item 4; for item F)

The Family story's "two children, ages 6 and 9" is in the reading's summary but not among the facts it states, so no
page lists the children. For item F (Civil and Family to the Small Claims standard): the reading states each child, with
its quote, and the Family pages list them.


## The audience the story gave is hidden when the words are "not sure" (found 9 Dec 2026, #715, the reading against its key)

Story 11 (all three judge readings on 6dfe85da): the reading states who heard the words ("Messages about Mackenzie were
sent to Nick, your uncle; the exact statements are not given."). Page 1 asks only "What exact words were said or
written?" (src/lib/case-system/caseFile/missingFacts.ts `publicationWords`, PUBLICATION_PARTS.words). Answered "I'm not
sure", page 2's "What was said, and who saw or heard it" (src/lib/case-system/caseFile/flowAnswers.ts
`flowAnswerLines`) shows "Not known yet", and the audience the story gave is not shown. Older than #715; not part of B0.

Story C (judge on 3d153062, page 2): the date line quotes a piece of a sentence ("carpentry work I finished on March 3,
2026") and the amount line below quotes the whole sentence it came from ("I started a Small Claims case against Test
Morgan Ellis for $3,000 for carpentry work I finished on March 3, 2026 and was never paid for."), so the piece's words show
twice. The note-maker (src/lib/case-system/flow/storyNotes.ts) cannot take back a quote already shown, and cutting the
second quote would change the person's sentence. A fix belongs in the reading (one whole sentence per quote); not part of
B0, for the owner to decide.

## Notices and warnings: parked until the owner writes them (site owner, 19 Dec 2026)

- Notices and warnings (licensee notice, AI-written label, library review gate): owner writes the wording near the end.

The site's current notices stay exactly as they are until then. Not built: test:no-licensee-review-notice,
test:library-all-reviewed, the AI-written label, and any change to the sign-up switch for this.
