# Places: a plain explanation beside legal terms (F7, phase 1)

## The fact

What a legal term means, in plain words, beside the term wherever the site shows it. Owner, 17 Dec 2026, F7 approved: each
explanation is the opening of the term's glossary entry, word for word, with a link to the glossary, on the full phrase
only. "under disability" (Small Claims and Civil) and Family's "special party" in the rules' own definitions; "set aside":
"Cancelled by the court, as if it had not been made."; "child party": no explanation until a source defines it. Three
phases: 1. the shared piece, then rule quotes, the step card, form descriptions and the full answer; 2. page 2's lines and
the step titles; 3. the guides and the kind library pages. This PR is phase 1.

## Every place

Stored (the words, once): `src/lib/content-library/glossary/glossaryEntries.json`, each entry's `meaning` (its first
sentence is the explanation). Changed: "set aside", "disability" and "special party" open with the owner's approved
sentence; "disability" and "special party" cite the full definitions (O. Reg. 258/98 r. 1.02 (1), RCP r. 1.03 (1), FLR
r. 2 (1)).

Worked out (new, the one owner): `src/lib/content-library/glossary/termExplanations.ts`: the eleven phrases, which court
each belongs to, `termsIn(text, court)` and `courtOfSource(sourceId)`. The sentences themselves:
`src/lib/content-library/glossary/termExplanations.generated.json`, written from the glossary by
`scripts/content/buildTermExplanations.ts` (the glossary file is 450 KB, too big for the browser); `test:terms-explained`
fails when the two differ.

Shown (phase 1, every place, through `app/_components/TermsExplained.tsx`; explanations open below the text, never inside
a quote's marks):
- Rule quotes: `app/_components/NextStepPractical.tsx` Source (used 6 times there, 3 times in
  `app/_components/OwnClaimCard.tsx`, once in `app/builder/_flow/CourtOfficeChoice.tsx`) and its "The rule for this step"
  list (view.also); `app/builder/_components/StageAnswerPanel.tsx` QuotedRule (10 uses), the "not a bar" exceptions
  (deadline.notABar), the papers-arrived rule (arrival.claimRule) and the ways by post (arrival.postWays).
- The step card: `app/_components/NextStepPractical.tsx` Line (line.say, 11 uses); `app/builder/_components/StageAnswerPanel.tsx`
  the card's lead paragraph (shownLead), each deadline's statement (line.statement) and the deadline's qualifier.
- The full answer: `app/builder/_components/StageAnswerPanel.tsx` AnswerView (each section's text).
- Form descriptions: `app/forms/guide/FormGuideList.tsx` (each form's summary and its rule quotes; the court passed from
  `app/forms/guide/page.tsx`) and `app/forms/FormsWorkspace.tsx` (the form's guide summary, :1322).
- The link's words: `src/lib/case-system/copy/flowCopy.ts` TERM_GLOSSARY_LINK.
- The person's own words ("You wrote: ...") are never explained: they are the story, not the law.

Not in phase 1 (owner's phases 2 and 3): page 2's lines, the step titles, the guides, the kind library pages.

By line (18):

- `src/lib/content-library/glossary/glossaryEntries.json:1329` disability, `:3275` special party, `:5883` set aside (stored).
- `src/lib/content-library/glossary/termExplanations.ts:21` EXPLAINED_TERMS, `:49` termsIn, `:69` courtOfSource (worked out, the owner).
- `src/lib/case-system/copy/flowCopy.ts:456` TERM_GLOSSARY_LINK.
- `app/_components/NextStepPractical.tsx:33` Source's quote, `:42` Line, `:346` "The rule for this step".
- `app/builder/_components/StageAnswerPanel.tsx:292` QuotedRule, `:665` deadline statement, `:729` qualifier, `:749` not a bar,
  `:780` papers-arrived rule, `:792` ways by post, `:897` card lead, `:1035` AnswerView.
- `app/forms/guide/FormGuideList.tsx:64` summary, `:73` rule quotes; `app/forms/guide/page.tsx:108` the court.
- `app/forms/FormsWorkspace.tsx:1324` the guide summary.

## Owner

`termExplanations.ts` owns which phrase is explained and with what words; the glossary entry owns the words.

## How searched

- `grep -rn "<Source cite=\|<QuotedRule" app`: 20 uses in four files, two components.
- `grep -rn "guide.summary\|item.summary" app`: FormsWorkspace.tsx:1322, FormGuideList.tsx:58.
- `grep -n "function AnswerView\|function Line" app`: StageAnswerPanel.tsx:987, NextStepPractical.tsx:36.
- `grep -nE '\\.quote\\}' app/_components/NextStepPractical.tsx app/builder/_components/StageAnswerPanel.tsx`: four more rule
  quotes drawn outside Source/QuotedRule, found by the new check and wrapped.
- `grep -rln -i glossary app src`: the glossary page, guides, layout, CourtResourcesPanel (links only, unchanged).

