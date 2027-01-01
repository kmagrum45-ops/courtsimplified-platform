# Places: Form 9A's "Why I/we disagree" box never repeats a sentence a paragraph tells (R55, reg7 of 1 Jan 2027)

## The fact

R55: the "Why I/we disagree" box points to the reasons' paragraphs ("See paragraph 3 above.") for what they already tell, and
prints only what they do not. Regression run reg7 (1 Jan 2027, production 93e8c8f02), S3, Form 9A page 3
(042-S3-9Apdf-form-9A-p3.jpg): "An arborist had inspected the tree on June 2, 2026 and written that it was healthy.", under
page 2's paragraph 3, "On June 2, 2026, an arborist, TEST Sam Patel of TEST Hamilton Tree Care, inspected my maple tree and
wrote that it was healthy." Measured with the site's own `contentWordsOf` (PROVEN, probe in this session): the part "An arborist
had inspected the tree on June 2" is 4 of 4 words in paragraph 3, the part "written that it was healthy" 2 of 3 ("written"
where the paragraph says "wrote"), below the 80% each part needs; the whole sentence is 7 of 8 (0.88).

## Every place

Where the box's words are chosen (1): `src/lib/case-system/forms/claimReasons.ts:399` `whyDisagreeOf`. **Changed** at `:425`:
when a part of a sentence finds no paragraph, the whole sentence is also tried against each paragraph at the same 80%, for a
sentence of at least `WHOLE_SENTENCE_WORDS` (5, `:398`) content words; told that way, it points to that paragraph.

Its reader (1): `src/lib/case-system/forms/maps/form9A.ts:170`, the box "Reasons for disagreeing with all or part of the
claim". Unchanged. No other reader (searched below).

## Owner

`src/lib/case-system/forms/claimReasons.ts whyDisagreeOf`. Guard: `npm run test:claim-reasons` check 15e: reg7's sentence
gives "See paragraph 3 above."; the same sentence saying "dying" (a fact paragraph 3 does not tell) prints whole; the earlier
controls (a part told only by paragraphs apart, a new fact, a sentence the reasons do not say) still print.

## How searched

- `grep -rn "whyDisagreeOf" src app`: claimReasons.ts (definition) and form9A.ts:170 only.
