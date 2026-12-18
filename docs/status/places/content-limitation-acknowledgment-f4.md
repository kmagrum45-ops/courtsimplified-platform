# Places: the limitation text's sexual-assault example, the "made to whom" sentence and s. 13 (8) (F4)

## The fact

The limitation text beside the two-year deadline (Limitations Act, 2002, s. 4, s. 13, s. 16 (1) (h)). Owner, 17 Dec 2026,
F4 approved:

- "For example, a claim based on a sexual assault has no limitation period." shows only for that kind; "This applies unless
  the Limitations Act, 2002 provides otherwise." stays for every kind.
- "It must be made to you or your agent." / Civil: "It must also have been made to you or your agent."; the full sentence
  with the official receiver or trustee shows when the story mentions a bankruptcy.
- ADD, for claims for a fixed sum of money (s. 13 (8)): "This counts even if they refuse, or do not promise, to pay."
- Everywhere the sentences appear (step map, Civil, the published answers), from one owner. Not s. 13 (2).

## Every place

Stored (the words):
- `src/lib/case-system/stage-map/civilStages.ts:1992` LIMITATION_QUALIFIER (Civil, "has no time limit" example),
  `:1995` LIMITATION_SUSPENSIONS and `:2009` LIMITATION_ADMISSION_RESTARTS_CLOCK (the admission sentences, two copies).
- `src/lib/case-system/stage-map/stageMap.ts:392, 486, 561, 656, 756, 925`: six Small Claims steps, each with its own copy
  of "This applies unless ... no limitation period." and its own copy of the four s. 13 rules.
- `src/lib/content-library/published/stageAnswers.published.json`: 10 "Your deadline" sections rendered from the step map
  (6 Small Claims, 4 Civil); the Civil `civil:before-filing:limitation-period-may-have-passed` "What to do next" ("It must
  also have been made to you, your agent, or an official receiver ..."); the Small Claims
  `before-filing:limitation-period-may-have-passed` "What to do next" ("... an admission must go to you, your agent or a
  bankruptcy trustee."). 12 "made to whom" sentences, 10 example sentences. The answers' source lists, generated from their verdicts: `src/lib/content-library/published/verdictSources.generated.json` (regenerated).

Worked out (new, the one owner): `src/lib/case-system/stage-map/limitationSentences.ts` holds every one of these sentences
once and `limitationSentencesFor(text, reader)` chooses them for the person: the example only for the assault kinds, the
full "made to whom" sentence only when the reading found a bankruptcy. The reader's two facts come from
`src/lib/case-system/caseFile/limitationReader.ts` (the kind: `caseFile.ts claimKindOf`; the bankruptcy: the checked AI
reading, `src/lib/case-system/caseFile/readingStated.ts` READ_FACTS.bankruptcy, through `readingAnswersOf`, never a story pattern: owner, 10 Dec 2026).

Shown (2 screens, one door): `app/api/case/stage-answer/route.ts` applies it to the answer's sections, the sentence rules and
the next-step card's deadlines before they leave the server; `app/builder/_components/StageAnswerPanel.tsx` sends the reader
(its `file`) with the request and shows what comes back (the card's passed-deadline qualifier at :724, the answer at
AnswerView). No other screen shows these sentences (`ownClaimStep.ts` shows the defendant's-claim deadline only).

The four other sentences naming a sexual assault (owner, 17 Dec 2026: same rule, same owner), held in
`limitationSentences.ts` SEXUAL_ASSAULT_OTHER_SENTENCES and shown, for every kind but the two assault kinds, as "Some claims
have no time limit at all (Limitations Act, 2002, s. 16).": "For example, there is no time limit for a claim based on a sexual
assault." (SC deciding whatsHappening, SC limitation whatHappensAfter, Civil notice whatHappensAfter), "Some claims have no
time limit at all, such as a claim based on a sexual assault." (Civil deciding and limitation whatHappensAfter), "This limit
does not cover claims with no limitation period, such as a case to enforce a court order or one based on a sexual assault."
(Civil claim-drafted-not-issued whatsHappening).

Sources (owner, 17 Dec 2026: every provision each sentence relies on): `scripts/content/buildVerdictSources.ts` places each
piece of a verdict's quote and lists every provision not already cited, for every published answer
(`src/lib/content-library/published/verdictSources.generated.json`: 130 provisions before, 791 now, 113 answers).

The s. 16 (1) (h.1) and (h.2) sentences (owner, 18 Dec 2026: same rule as the example, same owner): "There is also none for
other sexual misconduct if, at the time, the person was a minor." and the four sentences after it, held in
`limitationSentences.ts` SEXUAL_MISCONDUCT_AND_ASSAULT_SENTENCES and left out for every kind but the two assault kinds. Six
copies, each whole and in the same order, straight after the six sentences above (SC deciding whatsHappening, SC limitation
whatHappensAfter, Civil claim-drafted-not-issued whatsHappening, Civil notice, deciding and limitation whatHappensAfter).
`app/api/case/stage-answer/route.ts` now also drops a sentence rule whose sentence was left out, so no empty rule box shows.

## Owner

`stage-map/limitationSentences.ts` owns the sentences and the choice; the step map and the published answers hold the full
text once; the stage-answer route is the one place the choice is applied.

## How searched

- `grep -rn "official receiver or trustee under the Bankruptcy\|sexual assault has no limitation period" src app scripts`:
  civilStages.ts, stageMap.ts, stageAnswers.published.json only.
- `grep -rn "It must also have been made\|has no time limit\|bankruptcy trustee" src app`: the Civil variants above.
- A node scan of every published block's four sections for sentences naming an admission, a receiver, a fixed sum or a
  sexual assault (all listed above).
- `grep -rn "\.qualifier\b\|renderDeadlineSection(" src app`: the route, StageAnswerPanel.tsx:722, stageRules.ts,
  ownClaimStep.ts (not the limitation deadline).
- `grep -rhn -o 'id: "[a-z0-9-]*\(assault\|battery\)[a-z0-9-]*"' src/lib/case-system/intake`: the two assault kinds; no
  kind is for sexual assault alone, so the example shows for these two (the kinds a sexual-assault claim is sorted into).
