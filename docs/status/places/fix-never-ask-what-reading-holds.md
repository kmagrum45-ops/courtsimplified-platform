# Places: page 1 never asks what the reading holds (owner's fix list of 22 Dec 2026, item 5)

## The fact

Whether page 1 asks a question. Site owner, item 5: "Never ask what the reading holds: build a map from every page-1
question (every kind) to the reading fact that answers it, with a CI check that every question has one; a question shows
only if its fact is missing. T5: \"Do you have a written estimate?\" must not show."

T5's s. 10 question ("Did the other side give you an estimate of the price before doing the work, and then charge you
more than that estimate?", `sc-estimate-exceeded`) is answered by the story ("Kevin O'Brien gave me a written estimate of
$680 ... they charged me $2,140"), but no reading fact held that answer: `estimateFromOtherSide` only decides whether to
ask. A rule for every Small Claims kind and both sides (page 1 is the Small Claims flow's).

## Every place

### Where page 1 decides to ask (worked out)

- `src/lib/case-system/caseFile/missingFacts.ts:203 FLOW_QUESTIONS` (23 facts) and `:277 flowQuestions`: a question is
  asked unless its slot is known, settled or offered, or its answer is held.
- `src/lib/case-system/intakeReview.ts remainingEssentialQuestions`: the step's date questions (13 ids,
  `casePosition.ts:352 dateQuestionsForStep`), asked unless answered.
- `app/builder/_flow/CaseQuestions.tsx:168-175`: page 1's list is the two above (and the own-claim yes/no).

### Where the story's answer is held so the question is not asked (stored)

- Slots: `flow/storyStated.ts STATED_FACTS` (offered by `withStoryStated`), record slot `source: story`, `storyPending`.
- Extras: `flow/storyStated.ts STATED_EXTRAS` (`record.storyStated`).
- Page 1's answers: `flow/storyAnswers.ts storyAnswers` writes `builder.initialAnswers[question]` and `storyHeldOf` the
  mark (`builder.storyHeld`, read back as `record.storyPendingAnswers`). **Before this change it held only a hard-coded two
  yes/no facts (`noticeToContractor`, `publishedInNewspaperOrBroadcast`, `storyAnswers.ts:77`), the court office (`:85`)
  and the kind. Replaced by the one map.**
- The kind: `storyAnswers.ts kindRead`.
- Whom the own claim is against: `parties/ownClaimParty.ts ownClaimPartyFromStory` (Part 3.7), unchanged.

### What the reading reads (the AI prompt)

- `caseFile/readingStated.ts READ_FACTS` (its catalogue is the reading's fact list, `readFactsCatalogue`). **Adds the
  facts page 1 asks that no reading fact answered:** `estimateExceeded`, `claimServed`, `outcome`, `admission`,
  `ownClaimConnection`, `courtFileNumber`, and the step dates `courtDate`, `defenceServedDate`, `motionHearingDate`,
  `orderMadeDate`, `dismissalNoticeDate`, `learnedOfJudgmentDate`. Each kept only by `checkedStated`'s checks (a yes/no
  only when its quote shows the answer, `YES_NO_SHOWN`; a court-set day only when its quote writes it and names the moment).

### Shown (unchanged; every held answer is shown for the person to confirm)

- Page 2 "Your case, together": every page-1 answer by its label (`caseFile/flowAnswers.ts flowAnswerLines`, with its
  pending note), the slots and extras (`flow/reviewLines.ts`). "Yes, this is right" makes them the person's (s. 4).
- A held step date counts no deadline until confirmed: the conditional line (`stepDeadlines.ts:275`, `IfRightDeadline`).

## How searched

`git grep -n "storyAnswers\|storyHeldOf\|storyAnswerKey"` (the holders); `missingFacts(.*"questions")` (8 suites);
`FLOW_QUESTIONS` and `dateQuestionsForStep` (listed for every Small Claims step: 13 ids); `READ_FACTS` keys (55 before);
the question words of each unmapped fact in `intake/questionBank.ts`; `storyPendingAnswers` (where a held answer is shown
and counted).

## Owner

`caseFile/pageOneReading.ts PAGE_ONE_READING`: for every page-1 question id, what answers it from the story. `storyAnswers`
reads it to hold an answer; nothing else decides it.

## Check

`test:never-ask-what-reading-holds`: every page-1 question (each `FLOW_QUESTIONS` id by side, each step date question)
has an entry; every entry names a real holder (a slot in `STATED_FACTS`, an extra in `STATED_EXTRAS`, a reading fact in
`READ_FACTS`); and, for every entry held from a reading fact, a case where page 1 asks the question stops asking it once
the reading holds that fact. T5's estimate question, from T5's own sentences, is held and not asked.
