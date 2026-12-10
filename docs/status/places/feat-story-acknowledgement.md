# Places list: feat/story-acknowledgement (the person acknowledged once, on the reading)

## The fact

The acknowledgement. Site owner, 9 Dec 2026, "LIST FOR AFTER #715": the one AI reading (the same call, no new one) also
acknowledges what the person told us. Shown once, at the top of "Here is what we understood"; never before a question,
never repeated. No law, no promise of an outcome, no judging the case (CLAUDE.md s. 3), no name the story does not give.
When the safety check finds danger the safety page shows instead.

Design chosen by the site owner on 10 Dec 2026, after the separate review of #722 got a free AI sentence past a word check
("You have two years from the accident", "Let's take him to Small Claims together", "Let's get your deposit returned", "The
crash was not your fault"): the sentence is the site's own, "I’m sorry you’re dealing with ___. We’ll go through it
together, one step at a time." The reading fills the gap with a 2-to-6-word phrase copied word for word from the story
("my kitchen renovation", said as "your kitchen renovation"); with none that passes, "this".

## Every place

Count: 2 stored, 9 worked out, 1 side owner read, 2 shown.
- Stored: src/lib/case-system/understanding/understandCase.ts:82 (`acknowledgement?: StoryAcknowledgement` on
  CaseUnderstanding, `{ phrase }`); the saved reading, sections.home.understood.understanding, holds it with the summary.
  The sentence: src/lib/case-system/copy/acknowledgementCopy.ts:10 and :11 (the one copy).
- Worked out: understandCase.ts:205 and :222 (the prompt asks for `acknowledgementPhrase`, its sentence from the copy file),
  understandCase.ts:389 (the model's phrase read), understandCase.ts:714 (checked against the story: acknowledgementOf);
  src/lib/case-system/understanding/acknowledgement.ts:76 (phraseRefusal), :101 (phraseSaidBack), :110 (acknowledgementOf),
  :123 (acknowledgementText, with the person's side), :137 (keptAcknowledgement), :155 (withoutAcknowledgement), :166
  (acknowledgementOfSections, with the person's side); app/_components/HomeLocationGate.tsx:432 (every reading set through
  keptAcknowledgement) and :348 (a reading carried to a new Small Claims case goes without it).
- The side it is said to: the case file's one reader, src/lib/case-system/caseFile/caseFile.ts:1150 (knownSideOf), given by
  CaseQuestions.tsx:211; on the card knownSideOf first, then the reading's own `side` (the person's start answers when it
  was read), at CaseUnderstandingCard.tsx:77: a side changed after the reading wins over the one saved with it (separate
  review of 76500536). Never `suggestedSide` (the model's guess).
- Shown: app/_components/CaseUnderstandingCard.tsx:77 and :132 (Civil and Family); app/builder/_flow/CaseQuestions.tsx:211
  and :218 (Small Claims page 1). Safety: HomeLocationGate.tsx:664 (`safetyHalt ? null`), IntakeRecovery.tsx:704 (a saved
  halt shows only the safety page, so page 1 is not drawn), app/api/case/understand/route.ts (no reading of a halted case).

The one owner: src/lib/case-system/understanding/acknowledgement.ts (the phrase check, the sentence a page shows, once per
story, carried without it, page 1's read). The words: copy/acknowledgementCopy.ts only (test:story-acknowledgement check 7).

Shown (2 places, one per court):
- Civil and Family: CaseUnderstandingCard.tsx, under "Here is what we understood". Not for Small Claims: there the home
  page goes straight on to page 1 once the reading agrees, so the card is gone at once.
- Small Claims: page 1, CaseQuestions.tsx, under its heading, from the saved reading of this story (readFrom, the same rule
  as storyStated.ts readingOfSections), its phrase checked again against the story.

Fixed from the separate review of #722 (10 Dec 2026):
1. Law, deadlines, courts, promises, verdicts, sums and uncertainty in a free sentence: the AI writes no sentence now. Its
   phrase is allowed by what it may say (second review of #722, which got "the unlawful eviction", "his abuse", "my
   mistake", "the twenty days", "your landlord dana" and "the judge's ruling" past a list of refused words): after "my",
   "our", "the", "a" or "an", the phrase ENDS on a matter word (MATTER_WORDS: a renovation, repairs, construction, an
   installation, a deposit, rent, a loan, an invoice, a bill, a payment, a refund, tuition), with only a part of a home
   or a vehicle before it (THING_WORDS: "your kitchen renovation", "the car repair"), word for word in the story, never
   cutting a word at a hyphen or apostrophe. The third review found that even things hurt or leaned ("the flood" or
   "the damage" said to the person accused of causing it, "your dog" after a pet's death, "your job", "a car" alone):
   no event, animal, job, wage, activity or bare thing is a matter word. No person, act, feeling, number or word of law
   or fault can be said.
2. Shown twice (the Civil card, then page 1 after "Continue with Small Claims"): the carried reading has no acknowledgement
   (HomeLocationGate.tsx:348, withoutAcknowledgement).
3. Changed on a re-reading: the server and page 1 both check against the story only, and a newer reading of the same story
   keeps exactly the first one's phrase ("this" if it no longer passes, nothing if it had none), never the new one's. "The
   same story" is page 1's rule (the story read before, perhaps added to), so adding to it on page 1 keeps the phrase
   (second review). A saved reading with no `understanding` keeps none instead of throwing.
4. Stale on page 1 after the story is added to: the phrase is checked again against the current story; the sentence
   says only that the person is dealing with it, nothing of its state.
- First word capitalised from a lowercase name: the phrase is never a sentence's start, and its first word is lowered.

Fixed from the judge's readers on #722 (10 Dec 2026, three readings of the eleven stories):
5. Said to the person sued in the other side's words: story 17 (sued over money they say was a birthday gift) read "I’m
   sorry you’re dealing with a loan."; story 24 (sued over "a car repair I never agreed to") read "... a car repair." The
   phrase is now said only to the person bringing the case, by their own side (knownSideOf, or the reading's `side`);
   to the person sued, or before the side is known, "this".
6. The wrong money named: story b0 (a contractor owed the $4,000 balance) read "I’m sorry you’re dealing with a deposit."
   (the client's $2,000, already paid). The reading's prompt now asks for what the person themselves wants paid, returned
   or done, never money already paid and not in dispute. A prompt is not a guarantee: the judge's three readings are the
   proof (code cannot tell which money is in dispute).
- Said plainly (separate review of 76500536): on the Civil and Family card the side is usually not known yet at the first
  reading (their start questions come after the card, in the builder), so most people there read "this"; the phrase shows
  when they come back to the home page after answering. Small Claims asks the side before the story, so page 1 knows it.

Not shown anywhere else: no question, page 2, the case pages or the forms read it (grep `acknowledgement`: only the card,
page 1, the home page's keep and carry). voiceLayer.ts stays without a model call (test:fixture-harness-guards, check 7).

Not covered (said in the PR):
- Most Family stories, any story that names no thing of the list, and every person sued read "this" (of the eleven judge
  stories, only 1 and 26, "the deposit", and b0 can give a phrase; 17 and 24 are people sued).
- The same story chosen again under a second court from the menu starts a new case, which gets its own reading and so
  its own acknowledgement.
- A Small Claims story whose reading points to another court, and that the person then continues in Civil or Family, is
  not acknowledged (the card hides it for a Small Claims choice; the civil builder does not show it).

Checked: scripts/verification/verifyStoryAcknowledgement.ts (`test:story-acknowledgement`), package.json,
.github/workflows/courtsimplified-ci.yml, docs/VERIFICATION_SUITES.md (generated). Map: SITE_MAP.md.

## How searched

grep `acknowledgement`, `understanding.summary`, `Here is what we understood`, `CaseUnderstandingCard`, `parseUnderstanding(`,
`setUnderstood(`, `carryReading`, `understood: storedUnderstood`, `readingOfSections`, `CASE_QUESTIONS_HEADING`,
`SESSION 48`, `safetyHalt`, `caseHalted`, and the words "sorry you’re dealing with" and "one step at a time" across app/ and
src/ (only the copy file writes the sentence; assistantBlocks.ts has an older, unrelated "sorry you're dealing with that").

## Owner

src/lib/case-system/understanding/acknowledgement.ts (the check and every read); copy/acknowledgementCopy.ts (the words);
understandCase.ts (the field).
