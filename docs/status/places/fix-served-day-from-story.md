# Places list: fix/served-day-from-story

## The fact

The day the person responding got the papers (servedDate), read from the story. Lane B's 96-line regression of 30 Dec 2026, production 53f99672c, S3 (R56, R86): the story says "On November 2, 2026, I was handed a Plaintiff's Claim ...". Page 1 still asked "What day did you get the papers?" and "How and when was the Plaintiff's Claim delivered to you ...?". The start questions stopped asking the day (R56), so the story is now the only place it can come from on page 1.

Cause: two "served" word rules. The general one (servedWords.ts SERVED_WORDS) heard "I was handed a Plaintiff's Claim" and kept its date out of "When it happened". The person's own one (storyAnswers.ts SERVED_WORDS, stricter on purpose: never "he was served") did not, so servedDateFromStory returned nothing. The day was neither offered nor kept, and page 1 asked it. The delivery question (sc-defendant-service-method: servedDate and serviceMethod) shows because nothing holds servedDate. factStatus.ts questionStatus returns "known" once any of its facts is known, so holding the day hides it too.

## Every place

Stored:
- `src/lib/case-system/caseFile/caseFile.ts:1694` -- servedDate's question ids (sc-date-claim-served ...): the page-1 answer storyAnswers holds becomes the slot. Unchanged.
- `src/lib/case-system/caseFile/caseFile.ts:452` -- an older case's start answer (situation receivedOn). Unchanged.

Worked out (the served words, and the reader of the person's served day):
- `src/lib/case-system/servedWords.ts:11` -- SERVED_WORDS, the general rule (a sentence about being served): read by readingStated.ts:1120 and :1150, limitationStart.ts:54, :95 and :141, storyAnswerProposals.ts:173, storyReader.ts:63 (servedDateAt). Unchanged.
- `app/builder/_components/storyAnswers.ts:653` -- SERVED_WORDS, the person's own served words. It gains "I was handed / given a Plaintiff's Claim" and "we received ...".
- `app/builder/_components/storyAnswers.ts:670` -- servedDateFromStory, the one reader of the person's served day (reads :653 at :673).
- `app/builder/_components/storyAnswers.ts:746` -- familyApplicationQuote, family papers served on the person (reads :653, as before).
- `src/lib/case-system/caseFile/storyReader.ts:210` -- the rules reader's servedDate (calls servedDateFromStory). Unchanged.
- `src/lib/case-system/flow/storyStated.ts:93` -- storyReadOf, the reading first, the rules reader second. Unchanged.
- `src/lib/case-system/flow/storyAnswers.ts:75` -- holds sc-date-claim-served from the story while page 1 asks it (pageOneReading.ts:73). Unchanged.

Shown / asked:
- `src/lib/case-system/caseFile/missingFacts.ts:325` -- "What day did you get the papers?" (SERVED_DAY_QUESTION), asked only while servedDate is not held. Unchanged.
- `src/lib/case-system/intakeReview.ts:600` -- remainingEssentialQuestions, which puts sc-defendant-service-method on page 1 (app/builder/_flow/CaseQuestions.tsx:216 essentials). Hidden once servedDate is held (factStatus.ts:68). Unchanged.
- `src/lib/case-system/deadlines/serviceEffectiveDate.ts:398` -- ME_SERVED, a third person-served rule (the step page's service reading). Not changed here; listed for the later merge below.

Count: 3 served-words rules, none added: servedWords.ts:11 (general), storyAnswers.ts:653 (the person's own, changed), serviceEffectiveDate.ts:398 (not changed).

## How searched

- `grep -rn "servedDateFromStory\|SERVED_WORDS\|servedDateAt" app src`
- `grep -rn "handed me\|served me" app src` (other served-word rules: found serviceEffectiveDate.ts:398)
- The words on screen: `grep -rn "What day did you get the papers\|How and when was the Plaintiff" src app` (flowCopy.ts:90, questionBank.ts:511)
- The page-1 question sources: CaseQuestions.tsx:212-238 (missingFacts "questions" plus remainingEssentialQuestions).
- A probe on S3's saved story with no start day (the live start since R56): the rules reader gave no servedDate before the change. After it, servedDate is November 2, 2026, and page 1 asks neither question.

Not merged, and why: the general SERVED_WORDS cannot replace the person's rule. It hears "he was served on May 5", which must never be the person's own day. Moving the person's rule into servedWords.ts beside it was tried and refused by test:side-one-owner, whose per-file count may only shrink (servedWords.ts 1 to 2). So it stays in storyAnswers.ts. test:served-papers checks that the person's served day is read for every person-served sentence the general rule hears, and never for someone else's service. serviceEffectiveDate.ts ME_SERVED is a third rule, left for its own PR.

## Owner

`app/builder/_components/storyAnswers.ts` servedDateFromStory and its SERVED_WORDS: the person's served day from the story. `src/lib/case-system/servedWords.ts`: the general served words (unchanged).
