# Places list: fix/stage-line-dates (#649)

Written after the code, not before. That is the mistake `docs/BEFORE_ANY_CHANGE.md` now prevents, and it is recorded
here as such. The search below is complete as of 4 Dec 2026.

## The fact

Where the case is: the step a person is at, said in words. Once the step's own time to defend or answer is counted, the
words are its dates, never "still running" after the count has passed. Two smaller facts are in the same PR:
- the civil Rule 76 sentence (held, decision 3);
- the "Loading…" line over a drawn card (decision 4).

## Every place

There are 24 places in all: 2 stored, 6 worked out and 16 shown or given to the AI. Fixed means it goes through the one
owner in this PR.

Stored:
1. The person's chosen step: `src/lib/case-system/casePosition.ts:71` (`stepId`). One copy, not changed.
2. The days counted from: `src/lib/case-system/caseFile/stepDeadlines.ts:48` (`caseDateAnswers`, the step page's dates
   plus the case file's). It is the one reader of those days for every page below.

Worked out (the owner and its parts):
3. `src/lib/case-system/stage-map/timeRanOut.ts:51` `timeRanOutFacts`: the map's count and what the time is for, and the
   engine's dates.
4. `src/lib/case-system/stage-map/timeRanOut.ts:78` `timeRanOutLine`: the three shapes.
5. `src/lib/case-system/stage-map/timeRanOut.ts:93` `passedOn`: one test of "passed".
6. `src/lib/case-system/stage-map/timeRanOut.ts:103` `stageLineWords`: **the one owner of the words**.
7. `src/lib/case-system/caseFile/stepDeadlines.ts:57` `caseStageLine`: the owner's words, counted from the case's own days.
8. `src/lib/case-system/copy/flowCopy.ts:223` `TIME_RAN_OUT_DATES`, next to the other two shapes.

Shown, and given to the AI. Fixed in this PR:
9. The next-step card's "Where you are": `app/builder/_components/StageAnswerPanel.tsx:625` (with `:472`
   `stageAfterTimeRanOut`).
10. The case page's "Where the case is": `app/cases/_components/CaseFilePanel.tsx:80`, given by `app/cases/[id]/page.tsx:222`.
11. The review-gate screen's "Where the case is": the same panel, given by `app/cases/[id]/layout.tsx:271`.
12. The printable case file's "Where the case is": `app/cases/[id]/case-file/page.tsx:185`, through
    `src/lib/case-system/caseStep.ts:152` `caseStageWords`.
13. The dashboard's "Court stage": `app/dashboard/page.tsx:89`, through `caseStageWords`.
14. The case page overview: `app/cases/[id]/page.tsx:409`, `stageWords={caseStageWords(...)}`.
15. The timeline's "Your step": `app/cases/[id]/timeline/page.tsx:105`.
16. The chat's case facts given to the AI ("Their exact step"): `app/api/assistant/law/route.ts:127`, then
    `src/lib/case-system/caseRecord.ts:252`.
17. The strategy step's case facts given to the AI: `app/api/case/strategy/route.ts:81`.

Shown, NOT fixed in this PR (found by the search; why below):

18. The Civil intake "Case stage" box: `app/builder/_components/CivilIntake.tsx:1036`, through
    `src/lib/case-system/situation/situation.ts:321` `stageWords` and `:352` `stepTitle`.
19. The Family intake "Case stage" box: `app/builder/_components/FamilyIntake.tsx:1035`, through the same.
20. The review list's "Case stage" answer: `src/lib/case-system/intakeReview.ts:149`, through the same.

    **Why not fixed:** these read the start answers (`situation.ts`), which hold "the day you got the papers"
    (`situation.ts:377`, `receivedOn`). They do not hold the case's counted days (`caseDateAnswers`), so feeding that day
    into the line could disagree with the card when service by mail moves the day. Two ways to fix it properly, for the
    owner:
    - (a) these boxes show the person's own question for the step (it states no time, so it cannot disagree);
    - (b) the start answers keep the counted day through the one dates reader.

    Not done here without that decision.

Not the fact (checked and left as they are):

21. `app/builder/page.tsx:2193` and `app/cases/[id]/timeline/page.tsx:93`: `confirmedStep.title`. It matches a sentence to a
    step and is never drawn. The search for `confirmedStep.title` found no reader that shows it.
22. `app/builder/_components/StageAnswerPanel.tsx:1925` "Your step:": the person's own question, which states no time.
23. `app/dashboard/page.tsx:94` and `:98`: the broad stage ("Responding to a case") or "not confirmed yet", which state no
    time.
24. `src/lib/case-system/caseRecord.ts:250`: the broad stage given to the AI, which states no time.

The other two facts in this PR:
- Rule 76: `src/lib/case-system/retrieval/libraryOwned.ts:88` (the chat) and `src/lib/case-system/amountNotes.ts:73` (the
  civil amount note). Both of the sentence's places are held. The search for "only for money or property" in `src` and
  `app` found no third.
- Loading: `app/builder/_components/StageAnswerPanel.tsx:1997` (the line) and `:2007` (the card is hidden while it
  reloads). Other "Loading…" lines: `app/builder/page.tsx:1752`, `app/_components/IntakeRecovery.tsx:797` and
  `app/_components/NoticeGate.tsx:29`. Each shows alone, before its content, and the live rule "(loading)" reads every page
  for any of them.

## How searched

- Function names: `stageLineWords(`, `caseStageLine(`, `caseStageWords(`, `timeRanOutLine(`, `timeRanOutFacts(`,
  `findStage(...).title`, `stageWords(`, `.stepTitle`, `confirmedStep.title`, in `app/` and `src/` (`.ts` and `.tsx`).
- Words on screen: "Where the case is", "Where you are:", "Court stage:", "Your step", "Exact step:", "still running",
  "time to defend", "time to answer".
- Storage: `stepId` and `confirmedStage` in `casePosition.ts`, and the case file's stage slot.
- `test:time-ran-out` fails on any `app/` file that shows `findStage(...).title` without the line.

  Gap: that check does not read `src/`. It missed `situation.ts:352`. This search found it. Rows 18 to 20 above are the
  result.

## Owner

The words: `src/lib/case-system/stage-map/timeRanOut.ts` `stageLineWords` (with `timeRanOutLine` and `passedOn`).

The days: `src/lib/case-system/caseFile/stepDeadlines.ts` `caseDateAnswers` and `caseStageLine`.

## Changed site files

- `app/api/assistant/law/route.ts`
- `app/api/case/strategy/route.ts`
- `app/builder/_components/StageAnswerPanel.tsx`
- `app/cases/[id]/layout.tsx`
- `app/cases/[id]/page.tsx`
- `app/cases/[id]/timeline/page.tsx`
- `app/cases/_components/CaseFilePanel.tsx`
- `src/lib/case-system/amountNotes.ts`
- `src/lib/case-system/caseFile/stepDeadlines.ts`
- `src/lib/case-system/caseStep.ts`
- `src/lib/case-system/copy/flowCopy.ts`
- `src/lib/case-system/retrieval/libraryOwned.ts`
- `src/lib/case-system/stage-map/timeRanOut.ts`
