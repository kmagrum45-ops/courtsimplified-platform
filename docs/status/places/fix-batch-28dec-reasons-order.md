# Places: the drafted reasons (Forms 7A and 9A) in date order by code, who did it from the person's sentence, and Form 9A's "Why I/we disagree" without repeats

Written after the first code edits on this branch, not before (the checklist's order was broken; said in the report). The
search below is complete for the branch as pushed.

## The fact

Three facts, all in the drafted reasons the person chooses on Forms 7A and 9A (A1b), from the owner's batch of 28 Dec 2026:

1. **Order** (item 1): the paragraphs of a draft are in the order the confirmed events give, set by code, never the model's
   order. Live L-1 printed "On October 8, 2026, I texted ... On October 15, 2026, I texted ... The defendants replied" (the
   October 8 reply after the October 15 text); live S3 printed August 14's claim before June 2's arborist. Cause: each
   drafted sentence sorted by the day of the person's sentence it matches, and L-1's "He replied once, on October 8, ..."
   opens with "He", so the pronoun rule gave it the day of the sentence before it (October 2), and the three drafted texts
   all took October 2 from "I texted him on October 2, October 8 and October 15."; S3's claim sentence is code's, added at
   print time after the drafted paragraphs, so it could not be placed among them.
2. **Who did it** (item 1): with several on the other side, a drafted "the defendant" for one person's act prints that
   person's name ("TEST Mike Doyle replied"), never "the defendants".
3. **Why I/we disagree** (item 2): Form 9A's box never repeats what the reasons paragraphs already say (live S3 repeated
   paragraphs 3 and 4 word for word).

Courts: Small Claims (Forms 7A and 9A). Sides: the person bringing the claim (7A), the person being sued (9A).

## Every place

Stored (2), not changed in shape:
- The draft offered (`flow.reasonsDraftOffered`) and the draft chosen (`flow.reasonsDraft`): `src/lib/case-system/forms/reasonsDraft.ts`
  readReasonsDraft / heldReasonsDraft / offeredDraftFor. The offered draft's key gains a version (`draftInputKeyOf`, `:2:`),
  so a draft offered before this change is drafted again in the new order (one AI call, on the person's next visit to the
  form); a draft already chosen stays as the person chose it.

Worked out (6):
- `src/lib/case-system/forms/reasonsDraft.ts:264` inDateOrder (CHANGED): a sentence's day is a confirmed event's day it
  writes (writesDay), before the pronoun rule; a drafted sentence writing one of its own sentence's event days sorts under
  that day; a paragraph the order moved sentences in splits at each new day it writes. THE ONE OWNER of the order.
- `src/lib/case-system/forms/reasonsDraft.ts:393` toldSentenceOf (NEW, export): which of the person's own sentences a
  drafted sentence tells; the one matcher, shared by inDateOrder and claimReasons.ts.
- `src/lib/case-system/forms/reasonsDraft.ts:408,414` claimReported, withoutRestated (MOVED here from claimReasons.ts, one
  copy): whether a draft says the claim as the plaintiff's; a drafted sentence restating the plaintiff's words goes.
- `src/lib/case-system/forms/reasonsDraft.ts:462` checkedReasonsDraft (CHANGED): Form 9A's code sentence of what is claimed
  (DraftInput.claimed) is put in date order with the draft.
- `src/lib/case-system/forms/claimReasons.ts:313` forSeveralByActor (NEW) with actorOf: who did it, from the person's own
  sentence (the one defendant it names, or the one person among them for he/him/she/her); else forSeveral ("the
  defendants"). Called at `:356` (9A, several plaintiffs) and `:544` (7A, several defendants). THE ONE OWNER of who did it.
- `src/lib/case-system/forms/claimReasons.ts:368` whyDisagreeOf (NEW): the person's answer without what the numbered
  paragraphs tell; told whole, "See paragraph(s) N above.". THE ONE OWNER of the box's words.

Given to the route, never to the AI (2):
- `src/lib/case-system/forms/reasonsDraftCase.ts:44` the 9A claim sentence (claimedAgainstOf), CHANGED.
- `app/api/case/reasons-draft/route.ts:111` passes it in DraftInput, CHANGED. The prompt
  (`src/lib/case-system/intelligence/reasonsDraftModel.ts` reasonsDraftUserPrompt) is NOT changed: it sends only the
  reasons and the events, so the model is asked exactly what it was asked before.

Shown (5), each through claimReasonsOf, so changed by the owners above with no copy of their own:
- Form 7A's reasons boxes and attached pages (`src/lib/case-system/forms/maps/form7A.ts:36,96,97`).
- Form 9A's reasons boxes and attached pages (`src/lib/case-system/forms/maps/form9A.ts:33,39`).
- Form 9A's "Why I/we disagree" box (`src/lib/case-system/forms/maps/form9A.ts:170`), CHANGED to read whyDisagreeOf.
- The draft offered on the filled form, "Use these reasons" (`app/_components/ReasonsDraft.tsx:98`).
- The Plaintiff's Claim working draft (`src/lib/case-system/drafts/recordDrafts.ts:185`).

Not changed, on purpose (2):
- The Defence working draft (`src/lib/case-system/drafts/recordDrafts.ts:213`) shows the answer under its own heading,
  "What you dispute in the claim, and why", above "Your account of what happened": a working note with headings, not Form
  9A's box, and "See paragraph N above" would point the wrong way there. Listed for the owner.
- Page 2's "Your side of what happened" (`app/builder/_flow/CaseTogether.tsx`, B4b option B, #989): its own rule.
- The reasons built by code when no draft is chosen keep the person's own order (claimReasons.ts header: "the person's own
  sentences, in the order they wrote them"): the owner's item names the drafted reasons.

## How searched

- `grep -rn "forSeveral\b|forSeveralByActor|inDateOrder(|toldSentenceOf|whyDisagreeOf|claimReported|withoutRestated|disagreeAnswer|claimedAgainstOf("`
  over `src` and `app` (the counts above).
- Callers of the printing owner: `grep -rn "claimParagraphsOf|defenceParagraphsOf|claimReasonsOf"` over `src` and `app`:
  form7A.ts, form9A.ts, recordDrafts.ts, ReasonsDraft.tsx, and claimReasons.ts itself; nothing else prints a draft.
- The words on screen: `grep -rn "Reasons for disagreeing"` (form9A.ts only), `grep -rln "responseFacts"` over `app`
  (CaseTogether.tsx, page 2's own rule), "the defendants replied" (none in code: it was built by forSeveral).
- Checked on every saved story: test:claim-reasons 19c drafts each saved story's own sentences last first and asserts the
  order the confirmed events give (9 stories; F-1 refused for its own words of law, as any draft would be).

## Owner

`src/lib/case-system/forms/reasonsDraft.ts` (inDateOrder, toldSentenceOf) owns the order and the matching;
`src/lib/case-system/forms/claimReasons.ts` owns who did it (forSeveralByActor) and the "Why I/we disagree" words
(whyDisagreeOf).
