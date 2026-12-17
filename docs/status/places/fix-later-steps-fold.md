# Places list: fix/later-steps-fold (round of 15 Dec 2026, F6)

## The fact

Which of the court's later steps are shown as "Steps that usually come next". Owner, F6: "show the next one or two steps;
judgment and enforcement steps fold ('Later steps') so a person being sued isn't shown 'Judgment being enforced against
the debtor' as what comes next." All three courts, both sides: the list is the Forms tab's, for every step of the map.
T2 (the person sued, Small Claims) saw "Trial scheduled", then "Judgment given against the defendant after a hearing" and
"Judgment being enforced against the debtor" (live run 50063306163, Forms page, Forms tab check, Forms 10A and 13A from
my case).

## Every place

Stored: nothing (worked out from the stage sequence each time).

Worked out (one owner):
- `src/lib/case-system/stage-map/stepsInOrder.ts:23` `StepsInOrder` gains `soon` (at most two steps ahead, stopping before
  the first judgment or enforcement step unless the person's own step is one) and `later` (the rest); `after` is
  unchanged (the whole ordinary course, which test:steps-in-order checks).
- `src/lib/case-system/stage-map/stepsInOrder.ts` `JUDGMENT_AND_ENFORCEMENT`: the map's judgment and enforcement steps,
  each an id of `ALL_STAGES`.

Shown (one screen):
- `app/cases/[id]/forms/page.tsx:104` "Steps that usually come next" draws `order.soon`; `order.later` folds under
  "Later steps" (a `<details>`), its forms listed as before.

Words:
- `src/lib/case-system/copy/flowCopy.ts:373` `FORMS_STEPS.next` (unchanged) and a new `FORMS_STEPS.later` = "Later steps"
  (the owner's words).

Not this list, checked:
- `app/_components/WhatComesNext.tsx:125` "What can happen next" on the step card: already folded (`<details>`), and it
  is the moves from the step, not the ordinary course. Not changed.

Check:
- `scripts/verification/verifyStepsInOrder.ts`: for every step and side, `soon` + `later` is `after`; `soon` has at most
  two steps; no judgment or enforcement step is in `soon` unless the person's own step is one; every step whose title
  names a judgment, enforcement, garnishment or a debtor is in the set or declared not one, with its reason; the Forms tab
  draws `soon` under the heading and `later` folded.

## Owner

`stepsInOrder` in `src/lib/case-system/stage-map/stepsInOrder.ts` (the order and its split); the Forms tab only draws it.

## How searched

- `git grep -n "stepsInOrder("` in app and src: the Forms tab (`app/cases/[id]/forms/page.tsx:31`) and the definition.
- `git grep -n "Steps that usually come next\|FORMS_STEPS"`: flowCopy.ts:373, the Forms tab, FormsWorkspace.tsx:883
  (`otherForm` only).
- The words on screen: "Judgment being enforced against the debtor" and "Judgment given against" in live run
  50063306163's screens-T1/T2.json: only the Forms tab's screens ("Forms page", "Forms tab check", "Forms 10A and 13A
  from my case"); "What can happen next" is folded on every screen.
- The map's titles and ids matching judgment, enforcement, debtor, garnishment, writ, appeal or default: 28 stages, read
  one by one for the set.
