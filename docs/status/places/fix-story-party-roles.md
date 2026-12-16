# Places list: the person suing is never replaced by the "someone else" (fix/story-party-roles)

Owner, 16 Dec 2026: "T2's page 1 offers 'TEST Stoneline Concrete Ltd.' as Plaintiff 1. The plaintiff is the person suing
(Grace Whitfield); Stoneline is only ever 'someone else' for the own claim. Find why the parties step takes it from the
story as Plaintiff 1, fix it through the other-party owner, and add a check: a party named only as 'someone else
responsible' is never offered as a plaintiff or defendant."

## The fact

Who the other side is, as the story names it, before the person confirms it: for the person being sued, the one suing
them. A party the story names only as someone else (T2's concrete supplier, the own claim's "someone else") is never it.

## Why it happened (measured)

Run on T2's story with tsx (scratchpad stone.ts / stone2.ts, 16 Dec):

- `storyPartyOffers(story, record, null)` gives `[]`: the story's own sentences offer no party. The only way a name
  reaches the Parties step's other party is the `named` argument from the other-party owner
  (`otherPartySuggestion.ts namedOtherParty`).
- `namedOtherParty` → `offeredOtherParty` (storyOffers.ts:138): with no checked reading name, Small Claims falls to
  `smallClaimsOtherSideIn` (storyOffers.ts:129), which takes `businessOtherSideIn` FIRST: the first sentence with a
  business ending, "The concrete came from TEST Stoneline Concrete Ltd. ...". Value "TEST Stoneline Concrete Ltd.".
- The one name reader (`storyAnswers.ts STORY_NAME_PATTERNS`) does not know "I'm being sued by NAME": `namesInStory`,
  `otherPartyNameFromStory` and `otherPartyFromStory` all return nothing for T2 and for the owner's own wording
  ("I'm being sued by Grace Whitfield ..."). So Grace is never found and the supplier wins.
- The same reader decides which name the AI is told is the other side (`requestNames.ts storyNames`:
  `otherPartyNameFromStory ?? otherPartyFromStory ?? businessOtherSideIn`): Stoneline was the label "the other party"
  in what the model was sent, so the checked reading could also choose it.

## Every place it is stored

- The parties record (`caseFile.parties`), written only by a Yes on an offer (parties.ts withOfferAccepted:561). Not
  changed: the fix is in what is offered.
- The own claim's someone else: the answers under `OWN_CLAIM_PARTY_ID` (form10A.ts:87), read by `ownClaimPartyOf`
  (form10A.ts:89). Not changed; now READ by the other-party owner to exclude it.

## Every place it is worked out (14)

| Place | file:line | Change |
|---|---|---|
| The one name reader | app/builder/_components/storyAnswers.ts STORY_NAME_PATTERNS (~590), namesInStory | + "being sued by NAME" and "Full Name is suing me", read as a new role "suing" ("Dana is suing me" moved from "other" to it); no new exported reader (test:one-decider) |
| `otherPartyNameFromStory` | storyAnswers.ts:640 | takes role "suing" as well as "other" |
| `otherPartyFromStory` | storyAnswers.ts:479 | unchanged |
| `otherSideIn` | src/lib/case-system/caseFile/storyFacts.ts:61 | the person suing them (role "suing", private helper suingIn) before a role word |
| `businessOtherSideIn` | storyFacts.ts:71 | never a business from a sentence that is not about the person suing them, when the story names who that is |
| `smallClaimsOtherSideIn` | src/lib/case-system/caseFile/storyOffers.ts:129 | the person suing them first |
| `offeredOtherParty` | storyOffers.ts:138 | unchanged (calls the above) |
| `namedOtherParty` (THE OWNER) | src/lib/case-system/parties/otherPartySuggestion.ts:32 | never the someone else (held or read) |
| `storyPartyOffersOf` | otherPartySuggestion.ts:73 | through namedOtherParty |
| `otherPartySuggestionOf` | otherPartySuggestion.ts:95 | through namedOtherParty |
| `ownClaimPartyFromStory` | src/lib/case-system/parties/ownClaimParty.ts:53 | exports its name comparison for the owner |
| storyReader (Civil) | src/lib/case-system/caseFile/storyReader.ts:224 | through businessOtherSideIn |
| storyLines | src/lib/case-system/caseFile/storyLines.ts:59 | through otherSideIn |
| understoodOtherParty | src/lib/case-system/caseFile/understoodOtherParty.ts:55 | through otherSideIn |
| publicBodyIn | storyFacts.ts:321 | through otherSideIn |
| storyStated (the described side) | src/lib/case-system/flow/storyStated.ts:278 | through offeredOtherParty |
| The AI's name labels | src/lib/security/requestNames.ts:27-39 | role "suing" is the other side, never a "[person N]" |

## Every place it is shown

- Page 1's Parties step (app/builder/_flow/PartiesStep.tsx, via storyPartyOffersOf): "Plaintiff 1 / From your story".
- The other-party suggestion on page 2, the case page and the Forms page (app/_components/OtherPartySuggestion.tsx, via
  otherPartySuggestionOf).
- The front door's accepted reading (app/_components/HomeLocationGate.tsx:323, offeredOtherParty).
- Story lines ("The other party", storyLines.ts:59) on the Understood step.
- What the AI is sent (requestNames.ts storyNames: which name gets the other-party label).

## Owner

`namedOtherParty` (otherPartySuggestion.ts) owns the name offered; the story readers it calls (storyOffers.ts,
storyFacts.ts, the one name reader in storyAnswers.ts) are the only readers. No copy is added.

## How searched

- `grep -rn "businessOtherSideIn\|otherSideIn(\|smallClaimsOtherSideIn\|offeredOtherParty(\|namedOtherParty(\|otherPartyNameFromStory(\|otherPartyFromStory(\|ownClaimPartyFromStory(" src app`: 26 lines, every call site above.
- The words on screen: `grep -rn "From your story" app src` (PartiesStep's offers come through storyPartyOffersOf only).
- `storyPartyOffers(story, record, null)` run on T2's story: no other offer source.

## Check

`test:other-party-one-owner` item 6: for T2's story, the owner's wording and further wordings, the other side offered is
the person suing; a name held or read as the own claim's someone else is never offered as the other party (synthetic:
the someone else saved, the story naming no one else). Sabotage: remove either change and it fails.

## Not covered

- The checked AI reading choosing the supplier when nothing marks it as the someone else: the name labels now give the
  person suing the other-party label, and a reading that also names it ownClaimParty is excluded; a reading that names the
  supplier as otherParty and no ownClaimParty is still offered (not reached without a live run).
