# One confirmation of what the story gives (T4 items 2 and 3)

Site owner's live test of 20 Dec 2026, story T4 (Marcus Bell v. Daniel Kovac):

- Item 2: page 1 asks only what the story did not answer. The per-line Yes / No / I'm not sure on a value the story gives is
  deleted.
- Item 3: one confirmation on "Your case, together", grouped You, The other side, Witnesses and others, What happened, Money,
  Court and Your evidence, with one "Yes, this is right". Never "Your name: Not known yet" when the story gives the name. When
  the story and the start disagree: "Your story says Barrie. You entered Ottawa at the start. Which is right?" A typed place
  is shown in proper case.

## The fact

The party details and people the story gives (the checked reading, item 1b: storyReadOf, and the story's own sentences), not
yet the person's. They are shown once, on page 2, and made the person's by its one "Yes, this is right".

## Every place

Stored:

- `src/lib/case-system/parties/parties.ts` PartiesRecord (`list`, `declined`, `people`): what a Yes writes. The one writer is
  `app/_components/caseWrite.ts` writeParties. A story value is never stored before the person's Yes; it is worked out each
  time from the reading.
- `src/lib/case-system/caseFile/caseFile.ts:163` `readPeople`: the people the reading kept (item 1b), not yet the person's.
- `sections.story.location` (the start's city), read by `src/lib/case-system/intakeStory.ts:41` locationOf.

Worked out (1 owner each):

- `src/lib/case-system/parties/otherPartySuggestion.ts:90` storyPartyOffersOf. This is the offers: the reading first, then
  the story's sentences, then answers. Its callers are PartiesStep.tsx:183, formContext.ts:55 (the form boxes that wait) and
  otherPartySuggestion.ts:115 and :135 (the name and address suggestions).
- `src/lib/case-system/parties/parties.ts:626` storyPartyOffers. It drops an offer for a detail already held, so the start's
  city hides the story's (`withStartLocation`, parties.ts:484, applied by caseFile.ts:720). Today the story's "Barrie" is
  silently dropped for T4: no place shows the disagreement. This is the conflict to find.
- `src/lib/case-system/parties/parties.ts:686` withOfferAccepted, :703 withOfferDeclined, :724 withOfferUnsure. These are the
  three choices' changes.
- `src/lib/case-system/flow/reviewLines.ts` reviewLines. This is page 2's lines, ungrouped.
- `src/lib/case-system/caseFile/storyLines.ts:189` ownPartyLines. This is the person's own lines (`nameAlways` gives "Not
  known yet").

Shown, each per-line Yes / No / I'm not sure on a read value (8 places):

1. `app/_components/PartiesStep.tsx:342`: each story offer in a party's entry (page 1 and the review's Parties step).
2. `app/_components/PartiesStep.tsx:387`: "Your story also names:" offers.
3. `app/_components/PartiesStep.tsx:336`: the story's "under 18" (the parent's name).
4. `app/builder/_flow/OwnClaimPartyBoxes.tsx:62`: the someone else of the person's own claim, from the story.
5. `app/builder/_flow/CaseTogether.tsx:210`: page 2, the other side's name (OtherPartySuggestion).
6. `app/builder/_flow/CaseTogether.tsx:213`: page 2, their address (OtherPartyAddressLine → OtherPartySuggestion).
7. `app/cases/_components/CaseFilePanel.tsx:129`, `:140` and `:194`: the case page, the name and the address.
8. `app/_components/OtherPartySuggestion.tsx:109`: the one control (5, 6 and 7 draw it).

Page 2's lines (`app/builder/_flow/CaseTogether.tsx` WhatWeHave): the person's own lines (:200), the other side (:208), the
review lines (:215), the claim against (:243), the story's events (:253) and the one "Yes, this is right" (:256).

The start's city as typed ("ottawa"): every reader of locationOf. These are caseFile.ts:717 and :720 (file.location, and the
person's own city on the Parties step), IntakeReviewPanel.tsx:316, intakeReview.ts:198, intakeStory.ts:48 and :75,
PartiesStep.tsx:142 and otherPartySuggestion.ts:93.

Browser checks that press the per-line choices:

- `tests/browser/acceptance/small-claims-journeys.spec.ts:564` acceptOtherParty: (y1) offered and accepted, on page 1.
- `:548` storyKindShown: (E1), the kind on page 1.
- `:1439`: (E2) presses the address suggestion's Yes.
- `tests/browser/ask-once-pages.spec.ts:685`.
- `tests/browser/walkthrough.spec.ts`.
- `scripts/verification/verifyOtherPartyOneOwner.ts`.

