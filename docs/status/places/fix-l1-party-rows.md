# Places list: one row per party, never split, blanked, copied or moved (owner's live test of L-1, 27 Dec 2026, items 1, 3 and 4)

## The fact

- Item 1 (BLOCKER): "one party list in the case record; each party is one row holding its name, kind, other/business name,
  address and phone together. Adding, changing or confirming a party never splits a row, blanks a name, copies a person into
  a new row, or moves an address or business name to another row."
- Item 3: "One address may serve several defendants: offer 'Same address as Defendant 1', copying the phone too."
- Item 4: "Every page shows every defendant with their address ... The Overview must not ask again for an address already
  given."

Courts and sides: every court and side (the parties record is one for all; Small Claims first seen, L-1).

**Causes (reproduced on L-1's saved real reading with the site's own functions, free; .inv/sim.ts):**
- Page 1 draws an empty Defendant 1 row; the story's name for it ("TEST Mike Doyle") waits as an offer. The address typed
  into that row's boxes is saved on the nameless row. On "Yes, this is right" `withOfferAccepted` looks for Mike by name
  (`partyOfOffer`), finds no row, reuses a blank row only when it holds NO details (parties.ts:835), so Mike becomes a new
  row: an address with no name, and Mike with no address.
- "Add another defendant": `offersFor` (PartiesStep.tsx:257) puts every unmatched other:1 offer on EVERY nameless defendant,
  so Defendant 2 showed Mike; `storyPartyOffers` drops the reading's other-party details (the business name) once two other
  parties are held (`oneOther`, parties.ts:733/737), so Brightline left Defendant 1 and Yes never kept it.
- "A company or business" then "Change" on the story's "Full name" line: `changeStoryLine` opens the boxes of the OFFER's kind
  (person: first and last name), but a company row draws only "Company's full legal name", hidden while a story name is
  offered: no name and no box.
- Item 4 follows: every page reads the other side through `otherPartyOf`, which skips nameless rows, so Mike showed with no
  address (Form 7A's address box empty, the Overview's "still to do").

**The fix (one owner, parties.ts):**
- `partyOfOffer`: an offer for the Nth other party, its name held by no row, is for the Nth other row when that row has no
  name yet, whatever details it holds (so the name, the business name and the address end in one row).
- `offersOfParty` (new, the one owner of which offers a row shows): an offer shows only on the row `partyOfOffer` gives; never
  on every nameless row. PartiesStep reads it.
- `storyPartyOffers`: the reading's business name for the first other party is kept with more than one other party when it
  is offered under that party's name (it goes to the row holding that name, never to another); the read address and phone
  name no party and stay for one other party only (test:reading-stated 23, review of 13 Dec 2026).
- `nameBoxesOfOffer(offer, kind)`: the boxes of the ROW's kind (a company's name box for a company row).
- `withSameAddressAs` (new): the address and phone of one party copied to another, offered as "Same address as Defendant 1"
  on every further other party's entry.

## Every place

(Line numbers are before the edit.)

