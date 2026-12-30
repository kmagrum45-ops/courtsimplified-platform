# Places list: the reasons on Form 7A and 9A keep each fact's date; Form 9A's plaintiff's claim is its own paragraph

## The fact

The day of each fact the person told, in the reasons printed on Form 7A or 9A. Site owner, live Chrome test of 29 Dec 2026,
item 6 (regression line R44, a repeat of 27 Dec): "Daniel's paragraph 4 dropped \"August 14\" from the wind warning and
windstorm and blended her claim with his facts." R44's rule: the plaintiff's claim is its own paragraph, kept separate from
the defendant's own facts; every fact keeps its date (August 14 on the wind warning and the windstorm).

Cause, proven on the saved S3 reading (code-built reasons, printed before this change):
"3. The plaintiff claims $3,200, saying that a branch from my maple tree fell on her garage roof on August 14, 2026." then
"4. That night there was a severe windstorm; Environment Canada issued a wind warning that day. An arborist ..." The person's
"That night" told the moment of the sentence before it, which is the plaintiff's claim; once the claim prints as its own
paragraph, "That night" has nothing before it and the day is gone. The drafted reasons (test:claim-reasons 15d, pinned
before this change) put "That night ..." in the claim's paragraph instead: the blend.

Courts: Small Claims (Forms 7A and 9A). Both sides: a person suing whose sentence opens "That day" after a sentence the
reasons leave out (a court step, the amount asked) has the same loss.

## Every place

Worked out:

- src/lib/case-system/forms/reasonsSentence.ts:27 `opensOnMoment` and src/lib/case-system/forms/reasonsSentence.ts:37 `withMomentDay` (new), the one place a sentence opening
  on the moment before it ("That night", "That day", "The same day", "Later that day") is given that moment's day ("On the
  night of August 14, 2026, there was ..."). **The one owner.** The pattern moves here from reasonsDraft.ts (SAME_MOMENT,
  src/lib/case-system/forms/reasonsSentence.ts:26, one copy).
- src/lib/case-system/forms/claimReasons.ts:595 `ownParagraphsOf` (the day added at src/lib/case-system/forms/claimReasons.ts:626): the code-built reasons (7A and 9A). A sentence
  opening on the moment, first in its paragraph or after a sentence left out, takes the day of the person's sentence
  before it (`withMomentDay`).
- src/lib/case-system/forms/reasonsDraft.ts:270 `inDateOrder` (the claim's own paragraph at src/lib/case-system/forms/reasonsDraft.ts:368, the day at :381): the drafted reasons. Form 9A's claim sentence is a
  paragraph of its own; a paragraph opening on the moment takes its day (`withMomentDay`).

Shown (each prints these paragraphs; none builds its own):

- forms/claimReasons.ts `claimReasonsOf`, `claimParagraphsOf`, `defenceParagraphsOf`, `defenceCodeParagraphsOf`: the
  reasons text of Form 7A and 9A, read by the Forms tab's preview and the filled PDF (app/api/generate-form/route.ts,
  forms/maps/form7A.ts and form9A.ts through formContext), and `whyDisagreeOf` (its paragraph numbers follow).
- app/api/case/reasons-draft/route.ts: returns the checked draft (checkedReasonsDraft), shown before "Use these reasons".

Count: 1 owner added (reasonsSentence.ts), 2 builders changed (ownParagraphsOf, inDateOrder), 1 copy of the pattern moved.

## How searched

- `grep -rn "SAME_MOMENT\|That night\|That day"` over src and app: reasonsDraft.ts (the pattern, used by keyOf), and
  caseFile.ts (a different SAME_MOMENT: date slots, not sentences).
- `grep -rn "ownParagraphsOf\|inDateOrder\|defenceParagraphsOf\|defenceCodeParagraphsOf\|claimReasonsOf"`: claimReasons.ts,
  reasonsDraft.ts, the generate-form route and the form maps through formContext.
- The words on screen: "That night there was a severe windstorm" (S3) appears only in the reasons built here.

## Owner

src/lib/case-system/forms/reasonsSentence.ts (`withMomentDay`), called by claimReasons.ts ownParagraphsOf and
reasonsDraft.ts inDateOrder.
