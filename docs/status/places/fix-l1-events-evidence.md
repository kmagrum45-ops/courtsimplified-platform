# Places list: a due day once, with no source the story does not give; a document's purpose from what the story says it is (owner's live test of L-1, 27 Dec 2026, items 5 and 6)

## The fact

- Item 5: "Events: October 1, 2026 once. Never add a source the story doesn't give (it said the start date was 'in the
  written quote'; Laura didn't say that)."
- Item 6: "Evidence purpose: the November 10 letter is proof of the demand for the refund, not proof of the agreement. Each
  document's purpose comes from what the story says it is."

Courts and sides: every story with a due day (all courts; the code reads the story, not the court) and every Small Claims
kind with a checklist (the person bringing the claim; the person sued has no evidence links).

**Causes (run on L-1's saved real reading, free):**
- Item 5: the reading gives "Promised start; never showed up" on 2026-10-01 with the quote "He promised to start on October
  1, 2026. He never showed up."; the code's due day (obligationDates.ts) is the same day from "He promised to start on
  October 1, 2026." `withObligationDates` joins a due day to an event only when the two quotes are EQUAL, so the code added
  a second October 1 event. Its label took "written quote" from the earlier sentence "We signed a written quote." although
  the day's own sentence says where the day came from ("He promised").
- Item 6: the letter "November 10, 2026 emailed letter requesting the deposit back within 14 days" shares only "deposit" with
  both "An agreement was made and a deposit was paid" and "The deposit was not refunded after the cancellation"; the tie goes
  to the first listed. "requesting" never meets the refund item's "Requests for the refund", "Messages asking for the
  deposit back" or "Demand letter", and the story's own sentence for the letter ("I emailed him a letter asking for my
  $4,500 back") is read only for an item that writes a dollar figure.

**The fix:**
- Item 5 (obligationDates.ts): a due day joins the event whose quote holds its sentence (not only an equal quote); an
  agreement named in an earlier sentence is added to the label only when the day's own sentence gives no source of its own
  (a promise, or something said or told).
- Item 6 (evidenceCovers.ts): asking, requesting and demanding are one word for the matcher ("request"); an item's words
  include the story's sentence that writes its day, as they already include the sentence that writes its dollar figure.

## Every place

(Line numbers are before the edit.)

**Item 5**
- [src/lib/case-system/caseFile/obligationDates.ts:59](src/lib/case-system/caseFile/obligationDates.ts#L59): `agreementOf` (the label's agreement).
- [src/lib/case-system/caseFile/obligationDates.ts:109](src/lib/case-system/caseFile/obligationDates.ts#L109): `withObligationDates` (the join).
- [src/lib/case-system/flow/storyStated.ts:286](src/lib/case-system/flow/storyStated.ts#L286): its one caller (read only; a ten-run key file, not changed).
- Shown: page 2's "What happened, in order", the Timeline, the Chronology, the affidavit outline and the Case file, all from the case file's events (readEvents and the saved case_events rows).

**Item 6**
- [src/lib/case-system/results/evidenceCovers.ts:110](src/lib/case-system/results/evidenceCovers.ts#L110): `evidenceLinksOf`; `itemWords` at :97; `QUOTE_FORMS` at :59.
- Shown: the Documents page's "Shows" line, the Overview checklist's "I have this", the preparation bar's evidence lines and the amount parts' placement (scResults.ts :384 `evidenceLinks`, `partsUnderOf`).

**Checks**
- `test:obligation-dates` (or the suite that reads obligationDates.ts): a due day inside a longer reading quote is one event; no earlier agreement when the day's sentence says "promised".
- `test:evidence-links`: L-1's letter links to "The deposit was not refunded after the cancellation"; the existing T5 links unchanged.
- `test:saved-readings` with L-1's saved reading (scripts/verification/fixtures/saved-readings/L-1.json, one real reading recorded on 27 Dec 2026 as the owner allowed).
- Item 7 (no "I have this" pre-selected): the one place a checklist line was pressed for the person, src/lib/case-system/results/scResults.ts :391 (`recorded: pressed ?? null`; the `coveredBy` field it came from is deleted, read nowhere else). Read by app/builder/_flow/ResultsBlocks.tsx :116 (`shownRecorded`, via scResults `recordedNow`), the Overview checklist and the preparation bar. Count: 1 place set it; 0 copies.

## How searched
- Item 7: `grep -rn "\"have\""` over src and app for every place that sets the answer (only scResults.ts :167, a saved press, and :396, the pre-selection); `grep -rn coveredBy` (scResults only).

- `grep -rn "Work to start\|written quote"` over src and app; `grep -rn "withObligationDates\|obligationEvents"`.
- `grep -rn "evidenceLinksOf\|evidenceLinks"` over src and app; the L-1 probe printing scResults' links.

## Owner

Item 5: `withObligationDates` (obligationDates.ts). Item 6: `evidenceLinksOf` (evidenceCovers.ts).
