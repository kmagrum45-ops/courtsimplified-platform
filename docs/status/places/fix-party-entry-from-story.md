# Places: one entry per party in the parties record from the moment the story is read (owner, 28 Dec 2026, top priority, item 1)

## The fact

Each party the story names is ONE entry in `parties.list` from page 1 on: its name and every detail the story gives on that
entry, each marked "from your story, not yet confirmed" (`Party.fromStory`), and every detail the person types on the same
entry. Page 2's one "Yes, this is right" clears the marks. No page, form or draft reads a party's name or details from
anywhere else. Before this, the story's party was only an offer (parties.ts storyPartyOffers) and a detail typed on page 1
went on a separate entry with no name, which `heldOtherPartyOf` skipped (otherParty.ts: `filter(partyName)`), so
`otherPartyContactLines` and `heldOtherAddresses` showed nothing until Yes put the name on it (M-1: the typed phone).

## Every place

Stored:
- the parties record, `sections.caseFile.parties` (src/lib/case-system/parties/parties.ts:36, type Party; new field
  `fromStory`), read and checked by src/lib/case-system/parties/parties.ts:148 (readParties keeps a mark only on a detail the
  entry holds), written only through app/_components/caseWrite.ts:102 (writeParties; :152 drops the mark of a detail typed
  over, parties.ts:996 withTypedUnmarked) and, on a case page, app/_components/OtherPartySuggestion.tsx:130 (usePartiesSave,
  the same withTypedUnmarked) to POST /api/cases/facts (app/api/cases/facts/route.ts:82, readParties).

Worked out:
- the story's offers: src/lib/case-system/parties/parties.ts:813 (storyPartyOffers; its last filter :905 keeps an offer for a
  marked detail), through src/lib/case-system/parties/otherPartySuggestion.ts:116 (storyPartyOffersOf);
- the choices on an offer: src/lib/case-system/parties/parties.ts:917 (withOfferAccepted clears the mark), :936
  (withOfferDeclined removes a marked value), withOfferUnsure (the same), :1008 (withAllConfirmed clears every mark), and the
  src/lib/case-system/parties/parties.ts:970 (withStoryPartiesHeld: puts the story's offers on the entries, marked; a party
  whose shape "Who are you making the claim against?" asks waits for that answer);
- the other parties held: src/lib/case-system/caseFile/otherParty.ts:98 (heldOtherPartyOf: `list` holds every named entry,
  `held` only a confirmed name);
- the form boxes: src/lib/case-system/forms/formMap.ts:181 (a marked detail waits before any value fills the box),
  src/lib/case-system/forms/formContext.ts:68 (storyWaitsOf).

Written at the story's first reading:
- app/builder/_flow/CaseQuestions.tsx:180 (beside the story's answers and marks, builder.storyHeld, at :160) writes the
  story's parties, marked, through writeParties; the free check's harness does the same at the same step
  (scripts/verification/savedReadings/savedCase.ts, page 1).

Shown (each reads the record above; none keeps its own copy):
- page 1's Parties step: app/_components/PartiesStep.tsx:324 (a marked detail is held, with the step's existing tag "(from
  your story, not yet confirmed)", flowCopy.ts STORY_NOT_CONFIRMED; no new wording);
- page 2: src/lib/case-system/flow/pageTwoParties.ts:37 (pageTwoParties), src/lib/case-system/caseFile/storyLines.ts:175
  (otherPartyContactLines: each other party's typed details shown before its name is confirmed), :210
  (heldOtherAddresses: a marked address is page 2's suggestion, never shown twice), :288 (ownPartyLines: the person's own
  marked details wait for Yes);
- the case page, the Case file and the Forms page: app/_components/OtherPartySuggestion.tsx, app/cases/_components/CaseFilePanel.tsx;
- every form: src/lib/case-system/forms/formContext.ts:97.

Count: 1 stored record, 2 writers (intake, case page), 11 functions changed or added, 1 write added at the story's first
reading. The checks: test:parties-record 9f (the record's rules), test:saved-readings check 9 (M-1's typed phone applied on
the company's entry), the box map before and after Yes (scripts/verification/verifyBoxMapStories.ts; its name groups now give
the reason of the box the name goes in, never a company's unused first-name box).

## How searched

- grep the callers of storyPartyOffersOf, partiesToConfirmOf, otherPartySuggestionOf, otherPartyAddressSuggestionOf,
  storyWaitsOf, pageTwoConfirmOffers, withAllConfirmed, confirmedOnly, storyGivesUnconfirmed (app and src).
- grep `other.held`, `otherNameOffer`, `data-suggested` in app (CaseTogether.tsx:351-357, CaseFilePanel.tsx:53-84,
  OtherPartySuggestion.tsx).
- grep the words "From your story" and "not yet confirmed" (flowCopy.ts, formBoxCopy.ts FORM_BOX_WHY.storyNotConfirmed).
- The free check (scripts/verification/verifyBoxMapStories.ts, the owner's rule of 28 Dec 2026) and test:saved-readings
  check 9 (a typed detail applied) run every story before and after Yes.

## Owner

src/lib/case-system/parties/parties.ts: the parties record and its changes (withStoryPartiesHeld, the offer choices,
withAllConfirmed); otherParty.ts otherPartyOf reads it for every page and form.
