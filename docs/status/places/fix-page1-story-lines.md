# Places list: page 1 shows the story's values as lines, never an empty box (owner's decision of 21 Dec 2026, after T5)

Site owner, 21 Dec 2026, after the live T5 test (production case 2cbdd919, deployed 2e034bbc2: page 1's party entries showed
none of the story's values, because the 20 Dec T4 item 2 rule hid them until page 2): "yes, build the smallest fix, and it
replaces the part of the 20 Dec T4 item 2 rule that hid story values on page 1.

1. Page 1 shows every value read from the story in its party's entry (and the people list) as a plain line: "<label>:
   <value> (from your story, not yet confirmed)", no Yes/No buttons. Page 2's single "Yes, this is right" still confirms
   them. Page 1 still asks only what the story didn't give.
2. Page 1 must never show an empty input box for a detail the story gave (name, street, unit, city, province, postal code,
   phone, email, person/company, business name). Add a live row on T1-T5, desktop and phone, that fails if any such box is
   empty and asking.
3. If a party has nothing left to ask, its entry shows only the lines, with "Change" next to each."

**The fact:** a party detail (and a person the story names) read from the story, not yet confirmed, on page 1.

## Every place

Stored (unchanged): the reading kept with the case, `sections.home.understood` and `home.readFrom` (HomeLocationGate.tsx:382
writes them when the intake opens); nothing new is stored. A story value stays unconfirmed until page 2's Yes
(parties.ts withAllConfirmed), as before.

Worked out (unchanged, the one owner of each):

| Function | file:line | What it gives |
|---|---|---|
| storyPartyOffersOf | src/lib/case-system/parties/otherPartySuggestion.ts:88 | every party detail the story gives (the reading's, checked, and code's own), per party |
| partiesToConfirmOf | src/lib/case-system/parties/otherPartySuggestion.ts:109 | the same offers plus the people the reading kept (page 2's list) |
| STORY_NOT_CONFIRMED | src/lib/case-system/copy/flowCopy.ts:79 | the words "(from your story, not yet confirmed)", already page 2's and the case file's |

Shown (2 places change, 1 read and unchanged):

| Place | file:line | Change |
|---|---|---|
| Page 1, the Parties step in a party's entry | app/_components/PartiesStep.tsx:350 (was `confirmOnPageTwo ? null : own.map(...)`) | with `confirmOnPageTwo`, each offer is drawn as a plain line "<label>: <value> (from your story, not yet confirmed)" with Change; Change opens that detail's box filled with the story's value (names: the name boxes), and leaving it unchanged keeps the story's line (nothing saved), typed words are the person's |
| Page 1, the Parties step's boxes | app/_components/PartiesStep.tsx:248-249 (box) | unchanged rule (a detail the story gives is not asked), except while its Change is open |
| Page 1, the people list | app/_components/CasePeople.tsx (drawn by PartiesStep.tsx:408) | new prop `fromStory`: each person the reading kept, shown as their role and one line per detail with the same words, no buttons (page 2 confirms or removes them) |
| Page 2, "Your case, together" | app/builder/_flow/CaseTogether.tsx:305-314 | none: still the one confirmation |
| The review panel's Parties step (Civil, Family) | app/_components/IntakeReviewPanel.tsx:610 | none: `confirmOnPageTwo` is off there, the Yes / No offers stay |

Checks:

| Check | file | Change |
|---|---|---|
| test:one-confirmation | scripts/verification/verifyOneConfirmation.ts:135 | the check that pinned "no story offer is drawn in a party's entry" now asserts the owner's 21 Dec rule: with confirmOnPageTwo an offer is drawn as a line with no Yes / No / Not sure, and the review panel keeps the three choices |
| Live row (p1-lines) | tests/browser/acceptance/small-claims-journeys.spec.ts, journeyRows.ts | new, T1-T5: an input box asking (empty) for a detail the story gives fails, so does "a person or a company?" asked where the story says it; each story's given details are written in the spec from the story's own words (not read from the code) |
| Live row (2) | tests/browser/acceptance/small-claims-journeys.spec.ts:602 | unchanged: still fails on any Yes / No offer on page 1 |

## Owner

parties/otherPartySuggestion.ts storyPartyOffersOf (the details) and partiesToConfirmOf (the people), as before; the words are
flowCopy.ts STORY_NOT_CONFIRMED. No new reader, no new words.

## How searched

- `grep -rn "<PartiesStep\|<CasePeople" app`: CaseQuestions.tsx:280 (page 1, confirmOnPageTwo), IntakeReviewPanel.tsx:610 (no
  flag), PartiesStep.tsx:408.
- `grep -rn "storyPartyOffersOf\|partiesToConfirmOf(" app src`: PartiesStep.tsx:191, OtherPartySuggestion.tsx:186,
  formContext.ts:55 (form boxes, unchanged), otherPartySuggestion.ts:88/109/164.
- `grep -rn -i "not yet confirmed" src app`: flowCopy.ts:79 STORY_NOT_CONFIRMED and :81, caseWords.ts:54, storyOffers.ts:44;
  the owner's exact words are STORY_NOT_CONFIRMED("").
- `grep -rln "confirmOnPageTwo\|parties-detail-ask\|parties-offer-yes" tests scripts`: the journeys spec, ask-once-pages spec,
  harness/askOnce.ts, matrix/matrixJourney.ts, verifyOneAsker.ts, verifyOneConfirmation.ts (only the last pins page 1's
  offers).

## Part 2: each party's other name (owner's decision of 21 Dec 2026, the same day)

"Add both "other name" facts in this PR, and run CI's ten-run reading check on it: 1. Each party's own other name ("also
known as"): a person's other name (T5 "TEST Sophie Roy") or the name a person does business under (T2 "Ruiz Landscaping",
T4 "TEST Kovac Fencing"). 2. A company's trading name (T5 "Rideau Auto Care", with the legal name "TEST Rideau Auto Care
Inc."). Both are read by the same checks as other party facts (must appear in the story), shown as page-1 lines, confirmed
once on page 2, and used for Form 7A's "Also known as" (shared-field rule from Big Test 1 item 1 still applies)."

**The fact:** a party's other name, held as the party detail `alsoKnownAs`.

| Place | file:line | Change |
|---|---|---|
| The reading's fact list (the prompt) | src/lib/case-system/caseFile/readingStated.ts READ_FACTS | new `yourOtherName` (the person's married/other name or the business they run themselves); `otherPartyBusinessName` widened to the other side's other name and a company's trading name written apart from its legal name |
| The reading's checks | readingStated.ts checkedStated, partyDetailWhy | the same name check as every party fact (word for word in a quote that is in the story); the person's other name only from their own sentence about a name or business (OWN_OTHER_NAME); neither ever the party's own name again ("fact already read") |
| Which call reads it | src/lib/case-system/understanding/understandCase.ts:894 isPartyFact | none: a `your…` fact goes to the party call by its name |
| The party facts and their box | src/lib/case-system/caseFile/partyReadFacts.ts | `yourOtherName` added; it fills the person's `alsoKnownAs` (the other side's was already `alsoKnownAs`) |
| Never a witness | src/lib/case-system/flow/storyStated.ts:226 | the person's other name is one of the party names checkedPeople leaves out |
| Page 1 | app/_components/PartiesStep.tsx | a line like every story value (part 1); Change opens the "Business name or other name" box before a kind is chosen |
| Page 2 | CaseTogether.tsx (via partiesToConfirmOf) | none: offered with the rest, confirmed by the one Yes (parties.ts withAllConfirmed) |
| Form 7A "Also known as" | src/lib/case-system/forms/maps/form7A.ts:68-73 | none: reads the confirmed `alsoKnownAs`; the one shared box stays blank with the write-by-hand line naming each (Big Test 1 item 1, formBoxCopy.ts alsoKnownAsByHand); Form 9A fills its two own boxes |
| Live script, T2's business name (E3) | tests/browser/acceptance/small-claims-journeys.spec.ts typeOwnBusinessName | the story's "Ruiz Landscaping" is now a line: Change opens the box, then "TEST Ruiz Landscaping" is typed as before |
| Checks | scripts/verification/verifyReadingStated.ts check 32 | new: T5 and T2's other names kept and offered, never from another person's sentence, never the party's own name |

