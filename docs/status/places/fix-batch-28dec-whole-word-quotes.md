# Places: every quote shown from a source starts and ends on a whole word of that source

## The fact

A quote the AI picks from a source (a statute passage, a guide, a decision) is shown word for word under the statement it
supports. The check was only that the quote appears somewhere in the source (quoteMatch.ts quoteAppearsIn, a substring
test), so a quote starting "rt may grant relief" (from "court may grant relief") passed and would be shown cut mid-word.
The owner's item 3 of 28 Dec 2026: "Case strategy quotes start at a word or sentence start, never mid-word ... Fix the
cutting rule for all quotes."

What the live runs actually showed (read again on 28 Dec 2026): every flagged strategy statement was whole on screen
("... that it considers just (Courts of Justice Act, s. 98).", "... (Negligence Act, s. 3)."). The live row's "…" is the
test's own marker (it prints the last 80 characters), and the row flagged the one-letter "s" of "s. 98" as a word cut short.
Lane A's report of 28 Dec called this "quotes start mid-word": that was a misreading, said to the owner. Both are fixed
here: the quote rule on the site (the gap is real even though no live run showed it), and the test row.

Courts: all (the checked answers serve Small Claims, Civil and Family). Sides: both.

## Every place

Worked out (1 owner, NEW):
- `src/lib/case-system/intelligence/quoteMatch.ts:32` wholeWordsQuote: the source's own words covering the quote, widened to
  the start of its first word and the end of its last; null when the quote is not in the source.

Made, each now through the owner (2, CHANGED):
- `src/lib/case-system/retrieval/checkedAnswer.ts:441` sourceOf: the quote kept for a statement's source (case strategy,
  the stage answers, the research step and every other checked answer), and the subsection read from it (citationForQuote).
- `src/lib/case-workspace/courtDecision.ts:74` verifiedPassages: a passage the AI quotes from a decision a person uploaded.

Checked, not shown (1, not changed):
- `src/lib/case-system/intelligence/groundedCognition.ts:387` checkCitation: a library item's quote decides only which source
  is attached; the AI's quote is not shown.

Shown (2, not changed: they print what the owners above return):
- `app/_components/CheckedAnswerPanel.tsx:125` (the quote under each source, "“{source.quote}”").
- The uploaded-decision help panel (its passages, from courtDecision.ts).

The live check (1, CHANGED):
- `tests/browser/acceptance/small-claims-journeys.spec.ts:1023` cutMidWord: a section or rule reference ("s. 98", "r. 9.02")
  at the end of a statement is not a word cut short; the row prints the whole statement it flags, not "…" and its end.

## How searched

- `grep -rn "quoteAppearsIn|normalizeQuoteText"` over `src` and `app`: groundedCognition.ts, checkedAnswer.ts,
  courtDecision.ts (and quoteMatch.ts itself).
- `grep -rn "\.quote\b"` over `app` for where a quote is printed: CheckedAnswerPanel.tsx prints an AI-chosen quote; the
  others print a rule's saved quote (copied from the official text by hand, `rule.quote`) or the person's own words.
- The live tables of every L-1 and S3 run in the temp folders: `grep "cut mid-word"`, each flagged text compared with the
  screen's own text (screens-*.json).

## Owner

`src/lib/case-system/intelligence/quoteMatch.ts` (wholeWordsQuote, beside quoteAppearsIn).
