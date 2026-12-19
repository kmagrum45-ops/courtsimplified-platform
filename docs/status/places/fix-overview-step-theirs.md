# Places: the step a Small Claims case's next-step panel shows is the person's (E4)

## The fact

Whether the step the next-step panel shows is the person's own ("Your step:") or the site's suggestion ("Suggested step:"
with Yes / No / I'm not sure). Site owner, round of 18 Dec 2026, E4: "Overview never re-asks 'Suggested step: Yes / No'
once a step is chosen." Page 2 of the Small Claims flow already shows its step as the person's (site owner, 27 Nov 2026,
`fromOwnAnswers`); the Overview drew the same panel without it, so a step page 2 had called "Your step" came back on the
Overview as "Suggested step: Yes / No" whenever no step was saved on the case.

Courts: Small Claims (the person suing and the person sued). Civil and Family keep the suggestion with Yes / No: their
steps are not settled by the Small Claims flow's own answers, and the owner's 27 Nov rule is for that flow.

## Every place

Stored: `position.stepId` (casePosition.ts), saved only when the person chooses a step (StageAnswerPanel `chooseStep`,
savePosition). Unchanged.

Worked out (1 owner, new):
- `src/lib/case-system/caseStep.ts stepShownAsTheirs(courtPath)`: Small Claims, true. The one owner.

Shown (1 component, 3 spots in it, 3 callers):
- `app/builder/_components/StageAnswerPanel.tsx:1936` the line under the heading ("This step is suggested for your case..."),
  `:1950` the label ("Suggested step: " / "Your step: "), `:1957` the Yes / No / I'm not sure offer
  (`stage-answer-use-suggestion`). All three now read `theirs = fromOwnAnswers || stepShownAsTheirs(courtPath)`.
  `fromOwnAnswers`'s other uses (`:2043` no sources line, `:2046` the card without the limitation, `:2434` no full details)
  are page 2's own layout and stay as they are.
- Callers of the panel: `app/builder/page.tsx:2012` (page 2, Small Claims, already `fromOwnAnswers`: no change on screen),
  `app/builder/page.tsx:2280` (Civil and Family branch of `scV2Results ? ... : ...`: no change),
  `app/cases/[id]/page.tsx:295` (the Overview, every court: Small Claims now shows "Your step").
- Not this fact: the Forms page's step (`factPlaces.ts:364`, already firm with Change), the header's `stepWords`.

## How searched

- `git grep "<StageAnswerPanel"` over app and src: 3 callers.
- `git grep "Suggested step\|This step is suggested\|stage-answer-use-suggestion\|fromOwnAnswers"` over app, src, tests,
  scripts: the words are built only in StageAnswerPanel.tsx; suites that read them: verifySuggestionsOffered.ts:227,
  verifyOfferChoices.ts:79/138, verifyDeadlinesEveryKind.ts:268; live specs: rules.ts:31, step-live.spec.ts:81,
  stage-not-sure.spec.ts:89.
- Live runs 50498903502 / 50498905707 (T1, T2, desktop and phone): every case page screen already said "Your step", so
  the owner's path in Chrome is not the scripted one; the code path that asks is any Small Claims case with no saved step
  whose shown step is the panel's own suggestion.

## Owner

`stepShownAsTheirs` in `src/lib/case-system/caseStep.ts`.
