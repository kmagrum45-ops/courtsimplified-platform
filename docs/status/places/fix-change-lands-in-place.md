# Places list: fix/change-lands-in-place

## The fact

Where a "Change" or "Add it" link to page 1 lands. It should land on the box it names, never at the top of page 1 or at the
questions' heading (owner, round of 18 Dec 2026, E2: "'Change' on 'Their address' opens in place (T1 jumped to the top of
page 1)"). Small Claims, both sides; page 1 exists for Small Claims only.

Cause, found by reading the code:
- Page 2's links carry the box's anchor (`#q-parties`, `#q-<question>`), but page 1 scrolls to its heading when its
  questions open (`CaseQuestions.tsx:92`). That overrides the anchor, and the browser's own jump fires before the boxes
  are drawn.
- The case page's "Change" for the other party goes to `/builder?...&change=otherParty`. For Small Claims,
  `SmallClaimsFlow.tsx:22` sends it on to page 1 and drops `change`.

## Every place

### Stored (0)

None: this is navigation. No saved fact changes.

### Worked out (3)

- `src/lib/case-system/flow/pageAddress.ts:18` `pageOneHref`, `:15` `questionAnchor`, `:46` `questionOfFormFact`: the
  one address of a page-1 box. **New here:** `OTHER_PARTY_QUESTION` (the other party's own entry, which their name and
  address are changed in) and `changeQuestionOf` (the case page's `?change=` for a party, as a page-1 box).
- `app/builder/_flow/SmallClaimsFlow.tsx:22`: the redirect from the builder to page 1. **Changed here:** it keeps the
  box a `?change=` names.
- `app/builder/_flow/CaseQuestions.tsx:92`: where page 1 goes when its questions open. **Changed here:** to the box the
  address names, once it is drawn; to the heading only when the address names none.

### Shown: the links (7) and the boxes they land on (3)

Links:
- `app/builder/_flow/CaseTogether.tsx:201` page 2, the person's own lines' Change → `#q-parties` (unchanged).
- `CaseTogether.tsx:208` page 2, the other party's name, Change → **the other party's entry** (was `#q-parties`).
- `CaseTogether.tsx:210` page 2, "Their address", Change → **the other party's entry** (was `#q-parties`).
- `CaseTogether.tsx:276` page 2, "Add it" for a form's missing fact → `#q-<question>` (unchanged; now lands).
- `app/builder/_flow/ResultsBlocks.tsx:127` page 2, "no kind yet", Add → page 1's kind question (unchanged; now lands).
- `app/cases/_components/CaseFilePanel.tsx:122`, `:139` case page, the other party's name and "Their address", Change →
  `?change=otherParty` (now kept through the redirect, landing on the other party's entry).
- `CaseFilePanel.tsx:156`, `:173`, `:227` case page's other Change links (`?change=<fact>`): for a party
  (`parties`), now landing on the parties; any other fact opens page 1 as before (not a party box).

Boxes:
- `CaseQuestions.tsx:234` `#q-parties` (the Parties step), `:246` and `:282` `#q-<question>` (each question).
- **New:** `app/_components/PartiesStep.tsx:284`, the first other party's entry, carries `#q-other-party`.
- **New:** `app/_components/HomeLocationGate.tsx:655`, the story box, carries `#q-story`. Page 2's "Add it" named this
  anchor for a fact the story gives (`questionOfFormFact`), but no element on page 1 had that id.

## Owner

`pageAddress.ts` owns the address (`pageOneHref` with `questionAnchor`), and `CaseQuestions.tsx` owns where page 1 goes on
opening. Every link above builds its address through `pageOneHref`, or through `?change=`, which `changeQuestionOf` turns
into the same address.

## How searched

- `grep -rn "pageOneHref(" app src`: CaseTogether (`:179`, `:192`, `:231`, `:276`), ResultsBlocks (`:127`, `:231`),
  SmallClaimsFlow (`:22`).
- `grep -rn "#q-\|questionAnchor(" app src`: only CaseQuestions' boxes (`:246`, `:282`) and `pageAddress.ts`.
- `grep -rn "change=otherParty\|get(\"change\")\|changeHref" app src`: CaseFilePanel (`:122`, `:156`, `:173`, `:227`),
  `layout.tsx:281` (`builderHref`), IntakeReviewPanel `:162`, `:168` (Civil and Family's review, which already scrolls
  to `#parties`; unchanged).
- `grep -rn "scrollIntoView\|location.hash" app/builder/_flow`: only `CaseQuestions.tsx:93`.
- On screen: the words "Change" and "Add it" on page 2 (`REVIEW_CHANGE`, `ADD_IT_LATER`) and the case page's "Change".

## Checks

- `test:change-lands` (new): every page-1 link is built through `pageOneHref`, and the anchor it names is drawn on page 1.
  The redirect keeps `?change=` for a party. Page 1 goes to the box the address names before it would go to its heading.
- Live: the journeys spec presses "Change" on page 2's "Their address" and checks the other party's entry is on screen.
