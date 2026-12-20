# The quote a read fact keeps: whole sentences, the ones that show the value (T4 item 6)

Site owner's live test of 20 Dec 2026, story T4, item 6: "each 'worked out from' quote must be the sentence that shows that
value. T4 'Whether the contractor was told first' must quote 'I texted Daniel the same day with photos.', not the August 10
email. 'What was paid' must quote only the payment sentences, not the whole paragraph cut mid-sentence (Big Test 1 item 5's
whole-sentence rule)."

## The fact

The story words kept as the source of each fact the AI reading states (the `quote` of a kept entry). Before this change it
was the reading's own quote, as the model cut it: part of a sentence, or several sentences of which only one shows the value.

## Every place

Worked out (1 owner):

- `src/lib/case-system/caseFile/readingStated.ts:808` checkedStated: keeps an entry, now with shownQuote's quote (whole
  sentences by `src/lib/case-system/sentences.ts` sentenceSpans, narrowed to the sentences that show the value). Its only site
  caller is `src/lib/case-system/flow/storyStated.ts:218` withStoryStated; scripts/eval/whenHappenedStability.ts reads the
  values only.
- The yes/no check for "told first": readingStated.ts YES_NO_SHOWN.noticeToContractor, now also "I texted <a word of the
  other side's name>" (toNamed). quoteShowsAnswer is called only from checkedStated and the suites.

Stored:

- The kept entry's quote is held on the case file's fact slot as `StoryPending.quote`
  (`src/lib/case-system/caseFile/caseFile.ts:93`) through storyStated.ts:220; nothing stores it separately.

Shown (each reads the kept quote, none makes its own):

- `src/lib/case-system/flow/storyNotes.ts:80-81`: the "from your story" / "worked out from" note beside each line on page 1
  and page 2 (WORKED_OUT_FROM, STORY_NOT_CONFIRMED in `src/lib/case-system/copy/flowCopy.ts:83`).
- `src/lib/case-system/flow/storyAnswers.ts:104` storyHeldOf: the quote of an answer held from the story (the "told first"
  question's mark).
- `src/lib/case-system/caseFile/missingFacts.ts:49, 149, 246, 251`: the reading's facts and their quotes for the lists.
- storyReadOf callers that read values only: `app/builder/_components/IntelligenceOverviewPanel.tsx:275`,
  `app/_components/IntakeRecovery.tsx:869`, `app/_components/PartiesStep.tsx:220`,
  `src/lib/case-system/caseFile/courtCity.ts`, `courtOfficeSuggestions.ts`, `flowAnswers.ts`,
  `src/lib/case-system/parties/otherPartySuggestion.ts`, `ownClaimParty.ts` (23 calls in 12 files).

Not changed: the rules reader's quotes (`src/lib/case-system/caseFile/storyReader.ts`) are already whole sentences by the
same splitter; the dated events' quotes (`caseFile/storyEvents.ts` checkedEvents) are their own list (C4).

## Owner

readingStated.ts checkedStated, with shownQuote and sentencesTouched beside it. No other place cuts or widens a reading quote.

## How searched

- `grep -rn "checkedStated("` (1 site caller, suites), `grep -rn "storyReadOf("` (23 calls, 12 files),
  `grep -rn "quoteShowsAnswer\|YES_NO_SHOWN"`, `grep -rn "workedOut"` (dates only), `grep -rn "orked out from"` (the
  words on screen: flowCopy.ts:83 and :97, used only by storyNotes.ts).

## Live row

`tests/browser/acceptance/journeyRows.ts` "(T4-6) each source quote is the whole sentence that shows the value", checked on
page 2 in `small-claims-journeys.spec.ts` pageTwoBeforeYes: the "told first" line holds "I texted Daniel the same day with
photos." and not the August 10 email; each quote beside "What was paid" ends its sentence and is about paying.

## T4 item 4 on this branch: carry-through rows (live spec only, no site file)

Site owner, 20 Dec 2026, item 4: "Form 7A shows plaintiff Bell / TEST Marcus, 27 TEST Cedar Lane, Barrie, ON ..., L4N 2K9,
705-555-0134, email; defendant as a person: Kovac / TEST Daniel, 112 TEST Bayfield Street, Barrie, L4M 3B5, 705-555-0187, email;
defendant 'Also known as' handled as in Big Test 1 item 1; court Barrie, 75 Mulcaster Street; principal 7,150.00; Courts of
Justice Act ticked, interest from August 3, 2026. Form 13A lists TEST Ravi Mehta. No question anywhere in the site asks for a
value T4's story gave."

- `tests/browser/acceptance/journeyRows.ts`: "(T4-4) Form 7A carries the parties, court office, amount and interest T4's story
  gave" and "(T4-4) Form 13A lists the witness T4's story names".
- `tests/browser/acceptance/small-claims-journeys.spec.ts`: T4_FORM_7A (each box and its wanted value), read on the Form 7A the
  "(4.2)" row opens; Form 13A opened from the step's forms or "Later steps".
- "No question asks a value the story gave": the existing "(b) never asked" row on every screen (rules.ts ASKS against the
  journey's stated facts; T4's are in docs/acceptance/small-claims-journeys.md, item 0a) and "(T4-2)" for party details.
- Known before the run: Form 7A's interest boxes are written by hand on main (form7A.ts:91-92, needsWording) until Big Test 1
  item 1 fills them, so the interest part of the 7A row is expected to FAIL and name those two boxes.
