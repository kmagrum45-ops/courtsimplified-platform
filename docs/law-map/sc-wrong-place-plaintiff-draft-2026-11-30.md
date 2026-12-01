# DRAFT, needs the owner's review: "Filed in the wrong place", the next step for the person who started the case

Site owner, 30 Nov 2026: "draft the plaintiff-side next step from the official rule text (r. 6.01, from the saved e-Laws
source) as a separate 'needs review' PR. Show nothing until the owner approves."

**Nothing here reaches a screen.** No stage, card, answer or copy file reads this file. Once approved, the sentences go
into the stage's published answer (`src/lib/content-library/published/stageAnswers.published.json`,
`answer:both:filed-in-wrong-place`) for the side that started the case, through the checked-answer pipeline, each with
the quote below.

**Source:** Rules of the Small Claims Court, O. Reg. 258/98, saved from e-Laws
(`docs/sources/corpus/oreg-258-98-small-claims-rules.txt`; manifest id `oreg-258-98-small-claims-rules`, URL
https://www.ontario.ca/laws/docs/980258_e.doc, retrieved 2026-09-27, consolidation from October 14, 2025). The fee is
from O. Reg. 332/16, already quoted in `nextStepPractical.ts` (`sc-motion`). Every quote below was read in the saved
text on 30 Nov 2026.

## What the person who started the case reads today (after #591)

The published answer, with "A defendant who disputes the claim must still serve and file a Defence (Form 9A) within 20
days of being served." left out for them (#591, approved 30 Nov 2026):

> The defence can raise the place of trial. The court may also move a trial to another place, but only if the balance
> of convenience substantially favours it. A party can ask for this by motion, using a Notice of Motion and Supporting
> Affidavit (Form 15A). The fee to file a notice of motion served on another party is $127.

It never speaks to them as the one who started the case, and it says nothing of the one step the rules give a plaintiff
whose claim is undefended.

## Proposed "What to do next" for the person who started the case

Each sentence, then the words of the rule it rests on. Nothing in the sentence goes beyond the quote.

1. **"An action is tried in the place where it is commenced, but if the court is satisfied that the balance of
   convenience substantially favours holding the trial at another place, the court may order that it be tried there."**
   r. 6.01 (2): "An action shall be tried in the place where it is commenced, but if the court is satisfied that the
   balance of convenience substantially favours holding the trial at another place than those described in subrule
   (1), the court may order that the action be tried at that other place."

2. **"You can ask the court, by motion (a notice of motion and supporting affidavit, Form 15A), to hold the trial at a
   place other than those described in r. 6.01 (1). The court may order it if it is satisfied that the balance of
   convenience substantially favours that place."**
   r. 6.01 (2) (above); r. 15.01 (1): "A motion shall be made by a notice of motion and supporting affidavit (Form 15A)."

3. **"The fee to file a notice of motion served on another party is $127."**
   O. Reg. 332/16, s. 1 (2), para. 4: "On the filing of a notice of motion served on another party, a notice of motion
   without notice or a notice of motion for a consent order (except a notice of motion under the Wages Act), $127."
   (Unchanged from today's answer.)

4. **"If, when the action is called for trial, settlement conference or trial management conference, the judge finds
   that the place where you started the claim is not the proper place of trial, the court may order it tried in any
   other place where it could have been started under this rule."**
   r. 6.01 (3): "If, when an action is called for trial, settlement conference or trial management conference, the
   judge finds that the place where the action was commenced is not the proper place of trial, the court may order
   that the action be tried in any other place where it could have been commenced under this rule."

5. **"The places a claim could have been started are: the territorial division in which the cause of action arose; the
   territorial division in which the defendant, or any one of the defendants, resides or carries on business; or the
   court's place of sitting nearest to where the defendant, or any one of them, resides or carries on business."**
   r. 6.01 (1): "An action shall be commenced, (a) in the territorial division, (i) in which the cause of action arose,
   or (ii) in which the defendant or, if there are several defendants, in which any one of them resides or carries on
   business; or (b) at the court's place of sitting that is nearest to the place where the defendant or, if there are
   several defendants, where any one of them resides or carries on business."

6. **"If a defendant did not file a defence to all or part of the claim with the clerk within the prescribed time, you
   may discontinue your claim against that defendant by serving a notice of discontinued claim (Form 11.3A) on all
   defendants who were served with the claim, and filing it with proof of service. A claim may not be discontinued by
   or against a person under disability, except with leave of the court."**
   r. 11.3.01 (1): "A plaintiff may discontinue his or her claim against a defendant who fails to file a defence to all
   or part of the claim with the clerk within the prescribed time by, (a) serving a notice of discontinued claim (Form
   11.3A) on all defendants who were served with the claim; and (b) filing the notice with proof of service."
   r. 11.3.01 (2): "A claim may not be discontinued by or against a person under disability, except with leave of the
   court."

7. **"Discontinuing a claim is not a defence to a later action on the same matter, unless an order granting leave to
   discontinue says otherwise."**
   r. 11.3.02: "The discontinuance of a claim is not a defence to a subsequent action on the matter, unless an order
   granting leave to discontinue provides otherwise."

## What this draft does not say, and why

- It does not say the person should discontinue, move or keep the case, or how a judge will decide: the site never
  grades or predicts (CLAUDE.md s. 3). Each option is what the rules provide.
- It does not cover withdrawing a claim that a defendant has defended: the saved rules give discontinuance only for an
  undefended claim (r. 11.3.01 (1)); nothing else in the saved text was found, so nothing is said (s. 2a: gaps are said,
  not filled).
- Form 11.3A is named by r. 11.3.01 (1). Whether the step's form list should add it for the person who started the case
  is a separate change to the stage map (`nextStepPractical.ts` `both:filed-in-wrong-place`), also needing review.

## Second-agent review (30 Nov 2026)

A separate agent that did not write this draft read every quote against the saved text (all 7 word for word, lines
866-883, 1720-1734 and 2155-2156) and each sentence against its quote. Four sentences said more than their quote (1:
"stays where you started it"; 2: "only if" and a dropped "other than those described in subrule (1)"; 5: "the
territorial division" dropped; 6: "with the clerk" and r. 11.3.01 (2) dropped). Each was corrected to its words above.
Nothing predicts an outcome or tells the person which option to choose.

## A correction found while drafting (law map only, shows nothing)

`docs/law-map/small-claims.json` item `sc.motion.trial-place` (pinpoint r. 6.01(2)) also says "A judge who finds the
case was started in the wrong place may move it to a proper place." That is r. 6.01 (3), not (2). Corrected in this PR:
the item now says only what (2) says, and a new item `sc.motion.trial-place-judge` cites (3).