How searched: `grep -rn "otherPartyBusinessName"` over src, app, scripts, tests and docs (readingStated.ts, partyReadFacts.ts,
storyStated.ts, verifyOneConfirmation.ts, verifyReadingStated.ts); `grep -rn "PARTY_READ_FACTS\|READ_FACT_DETAILS"` (storyStated.ts,
otherPartySuggestion.ts); `grep -n -i "also known\|alsoKnownAs"` over src/lib/case-system/forms/maps (form7A.ts, form9A.ts and
the forms that already read `alsoKnownAs`).

## Part 3: the limitation moment is never a demand letter's pay-by day (found by this PR's CI)

CI run 50948505627 (the paid ten readings): T5 held "When it happened" 2026-11-06 in runs 5, 7 and 9, instead of
2026-09-16 (main's last two runs: 2026-09-16 in 20 of 20). The reading's own "When it happened" was 2026-09-16 in all ten; the
held day is limitationStart.ts limitationEventOf's, the earliest event the reading marks as the act. Holding November 6 means
the only event marked was the demand letter's pay-by day ("asking them to pay me $8,895 by November 6, 2026"), marked
`payment-due` under a label without the word "demand" (the existing refusal reads only the label). The fact list is in the
prompt every one of the five calls gets (understandCase.ts:869), so this PR's two new facts changed the events call's prompt
too; the drift starting with this PR fits that, and is not proven by one run.

**The fact:** the day the two-year limit counts from (the limitation moment).

| Place | file:line | Change |
|---|---|---|
| The one rule | src/lib/case-system/caseFile/limitationStart.ts qualifies | a `payment-due` event whose sentence is the person's own demand (DEMAND_SENTENCE) is never the moment; the reading's own day then applies (earlierClaimEvent), as for a story with no act marked |
| The one setter | src/lib/case-system/flow/storyStated.ts (withStoryStated, heldWhen / limitationEventOf) | none |
| Shown | CountedFrom.tsx, the deadline engine's readers | none: they read the held day |
| Check | scripts/verification/verifyLimitationStart.ts check 6 | new: T5's demand sentence marked payment-due is never the moment; a due day in a sentence with no demand still is |

How searched: `grep -rn "limitationEventOf"` (storyStated.ts, countedFrom.ts, verifyLimitationStart.ts); the demand refusal
already in PROCEDURAL (label only) and earlierClaimEvent.
