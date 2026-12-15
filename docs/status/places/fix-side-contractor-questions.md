# Places list: fix/side-contractor-questions (round of 10 Dec 2026, Part 3.1)

## The fact

Whom page 1's two contractor questions are asked of: "Was a date agreed for the work to be finished? If so, what was it?"
(`sc-contractor-completion-date`) and "Before hiring anyone else to finish or fix the work, did you tell the original
contractor about the problem and give them a chance to respond?" (`sc-contractor-notice-before-replacement`), and the
lines their answers make ("When the work was to be finished", "Whether the contractor was told first"). The question bank
writes both for the person bringing the case (`role equals bringing`, questionBank.ts:701 and the completion date's entry);
page 1 asked them of the person being sued too (T2, the contractor, round of 10 Dec 2026), because page 1's gate is the
fact registry's rule, which checked the kind only.

## Owner

`src/lib/case-system/caseFile/factRegistry.ts` `RULES` (`factApplies`): the one place page 1 decides whom a fact applies
to. The two rules gain the side: not the person responding (unknown side stays unknown, as the registry's other rules).

## Every place

Worked out (1): `src/lib/case-system/caseFile/factRegistry.ts:104` (completionDate) and `:105` (noticeToContractor).

Asked (1): `src/lib/case-system/caseFile/missingFacts.ts:217-218` `FLOW_QUESTIONS`, filtered by `factApplies` in
`flowQuestions` (missingFacts.ts:264). Unchanged; follows the rule.

Written from the story (1): `src/lib/case-system/flow/storyAnswers.ts:73` writes the notice answer only when its question
is on page 1's list (`missingFacts(record, "questions")`), so it follows the rule. Unchanged.

Shown (2): the answer's line, `src/lib/case-system/caseFile/flowAnswers.ts:186` `flowAnswerLines` (page 2's "What we have",
the case page), from an answer that now is not asked or written for the person sued; the label,
`src/lib/case-system/copy/flowCopy.ts:35-36` `FLOW_ANSWER_LABELS`. Unchanged.

Read the rule, not changed: `caseFile/factPlaces.ts:212` (the when-and-where table), `caseFile/heldAnswer.ts` (the one asker).

Every other page-1 question, checked by side (the report, round 3.1): 23 entries of `FLOW_QUESTIONS`, each by side
against its question-bank role; the two above were the only questions written for one side and asked of the other. The
kinds' element questions (`intake/depth/elementQuestionRegistry.ts`) reach no page (only `/api/small-claims/analyze`,
which no page calls).

Check: the existing `scripts/verification/verifyBothSidesEveryKind.ts` Q4 (no question asked of a side is one the
question bank marks for the other side only, every kind, both sides) already found this and carried it on its shrink-only
known list ("7 contractor kinds still ask the person being sued ..."). It now passes 196/196 for the person being sued, so
the known entry is deleted, as that list requires. No new check.

Count: 6 places; 1 file changed (factRegistry.ts), plus the known list of the check.

## How searched

- `grep -rn "did you tell the original contractor|Whether the contractor was told first" src`: questionBank.ts:708,
  flowCopy.ts:36, storyAnswers.ts:114.
- `grep -rn noticeToContractor src app` and `completionDate`: factRegistry, missingFacts, storyAnswers, flowAnswers,
  readingStated, storyReader, factPlaces, factsOfQuestion, factTypes, factMeanings.
- A script over `FLOW_QUESTIONS` x both sides: each question's role condition (`appliesWhen` field "role") against
  `factApplies` with every kind, filed or not, own claim or not.
- `grep -rn "questionsForElement|DEPTH_QUESTIONS" app src` and `grep -rn "small-claims/analyze" app src`: the element
  questions' only reader and its caller (none).
