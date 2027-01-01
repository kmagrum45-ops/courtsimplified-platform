# Places list: fix/amount-wanted

## The fact

The amount claimed, as code reads it from the story (no AI). The person's own "I want $X" / "I want my $X" / "We want our
$X back" / "I want back ..., which is $X" names the amount claimed, ahead of a price, a payment or a total. Found 31 Dec
2026 by the story-proof replay (test:saved-readings, no-reading case): code offered T1 $4,350 (the story: "I want my
$4,500"), T3 $10,000 ($9,700), T4 $8,400 ("I paid $8,400 in total"; the story wants $7,150), T5 $420 ($8,895), F-1 $6,500
($5,500), S2 nothing ($4,250), and M-1 $420 quoted from a sentence without $420 ("September 14, 2026" holds the digits
4-2-0 once the spaces and commas are removed). A figure the person did not ask for, shown as their amount, is the kind of
invented fact the site owner's story-proof design (31 Dec 2026) exists to stop.

## Every place

Worked out (1 owner, 2 wrappers):
- src/lib/case-system/claimAmount.ts:112 claimAmountFromStory: the owner (this fix: the wanted amount first).
- app/builder/_components/storyAnswers.ts:187 amountFromStory: returns the owner's answer unchanged.
- app/builder/_components/storyAnswers.ts:216 amountOfferFromStory: the owner's answer, else a quote/estimate or the only
  amount; its quote finder (this fix: the sentence that writes the figure, not one whose digits hold it).

Called from (4, unchanged):
- src/lib/case-system/caseFile/storyOffers.ts:91 offeredAmount (the reading's amount first, when the story writes it; else
  amountOfferFromStory) <- storyReader.ts:202 (page 2's amount offer).
- src/lib/case-system/caseFile/storyLines.ts:72 and :86 (the case file panel's "Amount" / "The claim against you" line
  before the amount is answered; CaseHomeContext.tsx, caseFilePanelLines.ts).
- src/lib/case-system/intelligence/narrativePrefill.ts:72 (the older narrative prefill).

Stored (unchanged): amount on the case file, once the person confirms it (caseRecord.ts:159 amountFromStory flag).

Shown (unchanged, all through the callers above): page 2's amount line, the Overview, the case file panel, Form 7A's amount.

## How searched

grep claimAmountFromStory( / amountFromStory( / amountOfferFromStory( / offeredAmount( / moneyMentions( over src, app,
scripts (14 files: 7 site files, 7 suites); ran the owner and offeredAmount with no reading over every saved story (12).

## Owner

src/lib/case-system/claimAmount.ts claimAmountFromStory (and storyAnswers.ts amountOfferFromStory's quote finder).
