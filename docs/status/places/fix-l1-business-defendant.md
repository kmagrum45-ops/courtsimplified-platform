# Places list: a person named "of" a business keeps the business name, whatever the AI reading returns

## The fact

The other side's business name when the story writes "<person> of <Business>" (L-1: "I hired TEST Mike Doyle of TEST
Brightline Renovations"). It drives page 1's "Who are you making the claim against?" (the person, the business, or both),
the owner's L-1 item 2 of 27 Dec 2026. Lane B's 96-line regression of 30 Dec 2026 (R57) showed two readings of the same
L-1 story on production 53f99672c: at 18:45 UTC the reading gave the business name and page 1 asked the question (two
defendants); at 18:56 UTC it did not, page 1 never named Brightline and showed one defendant only. The fact description the
AI reads (readingStated.ts:149) lists "carrying on business as" and "operating as", not "X of Y", so the AI sometimes reads
it and sometimes does not. Small Claims, the person suing (the person sued names the plaintiff, not affected); Civil and
Family read the same checked reading (Family never asks the against question: PartiesStep.tsx:262).

## Every place

Stored:
- `src/lib/case-system/flow/storyStated.ts:257` -- the checked reading's kept entries (`checkedStated(...).kept`), held in the
  case file as the story reading; `src/lib/case-system/flow/storyStated.ts:276` lists `otherPartyBusinessName` among the
  party names.
- `src/lib/case-system/caseFile/partyReadFacts.ts:18` -- `otherPartyBusinessName` held on the other party as `alsoKnownAs`.

Worked out:
- `src/lib/case-system/caseFile/readingStated.ts:1045` -- `checkedStated`, the one owner: every value the reading gives is
  checked against the story here. THE FIX: after the reading's own entries, a business name the story writes right after
  the other party's name ("<name> of <Business>") is added when the reading gave none.
- `src/lib/case-system/caseFile/readingStated.ts:149` -- the fact's description given to the AI (unchanged: no billed
  reading change).
- `src/lib/case-system/parties/parties.ts:759` -- `againstQuestionOf`, asks the question from the business-name offer.
- `src/lib/case-system/parties/parties.ts:846` -- `storyPartyOffers` offers the business name as `alsoKnownAs`.
- `src/lib/case-system/parties/parties.ts:974` -- `withStoryPartiesHeld` waits for the against answer.

Shown:
- `app/_components/PartiesStep.tsx:262` -- page 1's Parties step, "Who are you making the claim against?".
- Page 2, the case page, the Overview, the Case file and Forms 7A / 1A read the parties record the answer makes (R57, R61,
  R65, R66): unchanged, they follow the rows.

## How searched

- `grep -rn "otherPartyBusinessName" src app` (6 places, listed above).
- `grep -rn "againstQuestionOf(" src app` (3: the owner, parties.ts:974, PartiesStep.tsx:262).
- `grep -rn "checkedStated(" src app` (1 caller: storyStated.ts:257).
- The words on screen: `grep -rn "Who are you making the claim against" src app` (flowCopy.ts AGAINST_WORDS only).
- Lane B's run folders reg1 and reg1-L1 (screens-regression.json, steps L-1-p1q): the question and "Brightline" present in
  one run, absent in the other.

## Owner

`checkedStated` (readingStated.ts) owns the checked reading; the business name is added there, once, so every reader
(offers, the against question, the parties record, every page and form) gets it the same way. No reader changes.
