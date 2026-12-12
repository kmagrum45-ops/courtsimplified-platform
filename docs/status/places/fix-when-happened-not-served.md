# Places: "When it happened" is the event the claim is about, never the day served (round of 10 Dec 2026, Part 1.5)

## The fact

"When it happened" (slot `whenHappened`) is when the events the claim is about happened. For T2, a person being sued, it
is the patio: "the patio I built at 17 Oakridge Crescent in London in July cracked by the end of September" (July 2026).
Main's T2 run (48957236888, Case page) showed "When it happened: November 13, 2026 (from your story, not yet confirmed: “I
was handed a plaintiff's claim in person on November 13 2026.”)": the day served, which has its own line ("Day you got the
papers").

Cause: the AI reading's `whenHappened` quoted the service sentence, and its check (`checkedStated`) has no rule against
it; the one served-words rule (`servedWords.ts SERVED_WORDS`) does not know "handed a plaintiff's claim".

The patio's month is written "in July" with no year. The owner's round gives it: "patio built July 2026". The reading's
year for a month written with no year is kept only when the story writes that year and the month is not after the latest
month the story dates, nor after today (`readingStated.ts bareMonthOfStory`, reading the month through `dates.ts namesMonthWithoutYear`: date reading lives in dates.ts only, test:shared-behaviour): T2's dates run from November 13, 2026 to
February 9, 2027, so "July 2026" is kept and "July 2027" never is (a reviewer's case). Anything else is asked. It is shown
"from your story, not yet confirmed" and confirmed once.

Second try, full run 48968216805: stories 8 and 8b right again (date cells 6, T2 only), but T2 still asked: the reading gave "July 2026; alleged cracking by September 2026", two dates in one value, which the one-date rule refused whole. `checkedStated` now holds the first clause of a date fact ("July 2026"), checked as any date; the rest is never held (one date per date fact still).

Review of the third try (separate agent, 12 Dec 2026), five findings, all fixed with a check that fails without the fix:
- `readingStated.ts:320` `bareMonthOfStory`: a story told in order ("I built the fence in October ... demand letter on
  January 15, 2026") kept "October 2026". First fixed by position (a date written after the month and earlier than it);
  a second review then found it still kept the wrong year for "In January" / "On January 15" with no year, and for a
  flashback (a dated letter written before "the fence I built in October"). Position cannot settle it, so the rule is
  now: the month must be the earliest the story names (no dated month before it, no other month without a year earlier
  in the calendar). Safe cost: "On March 3 2026 I hired him and in July the patio cracked" is asked, not kept.
  A third review found the earlier-month search used the strict reader, so "In January Grace sent", "Around March",
  "During May", "January's cold" were missed and the wrong year kept, and "last year in October" / "a year later" were
  not read. The search now reads loosely (`dates.ts:638` `mightNameMonthWithoutYear`: any month word outside a full
  date, except "may" plainly a verb, so T2 with "it may have cracked" is still kept), and words that say the year turned
  leave it open (`dates.ts:657` `speaksOfAnotherYear`).
  A fourth review found "That May" skipped as the verb (fixed: only a subject makes "may" a verb), and later times no
  month word gives (a season, Christmas, New Year, "1/15", "a few years later"): `speaksOfAnotherYear` now reads them.
  **Limit, not fixed:** a misspelt month ("Febuary") or a time said in other words cannot be caught by any word list. The
  value is shown "from your story, not yet confirmed" and, unconfirmed, fills no form box and counts no deadline (check
  21); the person confirms or corrects it once.
  Full runs 48974019370 / 48974021736 on 1a54c74c: T2 asked again, because this time the reading gave "July–September
  2026", a range (the reading's wording varies run to run: "July 2026", "July 2026; alleged cracking by September 2026").
  The older code would have kept "September 2026", also wrong. Now a range of months in one year is When it happened's
  first month (`dates.ts` `startOfMonthRange`, read in `readingStated.ts` checkedStated), checked on the live T2 story in
  full with all three wordings. **Found, not fixed (older rule):** a range across a year ("November–February 2027") is
  kept whole, because its one readable month matches a date the story writes.
- `readingStated.ts:442`: the first-clause rule held the signing date as a completion date ("May 2026; work to be done by
  August 2026"). It applies to When it happened only; other date facts are held whole.
- `readingStated.ts:369`: the bare month reached the claim's issue date and the completion date. When it happened only.
- `dates.ts:609` `namesMonthWithoutYear`: "in July it may crack" read May, and "march us", "Mars bar", "Jan Testman",
  "June Testwood", "June's contractor", "the cracks mar" read as months. "may", "march", "mar", "mars" now need a date
  word before or a figure after; a month followed straight away by a capitalised word or a possessive is a name.
- The today cap had no check: added (a trial set in 2099), and it fails without the cap.

First try, full runs 48965862783 (desktop) and 48965865384 (phone): the reading's prompt listed examples ("the work, the
sale, the damage, the money not paid"), and stories 8 and 8b then read a loan's due day as When it happened (June 1 for a
loan made March 3; April 30 for January). The prompt now names only what the fact is not (the day served). With no year
rule, T2 was asked When it happened, which the acceptance rule flags (the story says it), and the harness typed the
story's sentence as the answer.

## Every place

### Stored

- The slot `whenHappened` (`src/lib/case-system/caseFile/caseFile.ts`), held from the story with `storyPending` (shown
  "from your story, not yet confirmed") by `src/lib/case-system/flow/storyStated.ts:221` `withStoryStated`.
- The checked reading: `record.readStated.whenHappened`, kept by `checkedStated`.

### Worked out (the readers that give "When it happened" from the story)

- `src/lib/case-system/dates.ts:609` `namesMonthWithoutYear` (new): whether a text names a month with no year beside it;
  the reading check reads the patio's "in July" through it (date reading lives in dates.ts only: test:shared-behaviour).

- `src/lib/case-system/caseFile/readingStated.ts:38` `READ_FACTS.whenHappened.means`: what the reading is asked for.
- `src/lib/case-system/caseFile/readingStated.ts:398` `checkedStated` (the check on each reading entry; `:424` the
  last check); `:339` `valueInQuote` (the month check) is unchanged.
- `src/lib/case-system/flow/storyStated.ts:70` `storyReadOf`: the reading first, the pattern reader second.
- `src/lib/case-system/caseFile/storyReader.ts:63` `whenItHappened` (pattern reader): already skips a served sentence
  through `servedDateAt`.
- `src/lib/case-system/intake/storyAnswerProposals.ts:173`: already skips a served quote through `SERVED_WORDS`.
- THE RULE: `src/lib/case-system/servedWords.ts:8` `SERVED_WORDS` / `:11` `servedDateAt`: a sentence saying the person was
  served. Widened to being handed, given or getting the papers ("I was handed a plaintiff's claim", "handed me papers",
  "I was given the claim", "I received the plaintiff's claim"), a phone's curly apostrophe included; never "I handed the
  papers to the clerk". Read now by `checkedStated` as well, so the three readers of "When it happened" refuse the same
  sentences.

### Found and not fixed here

- The pattern reader's fallback (`storyReader.ts:63`) can still give a court step's day as When it happened when the story
  writes it with its year ("I filed my defence on December 2, 2026." gives 2026-12-02; review of this PR). T2 as written
  gives nothing ("December 2" has no year). A shared "court step sentence" rule for both readers belongs with Part 2's dates
  by moment, where each court step's day is read into its own fact.

### Shown

Every place reads the slot, so each is fixed at the owner:
- `app/cases/_components/CaseFilePanel.tsx:51` "When it happened" (the Case page and the Case file tab).
- Page 1 "Here is what we understood" and page 2 "Your case, together" (the slot through `storyReadOf`).
- `src/lib/case-system/drafts/recordDrafts.ts:80` the drafts' "When it happened".
- The AI's case facts (`caseFactsText` reads the case file's facts).

### Duplicate readers of "a sentence says the person was served", found and NOT merged here

Each reads the same fact with its own words; merging them changes how the served DAY is read (Part 2's dates by moment),
so they go to the cleanup audit table, not into this PR:
- `app/builder/_components/storyAnswers.ts:632` `SERVED_WORDS` (the served-date reader `servedDateFromStory`; the person
  must be the one served).
- `src/lib/case-system/casePosition.ts:442` `STORY_CUES["sc-date-claim-served"]`.
- `src/lib/case-system/events/stepEvent.ts:79` (the served step offered on the Timeline).

## Owner

`servedWords.ts SERVED_WORDS` (the served sentence) and `readingStated.ts checkedStated` (the reading's check).

## How searched

- `grep -rn "whenHappened" app src`: 24 files; the readers from the story are readingStated, storyStated, storyReader,
  storyAnswerProposals, statedProposals (proposals from `storyReadOf`), the rest read the slot.
- `grep -rn "SERVED_WORDS\|servedDateAt" src app`: servedWords.ts's two readers, and a second `SERVED_WORDS` in
  storyAnswers.ts.
- `grep -rn "handed" src`: casePosition.ts:442, stepEvent.ts:79, serviceEffectiveDate.ts:525 (how served, another fact).
- The words on screen: "When it happened" in CaseFilePanel.tsx and recordDrafts.ts.