## Owner

- The parties and people to confirm, and the start conflicts: `src/lib/case-system/parties/otherPartySuggestion.ts`, a new
  `confirmationOf`, built on storyPartyOffersOf (no second reader). The conflicts are a new `startConflicts` in parties.ts,
  the same offers against the record without what the start holds.
- The one "Yes": parties.ts, a new `withAllConfirmed`, which is withOfferAccepted for each offer plus the people added.
- Page 2's groups: `src/lib/case-system/flow/reviewLines.ts`, a new `reviewGroupOf`, one map for every reviewed fact.
- A place in proper case: `src/lib/case-system/caseFile/factTypes.ts`, a new `placeShown`, applied by intakeStory.ts locationOf
  (the one reader of the start's city), so every reader above shows "Ottawa".

This PR changes places 1, 2, 5 and 6, and page 2's lines (all in the Small Claims two pages).

Not changed, and why:

- Place 3, "under 18": not in T4, and it writes a page 1 answer, not a party detail.
- Place 4, the someone else of the person's own claim: not in T4, and it fills Form 10A's boxes.
- Place 7, the case page: it is not page 2. The case page says a read value is "confirmed on Your case, together".
- The review's Parties step (IntakeReviewPanel.tsx:610): Civil and Family keep the per-line offers until their two pages.

Each of these is listed in the report as found, not fixed.

## How searched

- `grep -rn "<UseSuggestion\|<PartiesStep\|<OtherPartySuggestion\b" app`.
- `grep -rn "withStartLocation(\|storyPartyOffersOf(\|partiesRecordOf(\|locationOf(" app src`.
- `grep -rn "Your case, together\|I'm not sure\"\|Yes, this is right" app src`, which is the words.
- `grep -rln "parties-offer-yes\|other-party-suggestion\|other-party-address-suggestion\|data-suggested" tests scripts`.
- `grep -rn "confirmStory\|STORY_CONFIRM_YES\|nameAlways\|readPeople" app src`.

## Files changed

- `src/lib/case-system/parties/parties.ts`: `startConflicts`, `withStartChoice`, `withAllConfirmed`.
- `src/lib/case-system/parties/otherPartySuggestion.ts`: `partiesToConfirmOf`, `readPersonKey`, and `givenOf` (shared with
  storyPartyOffersOf). partiesRecordOf now holds the start's city for a case with no party saved.
- `src/lib/case-system/caseFile/storyLines.ts`: ownPartyLines and otherPartyContactLines take `waiting`, and the other side's
  business name is shown.
- `src/lib/case-system/caseFile/reviewGroups.ts` (new): `REVIEW_GROUP_OF_FACT`, a map by fact in the case file module.
- `src/lib/case-system/flow/reviewLines.ts`: `reviewLineFact`, `reviewGroupOf`.
- `src/lib/case-system/copy/flowCopy.ts`: `TOGETHER_GROUPS` (the owner's words), `START_CONFLICT_ASK` (the owner's words),
  and the people's intro (our own words: the people the story names are confirmed on page 2).
- `src/lib/case-system/caseFile/factTypes.ts`: `placeShown`.
- `src/lib/case-system/intakeStory.ts`: locationOf shows the city in proper case.
- `app/_components/PartiesStep.tsx`: `confirmOnPageTwo`, the kind the story's name brings, and Change on a kind.
- `app/builder/_flow/CaseQuestions.tsx`: page 1 passes `confirmOnPageTwo`.
- `app/builder/_flow/CaseTogether.tsx`: the groups, the conflict, the people and the one Yes for the parties.
- `app/_components/OtherPartySuggestion.tsx`: `usePartiesSave` (the one save, pulled out), `usePartiesToConfirm`,
  `WaitingChange`, and OtherPartyAddressLine `waits`.
- Checks: `scripts/verification/verifyOneConfirmation.ts` (`test:one-confirmation`, new, in CI), and the live spec's (2),
  (T4-2), (T4-3) and (y1) rows (journeyRows.ts, small-claims-journeys.spec.ts).

## After main took item 7 (#916)

Item 7 added the fact `estimateExceeded` (the person's own answer to the approved s. 10 estimate question). Page 2 can list it,
so test:one-confirmation check 2 failed until it had a group: it is placed under Money (`caseFile/reviewGroups.ts`), beside
the other price facts.
