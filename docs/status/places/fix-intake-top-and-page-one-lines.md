# Places list: the intake opens at its top with no cursor placed; page 1 shows what the story already gave (owner's retest of test B, 27 Dec 2026, item 3; live test of L-1, item 8)

## The fact

- Retest B item 3: "Page 1: the claim number shows as a 'from your story' line (it showed only from page 2). Intake opens at
  its top (it opened partway down, cursor in 'City or municipality'). Both reported fixed before; prove them live this time."
- L-1 item 8: "Intake opened partway down with the cursor in 'City or municipality' (screenshot 3), reported fixed twice: find
  the real cause and prove it live."

Courts and sides: every court and side (the intake's start page is one for all; page 1 is the case's first page).

**Causes (read in the code):**
- The intake's start page (app/page.tsx with ?path=, drawn by HomeLocationGate.tsx) scrolls the "City or municipality" box to
  the MIDDLE of the window and puts the cursor in it each time it opens: the effect at HomeLocationGate.tsx:321
  (`scrollAndFocus(cityRef.current)`, block "center", from #370). #956 fixed page 1 of the case (builder/_flow/
  CaseQuestions.tsx) and searched only app/builder, so the start page kept doing it.
- Page 1 (CaseQuestions.tsx) holds the facts the story gives (builder.storyHeld, the reading's answers) and never asks them,
  but draws no line for them: the claim number, the court office and "What you accept you owe" appeared first on page 2. B3a
  was not in #956 (its places list said "Not in this part"), though it was reported fixed.

**The fix:**
- HomeLocationGate.tsx: the start page opens at the window's top; no box gets the cursor by itself.
- Page 1 draws, under its heading, each fact the story gave that page 1 would otherwise ask, with page 2's own line source
  (flowAnswers.ts `flowAnswerLines`, through the new `pageOneStoryLines`: the lines still waiting for page 2's confirmation,
  the claim number first) and the approved words "(from your story, not yet confirmed)" (flowCopy.ts STORY_NOT_CONFIRMED).

## Every place

(Line numbers are before the edit.)

- [app/_components/HomeLocationGate.tsx:321](app/_components/HomeLocationGate.tsx#L321): the City scroll and focus (removed); :325 the reading's suggestion scroll (kept: it follows the person's own press).
- [app/_components/scrollFocus.ts](app/_components/scrollFocus.ts): `scrollAndFocus`, still used by the suggestion.
- [app/builder/_flow/CaseQuestions.tsx:287](app/builder/_flow/CaseQuestions.tsx#L287): page 1's top; its own top keeping (#956, :120) unchanged.
- [src/lib/case-system/caseFile/flowAnswers.ts:191](src/lib/case-system/caseFile/flowAnswers.ts#L191): `flowAnswerLines`, page 2's lines; `pageOneStoryLines` (new) beside it.
- [src/lib/case-system/copy/flowCopy.ts:137](src/lib/case-system/copy/flowCopy.ts#L137): STORY_NOT_CONFIRMED, the approved words.

## How searched

- `grep -rn "scrollIntoView\|scrollAndFocus\|\.focus(" app/_components/HomeLocationGate.tsx app/_components/scrollFocus.ts`, then over all of app (not only app/builder, the gap of #956).
- `grep -n "storyHeld\|STORY_NOT_CONFIRMED\|storyNoteWithoutQuote" app/builder/_flow/CaseQuestions.tsx` (page 1 drew none).

## Owner

The start page's opening: HomeLocationGate.tsx. Page 1's story lines: `pageOneStoryLines` (flowAnswers.ts), over page 2's `flowAnswerLines`.