**Stored:** `sections.caseFile.parties` (the one list), written only by [app/_components/caseWrite.ts:102](app/_components/caseWrite.ts#L102) `writeParties`; the `otherParty` slot worked out from it ([src/lib/case-system/caseFile/caseFile.ts:729](src/lib/case-system/caseFile/caseFile.ts#L729)).

**Worked out (parties.ts):** `partyOfOffer` :705; `storyPartyOffers` :727 (`oneOther` :733, `readOther` :737, push :777); `withOfferAccepted` :824; `nameBoxesOfOffer` :849; `withAllConfirmed` :907.

**Callers (5):**
- [app/_components/PartiesStep.tsx:212](app/_components/PartiesStep.tsx#L212) accept, :214 `boxesOfOffer`, :218 `changeStoryLine`, :238 `declineOffer`, :257 `offersFor`, :258 `unheldOffers`.
- [app/_components/OtherPartySuggestion.tsx:94](app/_components/OtherPartySuggestion.tsx#L94), :202 (page 2, the case page and Forms).
- [src/lib/case-system/forms/formContext.ts:73](src/lib/case-system/forms/formContext.ts#L73) (the forms' boxes).
- [src/lib/case-system/parties/otherPartySuggestion.ts:193](src/lib/case-system/parties/otherPartySuggestion.ts#L193).
- [src/lib/case-system/flow/pageTwoParties.ts](src/lib/case-system/flow/pageTwoParties.ts) `pageTwoConfirmOffers` (page 2's Yes).

**Shown:** page 1's Parties step; page 2 "Your case, together"; the case title; the Overview's "Their address"
(OtherPartySuggestion.tsx:155 `OtherPartyAddressLine`); the Forms header (caseFile/formsHeader.ts); every form's defendant
boxes (forms/formContext.ts:94 `defendants = otherPartyOf(file).list`); the preparation bar's form blanks.


**Site files this branch changes (9):**
- [app/_components/PartiesStep.tsx](app/_components/PartiesStep.tsx): page 1 entries (offers per row, Change by row kind, Same address, the against and incorporated questions, the Business name label).
- [app/_components/OtherPartySuggestion.tsx](app/_components/OtherPartySuggestion.tsx): "Their address" lists every defendant.
- [app/builder/page.tsx](app/builder/page.tsx): the case title through `titleNamesOf`.
- [src/lib/case-system/parties/parties.ts](src/lib/case-system/parties/parties.ts): the one owner (partyOfOffer, offersOfParty, storyPartyOffers, nameBoxesOfOffer, withSameAddressAs, againstQuestionOf, withAgainstChosen, asksIncorporated, businessNameOnly, Party.incorporated).
- [src/lib/case-system/caseFile/otherParty.ts](src/lib/case-system/caseFile/otherParty.ts): `together` and `namesTogether`.
- [src/lib/case-system/caseFile/formsHeader.ts](src/lib/case-system/caseFile/formsHeader.ts): the Forms header names every defendant.
- [src/lib/case-system/caseTitle.ts](src/lib/case-system/caseTitle.ts): `titleNamesOf`.
- [src/lib/case-system/copy/flowCopy.ts](src/lib/case-system/copy/flowCopy.ts): SAME_ADDRESS_AS, AGAINST_WORDS.
- [src/lib/case-system/stage-map/citations.ts](src/lib/case-system/stage-map/citations.ts): R_5_06_BUSINESS_NAME (test:stage-map checks it word for word).

## How searched

- `grep -rn "partyOfOffer\|withOfferAccepted\|nameBoxesOfOffer"` over app and src (the callers above).
- The investigator's run of every writer (`writeParties` callers: PartiesStep, usePartiesSave in OtherPartySuggestion,
  CaseTogether, WaitingChange, CasePeople) and the words "Add another defendant", "Company's full legal name".

## Owner

parties.ts: `partyOfOffer` (which row an offer is for), `offersOfParty` (which offers a row shows), `withOfferAccepted`,
`withSameAddressAs`; `writeParties` the one write.

## Items 2 and 9 (added to this branch)

**Item 2, "X of Y":** "when a person is named 'of' a business whose name has no company word ... page 1 asks once: 'Who are
you making the claim against?' ... If the business is chosen, ask whether it is incorporated, with 'I don't know'; with
'I don't know', don't demand a 'full legal name'."

- Owner: parties.ts `againstQuestionOf` (whether and what to ask: the story's person offer with an alsoKnownAs offer whose
  value has no company word, `isCompanyName`; asked once, gone when a row holds either name or either offer is declined),
  `withAgainstChosen` (the answer as rows, reusing a nameless row the person added), `asksIncorporated`, `businessNameOnly`.
  Stored: `Party.incorporated` on the business row in `sections.caseFile.parties` (kept by `readParties`); no second store.
- Shown: [app/_components/PartiesStep.tsx](app/_components/PartiesStep.tsx) only (page 1's Parties step, `parties-against`,
  `parties-incorporated`; the name box label `labelFor`). The rule: citations.ts `R_5_06_BUSINESS_NAME` (test:stage-map
  checks it word for word).
- Searched: `grep -rn "full legal name"` over app and src (flowCopy.ts:243 the label; caseReview.ts:144 shows only when
  no name is held; the family drafts and generated box labels are form labels, not asks).

**Item 9, serving a business:** the service lines already follow each party's kind (caseFile/otherParty.ts
`servedPartiesOf`, nextStepPractical.ts `linesAbout`; shown on the Overview's card, StageAnswerPanel.tsx:2080, and the Forms
tab, app/cases/[id]/forms/page.tsx:108). Live, Brightline was only Mike's business name, so only the individual's line
showed; with items 1 and 2, Brightline is its own company row and r. 8.02 (c) shows (check in test:next-step-practical).
Not in the map: r. 8.02 (k) partnership and (l) sole proprietorship, recorded as a gap in
docs/law-map/gap-sc-serving-sole-proprietorship-partnership-2026-12-27.md, not written.
