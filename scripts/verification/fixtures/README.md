# The three whole-case fixtures: why they ask six questions, not eight

Note of 2026-12-08 (site owner's note of that day, item 1; CLAUDE.md s. 7). The three fixture stories
(`unpaidInvoiceClean`, `unpaidInvoiceGap`, `overLimitContract`, each `*.fixture.ts`) are protected and unchanged.

Until 2026-10-20 each fixture's intake asked eight questions after the opening story. Since then it asks six:
when it happened, your role, the kind of dispute, the amount, whether a claim is filed, and what you want the
court to order. Two questions dropped out, both by deliberate changes:

1. **`sc-safety-check`: dd7fedc0 (#269, 2026-10-11).** On the site owner's direction of 2026-10-10, the safety
   question is asked only when the person's words suggest danger (`questionBank.ts`, `appliesWhen:
   safetyConcernMentioned` truthy; set in `orchestrateIntakeTurn.ts` when the safety pass says distress or
   `storySuggestsDanger` matches). None of the three stories has danger words, so it is rightly not asked. The
   safety pass itself still reads every turn's text and halts on immediate danger.

2. **`sc-evidence-available`: 3019be3e (#463, 2026-10-20).** The intake asks only its first set of questions
   (`orchestrateIntakeTurn.ts` calls `selectQuestions` with `purpose: "initial"`; `selectQuestions.ts`
   `initialQuestion`), and evidence is not in it: it is asked later. So the analysis input's `evidence` is `""`
   in all three runs. That is missing input, not a finding about any case.

Where this was written down before: #463 added a "2026-10-18 — initial-intake stopping-rule verification" section
to each `*.expected.md`, but left the question list in `unpaidInvoiceClean.expected.md` s. 3 at eight. It also
recorded the change in `docs/INTAKE_RECONCILIATION_REPORT.md` (line 28: "six essential questions plus the opening
story, with optional evidence/research deferred"). That report did reach `main` with #463, was moved to
`docs/archive/` by 5fff53ac (#656) and deleted with the archive by 19ec279d (#657, 2026-12-05), so it is no longer
on `main`; `git show 5fff53ac:docs/archive/INTAKE_RECONCILIATION_REPORT.md` still reads it. #463 also kept its
generated `*.actual.md` out of the repository, so the committed actuals stayed at the 2026-09-29 run (nine turns)
until this note's PR replaced them with the paid run named in it.

The proof is a paid fixture run (`courtsimplified-story-review.yml`, which runs `npm run test:fixtures`), not a
reading of the code.
