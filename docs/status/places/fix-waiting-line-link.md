# Places list: fix/waiting-line-link ("Your case, together" in an instruction is a link to it)

## The fact

Where the page to confirm the story's facts is named in an instruction to go there, the name is a link to it. Site owner's
decision 2 of 9 Dec 2026 (after #715): "Your case, together" on the case page's waiting line is a link to it. The waiting line
for an outright day already says "If <date> is right ... Confirm it on Your case, together." with the link (#717); this is
the line a worked-out day still shows: "Once you confirm it under “Your case, together”, we count your deadline from it."
The same instruction, unlinked, is also the note on a form box the story fills but the person has not confirmed: fixed here
too (the fix is done only where the behaviour appears everywhere).

## Every place

Stored: nothing (a page address).

Worked out:
- src/lib/case-system/flow/pageAddress.ts:34 togetherHref(at, court) (#717): the one address of "Your case, together".
- NEW app/_components/TogetherLink.tsx withTogetherLink(words, href): the copy's words with the page name in them linked,
  the one place that turns the name into a link (IfRightDeadline.tsx's own link moves to it).

Shown (the instruction words, by grep of the words and of the copy ids):
- src/lib/case-system/copy/flowCopy.ts:80 DATE_WAITS_FOR_CONFIRM -> app/builder/_components/StageAnswerPanel.tsx:2111 (the
  step card's dates box: page 2 and the case page's Overview, a worked-out day).
- src/lib/case-system/copy/formBoxCopy.ts:13 FORM_BOX_WHY.storyNotConfirmed (via forms/formMap.ts:141 and
  forms/mapHelpers.ts:40) -> app/_components/FilledForm.tsx:96 "Left blank: ..." (page 2's forms, CaseTogether.tsx:221-233,
  and the Forms page, app/forms/FormsWorkspace.tsx:1449-1450; FilledForm7A.tsx:24 through FilledForm).
- src/lib/case-system/copy/flowCopy.ts:90 STORY_DATE_RIGHT_LINK -> app/_components/IfRightDeadline.tsx (already a link; now
  through withTogetherLink).

Not an instruction (unchanged): the page's heading (flowCopy.ts:190 PAGE_HEADINGS.together, app/builder/page.tsx:1998), and
code comments.

## How searched

grep `Your case, together` (plain and with curly quotes) in app/ and src/, `DATE_WAITS_FOR_CONFIRM`, `storyNotConfirmed`,
`FORM_BOX_WHY`, `<FilledForm`, `togetherHref`, `pageTwoHref`; read FilledForm.tsx 80-100, StageAnswerPanel.tsx 2095-2115.

## Owner

The address: pageAddress.ts togetherHref. The link: TogetherLink.tsx withTogetherLink. The words: flowCopy.ts and formBoxCopy.ts.

## The separate review of 6bfafcef (one bug, one weak source, two fragile checks; all fixed)

1. Page 2 before the case is saved: the form box's link and the step card's link (ifRightHref, from #717) were built with the
   flow's id thrown away, so they opened "Opening your cases..." with no case. Now app/_components/FilledForm.tsx and app/_components/FilledForm7A.tsx take
   `flowId` (app/builder/_flow/CaseTogether.tsx:221-233 pass recovery.flowId) and StageAnswerPanel.tsx takes `flowId` (app/builder/page.tsx, its
   two StageAnswerPanel places, pass recovery.flowId). test:if-right-deadline check 11 (shown red with the old FilledForm line).
2. The form box's court came from ctx.file.area (may be undefined: a Family case would link to Small Claims page 2). Now the
   form's own court, map.court.
3. Check 9 compared rendered words escaping only "&": now React's escaping is undone in full (an apostrophe in a future string
   no longer fails it wrongly).
4. Check 10 skipped only one-line imports and line comments: now it reads the code with every comment and every import
   statement (one line or many) taken out, and still fails on the real regression (shown red).
