# Places list: fix/count-my-deadline-everywhere

## The fact

"Count my deadline" beside a counted deadline (R97, owner 29 Dec 2026: "after \"Open this step\", the deadline and \"Count
my deadline\" still show on Overview, Timeline and Case file"). reg6 (31 Dec 2026): the Overview has it (035, the next-step
card's button); the Timeline (036) and the Case file tab (045) show the deadline with no "Count my deadline". The button is
the next-step card's dates box (StageAnswerPanel), which only the case page draws. Now: on a case tab with no card, the one
deadline line (CountedFrom.tsx CountedDeadline, new `countHref`) draws a link in the button's own words to that box on the
case page (`/cases/<id>#work-out-your-dates`; the case page scrolls to a hash once its card has drawn,
app/cases/[id]/page.tsx:225). Never printed (`print:hidden`). No new wording: the button's words, moved to flowCopy.ts
COUNT_MY_DEADLINE (text by id), used by the button and the link.

## Every place

Drawn:
- app/_components/CountedFrom.tsx CountedDeadline: CHANGED (optional `countHref` link; DATES_BOX_ID and countMyDeadlineHref,
  the one id and the one href).
- app/builder/_components/StageAnswerPanel.tsx: the button's words from COUNT_MY_DEADLINE; the box's id from DATES_BOX_ID.
- app/builder/page.tsx:2408 (the responding draft note's link to the box): DATES_BOX_ID.
- app/cases/_components/CaseWorkspace.tsx TimelineView and DeadlinesView (the Timeline tab, both lists): pass countHref.
- app/cases/[id]/case-file/page.tsx:208 (Case file tab): passes countHref (hidden when printed).
- app/cases/_components/CaseFilePanel.tsx:95 (the case page's "What we have so far" row): unchanged, `lineOnCard`, with its
  "See your next step" link: the case page has the card and its button (no sentence twice on a screen).
- app/dashboard/page.tsx:130 (the dashboard reminder): unchanged (not one of the three pages the owner named).

Words: src/lib/case-system/copy/flowCopy.ts COUNT_MY_DEADLINE (new id for existing words).
Stored: nothing.

## How searched

- `grep -rn "Count my deadline" app src`: only StageAnswerPanel.tsx:2428 (the button) before; only flowCopy.ts after.
- `grep -rn "work-out-your-dates" app src scripts`: StageAnswerPanel.tsx (the box), builder/page.tsx (a link).
- `grep -rn "<CountedDeadline\|DeadlineLine" app`: CaseFilePanel, case-file page, CaseWorkspace (two), StageAnswerPanel
  (two), dashboard.
- reg6 screen texts 035, 036, 045 (S3).
- New check test:one-deadline-source 4H (fails on the tabs without the link).

## Owner

The one deadline line: app/_components/CountedFrom.tsx. The button: StageAnswerPanel.tsx. The words: flowCopy.ts.
