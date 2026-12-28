# Places: the source under the suggested interest day, when it shares a line with "When it happened"

## The fact

The source shown under the code's suggestion of the day interest runs from (flowCopy.ts INTEREST_SUGGESTED.from: "Suggested
as the day you said it happened." with the Courts of Justice Act s. 128 (1) quote and link, wording rows 266-267, owner
approved row 266 on 28 Dec 2026). Seen missing live: L-1 desktop on production, 28 Dec 2026 (main 6b5872825, TL-1-09). The
interest day equals the held "when it happened", so page 2 draws one line "WHEN IT HAPPENED · INTEREST CLAIMED FROM", and
CaseTogether took the source from the line's FIRST pending member ("when it happened", a story value, not a suggestion), so
no source was drawn. The "claimed under" line (its own line) showed its source.

Courts: Small Claims. Side: the person bringing the claim (nothing is suggested to a person being sued).

## Every place

Stored (1, not changed): `src/lib/case-system/flow/storyAnswers.ts:159-160` marks the two held suggestions `suggested: true`.

Worked out (2):
- `src/lib/case-system/flow/interestSuggestion.ts` suggestedMemberOf (NEW): THE ONE OWNER of "which member of a page-2
  line is the interest suggestion", whatever it shares the line with.
- `app/builder/_flow/CaseTogether.tsx:70` suggestedSourceOf (not changed): the words, by fact.

Shown (2):
- `app/builder/_flow/CaseTogether.tsx:223-227` (CHANGED): the source under the line comes from suggestedMemberOf(group),
  not from the first pending member.
- The Case file and the case page show no interest source (no suggestion note there; not changed).

Checked: `scripts/verification/verifyClaimReasons.ts` 5f (NEW): a shared line [when it happened (story), interest from
(suggested)] gives the interest-from member; a line with no suggestion gives none; CaseTogether reads suggestedMemberOf.
Live row (exists): small-claims-journeys.spec.ts "(late night 1) interest suggested ..." (failed on TL-1-09, the proof).

Count: 1 stored, 2 worked out (1 new), 2 shown (1 changed), 1 check (new). 6 places, 3 changed or new.

## How searched

- `grep -rn "INTEREST_SUGGESTED" app src`: CaseTogether.tsx:59, :70; flowCopy.ts:122.
- `grep -rn "suggested: true\|suggested?:" src`: caseFile.ts:95 (type), storyAnswers.ts:139, :159, :160.
- `grep -rn "flow-review-suggested-source" app src tests scripts`: CaseTogether.tsx:227 only (and the live spec reads the line text).
- The words "Suggested as the day you said it happened": flowCopy.ts only.

## Owner

`src/lib/case-system/flow/interestSuggestion.ts` suggestedMemberOf.
