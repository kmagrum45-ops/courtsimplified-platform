# Places: the preparation bar (BIG TEST 1, item 9; site owner, 20 Dec 2026)

## The fact

Site owner, 20 Dec 2026, replacing item 9's "Readiness bar": the PREPARATION BAR. "How prepared your case is", always with
"This shows what you have gathered and filled in, not whether you will win." On the Overview, and a small copy at the top
of every case page. Counted by code only, one list per case, each item once, equal weight, no AI, no weighting: (a) each
checklist evidence item of the kind: done = a document uploaded and linked; (b) facts on "Your case, together": done =
confirmed; (c) form boxes the person must fill for the current step's forms: done = filled; (d) the limitation deadline:
done = counted from a confirmed date. Colour: under 40% orange, 40-79% yellow, 80-99% light green, 100% green. "12 of 18
done", never a word like "strong". Under it "Still to do": each item not done with one button. Same function as "Check my
case file" (caseReview/caseCheck.ts caseCheckOf), so they never disagree. Never strong/weak/likely/chance/win/lose near the
bar; added to the existing case-strength ban check.

Site owner, 21 Dec 2026 (no-credit build order, item 1d): "Part 5 (Big Test 1 item 9) layout and the preparation bar,
built for every court (Small Claims, Family, Civil) from the start."

In one line: how many of the case's preparation items are done, and which are still to do. Courts: all three; both sides.
This branch is the bar; the rest of Part 5's layout is later PRs. It is built on PR #926 (caseCheckOf), not yet merged.

## Every place

Stored: nothing new. Counted from the case file, its documents and evidence links (evidenceRecord.ts evidenceRecordOf),
the step's forms as filled, and the deadlines counted from confirmed dates.

Worked out:
1. `src/lib/case-system/caseReview/caseCheck.ts:84` caseCheckOf (PR #926): lists what is NOT done only ((c) evidence the
   person said they have without a document, `:106`; (f) facts read from the story not yet confirmed, `:122`, slots only via
   storyPendingFacts; (a) blank form boxes `:99`); counts what it checked (`:154`), no done/total.
2. `src/lib/case-system/caseReview/caseCheckOfCase.ts:52` caseCheckOfCase: the server side (review route).
3. `src/lib/case-system/flow/reviewLines.ts:56` reviewLines: the facts "Your case, together" shows, each confirmed or
   pending from the story.
4. `src/lib/case-system/caseFile/stepDeadlines.ts:98` caseDeadlines (counted from confirmed dates only), `:287`
   caseIfRightDeadline (from a story date not confirmed); the limitation deadline is the stage map's
   `deadline:basic-limitation` (Small Claims, `stage-map/stageMap.ts:381` and others) and `deadline:civil:basic-limitation*`
   (`stage-map/civilStages.ts:2649` and others); Family steps have none.
5. `app/_components/useCaseCheck.ts:15` useCaseCheck: the review route's check, per page.

Shown:
- `app/cases/[id]/page.tsx:94` the Overview reads useCaseCheck for "Things to sort out" (`:339-344`). No bar anywhere
  (grep "How prepared|How ready|readiness" app src: none).
- `app/cases/[id]/layout.tsx:298` the case header on every case page: no bar.
- `app/builder/_components/CaseReviewPanel.tsx:109`, `app/forms/FormsWorkspace.tsx:1167`: the check's list.

From PR #926, the base of this branch (its own list, docs/status/places/fix-case-check-one-owner-3.md), changed there and
not again here: `app/_components/CaseCheckList.tsx`, `app/_components/FillFromCase.tsx`, `app/_components/FormBlanks.tsx`,
`app/api/case/review/route.ts`, `app/builder/page.tsx`, `src/lib/case-system/caseReview/caseReview.ts`,
`src/lib/case-system/caseReview/runCaseReview.ts`, `src/lib/case-system/evidence/evidenceRecord.ts`.

## The change

Changed (every site file):
- `src/lib/case-system/caseReview/caseCheck.ts:108` caseCheckOf: `preparation` {done, total, todo}, counted from its own items
  (`:190-194`). (a) every checklist item with no document linked is an item (`:121`; one the person said they have keeps its
  words, any other gets CASE_CHECK_WORDS.evidenceToGather). (b) the facts reviewLines shows plus any other storyPendingFacts slot,
  each once (`:140`; a line that is not a slot fixed at "Your case, together", fix place "review"). (c) formsToFillOf (`:209`):
  each blank once (as listed) and each fact the forms hold once, however many boxes print it. (d) kind
  "limitation-not-counted" from the new input `limitation`. `preparationButtonWords` (`:198`): each item's one button.
- `src/lib/case-system/caseFile/stepDeadlines.ts:109` stepLimitationOf: whether the step carries the stage map's
  basic-limitation deadline, and whether caseDeadlines (confirmed dates only) counts it.
