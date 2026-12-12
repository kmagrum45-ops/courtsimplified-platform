# Places: Form 17E and Form 13B on the Family conference steps

## The fact

Which conference form the next-step card offers, and when:

- **Form 17E** (trial management conference brief): FLR r. 17 (13) gives it in two situations only. Para. 3: a trial
  management conference in the Ontario Court of Justice. Para. 5: in the Superior Court of Justice or its Family Court,
  a case to which subrule (11) does not apply by virtue of subrule (11.2).
- **Form 13B** (net family property statement): FLR r. 13 (14) requires it before a settlement conference or trial,
  but only from a party to a property claim under Part I of the Family Law Act. Instead of 13B, (b) allows an affidavit
  that an earlier statement has not changed. The times are in r. 13 (14.0.1): (a) for a settlement conference, (b) for
  a trial.

What is wrong on main:

- `family:both:trial-management-conference-scheduled` offers 17E with no condition.
- `family:both:settlement-conference-scheduled` does not offer 13B at all.
- `family:both:trial-scheduled` offers 13B with no condition.

Owner, 12 Dec 2026: offer them in those situations only, and quote the rules.

The court level (Ontario Court of Justice or Superior Court) is not recorded anywhere for a Family case. The search is
in "How searched". So 17E cannot be offered or withheld by court level. Instead it is shown with paras. 3 and 5 beside
it, and the person reads which applies.

13B is tied to a claim the person's words can show (`familyClaimsIn(...).property`). It is folded under its rule when
the words name no property claim, the same way Form 13 and 35.1 already are. It is never removed.

## Every place

### Stored (the one owner)

- `src/lib/content-library/nextStepPractical.ts:1672` settlement conference forms `["17C", "17F", "13C"]`: 13B added.
- `src/lib/content-library/nextStepPractical.ts:1673` trial management conference forms `["17E", "17F"]`: 17E gets
  its condition.
- `src/lib/content-library/nextStepPractical.ts:1682` trial forms `["13B", "23"]`: 13B gets its condition (the trial
  timing, r. 13 (14.0.1) (b)).
- `src/lib/content-library/nextStepPractical.ts:1861` `FAMILY_FORM_NEEDS`, the one table of conditional Family forms:
  gains "13B" and "17E".
- `src/lib/content-library/nextStepPractical.ts:3040-3050`: where the condition goes beside the form, or the form is
  folded. Gains a step-specific condition, so 13B on the trial step carries the trial time and on the conference step
  the conference time.

### Shown (all read the view `practicalFor` builds; none builds its own form list)

- `app/_components/NextStepPractical.tsx:121-126`: the form's note beside it.
- `app/_components/NextStepPractical.tsx:133-142`: the folded forms "Only if the case has that kind of claim".
- The Forms tab catalogue's "For your step" tag reads `leadForms`. A folded form never leads; this is already asserted
  in `verifyNextStepPractical.ts:816`.

### Already right (not changed)

The stage map says the same thing in its deadlines, from the same rules:

- `src/lib/case-system/stage-map/familyStages.ts:1922`: the TMC documents sentence, OCJ 17E / Superior Court para. 4
  / exempt case 17E.
- `src/lib/case-system/stage-map/familyStages.ts:1936`: 13B by the conference day in a Part I property claim, or the
  affidavit.
- `src/lib/case-system/stage-map/familyStages.ts:3599`: the trial step's 13B line.
- `src/lib/content-library/nextSteps.ts:194` and `:228`: correct.
- Intake descriptions `intake/familyMatterTypes.ts:1604, 1788` and `intake/moreClaimTypes/family-2.ts:1807, 1903`:
  correct, with their own r. 13 (14) quotes.

### Found, not fixed

- `src/lib/case-system/familyFormRoutingEngine.ts:383` picks 17E for every TMC. It is another store of procedure.
  SITE_MAP.md:364 says it is stored on the case only, with no page found reading it. It goes to the cleanup audit
  table.

### Changed after the separate review (12 Dec 2026)

- Form 13C (`nextStepPractical.ts:1673`) is folded with 13B under r. 13 (14.2), (14.3). Before this, a parenting-only
  case was shown 13C while 13B was folded, which contradicted itself.
- The 17E sentence states the (11.2) test exactly. It also gives the para. 4 papers a Superior Court case needs instead
  (trial scheduling endorsement form, offer to settle, outline of opening statement), quoted from r. 17 (13) para. 4.
- The 13B sentences add the r. 13 (14.1) arbitration exception and "and is still true".

### Found, not fixed (after the review)

- 13B's fold reads the person's own words. A person sued whose words name only parenting sees 13B folded, even if the
  other side claims equalization. It is still shown under r. 13 (14), which binds "each party to a property claim".
  Nothing records the other side's claims (the same limit Form 13 has, `nextStepPractical.ts` r. 13 (1) (b) note).
- Two dead types carry a family court level and nothing imports them: `types/family-case.ts:18` and
  `types/procedure.ts:70`. They go to the cleanup audit.

## Owner

`STEP_PRACTICAL` and `FAMILY_FORM_NEEDS` in `src/lib/content-library/nextStepPractical.ts`. Every screen reads
`practicalFor(...)`.

## How searched

- `grep -rn '"17E"\|Form 17E\|"13B"\|Form 13B' app src`: 14 hits. Each is listed above; the 13B in citations.ts:1292
  and nextStepPractical.ts:1423 is Small Claims Form 13B (consent), another form.
- `grep -rn "FAMILY_FORM_NEEDS\|formsIfClaimed" src app`: the one fold mechanism and its one card.
- The court level: `grep -rn "familyCourtLevel\|courtLevel\|Ontario Court of Justice" src/lib`. There is no
  recorded court level for a Family case. `familyCourtOfficesFor` (nextStepPractical.ts:2092) lists every office in
  the city, with no level chosen.
- The routing engine's callers: `grep -rln familyFormRoutingEngine app src`, then SITE_MAP.md:364.
