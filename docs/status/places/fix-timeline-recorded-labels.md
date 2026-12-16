# Places list: a key date's label, plain and the same for both sides (fix/timeline-recorded-labels, C4 part 1)

Round of 15 Dec 2026, C4: "Key-date labels are plain and side-correct (not 'On what day did the thing your claim is
about happen', which is the suing side's question; T2 is being sued)." Built on fix/conference-time (C3).

Written before the code change.

## The fact

The name a date carries where it is listed or held: the Timeline's "Key dates in your case", the Case file's key dates,
and the next-step card's held dates.

## Every place

### Worked out

| Place | file:line | Before | After |
|---|---|---|---|
| `shortLabel` (a date question cut to a label) | app/builder/_components/StageAnswerPanel.tsx:1389 | the label for every date | kept; used by `keyDateLabel` |
| `keyDateLabel` (THE OWNER) | app/builder/_components/StageAnswerPanel.tsx (beside shortLabel) | none | NEW: a question whose cut words are not a plain label is named by its fact's existing label (factLabels.ts FACT_LABEL) |
| `DATE_QUESTION_FACT` (which questions are named by their fact) | src/lib/case-system/copy/factLabels.ts | none | NEW: `case-date-act-or-omission` and `sc-date-injury` -> "When it happened"; `sc-date-defendants-claim-served` -> "Day the defendant's claim was served" |

Measured (probe of all 65 date questions in `allDateQuestions`): 62 cut to a plain event ("Defence has been filed",
"Settlement conference has been scheduled"); 3 do not: "On what day did the thing your claim is about happen" (the suing
side's question), "What date was the Defendant's Claim served on you", "This involves an injury". Each of the three
already has a fact label that reads the same for both sides.

### Shown

| Place | file:line |
|---|---|
| Timeline, Key dates | app/cases/_components/keyDateLines.ts:15 (C3), read by app/cases/[id]/timeline/page.tsx |
| Case file, Key dates | app/cases/_components/keyDateLines.ts:15, read by app/cases/[id]/case-file/page.tsx |
| Next-step card, a date waiting | app/builder/_components/StageAnswerPanel.tsx:2055 |
| Next-step card, a date not known | app/builder/_components/StageAnswerPanel.tsx:2098 |
| Next-step card, a date held | app/builder/_components/StageAnswerPanel.tsx:2118 |

## Owner

`keyDateLabel` (StageAnswerPanel.tsx) for every listed or held date; the fact labels are factLabels.ts's own.

## How searched

- `grep -rn "shortLabel("` over app and src: 5 calls (4 of a date question, 1 in CaseQuestions.tsx:200 that labels page
  1 items, not dates).
- The words: "On what day did the thing your claim is about happen" is the question text of `case-date-act-or-omission`
  (casePosition.ts allDateQuestions); it reached the Timeline only through `shortLabel`.

## Check

`test:case-record`: every one of the date questions gets a label that is not a question ("?", "What", "On what", "When
did", "This involves"); the three are named by their fact; the Timeline, the Case file and the card call `keyDateLabel`.

## Not covered (C4 part 2, next PR)

- Confirmed story events and Communication log entries in "What you have recorded" (the checked reading's dated events,
  confirmed once on page 2: owner, 15 Dec 2026).
