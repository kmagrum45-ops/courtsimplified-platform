# Places: the court fees of January 1, 2027 (Job 1, site owner's legal content fixes of 28 Dec 2026)

## The fact

Each court fee the site shows: its amount, the day it starts and ends, its source and pinpoint. On January 1, 2027 the
fees change in all three courts: O. Reg. 409/26 (amends O. Reg. 332/16, Small Claims), O. Reg. 407/26 (amends
O. Reg. 293/92, Superior Court and Court of Appeal, the family fees of s. 1.2 included) and O. Reg. 408/26 (amends
O. Reg. 417/95, the Family Court branch). The amount shown is picked by the day in Ontario (America/Toronto); before
January 1 the page shows today's fee and says it changes on January 1. Both sides, all three courts.

## Every place

Stored (the amounts as typed today):
- src/lib/content-library/nextStepPractical.ts:143-184 FEE_LIST, 33 fees (amount + quote of the old paragraph): today's
  owner, without dates. Read through FEES by every card, page and check below.
- src/lib/content-library/nextStepPractical.ts:247-254 FAMILY_COURT_BRANCH_FEE: a typed sentence ("filing an application
  costs $214, an answer $171 ($214 if it asks for a divorce), and listing a case for hearing $445") and its quote.
- src/lib/content-library/nextStepPractical.ts:371-379 FAMILY_NO_STEP_FEE[0]: a quote of s. 1.2 (1) paras. 1-4 with the
  old amounts.
- src/lib/content-library/guides/court-fees.json: 43 amounts from the three regulations, quoted in its paragraphs
  (sections 1-3, 4-5, 6, 7, 8), plus sheriff, transcript, Online Child Support Service and federal divorce amounts that
  come from the ontario.ca pages only (not from these three regulations).
- src/lib/content-library/published/stageAnswers.published.json: 22 Small Claims fee sentences in 19 published answers
  ("The fee is $108, or $228 ...", "the fee is $127", ...), with their verdict quotes.
- src/lib/content-library/published/verdictSources.generated.json:495, 503, 541, 591, 715: pinpoints generated from
  those verdicts (the ontario.ca fee page's "Filing of a defence $77" and others).
- src/lib/content-library/proceduralStages.ts:406-407 "Filing Fees": "An infrequent claimant pays $108", "... pays
  $228 to file a claim".

Worked out:
- src/lib/content-library/nextStepPractical.ts practicalFor (fees for a step), withoutFoldedFeeSentences, feesAsOf,
  CLAIM_AFTER_NOTICE lines (claimAfterNoticeLines), the fee amount helpers at 3089 and 3161.
- src/lib/case-system/results/ownClaimStep.ts (the own claim's fee and the defence fee that answers it).
- src/lib/case-system/results/lawAdvice.ts:57 FEE_AMOUNTS (an AI line with a dollar amount is kept only if it is a fee).
- src/lib/content-library/nextStepCardInventory.ts:179, 209, 292 (every fee line, for the content inventory and the
  output guard).

Shown:
- app/_components/NextStepPractical.tsx:196, 210, 230 (the step card's fees, "Other fees", "Only if"), 219 ("Fees as of").
- app/cases/[id]/case-file/page.tsx:182 (the case file's fee lines).
- app/_components/OwnClaimCard.tsx (the own claim card, through ownClaimStep).
- app/cases/[id]/page.tsx and app/cases/[id]/forms/page.tsx (the step card and the own claim card).
- app/guides/[id]/page.tsx (the court fees guide), app/legal-principles/page.tsx (proceduralStages "Filing Fees").
  The guide page is drawn on every visit (`dynamic = "force-dynamic"`, no `revalidate`, no `generateStaticParams`): a
  copy kept by the hour is served stale to the first visitor after the hour, so a quiet night could show December 31's
  fees on January 1. The legal-principles card states no amount, so its build-time copy cannot go out of date.
- the published answers on page 2 and the case page (stageAnswers).
- the AI: src/lib/case-system/caseFile/aiContext/fee.ts (the step's fees in the case facts given to the model; reads
  practicalFor, so the amount of the day in Ontario; unchanged).
- page 2, the law for this case: docs/law-map/small-claims.json sc.fees.indexation ("Starting January 1, 2027 and every
  third January 1 after ...", wrong from January 1, 2027: O. Reg. 409/26 s. 4 moves the first adjustment to 2030),
  shown through src/lib/case-system/results/lawAdvice.ts.

Comments that name an old amount (no user sees them): src/lib/case-system/results/ownClaimStep.ts:8, 14, 21;
src/lib/case-system/copy/flowCopy.ts:375, 378; src/lib/content-library/sideOwnSentences.ts:29, 37;
app/_components/NextStepPractical.tsx:203; app/_components/OwnClaimCard.tsx:7; app/cases/[id]/page.tsx:378;
app/cases/[id]/forms/page.tsx:140.

Not fees of these regulations (left alone): src/lib/case-system/format/dollarFigures.ts:21 ("$12k"),
src/lib/case-system/stage-map/civilStages.ts:2511 ($250,000), src/lib/content-library/forms/formRuleIndex.json:3353 and
src/lib/content-library/guides/enforcing-a-judgment.json:90 (the garnishee's $10, Rules of Civil Procedure), the family
witness money ($50 a day, $100 a night, FLR r. 23) and the civil appeal costs ($750).

## How searched

- Every old amount of the three regulations, parsed from the saved consolidations (each "Note: On January 1, 2027 ..."
  with its old and new paragraph; 31 + 40 + 9 changes), grepped as "$N" in app/ and src/ with fee words near it
  (scratch fees-hits.cjs: 208 hits, classified above); amounts typed without "$" next to "fee" or "cost": none.
- The owner's names: FEES, FEE_LIST, Fee, feesAsOf, FAMILY_COURT_BRANCH_FEE, FAMILY_NO_STEP_FEE, CLAIM_AFTER_NOTICE,
  OWN_CLAIM_ANSWER_FEE, and every reader of them (app, src, scripts).
- The words people see: "The fee is", "the fee is", "costs $", "pays $", "Fees as of".
- The published answers: every sentence with a dollar amount and a fee word, per block and field (scratch fees-blocks.cjs).

Also changed, to read the owner:
- src/lib/case-system/stage-map/citations.ts: the three amending regulations as sources (CorpusSourceId, OFFICIAL_URLS,
  SOURCE_NAMES), so each new amount links to its regulation.
- src/lib/content-library/guides/topicGuides.ts: a guide section may name fees by id (`fees`), drawn from the owner.
- src/lib/content-library/contentInventory.ts: the guide's fee lines, as of each day the fees can differ (feeDays), in
  the content inventory the output guard reads.

## Owner

src/lib/content-library/courtFees.ts: one entry per fee with its dated periods (amount, from, until, source, pinpoint,
quote), and feeOn(id, day) for the day in Ontario. nextStepPractical.ts reads it; the typed copies above are deleted.
test:court-fees guards it: no fee amount typed outside the owner, and Dec 31, 2026 / Jan 1, 2027 give the old and new
amounts in all three courts, both sides.

Done in this branch (each place above):
- the typed list (FEE_LIST, FEES) is deleted; nextStepPractical.ts, ownClaimStep.ts, lawAdvice.ts, nextStepCardInventory.ts,
  NextStepPractical.tsx, OwnClaimCard.tsx and the Case file read courtFees.ts as of the day; each fee with a coming change
  says "From <day>: $N." with the amending regulation as its source;
- FAMILY_COURT_BRANCH_FEE says the branch's fees are the same as the Superior Court's, quoting O. Reg. 417/95 s. 1 (1);
  FAMILY_NO_STEP_FEE[0] quotes the s. 1.2 (1) lead-in, no amount;
- court-fees.json: every paragraph that typed an amount of the three regulations is deleted or cut to its other words;
  each section lists its fees by id (53 fees, among them the copy fees, the bailiff and witness money and the Family
  Court branch); the page is rebuilt hourly (revalidate 3600) so the amount changes on its day;
- the 22 published sentences are removed or cut (run-29, promoted); verdictSources regenerated; the sources list
  src/lib/content-library/published/sourceDisplay.generated.json regenerated (the new saved dates and the three amending
  regulations);
- proceduralStages.ts "Filing Fees": one sentence with no amount, pointing to the court fees guide;
- law map sc.fees.indexation: words corrected for 2030 and marked needs review, so it is not shown until checked again;
  the law map's other fee entries (sc.fees.claim, frequent, defence, motion, trial, default, enforcement, appeal,
  witness) still type 2026 amounts as drafts: lawAdvice now rejects any fee entry with an amount, so none is shown.

Left as they are: the comments listed above (no user sees them); the ontario.ca-only amounts in court-fees.json (sheriff,
transcripts, the Online Child Support Service, the Ontario Court of Justice copies, the federal divorce fee), which the
three regulations do not set.
