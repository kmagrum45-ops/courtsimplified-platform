# Places list: fix/name-keeps-period

## The fact

A name the story gives keeps its exact spelling, including a business ending's final period (owner's round of 15 Dec 2026, E3). T2's "Stoneline Concrete Ltd." was offered and shown as "Stoneline Concrete Ltd".

Cause, found by running the one name reader on T2's story (`bodyNameLabels`):

- Before anything goes to the AI, every name in the story is replaced by a label. The fallback reader (`nameFallback.ts` `fallbackNames`) found "Stoneline Concrete Ltd" (a capitalised word cannot end in "."), so the AI saw "[name 1]." and returned "[name 1]", which was put back as "Stoneline Concrete Ltd".
- Every other company name in the journeys document ("TEST Fakebuild Contracting Inc.", "Testfix Appliance Repair Ltd." and five more) is the other side, found by `storyNames` with its period. Stoneline was the only one found by the fallback reader alone.

This applies in every court, to either side, for any name the fallback reader finds that ends in a company abbreviation the sentence splitter lists (sentences.ts `endsWithCompanyAbbreviation`: Ltd., Inc., Corp., Co., LLC, LLP).

## Every place

### Stored (2)

- `readStated.ownClaimParty`, the reading's kept name (`readingStated.ts` READ_FACTS `ownClaimParty`, type "name", kept by `checkedStated`).
- The answers under `OWN_CLAIM_PARTY_ID` (companyName and so on), saved only after Yes (`parties/ownClaimParty.ts:51` `heldOwnClaimPartyName`).

### Worked out (2)

- `src/lib/case-system/privacy/nameFallback.ts:92` `fallbackNames`: the names labelled before a model call. This is the one owner of which words are a name.
- `src/lib/case-system/privacy/nameLabels.ts:92` `withRealNames`: puts the names back in the model's reply (`openaiClient.ts:214`, the one AI client).

### Shown (5)

- The Parties step's offer of the name: `app/builder/_flow/OwnClaimPartyBoxes.tsx:37` and `app/builder/_flow/CaseQuestions.tsx:127`, through `ownClaimPartyFromStory` (`parties/ownClaimParty.ts:62`).
- The other-party suggestion's exclusion of the someone else: `src/lib/case-system/parties/otherPartySuggestion.ts:47`.
- The drafts: `src/lib/case-system/drafts/recordDrafts.ts:165`.
- Form 10A's Defendant name box, after Yes: `src/lib/case-system/forms/maps/form10A.ts`.
- Every other model reply with a fallback-found name in it, put back by `withRealNames` (`openaiClient.ts:214`).

Count: 2 stored, 2 worked out, 5 shown (9).

## Owner

`fallbackNames` decides the name's spelling; `withRealNames` puts it back. Both are the one copy: every model call goes through `openaiClient.ts`.

## How searched

- I ran `bodyNameLabels` on every story in `docs/acceptance/small-claims-journeys.md` that has a name ending in "Ltd.", "Inc.", "Corp.", "Co." or "Ltée." (8 stories). Only T2's Stoneline came back without its period.
- `grep -rn "fallbackNames\|nameFallback"` across src, app and scripts: requestNames.ts, scripts/privacy/nameFallbackReport.ts, verifyStoryNamesNeverSent.ts.
- `grep -rn "withRealNames("`: openaiClient.ts:214 only.
- `grep -rn "ownClaimPartyFromStory\|heldOwnClaimPartyName"`: the readers listed above.
