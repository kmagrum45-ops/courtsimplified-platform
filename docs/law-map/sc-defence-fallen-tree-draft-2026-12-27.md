# The person being sued over a tree or branch that came down (item 8, 27 Dec 2026): approved, shipped as "needs review"

**Approved by the owner on 27 Dec 2026** ("Item 8: yes. Add the defendant view ..., map it, keep its three procedural
notes (quoted rules; the dates still come from the deadline map). Remove Forestry Act s. 10(3) ... Lands as "needs
review""). It ships as `sc-defence-sued-over-a-fallen-tree` in src/lib/case-system/intake/moreClaimTypes/sc-defendant-side-2.ts,
with its records in docs/sources/catalogue-verification/sc-defendant-side-2.json, mapped from `sc-claim-neighbours-tree-fell`
in defendantViews.json; wording rows 235-241 of docs/status/needs-review-wording.md. **Forestry Act s. 10 (3) is left
out** (row 12 below keeps the record of what was drafted). **Row 1's burden sentence is replaced** by the one every
defendant kind in the same file already uses, from the same Superior Court page ("in every civil case the plaintiff has
the burden of proof ..."): the draft's sentence says "lawsuit", a word the site never shows in Small Claims
(test:court-terms). Below is the draft as the owner approved it.

## What is missing, and what is asked

- The person **suing** over a neighbour's tree already has a sourced kind: `sc-claim-neighbours-tree-fell`
  (src/lib/case-system/intake/moreClaimTypes/sc-property-damage-1.ts, on main since 8cefe6baf). An earlier note of mine said
  the kind was missing; that was wrong.
- The person **being sued** has none: defendantViews.json lists the kind under `hiddenForDefendant`, so live case B
  (Daniel, sued by his neighbour) got the generic "served with a claim" view, `sc-defence-served-and-confused`.
- The draft below is that view: `sc-defence-sued-over-a-fallen-tree`, **"Being sued over a tree or branch from your land
  that came down"** (short name to be approved with the kind names). Three parts, six considerations, three procedural
  notes; 27 law-stating sentences, 28 quoted passages.

**Decisions for the owner:**
1. Yes or no to adding a defendant view with new wording. roleView.ts and test:defendant-view say a defendant view is
   "an existing, sourced kind ... No new wording" (site owner, 13 Nov 2026), so this needs your yes. If yes, it lands as
   "needs review".
2. The kind's name and short name.
3. Its three procedural notes state the 20 days, the two years and the Line Fences Act's 48 hours in quotes. CLAUDE.md
   s. 2a says deadlines come from the stage map; the existing defendant kinds quote the same rules. Keep them, or drop
   them and leave the deadlines to the map.

## The second check (a separate agent, 27 Dec 2026)

- Word for word: 28 of 28 quoted passages. Pinpoints right: 29 of 29. In force: 29 of 29. No law-stating sentence without
  a source; no sentence that grades a case or predicts an outcome.
- Fixed after the check: the Line Fences note quoted s. 22 (1), (2), (4) and (5) but skipped **s. 22 (3)**, which lets
  the neighbour recover the cost of repairing the fence (without it, s. 22 (2)'s "may retain the tree to remunerate" read
  as if keeping the tree is all the neighbour gets). s. 22 (3) is now quoted (line-fences-act.txt lines 799-802), and the
  pinpoint reads "s. 22(1), (2), (3), (4), (5); s. 26".
- Noted, not changed: the Negligence Act s. 1 quote stops before the contribution and indemnity clause (it does not
  misstate what is quoted); Forestry Act s. 10 (3) is an offence and bears little on a person sued over a fallen tree; the
  burden sentence comes from the Superior Court's "Steps to a Civil Case" guide, as the existing entries' does.

## Sources, sentence by sentence

Draft id: `sc-defence-sued-over-a-fallen-tree`. Read on 2026-12-27 from the repo copy `wt-28`
(commit 48d2908e0).

**First, a correction to the brief.** `sc-claim-neighbours-tree-fell` already has a ClaimType
entry. It is in `src/lib/case-system/intake/moreClaimTypes/sc-property-damage-1.ts` (line 169,
`TYPES_SC_PROPERTY_DAMAGE_1`, gathered by `moreClaimTypes/index.ts` into `CLAIM_TYPES`). It has
been on `origin/main` since 8cefe6baf (2026-10-07) and has verification records in
`docs/sources/catalogue-verification/sc-property-damage-1.json`. It is written for the person
suing, as a negligence claim (Mustapha para. 3, Ryan para. 28, Clements paras. 8-9, Negligence Act,
Forestry Act s. 10, Line Fences Act s. 22, Limitations Act).

What is actually missing is the other side. `defendantViews.json` lists the kind under
`hiddenForDefendant`, so `roleView.ts kindForSide` sends a person being sued to
`genericServedView` = `sc-defence-served-and-confused`. That is the generic "served with a claim"
checklist the live case got. Its considerations get the kind's own three added
(`considerationsForSide`). The fix is a defendant-side kind plus a `mapped` line. draft.ts is that
kind. The person suing's entry was not redrafted.

## How the quotes were checked

Every passage inside quotation marks in draft.ts was checked against the saved file by
`scratchpad/item8-check/checkQuotes.mjs`. Before matching, the script makes these changes to both
sides: whitespace collapsed, a word hyphenated across a line break joined, lone page-number lines
removed, curly quotes made straight, the em dash written as `--`, a bracketed first letter `[t]`
treated as `t`, and case ignored. **Result: 28 of 28 quoted passages found word for word.** A
negative test (changing "objectively" to "objectivly", and "forty-eight" to "48") failed both, as it
should. Typecheck: draft.ts compiled against `wt-28`'s `ClaimType` with `tsc` (exit 0). A deliberate
error was reported, so the check was really running.

Short names used for the files below:
- MUSTAPHA = `docs/sources/decisions/mustapha-v-culligan-2008-SCC-27.english.txt` (text of `docs/sources/mustapha-v-culligan-2008-SCC-27.pdf`; README: canlii.org, downloaded 2026-09-09). Judgment of the Court.
- RYAN = `docs/sources/decisions/ryan-v-victoria-city-1999-1-SCR-201.english.txt` (README: decisions.scc-csc.ca id=1679, 2026-09-11). "The judgment of the Court was delivered by" (line 342).
- CLEMENTS = `docs/sources/decisions/clements-v-clements-2012-SCC-32.english.txt` (README: decisions.scc-csc.ca id=9992, 2026-09-11). Majority judgment: McLachlin C.J. with Deschamps, Fish, Abella, Cromwell, Moldaver and Karakatsanis JJ. (lines 176-178). LeBel and Rothstein JJ. dissented.
- RULES = `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`. Manifest url https://www.ontario.ca/laws/docs/980258_e.doc; consolidation from October 14, 2025.
- NEG = `docs/sources/corpus/negligence-act.txt` (url .../elaws_statutes_90n01_e.doc; consolidation from January 1, 2004).
- FOR = `docs/sources/corpus/forestry-act.txt` (url .../90f26_e.doc; consolidation from December 15, 2009).
- LFA = `docs/sources/corpus/line-fences-act.txt` (url .../90l17_e.doc; consolidation from June 6, 2024).
- LIM = `docs/sources/corpus/limitations-act-2002.txt` (url .../02l24_e.doc; consolidation from December 4, 2024).
- REPLY = `docs/sources/corpus/guide-replying-to-a-claim.txt` (url https://www.ontario.ca/document/guide-procedures-small-claims-court/replying-claim).
- STEPS = `docs/sources/corpus/scj-steps-to-a-civil-case.txt` (url https://www.ontariocourts.ca/scj/.../steps-to-civil-case/).

## Law-stating sentences

| # | Where in draft.ts | Sentence (as drafted; the quoted part is the source's own words) | Exact words it rests on | File | Pinpoint |
|---|---|---|---|---|---|
| 1 | element `care-with-the-tree-tf` (TF_BURDEN) | The guide says: "It is the responsibility of the person bringing the lawsuit to prove on a balance of probabilities (more than 50%) all the elements of their case." | "It is the responsibility of the person bringing the lawsuit to prove on a balance of probabilities (more than 50%) all the elements of their case." | STEPS | line 606 |
| 2 | same (TF_NEGLIGENCE_TEST) | Mustapha: "A successful action in negligence requires that the plaintiff demonstrate (1) that the defendant owed him a duty of care; (2) ... breached the standard of care; (3) that the plaintiff sustained damage; and (4) that the damage was caused, in fact and in law, by the defendant's breach" (para. 3). | the same words, in full | MUSTAPHA | para. [3], lines 151-156 |
| 3 | same (TF_NEGLIGENCE_TEST) | Ryan: "Conduct is negligent if it creates an objectively unreasonable risk of harm. To avoid liability, a person must exercise the standard of care that would be expected of an ordinary, reasonable and prudent person in the same circumstances" (para. 28). | the same words | RYAN | para. 28, lines 927-931 (para. number on line 926) |
| 4 | element `fall-caused-the-damage-tf` (TF_CAUSATION) | Clements: "The test for showing causation is the 'but for' test. The plaintiff must show on a balance of probabilities that 'but for' the defendant's negligent act, the injury would not have occurred" (para. 8). | "The test for showing causation is the “but for” test. The plaintiff must show on a balance of probabilities that “but for” the defendant’s negligent act, the injury would not have occurred." | CLEMENTS | para. [8], lines 302-305 |
| 5 | same | "The 'but for' causation test must be applied in a robust common sense fashion" (para. 9). | "The “but for” causation test must be applied in a robust common sense fashion." | CLEMENTS | para. [9], lines 315-316 |
| 6 | element `amount-claimed-tf` (TF_CLAIM_AMOUNT) | Under r. 7.01(2), the claim shall contain "[t]he amount of the claim and the relief requested", and "[i]f the plaintiff's claim is based in whole or in part on a document, a copy of the document shall be attached to each copy of the claim, unless it is unavailable, in which case the claim shall state the reason why the document is not attached." | "(2) The following requirements apply to the claim: 1. It shall contain the following information ... iii. The amount of the claim and the relief requested." and "2. If the plaintiff's claim is based in whole or in part on a document, a copy of the document shall be attached to each copy of the claim, unless it is unavailable, in which case the claim shall state the reason why the document is not attached." | RULES | r. 7.01(2), para. 1 iii and para. 2 (lines 904-923) |
| 7 | consideration `dispute-the-claim-tf` (TF_DEFENCE) | Under r. 9.01, "[a] defendant who wishes to dispute a plaintiff's claim shall, within 20 days of being served with the claim, (a) serve on every other party a defence (Form 9A); and (b) file the defence, with proof of service, with the clerk." | the same words | RULES | r. 9.01 (lines 1326-1330) |
| 8 | same | Under r. 9.02(1), the defence shall contain "[t]he reasons why the defendant disputes the plaintiff's claim, expressed in concise non-technical language with a reasonable amount of detail", and "[i]f the defence is based in whole or in part on a document, a copy ... shall state the reason why the document is not attached." | r. 9.02(1) para. 1 i and para. 2, the same words | RULES | r. 9.02(1), para. 1 i, para. 2 (lines 1333-1346) |
| 9 | consideration `what-reasonable-care-means-tf` (TF_REASONABLE_MEASURE) | Ryan: "The measure of what is reasonable depends on the facts of each case, including the likelihood of a known or foreseeable harm, the gravity of that harm, and the burden or cost which would be incurred to prevent the injury. In addition, one may look to external indicators of reasonable conduct, such as custom, industry practice, and statutory or regulatory standards" (para. 28). | the same words (the source has a page number "222" inside the sentence, and "exter-nal" split across a line) | RYAN | para. 28, lines 931-942 |
| 10 | consideration `not-caused-by-lack-of-care-tf` (TF_NECESSARY_CAUSE) | Clements: "Inherent in the phrase 'but for' is the requirement that the defendant's negligence was necessary to bring about the injury -- in other words that the injury would not have occurred without the defendant's negligence. This is a factual inquiry. If the plaintiff does not establish this on a balance of probabilities, having regard to all the evidence, her action against the defendant fails" (para. 8). | the same words (the source has an em dash where the draft has `--`) | CLEMENTS | para. [8], lines 305-313 |
| 11 | consideration `boundary-tree-tf` (TF_BOUNDARY_TREE) | Under s. 10(2), "[e]very tree whose trunk is growing on the boundary between adjoining lands is the common property of the owners of the adjoining lands." | the same words | FOR | s. 10(2), lines 180-182 |
| 12 | same | Under s. 10(3), "[e]very person who injures or destroys a tree growing on the boundary between adjoining lands without the consent of the land owners is guilty of an offence under this Act." | the same words | FOR | s. 10(3), lines 185-187 |
| 13 | consideration `shared-fault-tf` (TF_SHARED_FAULT) | Under s. 1, "[w]here damages have been caused or contributed to by the fault or neglect of two or more persons, the court shall determine the degree in which each of such persons is at fault or negligent, and, where two or more persons are found at fault or negligent, they are jointly and severally liable to the person suffering loss or damage for such fault or negligence". | the same words. The quote stops before ", but as between themselves ... contribution and indemnify". | NEG | s. 1, lines 13-17 |
| 14 | same | Under s. 3, "[i]n any action for damages that is founded upon the fault or negligence of the defendant if fault or negligence is found on the part of the plaintiff that contributed to the damages, the court shall apportion the damages in proportion to the degree of fault or negligence found against the parties respectively." | the same words | NEG | s. 3, lines 35-39 |
| 15 | consideration `claim-against-someone-else-tf` (TF_SOMEONE_ELSE) | Under s. 5, "[w]herever it appears that a person not already a party to an action is or may be wholly or partly responsible for the damages claimed, such person may be added as a party defendant to the action upon such terms as are considered just or may be made a third party to the action in the manner prescribed by the rules of court for adding third parties." | the same words | NEG | s. 5, lines 47-51 |
| 16 | same | Under r. 10.01(1), a defendant may make a claim "against any other person, (i) arising out of the transaction or occurrence relied upon by the plaintiff, or (ii) related to the plaintiff's claim". | "(b) against any other person, (i) arising out of the transaction or occurrence relied upon by the plaintiff, or (ii) related to the plaintiff's claim" | RULES | r. 10.01(1)(b), lines 1420-1425 |
| 17 | same | Under r. 10.01(2), "[t]he defendant's claim shall be in Form 10A and may be issued, (a) within 20 days after the day on which the defence is filed; or (b) after the time described in clause (a) but before trial or default judgment, with leave of the court." | the same words | RULES | r. 10.01(2), lines 1428-1431 |
| 18 | procedural note 0 (TF_IGNORE_NOTE) | "If you ignore the claim it will be assumed that you admit to the truth of what is claimed against you. The plaintiff can then get a judgment against you, with no further notice to you, just as if there had been a trial." | the same words | REPLY | "What happens if you ignore the claim", line 29 |
| 19 | same | "You have 20 calendar days from the date you were served with the claim to file your defence. After 20 days, the plaintiff can have you noted in default." | the same words | REPLY | line 42 |
| 20 | procedural note 1 (TF_LINE_FENCE_NOTE) | Under s. 22(1), "[i]f any tree is thrown down by accident or otherwise so as to cause damage to a line fence, the owner or occupant of the land on which the tree stood shall immediately remove the tree and repair the fence." | the same words | LFA | s. 22(1), lines 786-788 |
| 21 | same | Under s. 22(2), "[o]n the neglect or refusal of the owner or occupant ... for forty-eight hours after notice in writing to remove the tree, the adjoining land-owner may remove it ... and may retain the tree to remunerate the adjoining land-owner for such removal." | the same words, in full | LFA | s. 22(2), lines 792-797 |
| 21a | same (added after the second check) | Under s. 22(3), "[a] person who repairs a fence under subsection (2) may recover the costs of the work in the same manner as an owner under subsection 11 (3) may recover the value of work done by that owner." | the same words | LFA | s. 22(3), lines 799-802 |
| 22 | same | Under s. 22(4), "[f]or the purpose of such removal, the owner of the tree may enter into and upon the adjoining land doing no unnecessary spoil or waste." | the same words | LFA | s. 22(4), lines 806-807 |
| 23 | same | Under s. 22(5), "[a]ll questions arising under this section shall be adjusted by three fence-viewers of the municipality, the decision of any two of whom is binding upon the parties." | the same words | LFA | s. 22(5), lines 811-813 |
| 24 | same | Under s. 26, "[t]his Act, except section 20, does not apply to land in an area that is subject to a by-law passed under subsection 98 (1) of the Municipal Act, 2001 or subsection 109 (1) of the City of Toronto Act, 2006, as the case may be." | the same words | LFA | s. 26, lines 890-893 |
| 25 | procedural note 2 (TF_LIMITATION_NOTE) | Under s. 4, "[u]nless this Act provides otherwise, a proceeding shall not be commenced in respect of a claim after the second anniversary of the day on which the claim was discovered." | the same words | LIM | s. 4, lines 110-112 |
| 26 | same, not a quote | "Section 5(1) sets out when a claim is discovered" | "5 (1) A claim is discovered on the earlier of," | LIM | s. 5(1), line 115 |
| 27 | same | Under s. 5(2), "[a] person with a claim shall be presumed to have known of the matters referred to in clause (1) (a) on the day the act or omission on which the claim is based took place, unless the contrary is proved." | the same words | LIM | s. 5(2), lines 131-134 |

There are **27 rows of law-stating sentences.** Rows 6 and 8 each hold two quoted passages, so
the 26 quoted rows make up the **28 quoted passages checked by script**. Row 26 is the one
unquoted pointer.

Headings that sum up a quoted body (no law of their own beyond that body):
- "The person suing has to show the tree was not looked after with reasonable care": rows 1-3.
- "The person suing has to show what caused the damage": rows 4-5.
- "What reasonable care depends on": row 9.
- "The damage has to come from a lack of care": row 10 ("the defendant's negligence was necessary to bring about the injury").
- "More than one person may share the fault": rows 13-14.
- "Someone else may be responsible": row 15 ("is or may be wholly or partly responsible for the damages claimed").

Not law (framing, or practical guidance in plain words): "This checklist is for a claim in
negligence." (a statement about the checklist, worded as the person suing's entry words it); every
"This part of the checklist is about ..." and "This topic is about ..." sentence; every
`whenThisComesUp`; every evidence `why` and example; `broughtBy`; `signals`.

## Unconfirmed, left out

- **"Act of God", or an unforeseeable storm as a defence.** Nothing saved under docs/sources states
  it. A search of every .txt there for "act of God" found it only in the Employment Insurance
  Regulations and the Ontario New Home Warranties Plan Act, and neither is relevant. The draft
  mentions the wind only as something a Defence's reasons may say (practical lane) and as weather
  evidence. The rule it rests on is Clements para. 8 (the negligence must be necessary to bring
  about the injury).
- **Whether a tree owner has a duty to inspect, how often, or what an arborist's clean report
  proves.** Not stated in any saved source. Ryan para. 28's "external indicators of reasonable
  conduct, such as custom, industry practice" is the closest, and it is quoted as written, with
  nothing applied to arborists.
- **Remoteness (Mustapha paras. 12-13, "real risk" / reasonable foreseeability).** It is saved, but
  it is about whether the type of harm is too remote. It does not decide whether a storm excuses
  the fall, and using it here would present it as a rule for that. Left out.
- **Private nuisance for a falling tree (Antrim paras. 18-19, 23).** Antrim is saved, and para. 23
  says nuisance "may include not only actual physical damage to land". But the person suing's kind
  is written as negligence only, and this view answers that kind. Adding nuisance would mean
  changing the person suing's verified entry first. Not done.
- **A neighbour's right to cut back branches over the line.** Not saved (the same gap is recorded
  in gaps-2.ts and sc-neighbours-2.ts).
- **A civil money claim for injuring a boundary tree.** SOURCING_NOTES ("Two neighbour claim types
  that the statutes do not support") says Forestry Act s. 10 creates no civil right to money. The
  draft quotes s. 10(2), (3) only, as the person suing's entry does.
- **The settlement conference within 90 days (REPLY line 103).** It is saved, but it is procedure,
  and procedure comes from the stage map (CLAUDE.md s. 2a). Left out of this entry.

## docs/sources files read

- docs/SOURCING_NOTES.md (opening part; "Cutting judgments into citable passages"; "Reading SCC decisions for the civil library"; "Two neighbour claim types that the statutes do not support"; "General negligence elements"; "Negative findings")
- docs/sources/README.md (lines 1-460: the Mustapha, Clements and Ryan entries)
- docs/sources/decisions/mustapha-v-culligan-2008-SCC-27.english.txt (paras. 3, 11-13)
- docs/sources/decisions/ryan-v-victoria-city-1999-1-SCR-201.english.txt (paras. 26-30; authorship line 342)
- docs/sources/decisions/clements-v-clements-2012-SCC-32.english.txt (paras. 8-10, 55; authorship lines 57, 176-178)
- docs/sources/corpus/negligence-act.txt (ss. 1-6)
- docs/sources/corpus/forestry-act.txt (s. 10)
- docs/sources/corpus/line-fences-act.txt (ss. 22, 22.1, 26)
- docs/sources/corpus/limitations-act-2002.txt (ss. 3-5)
- docs/sources/corpus/oreg-258-98-small-claims-rules.txt (rr. 7.01, 8.09-8.10, 9.01-9.03, 10.01)
- docs/sources/corpus/guide-replying-to-a-claim.txt (lines 28-42, 103-130)
- docs/sources/corpus/scj-steps-to-a-civil-case.txt (lines 570, 606, 888, 950)
- docs/sources/corpus/manifest.json (url and consolidation for the corpus files above)
- docs/sources/catalogue-verification/sc-property-damage-1.json (record format; the person suing's tree-fell records)
- Searched, not used: every docs/sources .txt for "act of God", "windstorm", "fallen tree", "tree fell".

## To wire it in (not done; the repo copy was read only)

1. Paste the constants and the entry into a defendant-side batch, for example
   `moreClaimTypes/sc-defendant-side-2.ts`, and add it to that file's array.
2. `defendantViews.json`: add `"sc-claim-neighbours-tree-fell": "sc-defence-sued-over-a-fallen-tree"`
   to `mapped` and remove the id from `hiddenForDefendant` (`test:defendant-view` fails if it is in
   both).
3. `declaredProfiles.ts`: add `d("defendant-side", "sc-defence-sued-over-a-fallen-tree", "Being sued over a tree or branch from your land that came down")`.
   `kindNames.ts`: add parts and a short name (both need the owner's approval under the
   kind-names decisions). `plan.json`: add the id.
4. `applicability/stagePast.ts`: add `[note("sc-defence-sued-over-a-fallen-tree", 0)]: BEFORE_DEFENCE`
   (the "if you ignore the claim" note), as every other defendant kind does. Check
   `results/deadlineLines.ts` for the limitation note and the Line Fences 48 hours, and regenerate
   `catalogueConditions.generated.ts`.
5. Add verification records (one per element, consideration and note) to
   `docs/sources/catalogue-verification/<batch>.json`, using the quotes above, so
   `test:catalogue-verified` passes. Then `npm run docs:site-map` if a shared piece is touched.
6. **Owner decision needed:** roleView.ts and test:defendant-view say a defendant view is "an
   existing, sourced kind ... No new wording" (site owner, 13 Nov 2026). This is a new kind with new
   wording, so it needs the owner's yes, and it lands as "needs review".


## The draft entry (TypeScript, as it would be added)

```ts
/**
 * DRAFT, 2026-12-27 -- not yet in the library. The view for the person BEING SUED over a tree or
 * branch from their land that came down (sc-claim-neighbours-tree-fell is the person suing's kind,
 * already written in sc-property-damage-1.ts; defendantViews.json lists it as "hiddenForDefendant",
 * so a person being sued sees the generic served view sc-defence-served-and-confused).
 *
 * Written in the style of sc-defendant-side-2.ts: "plaintiffElements" here are what the person suing
 * has to show; "defendantConsiderations" are the rules the person being sued can point to; "you" is
 * the person being sued. Every legal sentence quotes, word for word, text saved under docs/sources/
 * (the record of each quote is item8/sources.md). Assumes the file it is pasted into already has
 * `import type { ClaimType } from "../claimTypes";` (every moreClaimTypes file does). Constants carry
 * a TF_ prefix so they do not clash with a file's own BURDEN, DEFENCE, LIMITATION_NOTE and so on.
 *
 * Not stated, because nothing saved states it: an "act of God" or unforeseeable-storm defence; any
 * duty to inspect a tree, or how often; private nuisance for a falling tree (Antrim is saved, but the
 * person suing's kind is written as negligence only, and this view answers that kind).
 */

const TF_VERIFIED = "2026-12-27";

const TF_STEPS =
  "https://www.ontariocourts.ca/scj/guides-and-service-resources/guide-to-representing-yourself/civil-resources-to-help-self-represented-litigants/steps-to-civil-case/";
const TF_REPLY = "https://www.ontario.ca/document/guide-procedures-small-claims-court/replying-claim";
const TF_RULES = "https://www.ontario.ca/laws/docs/980258_e.doc";
const TF_RULES_CP = "2025-10-14";
const TF_LIMITATIONS = "https://www.ontario.ca/laws/docs/02l24_e.doc";
const TF_LIMITATIONS_CP = "2024-12-04";
const TF_NEGLIGENCE_ACT = "https://www.ontario.ca/laws/docs/elaws_statutes_90n01_e.doc";
const TF_NEGLIGENCE_ACT_CP = "2004-01-01";
const TF_FORESTRY = "https://www.ontario.ca/laws/docs/90f26_e.doc";
const TF_FORESTRY_CP = "2009-12-15";
const TF_LINE_FENCES = "https://www.ontario.ca/laws/docs/90l17_e.doc";
const TF_LINE_FENCES_CP = "2024-06-06";
const TF_MUSTAPHA = "docs/sources/decisions/mustapha-v-culligan-2008-SCC-27.english.txt";
const TF_RYAN = "docs/sources/decisions/ryan-v-victoria-city-1999-1-SCR-201.english.txt";
const TF_CLEMENTS = "docs/sources/decisions/clements-v-clements-2012-SCC-32.english.txt";

// ---- Shared wording for this entry. ----

const TF_BURDEN =
  "The Superior Court of Justice's guide to the steps in a civil case says: \"It is the " +
  "responsibility of the person bringing the lawsuit to prove on a balance of probabilities (more " +
  "than 50%) all the elements of their case.\" ";

const TF_NEGLIGENCE_TEST =
  "This checklist is for a claim in negligence. In Mustapha v. Culligan of Canada Ltd., 2008 SCC 27, " +
  "the Supreme Court of Canada said: \"A successful action in negligence requires that the plaintiff " +
  "demonstrate (1) that the defendant owed him a duty of care; (2) that the defendant's behaviour " +
  "breached the standard of care; (3) that the plaintiff sustained damage; and (4) that the damage " +
  "was caused, in fact and in law, by the defendant's breach\" (para. 3). In Ryan v. Victoria (City), " +
  "[1999] 1 S.C.R. 201, the Court said: \"Conduct is negligent if it creates an objectively " +
  "unreasonable risk of harm. To avoid liability, a person must exercise the standard of care that " +
  "would be expected of an ordinary, reasonable and prudent person in the same circumstances\" " +
  "(para. 28). ";

const TF_CAUSATION =
  "In Clements v. Clements, 2012 SCC 32, the Supreme Court of Canada (Chief Justice McLachlin for " +
  "the majority) said: \"The test for showing causation is the 'but for' test. The plaintiff must " +
  "show on a balance of probabilities that 'but for' the defendant's negligent act, the injury would " +
  "not have occurred\" (para. 8). The Court said: \"The 'but for' causation test must be applied in " +
  "a robust common sense fashion\" (para. 9). ";

const TF_CLAIM_AMOUNT =
  "Under rule 7.01(2) of the Rules of the Small Claims Court, the claim shall contain \"[t]he amount " +
  "of the claim and the relief requested\", and \"[i]f the plaintiff's claim is based in whole or in " +
  "part on a document, a copy of the document shall be attached to each copy of the claim, unless it " +
  "is unavailable, in which case the claim shall state the reason why the document is not " +
  "attached.\" ";

const TF_DEFENCE =
  "Under rule 9.01 of the Rules of the Small Claims Court, \"[a] defendant who wishes to dispute a " +
  "plaintiff's claim shall, within 20 days of being served with the claim, (a) serve on every other " +
  "party a defence (Form 9A); and (b) file the defence, with proof of service, with the clerk.\" " +
  "Under rule 9.02(1), the defence shall contain \"[t]he reasons why the defendant disputes the " +
  "plaintiff's claim, expressed in concise non-technical language with a reasonable amount of " +
  "detail\", and \"[i]f the defence is based in whole or in part on a document, a copy of the " +
  "document shall be attached to each copy of the defence, unless it is unavailable, in which case " +
  "the defence shall state the reason why the document is not attached.\" ";

const TF_REASONABLE_MEASURE =
  "In Ryan v. Victoria (City), [1999] 1 S.C.R. 201, the Supreme Court of Canada said: \"The measure " +
  "of what is reasonable depends on the facts of each case, including the likelihood of a known or " +
  "foreseeable harm, the gravity of that harm, and the burden or cost which would be incurred to " +
  "prevent the injury. In addition, one may look to external indicators of reasonable conduct, such " +
  "as custom, industry practice, and statutory or regulatory standards\" (para. 28).";

const TF_NECESSARY_CAUSE =
  "In Clements v. Clements, 2012 SCC 32, the Supreme Court of Canada (Chief Justice McLachlin for " +
  "the majority) said: \"Inherent in the phrase 'but for' is the requirement that the defendant's " +
  "negligence was necessary to bring about the injury -- in other words that the injury would not " +
  "have occurred without the defendant's negligence. This is a factual inquiry. If the plaintiff " +
  "does not establish this on a balance of probabilities, having regard to all the evidence, her " +
  "action against the defendant fails\" (para. 8).";

const TF_BOUNDARY_TREE =
  "Under s. 10(2) of the Forestry Act, \"[e]very tree whose trunk is growing on the boundary between " +
  "adjoining lands is the common property of the owners of the adjoining lands.\" Under s. 10(3), " +
  "\"[e]very person who injures or destroys a tree growing on the boundary between adjoining lands " +
  "without the consent of the land owners is guilty of an offence under this Act.\"";

const TF_SHARED_FAULT =
  "Under s. 1 of the Negligence Act, \"[w]here damages have been caused or contributed to by the " +
  "fault or neglect of two or more persons, the court shall determine the degree in which each of " +
  "such persons is at fault or negligent, and, where two or more persons are found at fault or " +
  "negligent, they are jointly and severally liable to the person suffering loss or damage for such " +
  "fault or negligence\". Under s. 3, \"[i]n any action for damages that is founded upon the fault " +
  "or negligence of the defendant if fault or negligence is found on the part of the plaintiff that " +
  "contributed to the damages, the court shall apportion the damages in proportion to the degree of " +
  "fault or negligence found against the parties respectively.\"";

const TF_SOMEONE_ELSE =
  "Under s. 5 of the Negligence Act, \"[w]herever it appears that a person not already a party to an " +
  "action is or may be wholly or partly responsible for the damages claimed, such person may be " +
  "added as a party defendant to the action upon such terms as are considered just or may be made a " +
  "third party to the action in the manner prescribed by the rules of court for adding third " +
  "parties.\" Under rule 10.01(1) of the Rules of the Small Claims Court, a defendant may make a " +
  "claim \"against any other person, (i) arising out of the transaction or occurrence relied upon by " +
  "the plaintiff, or (ii) related to the plaintiff's claim\". Under rule 10.01(2), \"[t]he " +
  "defendant's claim shall be in Form 10A and may be issued, (a) within 20 days after the day on " +
  "which the defence is filed; or (b) after the time described in clause (a) but before trial or " +
  "default judgment, with leave of the court.\" ";

const TF_IGNORE_NOTE =
  "Ontario's guide to replying to a Small Claims Court claim says: \"If you ignore the claim it will " +
  "be assumed that you admit to the truth of what is claimed against you. The plaintiff can then get " +
  "a judgment against you, with no further notice to you, just as if there had been a trial.\" It " +
  "says: \"You have 20 calendar days from the date you were served with the claim to file your " +
  "defence. After 20 days, the plaintiff can have you noted in default.\"";

const TF_LINE_FENCE_NOTE =
  "If the tree came down on a line fence: under s. 22(1) of the Line Fences Act, \"[i]f any tree is " +
  "thrown down by accident or otherwise so as to cause damage to a line fence, the owner or occupant " +
  "of the land on which the tree stood shall immediately remove the tree and repair the fence.\" " +
  "Under s. 22(2), \"[o]n the neglect or refusal of the owner or occupant of the land on which the " +
  "tree stood so to do for forty-eight hours after notice in writing to remove the tree, the " +
  "adjoining land-owner may remove it in the most convenient and inexpensive manner, and may make " +
  "good the fence so damaged, and may retain the tree to remunerate the adjoining land-owner for " +
  "such removal.\" Under s. 22(3), \"[a] person who repairs a fence under subsection (2) may recover the " +
  "costs of the work in the same manner as an owner under subsection 11 (3) may recover the value of " +
  "work done by that owner.\" Under s. 22(4), \"[f]or the purpose of such removal, the owner of the tree may " +
  "enter into and upon the adjoining land doing no unnecessary spoil or waste.\" Under s. 22(5), " +
  "\"[a]ll questions arising under this section shall be adjusted by three fence-viewers of the " +
  "municipality, the decision of any two of whom is binding upon the parties.\" Under s. 26, \"[t]his " +
  "Act, except section 20, does not apply to land in an area that is subject to a by-law passed " +
  "under subsection 98 (1) of the Municipal Act, 2001 or subsection 109 (1) of the City of Toronto " +
  "Act, 2006, as the case may be.\"";

const TF_LIMITATION_NOTE =
  "Under s. 4 of the Limitations Act, 2002, \"[u]nless this Act provides otherwise, a proceeding " +
  "shall not be commenced in respect of a claim after the second anniversary of the day on which the " +
  "claim was discovered.\" Section 5(1) sets out when a claim is discovered, and under s. 5(2), \"[a] " +
  "person with a claim shall be presumed to have known of the matters referred to in clause (1) (a) " +
  "on the day the act or omission on which the claim is based took place, unless the contrary is " +
  "proved.\"";

// ---- The entry. ----

const SC_DEFENCE_SUED_OVER_A_FALLEN_TREE: ClaimType = {
  id: "sc-defence-sued-over-a-fallen-tree",
  name: "Being sued over a tree or branch from your land that came down",
  broughtBy:
    "A neighbour whose house, garage, car, fence or other property was damaged when a tree or branch from the next-door land came down, suing the owner or occupant of that land. Here the user is the owner or occupant being sued.",
  courtArea: "small-claims",
  typicalDefendantProfile: "individual",
  plaintiffElements: [
    {
      id: "care-with-the-tree-tf",
      name: "The person suing has to show the tree was not looked after with reasonable care",
      plainExplanation:
        TF_BURDEN +
        TF_NEGLIGENCE_TEST +
        "This part of the checklist is about whose tree it was, what condition it was in before it " +
        "came down, what you knew or could see about it, and what was done to look after it.",
      sourceUrl: TF_MUSTAPHA,
      verifiedAt: TF_VERIFIED,
      alsoCites: [
        { sourceUrl: TF_RYAN, pinpoint: "Ryan v. Victoria (City), [1999] 1 S.C.R. 201, para. 28" },
        { sourceUrl: TF_STEPS, pinpoint: "Superior Court of Justice, Steps in a civil case (\"It is the responsibility of the person bringing the lawsuit ...\")" },
      ],
      evidenceCategories: [
        {
          name: "How the tree was looked after",
          why: "Shows what was done about the tree before it came down.",
          examples: ["An arborist's inspection report, with its date", "Invoices for pruning, cabling or other tree work", "Dated photos of the tree before it came down"],
        },
        {
          name: "What you were told about the tree",
          why: "Shows whether anyone raised a concern about the tree, and when.",
          examples: ["Texts, emails or letters from the neighbour about the tree", "Any city or utility notice about the tree", "Your notes of conversations, with dates"],
        },
      ],
    },
    {
      id: "fall-caused-the-damage-tf",
      name: "The person suing has to show what caused the damage",
      plainExplanation:
        TF_CAUSATION +
        "This part of the checklist is about why the tree or branch came down, including the " +
        "weather that day, and what it hit.",
      sourceUrl: TF_CLEMENTS,
      verifiedAt: TF_VERIFIED,
      evidenceCategories: [
        {
          name: "The weather that day",
          why: "Records the conditions when the tree or branch came down.",
          examples: ["A weather warning issued for that day, such as one from Environment Canada", "Recorded wind speeds for your area on that date", "Photos or news reports of other trees and branches down nearby"],
        },
        {
          name: "The break and what it hit",
          why: "Shows where the tree or branch broke and what it landed on.",
          examples: ["Photos of the break point or the stump", "An arborist's opinion on why it broke", "Photos of the damage the person suing points to"],
        },
      ],
    },
    {
      id: "amount-claimed-tf",
      name: "How the amount claimed is worked out",
      plainExplanation:
        TF_CLAIM_AMOUNT +
        "This part of the checklist is about each cost the person suing claims -- removal, repair " +
        "or replacement -- and the invoices, quotes and photos attached to the claim.",
      sourceUrl: TF_RULES,
      verifiedAt: TF_VERIFIED,
      consolidationPeriod: TF_RULES_CP,
      evidenceCategories: [
        {
          name: "Their figures",
          why: "Lets you check each amount claimed.",
          examples: ["The invoices and quotes attached to the claim", "Photos of the damage before it was repaired", "Any insurance payment or deductible the claim mentions"],
        },
        {
          name: "Your own figures",
          why: "Gives you something to compare their figures with.",
          examples: ["A quote you obtained for the same repair", "Photos of the same area taken before the tree came down"],
        },
      ],
    },
  ],
  defendantConsiderations: [
    {
      id: "dispute-the-claim-tf",
      name: "Disputing the claim",
      plainExplanation:
        TF_DEFENCE +
        "This topic is about a Defence whose reasons say, for example, that the tree was inspected " +
        "and looked after, that nothing about it showed a problem, or that it came down because of " +
        "the wind that day.",
      whenThisComesUp: "When you dispute the claim and file a Defence (Form 9A).",
      sourceUrl: TF_RULES,
      verifiedAt: TF_VERIFIED,
      consolidationPeriod: TF_RULES_CP,
    },
    {
      id: "what-reasonable-care-means-tf",
      name: "What reasonable care depends on",
      plainExplanation: TF_REASONABLE_MEASURE,
      whenThisComesUp:
        "When you say the tree was looked after -- for example, an arborist inspected it -- or that nothing about it showed it might come down.",
      sourceUrl: TF_RYAN,
      verifiedAt: TF_VERIFIED,
    },
    {
      id: "not-caused-by-lack-of-care-tf",
      name: "The damage has to come from a lack of care",
      plainExplanation: TF_NECESSARY_CAUSE,
      whenThisComesUp:
        "When you say the tree or branch came down because of the wind that day or another cause, and not because of how the tree was looked after.",
      sourceUrl: TF_CLEMENTS,
      verifiedAt: TF_VERIFIED,
    },
    {
      id: "boundary-tree-tf",
      name: "The tree grew on the property line",
      plainExplanation: TF_BOUNDARY_TREE,
      whenThisComesUp: "When the trunk of the tree stood on the boundary between your land and the neighbour's.",
      sourceUrl: TF_FORESTRY,
      verifiedAt: TF_VERIFIED,
      consolidationPeriod: TF_FORESTRY_CP,
    },
    {
      id: "shared-fault-tf",
      name: "More than one person may share the fault",
      plainExplanation: TF_SHARED_FAULT,
      whenThisComesUp:
        "When someone else also had a part in the tree's condition or the damage, or when you say the person suing contributed to their own damage.",
      sourceUrl: TF_NEGLIGENCE_ACT,
      verifiedAt: TF_VERIFIED,
      consolidationPeriod: TF_NEGLIGENCE_ACT_CP,
    },
    {
      id: "claim-against-someone-else-tf",
      name: "Someone else may be responsible",
      plainExplanation:
        TF_SOMEONE_ELSE +
        "This topic is about bringing in someone else -- for example a tree service that pruned or " +
        "inspected the tree -- if you say they are wholly or partly responsible for the damage.",
      whenThisComesUp:
        "When someone else, such as a tree service that worked on or inspected the tree, may be wholly or partly responsible for the damage.",
      sourceUrl: TF_NEGLIGENCE_ACT,
      verifiedAt: TF_VERIFIED,
      consolidationPeriod: TF_NEGLIGENCE_ACT_CP,
      alsoCites: [{ sourceUrl: TF_RULES, pinpoint: "O. Reg. 258/98, r. 10.01 (1)-(2)" }],
    },
  ],
  applicableDefenceConceptIds: ["defence-contributory-negligence", "defence-failure-to-mitigate", "defence-limitation-period-expired"],
  remedies: ["sc-remedy-monetary-judgment", "sc-remedy-interest-and-costs"],
  proceduralNotes: [
    { note: TF_IGNORE_NOTE, sourceUrl: TF_REPLY, verifiedAt: TF_VERIFIED },
    { note: TF_LINE_FENCE_NOTE, sourceUrl: TF_LINE_FENCES, verifiedAt: TF_VERIFIED, consolidationPeriod: TF_LINE_FENCES_CP },
    { note: TF_LIMITATION_NOTE, sourceUrl: TF_LIMITATIONS, verifiedAt: TF_VERIFIED, consolidationPeriod: TF_LIMITATIONS_CP },
  ],
  signals: [
    "neighbour is suing me over my tree",
    "my tree fell on the neighbour's garage",
    "a branch from my tree fell on next door's roof",
    "sued because my tree came down in a storm",
    "an arborist said my tree was healthy",
    "there was a wind warning the day the branch fell",
    "neighbour wants me to pay for damage from my tree",
    "my tree fell on their car",
  ],
  citations: [
    { sourceName: "Mustapha v. Culligan of Canada Ltd., 2008 SCC 27", officialUrl: TF_MUSTAPHA, verifiedAt: TF_VERIFIED, pinpoint: "para. 3 (the four elements of negligence)" },
    { sourceName: "Ryan v. Victoria (City), [1999] 1 S.C.R. 201", officialUrl: TF_RYAN, verifiedAt: TF_VERIFIED, pinpoint: "para. 28 (standard of care)" },
    { sourceName: "Clements v. Clements, 2012 SCC 32", officialUrl: TF_CLEMENTS, verifiedAt: TF_VERIFIED, pinpoint: "paras. 8-9 (the \"but for\" test)" },
    { sourceName: "Negligence Act, R.S.O. 1990, c. N.1", officialUrl: TF_NEGLIGENCE_ACT, verifiedAt: TF_VERIFIED, pinpoint: "ss. 1, 3, 5" },
    { sourceName: "Rules of the Small Claims Court, O. Reg. 258/98", officialUrl: TF_RULES, verifiedAt: TF_VERIFIED, pinpoint: "rr. 7.01(2), 9.01, 9.02(1), 10.01(1)-(2)" },
    { sourceName: "Forestry Act, R.S.O. 1990, c. F.26", officialUrl: TF_FORESTRY, verifiedAt: TF_VERIFIED, pinpoint: "s. 10(2), (3)" },
    { sourceName: "Line Fences Act, R.S.O. 1990, c. L.17", officialUrl: TF_LINE_FENCES, verifiedAt: TF_VERIFIED, pinpoint: "s. 22(1), (2), (3), (4), (5); s. 26" },
    { sourceName: "Limitations Act, 2002, S.O. 2002, c. 24, Sched. B", officialUrl: TF_LIMITATIONS, verifiedAt: TF_VERIFIED, pinpoint: "ss. 4, 5(1), 5(2)" },
  ],
  reviewedAt: null,
  status: "draft",
};
```
