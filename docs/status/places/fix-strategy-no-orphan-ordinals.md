# Places: no strategy statement starts with a count (R47 and R95, reg7 of 1 Jan 2027)

## The fact

R47 and R95: the case strategy repeats no question and reads as the person's own points, with no stray list marks. Regression
run reg7 (1 Jan 2027, production 93e8c8f02), S3, "What the court must decide" (048-S3-strat-page-part5.jpg): "Second, the
court must decide whether your conduct was reasonable …" and "Fourth, the court must decide whether your neighbour's damage
was caused …", with no First or Third. Each statement is checked and shown on its own; the model wrote a counted list, and the
statements it counted first and third were not confirmed (or went to the step card), so the count left behind means nothing.
The site already left off a statement's list number ("3. ") for the same reason (item H, 28 Dec 2026); a counting word is the
same mark in words.

## Every place

Where a strategy statement's text is tidied before it is shown (1): `src/lib/case-system/retrieval/strategy.ts:94`
`withoutListNumber`, called at `:140` in `buildStrategy`. **Changed**: after the list number, a leading counting word with
its comma ("First,", "Second,", … "Tenth,", "Firstly,", … "Finally,", "Lastly,") is left off, and the next letter made a
capital. The word inside a sentence ("first obtain a hearing date") or not used as a count ("First Nations", "Second-hand")
is kept.

Other places that show checked statements (the ask-a-question answer, the step card): they show one answer's statements as
the model wrote them, not parts of a list broken up by the strategy's four seats; not changed (searched below).

## Owner

`src/lib/case-system/retrieval/strategy.ts withoutListNumber`. Guard: `npm run test:strategy`, three new checks (no shown
statement starts with a count; the word kept inside a sentence or not used as a count; the strategy `buildStrategy` returns
carries none).

## How searched

- `grep -rn "withoutListNumber" src app scripts`: strategy.ts only (definition and the one call), and now verifyStrategy.ts.
- `grep -rniE "\"(first|second|third|fourth)\"" src app`: no other code builds or tidies counted statements
  (serviceEffectiveDate.ts's "second"/"fifth" days and groundedCognition.ts's year words are not statements).
