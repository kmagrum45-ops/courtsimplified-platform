# Places list: fix/9a-disagree-points

## The fact

Form 9A's "Why I/we disagree with all or part of the claim" box (page 3): the person's own answer, without what the numbered reasons already tell. Lane B's 96-line regression of 30 Dec 2026, production 53f99672c, S3, line R55. The owner's words (28 Dec 2026, item 2): "S3 9A: \"Why I/we disagree\" must not repeat the reasons paragraphs." The live box printed "There was a severe windstorm and an Environment Canada wind warning on the night the branch fell." Paragraph 4 of the same form says the branch fell on August 14, 2026. Paragraph 5 says "On August 14, 2026, Environment Canada issued a wind warning. There was a severe windstorm that night."

Cause: whyDisagreeOf splits each sentence at ";", "," and "and", and drops a part only when ONE paragraph holds 80% of its longer words. "an Environment Canada wind warning on the night the branch fell" is told across paragraphs 5 and 4 (5 of its 7 words in 5, "branch" and "fell" in 4). So the whole sentence printed again.

## Every place

Worked out (the one owner):
- `src/lib/case-system/forms/claimReasons.ts:398` -- whyDisagreeOf: a part is told when one paragraph, or two paragraphs next to each other, hold 80% of its words; the box points to them ("See paragraphs 4 and 5 above.", the existing words at :415).

Read (unchanged):
- `src/lib/case-system/forms/maps/form9A.ts:170` -- the box reads whyDisagreeOf.
- `src/lib/case-system/forms/claimReasons.ts` defenceParagraphsOf / defenceCodeParagraphsOf -- the numbered paragraphs it compares with.

Shown (unchanged): the 9A PDF's page 3 box (form9A.ts); the Forms tab's 9A preview (the same map).

Count: 1 function changed; 0 copies (grep finds no other builder of the box).

## How searched

- `grep -rn "whyDisagreeOf" scripts src app` (claimReasons.ts:398, form9A.ts:26 and :170, verifyClaimReasons.ts:91 and :781-787)
- `grep -rn "See paragraph\|disagree" src/lib/case-system/forms` (claimReasons.ts:396 and :415; form9A.ts:43-50 and :160-172)
- The live PDF's text (Lane B's reg2/042-S3-9Apdf-form-9A.pdf, pdftotext): page 3 as quoted above.

## Owner

`src/lib/case-system/forms/claimReasons.ts` whyDisagreeOf.
