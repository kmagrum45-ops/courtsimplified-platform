# Places: every party detail the story gives is kept and fills every place the box map lists (owner, 28 Dec 2026, top priority)

## The fact

Each party detail the story writes (the other side's street, city, province, postal code, phone, email) is read once by the
checked reading and fills every place the box map lists for it, with the same value, before and after "Yes, this is right".
M-1 (owner's Chrome test, production case cec60a50): "TEST Rideau Movers Inc., 2250 TEST Walkley Road, Unit 6, Ottawa, Ontario
K1G 3T4, email bookings@rideaumovers-test.example, gave me a written estimate, ... to move me from 77 TEST Bank Street" lost
all five details: the one checker of the reading refused them as "the person's own address", because the person ("me") is
named later in the sentence, after the company's own address block.

## Every place

Item E (the same story, the same address block): once kept, the company's postal code and email were printed in Form 7A's
reasons, because the sentence also tells the estimate's day and amount, so the reasons' party-detail rule (claimReasons.ts
onlyPartyDetails) kept it whole. The reasons' one reader takes party details out: src/lib/case-system/parties/parties.ts:1021
(storyWithoutPartyDetails), now with src/lib/case-system/parties/parties.ts:1035 (withoutContactBlocks); its one caller
src/lib/case-system/forms/formContext.ts:38 (reasonsOf), which gives ctx.reasons to the code's reasons
(src/lib/case-system/forms/claimReasons.ts) and to the draft and its match check (src/lib/case-system/forms/reasonsDraftCase.ts:45,
app/api/case/reasons-draft/route.ts:111). Proven by test:claim-reasons 4b (every story) and test:parties-record 9e.

Stored:
- the reading's stated facts, kept by the one checker: src/lib/case-system/caseFile/readingStated.ts:1029 (checkedStated),
  called once from src/lib/case-system/flow/storyStated.ts:257 (withStoryStated).

Worked out:
- whose a detail is: src/lib/case-system/caseFile/readingStated.ts:836 (whyNotOtherSide), its callers
  src/lib/case-system/caseFile/readingStated.ts:939 and :940 (person's own details, other side's province, postal code, phone,
  email) and src/lib/case-system/caseFile/readingStated.ts:1117 (other side's street and city).
- the details offered from the story: src/lib/case-system/parties/otherPartySuggestion.ts:63 (readPartyDetails), :116
  (storyPartyOffersOf), read through src/lib/case-system/caseFile/partyReadFacts.ts:18.

Shown (all read the offers or the parties record, never their own copy):
- page 1's Parties step and page 2's confirm list: src/lib/case-system/parties/otherPartySuggestion.ts:137
  (partiesToConfirmOf), src/lib/case-system/flow/pageTwoParties.ts;
- after Yes, every page's "Their address" lines: src/lib/case-system/caseFile/storyLines.ts:210 (heldOtherAddresses);
- the form boxes: src/lib/case-system/forms/formContext.ts:68 (storyWaitsOf) and src/lib/case-system/forms/formMap.ts:188.

Count: 1 checker rule (whyNotOtherSide) behind 3 call sites; every page and form reads its result through the 2 owners above.

The free check (box map, owner's correction of 28 Dec 2026: every place the box map lists, same value, before and after Yes,
never asked again): scripts/verification/verifyBoxMapStories.ts:1, story facts scripts/verification/boxMap/storyFacts.ts:57
(M-1 added), saved readings scripts/verification/fixtures/saved-readings/M-1.json (new), order
scripts/verification/savedReadings/savedCase.ts:62.

Item A, the reading half (the owner's Chrome test of M-1, 28 Dec 2026): the s. 10 answer (the other side's estimate and a
charge over it) is kept when the estimate's sentence and the charge's sentence, up to four sentences on, show it together;
the story's passage is kept as the quote. Worked out at src/lib/case-system/caseFile/readingStated.ts:1176 (checkedStated),
the span ESTIMATE_SPAN beside quoteShowsAnswer. Read by page 1's asker (caseFile/missingFacts.ts:295) and by the answer the
story gives (readingStated.ts readingAnswersOf, storyAnswers), shown on page 2 to confirm. M-1's saved reading: refused
before ("the quote does not show the answer"), kept after. The kind half (which kinds carry the point) is its own PR.

Item F (the same Chrome test): people are never documents. An evidence piece that is nothing but a person the reading kept
(every word one of their name, title or organisation: M-1's "Crew lead TEST Kevin Marsh.") is not held as evidence, and a
contact or someone involved named that way is held as a witness. Worked out at src/lib/case-system/flow/storyStated.ts:283
(withStoryStated, where the reading's evidence and people are joined; people are now checked before the evidence) and
src/lib/case-system/results/evidenceCovers.ts:90 (onlyAPerson, the one test); the upload list
(evidenceCovers.ts:77 uploadableEvidenceOf) leaves out such a piece for a person of any role. Read by "Evidence you
have" (page 2, Overview, Case file), the witness lists (Form 13A Name of Witness, the Parties step) and the documents bar.
M-1 box map: 13A Name of Witness 1 "TEST Kevin Marsh" FAIL before, PASS after; Dana's reply stays evidence.

## How searched

- grep `otherPartyStreet`, `whyNotOtherSide`, `checkedStated(` in src and app (callers above; one caller of checkedStated).
- Ran the checker on M-1's saved reading (scripts, not committed): rejected otherPartyStreet, otherPartyCity,
  otherPartyProvince, otherPartyPostalCode, otherPartyEmail, all "the person's own address".
- Ran the box-map check on main with M-1 added: 31 M-1 rows FAIL (page 1, page 2, overview, Case file, Form 7A's defendant
  boxes), while S4's company written the same way ("I am suing TEST Lakeshore Event Hall Inc., 880 ...") passes.
- grep the words "Their address" in the check (fields.ts:184): the after-Yes line with a name ("Their address: TEST Brandon
  Hughes: 310 ...", storyLines.ts:217) is not read as the party's, so F-1, S1 and L-1 rows report "(no line)" though the page
  shows it (a stale check, not a lost detail).

## Owner

src/lib/case-system/caseFile/readingStated.ts whyNotOtherSide: the one rule of whose a detail the story writes is.
