# Places: the drafted Form 7A reasons accept the approved frame's own word "agreed"

## The fact

Which words the checker of the AI's drafted reasons (A1b) accepts as the approved frames' own words (FRAME_WORDS). The
owner-approved Form 7A frame 1 (A1 frames, 20 Dec 2026) is "On {date}, the defendant and I {signed a contract | agreed}
{what, in their words}, for {price}." The checker's list lacked "agreed", so a draft using the frame's general choice
had its agreement sentence dropped; that sentence held the agreement's day and price, which then counted as missing, and
the whole draft was refused. Seen live on L-1 (owner, 28 Dec 2026, item 3): seven refusals on production on 27-28 Dec,
each "missingDays: 1, missingAmounts: 1, dropped: { word: 1 or 2 }"; reproduced twice locally on L-1's saved case (inside
the case's name labels, as the route runs it): "DROPPED (word: agreed): On September 3, 2026, the defendant and I agreed to
redo my bathroom for $11,000." with missing ["09-03", "$11000.00"].

"signed" and "contract" stay out on purpose (the list's own comment: words that would add a fact must be the person's).

Courts: Small Claims (Form 7A; Form 9A shares the checker). Side: the person bringing the claim (7A).

## Every place

Stored (1), not changed:
- The draft the case holds (flow.reasonsDraft, `src/lib/case-system/forms/reasonsDraft.ts:399` heldReasonsDraft), written
  only when the person chooses "Use these reasons".

Worked out (3):
- `src/lib/case-system/forms/reasonsDraft.ts:97` FRAME_WORDS (CHANGED: "agreed"), read by sentenceProblem (`:164`) and
  inDateOrder (`:259`). THE ONE OWNER of which frame words a draft may use.
- `src/lib/case-system/intelligence/reasonsDraftModel.ts:38` the 7A prompt's frames (not changed: the frame already offers
  "agreed"; the prompt is unchanged, so the model is asked exactly what it was asked before).
- `app/api/case/reasons-draft/route.ts:115-121`: the route that logs a refusal (not changed).

Shown (2), not changed:
- The Forms tab's drafted reasons ("Use these reasons") and the Drafts page, which show a kept draft.
- Form 7A's reasons box in the downloaded PDF (`src/lib/case-system/forms/claimReasons.ts`), when the person chose the draft.

The check: `scripts/verification/verifyClaimReasons.ts` (CHANGED: every word the approved 7A frames supply outside their
{placeholders} is accepted; L-1's agreement sentence in the frame's words is kept; "signed" and "contract" still need the
person's words).

Count: 1 stored, 3 worked out (1 changed), 2 shown. 6 places, 1 changed.

## How searched

- `grep -rn "FRAME_WORDS" src app scripts`.
- `grep -rn "checkedReasonsDraft\|draftReasons(" src app`.
- `vercel logs -p courtsimplified-platform --environment production --since 14h --query "reasons-draft" --expand`: the
  refusal lines (counts and kinds only).
- A local run of draftReasons on L-1's saved case, inside requestLabels/withNameLabelsFor, twice (two model calls).

## Owner

`src/lib/case-system/forms/reasonsDraft.ts` FRAME_WORDS.
