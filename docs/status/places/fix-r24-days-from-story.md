# R24: a story sentence's day by code ("that day", "the same day", "the next day", the person's own act after a dated sentence)

Owner, 1 Jan 2027 (items 5 and B3): "do it in code, no AI-reading change and no extra paid run: 'that day'/'the same day'/'the
next day' take the date from the previous dated sentence in the story; code checks the reading and adds the event if missed."
B3: "'I paid by credit card that day', 'I took photos', 'I texted Daniel the same day' get their dates and become events."

## Every place

- src/lib/case-system/caseFile/storyEvents.ts:211 `sameDayOf` — the one owner of "the day a sentence stands for": "that day" / "the same day" (as before), "the next day" / "the following day" (the day after), and a first-person act sentence that writes no day, straight after a dated sentence in the same paragraph (that sentence's day). Never a negative or repeated act ("never", "not", "many times").
- src/lib/case-system/caseFile/storyEvents.ts:243 `daySentenceOf` — reads sameDayOf (no change of its own).
- src/lib/case-system/caseFile/storyEvents.ts:294 `checkedEvents` — keeps a reading's event whose day sameDayOf gives (no change of its own): M-1's "I paid by credit card ..." on September 12 is no longer dropped.
- src/lib/case-system/caseFile/storyEvents.ts:426 `withSameDayEvents` — adds the event when the reading missed it, for every first-person sentence sameDayOf dates (was: only sentences with "that day" words); its label drops "the next day" too.
- src/lib/case-system/flow/storyStated.ts:314 — the one caller (checkedEvents, then withStoryDates, which ends with withSameDayEvents). No change.
- scripts/verification/verifyStoryEvents.ts check 10 — the old "no 'that day' words: no day" check is the rule the owner replaced; new checks on M-1's story, "the next day", and the negatives.

## Owner

storyEvents.ts sameDayOf: every reader of a sentence's day goes through it (checkedEvents, daySentenceOf, withSameDayEvents, verifyStoryProof).

## How searched

`grep -rn 'sameDayOf\|withSameDayEvents\|withStoryDates' src app scripts`: storyEvents.ts (three uses), flow/storyStated.ts:314, verifyStoryEvents.ts, verifyStoryProof.ts. System map entry "events: the story's dated events" (caseFile/storyEvents.ts eventsAsLeft; confirmed on page 2 under "What happened, in order").
