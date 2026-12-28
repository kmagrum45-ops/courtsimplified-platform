# Places: the one party a drafted reasons sentence names when there are several on the other side

## The fact

Which party a chosen drafted reasons sentence (Form 7A, Form 9A) names for its "the defendant" ("the plaintiff" on 9A) when
the other side has more than one party (site owner, 28 Dec 2026, after the batch round, decision (a): "the agreement
sentence names the one person ('TEST Mike Doyle and I signed a written quote.'), the same rule as item 1. Check every
fixture with more than one defendant.").

Live L-1 (Lane B's round on 688b7fa8b, TL-1-21): paragraph 2 printed "the defendants and I signed a written quote"; the
story says "I hired TEST Mike Doyle of TEST Brightline Renovations ... We signed a written quote."

Cause: `actorOf` (claimReasons.ts) gives a sentence's act to the one party it names, else to the one person when it says
he/she, else to nobody ("the defendants"). The agreement's told sentence is either "I hired TEST Mike Doyle of TEST
Brightline Renovations ..." (both named: nobody) or "We signed a written quote." (nobody named: nobody).

The rule now (four additions, nothing else changes):
- a person named as "{person} of {company}" with that company is the one who acts ("TEST Mike Doyle of TEST Brightline
  Renovations": TEST Mike Doyle);
- a told sentence that names none of them, and says no he/she, takes the actor of the story's sentence just before it
  (only that one sentence): "We signed a written quote." follows "I hired TEST Mike Doyle of TEST Brightline ...".
- a person's first name alone, written with its capital, is theirs (S1's "Gary replied on June 3"; F-1's "Brandon"), never an
  all-capitals marker ("TEST"), a month or a day, and only when no one else on that side shares it;
- a told sentence saying "they", "them", "their" or "both" is never one person's act, even when it names one (F-1: "Brandon
  texted me: '...' On ..., I sent them a demand letter" is one sentence to storySentences).
"We" is never read as the one person: S1's "we signed a contract" is the Porters' and the company's.

Every fixture with more than one on the other side (saved readings): L-1 (TEST Mike Doyle, a person; TEST Brightline
Renovations, a company), S1 (TEST Northwood Pools Ltd., a company; TEST Gary Northwood, a person), F-1 (TEST Brandon
Hughes, TEST Kayla Hughes, two people).

Courts: Small Claims (Forms 7A and 9A are the drafted forms). Sides: both (7A names the defendants, 9A the plaintiffs).

## Every place

Worked out (1, THE ONE OWNER, CHANGED):
- `src/lib/case-system/forms/claimReasons.ts:301` actorOf, read by forSeveralByActor (`claimReasons.ts:313`).

Read by (2, not changed):
- `src/lib/case-system/forms/claimReasons.ts:544` claimParagraphsOf (Form 7A's paragraphs).
- `src/lib/case-system/forms/claimReasons.ts:356` defenceParagraphsOf (Form 9A's paragraphs).

Shown (4, not changed, each prints what claimReasonsOf returns):
- `src/lib/case-system/forms/maps/form7A.ts:96` the reasons box (the filled form and its PDF).
- `src/lib/case-system/forms/maps/form9A.ts:33` the reasons box (the filled form and its PDF).
- `app/_components/ReasonsDraft.tsx:98` the offered draft, as the form would print it.
- `src/lib/case-system/drafts/recordDrafts.ts:185` the Plaintiff's Claim working draft.

Checked: `scripts/verification/verifyClaimReasons.ts` (CHANGED): 13b (L-1's agreement names TEST Mike Doyle), 13e (every
fixture with several on the other side; S1 and F-1 negative controls).

## How searched

- `grep -n "forSeveralByActor(\|function actorOf" src/lib/case-system/forms/claimReasons.ts`: the one owner and its two
  callers.
- `grep -rn "claimParagraphsOf\|defenceParagraphsOf\|claimReasonsOf" app src`: the form maps, the draft panel and the
  working draft; no other place names the parties in drafted reasons.
- The saved readings, each story's parties by side, for every story with more than one on the other side: L-1, S1, F-1.

## Owner

Lane A (this branch).
