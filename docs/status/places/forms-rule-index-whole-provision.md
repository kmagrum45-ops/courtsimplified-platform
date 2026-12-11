# Places list: the rule index quotes each provision whole (Lane B, 11 Dec 2026)

## The fact

For each official form, the rule text that names it (`formRuleIndex.json`, `mentions[].quote`). Until now each quote was
the sentence around the form's name, cut to 420 characters, so a rule could stop part-way (r. 11.2.01 (1) stopped at
"satisfied: 1."). The owner's decision of 11 Dec 2026: the index quotes the WHOLE provision, word for word, and
`test:form-explanations` keeps checking every quote against the regulation. No other fact changes. One attribution moves:
family Form 13.1 was credited to r. 13 (1.1) only because the next provision's heading ("Form 13.1 for property claim …")
was read as part of it; it is now credited to r. 13 (1.2), which names it.

Second decision of 11 Dec 2026 (owner): a provision that refers to a form by its title, in a rule where an earlier
subrule names the form's number (r. 20.02 (4), "the notice of default of payment", after r. 20.02 (3) names it as Form
20L), is linked to that form too, quoted whole and checked word for word. Those title links fill only the places the
number links leave, so a form still has at most three quotes: 79 title links on 56 forms (5 Small Claims, 52 Civil,
22 Family). Uncapped it would be 357 on 87 forms (Civil 60A alone would carry 30 quotes). No number link changes.

## Every place

**Stored (1 place, generated, never edited by hand).**

- `src/lib/content-library/forms/formRuleIndex.json`: rebuilt by `node --import tsx scripts/forms/buildFormRuleIndex.ts`.

**Worked out (2 places).**

- `scripts/forms/buildFormRuleIndex.ts` `wholeProvision` (new; replaces `quoteAround`, deleted): the provision's text,
  with the run of amendment history at its end and the next provision's heading dropped. `buildIndex` reads the form
  names from that same text, so a heading no longer credits a form to the provision before it.
- `scripts/forms/buildFormRuleIndex.ts` `namedByTitle` and `withNameLinks` (new): the title links, after the number
  links, up to three quotes a form; `ruleProvisions` (new) gives the suite the provisions in order.
- `src/lib/content-library/forms/formGuide.ts:124` `rules: form.mentions`: passes the quotes to the guide, unchanged
  (its `FormRuleQuote` type has no `byName`; the guide shows a title link exactly like any other quote).

**Checked (3 places).**

- `scripts/verification/verifyFormExplanations.ts`: rebuilds the index and compares; every quote is in the regulation
  word for word and names its form; new: every quote is the whole provision (opens with its own label, and what follows
  it in the regulation is its history or the next provision), with a negative control (the old cut of r. 11.2.01 (1));
  each form's explanation may use only numbers its quotes contain. New: a title link (`byName`) holds only if the quote
  contains the form's title words, does not name its number, and an earlier provision of the same rule names the
  number (read with the suite's own form reader, over `ruleProvisions`), with a negative control for each of the three.
- `scripts/verification/verifyWordingLeftovers20261122.ts:70`: r. 38.07 (1) is Form 38A's rule and word for word in the
  saved rules (still true; the quote is now the whole subrule).
- `scripts/verification/verifyOfficialForms.ts:92`: reads the index's form list (numbers and titles, unchanged).

**Shown (2 places).**

- `app/forms/guide/page.tsx:48` passes `entry.rules` to `app/forms/guide/FormGuideList.tsx:63`, which lists each quote
  under "What the rules say" (a closed section the person opens). The quotes are longer now (median 320 characters,
  longest 2,748; 784 quotes with the title links), all of them the regulation's own words.

**Not this fact (searched, different source).** `app/_components/NextStepPractical.tsx:312` and
`app/builder/_components/GuidedFormChat.tsx:561` show rule quotes from the step map's own pinpoints, not from this index.

**Given to the AI.** None: the index is not in any prompt (`git grep formRuleIndex` finds no route or prompt).

**Count:** 1 stored, 2 worked out (the builder and the guide's reader), 3 checking it, 2 shown, 0 given to the AI.

## How searched

- `git grep -n "formRuleIndex\|buildFormRuleIndex\|FormMention\|\.mentions" -- app src scripts components`: the builder,
  the guide, the three suites and `scripts/forms/fetchOfficialFormLinks.ts` (reads the form list only).
- `git grep -n "FORM_GUIDE\|formGuideEntry\|FormGuideEntry" -- app src components`: the guide page only.
- The words on screen: `git grep -n "What the rules say\|rule.quote" -- app components`: the guide, and the two step
  cards that read the step map's pinpoints instead.

## Owner

`scripts/forms/buildFormRuleIndex.ts` owns the quotes; `formRuleIndex.json` is its output; `formGuide.ts` is the one
reader that shows them.
