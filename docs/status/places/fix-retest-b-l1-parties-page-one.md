# Places list: parties, page 1 and "Your case, together" (bundle 2 of the owner's retest of test B and the L-1 round, 27 Dec 2026)

One PR bundling the branches below by area (site owner, 27 Dec 2026: "Bundle into 2 PRs ... each PR is one area"). Each branch's own list is kept beside this one; their sections are joined here under each heading.

## The fact

### From fix-intake-top-and-page-one-lines.md: the intake opens at its top with no cursor placed; page 1 shows what the story already gave (owner's retest of test B, 27 Dec 2026, item 3; live test of L-1, item 8)

- Retest B item 3: "Page 1: the claim number shows as a 'from your story' line (it showed only from page 2). Intake opens at
  its top (it opened partway down, cursor in 'City or municipality'). Both reported fixed before; prove them live this time."
- L-1 item 8: "Intake opened partway down with the cursor in 'City or municipality' (screenshot 3), reported fixed twice: find
  the real cause and prove it live."

Courts and sides: every court and side (the intake's start page is one for all; page 1 is the case's first page).

**Causes (read in the code):**
- The intake's start page (app/page.tsx with ?path=, drawn by HomeLocationGate.tsx) scrolls the "City or municipality" box to
  the MIDDLE of the window and puts the cursor in it each time it opens: the effect at HomeLocationGate.tsx:321
  (`scrollAndFocus(cityRef.current)`, block "center", from #370). #956 fixed page 1 of the case (builder/_flow/
  CaseQuestions.tsx) and searched only app/builder, so the start page kept doing it.
