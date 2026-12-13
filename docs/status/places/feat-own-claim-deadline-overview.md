# Places: feat/own-claim-deadline-overview

Round of 10 Dec 2026, Part 3.7 (first of three PRs): "Either answer leads to the existing own-claim step (ownClaimStep.ts, Form 10A, r. 10.01(2)) with its deadline counted from the defence filed date (T2: Dec 22 2026), shown on the Overview and the Timeline."

**The fact:** the last day to issue the person being sued's own claim (Form 10A) without the court's leave: 20 days after the day the defence was filed (O. Reg. 258/98, r. 10.01 (2) (a)), counted by the deadline engine from the stage map's deadline `deadline:issue-defendants-claim-20-days` on stage `defendant:considering-defendants-claim` (stageMap.ts:1935). Shown only after the person's yes to their own claim (scResults.ts `ownClaimOf`).

**Rule text (docs/sources/corpus/oreg-258-98-small-claims-rules.txt:1420-1431, quoted):** "10.01 (1) A defendant may make a claim, (a) against the plaintiff; (b) against any other person, (i) arising out of the transaction or occurrence relied upon by the plaintiff, or (ii) related to the plaintiff's claim; or (c) against the plaintiff and against another person in accordance with clause (b)." "(2) The defendant's claim shall be in Form 10A and may be issued, (a) within 20 days after the day on which the defence is filed; or (b) after the time described in clause (a) but before trial or default judgment, with leave of the court." The library already holds (1) (caseEventTypes.ts:145, claimTypes.ts:428) and (2) (the stage map's deadline rule). Nothing new is worded here.

## Every place

Worked out (1 owner):
- src/lib/case-system/results/ownClaimStep.ts:67-95 `ownClaimStep`: counts the deadline once (`computedDeadlinesFor` over the case file's dates, `withCaseFileDates`, so an unconfirmed story day counts nothing, check 21). It now also returns the engine's entry (`deadline.computed`) and the stage's limit (`deadline.limit`), so no page counts it again.

Shown (before this change, 1 of 4):
- app/builder/_flow/ResultsBlocks.tsx:47-63, the results step's own-claim card (`own-claim-deadline`): shown.
- The Overview, app/cases/[id]/page.tsx:226 → app/cases/_components/CaseFactsPanel.tsx:27 `caseDeadlines`: NOT shown (counts only the case step's own deadlines, stepDeadlines.ts:61).
- The case file page, app/cases/[id]/case-file/page.tsx:118 `caseDeadlines`: NOT shown.
- The Timeline, app/api/workspace/organisation/route.ts:396 `caseTimelineDeadlines` → CaseTimeline: NOT shown (stepDeadlines.ts:85-98).

After this change:
- src/lib/case-system/caseFile/stepDeadlines.ts NEW `caseDeadlinesShown(master, courtPath, stepId)`: the step's deadlines (`caseDeadlines`, unchanged) plus the own claim's from `ownClaimStep`. CaseFactsPanel.tsx:27 (Overview) and case-file/page.tsx:118 read it.
- stepDeadlines.ts `caseTimelineDeadlines`: adds the own claim's engine entry and limit, so the Timeline lists it with its rule and standing (route unchanged).
- Not added when the case's own step already counts the same 20 days: `defendant:defence-filed`'s deadline `deadline:issue-defendants-claim-20-days:defence-filed` (stageMap.ts:1880), so one day is never listed twice.
- `caseDeadlines` itself is NOT changed: app/cases/[id]/forms/page.tsx:48 passes it to `stageAfterTimeRanOut`, which moves the case's step when the step's own time runs out. Another step's deadline must not move it.

Courts: Small Claims only (Form 10A, r. 10.01). Civil and Family have no own-claim step here.

Checks:
- verifyScResultsEveryKind.ts, new section "the own claim's deadline on the Overview, the case file page and the Timeline" (`test:sc-results-every-kind`):
  - after a yes with the defence filed 2026-12-02, the Overview and case file list 2026-12-22, the day the results card counts;
  - the Timeline lists it once, with the limit (rule) it was counted from;
  - nothing is listed before a yes, after a no, without a defence day, or for the person suing;
  - it is never listed twice at `defendant:defence-filed`;
  - `caseDeadlines` stays the step's alone;
  - both pages read `caseDeadlinesShown`.
- Sabotage proofs, each failed the section and was restored: the double-count skip removed (two entries at defence-filed); `caseDeadlinesShown` returns the step's only; the Timeline does not add it.
- verifyOneDeadlineSource.ts (`test:one-deadline-source`) pinned the function name `caseDeadlines` on the two pages. It now asserts the property: both pages read stepDeadlines.ts's `caseDeadlinesShown`, and the Timeline's counted deadlines equal what those pages list.
- An unconfirmed story day counts nothing here: ownClaimStep counts from `withCaseFileDates`, which holds a story day only after Confirm (verifyReadingStated section 24, #781).
- SITE_MAP.md: the Case file and Timeline rows name `caseDeadlinesShown`.

Review (second agent, no blocker), fixed in this PR:
- A defence day typed on the step page (the case's position) was counted by the step's deadlines and not by the own claim's, so one case could show Dec 29 at one step and Dec 22 at another. The pages now count the own claim's limit (`ownClaimStep`'s `deadline.limit`) from `caseDateAnswers`, the days every deadline on those pages counts from. Two new checks (a day typed only on the step page; different days in the builder and on the step page) and a sabotage proof.
- The "never twice at defendant:defence-filed" check asserted `<= 1`. It now asserts exactly one entry, the step's own `:defence-filed` one.

Found, not fixed (reported to the owner):
- The builder's results card (`ownClaimStep`) still counts from the case file alone. A defence day typed only on the step page is not a case-file fact: `positionFactWrites` writes `defenceFiledDate`, but `applyFactRecords` (caseFile.ts:1107) keeps slots only. Passing the step page's dates into the card would read them outside the case file, which `test:case-file-guard` forbids (its allowed list only shrinks). The fix is to make the defence-filed day a case-file slot, which is its own PR. Until then, the card can differ from the pages only when the day was typed on the step page and not given in the builder.
- A passed own-claim deadline on the Overview or case file page shows "That date has already passed." without the leave qualifier the results card adds. The step's own sibling deadline behaves the same way today.
- The case file page matches a deadline's standing by date, not id (case-file/page.tsx:185). This predates the PR.

## Owner

ownClaimStep.ts counts the own claim's deadline; stepDeadlines.ts is the one place pages get deadlines from, and now adds it there.

## How searched

- `grep -rn "ownClaimStep|OWN_CLAIM_STEP|issue-defendants-claim"` over app/ and src/: the results card, the stage map's two deadlines (stageMap.ts:1880, :1935).
- `grep -rn "caseDeadlines(|caseTimelineDeadlines(|countedStepDeadlines("` over app/, src/, scripts/: CaseFactsPanel, the case file page, the forms page (step logic), the organisation route, verifyCasePosition, verifyCharterRetest.
- `grep -rn "own-claim-deadline|OWN_CLAIM_DEADLINE"` over app/: the results card only.
