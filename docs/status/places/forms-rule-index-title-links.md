# Places list: every title link in the rule index, and the forms guide shows at most three quotes (Lane B, 11 Dec 2026)

## The fact

For each official form, the rule provisions linked to it (`formRuleIndex.json`, `mentions`): by number (up to three, as
before) and by title. The owner's decision of 11 Dec 2026, reviewing report 6: the index keeps EVERY title link that
passes the three checks (the quote holds the form's title words, does not name the form's number, and an earlier
subrule of the same rule names the number), not capped; only the DISPLAY is limited: the forms guide shows at most three
quotes per form, number links first, then title links. Any title link doubted on a read-through is left out, with the
reason.

Of the 357 links that pass the three checks, the index keeps 277 and leaves out 80, each with its reason in
`formRuleIndex.json` `titleLinksLeftOut`:

- the title words are only part of another form's longer title in that quote ("consent motion to change" holds
  "motion to change"): 17;
- the same rule names another form whose title is the very same words (Civil 14A, 14B and 14D "statement of claim" in
  r. 14.03; Family 29A and 29B "notice of garnishment" in r. 29): 59;
- left out on the read-through: Civil 14B in r. 64.03 (12), (18) and 64.04 (9) ("statement of claim" there names the
  pleading in a foreclosure or sale action), and Civil 14E in r. 14.05 (3) (clause (g)'s "a notice of application" is any
  of five forms): 4.

## Every place

**Stored (1 place, generated, never edited by hand).**

- src/lib/content-library/forms/formRuleIndex.json: `forms[court][].mentions` (every link) and `titleLinksLeftOut` (new),
  rebuilt by `node --import tsx scripts/forms/buildFormRuleIndex.ts`.

**Worked out (2 places).**

- scripts/forms/buildFormRuleIndex.ts `namedByTitle`: the title links, with the two automatic exclusions and
  `DOUBTED_TITLE_LINKS` (the read-through); `withNameLinks` (the cap) is deleted.
- src/lib/content-library/forms/formGuide.ts:143 `rules`: now `shownRules(form.mentions)`, at most `GUIDE_QUOTES` (3)
  quotes, number links first, then title links. This is the one place the display limit lives.

**Shown (1 place).**

- app/forms/guide/page.tsx:48 passes `entry.rules` to app/forms/guide/FormGuideList.tsx:63, which lists each quote under
  "What the rules say". No change there: it still gets at most three quotes a form.

**Checked (1 suite).**

- scripts/verification/verifyFormExplanations.ts: every link in the index (not only the three shown) is in the
  regulation word for word, whole, and names its form by number or by title; a title link also holds only if its words
  are not only part of another form's longer title in the quote and the rule names no other form with the same title;
  every left-out link has a reason, is not in the index, and passes the three checks (so it is a real link left out);
  the guide shows at most three quotes, number links first; each explanation uses only numbers in the quotes shown.

**Not this fact (searched, different source).** app/forms/FormsWorkspace.tsx:1359 links to the guide ("What the rules
say about this form"), showing no quote; src/components/case-workspace/VerifiedServingPanel.tsx:129 and
app/builder/_components/StageAnswerPanel.tsx:258 and app/builder/_components/GuidedFormChat.tsx:561 show the stage map's
own citations; scripts/verification/verifyLegalChanges20261121.ts:197 reads the rules-only pages.

**Given to the AI.** None: the index is in no prompt.

**Count:** 1 stored, 2 worked out, 1 shown, 1 suite, 0 given to the AI.

## How searched

- `git grep -n "formRuleIndex\|buildFormRuleIndex\|FormMention\|\.mentions" -- app src scripts components`.
- `git grep -n "\.rules\b" -- app src components scripts/verification`: every reader of a `rules` list, sorted into the
  guide (above) and the stage map's citations (not this fact).
- The words on screen: `git grep -n "What the rules say" -- app src components`.

## Owner

scripts/forms/buildFormRuleIndex.ts owns the links; formRuleIndex.json is its output; src/lib/content-library/forms/formGuide.ts
owns how many the guide shows.
