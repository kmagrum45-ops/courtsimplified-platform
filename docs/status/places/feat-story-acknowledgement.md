# Places list: feat/story-acknowledgement (one or two human sentences about the story, once, on the reading)

## The fact

The acknowledgement. Site owner, 9 Dec 2026, "LIST FOR AFTER #715": the one AI reading (the same call, no new one) also
returns one or two sentences acknowledging what the person told us, specific to their story (owner's example: "I'm sorry
this happened. Doing the work and not being paid is stressful, especially after two weeks of waiting. Let's get your claim
organized."). Shown once, at the top of "Here is what we understood"; never before a question, never repeated. No law, no
promise of an outcome, no judging the case (CLAUDE.md s. 3), no name the story does not give, under about 40 words. When the
safety check finds danger the safety page shows instead.

## Every place

Count: 1 stored, 4 worked out, 2 shown.
- Stored: src/lib/case-system/understanding/understandCase.ts:81 (`acknowledgement?` on CaseUnderstanding).
- Worked out: understandCase.ts:221 (the prompt's rule), understandCase.ts:325 (acknowledgementDraftOf, the law check),
  understandCase.ts:335 (personWordsOf), understandCase.ts:726 (checked with the person's words and side);
  src/lib/case-system/understanding/acknowledgement.ts:116 (acknowledgementRefusal), :144 (checkedAcknowledgement), :156
  (keptAcknowledgement), :176 (acknowledgementOfSections); app/_components/HomeLocationGate.tsx:430 (every reading set
  through keptAcknowledgement).
- Shown: app/_components/CaseUnderstandingCard.tsx:125 (Civil and Family); app/builder/_flow/CaseQuestions.tsx:211 and :218
  (Small Claims page 1). Safety: HomeLocationGate.tsx:662 (`safetyHalt ? null`).

Stored: with the reading, as `acknowledgement` on CaseUnderstanding (the saved reading, sections.home.understood.understanding,
holds it as it holds the summary). Nothing else stores it.

Worked out:
- src/lib/case-system/understanding/understandCase.ts: UNDERSTAND_SYSTEM_PROMPT gains the field and its rule;
  parseUnderstanding keeps a draft with no sentence of law (`acknowledgementDraft`); understandCase checks it against the
  person's own words (`personWordsOf`: story, city, answers; never the site's text) and their own side.
- src/lib/case-system/understanding/acknowledgement.ts (new), the one owner: checkedAcknowledgement (every word the person's
  own or one of a few plain words; never modals, court words, owe, sure, know...), keptAcknowledgement (once per story),
  acknowledgementOfSections (page 1's read of the saved reading, checked again).
- app/_components/HomeLocationGate.tsx: the one place a reading is set (`setUnderstood`), now through keptAcknowledgement, so
  an update or "Check again" on the same story keeps the first acknowledgement.

Shown (2 places, one per court):
- Civil and Family: app/_components/CaseUnderstandingCard.tsx, under its heading "Here is what we understood". Not for Small
  Claims: there the home page goes straight on to page 1 once the reading agrees (HomeLocationGate.tsx, `goToIntake` after
  `understandStory`), so the card is gone at once (the review of this PR).
- Small Claims: page 1, app/builder/_flow/CaseQuestions.tsx, under its heading, from the saved reading of this story,
  checked again with the case file's side (caseFile.ts knownSideOf), so a side changed on page 1 is followed.
- The card is not drawn while the safety halt shows (HomeLocationGate.tsx `safetyHalt ? null`), and the server route
  returns no reading on immediate danger (app/api/case/understand/route.ts haltedResponse), so the safety page shows instead.

Not shown anywhere else: no question, page 2, the case pages or the forms read it (grep `understanding.summary`: only the
card; `home.understood` free text is marked AI copy in fieldFacts.ts and shown nowhere else). voiceLayer.ts stays without a
model call (test:fixture-harness-guards).

Not covered (said in the PR):
- The acknowledgement may restate the person's own account in their words ("your landlord kept your deposit"), as the
  summary does and as the owner's example does ("not being paid"); sums of money, "has ... to pay" and words of fault are
  refused, but a sentence built from the person's own words can still lean their way.
- A Small Claims story whose reading points to another court and that the person then continues in Civil or
Family is not acknowledged (the card hides it for a Small Claims choice; the civil builder does not show it).

Checked: scripts/verification/verifyStoryAcknowledgement.ts (new, `test:story-acknowledgement`), package.json,
.github/workflows/courtsimplified-ci.yml, docs/VERIFICATION_SUITES.md (generated). Map: SITE_MAP.md.

## How searched

grep `understanding.summary`, `Here is what we understood`, `FLOW_STEP_HEADINGS`, `CaseUnderstandingCard`, `parseUnderstanding(`,
`setUnderstood(`, `readingOfSections`, `CASE_QUESTIONS_HEADING`, `SESSION 48`, `validateVoiceLayerOutput`, `safetyHalt`.

## Owner

src/lib/case-system/understanding/acknowledgement.ts (the check, once per story, page 1's read); understandCase.ts (the field).