- `src/lib/case-system/caseReview/caseCheckOfCase.ts:67`: passes it, for the step the layout picks (stepOfCase).
- `src/lib/case-system/copy/caseWords.ts:70` PREPARATION_WORDS, `:84` preparationColour; CASE_CHECK_WORDS gains
  evidenceToGather, limitationNotCounted (the site owner's words of 21 Dec 2026: "Your two-year deadline isn't counted yet. Confirm the
  date on Your case, together."), fixReview.
- `app/_components/useCaseCheck.ts:16`: a refresh key; the "review" fix's link and words.
- `app/cases/_components/CaseHomeContext.tsx:49` CaseCheckContext.
- `app/cases/[id]/layout.tsx:211`: reads the check once (the Overview's own forms, casePractical.ts) and shares it; `:388`
  the small copy of the bar on every case page but the Overview.
- `app/cases/[id]/page.tsx:95`: the Overview reads the layout's check (its own useCaseCheck deleted); `:205` the full bar;
  `:349` "Things to sort out" lists the check's other items, so nothing is listed twice.
- `app/_components/PreparationBar.tsx:21` (new): the bar, full and small.
- `scripts/verification/verifyCaseCheck.ts`: section 2 updated, section 10 (the bar) added, the case-strength ban extended to
  the bar; SITE_MAP.md's case check paragraph.

Shown differently, unchanged files: "Check my case file" (`app/builder/_components/CaseReviewPanel.tsx:109`) and the Forms
tab (`app/forms/FormsWorkspace.tsx:449`) now also list checklist items with no document the person did not say they have, and
pending facts page 2 shows that are not slots: the same function, so the three never disagree.

Removed copies: the Overview's own useCaseCheck call (the check is read once, in the layout).

Overlap said, not hidden: a fact confirmed on page 2 and a form box it fills are separate items, as the owner's (b) and (c)
are; form boxes name their facts in words, not by slot id, so there is no exact way to match them.

## The evidence button (21 Dec)

A checklist item is named for what must be shown ("The vehicle did not match how it was described"), never for a
document, so "Upload your " + its name read "Upload your the vehicle did not match how it was described". Every place
the evidence button's words are made or read:

1. `src/lib/case-system/results/scResults.ts` evidenceExampleOf (new): the first example of the element's first evidence
   category, filtered and worded as page 2 shows them (evidenceForRecord's storyFit filters, confirmedKindOf, viewForSide).
2. `src/lib/case-system/caseReview/caseCheck.ts` CaseCheckItem.upload, CaseCheckInput.evidenceExample, (c) sets upload,
   preparationButtonWords uses it, else CASE_CHECK_WORDS.fixDocuments ("Go to your documents").
3. `src/lib/case-system/caseReview/caseCheckOfCase.ts`: the one caller of caseCheckOf (the review route,
   `app/api/case/review/route.ts:56`), passes evidenceExampleOf.
4. `app/_components/PreparationBar.tsx:59`: shows preparationButtonWords; unchanged.

Civil and Family kinds: confirmedKindOf reads Small Claims kinds only, so their evidence buttons say "Go to your
documents" until their kinds have evidence categories read the same way.

T4 (contractor) reads "Upload your signed contract or quote": no kind's example reads "signed quote".

## Each item once on the Overview (21 Dec, batch live run)

The batch live run (50881388642, 50881392920) showed every still-to-do item twice on the Case page: in the bar's "Still to do"
and again in "Things to sort out". The page filtered with `check.preparation.todo.includes(item)`, but the check reaches it as
JSON from `/api/case/review` (`app/_components/useCaseCheck.ts:25-31`), where `todo` and `items` are separate copies, so
nothing matched.

- `src/lib/case-system/caseReview/caseCheck.ts` `itemsNotInPreparation(check)`: the items whose id the bar does not list.
- `app/cases/[id]/page.tsx` "Things to sort out" draws `itemsNotInPreparation(check)`.
- `scripts/verification/verifyCaseCheck.ts`: runs it on the check after a JSON round trip (no item in both, none lost), and
  the page check now requires the helper and no `todo.includes(` (it had pinned the broken filter). Proven failing on the
  old page.

## Not covered yet

- The rest of Part 5 (confirm page, facts in one place, one main button, "Read more", titled sources, strategy, what can
  happen next, choose another step): later PRs.
- Live rows (T4 orange with "Upload your signed contract or quote"; T3 evidence done after linking): owed when credit is back.

## Owner

`src/lib/case-system/caseReview/caseCheck.ts` caseCheckOf: the check and the bar are one function.

## How searched

grep -rn "caseCheckOf|useCaseCheck|CaseCheckList|checkOnly" app src; grep -rn "How prepared|How ready|readiness|Readiness"
app src (no bar exists); grep -rn "basic-limitation" src/lib/case-system (the limitation deadline's ids); grep -rn "export
function reviewLines" src; grep -n "strong|weak" scripts/verification/verifyCaseCheck.ts (the ban check, `:139`). 21 Dec: grep -rn
"PREPARATION_WORDS.upload|preparationButtonWords|caseCheckOf\(|caseCheckOfCase\(" src app tests scripts; grep -rn "Signed
contract or quote|signed quote" src/lib/case-system/intake.
