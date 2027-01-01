# Places list: fix/quotes-hold-figures

## The fact

The quote held with each fact read from the story (the words page 2, the Overview and the case file show as "from your
story"). Every figure and full day a words fact shows is written in its quote: the story sentence that writes one the
quote does not is added to the quote, and a fact showing a figure or day the story writes nowhere is not kept (site owner,
31 Dec 2026, story-proof rule 1: "the AI shows its proof ... code verifies ... a fact that fails is never shown"). "Evidence
you have" keeps every piece's quote, not only the first piece's. Found by test:story-proof check 4: 68 page-2 lines over the
12 saved stories, e.g. T5's "What was paid" showing $165, $420, $6,850 and September 16 with a quote of one sentence
(the reading cited five sentences; withSentenceQuotes keeps one stretch), and every story's evidence line.

## Every place

Worked out (2):
- src/lib/case-system/caseFile/readingStated.ts:1054 checkedStated (the one checker of the reading's facts): the kept
  quote (shownQuote, :1273) now also holds each figure and day the value shows (new quoteHoldingValues).
- src/lib/case-system/flow/storyStated.ts:292 the evidence slot: its quote was documents[0].quote; now every piece's
  sentences, once each, in the story's order.

- src/lib/case-system/flow/storyStated.ts storyWords (the words held with each slot fact): a quote of whole story
  sentences from several places, or over a line break, is the story's words (before, it fell back to the first sentence
  holding the value's year: F-1's settlement line quoted the March 2 sentence).

Called from (1): storyStated.ts:257 is checkedStated's only site caller (grep "checkedStated(" over src and app).

Stored (unchanged): home.understood holds the raw reading; the checked facts are re-derived each render (withStoryStated),
so no stored quote changes and no migration; after page 2's "Yes" the confirmed value is stored without its quote.

Shown (unchanged code, longer quotes): page 2's "from your story" notes (reviewLines.ts + storyNotes.ts), the Overview and
case file panel's pending notes (caseFilePanelLines.ts), storyHeld marks (caseFile.ts StoryPending). Each page quotes a
sentence once (storyNotesForPage), so an added sentence already quoted above is not repeated.

## How searched

grep checkedStated( / shownQuote( / documents[0].quote / kept.evidence over src, app, scripts; test:story-proof check 4
over every saved story and reading (68 lines listed before the change).

## Owner

src/lib/case-system/caseFile/readingStated.ts checkedStated, through the new quoteHoldingValues.
