# Places list: feat/story-acknowledgement (one or two human sentences about the story, once, on the reading)

## The fact

The acknowledgement. Site owner, 9 Dec 2026, "LIST FOR AFTER #715": the one AI reading (the same call, no new one) also
returns one or two sentences acknowledging what the person told us, specific to their story (owner's example: "I'm sorry
this happened. Doing the work and not being paid is stressful, especially after two weeks of waiting. Let's get your claim
organized."). Shown once, at the top of "Here is what we understood"; never before a question, never repeated. No law, no
promise of an outcome, no judging the case (CLAUDE.md s. 3), no name the story does not give, under about 40 words. When the
safety check finds danger the safety page shows instead.

## Every place

Stored: with the reading, as `acknowledgement` on CaseUnderstanding (the saved reading, sections.home.understood.understanding,
holds it as it holds the summary). Nothing else stores it.

Worked out:
- src/lib/case-system/understanding/understandCase.ts: UNDERSTAND_SYSTEM_PROMPT gains the field and its rule;
  parseUnderstanding(raw, story) keeps it only when src/lib/case-system/understanding/acknowledgement.ts
  checkedAcknowledgement passes; understandCase passes the story it read.
- src/lib/case-system/understanding/acknowledgement.ts (new): the one check (words, sentences, law, outcome, judging,
  uncertainty, names, brackets).

Shown: app/_components/CaseUnderstandingCard.tsx, under its heading "Here is what we understood", above the summary. The one
place the reading is shown (grep `understanding.summary`: only this card). The card is not drawn while the safety halt shows
(app/_components/HomeLocationGate.tsx:654 `safetyHalt ? null`), and the server route returns no reading on immediate danger
(app/api/case/understand/route.ts haltedResponse), so the safety page shows instead.

Not shown anywhere else: no question, page 1, page 2, the case pages or the forms read it. voiceLayer.ts stays without a
model call (test:fixture-harness-guards).

Checked: scripts/verification/verifyStoryAcknowledgement.ts (new, `test:story-acknowledgement`), package.json,
.github/workflows/courtsimplified-ci.yml, docs/VERIFICATION_SUITES.md (generated). Map: SITE_MAP.md.

## How searched

grep `understanding.summary`, `Here is what we understood`, `FLOW_STEP_HEADINGS`, `CaseUnderstandingCard`, `parseUnderstanding(`,
`SESSION 48`, `validateVoiceLayerOutput`, `safetyHalt`.

## Owner

src/lib/case-system/understanding/acknowledgement.ts checkedAcknowledgement (the check); understandCase.ts (the field).
