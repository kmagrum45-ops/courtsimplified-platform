# Places: feat/own-claim-party-from-story

Round of 10 Dec 2026, Part 3.7 (third of three PRs). The site owner's 11 Dec addition: the someone else the person being sued's own claim is against "is read from the story first (T2: Stoneline Concrete Ltd.), shown 'from your story, not yet confirmed'", and fills Form 10A's "Defendant by Defendant's Claim" boxes only once the person says Yes (check 21).

**The fact:** `ownClaimParty` (no "name" in the id: verifyReadingStated check 6 keeps every fact id free of it, and reads names only by label), the name of a person or company other than the one suing the person, whom the story says is responsible instead (T2: "The gravel base and the concrete were done by my subcontractor Stoneline Concrete Ltd., ..."; "I think if anyone owes her it's Stoneline, not me."). States no law.

## Every place

Read (before: nowhere; after: 1 owner):
- src/lib/case-system/caseFile/readingStated.ts:76-91 `READ_FACTS`: NEW `ownClaimParty` (type "name"), so the checked AI reading reads it from the story. The name checks already there apply (written in the quote word for word, a name by its type, never a bracketed label left unrestored: `valueInQuote`, :348-355). Names still reach the model only as labels (privacy/nameLabels.ts), as for `otherParty`.
- src/lib/case-system/flow/storyStated.ts:70 `READING_ONLY_FACTS`: NEW entry, so no rules reader stands under it (owner, 10 Dec 2026: Part 2 story facts via storyReadOf + grounding, no new patterns).
- NEW src/lib/case-system/parties/ownClaimParty.ts `ownClaimPartyFromStory(file, sections, signedIn)`: the one reader of it, through `storyReadOf(withStoryStated(...))` as `readOtherPartyAddress` does (parties/otherPartySuggestion.ts:50). Signed in only. Nothing when: the person is not the one being sued; a name is already held under form10A.ts `OWN_CLAIM_PARTY_ID`; the name is the other side's (the parties record's names, or the reading's `otherParty`). Its kind is the name's (parties.ts `isCompanyName`); a person's name is split at its last space, as parties.ts `withNameParts` does.

Offered (1 place):
- app/builder/_flow/OwnClaimPartyBoxes.tsx (from #785): above the boxes, while no name is held, "Stoneline Concrete Ltd." with "(from your story, not yet confirmed)" (flow/storyNotes.ts `storyNoteWithoutQuote`, the one place that words a story note) and Yes / No / I'm not sure (app/_components/UseSuggestion.tsx, the shared offer: No and Not sure are recorded once and never offered again). Yes saves the kind and the name as the person's answers; nothing is put in a box before that.
- src/lib/case-system/copy/flowCopy.ts NEW `OWN_CLAIM_PARTY_OFFER(name, kind)`: the offer shows the kind with the name ("Stoneline Concrete Ltd. (a company or business)"), so Yes confirms both (review of 13 Dec 2026: Yes saved a kind the person never saw). Its No / Not sure key is `ownClaimPartyOfferKey` (letters and digits of the name), since the shared store refuses a key with an apostrophe, "&" or an accent.
- app/builder/_flow/CaseQuestions.tsx: passes the offer to the boxes (the page's reading sections and signed-in state, as PartiesStep.tsx:155-160 reads them).

Filled (unchanged): src/lib/case-system/forms/maps/form10A.ts `ownClaimPartyOf` reads only the saved answers, so an offer not yet accepted fills no box (check 21).

Not changed: whom the claim is against ("Someone else") is still chosen by the person; the boxes, and so the offer, appear after that choice.

Courts: Small Claims only (Form 10A). Civil and Family do not ask it.

## Owner

- What the story states: flow/storyStated.ts `storyReadOf` (the checked reading).
- The someone else from the story: parties/ownClaimParty.ts `ownClaimPartyFromStory`.
- The saved name: page 1's answers under form10A.ts `OWN_CLAIM_PARTY_ID`.

## How searched

- `grep -rn "otherPartyStreet" src app` (the pattern followed: READ_FACTS, checks, READING_ONLY_FACTS, reader, offer).
- `grep -rn "readOtherPartyAddress\|namedOtherParty" app src`
- `grep -rn "\[name\|withNameLabels\|withRealNames" src/lib` (names reach the model only as labels).
- `grep -rn "OWN_CLAIM_PARTY_ID\|ownClaimPartyOf" app src`
- Read: readingStated.ts:76-91, :340-360, :540-580; storyStated.ts:60-90; otherPartySuggestion.ts:30-80; PartiesStep.tsx:150-165; UseSuggestion.tsx:41-140; offerChoice.ts:26-34; parties.ts:98, :430-450.
