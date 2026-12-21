# Places: "Choose another step" grouped by the person's side, then by stage in court order (BIG TEST 1, item 9, Part 5)

## The fact

Site owner, 19 Dec 2026, BIG TEST 1 item 9: ""Choose another step": group by the person's side and stage, in court order;
settlement offers and motions are their own groups." Site owner, 21 Dec 2026, decision 2 (approved names, the court's terms):
first "Your steps" / "The other side's steps" (the existing toggle), then by stage in court order; "Offers to settle" and
"Motions" always their own groups.

- Small Claims: Before you start · Starting a claim · Serving the claim · Defence or default · Settlement conference · Trial ·
  After judgment (collecting or paying) · Offers to settle · Motions.
- Family: Before you start · Starting a case · Serving the documents · Answering the case · Case conference · Settlement
  conference · Trial management conference · Trial · After the order (enforcing or changing it) · Offers to settle · Motions.
- Civil: Before you start · Starting a claim · Serving the claim · Statement of defence or default · Documents and discovery ·
  Mediation · Pre-trial conference · Trial · After judgment (enforcement) · Offers to settle · Motions.

"Build the step-to-stage map from the step map (one place), with a CI check that every step has exactly one stage."

In one line: each step of the step map belongs to exactly one stage group, held in one table; the chooser lists the person's
own steps by stage in court order, then (with the toggle) the other side's. All three courts; both sides.

## Every place

Stored: nothing saved changes (the chosen step is saved as before).

Worked out (before):
- `app/builder/_components/StageAnswerPanel.tsx:163` GROUPS: the chooser's groups by side, per court (its own labels).
- `app/builder/_components/StageAnswerPanel.tsx:186` groupOf: a step's group (side, or "before-filing" by id prefix).
- `app/builder/_components/StageAnswerPanel.tsx:205` orderGroupsForReader: own side first, "both", then "Other situations — ".
- `app/builder/_components/StageAnswerPanel.tsx:1556` options: every step of the court (stagesForPathway) with its group.

Shown:
- `app/builder/_components/StageAnswerPanel.tsx:1995-2016` the "Where is your case?" select, its optgroups (the one chooser:
  page 2's next-step card and every place that draws StageAnswerPanel).
- `app/builder/_components/StageAnswerPanel.tsx:2019` "Show the other side's steps too" (the existing toggle): kept.

No other screen lists steps to choose from (grep below).

## The change

- New `src/lib/case-system/stage-map/stepStages.ts`: the stage groups per court in court order, and STEP_GROUP_OF (every
  step id to its one group); `chooserGroupsOf` (own steps by stage, then the other side's).
- `src/lib/case-system/copy/flowCopy.ts`: STEP_GROUP_NAMES (the owner's names, by id), YOUR_STEPS, OTHER_SIDES_STEPS.
- `app/builder/_components/StageAnswerPanel.tsx`: GROUPS, groupOf and orderGroupsForReader deleted; the select draws
  chooserGroupsOf.
- New check `npm run test:step-stages`: every step (special ids aside) has exactly one group, of its own court; no id that is
  not a step; the names are the owner's, word for word, in court order; offers and motions are their own groups.
- `scripts/verification/verifyRespondingSide.ts`: its group-order checks read chooserGroupsOf.

## Judgement calls (the group a step was placed in where the names do not settle it; the owner may move any)

Listed in the PR description with each step and the group chosen.

## Not covered yet

- Live rows: the chooser's groups on T1-T5, owed when credit is back.

## Owner

`src/lib/case-system/stage-map/stepStages.ts` (the map); `src/lib/case-system/copy/flowCopy.ts` (the words).

## How searched

grep -rn "orderGroupsForReader|groupOf\(|GROUPS\[|optgroup|Other situations|stage-answer-select|Show the other side" app src
scripts tests; grep -rn "stagesForPathway\(" app (every list of steps drawn); the words "Before a case is started", "I am
bringing the claim", "Either side" (only in StageAnswerPanel GROUPS).
