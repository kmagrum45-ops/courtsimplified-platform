# Places: fix/b0-reading (B0 points A and C: the AI reading fills page 1)

## The fact

Every answer page 1 asks that the story already gives: the kind of claim, when it happened, the amount, the outcome
asked for (and the other party, the side). The owner's live test on production (case d88d456f, 8 Dec 2026, story b0 in
the judge) got page 1's "What kind of dispute is this?", "Roughly when did ... happen?" and "What outcome are you asking
the court to order?" blank. The judge's run of story b0 on main (#705's preview) confirmed it: kind, date, amounts,
other party and outcome NOT MET.

Cause (the B0 map, read on main): the AI reading already runs before page 1's questions; its values are dropped by code
gates afterwards:
- an amount must be written with "$" or "dollars" (readingStated.ts AMOUNT :147): "pay me the 4000 they owe me" fails;
- a date's quote must parse to the same day (readingStated.ts :165-168): "november3 2026" failed (fixed by #711, which this
  branch is built on);
- a words fact (the outcome) must have every content word of the model's value in its quote (:179-181);
- the kind is written only when the reading names exactly one (flow/storyAnswers.ts onlyKindRead :26-30).

This branch is A (the reading fills page 1: its values are no longer dropped, and they win wherever the reading keeps one).
C was tried and reverted: see "Not in this PR".
B (one review page; nothing the AI filled is the person's fact until confirmed) is its own PR: it overturns the owner's
decision of 1 Dec 2026 recorded in flow/storyAnswers.ts:1-8 ("stated facts are never asked, no 'is this right?' step")
and reaches every page that uses a fact (forms, deadlines, the case page).

## Every place

- Worked out: src/lib/case-system/caseFile/readingStated.ts:153 `valueInQuote` (the per-type gate), :225 `checkedStated`;
  src/lib/case-system/flow/storyAnswers.ts:26 `onlyKindRead`, :36 `storyAnswers` (writes the read values as page 1's
  answers); src/lib/case-system/flow/storyStated.ts:64 `storyReadOf` (merges the pattern reader under the reading), :159
  `withStoryStated`.
- Stored: the reading as `intakeCheckpoint.sections.home.understood` / `home.readFrom` (HomeLocationGate.tsx:408-410);
  the read values as slots `{state:"answered", confirmed:false, source:{kind:"story"}}` (storyStated.ts:195) and as
  `builder.initialAnswers` (app/builder/_flow/CaseQuestions.tsx:83-88).
- Shown: page 1's questions (app/builder/_flow/CaseQuestions.tsx:102-123, missingFacts.ts:254 flowQuestions); page 2's
  list (with Change); the case page's list.

## Owner

The AI reading, through `checkedStated` (src/lib/case-system/caseFile/readingStated.ts), the one gate every read value
passes; each fact's own owner downstream (the case file slots).

## How searched

The B0 map (read-only agent, 8 Dec 2026, with file:line for page 1's events, the reading's output, the gates and the
writers); grep "onlyKindRead\|storyAnswers(\|storyReadOf(\|checkedStated(" over src/ and app/; the judge's run of story b0
on main for the words on screen.

## Files changed

- src/lib/case-system/caseFile/readingStated.ts (a figure with no "$" kept when its quote is about money, never a date
  part; a figure is one word whatever its "$" or commas, so "the $4,000 they owe" is in "pay me the 4000 they owe me")
- src/lib/case-system/flow/storyAnswers.ts (the kind: TRIED and taken back, 9 Dec 2026. "The reading's first kind" made
  story 13 WRONG on five pages in full run 48231823936; two readings each gave story 13 ["sc-claim-unpaid-debt-services",
  "sc-claim-contractor-poor-or-incomplete-work"] (its key, "a homeowner will not pay the contractor", in neither) and
  story 15 ["sc-claim-unpaid-debt-services", "sc-claim-business-to-business-invoice"] (key: the first), so no order
  rule is right for both. Back to main's rule: one kind read is written; several, page 1 asks with the reading's kinds
  offered first. Story b0's kind (two kinds read) is asked on page 1 until the review page, B0 part 3, where the person
  confirms it. Only the header comment differs from main.)
- src/lib/case-system/caseFile/otherParty.ts (also: the description begins with a capital, "Your client (name not
  given)": full run 48231823936, story 18, "your neighbour (name not given)" began lines in lowercase on six pages)
- src/lib/case-system/caseFile/readingStated.ts:32-36 `READ_FACTS.wants` (the outcome): the reading returned no "wants" for
  story b0, so nothing was dropped by a gate; the fact list given to the model (readFactsCatalogue, understandCase.ts:744
  and :757, the only readers of this text) now says that, for the person bringing the claim, money they say is owed and
  not paid is what they want. One reading each, 8 Dec 2026, run locally (not proof of every reading): story b0 before,
  five facts kept, no "wants"; after, "wants" = "the 4000 they owe me", kept. A person-sued story ("They say I owe them
  1800 ... I want this thrown out."): "wants" = "I want this thrown out.", never the money claimed against them.
- (src/lib/case-system/dates.ts: no longer changed here. #711 merged it into main on 9 Dec 2026, as 7801c0a2, with the
  everywhere review's fix: only a full month name is read with no space before the day.)

## Owner's answer 4 (8 Dec 2026): paid and owed figures, each with its quote

The fact: the contract price and the money already paid, as figures (story b0: contract $6,000, deposit $2,000 paid; the
$4,000 owed is the existing `amount`). Two new facts, `contractPrice` and `amountPaid`, type "amount", read by the AI
reading only (no rules reader reads them). Searched: grep `claimAgainst` (the one amount-typed stated extra already
there, the pattern these follow) over src/ and app/, 13 places; grep "contract price", "paid so far", "price agreed" over
src/ and app/: no screen shows these figures today (claim-type catalogue text only).

- Read (the fact list given to the model): src/lib/case-system/caseFile/readingStated.ts `READ_FACTS` (readFactsCatalogue,
  understandCase.ts:744 and :757).
- Worked out: src/lib/case-system/flow/storyStated.ts `STATED_EXTRAS` (:43), `READING_ONLY_FACTS` (:55), `withStoryStated`
  (:205-213: a figure held as "$6,000", formatAmount).
- Stored: `record.storyStated` (src/lib/case-system/caseFile/caseFile.ts:91); the person's answer under the fact's own id
  (`extraAnswerId`).
- Declared: src/lib/case-system/caseFile/factMeanings.ts, src/lib/case-system/caseFile/factRecord.ts,
  src/lib/case-system/caseFile/factRegistry.ts, src/lib/case-system/caseFile/factsOfQuestion.ts (CaseFact),
  src/lib/case-system/caseFile/factTypes.ts.
- Label: src/lib/case-system/copy/flowCopy.ts `UNDERSTOOD_EXTRA_LABELS` ("Contract price", "Paid so far").
- Shown: page 2, app/builder/_flow/CaseTogether.tsx:142 (reviewLines.ts:59, every extra); the case page,
  app/cases/_components/CaseFilePanel.tsx:189 (storyLines.ts:124, every extra); page 1's offers, missingFacts.ts:184.
- Owner: the reading (checkedStated: the figure must be written in its quote and not be part of a date), held through
  storyReadOf like every other stated fact.
- Found and fixed while proving it: the gate took "2000" in "she gave me 2000 to start the job as a deposit" for a year
  (findDates reads a lone four-digit figure as a year) and dropped the deposit. readingStated.ts `isPartOfDate` now rules
  a figure out only for a date with a month or a day. The risk that opened (a lone year taken as the sum) is closed by
  the site owner's test of 8 Dec 2026: "in 2024 she paid me $500" and "in 2024 she paid me 500 more" both hold 500,
  never 2024 (test:reading-stated 15). readingStated.ts: a quote that writes its sum with "$" or "dollars" never takes a
  bare figure; a four-digit figure after a time word (`isYearAfterTimeWord`: "in", "since", "by" ...) is a year.
- Proof (no model, no browser): test:reading-stated 15: held as "$6,000" and "$2,000" with their story quotes; page 2's
  list (reviewLines) and the case page's (heldExtraLines) both show "Contract price: $6,000" and "Paid so far: $2,000";
  a figure the quote does not write, or a year, is never held. The live pages are NOT PROVEN until the judge runs.

## Owner's answer 3 (8 Dec 2026): the other party with no name

The fact: who the case is with when the story gives no name (story b0: "a client"). Every page shows it the same way,
"your client (name not given)"; the name is asked once (page 1's Parties block, the claim needs it); Form 7A's defendant
name box stays blank until a name is given. Searched: grep `otherPartyOf(`, `OTHER_PARTY_LABEL`, `otherPartySuggestionOf(`
and `<OtherPartySuggestion` over app/ and src/ (34 lines), and the words "Not known yet" on the other party's lines.

- Read: src/lib/case-system/caseFile/readingStated.ts `READ_FACTS.otherPartyDescribed` (words; the story's own words for
  who they are, never a name).
- Worked out: src/lib/case-system/flow/storyStated.ts `withStoryStated` (held on the record as `otherPartyDescribed`,
  through storyReadOf, reading only); `describedAsYours` in the owner ("a client" -> "your client").
- Stored: the record built by flowCaseFileOf (src/lib/case-system/flow/flowCaseFile.ts), field `otherPartyDescribed`
  (src/lib/case-system/caseFile/caseFile.ts); never saved as the person's answer, never in the parties record.
- Owner: src/lib/case-system/caseFile/otherParty.ts `otherPartyOf`: `described` ("your client (name not given)") only while
  no name is held and the person has not settled it; `list` stays empty, so every form box (formContext.ts:45,
  form10A.ts:93, Form 7A) stays blank.
- Declared: factMeanings.ts, factRecord.ts, factRegistry.ts, factsOfQuestion.ts, factTypes.ts (as the figures above).
- Shown (each reads `otherPartyOf`): page 2, app/builder/_flow/CaseTogether.tsx:137; the case page,
  app/cases/_components/CaseFilePanel.tsx:73; the printable case file, app/cases/[id]/case-file/page.tsx:93 and :231
  (moved from caseFileOfMaster to flowCaseFileOf, the builder the case page uses, so it reads the same record); the
  overview's parties line, app/builder/_components/IntelligenceOverviewPanel.tsx:170.
- Not changed, with why: app/_components/IntakeReviewPanel.tsx:343 (the older review, not used by the Small Claims flow;
  Civil and Family, item F); caseTitle.ts:53, claimDraftEngine.ts:172, startingDocumentDraft.ts:82, draftFreshness.ts:42,
  exhibit-book route.ts:158 (court documents and titles: a name or nothing, never a description); aiContext/otherParty.ts:15
  (the AI gets "[the other party]", never words about them).

## Owner's answer 1 (8 Dec 2026): one owner per fact decides the source; no page reads either source directly

The owner exists: `storyReadOf` (src/lib/case-system/flow/storyStated.ts:64): the checked reading first (`readStated`,
:73), the rules' reader (`statedInStory`) for what the reading did not keep (:72). Page 1 (missingFacts.ts), page 2 and
the case page's list (withStoryStated) read through it.

Places that read a source directly instead (grep `statedInStory(`, `.readStated` and `checkedStated(` over app/ and src/, 8 Dec 2026): 10.

| # | Place | Reads | Court |
|---|---|---|---|
| 1 | app/builder/_components/IntelligenceOverviewPanel.tsx:258 | the rules' reader, no reading | Small Claims case page overview |
| 2 | app/_components/IntakeRecovery.tsx:838 | the rules' reader, the side only | all |
| 3 | src/lib/case-system/caseFile/factQuestions.ts:89 | the rules' reader with the reading's facts list | all |
| 4 | src/lib/case-system/intake/statedProposals.ts:57 | the same | all |
| 5 | src/lib/case-system/intakeReview.ts:840 | the same (the review list) | all |
| 6 | app/builder/_components/guidedFields.ts:27 | the rules' reader | Civil and Family (F) |
| 7 | app/builder/_components/FamilyStatusTriage.tsx:138 | the rules' reader | Family (F) |
| 8 | src/lib/case-system/caseFile/courtCity.ts:49 | the reading only (`rightCourtLocation`), no rules second | Small Claims |
| 9 | src/lib/case-system/caseFile/readingStated.ts:84 | the reading only (the newspaper or broadcast answer) | Small Claims |
| 10 | src/lib/case-system/parties/otherPartySuggestion.ts:36 | the reading through checkedStated (the other party's name), then the rules (offeredOtherParty): its own reading-first order | all |

Guarded now (8 Dec 2026): test:one-decider has a new kind, `source-read` (scripts/verification/verifyOneDecider.ts
SOURCE_READ): every call of `statedInStory(` or `checkedStated(` and every read of `.readStated` in app/ and src/, per
file. scripts/verification/oneDeciderAllowed.json holds the owner (storyStated.ts, "one", 8 reads) and the ten above as
second copies moving to `storyStated.ts storyReadOf`, each with why it has not moved. A new direct read anywhere fails
CI; the list may only shrink. Self-tests: a planted direct read is found and fails; a comment is not a read; a kind the
base never listed is seeded by its first entries, and once listed a new entry of it is growth. Still to do: route each
of the ten through the owner (`storyReadOf` takes the record and reads Small Claims only, so Civil and Family need it to
take the court: that is F), deleting its entry as it moves.

## Not in this PR (B0, still to do)

- C, taken literally (the rules' reader is never a source of a fact the reading can state), was built and reverted the
  same day: with no reading, or a reading that misses or marks unclear a fact the story states, page 1 then asks that
  fact blank. That breaks B0 point A ("a question the story answers is never shown blank") and the owner's rule of 2 Dec
  2026 recorded in test:reading-stated 8 (the reading called a stated $950 unclear and page 1 asked it again). Five
  suites failed on it (fact-matrix, offers-one-source, one-asker, reading-stated, sc-flow-core). Question for the owner:
  when the reading misses a fact the story states, should page 1 ask it (C) or offer the rules' reading of it (A)?

- B: one review page; nothing the AI filled is the person's fact until confirmed (its own PR, see above).
- The other party when the story names no one ("a client"): the reading keeps names only (readingStated.ts `name` type),
  so page 2 says "Not known yet"; the owner's expected "your client" needs the other party's owner to hold a description
  without a name. Listed for B0's next PR.
- Paid and owed figures (deposit $2,000 paid, contract $6,000): the reading states them only inside the words fact
  `paymentHistory`, not as figures. Listed.
- FIXED on this branch (site owner's answer 2, 8 Dec 2026): a words fact the model words in its own terms was dropped
  (story b0's second reading wrote `paymentHistory` as "2000 deposit paid; 4000 unpaid"; "paid" is not in the quote).
  readingStated.ts `valueInQuote` now keeps a words fact whose quote is in the story word for word; what is shown is the
  story's own words, through `heldValueOf` (storyStated.ts:176, the one place a kept words fact reaches the record;
  otherPartySuggestion.ts:36 reads only `otherParty`, a name fact, unchanged). Risk, listed: a reading that attaches a
  quote about something else to a fact now has that quote shown under the fact's label; the quote is still the
  person's own words.
- Kinds order: both local readings put "sc-claim-homeowner-wont-pay-contractor" first; the judge's run on the preview
  showed "Unpaid debt or non-payment for services" on page 2. Whether the live reading ordered them the other way is NOT
  PROVEN (the reading's output is not recorded by the judge, and staging could not be read).
- E (Form 7A court office), F (Civil and Family page 1): their own PRs.

## The everywhere review of #713 (a separate agent, 9 Dec 2026), and the fixes after it

It ran 46 free suites and proved each finding with pure functions (no AI). Fixed in the commit after it; each case is a
check in test:reading-stated 17 (and the suites named):
1. test:stale-copies and test:chrome-545-round failed: app/cases/[id]/case-file/page.tsx called otherPartyOf with an
   inline object. The page's record now carries the description and the call is `otherPartyOf(file)` again.
2. The case page's list never showed "your client (name not given)": listedSlotFacts drops a fact still to ask. Now
   app/cases/_components/CaseFilePanel.tsx shows it in the block that shows the other party's suggestion (one of the two,
   never both), data-state="described"; the line that never ran is deleted.
3. The case page's overview had no description: app/cases/[id]/page.tsx gave IntelligenceOverviewPanel caseFileOf; it
   now gives it flowCaseFileOf, the record page 2's overview already gets.
4. "name not given" beside a name the rules reader found ("my landlord Jordan Testfield"): the description is held only
   when no reader finds a name (storyStated.ts, offeredOtherParty, the same reader the suggestion uses).
5. A sentence as the description ("your it was my boss"): only the reading's own words, written in the story word for
   word; describedAsYours takes a short noun phrase only (no pronoun, verb or possessive name).
6. The person being sued got the claim against them as what they want (the relaxed words gate): their outcome is never
   the sentence that states the claim against them (storyStated.ts claimSentenceOf).
7. The amount gate kept figures that are not money (unit 1504, 15%, invoice 10234, a phone number, "the 2019 truck",
   "in full 2023"): readingStated.ts bareFigureIsMoney (a money word within four words; never a percentage, a phone
   number, a thing named by number, a date part or a year after a time word; a four-digit year only right after a
   money word).
8. "a $500 deposit and still owes me 4000" dropped 4000: the blanket "a $ figure rules out a bare one" is gone (7 covers
   the owner's "in 2024 she paid me $500").
9. A figure lost to a sentence elsewhere ("2000" in "she gave me 2000 ..."): figures are not in the sentence-sharing
   test (a figure line shows no sentence).
Kept as the owner decided (answer 2), listed: a reading that attaches an unrelated quote to a words fact has that quote
shown under the fact's label. Still possible, listed: a bare figure close to a money word that is not a sum ("I paid
for the 12 tiles", if the reading gives 12).

Files changed by these fixes: app/cases/[id]/case-file/page.tsx, app/cases/_components/CaseFilePanel.tsx,
app/cases/[id]/page.tsx, src/lib/case-system/flow/storyStated.ts, src/lib/case-system/caseFile/otherParty.ts,
src/lib/case-system/caseFile/readingStated.ts, scripts/verification/verifyReadingStated.ts.

## Full run 48236441612 on 1be94310 (9 Dec 2026): one more finding, fixed

0 agreement mismatches, 0 asked twice; 6 failing pages, all story 8: the story's first sentence shown twice on page 2,
the case page and the Forms page. Reproduced locally (two readings of story 8): the second worded what the person wants
as "Repayment of the unpaid $4,000 loan", which the owner's answer 2 keeps; heldValueOf then holds the whole first
sentence, part of which "What was agreed" already holds. Main rejected that wording, so main never showed it twice.
Fixed in src/lib/case-system/flow/storyStated.ts (withStoryStated, modelWorded, sameSentenceOf): a words fact in the
reading's own words never takes a story sentence another kept fact holds (one sentence, one fact; site owner, 8 Dec
2026); it is then not read, as on main. test:reading-stated 18.

## Full run 48240093392 on 72a43abc (9 Dec 2026): the words rule goes back to main's; answer 2 moves to part 3

0 agreement mismatches, 0 asked twice; 8 failing pages in three stories:
- Story 8b (stop-and-review): page 2 showed "WHAT YOU WANT: I lent my friend Alex Testwood $3,000 in January 2026."
  (the story's first sentence, not what they want) beside the other party's suggestion quoting the same sentence. Same
  cause as story 8 in 48236441612: a words fact in the reading's own wording, kept by answer 2 as first built here,
  shown as the story sentence its quote came from. The owner's answer 2 is "the model's own wording ... allowed. Show
  the story's sentence as the SOURCE": the value with its source beside it, which only the one review page (B0 part 3)
  has a place for. So part 1 goes back to main's words rule (readingStated.ts valueInQuote: every content word of the
  value in its quote), and answer 2 lands in part 3 with the source shown. test:reading-stated 3 and 7 assert main's rule
  again; the one-sentence check (18) stays.
- Story 8, page 1: the whole kind list ("Defamation (libel or slander)" among them) was shown, which page 1 does when the
  reading names no kind (main's behaviour too). Story 10, page 1: a request failed with a 500 (the run does not record
  which). Both fit the reading failing for those stories in that run; NOT PROVEN, to be seen in the next full run.
