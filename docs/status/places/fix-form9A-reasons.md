# Places: Form 9A's reasons (round of 15 Dec 2026, B3)

## The fact

Two facts, both the person's own words on a filled form:

1. Why the person being sued disagrees with all or part of the claim: her answer to page 1's "In your own words, which
   facts in the Plaintiff's Claim do you agree with, and which facts do you disagree with?" (`sc-defendant-response-facts`,
   fact `responseFacts`), once confirmed.
2. What happened (the reasons box of Forms 7A and 9A, and the drafts): the person's own story, never the questions they
   asked the site in it.

What the owner saw (Chrome test, 15 Dec 2026): on T2's Form 9A, "Reasons for disagreeing" stayed blank though she
answered it, and the reasons box held the raw story ending "What do I do now?". Owner's order (B3): fill 9A's reasons from
her confirmed answer, never the raw story with its questions.

## Where it is stored

- Her answer: page 1's answer under `sc-defendant-response-facts` (case file `answers`, caseFile.ts:476; read by
  `extraAnswerOf(record, "responseFacts")`, src/lib/case-system/flow/storyStated.ts:59). From the story it is held as
  "from your story, not yet confirmed" until "Yes, this is right" (storyAnswers.ts; the form box waits through its
  `answers["..."]` fact, formMap.ts:155-157).
- The story: the case file's story text (`storyOfFile`), unchanged.

## Where it is worked out

- `reasonsOf` (src/lib/case-system/forms/formContext.ts:36): the story, the person's words only (`personWordsOnly`), without
  sentences that only give party details (`storyWithoutPartyDetails`). FIXED here: without the sentences that are
  questions to the site ("What do I do now?"), through the one sentence splitter (parties.ts:160 `storySentences`).

## Every place

Shown (5):
1. src/lib/case-system/forms/maps/form9A.ts:146-154, "Reasons for disagreeing with all or part of the claim" (the
   official page 3 box "Why I/we disagree with all or part of the claim"): a fixed blank, `FORM_BOX_WHY.disagreeInYourWords`.
   FIXED: filled from her confirmed answer (`answers["sc-defendant-response-facts"]`); blank with that reason while not
   answered; "from your story, not yet confirmed" while the story's value waits.
2. src/lib/case-system/forms/maps/form9A.ts:26,131,135 (page 2's reasons and their continuation) and :33-34 (the attached
   pages): `ctx.reasons`. FIXED through `reasonsOf`.
3. src/lib/case-system/forms/maps/form7A.ts:35,80,81 (the Plaintiff's Claim's reasons and attached pages): `ctx.reasons`.
   FIXED through `reasonsOf` (the same rule for the person suing).
4. src/lib/case-system/drafts/recordDrafts.ts:94,150,255,292 (the drafts' "Reasons for the claim, in your words" and
   "What happened"): `ctx.reasons`. FIXED through `reasonsOf`.
5. Page 2's line "The facts you disagree with" (src/lib/case-system/copy/flowCopy.ts:45, through flowAnswerLines): already
   reads the same answer; unchanged.

## Owner

`reasonsOf` (formContext.ts) for what happened; the case file's answer to `sc-defendant-response-facts` (`extraAnswerOf`)
for why she disagrees.

## Checks

- DONE, `test:form-maps` check 6b (scripts/verification/verifyFormMapsMore.ts): Form 9A's disagree box holds the confirmed answer, waits while it is the
  story's, and is blank with its reason when not answered; no reasons box on 7A or 9A, and no draft, holds a sentence ending
  "?" from the story. Sabotage: the blank put back, and the question filter removed.
- Live (tests/browser/acceptance/evidence-live.spec.ts, T2 seeded with her answer): Form 9A on the Forms page: the disagree box holds her answer; no reasons box holds "What do I
  do now?".

## How searched

- grep `ctx.reasons`, `reasonsOf(`, `.reasons` in app/ and src/ (every user of the reasons text).
- grep `sc-defendant-response-facts`, `responseFacts`, `defenceFactsText` (every place her answer lives).
- grep the words on screen and on the form: `Reasons for disagreeing`, `disagree with all or part`, `disagreeInYourWords`,
  `What do I do now`.
- Read Form 9A's official text (docs/sources/forms/scr-9a-aug22-en-fil.pdf, pages 2 and 3).

## Also in this PR: the claim-number question's approved words (site owner, 15 Dec 2026)

- src/lib/case-system/intake/questionBank.ts:932, `sc-claim-number-issued` (the person suing): "The claim number on your
  issued claim (the court gives it when it issues your claim)", the owner's approved form. The question is shown from the
  question bank only (CaseQuestions.tsx reads `text`); grep of the old words in app/, src/, scripts/, tests/ and docs/
  found no other copy.
