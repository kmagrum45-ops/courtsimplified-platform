# Places list: fix/story-sentence-once (each sentence of the story lands in only one story fact)

## The fact

The story's facts with no slot of their own (flow/storyStated.ts STATED_EXTRAS: what was paid, what was tried to settle it,
when the work was to be finished, the facts the person disagrees with, the claim against them). They are offered on the
Understood step and, once confirmed, shown on page 2, the case page and the Forms page. Site owner's decision, 8 Dec 2026 (3):
fix the cause, one owner, so that each sentence of the story lands in only one story fact; never hide the duplicate on the page.

Story 12 (roommate rent), every run since 3 Dec, including 48076228529: "What was paid: I already paid her $600 in June" and
"The facts you disagree with: I already paid her $600 in June, and the fridge I bought for us cost $900", one sentence twice,
on page 2, the case page and the Forms page.

## The cause (proven, not assumed)

The owner's note named two sources, the AI reading and storyReader.ts `paymentHistoryOf`. Run here on story 12's words:
`readStoryFacts({ story, court: "small-claims" })` gives only `amount`. Its "paid" pattern needs "I paid" and the story says
"I already paid". And storyReadOf (storyStated.ts:67) drops the pattern reader's paymentHistory for Small Claims anyway
(READING_ONLY_FACTS). So both copies come from ONE source, the checked AI reading (record.readStated). It put the clause under
paymentHistory and the whole sentence under responseFacts. heldValueOf (readingStated.ts:205) keeps each as the story writes
it, so they differ and page 2's togetherBySentence (identical words only) shows both. The one owner that turns the reading
into story facts is withStoryStated (storyStated.ts:177-183). It never checked that two facts hold the same sentence.

## Every place

Stored: record.storyStated (the offers), then the confirmed answer under extraAnswerId (record.answers) once the person says Yes.

Worked out: src/lib/case-system/flow/storyStated.ts:177 withStoryStated (the extras). CHANGED: a fact whose words are held,
whole, in another story fact's words (the same sentence) is not offered. The fact holding the larger part of the sentence keeps
it, so none of the person's words are lost; with the same words, the first in STATED_EXTRAS' order keeps it. storyReadOf: unchanged.

Shown (unchanged; each reads the record):
- the Understood step (src/lib/case-system/caseFile/missingFacts.ts:185, "reading");
- page 2 (app/builder/_flow/CaseTogether.tsx:136 through flow/reviewLines.ts extras, caseFile/flowAnswers.ts extraHeld);
- the case page and the Forms page (app/cases/_components/CaseFilePanel.tsx heldExtraLines, caseFile/storyLines.ts).

## How searched

grep over app/ and src/ for `paymentHistory`, `responseFacts`, `STATED_EXTRAS`, `storyStated`, `statedInStory(`,
`readStoryFacts(`, `heldExtraLines`, `extraHeld`, the label words "What was paid" and "The facts you disagree with"; the run's
screens-12.json text on every screen; readStoryFacts run on story 12's words.

## Owner

flow/storyStated.ts withStoryStated: the one place the story's facts are made.

## Proof required (CLAUDE.md s. 7)

An intake change: the billed fixture run (story review workflow, test:fixtures) before it ships; any behaviour change explained.
