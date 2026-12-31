# Places list: fix/letter-question-from-story (R88, R71; L-1)

## The fact

The person's own dated letter or email to the other side (L-1: "On November 10, 2026, I emailed him a letter asking for my
$4,500 back within 14 days."), which page 1 asks about ("Did your November 10, 2026 letter say you were cancelling the
agreement?", sc-letter-cancelled). Until now it was read only from the AI reading's evidence lines, and only when a line
carried the full day. The full regression run of 30 Dec 2026 (L-1) did not show the question, and both cancellation items
showed with no answer (R88, R71). The fix: the letter is also read from the person's own story sentence, by code, when no
evidence line gives it. The evidence item stays the only thing linked as the cancellation's proof (an item the Documents page
lists); a letter found only in the story links nothing.

Courts: Small Claims only (factRegistry.ts letterCancelled: small-claims, not the responding side, a kind whose checklist has
the agreement cancelled). Civil and Family have no such question. The person sued is never asked.

## Every place

Stored:
- src/lib/case-system/caseFile/caseFile.ts:163 `readEvents`, and the record's `evidence` slot and `storyText` (read, not
  changed). The answer is held under `answers["sc-letter-cancelled"]` (unchanged).

Worked out (the one owner, changed):
- src/lib/case-system/caseFile/cpaQuestions.ts:76 `letterOf` (the letter: evidence line first, then the story's own
  sentence). Its readers in the same file: :104 `asksLetterCancelled`, :115 `letterCancelledWords`, :143 `cancellingLetterOf`
  (evidence item only).

Read through the owner (unchanged):
- src/lib/case-system/caseFile/missingFacts.ts:310 (asks only when asksLetterCancelled), :33 (import).
- src/lib/case-system/caseFile/pageOneReading.ts:61 (page 1's code-asked question).
- src/lib/case-system/results/scResults.ts:399 (`cancellingLetterOf(record)` into evidenceLinksOf).
- src/lib/case-system/results/evidenceCovers.ts:144 (the cancelling item takes the cancelling letter).
- src/lib/case-system/caseFile/cpaQuestions.ts:134 `ruledOutByAnswers` (the "No" hides every cancel item; read by
  applicability/itemApplies.ts for every checklist reader: Overview, Documents, Case file, strategy, drafts).

Shown:
- Page 1's question words come from `letterCancelledWords` (questionBank.ts:755 notes it); no screen builds them itself.

Tests:
- scripts/verification/verifyEvidenceLinks.ts (item 9 and new item 9b).

Count: 1 function changed (letterOf), 3 readers in its file, 5 places reading through it; 0 copies.

## How searched

- grep `letterOf\|asksLetterCancelled\|letterCancelledWords\|cancellingLetterOf` over app, src, scripts: the places above.
- grep `LETTER_CANCELLED_QUESTION\|letterCancelled` over src and app: missingFacts.ts, factRegistry.ts, factRecord.ts,
  questionBank.ts; no other builder of the question.
- grep the words the person sees, "say you were cancelling": only questionBank.ts and cpaQuestions.ts (and the regression
  run file's `when`).

## Owner

src/lib/case-system/caseFile/cpaQuestions.ts `letterOf`.
