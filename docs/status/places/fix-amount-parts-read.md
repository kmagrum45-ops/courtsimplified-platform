# Places: the claim's parts, read from the story

## The fact

The parts the amount claimed is made of, in the person's own words (T4: "$6,900 to rebuild the fence and $250 for the
removal"; S4: "$6,200 ($5,000 deposit and $1,200 extra)"; S2: "Invoice 1041 for $2,400 ... and invoice 1052 for
$1,850"). Before this change only "$N for <what>" after the amount in its own sentence was read (T5), so T4, S2 and S4
showed no parts and Form 7A's reasons gave no "worked out as follows" lines for them (storyFactsMisses.json: 12 misses).
Site owner, 29 Dec 2026, memory fix 2.

## Every place

Stored: nowhere. The parts are worked out from the amount slot (`file.amount`) and the story text (`file.storyText`) each
time, by the one owner below. Nothing is saved, so nothing old needs changing.

Worked out:
- src/lib/case-system/caseFile/amounts.ts:153 amountBreakdownOf. THE CHANGE: three phrasings, each only when the parts add
  up to the amount to the cent ("$N for/to" after the amount; "$N <what>" in brackets right after it; "<what> for $N" in
  one sentence, the amount stated elsewhere).

Shown (every caller of amountBreakdownOf; none changed):
- app/builder/_flow/CaseTogether.tsx:220 (page 2: each part its own line, through reviewLines).
- src/lib/case-system/flow/reviewLines.ts:135 (page 2's amount line parts).
- src/lib/case-system/caseFile/caseFilePanelLines.ts:117, :183 (the case file panel and printable file: "part: $N words").
- src/lib/case-system/caseFile/moneyOnce.ts:47 (what was paid folded into the amount when its figures are parts).
- src/lib/case-system/forms/claimReasons.ts:244, :263 (Form 7A's reasons: "I claim $X, worked out as follows: <Words>:
  $N.00." — the words without a leading "for" and article).
- src/lib/case-system/results/scResults.ts:391 and src/lib/case-system/results/evidenceCovers.ts:194 (each part under the
  item of the claim its evidence proves, on the Overview).

Count: 1 function changed, 7 callers in 7 files, unchanged.

## How searched

- grep `amountBreakdownOf` over app/, src/ and scripts/ (10 files: the owner, 7 callers, the two story-facts files).
- grep `part.words`, `.words}` in the callers (caseFilePanelLines.ts:183, evidenceCovers.ts:194) and claimReasons.ts's
  label rule (`replace(/^for\s+/i, "")`), to see how each draws the words.
- The saved readings, every story and reading, before and after (savedReadings/savedCase.ts buildSavedCase): T4 r1/r2,
  S2 r1/r2, S4 r1/r2 now give their parts; T5 (all 5 readings) and M-1 unchanged; no other story gains parts.

## Owner

src/lib/case-system/caseFile/amounts.ts amountBreakdownOf.
