# Places list: fix/read-fact-quote

## The fact

Every fact read from the story shows its quote (R27; site owner, 24 Dec 2026: "a read fact never shows without its quote").
Today the note beside a read fact quotes only the story sentences the page has not quoted yet (the shown-once rule, rule
(f): no sentence of 60+ characters twice on a screen), so a fact whose sentence a line above already quoted shows "(from
your story, not yet confirmed)" with no quote: S3's phone number, kind of claim, amount, court office and claim number on
page 2 (Lane B run reg1, S3-p2), T4's lines (owner, 24 Dec 2026), T5's postal code, emails, kind of claim. Every court and
side: one note maker serves every page.

The fix keeps both rules: such a fact quotes the words of its sentence that hold it (the clause holding the line's words,
cut to under 55 characters with "…"), never the whole sentence again. A line whose own words are the story's sentence
("I want the claim dismissed") still quotes nothing beside itself (judge on 61c9dce6).

A fact held from the story with no words of it at all (the kind of claim, the site's reading of the whole story: no
quote in any of the 26 saved readings that hold one; its signal phrases appear in 1 story of 12) says "(worked out from your
story, not yet confirmed)" (flowCopy.ts WORKED_OUT_NOT_CONFIRMED, the existing words for a worked-out fact), never
"(from your story, not yet confirmed)" as if a sentence said it. No quote is made up for it: a sentence picked by shared
words quoted T4's "My name is TEST Marcus Bell" for "A contractor's work".

## Every place

Worked out (one owner): src/lib/case-system/flow/storyNotes.ts `storyNotesForPage` (`pending`, `offered`): 1 place. New:
`pieceHolding` there.

Shown (each calls the one note maker; none builds a note of its own):
- app/builder/_flow/CaseTogether.tsx:205 (page 2: lines 229, 241, 314, 409).
- app/builder/_components/IntelligenceOverviewPanel.tsx:367 (lines 374 to 377, 399).
- app/cases/_components/CaseFilePanel.tsx:53 (the Overview and the Case file: lines 138, 162, 173).
- app/_components/PartiesStep.tsx:404 (page 1's parties).
- app/builder/_components/StageAnswerPanel.tsx:1991 (`storyNotesBelowHeldLines`, the step card below the held lines:
  quotes only what is not yet quoted; unchanged, it is not a read fact's note).
- `storyNoteWithoutQuote` (the dates box under "When it happened", a fact shown a second time beside its own line):
  unchanged.

Checks restated as properties (they pinned "no quote"): scripts/verification/verifyStoryEvents.ts 8 (an event whose
sentence is quoted above quotes only a piece of it), scripts/verification/verifyReadingStated.ts 21 (seven checks: a
sentence quoted whole once, later notes quote the piece pieceHolding gives).

Checked (new): scripts/verification/verifySavedReadings.ts 14: every page 2 review line held from the story, for every
story with every reading, has a quote in its note (or shows the story's own words itself), and no note repeats a
sentence of 60+ characters another note quoted; 14a S3's phone after its address sentence.

## How searched

- grep `storyNotesForPage()`, `storyNotesBelowHeldLines(`, `.pending(` in app and src: the 5 pages above.
- grep `STORY_NOT_CONFIRMED(`: storyNotes.ts:86 and 127, flowCopy.ts:241 and 242 (the deadline's "Counted from" line,
  which quotes in its own line; unchanged).
- grep the words the person sees, "from your story, not yet confirmed": flowCopy.ts:198 (the one copy); caseWords.ts:87
  ("read from your story, not yet confirmed.", a label for the AI's fact lines, not shown beside a value).

## Owner

src/lib/case-system/flow/storyNotes.ts `storyNotesForPage`.
