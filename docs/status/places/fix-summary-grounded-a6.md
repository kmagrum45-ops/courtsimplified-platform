# Places: "Here is what we understood", the reading's summary (A6)

## The fact

The reading's summary: two to four sentences restating the person's story. Site owner, round of 18 Dec 2026, A6:
""Here is what we understood": every sentence must be backed by the story's own words (T1 wrongly said the texts called
the transmission fine). Same grounding check as the facts; a sentence that fails is dropped. Name the parties when the
story names them (T2 named no one)."

Courts: every court (the reading is the same for Small Claims, Civil and Family).

Causes (read in the code):
- `src/lib/case-system/understanding/understandCase.ts:214` the reply's `summary` is one string with no quotes, and
  `:346` keeps it after only the law screen (withoutLaw): nothing holds a sentence to the story. The reading's facts and
  dated events are each held to a quote of the story (`src/lib/case-system/caseFile/readingStated.ts:460` quoteInStory and
  `:462` sharesWordWith; `src/lib/case-system/caseFile/storyEvents.ts:87`).
- `:233` the summary instruction asks for "the second person" and says nothing of names, and `:235` asks for "who the other
  party is, by role": T2's summary named no one.

## Every place

Stored: the home page keeps the reading it showed (`home:understood`, `app/_components/HomeLocationGate.tsx:213`),
summary included. An older saved reading keeps its summary as it was (nothing is rewritten).

Worked out (all in `src/lib/case-system/understanding/understandCase.ts`):
- the prompt (`:214` shape, `:233` instruction): each sentence with the story's own words that say it, naming the people
  the story names;
- the parser (`:339` summaryLinesOf, `:376`): reads the sentences and their quotes, each through the law screen;
- understandCase (`:355` groundedSummary, called at `:774`): keeps a sentence only when its quote is the story's own words and it shares a word with its
  quote, the facts' and the events' check (readingStated.ts quoteInStory, sharesWordWith); a summary with no quotes
  keeps none.

Shown on: `app/_components/CaseUnderstandingCard.tsx:135` (the only place the summary is shown; an empty one is not
drawn). The names: the one AI client puts the story's names back in what the model returns (privacy/modelNameContext.ts,
`src/lib/security/requestNames.ts:102`), so a sentence naming a party by its label is shown with the name.

Checks: `scripts/verification/verifyCaseUnderstanding.ts` (A6: kept, not in the story, no quote, no shared word, a
summary with no quotes, the prompt); `scripts/verification/verifyStoryAcknowledgement.ts` (its stub reply now quotes its
sentence, so check 4 still sees the reading untouched). Live rows on "Page 1: Here is what we understood"
(`tests/browser/acceptance/small-claims-journeys.spec.ts:490`): T1 "(A6) the summary never says the texts called the
transmission fine", T2 "(A6) the summary names the person suing, as the story does".

Found, not fixed: the facts' check only asks that a sentence share one word with its quote, so a sentence that quotes the
ad ("the transmission was fine") but says the texts said it would still pass; the prompt's "a sentence says only what its
quote says" is what stops that, and the T1 row measures it.

Not this fact: the reading's facts and events (already grounded); the acknowledgement sentence (its own check,
acknowledgement.ts).

## Owner

Site owner, round of 18 Dec 2026 (A6). A reading change: CI's billed when-happened check runs on it.

## How searched

`grep -rn "understanding.summary\|\.summary" app src` (one screen shows it); `grep -rn "Here is what we understood"`
(`src/lib/case-system/copy/flowCopy.ts:10`, the heading); `grep -rn "parseUnderstanding(" src app scripts` (the parser's
callers: understandCase and suites); `grep -n "quoteInStory\|sharesWordWith"` (the one grounding check).
