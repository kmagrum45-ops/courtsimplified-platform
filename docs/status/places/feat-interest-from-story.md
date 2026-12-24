# Places: Form 7A's interest boxes, filled from the story (feat/interest-from-story)

## The fact

Two facts the story may state about the interest the person claims: the day interest runs from (`interestFrom`, a
date) and what it is claimed under (`interestUnder`, only "Courts of Justice Act"). Site owner, 21 Dec 2026 (answer to
"Form 7A's interest boxes"): "Yes, fill from the story". Only when the story says it: the tick only for the Courts of
Justice Act, the date only as written; "from your story, not yet confirmed" until page 2's "Yes, this is right".

T4's story: "I also want pre-judgment and post-judgment interest under the Courts of Justice Act starting from August 3,
2026, and my court costs." T4-4 (live runs 50820660314, 50856221925) expects "the Courts of Justice Act" ticked and the
start date August 3, 2026.

Courts: Small Claims, the person bringing the claim (Form 7A). Form 10A's interest boxes are the defendant's own claim:
they stay by hand in this PR (told to the owner).

## Every place

Stored (2):
1. `src/lib/case-system/caseFile/caseFile.ts:109` `storyStated` (the reading's kept values, by fact).
2. The answers under the facts' own ids (`builder.initialAnswers` + `builder.storyHeld`, read at `caseFile.ts:534-544`
   into `file.answers` and `file.storyPendingAnswers`).

Worked out (4):
1. `src/lib/case-system/caseFile/readingStated.ts:73` READ_FACTS (the reading's prompt, from each fact's `means`).
2. `src/lib/case-system/caseFile/readingStated.ts:~880-915` `refusal()`: the code checks on each value's quote.
3. `src/lib/case-system/flow/storyStated.ts:55-73` STATED_EXTRAS, DAY_EXTRAS, READING_ONLY_FACTS, `extraAnswerId`.
4. The fact lists: `factsOfQuestion.ts:18` CaseFact, `factRecord.ts:46` FACT_IDS, `factTypes.ts:72`,
   `factMeanings.ts:43`, `factRegistry.ts:90,123`, `reviewGroups.ts:16`.

Shown (4):
1. Page 2, "Your case, together": the line for each fact (`src/lib/case-system/copy/flowCopy.ts:57`
   UNDERSTOOD_EXTRA_LABELS), held until "Yes, this is right" (`app/builder/_flow/CaseTogether.tsx:191-198` confirmStory).
2. Form 7A: `src/lib/case-system/forms/maps/form7A.ts:91-92` "Start date for accruing prejudgement interest", "the Courts
   of Justice Act" (filled only once confirmed; before, `formMap.ts:164` says "from your story, not yet confirmed").
3. The Forms tab and Case file list of Form 7A's boxes (the same `fillForm`).
4. `docs/forms/wording-needed.md:21` section 1 (the four interest boxes): two now fill from the story when it says so.

Not changed: `form7A.ts:93-94` ("an agreement at the rate of", "Percentage") stay by hand; `form10A.ts:192-195` stay by
hand; `src/lib/case-system/caseReview/caseCheck.ts` (no interest item is added to the check).

## The change

- The reading reads two more facts (`readingStated.ts` READ_FACTS `interestFrom`, `interestUnder`), each kept only when
  its quote is about interest; the day only when the quote writes it (`dateWrittenIn`), never worked out; the law only
  the Courts of Justice Act, named in the quote (`refusal()`). Nothing new reads the story by pattern (owner, 10 Dec 2026).
- Both are held stated extras (`storyStated.ts` STATED_EXTRAS; `interestFrom` a day, `interestUnder` a law's name, so
  neither shares or loses a sentence), shown on page 2 as "Interest claimed from" and "Interest claimed under"
  (`flowCopy.ts` UNDERSTOOD_EXTRA_LABELS) and confirmed by "Yes, this is right" with every other story value.
- Form 7A (`form7A.ts`): the start date box is filled with the confirmed day ("August 3, 2026"), the Courts of Justice Act
  box ticked only for that Act. Held: "from your story, not yet confirmed". Nothing in the story: written by hand, as before.
- Checks: `verifyReadingStated.ts` 32 (T4's sentence kept; a day not written, a quote not about interest, another law and
  no law each refused) and `verifyStoryValuesWait.ts` 7 (waits, fills once confirmed, tick only for the Act, by hand with
  nothing). Proven failing without the change.
- Page 2's two labels are new words, not legal statements: listed for the owner in the report.

## Not covered yet

- Form 10A's interest boxes (the defendant's own claim).
- An agreed rate ("an agreement at the rate of", "Percentage").

## Owner

`readingStated.ts` READ_FACTS and its `refusal()` own reading the two facts; `storyStated.ts` owns holding them until
confirmed; `form7A.ts` reads only the confirmed answers.

## How searched

- `grep -rn "defenceFiledDate" src app` (the model fact for a held stated extra, every place it is listed): 15 hits in
  10 files, each mirrored above.
- `grep -rn -i "interest" src/lib/case-system` (excluding the content library and the authorities): formBoxCopy.ts:38-40,
  form7A.ts:91-94, form10A.ts:192-195, claimAmount.ts:48, amountNotes.ts:53.
- `grep -n -i "interest" docs/forms/wording-needed.md`; the T4-4 row: `tests/browser/acceptance/small-claims-journeys.spec.ts:687-688`.
