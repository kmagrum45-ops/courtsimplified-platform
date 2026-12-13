# Places: fix/service-by-party-kind

Round of 10 Dec 2026, Part 3.3: "Other party: service lines only for the other party's kind (a person: no municipal corporation, corporation, person under disability or outside-Ontario lines; T1)."

**The fact:** which of a step's "how to serve" lines the card shows, by who is served: the other party's kind (person or company, from the parties record) and whether the case holds an address for them outside Ontario. The lines, their words and their quotes do not change; one line is split in two at its sentence break, with the same words and the same quote (below).

## Every place

Worked out (before: 1 place, by the story's words only; after: 1 owner for who is served, 1 filter):
- src/lib/content-library/nextStepPractical.ts:2902 `linesAbout`: keeps a line whose `about` regex the story's words match (only the municipal lines have one, :1016, :1128). The person, corporation, disability and outside-Ontario lines have none, so they showed for everyone (T1, suing a person: all of them).
- After: NEW `ServedParties` and `servedPartiesOf(file)` in src/lib/case-system/caseFile/otherParty.ts (the other party's one owner): the kinds of the other parties held, and whether an address the case holds for one is outside Ontario. Nothing held: null, and the card shows every line as before. A party whose kind is not known counts as either kind.
- `PlainLine` gains `servedIs?: "person" | "company" | "outside-ontario" | "under-disability"`, and `linesAbout` also drops a line whose `servedIs` the served parties do not have. The municipal lines are a company's too (a municipal corporation), so they also need a company among the parties as well as their words.
- Tagged (Small Claims, src/lib/content-library/nextStepPractical.ts:990-1040): r. 8.03 (7) registered mail to an individual's home and r. 8.02 (a) person: "person"; r. 8.02 (b) municipal and r. 8.02 (c) corporation: "company"; r. 8.05 outside Ontario: "outside-ontario". Civil (:1110-1137): r. 16.02 (1) (a) person: "person"; (b) and (c): "company". Family: no line is about a kind; unchanged.
- The r. 8.02 (a) and r. 16.02 (1) (a) lines are split at their full stop: "To serve a person personally, leave a copy with them." ("person") and "A person under disability, such as a minor, is served another way." ("under-disability"). Same words, same quote. The second shows only when nothing is known about the parties, until the case holds that a party is under 18 (Part 3.6).

Shown (3 places draw the service lines):
- app/builder/_components/StageAnswerPanel.tsx:614, :879 (the step card on page 2 and the case Overview): passes `servedPartiesOf(file)`.
- app/cases/[id]/forms/page.tsx (the Forms tab's card and its `practicalFor`): passes `servedPartiesOf(caseFile)`.
- app/_components/NextStepPractical.tsx:93: takes `served` and gives it to `practicalFor`.
- app/builder/_flow/ResultsBlocks.tsx:101 (the own claim's card): passes none. Form 10A is served on the plaintiff or on the someone else, not on "the other party" of the case: every line shows, as before.
- src/lib/content-library/nextStepPractical.ts:1505 `claimAfterNotice`'s municipal serving lines: unchanged (a notice to a municipality).

Given to the AI: none (no prompt reads the service lines).

Courts: Small Claims and Civil (the same code). Family has no kind lines.

## Owner

- Who is served: caseFile/otherParty.ts `servedPartiesOf` (over `otherPartyOf(file).list`).
- Which lines show: nextStepPractical.ts `linesAbout`.

## How searched

- `grep -n "about:" src/lib/content-library/nextStepPractical.ts`
- `grep -rn "SERVICE\[\|linesAbout(" src/lib/content-library/nextStepPractical.ts`
- `grep -rn "practicalFor(\|<NextStepPractical\b" app src`
- `grep -rn "partyIsMinor\|under 18" src/lib` (no reader of a minor party yet: Part 3.6)
- Also changed: docs/status/needs-review-wording.md (section 11, rows 62-65: the split lines, unchanged words) and SITE_MAP.md.
- Read: nextStepPractical.ts:87, :990-1140, :2895-2910, :3070-3180; otherParty.ts:42-120; parties.ts:33-45, :148-152.
