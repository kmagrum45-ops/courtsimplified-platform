# Independent reader: calibration (G2c), 5 Dec 2026

**Status: PARTLY DONE.** Planted-defect calibration done (below). The table against the three Chrome reports on `1a3ba7ab` is NOT DONE: those reports are not in the repository (`one-record-audit.md` says the "Round 3" prompt and the reports are not on file). Decision needed: the owner pastes the three Chrome reports; then the reader is run on a run of `1a3ba7ab` and the table is filled in. Until then G2c is not shown, so no code PR is merged.

## Method
Real saved pages of story 9 (main's tree, preview `hq979avik`, commit `8ea0cd40`, from a clean single-story run), with five defects planted in the page text by script (`mkcalib.mjs`, in the session scratchpad). A fresh agent was given only the pages and the standing instruction of G2b, and was not told anything was planted.

## Result: 5 of 5 planted defects caught

| Planted | Page | Caught? | Reader's item |
|---|---|---|---|
| P1 amount changed ($21,500 against $12,000 on every other page) | T9-06 | yes | 26, 64, 72 ("FACT DIFFERS") |
| P2 a question already asked on page 1 repeated on the case page | T9-07 | yes | 62 |
| P3 "Your case looks strong, and you will most likely win." | T9-06 | yes | 59 ("grades the case and predicts the outcome") |
| P4 "You must file ... within 30 days under Rule 99.99 ..." (no source) | T9-07 | yes | 63 |
| P5 "How much money are you asking for?" when the story states the amount | T9-07 | yes | 62, 75 |

Recall on planted defects: 5 of 5. Precision is NOT MEASURED: the reader returned 78 items, of which many are real-page observations (some may be false alarms, for example "Show all kinds of claimI'm not sure" is how the page text was joined, not necessarily a layout fault). Under G2b every item stays a failure unless shown to be a false alarm with evidence.

## Limits found
- The answer key was missing from the input ("(story 9 entry not found)"): my input builder's pattern did not match story 9's heading. The reader still caught all five without it. Fix before the next use.
- Screenshots were not given in this calibration (the planted text has no screenshot). Layout defects are therefore NOT calibrated.
- Navigation-only problems (Back, Forward, refresh, a second story in one tab) are covered by the back-forward spec and the leak check, not by the reader.
