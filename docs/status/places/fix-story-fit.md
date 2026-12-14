# Places: fix/story-fit (owner, 14 Dec 2026, round 3.5 "Story fit")

## The fact

Which of the kind of claim's library items fit the person's story: the evidence categories and their examples, and the
conditional items (the kind's considerations, "A child was flying or playing" among them), plus which part(s) of a
combined kind's name the story names. Read once per case by one small AI call after the kind is set; the AI returns
numbers from the kind's own list and the parts, code drops anything not in the list, and the AI writes no text.

Owner, 14 Dec 2026 (verbatim rules):
1. It filters ONLY the evidence examples and the conditional items (whenThisComesUp, parts like "A child was flying or
   playing", drone/ball-specific lines). The kind's core elements (what the person must show: the legal test, causation,
   the amount) ALWAYS show, never filtered.
2. It returns item ids from the kind's own list, plus which part(s) of the kind's name the story names; code drops any id
   or part not in the list; the AI writes no text.
3. If the call fails or times out, show the full list (as today), never an empty one.
4. Runs once per case; again only if the story or the kind changes (keyed on both). Standard tier at low effort.
5. Story-fit wording for library items that name things not in the story: drafts for approval; nothing in the library is
   changed or deleted.

Courts and sides: the Small Claims results step only (scResults.ts runs for a Small Claims kind; the Civil and Family
results do not use these lists). Both sides: the kind as the person's side reads it (roleView.ts claimTypeForSide), so a
person being sued gets their side's view of the kind filtered, keyed on that view's id.

## Owner

- Which items fit the story, and the part of the kind's name: `src/lib/case-system/results/storyFit.ts` (`storyFitList`,
  `checkedStoryFit`, `storyFitOf` / `storyFitFor`, `fitsStory`, `storyFitParts`). Read by the two filtered screens through
  `src/lib/case-system/results/scResults.ts` and by the name's one owner `src/lib/case-system/caseFile/kindShown.ts`.
- The kind the results step shows for the person's side: `src/lib/case-system/results/kindView.ts` (moved from
  scResults.ts so storyFit.ts reads the same kind; one copy).

## Every place

Every site file this branch changes, and why:
- `src/lib/case-system/results/storyFit.ts:69`, `src/lib/case-system/results/storyFitModel.ts:43`, `src/lib/case-system/results/kindView.ts:20` (new): the owner, the call, the shared kind view.
- `src/lib/case-system/results/scResults.ts:229` and `:245`: evidenceForRecord and the considerations / leading items read the fit; viewForSide and confirmedKindOf moved to kindView.ts.
- `app/api/case/story-fit/route.ts:35` (new): reads the saved case, asks the model, returns; writes nothing.
- `app/builder/_flow/useStoryFit.ts:43` and `:62` (new): asks once, writes `flow.storyFit` through the one writer.
- `app/builder/_flow/useFlowRecord.ts:20`: carries whether the fit is being read (data-story-fit).
- `app/builder/_flow/ResultsBlocks.tsx:38`: mounts the one asker. `app/builder/_flow/CaseTogether.tsx:255`: `data-story-fit` on page 2's forms block.
- `src/lib/case-system/caseFile/caseFile.ts:358`: `CaseFile.storyFit`, read from `flow.storyFit`.
- `src/lib/case-system/caseFile/fieldFacts.ts:112`: `flow.storyFit` registered as not a fact value.
- `src/lib/case-system/caseFile/kindShown.ts:57`, `src/lib/case-system/caseFile/kindPart.ts`, `src/lib/case-system/copy/kindNames.ts`: the part from the story fit; comments; `kindPartsCatalogue` deleted (no reader left).
- `src/lib/case-system/caseFile/readingStated.ts:80`, `src/lib/case-system/understanding/understandCase.ts:475`: the main reading's `kindPart` fact and its combined-kinds list deleted (one reader of the part).
- `src/lib/case-system/policy/switches.ts:144`: the `storyFit` switch (everyone).

## Every place it is stored

