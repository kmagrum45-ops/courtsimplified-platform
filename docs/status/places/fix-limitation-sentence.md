# Places: the two-year limitation's presumption sentence (round of 10 Dec 2026, item 1.6)

## The fact

Why the two-year limitation is counted from the day the thing the claim is about happened (Limitations Act, 2002,
s. 5 (2) presumption), and that it starts later only on the s. 4 / s. 5 (1) discovery test, which the person would have
to prove. The site owner's own sentence, approved word for word on 12 Dec 2026 (docs/status/needs-review-wording.md).
The date it counts from is unchanged: the "when it happened / the act" moment (T1: the sale, August 15, 2026), never the
first date in the story (computedDeadline.ts countFromDate: injury-occurred, else act-or-omission).

## Every place

Stored (the words):
- src/lib/case-system/deadlines/deadlineTemplates.ts:279 `presumed-discovery-from-injury`: the one copy of the words. (1)

Worked out (when it applies):
- src/lib/content-library/computedDeadline.ts:160 `countFromDate`: `presumed` when the deadline counts from the day the
  claim was discovered, no discovery day is held, and an injury or act day is. (1)
- src/lib/content-library/computedDeadline.ts:297 `computedDeadlinesFor`: fills the sentence into each entry's
  `presumption`. (1)
- src/lib/case-system/caseFile/stepDeadlines.ts:41 `countedStepDeadlines` (dropped `presumption`; now carries it) and
  :146 `ifRightDeadline` (the "If <day> is right" deadline; now carries it). (2)
- app/api/case/stage-answer/route.ts:182 the next-step card's summary deadlines (dropped `presumption`; now carry it). (1)

Shown:
- src/lib/content-library/stageAnswerView.ts:302 and :412, `computedDeadlineProse`: the full answer's "Your deadline"
  section, once the date is confirmed (already showed the old sentence; now the owner's). (2)
- app/builder/_components/StageAnswerPanel.tsx:648 the next-step card's counted deadline line (confirmed date): now
  followed by the sentence. (1)
- app/builder/_components/StageAnswerPanel.tsx:2056 and :2374 the next-step card's "If <day> is right" line (a story day
  not yet confirmed; T1): now followed by the sentence. (2)
- app/_components/IfRightDeadline.tsx: the one look of the "If … is right" line; `explain` adds the sentence. (1)
- Not given the sentence, by choice (the short line only; the card on the Overview explains it):
  app/cases/[id]/layout.tsx:316 (case header), app/dashboard/page.tsx:138 (dashboard card),
  app/cases/[id]/case-file/page.tsx:201 (case file), app/cases/_components/CaseWorkspace.tsx:392 (Timeline),
  app/_components/IntakeRecovery.tsx:854 (page 1). (5)
- src/lib/case-system/results/scResults.ts:134 `limitationLine`: the Small Claims results step's two-year line for the
  person suing, once the date is confirmed: now the sentence, then the counted date. (1)
- Other counted-deadline lines, not changed: MunicipalNoticeFirst.tsx:124 (the 10-day notice, counted from the injury
  day under its own Act, never under s. 5 (2)); CaseWorkspace.tsx:123 (the Timeline's standing: the date only; the
  Timeline lists each deadline with its rule). (2)

Total: 20 places, 1 owner of the words.

## Owner

The words: deadlineTemplates.ts `presumed-discovery-from-injury`. When they apply: computedDeadline.ts `countFromDate`.
Every page that shows the sentence takes it from the computed entry's `presumption`; none writes it.

## How searched

- `grep -rn "presumed-discovery-from-injury"`, `grep -rn "\.presumption\b"`, `grep -rn "presumes you knew"` over src, app,
  scripts, docs.
- Callers of `computedDeadlinesFor`, `countedStepDeadlines`, `ifRightDeadline`, `IfRightDeadlineLine`,
  `computedDeadlineProse`.
- The words a person sees: "is right, your deadline is", "Limitations Act", "presum".
