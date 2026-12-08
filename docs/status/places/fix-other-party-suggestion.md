# Places list: fix/other-party-suggestion (the other party the story names, not yet confirmed: one suggestion, the same words on every page)

## The fact

The other party, when the person has not confirmed the name the story gives (they skipped page 1's Parties offer and went
straight to "Show me my case"). Site owner's decision, 8 Dec 2026 (2): every page shows the story's name as a suggestion with
its source and "Is this right?", in the same words on page 2, the case page and the Forms page. One confirmation, anywhere,
updates every page. Form boxes are not filled from a suggestion; they fill only after confirmation. The answer key stays.

Full live run 48076228529 (#701): the 6 otherParty cells. Stories 8 and 8b, stop-and-review route: Page 2 "Not known yet"
(WRONG; key: Jordan Testfield / Alex Testwood); the case page and the Forms page do not show the fact (MISSING). Page 1's
Parties step offered "Name: Jordan Testfield / From your story: / Yes / No, that's not right / I'm not sure" and the person
never pressed one.

## Every place

Stored: the parties record (checkpoint sections.caseFile.parties: list, declined) through caseWrite.ts writeParties (intake),
or POST /api/cases/facts `parties` (a case page; route.ts:65). The case file's `otherParty` slot (a name given elsewhere).
Nothing new is stored. A choice on the suggestion makes the same change to the parties record that page 1's offer makes.

Worked out:
- src/lib/case-system/caseFile/otherParty.ts:56 `otherPartyOf` (held names; the one owner of the CONFIRMED other party). Unchanged.
- app/_components/PartiesStep.tsx:160-166 (the story's name to offer: held name, else storyOffers.ts `offeredOtherParty` with the
  checked reading's name), :169 `storyPartyOffers` (parties.ts:530, the offers, minus declined), :170-185 acceptOffer /
  declineOffer / unsureOffer (the three choices' changes to the record). MOVED to one owner, used by page 1 and the suggestion:
  - NEW src/lib/case-system/parties/otherPartySuggestion.ts `namedOtherParty` (lines 160-166) and `otherPartySuggestionOf`
    (the first other party's name offer, only when otherPartyOf holds no name and the case did not settle it);
  - parties.ts `withOfferAccepted`, `withOfferDeclined`, `withOfferUnsure` (lines 170-185, pure).

Shown (grep `otherPartyOf(`, `data-fact="otherParty"`, `OTHER_PARTY_LABEL`, "The other party", "Parties recorded"):
- app/builder/_flow/CaseTogether.tsx:130 (page 2 "What we have"): "Not known yet" when not held. CHANGED: the suggestion.
- app/cases/_components/CaseFilePanel.tsx:72 (case page and Forms page, through CaseFactsPanel.tsx:21): no line when not held.
  CHANGED: the suggestion as the other party's line.
- app/_components/PartiesStep.tsx (page 1): its own offer per detail. Unchanged on screen; it now reads the shared owner.
- app/builder/_components/IntelligenceOverviewPanel.tsx:170 ("Parties recorded", older overview): held names only. Unchanged:
  a record of what is held, not a suggestion. Not on the Small Claims flow's pages.
- app/cases/[id]/case-file/page.tsx:93 (the case file page): held names only. Unchanged (not one of the three pages the
  decision names; noted).
- Forms (FilledForm, form maps through otherPartyOf): unchanged. They read held names only, so a suggestion never fills a box.

## Files changed

- src/lib/case-system/parties/otherPartySuggestion.ts (new: the one owner of the suggestion)
- src/lib/case-system/parties/parties.ts (withOfferAccepted / withOfferDeclined / withOfferUnsure, moved from PartiesStep)
- app/_components/OtherPartySuggestion.tsx (new: the control and its hook)
- app/_components/PartiesStep.tsx (reads namedOtherParty and the moved changes)
- app/_components/UseSuggestion.tsx (whatAttrs: data attributes on what is offered, for the suggested name's data-fact)
- app/builder/_flow/CaseTogether.tsx (page 2's other party line)
- app/cases/_components/CaseFilePanel.tsx (the case page's and the Forms page's other party line)
- src/lib/case-system/copy/askCopy.ts (OTHER_PARTY_SUGGESTED_ASK, "Is this right?")

## How searched

grep over app/ and src/ for `otherPartyOf(`, `offeredOtherParty(`, `storyPartyOffers(`, `heldOtherName(`, `data-fact="otherParty"`,
`OTHER_PARTY_LABEL`, `FROM_YOUR_STORY`, "Not known yet" near the other party; the run's screens-8-stop-and-review.json text on
each screen.

## Owner

The confirmed other party: otherParty.ts `otherPartyOf`. The suggestion: parties/otherPartySuggestion.ts `otherPartySuggestionOf`.
The three choices' changes: parties.ts. The words and the control: app/_components/OtherPartySuggestion.tsx (UseSuggestion).