- Page 1 (CaseQuestions.tsx) holds the facts the story gives (builder.storyHeld, the reading's answers) and never asks them,
  but draws no line for them: the claim number, the court office and "What you accept you owe" appeared first on page 2. B3a
  was not in #956 (its places list said "Not in this part"), though it was reported fixed.

**The fix:**
- HomeLocationGate.tsx: the start page opens at the window's top; no box gets the cursor by itself.
- Page 1 draws, under its heading, each fact the story gave that page 1 would otherwise ask, with page 2's own line source
  (flowAnswers.ts `flowAnswerLines`, through the new `pageOneStoryLines`: the lines still waiting for page 2's confirmation,
  the claim number first) and the approved words "(from your story, not yet confirmed)" (flowCopy.ts STORY_NOT_CONFIRMED).

### From fix-l1-party-rows.md: one row per party, never split, blanked, copied or moved (owner's live test of L-1, 27 Dec 2026, items 1, 3 and 4)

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

### From fix-l1-cpa-questions.md: the start date in writing, and the letter that cancels (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

- Item 5: "Never invent a source or a fact ... Because it matters in law (CPA 2002 s. 26(1)(b) ... s. 26(2) if not
  specified), ASK: 'Was the October 1 start date written in the quote?' (yes / no / I'm not sure)."
- Item 6: "Laura never said she cancelled. ASK whether her November 10 letter said she was cancelling the agreement; the proof
  for cancelling is that letter (if yes), not the texts. The November 10 letter is proof of the demand for the refund, never
  proof of the agreement. Each document's purpose comes from what the story says it is."

Courts and sides: Small Claims, the consumer bringing a claim in a kind whose checklist carries CPA s. 26 (the deposit and
contractor kinds); the person sued is never asked. Seen on L-1.

Two facts, each held once, as the answer to its own page-1 question (the record's answers by question id, as every fact with
no slot: missingFacts.ts flowQuestions):
- `startDateWritten` ("sc-start-date-in-writing"): whether the work's start day the story gives was written in the
  agreement. Asked only when the story gives a start day (the code's work-due event) and a written agreement, and the start
  day's own sentence does not already name the agreement (then the story answers it: obligationDates.ts agreementOf).
- `letterCancelled` ("sc-letter-cancelled"): whether the person's own dated letter or email said they were cancelling.
  Asked only when the kind's checklist has a cancellation item, the evidence the story gives holds a dated letter or email,
  and the story never says "cancel" (then the story answers it).

**Page 1 shows only which case it is (site owner, 27 Dec 2026, on this PR):** "Amount: keep it on page 2 only. Page 1 shows who and which case (parties, claim number, court office); the money is shown and confirmed on page 2, so it isn't shown twice." One owner: src/lib/case-system/caseFile/flowAnswers.ts:199 pageOneStoryLines, limited by PAGE_ONE_STORY_IDS (:206); drawn by app/builder/_flow/CaseQuestions.tsx (case-questions-story-line); checked over every saved story by test:change-lands check 8.

## Every place

### From fix-intake-top-and-page-one-lines.md: the intake opens at its top with no cursor placed; page 1 shows what the story already gave (owner's retest of test B, 27 Dec 2026, item 3; live test of L-1, item 8)

(Line numbers are before the edit.)

- [app/_components/HomeLocationGate.tsx:321](app/_components/HomeLocationGate.tsx#L321): the City scroll and focus (removed); :325 the reading's suggestion scroll (kept: it follows the person's own press).
- [app/_components/scrollFocus.ts](app/_components/scrollFocus.ts): `scrollAndFocus`, still used by the suggestion.
- [app/builder/_flow/CaseQuestions.tsx:287](app/builder/_flow/CaseQuestions.tsx#L287): page 1's top; its own top keeping (#956, :120) unchanged.
- [src/lib/case-system/caseFile/flowAnswers.ts:191](src/lib/case-system/caseFile/flowAnswers.ts#L191): `flowAnswerLines`, page 2's lines; `pageOneStoryLines` (new) beside it.
- [src/lib/case-system/copy/flowCopy.ts:137](src/lib/case-system/copy/flowCopy.ts#L137): STORY_NOT_CONFIRMED, the approved words.

### From fix-l1-party-rows.md: one row per party, never split, blanked, copied or moved (owner's live test of L-1, 27 Dec 2026, items 1, 3 and 4)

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

### From fix-l1-cpa-questions.md: the start date in writing, and the letter that cancels (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

**Stored:** `sections.answers` by question id and `unknownQuestions` (read as `file.answers` / `file.unknownQuestions`,
[src/lib/case-system/caseFile/caseFile.ts](src/lib/case-system/caseFile/caseFile.ts)); no slot, no second store.

**Worked out (one owner, new):** [src/lib/case-system/caseFile/cpaQuestions.ts](src/lib/case-system/caseFile/cpaQuestions.ts):
whether each question applies to the kind, the start day and the paper, the letter, whether the story already answers, the
question's words, and the answer as read.

**Registered (the existing fact tables, each one line, as estimateExceeded):**
- [src/lib/case-system/caseFile/missingFacts.ts](src/lib/case-system/caseFile/missingFacts.ts) FLOW_QUESTIONS and flowQuestions (when page 1 asks, and its words).
- [src/lib/case-system/caseFile/factRegistry.ts](src/lib/case-system/caseFile/factRegistry.ts) (whom: the consumer bringing it, a kind with s. 26).
- [src/lib/case-system/caseFile/factsOfQuestion.ts](src/lib/case-system/caseFile/factsOfQuestion.ts), [factRecord.ts](src/lib/case-system/caseFile/factRecord.ts), [factTypes.ts](src/lib/case-system/caseFile/factTypes.ts), [factMeanings.ts](src/lib/case-system/caseFile/factMeanings.ts), [factPlaces.ts](src/lib/case-system/caseFile/factPlaces.ts), [reviewGroups.ts](src/lib/case-system/caseFile/reviewGroups.ts), [pageOneReading.ts](src/lib/case-system/caseFile/pageOneReading.ts) (a new "code" answer: the story's own words, read by code).
- [src/lib/case-system/intake/questionBank.ts](src/lib/case-system/intake/questionBank.ts) (the two questions).

**Used (item 6, which evidence proves the cancellation):** [src/lib/case-system/results/evidenceCovers.ts](src/lib/case-system/results/evidenceCovers.ts)
`evidenceLinksOf`: a checklist item whose name says the agreement was cancelled takes only evidence whose own words say
cancel, or the letter the person said cancelled (Yes); [src/lib/case-system/results/scResults.ts](src/lib/case-system/results/scResults.ts) passes the answer.

**Shown:** page 1's questions (CaseQuestions.tsx, through FLOW_QUESTIONS, no change of its own); page 2 "Your case,
together" (the answer as a confirmed line, through reviewGroups); the Overview's checklist "covered by" list and the
Documents page's "Shows" line (both read evidenceLinksOf through scResults); the preparation bar (caseCheck.ts, through the
same links).

**By file:line (bundle 2's tree; 22 places):**
- src/lib/case-system/caseFile/cpaQuestions.ts:22-23 (the two question ids), :79 asksStartInWriting, :85 asksLetterCancelled, :91 startInWritingWords, :96 letterCancelledWords, :102 answerOf, :108 cancellingLetterOf (owner).
- src/lib/case-system/caseFile/missingFacts.ts:232-233 (FLOW_QUESTIONS rows), :291-292 (when page 1 asks).
- src/lib/case-system/caseFile/factRegistry.ts:118-119.
- src/lib/case-system/caseFile/factsOfQuestion.ts:27-28, :193-194.
- src/lib/case-system/caseFile/factRecord.ts:48 (FACT_IDS).
- src/lib/case-system/caseFile/factTypes.ts:100-101.
- src/lib/case-system/caseFile/factMeanings.ts:64-65.
- src/lib/case-system/caseFile/factPlaces.ts:214-215.
- src/lib/case-system/caseFile/reviewGroups.ts:18.
- src/lib/case-system/caseFile/pageOneReading.ts:60-61 (the "code" route).
- src/lib/case-system/intake/questionBank.ts:745, :760.
- src/lib/case-system/results/evidenceCovers.ts:123 evidenceLinksOf, :139 (the cancellation item takes only the cancelling letter).
- src/lib/case-system/results/scResults.ts:25, :392 (passes cancellingLetterOf).

## How searched

### From fix-intake-top-and-page-one-lines.md: the intake opens at its top with no cursor placed; page 1 shows what the story already gave (owner's retest of test B, 27 Dec 2026, item 3; live test of L-1, item 8)

- `grep -rn "scrollIntoView\|scrollAndFocus\|\.focus(" app/_components/HomeLocationGate.tsx app/_components/scrollFocus.ts`, then over all of app (not only app/builder, the gap of #956).
- `grep -n "storyHeld\|STORY_NOT_CONFIRMED\|storyNoteWithoutQuote" app/builder/_flow/CaseQuestions.tsx` (page 1 drew none).

### From fix-l1-party-rows.md: one row per party, never split, blanked, copied or moved (owner's live test of L-1, 27 Dec 2026, items 1, 3 and 4)

- `grep -rn "partyOfOffer\|withOfferAccepted\|nameBoxesOfOffer"` over app and src (the callers above).
- The investigator's run of every writer (`writeParties` callers: PartiesStep, usePartiesSave in OtherPartySuggestion,
  CaseTogether, WaitingChange, CasePeople) and the words "Add another defendant", "Company's full legal name".

### From fix-l1-cpa-questions.md: the start date in writing, and the letter that cancels (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

- `grep -rn "estimateExceeded\|ESTIMATE_QUESTION"` over src and scripts/verification (every table a page-1 yes/no fact is in:
  the list above).
- `grep -rn "evidenceLinksOf("` (one caller, scResults.ts:384) and `grep -rn "cancel"` in evidenceCovers.ts (none before).
- The words on screen: "The work did not start, and the agreement was cancelled" (sc-goods-and-services-1.ts, the kind's own
  item; not changed), "The cancellation notice".

## Owner

### From fix-intake-top-and-page-one-lines.md: the intake opens at its top with no cursor placed; page 1 shows what the story already gave (owner's retest of test B, 27 Dec 2026, item 3; live test of L-1, item 8)

The start page's opening: HomeLocationGate.tsx. Page 1's story lines: `pageOneStoryLines` (flowAnswers.ts), over page 2's `flowAnswerLines`.

### From fix-l1-party-rows.md: one row per party, never split, blanked, copied or moved (owner's live test of L-1, 27 Dec 2026, items 1, 3 and 4)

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

### From fix-l1-cpa-questions.md: the start date in writing, and the letter that cancels (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

cpaQuestions.ts for both facts; evidenceLinksOf for which item a piece of evidence proves.