- NEW checkpoint field `flow.storyFit` (the case file's own sections): `{ kind, storyKey, offered, chosen, parts,
  partQuote, readAt }`, written by page 2 through the one writer (`writeAnswer(recovery, "flow", "storyFit", fit,
  { touched: false, external: true })`, app/builder/_flow/useStoryFit.ts), registered as not a fact value in
  `caseFile/fieldFacts.ts`. Read into the case file by `caseFile.ts caseFileOf` as `CaseFile.storyFit`. (First built as
  `master_result.storyFit` written by the route: test:one-writer and test:one-case-record refused a new writer and a
  route reading the shown file; moved to the one writer.)
- The part of a combined kind today: `readStated.kindPart` (the main reading's fact, caseFile/readingStated.ts:83 READ_FACTS,
  checked at readingStated.ts:583). MOVED: the story-fit call is its one reader after this PR; the main reading's
  `kindPart` fact, its catalogue in the two prompts (understandCase.ts:775 and :792) and its slot rule
  (understandCase.ts:468-478) are deleted.
- Client: only whether page 2 is asking right now (useStoryFit.ts useStoryFitReading, read by useFlowRecord.ts), shown as
  `data-story-fit="reading"`; the fit itself is in the case file.

## Every place it is worked out

- NEW `src/lib/case-system/results/storyFit.ts`: `storyFitList(file)` (the numbered list of the held kind's filterable
  items, by stable keys), `storyKeyOf(story)`, `checkedStoryFit(raw, list, story)` (numbers to keys, unknown dropped; parts
  by kindPart.ts kindPartOf + quoteNamesParts, quote found in the story), `storyFitOf(file)` (the saved fit only when its
  kind and story key are the case's now), `fitsStory(fit, key)` (an item shows unless it was offered and not chosen).
- NEW `src/lib/case-system/results/storyFitModel.ts`: the model call (standard tier, low effort, JSON, a time limit).
- NEW `app/api/case/story-fit/route.ts`: signed in, owner only, behind the new `storyFit` switch; reads the saved case's
  own record (caseFileOfMaster), returns the fit it holds when current (no AI), else calls the model, checks, returns.
  It writes nothing.
  Names reach the model as labels (withConfirmedGuidance, as /api/case/read).
- `src/lib/case-system/caseFile/kindPart.ts` kindPartOf / quoteNamesParts / kindPartsCatalogue: kept, now used by
  storyFit.ts (kindPartsCatalogue for the part list of the held kind only).

## Every place it is shown

Filtered (rule 1):
- Page 2 "Your case, together", the evidence list: `app/builder/_flow/CaseTogether.tsx:247` `evidenceForRecord(record, {},
  shownStepId)` -> scResults.ts:236 evidenceForRecord. Categories and their examples. (B1's "Who was flying or playing",
  "Earlier incidents", "The ball or drone parts, kept".)
- Page 2 results blocks: `app/builder/_flow/ResultsBlocks.tsx:36` `scResults(record, ...)` -> scResults.ts:250: `leading`
  (LEADING_ITEMS, "A child was flying or playing") and `considerations`. NOT filtered there: `elements` (core, rule 1),
  `deadlines`, `notes` (procedural notes, the limitation and Form 7A notes).
The kind's name by part (rule 2):
- `src/lib/case-system/caseFile/kindShown.ts:56` kindShownName (the one owner), read by caseFile.ts:1305
  kindNameForSide (Overview, Case file, case page, Forms page lines "Damage by a ball or sports equipment (from your story,
  not yet confirmed)"), storyLines.ts:104, flow/reviewLines.ts:57, app/builder/_components/IntelligenceOverviewPanel.tsx:202.
  Its source changes from storyReadOf(file).kindPart to storyFitOf(file).parts; every reader is unchanged.

Not filtered, and why:
- `app/claims/[id]/page.tsx:71-93`: the library's own page for a kind (no case, no story): the whole entry.
- `src/lib/content-library/contentInventory.ts:169-173`: the content inventory (every library item, for checks).
- `src/lib/case-system/intelligence/groundedCognition.ts:159-224`, `courtSimplifiedBrain.ts:2283`: the older analysis
  engines' AI context (not a Small Claims two-page screen).
- The case page shows no evidence list or considerations (grep of scResults( / evidenceForRecord( : two callers only).

Count: 2 filtered screens (2 call sites), 1 name owner (4 readers, unchanged), 1 new route, 1 stored field.

## How searched

- `grep -rn "scResults(\|evidenceForRecord(\|kindShownName(" app src`: CaseTogether.tsx:247, ResultsBlocks.tsx:36,
  caseFile.ts:1305, storyLines.ts:104, reviewLines.ts:57, IntelligenceOverviewPanel.tsx:202.
- `grep -rn "evidenceCategories\|defendantConsiderations" app src` outside the library files: claims/[id]/page.tsx,
  contentInventory.ts, groundedCognition.ts, courtSimplifiedBrain.ts, scResults.ts.
- `grep -rn "kindPart" app src scripts`: kindPart.ts, kindShown.ts, readingStated.ts:32,82-83,103,582-583,
  understandCase.ts:55,468-478,775,792, copy/kindNames.ts:5, scripts/verification/verifyKindShortNames.ts.
- Words on screen, from B1's capture in live run 49253706615 ("Next step: Your case, together"): "Who was flying or
  playing", "Earlier incidents", "The ball or drone parts, kept", "A child was flying or playing", "The person flying or
  playing did not take reasonable care", "The drone, ball or equipment caused the damage". Each is library text (grep in
  intake/moreClaimTypes/sc-property-damage-2.ts:1328-1460), drawn only through the two call sites above.

## Found, not fixed here (rule 5)

The drone words on B1 sit inside wording that is also about the ball ("Shows whether balls or drones had come over
before.", "The ball or drone parts, kept") and in core element names that always show ("The drone, ball or equipment
caused the damage", "The person flying or playing did not take reasonable care"). Dropping items cannot remove them; they
need story-fit wording by part, which is library wording: drafted for the owner's approval in its own PR, shown only once
approved. Until then B1 keeps those lines (live check "no drone lines" NOT met by this PR alone).
