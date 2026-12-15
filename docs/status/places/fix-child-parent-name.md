# Places list: fix/child-parent-name (round of 10 Dec 2026, Part 3.6, second part)

## The fact

When the story says the person who did it is under 18, the person suing is offered, on the Parties step, the site owner's
words of 15 Dec 2026 (in place of wording A): "Your story says the person who did it is under 18 (not yet confirmed).
Under the Parental Responsibility Act, 2000, s. 2 (1), the owner of property a child damaged may bring a Small Claims Court
action against a parent of the child. If you are claiming against a parent, enter the parent's name here." The story's
"under 18" is not yet confirmed, so it comes with Yes / No / I'm not sure, as every story value. Small Claims only, the
person bringing the case only, and only when page 2 shows the child item (`LEADING_ITEMS`).

Why it is not read from `partyIsMinor` alone: the reading's `partyIsMinor` means "the person who did it, or the person
hurt" (readingStated.ts:99), and three of the kinds gated on it are about a child who was hurt (injury at school or
daycare, a school board). The offer follows page 2's leading child item instead, which shows only in the two kinds where
the child is the one who did it, and only when the story fit keeps it.

## Owner

`src/lib/case-system/results/scResults.ts` `parentAsk` (beside `LEADING_ITEMS`; `parentIsAsked` is its yes/no): the first
of `scResults(record).leading` for the person bringing the case, with whether the person said Yes. One reader of "the
child did it": the same `leading` list page 2 draws first (part 1, #790). Whether a party is under 18:
`caseFile/readingStated.ts readingAnswersOf` (the person's Yes first, then the story). The words:
`src/lib/case-system/copy/flowCopy.ts` `CHILD_PARENT_NAME_HINT`.

## Every place

Stored (2):
1. The person's Yes: `builder.initialAnswers["sc-party-is-minor"]` (`caseFile/readingStated.ts` `PARTY_IS_MINOR_ANSWER`),
   written by the one writer (`writeAnswer`) from the Parties step.
2. Their No or "I'm not sure": `caseFile.offerChoices["story:partyIsMinor"]` (`PARTY_IS_MINOR_OFFER`), kept by the shared
   handler (`app/_components/offerChoiceSave.ts`, through `UseSuggestion`).

Worked out (3):
3. `src/lib/case-system/caseFile/readingStated.ts:117` `readingAnswersOf`: the person's Yes first, else the story's
   checked words.
4. `src/lib/case-system/flow/storyStated.ts:215` `withStoryStated`: a No or "I'm not sure" leaves out the story's
   `partyIsMinor` from `readStated`, so every page built by `flowCaseFileOf` reads nothing.
5. `src/lib/case-system/results/scResults.ts:172` `parentAsk` / `parentIsAsked`, from `scResults` (`leading`, line 241).

Shown (2):
6. `app/_components/PartiesStep.tsx:276` (the Parties step, page 1 for Small Claims, `app/builder/_flow/CaseQuestions.tsx`;
   also inside `app/_components/IntakeReviewPanel.tsx`): the first other party's entry offers the words with the source
   link and its checked day (the child item's own `sourceUrl` and `verifiedAt`), until Yes.
7. `app/builder/_flow/ResultsBlocks.tsx:91` (page 2): draws the child item first (part 1); unchanged; it goes after No or
   "I'm not sure" (point 4).

Asked anywhere else (0): the other party's name is asked only on the Parties step (one asker, `caseFile/heldAnswer.ts`);
`missingFacts.ts:83` never asks `otherParty` as a question; no form box or chat question asks it. "Under 18" is offered
nowhere else.

Not changed, with the reason: Form 7A's defendant boxes take whatever name the person enters (`forms/formContext.ts`);
nothing is filled from the story (check 21). Civil and Family: `scResults` is Small Claims only, so no offer there.

Count: 7 places; 5 files changed (scResults.ts, readingStated.ts, storyStated.ts, flowCopy.ts, PartiesStep.tsx), plus the
checks in `scripts/verification/verifyReadingStated.ts` (26b) and the live rows for B1 and D1 in
`tests/browser/acceptance/small-claims-journeys.spec.ts`.

## How searched

- `grep -rn partyIsMinor src app`: catalogueConditions.ts, readingStated.ts, scResults.ts, storyStated.ts; the generated
  conditions list the 11 gated items (kinds: vandalism, drone and ball, injury at school or daycare, school board, elder
  financial abuse, sued as parent, overhanging branches).
- `grep -rn storyPartyOffers app src` and `grep -rn PartiesStep app`: the Parties step and its two hosts.
- `grep -rni "other party's name|name of the other|who are you suing|under 18"` over copy/, missingFacts.ts,
  heldAnswer.ts and the question bank: no other asker.
- `grep -rn "offerChoicesOf|understoodOfferKey|withOfferChoice"`: how a story value's No and "I'm not sure" are kept and
  read (`caseFile/offerChoice.ts`, `flow/storyStated.ts withStoryStated` given `choices` by `flowCaseFileOf`).
- `grep -rn "Object.entries(.*answers"` over app and src: no screen lists every answer id, so the new id shows nowhere raw.
- B1's screens from live run 49444661988: "Defendant 1 · A person · From your story", no name and no parent shown today.
