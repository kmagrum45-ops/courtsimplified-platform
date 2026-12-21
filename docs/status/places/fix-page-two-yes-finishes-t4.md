# Page 2's one Yes, as the live run reads it; the person being sued's own claim, unnamed (after #919)

Found by the live runs on main 6edcf499d (desktop 50695286728, phone 50695289464), the first after T4 items 1 to 4 and 6.

1. The live run pressed page 2's "Yes, this is right" and went on at once for every story but T1 and T2 (only their C4 row
   waited). Since #919 the Yes saves the parties first, then the story's events, so the case page loaded before the save
   landed: T3's and T4's case page still read "The other party: Is this right?" and every fact "not yet confirmed". Proven
   from the run's own record: T3's saves list holds no POST /api/cases/events, and its "Next step after a reload" screen
   shows the other party, the expert and the kind confirmed (the parties and facts saved) with the Yes still shown (the
   events, aborted, not saved). Not a fault of the site: T1's and T2's Yes, waited for, saved everything.
2. T2, page 2 before Yes: the other party's name is no longer confirmed on page 1 (#919), so the own claim's fee sentence used
   the unnamed words "the party your claim is against", which speak to the person being sued as the one suing (site owner, 4
   Dec 2026: their own claim is "your own claim"; rule (sued)). Two Form 10A box notes had the same words.
3. T2, rule (i): "The person suing me" was kept as the other party's name only when the name was confirmed before it (on page
   1, before #919). Since #919 the name is confirmed by page 2's Yes, after the answer.

## The fact

Whether page 2's one Yes has finished (the live run's wait), and the words for whom the person being sued's own claim is
against while no name is held.

## Every place

Stored: none (no record changes).

Worked out:

- `tests/browser/acceptance/small-claims-journeys.spec.ts:706` pageTwoYes (the press and the wait), :886 the own-claim
  answer's `shownAs`, :1198 confirmStoryEvents (T1 and T2's C4 wait, unchanged).
- `app/builder/_flow/CaseTogether.tsx:186` storyConfirmedNow, :349 the Yes (`story-confirm-yes`), :353 the finished line
  (`story-confirmed`), :355 the parties save's error (`together-parties-save-error`): read, not changed.

Shown (the words):

- `src/lib/case-system/copy/flowCopy.ts:239` OWN_CLAIM_PARTY_UNNAMED, shown by `app/_components/OwnClaimCard.tsx:41` (the
  fee sentence on page 2, the case page and the next-step card: one component).
- `src/lib/case-system/copy/formBoxCopy.ts:32` ownClaimAgainstNotAnswered and :33 ownClaimPartyNotHeld, the Form 10A box
  notes (`src/lib/case-system/forms/maps/form10A.ts:21` quotes the first in a comment).

## Owner

CaseTogether.tsx's `story-confirmed` (the Yes finished); flowCopy.ts and formBoxCopy.ts (the words).

## How searched

`grep -rn "story-confirm-yes\|story-confirmed"` (CaseTogether.tsx and the spec), `grep -rn "OWN_CLAIM_PARTY_UNNAMED"` (2 files),
the words on screen `grep -rn "your claim is against"` over app and src (flowCopy.ts, formBoxCopy.ts twice, form10A.ts's
comment, and nextStepPractical.ts's Crown notice, which is for a person suing and is unchanged), `grep -n "shownAs"` (rules.ts
and the spec).
