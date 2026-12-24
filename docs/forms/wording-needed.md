# Wording the forms need (list for the legal review chat)

Kept by Lane B (forms), 15 Nov 2026. Lane B writes no legal wording. Each item names:

- the form and box;
- what it must say;
- the saved source it should come from, and whether that source is saved.

Generated in part from the maps: `neededWording()` in `src/lib/case-system/forms/maps/index.ts` lists every box marked
`needsWording`.

**A correction to my report of 15 Nov (first round).** I said the Courts of Justice Act was not saved under
`docs/sources/`. It is: `docs/sources/corpus/cja-courts-of-justice-act.txt`.

- It is the e-Laws consolidation "from December 11, 2025 to the e-Laws currency date", vendored by `npm run rules:fetch`
  from https://www.ontario.ca/laws/statute/90c43.
- It is already a first-class citation for the stage map (`stage-map/citations.ts`).
- It holds ss. 127 (definitions), 128 (prejudgment interest), 129 (postjudgment interest) and 130 (discretion), at
  lines 6066–6193.

## 1. Form 7A, the interest boxes (4 boxes)

**Since 21 Dec 2026 (site owner: "Yes, fill from the story"):** "Start date for accruing prejudgement interest" and "the
Courts of Justice Act" are filled from the story when it says so, once the person confirms it on page 2 (`form7A.ts`):
the day as the story writes it, the tick only for the Courts of Justice Act. **Since 22 Dec 2026 (site owner, decision 1):**
"an agreement at the rate of" and "Percentage" are filled the same way when the story claims interest at a rate an
agreement sets, and Form 10A's four interest boxes too (mapHelpers.ts interestBoxes, one owner). Otherwise they are
written by hand as below. The wording below is still needed for the person whose story says nothing about interest.

**Boxes:** "Start date for accruing prejudgement interest", "the Courts of Justice Act", "an agreement at the rate of",
"Percentage".

**What it must say.** One plain sentence for each choice, shown with the three questions in
`docs/forms/facts-needed.md` (c):

- that interest must be asked for in the claim;
- that an agreed rate is written as a yearly rate;
- that without an agreed rate the claim asks for interest at the rate the Courts of Justice Act sets.

No rate, amount or "you will get" is to be stated.

**Sources, saved:**

- `docs/sources/corpus/cja-courts-of-justice-act.txt`, ss. 127–129: the verbatim passages, selected by the legal chat.
- `docs/sources/corpus/guide-making-a-claim.txt`, the ontario.ca "Guide to procedures in small claims court: Making a
  claim". Lines 58–60 and 120–127 cover exactly these boxes, including a sample sentence and the yearly-rate rule.

**Saved 15 Nov 2026 (second round)** by `scripts/sources/fetchFormSources.ts`; README rows in `docs/sources/README.md`,
"Sources for the forms' wording list". Line numbers are in the `.txt` copy beside each file.

1. **The Ministry's prejudgment and postjudgment interest rate page**:
   `docs/sources/interest-rates/ontario-prejudgment-postjudgment-interest-rates.txt`
   (https://www.ontario.ca/page/prejudgment-and-postjudgment-interest-rates, "Updated: September 02, 2026").
   - **Lines 80–92: what the four boxes are about.** That interest must be mentioned in the claim to be included
     (line 85); an agreed rate is stated in the claim (line 87); a rate set by another source, for example the rule for
     non-pecuniary loss in personal injury (line 89); otherwise the Courts of Justice Act rate (line 91).
   - **Lines 99–106 and 107–132:** how each kind of interest is worked out, with examples. Lines 134–135: the page is
     where the Ministry publishes the rates "under the Courts of Justice Act".
   - **Line 136 on:** the prejudgment table, by year and quarter, for causes of action arising after October 23, 1989.
   - **Line 332 on:** the postjudgment table (and prejudgment for causes of action arising on or before October 23,
     1989).
   - The four boxes need only the person's choice and dates. A rate from the tables is stated only if the site ever
     shows one, and then with the page's date.
2. **The Interest Act (Canada), s. 4**: `docs/sources/federal/interest-act-I-15.txt`
   (https://laws-lois.justice.gc.ca/eng/acts/I-15/FullText.html, "Act current to 2026-10-19").
   - **Line 59 is s. 4 as in force** (marginal note "When per annum rate not stipulated", line 58).
   - **Trap:** lines 102 and 115 hold two *other* texts of s. 4. They sit under "AMENDMENTS NOT IN FORCE" (1996, c. 17,
     s. 17; 2001, c. 4, s. 175) and are not the law. Quote only line 59.
   - Line 56 is s. 3 (the rate where none is fixed), which the guide does not mention.

## 2. Form 7A, the court office (3 boxes, currently marked needsWording)

**Boxes:** "Small Claims Court", "Small Claims Court Address", "Small Claims Court Phone number".

**What it must say.** No wording is needed. These hold a fact, the court office, from the verified directory
(`courtLocations.json`, `test:court-locations`).

**Request:** reclassify them from `needsWording` to `needsFact` when Lane A adds `courtOffice`
(`facts-needed.md` (a)). Lane B can make the change once the fact exists.

## 3. Family Form 8 and Form 10: "Details of the order that you want the court to make"

**What it must say.** One checked sentence per claim box the person ticks (the claim names are the form's own),
describing in general terms what that claim asks the court for. The person's own words for the details stay theirs.

**Sources, saved:**

- `docs/sources/corpus/family-law-rules.txt`, O. Reg. 114/99 (r. 8 for the application, r. 10 for the answer);
- `docs/sources/corpus/divorce-act.txt` (s. 8, breakdown of marriage, for the divorce claim and its grounds);
- the forms themselves: `docs/sources/forms/flr-8-jun25-en.pdf` and `flr-10-jun25-en-fil.pdf`.

## 4. Form 8A: how the papers were served

**What it must say.** For each method the form lists, the form's own description is already its wording. What needs
checked wording is the explanation of which methods may be used for which papers, and anything said about when service
by mail or courier counts as made.

**Source, saved:** `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`, rr. 8.01–8.04, 8.07, 8.07.1, 8.08 and
8.09.1 (lines 953–1320).

## 5. Forms 7A and 9A: "under 18 years of age"

**What it must say.** If a party is under 18, a short checked statement of what the rules then require: a litigation
guardian, and their consent on Form 4A. The next step comes from the stage map, never the asker.

**Sources:**

- Saved: `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`, rr. 4.01–4.02 (from line 660).
- **Saved 15 Nov 2026:** Form 4A itself, `docs/sources/forms-reference/scr-4a-jan21-en-fil.pdf` (Jan. 1, 2021, from
  ontariocourtforms.on.ca). It is kept apart from `forms/` because the site does not fill it. Its own text is the
  wording of the consent; the rules say when it is needed.

## 6. Form 9A: admitting the claim, and terms of payment

**What it must say.** The form's own caution to the plaintiff (page 3: a proposal of terms is taken as accepted unless
the plaintiff asks for a terms of payment hearing within 20 days, citing r. 9.03(3)), shown when the person chooses to
admit any of the claim, in checked words.

**Sources, saved:** the form (`docs/sources/forms/scr-9a-aug22-en-fil.pdf`, page 3) and
`docs/sources/corpus/oreg-258-98-small-claims-rules.txt`, r. 9.03 (from line 1352).

## 7. Family Forms 13 and 13.1: which form, and what may be skipped

**What it must say.**

- Which of Form 13 or Form 13.1 applies to the person's claims.
- That a person only responding to a table-amount child support claim, and agreeing with it, completes only Parts 1, 2
  and 3. Those are Form 10's own instructions, page 1.

**Sources, saved:** `docs/sources/forms/flr-10-jun25-en-fil.pdf` (page 1, "INSTRUCTIONS: Financial Statement") and
`docs/sources/corpus/family-law-rules.txt` (r. 13).

## 8. Text I added that a reviewer should see (no law is meant; please confirm)

These are the reasons shown beside blank boxes. Most only describe the form itself. Some describe a step of
procedure, and those need a source or a rewording.

**Describes the form only (lower risk):**

- "Signed by hand."
- "Signed and dated by hand."
- "Written by hand on the day you sign."
- "Tick by hand if you attach a separate sheet."
- "Too long for this box on the official form: it would be cut off or printed too small to read. Write it by hand:
  "…"" (`formMap.ts`).

**Describes procedure. Each needs the form's own words, or a source:**

- Form 8A: "Filled in when the affidavit is sworn or affirmed before a commissioner."
  - Should come from the form's own jurat text (page 3, "Sworn/Affirmed before me").
- Form 8A: "Only when a summons to witness was served. Tick and fill in by hand if it applies."
  - Should come from the form's own words: "I paid or tendered the witness … attendance money".
- Family Form 8: "Not filled by the site: completed when the application is issued (the first court date, its place,
  and the case track)."
  - Who completes these boxes is procedure. Source: the Family Law Rules (r. 8; r. 39 for case tracks) or the form's
    own notice text. Until reviewed, the safe wording is "Not filled by the site."
- Family Form 8: "Signature - clerk of the court: For the court office." (and the same on Form 7A's issue boxes, from
  #550)
  - These are the form's own labels ("Signature of clerk"). Low risk, but listed.
- Family Forms 13 and 13.1: "Filled in when the statement is sworn or affirmed before a commissioner."
  - Should come from the form's own jurat text.

**Added with the attached pages (15 Nov 2026, second round):**

- Each attached page's own words: the form's number and title ("Form 7A, Plaintiff's Claim"; "Form 9A, Defence"), the
  box's printed heading with "(continued)" ("REASONS FOR CLAIM AND DETAILS (continued)"; "REASONS FOR DISPUTING THE
  CLAIM AND DETAILS (continued)"), and "Attached page N of M". The headings are the forms' own words; "(continued)"
  and the page label are the site's.
- The download's error when a character cannot be printed. **Replaced 15 Nov 2026 (fourth round)**, because the owner
  asked that it name the characters and never blame the person. The first version ("Some of your words use a character
  the attached pages cannot print, so the form was not made. Please write those words by hand on a page you attach.")
  did neither. Now (`printableText.ts` `unprintableMessage`, shown by `app/api/cases/forms/filled/route.ts`):
  "The form could not be made, because the site cannot yet print these characters in a PDF: 你 好. This is a limit of
  the site. You could write them by hand on the printed form." It now covers the boxes as well as the attached pages.
- **How some characters are printed (please confirm):** every kind of space (no-break, narrow no-break, thin, a tab)
  prints as a space, and the no-break hyphen (U+2011) as a hyphen. Helvetica draws each with the same mark. No letter is
  ever swapped or dropped (`printableText.ts` `forPrinting`).

## 9. Family Form 10: the applicant's address (question for the legal chat)

**What the box allows.** The official PDF's "Address - Applicant(s)", and the applicant's name, phone and email boxes
beside it, are:

- 200.08 × 14.4 points;
- Helvetica at a **fixed 12pt**, with the PDF's own "multi-line" and **"do not scroll"** flags.

That leaves about 195pt for one line at 12pt. An ordinary address does not fit: "44 Example Drive, Sudbury ON, P3B 2B2"
is 37 characters and 221pt; it would need 10.6pt. About 28 characters fit. Because of "do not scroll", a person typing
into the box in Acrobat or Reader cannot enter more than fits either.

The respondent's boxes, the same size, are set to fit (0). Only the applicant's are fixed.

**What the site cannot do.** pdf.js offers no way to set a box's font size when filling it. Changing the box's own size
or font in the PDF would be editing the court's form, which the site does not do (rule: the official form, as
published). So the box stays blank with the whole address to write by hand. That is the standing rule, unchanged.

**Two possible ways forward, neither built.**

1. **The person's own shorter version**, typed by the person for this box only. It is their own words, and the box
   fills only if it fits. No legal wording is needed; it is a request to Lane A (`facts-needed.md` (d)).
   - **It is weak.** Measured: "44 Example Dr, Sudbury ON P3B 2B2" (33 characters, 203pt) still does not fit.
     "44 Example Dr, Sudbury P3B 2B2" (30 characters, 181pt) fits only by leaving out the province.
   - Whether an address without its province, or without its postal code, is acceptable on the form is not for the site
     to say.
2. **An attached page.** The full address on an attached page, under the box's own label "Address - Applicant(s)".
   - Form 10 has no "additional pages attached" tick, and nothing in the box would tell a reader to look for the page.
     Writing "see attached" in the box would be the site's own wording, on a court form.
   - **Question for the legal chat:** does any saved source (the Family Law Rules, `docs/sources/corpus/family-law-rules.txt`,
     or the form's own instructions) say whether, and how, a party may continue a Form 10 box on an attached page?
     Until it is answered from a source, the site does not attach a page for it.

## 10. The exhibit book: a message when a name or title cannot be printed (decided 16 Nov 2026)

**Status: decided by the product owner: a plain product message, not legal wording.** Built.

**Where.** The exhibit book (`src/lib/case-workspace/exhibitBook.ts`, `GET /api/workspace/exhibit-book`) prints the
parties' names, the case title and each document's title in pdf-lib's Helvetica. French prints. A character outside it
(Chinese, for example) now stops the book before anything is drawn, through the same check as the forms
(`printableText.ts` `printableValues`), and the person is told (`exhibitBookUnprintableMessage`):

> The exhibit book could not be made, because the site cannot yet print these characters in a PDF: [characters]. This
> is a limit of the site, not a problem with what you wrote. For now, you can use a version of the name or title
> without them.

The person sees it in the exhibit book panel, where the book's index is built: the preview goes through the same check,
and "Build the book" stays unavailable until the index loads. Tested in `verifyPrintableEverywhere.ts` (checks 7-9).

## 11. Form 10A, Defendant's Claim (added 26 Nov 2026)

**Status: needs review.**

- **The interest boxes (4):** "Date", "the Courts of Justice Act", "an agreement at the rate of" and "percent". The same
  question as Form 7A's interest boxes (section 1): whether to claim prejudgment interest, from when, and under what.
  Blank, marked `needsWording`, until that is worded.
- **The words shown beside each blank 10A box** are product words, not legal wording, and are new or reworded for 10A.
  They are in one place by id, `src/lib/case-system/copy/formBoxCopy.ts` (`FORM_BOX_WHY`). Please confirm none reads as
  a statement of law. The new ones: `claimNumberNotHeld`, `courtOfficeNotHeld`, `othersOnYourSideNotHeld`,
  `onlyWhenYouAreTheDefendant`, `againstWhomNotHeld`, `ownClaimReasonsNotHeld`, `ownClaimAmountNotHeld`,
  `pagesAttachedByHand`. The rest repeat Form 7A's words.

## 12. Forms 13A, 15A and 15B: the library's descriptions (added 10 Dec 2026)

**Status: APPROVED by the site owner, 11 Dec 2026** (reviewing Lane B report 4), and in the library as approved:
the 13A and 15A drafts are each form's `details` in `src/lib/content-library/forms/formSummaries.json`, word for word, and each
summary is that text's first sentence (owner's decision on the 50-word summary, 11 Dec 2026). 15B: no change, agreed. Recorded in
`docs/status/needs-review-wording.md` s. 5.

*Before approval:* the library kept its current text until then. Each description was checked against the rule quoted
from `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`, for: what the form is for, when it is used, the
deadline, who files and who serves.

### 13A, List of Proposed Witnesses: incomplete (on whom it is served, where it is filed, the blank from the clerk)

- **Current:** "A list of the witnesses a party plans to call and other people who know about the matters in dispute.
  Each party serves and files it at least 14 days before the date of the settlement conference."
- **Draft:** "A list of the witnesses a party plans to call and of other people who know about the matters in dispute.
  The clerk sends a blank one to each party with the notice of settlement conference. Each party serves it on every
  other party and files it with the court at least 14 days before the date of the settlement conference."
- **Sources:**
  - r. 13.01 (2): "The clerk shall fix a time, date and place for the settlement conference and serve a notice of
    settlement conference, together with a list of proposed witnesses (Form 13A), on the parties."
  - r. 13.03 (2): "At least 14 days before the date of the settlement conference, each party shall serve on every other
    party and file with the court, ... (b) a list of proposed witnesses (Form 13A) and of other persons with knowledge
    of the matters in dispute in the action."
  - The ontario.ca guide (`docs/sources/corpus/guide-getting-ready-for-court.txt:75`): "The clerk will send each party a
    blank List of Proposed Witnesses [Form 13A] together with the Notice of Settlement Conference".
  - The form itself (page 2): "NOTE: EACH PARTY MUST SERVE THIS LIST on all other parties and file it with the court at
    least fourteen (14) days before the settlement conference [R. 13.03(2)(b)]."

### 15A, Notice of Motion and Supporting Affidavit: incomplete (no hearing date, deadlines, or who is served)

- **Current:** "The form used to bring a motion, combining the notice of motion and a supporting affidavit (sworn
  statement). A plaintiff may also use it to ask for a motion in writing for an assessment of damages."
- **Draft:** "The form used to bring a motion, combining the notice of motion and a supporting affidavit (sworn
  statement). The party bringing the motion gets a hearing date from the clerk before serving it. It is served on every
  party who has filed a claim and on any defendant who has not been noted in default at least seven days before the
  hearing date, and filed, with proof of service, at least three days before the hearing date. A motion made after
  judgment has been signed is served on all parties, including those noted in default. A plaintiff may also use it to
  ask for a motion in writing for an assessment of damages."
- **Sources:**
  - r. 15.01 (1): "A motion shall be made by a notice of motion and supporting affidavit (Form 15A)."
  - r. 15.01 (2): "The moving party shall obtain a hearing date from the clerk before serving the notice of motion and
    supporting affidavit under subrule (3)."
  - r. 15.01 (3): "The notice of motion and supporting affidavit, (a) shall be served on every party who has filed a
    claim and any defendant who has not been noted in default, at least seven days before the hearing date; and (b)
    shall be filed, with proof of service, at least three days before the hearing date."
  - r. 15.01 (6): "A motion that is made after judgment has been signed shall be served on all parties, including those
    who have been noted in default."
  - r. 11.03 (2) (a) (unchanged sentence): "file a notice of motion and supporting affidavit (Form 15A) requesting a
    motion in writing for an assessment of damages".

### 15B, Affidavit: checked, no change proposed

- **Current:** "A general affidavit form for use where the rules permit or require an affidavit and no other form is
  specified. A responding affidavit on a motion is served on every party who filed a claim or defence and filed, with
  proof of service, at least two days before the hearing date."
- Matches r. 1.06 (5) ("If these rules permit or require the use of an affidavit, Form 15B may be used for the purpose
  unless another form is specified.") and r. 15.01 (4) ("A party who prepares an affidavit (Form 15B) in response to the
  moving party's notice of motion and supporting affidavit shall serve it on every party who has filed a claim or
  defence and file it, with proof of service, at least two days before the hearing date.").

### The reasons beside the blank boxes of 13A, 15A and 15B

No new words. Every blank box reuses an existing reason from `FORM_BOX_WHY` (`claimNumberNotHeld`,
`courtOfficeNotHeld`, `fillByHand`, `fillByHandIfItApplies`, `pagesAttachedByHand`, `writtenOnTheDay`,
`signedByHand`). One product-words suggestion (not law), for whoever owns `formBoxCopy.ts`: the sworn boxes (15A's
"Affidavit in support of motion", 15B's "Set out the facts in numbered paragraphs") say only "Fill in by hand." A
reason of their own, such as "Write the facts yourself, from what you know. This is sworn evidence, so it is not filled
from your story.", would tell the person why.

## 13. Forms 9B, 11A, 11B and 18A: the library's descriptions (added 11 Dec 2026)

**Status: APPROVED by the site owner, 11 Dec 2026** (reviewing Lane B report 4), and in the library as approved:
the 11B draft and the 18A draft with the owner's change (below) are each form's `details` in `src/lib/content-library/forms/formSummaries.json`, word for word, and each
summary is that text's first sentence (owner's decision on the 50-word summary, 11 Dec 2026). 9B and 11A: no change, agreed. Recorded in
`docs/status/needs-review-wording.md` s. 5.

*Before approval:* checked as in section 12, against the rules quoted from
`docs/sources/corpus/oreg-258-98-small-claims-rules.txt` and the forms' own words (`docs/sources/forms/`).

### 9B, Request to Clerk: checked, no change proposed

- **Current:** "A request to the clerk, used for things such as asking to note a defendant in default, asking for an
  assessment hearing, or disputing a proposal by asking for a terms of payment hearing."
- Matches r. 11.01 (1) (a) ("a request to note the defendant in default, which may be made in Form 9B"), r. 11.03 (2)
  (b) ("file a request for an assessment hearing, which may be in Form 9B") and r. 9.03 (3) ("The plaintiff may dispute
  the proposal within 20 days after service of the defence by filing with the clerk and serving on the defendant a
  request to clerk (Form 9B) for a terms of payment hearing"). "Such as" leaves room for its other uses on the form
  (fixing a trial date, r. 16.01 (1) (b); paying money into court), so nothing is wrong. If you would like the trial
  request named, a sentence could be added from r. 16.01 (1) (b): "a party has filed a request to the clerk (Form 9B) to
  fix a date for trial and has paid the required fee." Not drafted unless you ask.

### 11A, Affidavit for Jurisdiction: checked, no change proposed

- **Current:** "A sworn statement filed with the clerk to prove a case was properly brought in that court's area when all
  defendants were served outside it. The clerk needs this proof before noting any defendant in default."
- Matches r. 11.01 (3): "If all the defendants have been served outside the court's territorial division, the clerk
  shall not note any defendant in default until it is proved by an affidavit for jurisdiction (Form 11A) filed with the
  clerk, or by evidence presented before a judge, that the action was properly brought in that territorial division."

### 11B, Default Judgment: incomplete (who fills it in and files it)

- **Current:** "The judgment the clerk may sign against a defendant who has been noted in default, for a debt or a set
  amount of money, including interest if claimed. The clerk serves it on all parties by mail or email."
- **Draft:** "The judgment the clerk may sign against a defendant who has been noted in default, for a debt or a set
  amount of money, including interest if claimed. The plaintiff fills it in and files it to ask the clerk to sign it.
  The clerk serves it on all parties named in the claim by mail or email."
- **Sources:**
  - r. 11.02 (1) (unchanged sentence): "If a defendant has been noted in default, the clerk may sign default judgment
    (Form 11B) in respect of the claim or any part of the claim to which the default applies that is for a debt or
    liquidated demand in money, including interest if claimed."
  - The form itself (page 3, "Instructions for Getting Default Judgment"): "To ask a clerk to sign a default judgment,
    you must fill out and file a Default Judgment form."
  - r. 11.02 (3): "A default judgment (Form 11B) shall be served in accordance with subrule 8.01 (4)." r. 8.01 (4): "A
    default judgment (Form 11B) shall be served by the clerk on all parties named in the claim by mail or by email."
    ("all parties named in the claim" is the rule's own phrase; the current text says "all parties".)

### 18A, Summons to Witness: incomplete (the clerk issues it; it may require documents)

- **Current:** "Used by a party to require a person in Ontario to come to a trial as a witness. It is served personally
  at least 10 days before the trial date, with attendance money paid or offered to the witness."
- **Approved (11 Dec 2026), with the owner's change** ("to come to a trial as a witness" became "to attend a trial as a
  witness, at the time and place or by the method stated in it", the words of r. 18.03 (1)): "Used by a party to
  require a person in Ontario to attend a trial as a witness, at the time and place or by the method stated in it. The
  clerk issues it at the party's request. It may also require the witness to bring to the trial the documents or other
  things in their possession, control or power relating to the matters in question that are listed in it. It is
  served personally at least 10 days before the trial date, with attendance money paid or offered to the witness."
- **Draft as first sent:** "Used by a party to require a person in Ontario to come to a trial as a witness. The clerk issues it at the
  party's request. It may also require the witness to bring to the trial the documents or other things in their
  possession, control or power relating to the matters in question that are listed in it. It is served personally at
  least 10 days before the trial date, with attendance money paid or offered to the witness."
- **Sources:**
  - r. 18.03 (1) (unchanged sentence): "A party who requires the attendance of a person in Ontario as a witness at a
    trial may serve the person with a summons to witness (Form 18A) requiring him or her to attend the trial at the time
    and place or by the method stated in the summons."
  - The form itself (page 2): "(Name of party) has requested the clerk to issue this summons."
  - r. 18.03 (2): "The summons may also require the witness to produce at the trial the documents or other things in his
    or her possession, control or power relating to the matters in question in the action that are specified in the
    summons."
  - r. 8.01 (7) (unchanged sentence): "A summons to witness (Form 18A) shall be served personally by the party who
    requires the presence of the witness, or by the party's representative, at least 10 days before the trial date; at
    the time of service, attendance money calculated in accordance with the regulations made under the Administration
    of Justice Act shall be paid or tendered to the witness."

### The reasons beside the blank boxes of 9B, 11A, 11B and 18A

No new words. Every blank box reuses an existing reason from `FORM_BOX_WHY` (`claimNumberNotHeld`,
`courtOfficeNotHeld`, `fillByHand`, `fillByHandIfItApplies`, `writtenOnTheDay`, `signedByHand`, `forTheCourtOffice`).

## 14. Forms 14A, 14B, 14C and 14D: the library's descriptions (added 11 Dec 2026)

**Status: APPROVED by the site owner, 11 Dec 2026** (reviewing Lane B report 4), and in the library as approved:
the 14A, 14B and 14C drafts are each form's `details` in `src/lib/content-library/forms/formSummaries.json`, word for word, and each
summary is that text's first sentence (owner's decision on the 50-word summary, 11 Dec 2026). 14D: no change, agreed. Recorded in
`docs/status/needs-review-wording.md` s. 5.

*Before approval:* checked as in section 12, against rule 14 quoted from
`docs/sources/corpus/oreg-258-98-small-claims-rules.txt`.

**Left out on purpose:** the costs consequences of an offer not accepted (r. 14.07, and r. 14.02 (2)'s seven days
before trial). CLAUDE.md s. 3 allows offers to settle and their cost consequences only inside the strategy feature,
behind its switch, so these drafts do not mention them. **Owner, 11 Dec 2026: not in the form descriptions, for any
form; they belong to the strategy feature only.**

### 14A, Offer to Settle: incomplete (when, on whom, and that it is kept from the trial judge)

- **Current:** "A form that may be used to make an offer to settle a case."
- **Draft:** "A form that may be used to make an offer to settle a case. An offer may be made at any time and is served
  on the party it is made to. If it is not accepted, it is not mentioned to the trial judge until all questions of
  liability and the relief to be granted, other than costs, have been determined."
- **Sources:**
  - r. 14.01: "A party may serve on any other party an offer to settle a claim on the terms specified in the offer."
  - r. 14.01.1 (2) (unchanged sentence): "An offer to settle may be in Form 14A, an acceptance of an offer to settle may
    be in Form 14B and a notice of withdrawal of an offer to settle may be in Form 14C."
  - r. 14.02 (1): "An offer to settle may be made at any time."
  - r. 14.04: "If an offer to settle is not accepted, no communication about it or any related negotiations shall be
    made to the trial judge until all questions of liability and the relief to be granted, other than costs, have been
    determined."

### 14B, Acceptance of Offer to Settle: incomplete (on whom, and until when)

- **Current:** "A form that may be used to accept an offer to settle."
- **Draft:** "A form that may be used to accept an offer to settle. It is served on the party who made the offer, at any
  time before the offer is withdrawn or before the court disposes of the claim it was made in."
- **Source:** r. 14.05 (1): "An offer to settle may be accepted by serving an acceptance of an offer to settle on the
  party who made it, at any time before it is withdrawn or before the court disposes of the claim in respect of which it
  is made."

### 14C, Notice of Withdrawal of Offer to Settle: incomplete (on whom, and until when)

- **Current:** "A form that may be used to withdraw an offer to settle."
- **Draft:** "A form that may be used to withdraw an offer to settle. It is served on the party the offer was made to,
  at any time before the offer is accepted."
- **Source:** r. 14.03 (1): "An offer to settle may be withdrawn at any time before it is accepted, by serving a notice
  of withdrawal of an offer to settle on the party to whom it was made."

### 14D, Terms of Settlement: checked, no change proposed

- **Current:** "Used to set out the terms of an offer to settle that has been accepted."
- Matches r. 14.01.1 (3): "The terms of an accepted offer to settle may be set out in terms of settlement (Form 14D)."

### The reasons beside the blank boxes of 14A to 14D

No new words. Every blank box reuses an existing reason from `FORM_BOX_WHY` (`claimNumberNotHeld`,
`courtOfficeNotHeld`, `fillByHand`, `fillByHandIfItApplies`, `writtenOnTheDay`, `signedByHand`).

## 15. Forms 1B, 1C, 11.2A and 11.3A: the library's descriptions (added 11 Dec 2026)

**Status: APPROVED by the site owner, 11 Dec 2026** (reviewing Lane B report 5: "APPROVED as drafted"), and in the
library as approved: each form's summary and details below are its `summary` and `details` in
`src/lib/content-library/forms/formSummaries.json`, word for word (11.2A: the full version, with the 30-day condition and
r. 11.1). Recorded in `docs/status/needs-review-wording.md` s. 6.

*Before approval:* each draft gives both fields the owner set on 11 Dec 2026: a **summary** (one sentence, at most 50 words, on lists and cards) and **details** (the why and when, at most 150
words, on "Read more" and the form's step card). Checked as `test:form-explanations` checks them (words, numbers in the
sources, no advice or grading word) with a scratch copy of its rules, against the rules quoted from
`docs/sources/corpus/oreg-258-98-small-claims-rules.txt`. No costs consequences (owner, 11 Dec 2026).

### 1B, Request to Change Attendance Method: incomplete (the telephone limit, the objection, what the court may do)

- **Current:** "Used by a party to ask to change how the party, their representative or a witness attends a step. The
  request sets out the party's reasons and is served and filed, with proof of service, at least 30 days before the
  hearing date."
- **Summary (draft, 30 words):** "Used by a party to ask to change the method by which the party, their representative
  or a witness for the party attends a step, setting out the party's reasons."
- **Details (draft, 100 words):** "Used by a party to ask to change the method by which the party, their representative
  or a witness for the party attends a step, setting out the party's reasons. It is served on every other party and
  filed, with proof of service, at least 30 days before the hearing date. Attendance by telephone conference is
  permitted only for a terms of payment hearing, settlement conference, motion or trial management conference. Another
  party may object in Form 1C. The court may grant or reject the request, or direct that the step be conducted by a
  different method permitted for it."
- **Sources:**
  - r. 1.07 (4): "A party may request a change in the method by which the party, the party's representative, or a
    witness for the party, is to attend a step, by serving on every other party and filing, with proof of service, a
    request in Form 1B setting out the party's reasons at least 30 days before the hearing date."
  - r. 1.07 (1), para. 3: "By telephone conference, but only in the case of a terms of payment hearing, settlement
    conference, motion or trial management conference."
  - r. 1.07 (5): "A party may object to a request under subrule (4) by serving on every other party and filing, with
    proof of service, an objection in Form 1C no later than seven days after being served with the request."
  - r. 1.07 (6): "The court may make an order, (a) granting or rejecting the request; or (b) directing that the step be
    conducted by a different method permitted for the step under subrule (1)."

### 1C, Objection to Request to Change Attendance Method: incomplete (what the court considers)

- **Current:** "Used by a party to object to a request to change how someone attends a step. It is served and filed,
  with proof of service, no later than seven days after being served with the request."
- **Summary (draft, 29 words):** "Used by a party to object to another party's request, in Form 1B, to change the
  method by which a party, their representative or a witness attends a step."
- **Details (draft, 109 words):** "Used by a party to object to another party's request, in Form 1B, to change the
  method by which a party, their representative or a witness attends a step. It is served on every other party and
  filed, with proof of service, no later than seven days after being served with the request. In deciding the request,
  the court considers any objection filed, the availability of telephone conference or video conference facilities,
  the effect of a hearing method on the court's ability to make findings, and whether a party, representative or
  witness is unable to attend by a method of attendance because of infirmity, illness or any other reason."
- **Sources:**
  - r. 1.07 (5), quoted under 1B.
  - r. 1.07 (7): "In making an order under subrule (6), the court shall consider, (a) the availability of telephone
    conference or video conference facilities; (b) the effect of a hearing method on the court's ability to make
    findings; (c) whether a party, representative or witness is unable to attend by a method of attendance because of
    infirmity, illness or any other reason; and (d) any objections filed under subrule (5)."

### 11.2A, Request for Clerk's Order on Consent: incomplete (the full list of relief, and what the request states)

- **Current:** "Asks the clerk for an order on consent granting certain kinds of relief listed in the rules, such as
  setting aside a noting in default or dismissing an action. The request is signed by all parties. If refused, the
  clerk serves the request on all parties with reasons."
- **Summary (draft, 37 words):** "Used to ask the clerk for an order, on the consent of all parties, granting relief of
  a kind the rules list, such as setting aside a noting in default or default judgment, or dismissing an action."
- **Details (draft, 148 words):** "Used to ask the clerk for an order, on the consent of all parties, granting relief the
  rules list: amending a claim or defence, or adding, deleting or substituting a party, less than 30 days before the
  originally scheduled trial date; setting aside the noting in default or default judgment against a party and any
  specified step to enforce the judgment not yet completed; restoring to the list a matter dismissed under rule 11.1;
  noting that payment has been made in full satisfaction of a judgment or terms of settlement; or dismissing an action.
  The request is signed by all parties, including any party to be added, deleted or substituted, and states that each
  party has received a copy and that no party who would be affected by the order is under disability. If the clerk
  refuses, the clerk serves the request, with reasons, on all the parties."
- **Decided (owner, 11 Dec 2026):** the full version, and the rule index quotes each provision whole
  (`scripts/forms/buildFormRuleIndex.ts`), so "30" and "11.1" are in 11.2A's own rule quote and pass
  `test:form-explanations`.
- **Sources:**
  - r. 11.2.01 (1): "The clerk shall, on the filing of a request for clerk's order on consent (Form 11.2A), make an
    order granting the relief sought, including costs, if the following conditions are satisfied: 1. The relief sought
    is, i. amending a claim or defence less than 30 days before the originally scheduled trial date, ii. adding,
    deleting or substituting a party less than 30 days before the originally scheduled trial date, iii. setting aside
    the noting in default or default judgment against a party and any specified step to enforce the judgment that has
    not yet been completed, iv. restoring a matter that was dismissed under rule 11.1 to the list, v. noting that
    payment has been made in full satisfaction of a judgment or terms of settlement, or vi. dismissing an action. 2. The
    request is signed by all parties (including any party to be added, deleted or substituted) and states, i. that each
    party has received a copy of the request, and ii. that no party that would be affected by the order is under
    disability."
  - r. 11.2.01 (3): "Where the clerk refuses to make an order, the clerk shall serve a copy of the request for clerk's
    order on consent (Form 11.2A), with reasons for the refusal, on all the parties."

### 11.3A, Notice of Discontinued Claim: incomplete (a person under disability, and a later action)

- **Current:** "Used by a plaintiff to discontinue (drop) their claim against a defendant who did not file a defence in
  time. The plaintiff serves it on all defendants who were served with the claim and files it with proof of service."
- **Summary (draft, 31 words):** "Used by a plaintiff to discontinue their claim against a defendant who did not file a
  defence to all or part of the claim with the clerk within the prescribed time."
- **Details (draft, 90 words):** "Used by a plaintiff to discontinue their claim against a defendant who did not file a
  defence to all or part of the claim with the clerk within the prescribed time. It is served on all defendants who
  were served with the claim, and filed with proof of service. A claim may not be discontinued by or against a person
  under disability, except with leave of the court. The discontinuance is not a defence to a later action on the
  matter, unless an order granting leave to discontinue provides otherwise."
- **Sources:**
  - r. 11.3.01 (1): "A plaintiff may discontinue his or her claim against a defendant who fails to file a defence to all
    or part of the claim with the clerk within the prescribed time by, (a) serving a notice of discontinued claim (Form
    11.3A) on all defendants who were served with the claim; and (b) filing the notice with proof of service."
  - r. 11.3.01 (2): "A claim may not be discontinued by or against a person under disability, except with leave of the
    court."
  - r. 11.3.02: "The discontinuance of a claim is not a defence to a subsequent action on the matter, unless an order
    granting leave to discontinue provides otherwise."

### The reasons beside the blank boxes of 1B, 1C, 11.2A and 11.3A

No new words. Every blank box reuses an existing reason from `FORM_BOX_WHY` (`claimNumberNotHeld`,
`courtOfficeNotHeld`, `fillByHand`, `fillByHandIfItApplies`, `writtenOnTheDay`, `signedByHand`, `forTheCourtOffice`).

## 16. Forms 20C, 20D, 20E and 20P: the library's descriptions (added 11 Dec 2026)

**Status: APPROVED by the site owner, 11 Dec 2026** (reviewing Lane B report 6: "APPROVED word for word"; every rule
quote checked against the saved rules), and in the library as approved: each form's summary and
details below are its `summary` and `details` in `src/lib/content-library/forms/formSummaries.json`, word for word.
Recorded in `docs/status/needs-review-wording.md` s. 7. *Before approval:* Each draft gives a summary (one sentence, at most 50
words) and details (at most 150 words), checked as in section 15, against rule 20 and r. 8.01 (8) quoted from
`docs/sources/corpus/oreg-258-98-small-claims-rules.txt`. No costs consequences.

### 20C, Writ of Seizure and Sale of Personal Property: incomplete (leave after six years, what the writ shows, how long it lasts)

- **Current:** "Issued by the clerk to a bailiff at the creditor's request if there is default under an order for the payment or
  recovery of money, supported by an affidavit (Form 20P) stating the amount still owing. More than six years after
  the order, leave of the court is required."
- **Summary (draft, 33 words):** "Issued by the clerk to a bailiff, at the creditor's request, when there is default under an order for the payment
  or recovery of money, to seize and sell the debtor's personal property."
- **Details (draft, 134 words):** "Issued by the clerk to a bailiff, at the creditor's request, when there is default under an order for the payment
  or recovery of money, to seize and sell the debtor's personal property. The request is supported by an affidavit
  for enforcement request (Form 20P) stating the amount still owing, and the bailiff enforces the writ for the
  amount owing, post-judgment interest and the bailiff's fees and expenses. If more than six years have passed since
  the order was made, it may be issued only with leave of the court. The writ shows the creditor's name, address and
  telephone number, and those of the creditor's representative, if any. It expires on the sixth anniversary of its
  issue unless it is renewed before then by filing a request to renew (Form 20N) with the bailiff."
- **Sources:**
  - r. 20.06 (1): "If there is default under an order for the payment or recovery of money, the clerk shall, at the
    creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing,
    issue to a bailiff a writ of seizure and sale of personal property (Form 20C), and the bailiff shall enforce the
    writ for the amount owing, postjudgment interest and the bailiff's fees and expenses."
  - r. 20.06 (1.1): "If more than six years have passed since the order was made, a writ of seizure and sale of
    personal property may be issued only with leave of the court."
  - r. 20.06 (1.3): "A writ of seizure and sale of personal property shall show the creditor's name, address and
    telephone number and the name, address and telephone number of the creditor's representative, if any."
  - r. 20.06 (2): "A writ of seizure and sale of personal property expires on the sixth anniversary of the date of
    its issue or, if it is renewed under subrule (3), on the sixth anniversary of the date on which it would have
    expired had it not been renewed."
  - r. 20.06 (3): "A writ of seizure and sale of personal property that is filed with the bailiff may be renewed
    before its expiration by filing a request to renew a writ of seizure and sale (Form 20N) with the bailiff."

### 20D, Writ of Seizure and Sale of Land: incomplete (leave after six years, how long it lasts)

- **Current:** "Used to enforce an order to pay money through the seizure and sale of land. The clerk issues it to the sheriff at
  the creditor's request, supported by an affidavit stating the amount still owing."
- **Summary (draft, 35 words):** "Issued by the clerk, at the creditor's request, to the sheriff the creditor specifies, when an order for the
  payment or recovery of money is unsatisfied, for the seizure and sale of the debtor's land."
- **Details (draft, 104 words):** "Issued by the clerk, at the creditor's request, to the sheriff the creditor specifies, when an order for the
  payment or recovery of money is unsatisfied, for the seizure and sale of the debtor's land. The request is
  supported by an affidavit for enforcement request (Form 20P) stating the amount still owing. If more than six
  years have passed since the order was made, it may be issued only with leave of the court. It expires on the sixth
  anniversary of its issue unless it is renewed; one way is to file a request to renew (Form 20N) with the sheriff
  before it expires."
- **Sources:**
  - r. 20.07 (1): "If an order for the payment or recovery of money is unsatisfied, the clerk shall at the
    creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing,
    issue to the sheriff specified by the creditor a writ of seizure and sale of land (Form 20D)."
  - r. 20.07 (1.1): "If more than six years have passed since the order was made, a writ of seizure and sale of land
    may be issued only with leave of the court."
  - r. 20.07 (3): "A writ of seizure and sale of land expires on the sixth anniversary of the date of its issue or,
    if it is renewed under subrule (4), on the sixth anniversary of the date on which it would have expired had it
    not been renewed."
  - r. 20.07 (4): "Instead of being renewed under the Rules of Civil Procedure in accordance with subrule (2), a
    writ of seizure and sale of land that is filed with the sheriff may be renewed before its expiration by filing a
    request to renew a writ of seizure and sale (Form 20N) with the sheriff."

### 20E, Notice of Garnishment: incomplete (where it is obtained, one debtor and one garnishee, leave, service)

- **Current:** "Issued by the clerk, naming a garnishee, after the creditor files an affidavit (Form 20P). Leave is needed if
  more than six years have passed since the order or enforcement is subject to a condition. Served with Form 20P on
  the debtor and Form 20F on the garnishee."
- **Summary (draft, 33 words):** "Issued by the clerk, naming a garnishee, so that a creditor can enforce an order for the payment or recovery of
  money by garnishment of debts payable to the debtor by other persons."
- **Details (draft, 141 words):** "Issued by the clerk, naming a garnishee, so that a creditor can enforce an order for the payment or recovery of
  money by garnishment of debts payable to the debtor by other persons. The creditor files an affidavit for
  enforcement request (Form 20P), naming one debtor and one garnishee, with the clerk of a court in the territorial
  division in which the debtor resides or carries on business, and a certificate of judgment (Form 20A) if the order
  was made in another territorial division. If more than six years have passed since the order was made, or its
  enforcement is subject to a condition, it may be issued only with leave of the court. The creditor serves it on
  the garnishee with a garnishee's statement (Form 20F), and on the debtor with the affidavit within five days of
  serving the garnishee."
- **Sources:**
  - r. 20.08 (1): "A creditor may enforce an order for the payment or recovery of money by garnishment of debts
    payable to the debtor by other persons."
  - r. 20.08 (3): "A creditor who seeks to enforce an order by garnishment shall file with the clerk of a court in
    the territorial division in which the debtor resides or carries on business, (a) an affidavit for enforcement
    request (Form 20P) naming one debtor and one garnishee and stating, … and (b) a certificate of judgment (Form
    20A), if the order was made in another territorial division."
  - r. 20.08 (2.1): "If more than six years have passed since the order was made, or if its enforcement is subject
    to a condition, a notice of garnishment may be issued only with leave of the court."
  - r. 20.08 (4): "On the filing of the documents required by subrule (3), the clerk shall issue a notice of
    garnishment (Form 20E) naming as garnishee the person named in the affidavit."
  - r. 8.01 (8): "A notice of garnishment (Form 20E) shall be served by the creditor, (a) together with a sworn
    affidavit for enforcement request (Form 20P), on the debtor, … and (b) together with a garnishee's statement
    (Form 20F), on the garnishee, …"
  - r. 20.08 (6.1): "The creditor shall serve the notice of garnishment on the debtor within five days of serving it
    on the garnishee."

### 20P, Affidavit for Enforcement Request: incomplete (what it supports, and what it states for a garnishment)

- **Current:** "A sworn statement stating the amount still owing, used to support a creditor's requests to the clerk to enforce
  an order to pay money. It is also served on the debtor with a notice of garnishment."
- **Summary (draft, 27 words):** "A sworn affidavit stating the amount still owing, which supports a creditor's request to the clerk to enforce an
  order for the payment or recovery of money."
- **Details (draft, 129 words):** "A sworn affidavit stating the amount still owing, which supports a creditor's request to the clerk to enforce an
  order for the payment or recovery of money. It supports a request for a certificate of judgment (Form 20A), a writ
  of seizure and sale of personal property (Form 20C) or of land (Form 20D), or a notice of garnishment (Form 20E).
  For a garnishment, it names one debtor and one garnishee and states, among other things, the date of the order and
  the amount awarded, the rate of post-judgment interest, the payments received since the order, the amount owing,
  and the creditor's belief that the garnishee is or will become indebted to the debtor, with the grounds. It is
  served on the debtor together with the notice of garnishment."
- **Sources:**
  - r. 20.04 (1), 20.06 (1), 20.07 (1) and 20.08 (3) (a): each request (a certificate of judgment, Form 20A; a writ
    of seizure and sale of personal property, Form 20C, or of land, Form 20D; a notice of garnishment, Form 20E) is
    "supported by an affidavit for enforcement request (Form 20P) stating the amount still owing" (20.08 (3) (a):
    filed with it).
  - r. 20.08 (3) (a): "an affidavit for enforcement request (Form 20P) naming one debtor and one garnishee and
    stating, (i) the date of the order and the amount awarded, (ii) the territorial division in which the order was
    made, (iii) the rate of postjudgment interest payable, (iv) the total amount of any payments received since the
    order was granted, (v) the amount owing, including postjudgment interest, (vi) the name and address of the named
    garnishee to whom a notice of garnishment is to be directed, (vii) the creditor's belief that the named
    garnishee is or will become indebted to the debtor, and the grounds for the belief, and (viii) any particulars
    of the debts that are known to the creditor"
  - r. 8.01 (8) (a): a notice of garnishment is served on the debtor "together with a sworn affidavit for
    enforcement request (Form 20P)".

### The reasons beside the blank boxes of 20C, 20D, 20E and 20P

No new words. Every blank box reuses an existing reason from `FORM_BOX_WHY` (`claimNumberNotHeld`,
`courtOfficeNotHeld`, `fillByHand`, `fillByHandIfItApplies`, `writtenOnTheDay`, `signedByHand`, `forTheCourtOffice`).

## 17. Forms 20H, 20I, 20L, 20M and 20R: the library's descriptions (added 11 Dec 2026)

**Status: APPROVED by the site owner, 11 Dec 2026** (reviewing Lane B report 6: "APPROVED word for word"; every rule
quote checked against the saved rules, and 20R against its printed form), and in the library as approved: each form's summary and
details below are its `summary` and `details` in `src/lib/content-library/forms/formSummaries.json`, word for word.
Recorded in `docs/status/needs-review-wording.md` s. 7. *Before approval:* Each draft gives a summary (one sentence, at most 50
words) and details (at most 150 words), checked as in section 15, against rules 8.01, 9.03, 20.02, 20.08 and 20.10
quoted from `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`, and for 20R the form's own printed words. No
costs consequences.

### 20H, Notice of Examination: incomplete (what goes with the request, the financial information form, what is asked, who may be examined)

- **Current:** "Issued by the clerk at a creditor's request, when there is default under an order to pay money, directed
  to the debtor or another person to be examined. The creditor serves it personally or by an alternative to personal
  service."
- **Summary (draft, 32 words):** "Issued by the clerk, at the creditor's request, when there is default under an order
  for the payment or recovery of money, directed to the debtor or another person to be examined."
- **Details (draft, 150 words):** "Issued by the clerk, at the creditor's request, when there is default under an order
  for the payment or recovery of money, directed to the debtor or another person to be examined. The request is
  accompanied by an affidavit for enforcement request (Form 20P) and, if the order was made in another territorial
  jurisdiction, a certificate of judgment (Form 20A). The creditor serves it on the debtor or person to be examined
  personally or by an alternative to personal service, together with a blank financial information form (Form 20I) if
  the person to be examined is the debtor and the debtor is an individual. The person served must be prepared to
  answer questions about matters such as the reason for nonpayment, the debtor's income and property, and the debts
  owed to and by the debtor. An officer or director of a corporate debtor may be examined on the debtor's behalf."
- **Sources:**
  - r. 20.10 (1): "If there is default under an order for the payment or recovery of money, the clerk of a court in
    the territorial division in which the debtor or other person to be examined resides or carries on business shall,
    at the creditor's request, issue a notice of examination (Form 20H) directed to the debtor or other person."
  - r. 20.10 (2): "The creditor's request shall be accompanied by, (a) an affidavit for enforcement request (Form 20P)
    setting out, … and (b) a certificate of judgment (Form 20A), if the order was made in another territorial
    jurisdiction."
  - r. 8.01 (10): "A notice of examination (Form 20H) shall be served by the creditor on the debtor or person to be
    examined personally as provided in rule 8.02 or by an alternative to personal service as provided in rule 8.03."
  - r. 8.01 (11): "If the person to be examined is the debtor and the debtor is an individual, the creditor shall serve
    the notice of examination on the debtor together with a blank financial information form (Form 20I)."
  - r. 20.10 (4): "The debtor, any other persons to be examined and any witnesses whose evidence the court considers
    necessary may be examined in relation to, (a) the reason for nonpayment; (b) the debtor's income and property;
    (c) the debts owed to and by the debtor; …"; r. 20.10 (4.1) (a): a person served "shall, (a) inform himself or
    herself about the matters mentioned in subrule (4) and be prepared to answer questions about them".
  - r. 20.10 (5): "An officer or director of a corporate debtor, … may be examined on the debtor's behalf in relation to
    the matters set out in subrule (4)."

### 20I, Financial Information Form: incomplete (the supporting documents, and the terms of payment hearing)

- **Current:** "A form an individual debtor completes for an examination, serving it on the creditor but not filing it
  with the court, and giving a copy to the judge. The clerk also serves it on an individual defendant with a notice of
  hearing."
- **Summary (draft, 30 words):** "A financial information form that a debtor who is an individual completes for an
  examination, serving it on the creditor requesting the examination but not filing it with the court."
- **Details (draft, 120 words):** "A financial information form that a debtor who is an individual completes for an
  examination, serving it on the creditor requesting the examination but not filing it with the court. The debtor also
  provides a copy of it to the judge presiding at the examination hearing, and brings to the hearing the documents
  necessary to support the information in it. The creditor serves a blank copy on the debtor together with the notice
  of examination (Form 20H). The clerk also serves it on a defendant who is an individual together with the notice of
  a terms of payment hearing; the defendant completes it and serves it on the creditor before the hearing, but does
  not file it with the court."
- **Sources:**
  - r. 20.10 (4.1) (b): "in the case of an examination of a debtor who is an individual, complete a financial
    information form (Form 20I) and, (i) serve it on the creditor requesting the examination, but not file it with the
    court, and (ii) provide a copy of it to the judge presiding at the examination hearing."
  - r. 20.10 (4.2): "A debtor required under clause (4.1) (b) to complete a financial information form (Form 20I) shall
    bring such documents to the examination hearing as are necessary to support the information that he or she
    provides in the financial information form."
  - r. 8.01 (11): as for 20H.
  - r. 9.03 (3): "… a request to clerk (Form 9B) for a terms of payment hearing …"; r. 9.03 (4.2): "The clerk shall
    serve a financial information form (Form 20I) on the defendant, together with the notice of hearing, if the
    defendant is an individual."; r. 9.03 (4.3): "Where a defendant receives a financial information form under
    subrule (4.2), he or she shall complete it and serve it on the creditor before the hearing, but shall not file it
    with the court."

### 20L, Notice of Default of Payment: incomplete (what follows a default under each)

- **Current:** "Served by a creditor or plaintiff on a debtor or defendant who fails to make payments as required under
  a payment proposal or an order for periodic payment."
- **Summary (draft, 46 words):** "Served on the debtor by the creditor when the debtor fails to make payments under an
  order for periodic payment, or on the defendant by the plaintiff when the defendant fails to make payment in
  accordance with a proposal of terms of payment in the defence."
- **Details (draft, 147 words):** "Served on the debtor by the creditor when the debtor fails to make payments under an
  order for periodic payment, or on the defendant by the plaintiff when the defendant fails to make payment in
  accordance with a proposal of terms of payment in the defence. For an order for periodic payment, the creditor files
  a copy of it together with an affidavit of default of payment (Form 20M), and the order terminates on the day that
  is 15 days after the debtor is served, unless a consent (Form 13B) in which the creditor waives the default is filed
  within the 15-day period. For a proposal the plaintiff did not dispute, the clerk signs judgment for the unpaid
  balance of the undisputed amount once the plaintiff files an affidavit of default of payment swearing, among other
  things, that 15 days have passed since the notice was served."
- **Rule index (owner, 11 Dec 2026):** "(Form 13B)" stays. r. 20.02 (4) governs Form 20L: it is about "the notice of
  default of payment" that r. 20.02 (3) names as Form 20L. The index links a provision that names a form by its title,
  in a rule where an earlier subrule names the form's number, to that form too, quoted whole and checked word for word
  (branch `forms/rule-index-whole-provision`). With that link (merged in #740), r. 20.02 (4) is one of 20L's rules and its "13"
  passes `test:form-explanations`. Approved with "(Form 13B)" (owner, 11 Dec 2026).
- **Sources:**
  - r. 20.02 (3): "The creditor may serve the debtor with a notice of default of payment (Form 20L) in accordance with
    subrule 8.01 (14) and file a copy of it, together with an affidavit of default of payment (Form 20M), if the debtor
    fails to make payments under an order for periodic payment."
  - r. 20.02 (4): "An order for periodic payment terminates on the day that is 15 days after the creditor serves the
    debtor with the notice of default of payment, unless a consent (Form 13B) in which the creditor waives the default
    is filed within the 15-day period."
  - r. 9.03 (2): "If the plaintiff does not dispute the proposal within the 20-day period referred to in subrule (3),
    (a) the defendant shall make payment in accordance with the proposal as if it were a court order; (b) the plaintiff
    may serve a notice of default of payment (Form 20L) on the defendant if the defendant fails to make payment in
    accordance with the proposal; and (c) the clerk shall sign judgment for the unpaid balance of the undisputed amount
    on the filing of an affidavit of default of payment (Form 20M) by the plaintiff swearing, (i) that the defendant
    failed to make payment in accordance with the proposal, (ii) to the amount paid by the defendant and the unpaid
    balance, and (iii) that 15 days have passed since the defendant was served with a notice of default of payment."

### 20M, Affidavit of Default of Payment: incomplete (what the plaintiff swears, and what the creditor files it with)

- **Current:** "A sworn statement filed when payments were not made as required under a payment proposal or an order for
  periodic payment. For a proposal, it states the amount paid and the unpaid balance."
- **Summary (draft, 37 words):** "A sworn affidavit of default of payment, filed by a plaintiff or creditor when payments
  are not made in accordance with a proposal of terms of payment in the defence, or under an order for periodic
  payment."
- **Details (draft, 132 words):** "A sworn affidavit of default of payment, filed by a plaintiff or creditor when payments
  are not made in accordance with a proposal of terms of payment in the defence, or under an order for periodic
  payment. For a proposal the plaintiff did not dispute, the clerk signs judgment for the unpaid balance of the
  undisputed amount on its filing, with the plaintiff swearing that the defendant failed to make payment in accordance
  with the proposal, to the amount paid by the defendant and the unpaid balance, and that 15 days have passed since the
  defendant was served with a notice of default of payment (Form 20L). For an order for periodic payment, the creditor
  files it together with a copy of the notice of default of payment served on the debtor."
- **Sources:** r. 9.03 (2) and r. 20.02 (3), as quoted for 20L.

### 20R, Notice of Termination of Garnishment: incomplete (what it says)

- **Current:** "Served by a creditor on the garnishee and the clerk once the amount owing under an order enforced by
  garnishment is paid."
- **Summary (draft, 26 words):** "Served by the creditor on the garnishee and on the clerk immediately once the amount
  owing under an order that is enforced by garnishment is paid."
- **Details (draft, 73 words):** "Served by the creditor on the garnishee and on the clerk immediately once the amount
  owing under an order that is enforced by garnishment is paid. It names the garnishee, the court location whose clerk
  receives it, the date of the notice of garnishment or notice of renewal of garnishment being ended, and the debtor,
  and tells the garnishee that the garnishment is terminated and not to make any further payments under it."
- **Sources:**
  - r. 20.08 (20.2): "Once the amount owing under an order that is enforced by garnishment is paid, the creditor shall
    immediately serve a notice of termination of garnishment (Form 20R) on the garnishee and on the clerk."
  - Form 20R (RSCC-20R-E (2019/05), `docs/sources/forms/rscc-20r-e-0519.pdf`), its printed words: "TO (Name of
    garnishee) AND TO the clerk of the (Name of court location) Small Claims Court: The Notice of Garnishment/Notice of
    Renewal of Garnishment dated … served on you with respect to the debt of (the debtor) is terminated and you are not
    to make any further payments under it."

### The reasons beside the blank boxes of 20H, 20I, 20L, 20M and 20R

No new words. Every blank box reuses an existing reason from `FORM_BOX_WHY` (`claimNumberNotHeld`,
`courtOfficeNotHeld`, `fillByHand`, `fillByHandIfItApplies`, `writtenOnTheDay`, `signedByHand`, `forTheCourtOffice`),
and 20I's name box for a company reuses "Not used for a company." (the words Form 11B's debtor boxes already show,
`enforcementBoxes.ts`).

## 18. Family Forms 8A, 10A and 12: the library's descriptions (added 11 Dec 2026)

**Status: DRAFT, waiting for the site owner's approval.** Nothing below is in the library yet. Each draft gives a summary
(one sentence, at most 50 words) and details (at most 150 words), counted the same way as section 15. The quotes come
from rules 6, 10, 12, 36 and 38, in `docs/sources/corpus/family-law-rules.txt`, and from each form's own printed words
(the PDFs saved under `docs/sources/forms/`). No costs consequences: r. 12 (3), the printed note on Form 12, and Form
10A's "dismissed with costs" are left out, under the owner's rule of 11 Dec.

### Family 8A, Application (Divorce): incomplete (simple or joint, who serves it, what the court needs before a divorce)

- **Current:** "An application form a person files to start a divorce case."
- **Summary (draft, 35 words):** "An application to start a divorce case: a simple application in which one spouse
  asks only for a divorce, naming the other spouse as respondent, or a joint application by both spouses with no
  respondent."
- **Details (draft, 120 words):** "An application to start a divorce case: a simple application in which one spouse
  asks only for a divorce, naming the other spouse as respondent, or a joint application by both spouses with no
  respondent. In a joint application, the divorce and any other order asked for are made only with the consent of both
  spouses. Unless an exception applies, special service of the application is carried out by someone other than the
  party who has to serve it. The court does not grant a divorce until a marriage certificate (or an explanation in the
  application of why one is impractical to obtain) and a report on earlier divorce cases from the Central Registry of
  Divorce Proceedings have been filed."
- **Sources:**
  - r. 8 (1): "To start a case, a person shall file an application (Form 8, 8A, 8B, …)."
  - r. 36 (1): "Either spouse may start a divorce case by, (a) filing an application naming the other spouse as a
    respondent; or (b) filing a joint application with no respondent."
  - r. 36 (2): "In a joint application, the divorce and any other order sought shall be made only with the consent of
    both spouses."
  - r. 6 (4.1) 1: "Subject to subrule (4.2), special service of the following documents shall be carried out by a person
    other than the party required to serve the document: 1. An application (Form 8, 8A, …)". r. 6 (4.2): it does not
    apply if the party serving or the person served is one referred to in clause 8 (6) (c), "or (b) the court orders
    otherwise."
  - r. 36 (4): "The court shall not grant a divorce until the following have been filed: 1. A marriage certificate or
    marriage registration certificate, unless the application states that it is impractical to obtain a certificate
    and explains why. 2. A report on earlier divorce cases started by either spouse, issued under the Central Registry
    of Divorce Proceedings Regulations (Canada)."
  - Form 8A (FLR 8A, April 1, 2024, `docs/sources/forms/flr-8a-apr24-en-fil.pdf`), its printed words: "Application
    (Divorce)", "Simple (divorce only)", "Joint", and "USE THIS FRAME ONLY IF THE APPLICANT'S ONLY CLAIM IN THIS CASE
    IS FOR DIVORCE."

### Family 10A, Reply: incomplete (what it says)

- **Current:** "A reply a party may serve and file to respond to a claim made in an answer. The rules say this may be
  done within 10 days after being served with an answer."
- **Summary (draft, 26 words):** "A reply a party may serve and file, within 10 days after being served with an answer,
  in response to a claim made in the answer."
- **Details (draft, 82 words):** "A reply a party may serve and file, within 10 days after being served with an answer,
  in response to a claim made in the answer. In it, the party filing the reply names the claims in the answer they
  agree with and those they do not agree with, by the numbers beside the boxes in the answer form, and sets out in
  numbered paragraphs the important facts supporting their position. It is filed by the applicant or by an added
  respondent."
- **Sources:**
  - r. 10 (6): "A party may, within 10 days after being served with an answer, serve and file a reply (Form 10A) in
    response to a claim made in the answer."
  - Form 10A (FLR-10A-E (2005/09), `docs/sources/forms/flr-10a-e.pdf`), its printed words: "Form 10A: Reply By
    applicant / added respondent"; "2. I agree with the following claim(s) made by the respondent in his/her answer:
    (Refer to the numbers alongside the boxes on page 3 of the answer form.)"; "3. I do not agree with the following
    claim(s) made by the respondent"; "5. The important facts supporting my position in paragraph 3 are as follows:
    (In numbered paragraphs, set out the reasons for your position. …)".

### Family 12, Notice of Withdrawal: incomplete (who it is served on, special and child parties)

- **Current:** "Used by a party who does not want to continue with all or part of a case to withdraw all or part of an
  application, answer or reply. It is also used to withdraw an appeal."
- **Summary (draft, 34 words):** "Served on every other party and filed by a party who does not want to continue with
  all or part of a case, to withdraw all or part of the application, answer or reply."
- **Details (draft, 90 words):** "Served on every other party and filed by a party who does not want to continue with
  all or part of a case, to withdraw all or part of the application, answer or reply. An appellant also uses it to
  withdraw an appeal. The application, answer or reply of a special party or a child party may be withdrawn only with
  the court's permission, and the motion for permission is also served on the Public Guardian and Trustee, for a
  special party, or the Children's Lawyer, for a child party."
- **Sources:**
  - r. 12 (1): "A party who does not want to continue with all or part of a case may withdraw all or part of the
    application, answer or reply by serving a notice of withdrawal (Form 12) on every other party and filing it."
  - r. 38 (31): "The appellant may withdraw an appeal by serving a notice of withdrawal (Form 12) on every other party
    and filing it."
  - r. 12 (2): "The application, answer or reply of a special party or a child party may be withdrawn (whether in whole
    or in part) only with the court's permission, and the notice of motion for permission shall be served on every
    other party and on, (a) the Public Guardian and Trustee, in the case of a special party; or (b) the Children's
    Lawyer, in the case of a child party."

### The reasons beside the blank boxes of Family 8A, 10A and 12

No new words. Every blank box reuses an existing reason from `FORM_BOX_WHY` (`fillByHand`, `fillByHandIfItApplies`,
`childrenByHand`, `divorceGroundsByHand`, `ordersYouAskFor`, `ordersInYourWords`, `claimFactsInYourWords`,
`positionByHand`, `positionFactsInYourWords`, `completedWhenIssued`), or the reasons the Family helpers already give for
Forms 8, 10 and 13.

## 19. Family Forms 14, 14A, 14C and 35.1: the library's descriptions (added 11 Dec 2026)

**Status: Family 14, 14A and 35.1 APPROVED by the site owner, 12 Dec 2026** (reviewing Lane B report 10: "APPROVED word
for word"; every quote checked against `family-law-rules.txt`), and in the library as approved: each one's summary and
details below are its `summary` and `details` in `src/lib/content-library/forms/formSummaries.json`, word for word.
(Form 14's map stayed held until the filler drew accented names, but its library description is not part of the map.
The map shipped on 12 Dec 2026, after the filler fix #755.)
**Family 14C: a revised details draft, waiting for approval** (below): the owner asked on 12 Dec for the exception of
r. 14 (11.0.1) to be named in plain words, trimmed elsewhere to stay within 150 words, with nothing else changed.
Counted as in section 15. The quotes come from rules 14 and 35.1, in `docs/sources/corpus/family-law-rules.txt`, and from Form 14A's printed words.
No costs consequences: Form 14C's printed note ("Failure to comply with the Family Law Rules may result in a cost order")
and its costs confirmation are left out, under the owner's rule of 11 Dec.

### Family 14, Notice of Motion: incomplete (the motion form instead, when to serve and file, the response)

- **Current:** "The notice used to bring a motion. The rules say a motion requires a notice of motion and an affidavit,
  and may be supported by additional evidence."
- **Summary (draft, 35 words):** "The notice of motion a party uses to bring a motion, which, whether made with or without
  notice, requires the notice of motion and an affidavit (Form 14A) and may be supported by additional evidence."
- **Details (draft, 133 words):** "The notice of motion a party uses to bring a motion, which, whether made with or without
  notice, requires the notice of motion and an affidavit (Form 14A) and may be supported by additional evidence. If a
  motion is limited to procedural, uncomplicated or unopposed matters, the party making it may use a motion form (Form
  14B) instead of a notice of motion and affidavit. For a motion with notice, the party making it serves the documents
  on all other parties not later than six days before the motion date, and files them as soon as possible after
  service, but not later than four days before the motion date. A response to a motion made using a notice of motion is
  served and filed not later than four days before the motion date."
- **Sources:**
  - r. 14 (9): "A motion, whether made with or without notice, (a) requires a notice of motion (Form 14) and an
    affidavit (Form 14A); and (b) may be supported by additional evidence."
  - r. 14 (10): "If a motion is limited to procedural, uncomplicated or unopposed matters, the party making the motion
    may use a motion form (Form 14B) instead of a notice of motion and affidavit."
  - r. 14 (11): "A party making a motion with notice shall, (a) serve the documents mentioned in subrule (9) or (10) on
    all other parties, not later than six days before the motion date; (b) file the documents as soon as possible after
    service, but not later than four days before the motion date; …"
  - r. 14 (11.3): "A response by a person to a motion made using a notice of motion (Form 14) shall be served and filed
    not later than four days before the motion date."

### Family 14A, Affidavit (General): incomplete (what it holds, information from someone else)

- **Current:** "The general affidavit form. The rules say a motion requires a notice of motion and an affidavit, and the
  rules also use this form in other situations."
- **Summary (draft, 38 words):** "The general affidavit, in which the person signing it swears or affirms statements of
  fact in numbered paragraphs, used with a notice of motion (Form 14) and wherever else the rules call for an affidavit
  in Form 14A."
- **Details (draft, 109 words):** "The general affidavit, in which the person signing it swears or affirms statements of
  fact in numbered paragraphs, used with a notice of motion (Form 14) and wherever else the rules call for an affidavit
  in Form 14A. An affidavit for use on a motion contains, as much as possible, only information within the personal
  knowledge of the person signing it. It may also contain information the person learned from someone else, but only if
  the source of the information is identified by name and the affidavit states that the person believes the
  information is true, and, on a contempt motion, the information is not likely to be disputed."
- **Sources:**
  - r. 14 (9) (a), as quoted for Form 14. Other rules that call for it, for example: r. 1.3 (7) (b), r. 1.3 (10) (a),
    r. 34 (16) (d), (e) (adoption), r. 37 (4) (b), r. 43 (16).
  - r. 14 (18): "An affidavit for use on a motion shall, as much as possible, contain only information within the
    personal knowledge of the person signing the affidavit."
  - r. 14 (19): "The affidavit may also contain information that the person learned from someone else, but only if,
    (a) the source of the information is identified by name and the affidavit states that the person signing it believes
    the information is true; and (b) in addition, if the motion is a contempt motion under rule 31, the information is
    not likely to be disputed."
  - Form 14A (FLR 14A, Sept. 1, 2005, `docs/sources/forms/flr-14a-sept105-en-fil.pdf`), its printed words: "and I
    swear/affirm that the following is true: Set out the statements of fact in consecutively numbered paragraphs."

### Family 14C, Confirmation of Motion: incomplete (the deadline, conferring, how it is given, a motion not confirmed)

- **Current:** "A confirmation of motion that a party gives to the clerk, after giving a copy to every other party. If it
  is no longer correct, a corrected confirmation is given."
- **Summary (draft, 35 words):** "The confirmation of motion that the party making a motion with notice gives to the
  clerk not later than 2 p.m. three days before the motion date, after giving a copy to every other party."
- **Details (draft, 145 words):** "The confirmation of motion that the party making a motion with notice gives to the
  clerk not later than 2 p.m. three days before the motion date, after giving a copy to every other party. The party
  confers or makes best efforts to confer, orally or in writing, with every other party about the issues in dispute in
  the motion, unless a court order prohibits that communication or there is a risk of domestic violence by a party who
  is not represented by a licensed representative. It is given by delivering it to the court office, by email to the
  court office, or through the Justice Services Online website or the Ontario Courts Public Portal, whichever is
  available. Unless the court orders otherwise, a motion is not heard if it is not confirmed. A confirmation that is no
  longer correct is corrected, if possible immediately."
- **Details (revised draft, 12 Dec 2026, 149 words), waiting for approval:** "The confirmation of motion that the party
  making a motion with notice gives to the clerk not later than 2 p.m. three days before the motion date, after giving
  a copy to every other party. In most child protection cases, that copy is not required. The party confers or makes
  best efforts to confer, orally or in writing, with every other party about the issues in dispute in the motion,
  unless a court order prohibits that communication or there is a risk of domestic violence by a party who is not
  represented by a licensed representative. It is delivered or emailed to the court office, or submitted through the
  Justice Services Online website or the Ontario Courts Public Portal, whichever is available. Unless the court orders
  otherwise, a motion is not heard if it is not confirmed. A confirmation that is no longer correct is corrected, if
  possible immediately."
  - What changed from the first draft: the new second sentence, from r. 14 (11.0.1) (below; "most" because the
    exception has its own exception, applications under ss. 53.1 to 53.5 of O. Reg. 155/18); and, to stay within 150
    words, "It is given by delivering it to the court office, by email to the court office, or through" became "It is
    delivered or emailed to the court office, or submitted through" (r. 14 (11) (e) (i) to (iii)). The summary and
    everything else are unchanged.
- **Sources:**
  - r. 14 (11): "A party making a motion with notice shall, … (c) confer or make best efforts to confer orally or in
    writing with every other party about the issues that are in dispute in the motion, unless the party is prohibited
    from such communication by a court order or there is a risk of domestic violence by a party who is not represented
    by a licensed representative; (d) before giving the clerk confirmation of the motion in Form 14C under clause (e),
    give a copy of the confirmation of motion to every other party using mail, fax, email or any other method, subject
    to subrule (11.0.1); and (e) not later than 2 p.m. three days before the motion date, give the clerk the
    confirmation of motion (Form 14C) by, (i) delivering it to the court office, (ii) sending it to the court office by
    email, or (iii) submitting it through the Justice Services Online website or through the Ontario Courts Public
    Portal, whichever is available."
  - r. 14 (11.0.1): "Clause (11) (d) does not apply with respect to child protection cases, other than applications for
    an order under sections 53.1 to 53.5 of Ontario Regulation 155/18 (General Matters Under the Authority of the
    Lieutenant Governor in Council) made under the Child, Youth and Family Services Act, 2017." (Named in the revised
    details, at the owner's request of 12 Dec 2026.)
  - r. 14 (11.1): "Unless the court orders otherwise, a motion shall not be heard if confirmation of the motion is not
    given to the clerk in accordance with clause (11) (e)."
  - r. 14 (11.2): "If a party who has given a confirmation of motion determines at any time before the motion is heard
    that the confirmation is no longer correct, the party shall, if possible, immediately, (a) give a copy of the
    corrected confirmation of motion in Form 14C to every other party … and subsequently give the clerk the corrected
    confirmation of motion …"

### Family 35.1, Affidavit (decision-making responsibility, parenting time, contact): incomplete (Form 35.1A, the police records check)

- **Current:** "An affidavit a party claiming decision-making responsibility, parenting time or contact with a child
  serves and files with the claim. A non-parent claiming decision-making responsibility attaches a police records check
  or other proof set out in the rules."
- **Summary (draft, 36 words):** "An affidavit that a party making a claim about decision-making responsibility, parenting
  time or contact with a child serves and files with the application, answer or motion to change a final order that
  contains the claim."
- **Details (draft, 131 words):** "An affidavit that a party making a claim about decision-making responsibility, parenting
  time or contact with a child serves and files with the application, answer or motion to change a final order that
  contains the claim. If the child or any party to the case has been involved in a child protection case or has
  received services from a child protection agency, the party also serves and files an affidavit in Form 35.1A, which
  is not filed in the continuing record. A person who claims decision-making responsibility for a child and is not the
  child's parent attaches to Form 35.1 a police records check obtained not more than 60 days before starting the claim,
  or, if it was requested for the claim but has not been received, proof of the request."
- **Sources:**
  - r. 35.1 (1): "If an application, answer or motion to change a final order contains a claim respecting
    decision-making responsibility, parenting time or contact with respect to a child, the party making the claim shall
    serve and file with the document that contains the claim, (a) an affidavit in Form 35.1 and, if the child or any
    party to the case has been involved in a child protection case or has received services from a child protection
    agency, an affidavit in Form 35.1A; and (b) any other documents required by this rule."
  - r. 35.1 (2): "Form 35.1A shall not be filed in the continuing record."
  - r. 35.1 (3): "Every person who makes a claim for decision-making responsibility with respect to a child and who is
    not a parent of the child shall attach to Form 35.1, (a) a police records check obtained not more than 60 days
    before the person starts the claim; or (b) if the person requested the police records check for the purposes of the
    claim but has not received it by the time the person starts the claim, proof of the request."

### The reasons beside the blank boxes of Family 14, 14A, 14C and 35.1

No new words. Every blank box reuses an existing reason from `FORM_BOX_WHY` (`fillByHand`, `fillByHandIfItApplies`,
`childrenByHand`, `ordersInYourWords`, `writtenOnTheDay`, `signedByHand`), or the court file number and court office
reasons Forms 10A and 12 already give.

## 20. Family Forms 6, 13A, 15, 15B and 15C: the library's descriptions (added 12 Dec 2026)

**Status: DRAFT, waiting for the site owner's approval.** Nothing below is in the library yet. Counted as in section 15.
The quotes come from rules 6, 13 and 15, in `docs/sources/corpus/family-law-rules.txt` (consolidation from Sept. 18,
2026), and from Form 6's printed words. Forms 15B and 15C were mapped and held back (French in their boxes), then
shipped on 12 Dec 2026 after the filler fix (#755); their library descriptions are separate from the maps, as Form 14's
are. No costs consequences.

### Family 6, Acknowledgement of Service: incomplete (special service; the card's notice about the address)

- **Current:** "An acknowledgment of service in the form of a prepaid return postcard, mailed with a document. The
  person served signs it, and the signed postcard is filed in the continuing record."
- **Summary (draft, 40 words):** "An acknowledgment of service in the form of a prepaid return postcard, mailed to the
  person served together with a copy of the document, all in an envelope that is addressed to the person and has the
  sender's return address."
- **Details (draft, 112 words):** "An acknowledgment of service in the form of a prepaid return postcard, mailed to the
  person served together with a copy of the document, all in an envelope that is addressed to the person and has the
  sender's return address. Mailing in this way is one of the methods of special service, and service by it is not valid
  unless the return postcard, signed by the person, is filed in the continuing record. The card's notice says that the
  address the person gives on it will be used in future to serve documents by mail until the person informs the other
  parties and the court office of a new address for service."
- **Sources:**
  - r. 6 (3): "Special service of a document on a person is carried out by, … (c) mailing a copy to the person, together
    with an acknowledgment of service in the form of a prepaid return postcard (Form 6), all in an envelope that is
    addressed to the person and has the sender’s return address (but service under this clause is not valid unless the
    return postcard, signed by the person, is filed in the continuing record); …"
  - Form 6 (FLR-6-E, 2005/09, `docs/sources/forms/flr_06-e.pdf`), its printed words: "NOTICE: The address that you give
    above will be used in future to serve documents by mail until you inform the other parties and the court office of a
    new address for service."

### Family 13A, Certificate of Financial Disclosure: incomplete (the days; the updated certificate)

- **Current:** "A certificate a party serves together with financial disclosure documents to confirm they were served,
  and then files before a case conference."
- **Summary (draft, 50 words):** "The certificate of financial disclosure that a party required to serve financial
  disclosure documents serves together with the documents to confirm their service, and files no later than six days
  before a case conference (the applicant or the party making the motion) or four days before it (the other party)."
- **Details (draft, 124 words):** "The certificate of financial disclosure that a party required to serve financial
  disclosure documents serves together with the documents to confirm their service, and files no later than six days
  before a case conference (the applicant or the party making the motion) or four days before it (the other party).
  Before any settlement conference or trial management conference, a party who has served a corrected, updated or new
  version of a disclosure document, or additional documents, serves and files an updated certificate, no later than six
  days before the conference in the case of the party requesting it (or, if no party requested it, the applicant or the
  party making the motion), and four days before it in the case of the other party."
- **Sources:**
  - r. 13 (5.0.2): "A party who is required to serve documents under subrule (3.1), (3.3), (3.4) or (5.0.1) shall confirm
    service by, (a) serving a certificate of financial disclosure (Form 13A) together with the documents; and (b) filing
    the certificate no later than, (i) six days before a case conference, in the case of the applicant or the party
    making the motion, as the case may be, and (ii) four days before the case conference, in the case of the other
    party."
  - r. 13 (13.1): "Before any settlement conference or trial management conference, a party who has served a corrected,
    updated or new version of a document referred to in subrule (3.1), (3.3), (3.4) or (5.0.1) in accordance with
    subrule (15), or additional documents in accordance with subrule (16), shall serve and file an updated certificate
    of financial disclosure (Form 13A), no later than, (a) six days before the conference, in the case of the party
    requesting the conference or, if the conference is not requested by a party, the applicant or the party making the
    motion, as the case may be; and (b) four days before the conference, in the case of the other party."
  - Form 13A's printed note ("seven days before the case conference") is older than r. 13 (5.0.2) (b) (i) and is not used
    (`docs/SOURCING_NOTES.md`).

### Family 15, Motion to Change: incomplete (rule 35.1's documents, the blank forms served with it, special service, the assignee, the consent motion)

- **Current:** "Used by a party who wants to ask the court to change a final order or agreement. It is served and filed
  with all required attachments."
- **Summary (draft, 27 words):** "The motion to change that a party who wants to ask the court to change a final order
  or agreement serves and files, with all required attachments."
- **Details (draft, 144 words):** "The motion to change that a party who wants to ask the court to change a final order
  or agreement serves and files, with all required attachments. If the motion includes a claim respecting
  decision-making responsibility, parenting time or contact with respect to a child, the applicable documents referred
  to in rule 35.1 go with it. The party making the motion serves on the other party, with it, a blank response to motion
  to change (Form 15B) and a blank consent motion to change (Form 15C), by special service and not by regular service
  (except on certain officials and agencies). If the order or agreement has been assigned, the documents are also served
  on the assignee as if the assignee were a party. If the parties and any assignee agree to the change, the parties file
  a consent motion to change (Form 15C) instead."
- **Sources:**
  - r. 15 (5): "Subject to subrules (17) and (18), a party who wants to ask the court to change a final order or agreement
    shall serve and file a motion to change (Form 15), with all required attachments."
  - r. 15 (5.1): "If the motion includes a claim respecting decision-making responsibility, parenting time or contact with
    respect to a child, the documents referred to in subrule (5) shall be accompanied by the applicable documents
    referred to in rule 35.1."
  - r. 15 (6): "The party making the motion shall serve on the other party a blank response to motion to change (Form 15B)
    and a blank consent motion to change (Form 15C) together with the documents referred to in subrule (5)."
  - r. 15 (7): "The documents referred to in subrules (5), (5.1) and (6) shall be served by special service (subrule 6
    (3)), and not by regular service." r. 15 (8): "Despite subrule (7), service on the persons mentioned in subrule 8
    (6) (officials, agencies, etc.) may be made by regular service."
  - r. 15 (11): "In a motion to change a final order or agreement that has been assigned to an assignee, a party shall, in
    serving documents under subrule (5) or paragraph 1 of subrule (9), serve the documents on the assignee as if the
    assignee were also a party."
  - r. 15 (17): "Subject to subrule (18), if the parties to a final order or agreement want to ask the court to change the
    final order or agreement and the parties and any assignee agree to the change, the parties shall file, (a) a consent
    motion to change (Form 15C), with all required attachments; …"

### Family 15B, Response to Motion to Change: incomplete (the 30 or 60 days; the assignee)

- **Current:** "Used by a party who does not agree to a requested change to a final order or agreement, or who wants the
  court to make an additional or different change."
- **Summary (draft, 43 words):** "The response to motion to change that a party served with a motion to change serves
  and files, with all required attachments, if the party does not agree to the change or wants the court to make an
  additional or a different change."
- **Details (draft, 115 words):** "The response to motion to change that a party served with a motion to change serves
  and files, with all required attachments, if the party does not agree to the change or wants the court to make an
  additional or a different change. It is served and filed no later than 30 days after the party receives the motion to
  change and the supporting documents if the party resides in Canada or the United States of America, or no later than
  60 days after in any other case. In a motion to change an order or agreement that has been assigned, it is also served
  on the assignee as if the assignee were a party."
- **Sources:**
  - r. 15 (9) para. 1: "If the party does not agree to the change or if the party wants to ask the court to make an
    additional or a different change to the final order or agreement, the party shall serve and file a response to
    motion to change (Form 15B), with all required attachments, within the time set out in clause (10) (a) or (b), as
    the case may be."
  - r. 15 (10): "The documents referred to in paragraphs 1 and 2 of subrule (9) shall be served and filed or returned and
    provided, (a) no later than 30 days after the party responding to the motion receives the motion to change and the
    supporting documents, if that party resides in Canada or the United States of America; or (b) no later than 60 days
    after the party responding to the motion receives the motion to change and the supporting documents, in any other
    case."
  - r. 15 (11), as quoted for Form 15.

### Family 15C, Consent Motion to Change: incomplete (the assignee's copy, the 30 or 60 days, what is filed with it)

- **Current:** "Filled in by a party who agrees to a requested change to a final order or agreement, or when the parties
  agree to a different change."
- **Summary (draft, 39 words):** "The consent motion to change that a party served with a motion to change completes and
  returns, signed, to the party making the motion, if the party agrees to the change or the parties agree to a different
  change."
- **Details (draft, 150 words):** "The consent motion to change that a party served with a motion to change completes
  and returns, signed, to the party making the motion, if the party agrees to the change or the parties agree to a
  different change. A copy of the signed consent motion is also provided to the assignee, if any, within the same time:
  no later than 30 days after the party receives the motion to change and the supporting documents if the party resides
  in Canada or the United States of America, or 60 days in any other case. Parties who, with any assignee, agree to the
  change file it with all required attachments, a motion form (Form 14B), five copies of a draft order, a stamped
  envelope addressed to each party and to any assignee and, if the order relates to support, a support deduction order
  information form and a draft support deduction order."
- **Sources:**
  - r. 15 (9) para. 2: "If the party agrees to the change or if the parties agree to a different change, the party shall
    complete the applicable portions of the consent motion to change (Form 15C) and shall, within the time set out in
    clause (10) (a) or (b), as the case may be, i. return a signed copy of the consent motion to change to the party
    making the motion, and ii. provide a copy of the signed consent motion to change to the assignee, if any."
  - r. 15 (10), as quoted for Form 15B.
  - r. 15 (17): as quoted for Form 15, and "… (c) a motion form (Form 14B) asking that the court make the order described
    in the consent motion to change; (d) five copies of a draft order; (e) a stamped envelope addressed to each party
    and to the assignee, if any; and (f) if the order that is agreed on relates in whole or in part to a support
    obligation, (i) a support deduction order information form prescribed under the Family Responsibility and Support
    Arrears Enforcement Act, 1996, and (ii) a draft support deduction order."

### The reasons beside the blank boxes of Family 6, 13A and 15

New words, in `FORM_BOX_WHY` (`src/lib/case-system/copy/formBoxCopy.ts`), plain product words that state no law:
`byServedPerson` "Filled in by the person served, about themselves."; `ticksByServedPerson` "Ticked and dated by the
person served, for the documents they received."; `signedByServedPerson` "Signed and dated by the person served.";
`completedWhenMotionIssued` "Completed by the clerk when the motion to change is issued."; `ownChecklist` "A checklist
for your own use. Tick it by hand."; `fileNumberFromOrder` and `courtOfficeFromOrder` ("… copy it from the order or the
application."). The court file number and court office reasons of Forms 6, 10, 10A, 12, 13A, 14A, 14C and 35.1 ("…
copy it from the application.") moved to `FORM_BOX_WHY` unchanged (`fileNumberFromApplication`,
`courtOfficeFromApplication`). Every other blank box reuses an existing reason.

## 21. Family Forms 17, 17A, 17C, 17E and 17F: the library's descriptions (added 12 Dec 2026)

**Status: DRAFT, waiting for the site owner's approval.** Nothing below is in the library yet. Counted as in section 15.
The quotes come from rule 17, in `docs/sources/corpus/family-law-rules.txt` (consolidation from Sept. 18, 2026); the
script that wrote this section stops on any quote not found there word for word. Each draft joins the rule's own words,
with "it" for the form and "each party" for "every party" or "each party". No costs consequences.

### Family 17, Conference Notice: complete as it stands; details add the briefs' times

- **Current:** "A case conference notice, which a party who asks for a case conference serves and files."
- **Summary (draft, 16 words):** "A case conference notice, which a party who asks for a case conference serves and files."
- **Details (draft, 75 words):** "A case conference notice, which a party who asks for a case conference serves and files. The party requesting the
  conference (or, if the conference is not requested by a party, the applicant or party making the motion) serves and
  files a case conference brief (Form 17A or 17B) not later than six days before the date scheduled for the conference,
  and the other party does so not later than four days before that date."
- **Sources:**
- r. 17 (4.1): "A party who asks for a case conference shall serve and file a case conference notice (Form 17)."
- r. 17 (13): "Each party shall, within the times required under subrule (13.1), serve and file the following documents
    for the purposes of a conference: 1. For a case conference, a case conference brief (Form 17A or 17B). 2. For a
    settlement conference, a settlement conference brief (Form 17C or 17D). 3. For a trial management conference held in
    the Ontario Court of Justice, a trial management conference brief (Form 17E). 4. For a trial management conference held
    in the Superior Court of Justice or the Family Court of the Superior Court of Justice, the following documents, subject
    to paragraph 5: i. The trial scheduling endorsement form referred to in clause (8) (a.1), completed by the parties and
    endorsed by the court, if it has not already been filed. ii. An offer to settle all outstanding claims in the case.
    iii. An outline of the party’s opening statement. 5. For a trial management conference held in the Superior Court of
    Justice or the Family Court of the Superior Court of Justice in relation to a case to which subrule (11) does not apply
    by virtue of subrule (11.2), a trial management conference brief (Form 17E)."
- r. 17 (13.1): "The party requesting the conference (or, if the conference is not requested by a party, the applicant
    or party making the motion) shall serve and file the documents required to be filed for the conference under subrule
    (13) not later than six days before the date scheduled for the conference and the other party shall do so not later
    than four days before that date."

### Family 17A, Case Conference Brief: incomplete (who files it; the times)

- **Current:** "The general case conference brief used for a case conference."
- **Summary (draft, 15 words):** "The general case conference brief that each party serves and files for a case conference."
- **Details (draft, 67 words):** "The general case conference brief that each party serves and files for a case conference. The party requesting the
  conference (or, if the conference is not requested by a party, the applicant or party making the motion) serves and
  files it not later than six days before the date scheduled for the conference, and the other party does so not later
  than four days before that date."
- **Sources:**
- r. 17 (13): "Each party shall, within the times required under subrule (13.1), serve and file the following documents
    for the purposes of a conference: 1. For a case conference, a case conference brief (Form 17A or 17B). 2. For a
    settlement conference, a settlement conference brief (Form 17C or 17D). 3. For a trial management conference held in
    the Ontario Court of Justice, a trial management conference brief (Form 17E). 4. For a trial management conference held
    in the Superior Court of Justice or the Family Court of the Superior Court of Justice, the following documents, subject
    to paragraph 5: i. The trial scheduling endorsement form referred to in clause (8) (a.1), completed by the parties and
    endorsed by the court, if it has not already been filed. ii. An offer to settle all outstanding claims in the case.
    iii. An outline of the party’s opening statement. 5. For a trial management conference held in the Superior Court of
    Justice or the Family Court of the Superior Court of Justice in relation to a case to which subrule (11) does not apply
    by virtue of subrule (11.2), a trial management conference brief (Form 17E)."
- r. 17 (13.1): "The party requesting the conference (or, if the conference is not requested by a party, the applicant
    or party making the motion) shall serve and file the documents required to be filed for the conference under subrule
    (13) not later than six days before the date scheduled for the conference and the other party shall do so not later
    than four days before that date."

### Family 17C, Settlement Conference Brief: incomplete (who files it; the times)

- **Current:** "The general settlement conference brief used for a settlement conference."
- **Summary (draft, 15 words):** "The general settlement conference brief that each party serves and files for a settlement conference."
- **Details (draft, 67 words):** "The general settlement conference brief that each party serves and files for a settlement conference. The party
  requesting the conference (or, if the conference is not requested by a party, the applicant or party making the motion)
  serves and files it not later than six days before the date scheduled for the conference, and the other party does so
  not later than four days before that date."
- **Sources:**
- r. 17 (13): "Each party shall, within the times required under subrule (13.1), serve and file the following documents
    for the purposes of a conference: 1. For a case conference, a case conference brief (Form 17A or 17B). 2. For a
    settlement conference, a settlement conference brief (Form 17C or 17D). 3. For a trial management conference held in
    the Ontario Court of Justice, a trial management conference brief (Form 17E). 4. For a trial management conference held
    in the Superior Court of Justice or the Family Court of the Superior Court of Justice, the following documents, subject
    to paragraph 5: i. The trial scheduling endorsement form referred to in clause (8) (a.1), completed by the parties and
    endorsed by the court, if it has not already been filed. ii. An offer to settle all outstanding claims in the case.
    iii. An outline of the party’s opening statement. 5. For a trial management conference held in the Superior Court of
    Justice or the Family Court of the Superior Court of Justice in relation to a case to which subrule (11) does not apply
    by virtue of subrule (11.2), a trial management conference brief (Form 17E)."
- r. 17 (13.1): "The party requesting the conference (or, if the conference is not requested by a party, the applicant
    or party making the motion) shall serve and file the documents required to be filed for the conference under subrule
    (13) not later than six days before the date scheduled for the conference and the other party shall do so not later
    than four days before that date."

### Family 17E, Trial Management Conference Brief: incomplete (the Superior Court cases; the times)

- **Current:** "The brief used for a trial management conference held in the Ontario Court of Justice."
- **Summary (draft, 23 words):** "The trial management conference brief that each party serves and files for a trial management conference held in the
  Ontario Court of Justice."
- **Details (draft, 141 words):** "The trial management conference brief that each party serves and files for a trial management conference held in the
  Ontario Court of Justice. In the Superior Court of Justice or its Family Court, it is served and filed in a case to
  which subrule 17 (11) does not apply by virtue of subrule 17 (11.2): a child protection case, a case to be scheduled
  for an uncontested trial, or a case referred to in subrule 17 (12), unless an order requires the filing of the trial
  scheduling endorsement form. The party requesting the conference (or, if the conference is not requested by a party,
  the applicant or party making the motion) serves and files it not later than six days before the date scheduled for the
  conference, and the other party does so not later than four days before that date."
- **Sources:**
- r. 17 (13): "Each party shall, within the times required under subrule (13.1), serve and file the following documents
    for the purposes of a conference: 1. For a case conference, a case conference brief (Form 17A or 17B). 2. For a
    settlement conference, a settlement conference brief (Form 17C or 17D). 3. For a trial management conference held in
    the Ontario Court of Justice, a trial management conference brief (Form 17E). 4. For a trial management conference held
    in the Superior Court of Justice or the Family Court of the Superior Court of Justice, the following documents, subject
    to paragraph 5: i. The trial scheduling endorsement form referred to in clause (8) (a.1), completed by the parties and
    endorsed by the court, if it has not already been filed. ii. An offer to settle all outstanding claims in the case.
    iii. An outline of the party’s opening statement. 5. For a trial management conference held in the Superior Court of
    Justice or the Family Court of the Superior Court of Justice in relation to a case to which subrule (11) does not apply
    by virtue of subrule (11.2), a trial management conference brief (Form 17E)."
- r. 17 (11.2): "Subrule (11) does not apply with respect to any of the following cases, unless an order under clause
    (8) (a.1) requires the filing of the trial scheduling endorsement form in the case: 1. A child protection case. 2. A
    case to be scheduled for an uncontested trial. 3. A case referred to in subrule (12)."
- r. 17 (13.1): "The party requesting the conference (or, if the conference is not requested by a party, the applicant
    or party making the motion) shall serve and file the documents required to be filed for the conference under subrule
    (13) not later than six days before the date scheduled for the conference and the other party shall do so not later
    than four days before that date."

### Family 17F, Confirmation of Conference: incomplete (the deadline; how it is given; a conference not confirmed)

- **Current:** "A confirmation of conference that a party gives to the clerk, after giving a copy to every other party (except in a
  child protection case). If it is no longer correct, a corrected confirmation is given."
- **Summary (draft, 36 words):** "A confirmation of conference that each party gives to the clerk not later than 2 p.m. three days before the conference
  date, after giving a copy to every other party (except in a child protection case)."
- **Details (draft, 107 words):** "A confirmation of conference that each party gives to the clerk not later than 2 p.m. three days before the conference
  date, after giving a copy to every other party (except in a child protection case). It is delivered to the court
  office, sent to the court office by email, or submitted through the Justice Services Online website or through the
  Ontario Courts Public Portal, whichever is available. Unless the court orders otherwise, a conference is not held if
  confirmation of the conference is not given to the clerk. A party who determines that the confirmation is no longer
  correct gives a corrected confirmation, if possible immediately."
- **Sources:**
- r. 17 (14): "Each party shall, … (b) before giving the clerk confirmation of the conference in Form 17F under clause
    (c), give a copy of the confirmation of conference to every other party using mail, fax, email or any other method,
    except in a child protection case; and (c) not later than 2 p.m. three days before the conference date, give the clerk
    the confirmation of conference (Form 17F) by, (i) delivering it to the court office, (ii) sending it to the court
    office by email, or (iii) submitting it through the Justice Services Online website or through the Ontario Courts
    Public Portal, whichever is available."
- r. 17 (14.1): "Unless the court orders otherwise, a conference shall not be held if confirmation of the conference is
    not given to the clerk in accordance with clause (14) (c)."
- r. 17 (14.1.1): "If a party who has given a confirmation of conference determines at any time before the conference
    is held that the confirmation is no longer correct, the party shall, if possible, immediately, (a) give a copy of the
    corrected confirmation of conference in Form 17F to every other party"

### The reasons beside the blank boxes of Family 14, 15B, 15C and 17 to 17F

New words, in `FORM_BOX_WHY` (`src/lib/case-system/copy/formBoxCopy.ts`), plain product words that state no law: for
14, 15B and 15C (#757) `fileNumberFromMotionToChange` and `courtOfficeFromMotionToChange` ("… copy it from the motion
to change."), `radioByHand` "Radio buttons in the official PDF, which no map fills: tick by hand.", `signedByLawyer`
"Signed and dated by the lawyer, if one acts.", `signedWitnessedByHand` "Signed, witnessed and dated by hand."; for 17
to 17F `issuesInYourWords` "Write the issues in your own words.". Every other blank box reuses an existing reason.

## 22. Family Forms 13B, 22A, 23 and 23C: the library's descriptions (added 12 Dec 2026)

**Status: DRAFT, waiting for the site owner's approval.** Nothing below is in the library yet. Counted as in section 15.
The quotes come from rules 1.2, 13, 22 and 23, in `docs/sources/corpus/family-law-rules.txt` (consolidation from Sept.
18, 2026); the script that wrote this section stops on any quote not found there word for word. Each draft joins the
rule's own words, with "it" for the form. No costs consequences. Form 13C has no PDF on the official list, so it is not
mapped and has no draft here.

### Family 13B, Net Family Property Statement: incomplete (when it is served; the affidavit instead; the redaction)

- **Current:** "A net family property statement, which a party in a case with a property claim under Part I of the Family Law Act
  serves and files."
- **Summary (draft, 29 words):** "A net family property statement, which each party to a property claim under Part I of the Family Law Act serves and
  files before a settlement conference or trial."
- **Details (draft, 127 words):** "A net family property statement, which each party to a property claim under Part I of the Family Law Act serves and
  files before a settlement conference or trial. For a settlement conference, the party requesting the conference (or, if
  the conference is not requested by a party, the applicant or the party making the motion) does so six days before the
  conference, and the other party four days before; for a trial, 30 days before the earlier of the start of the trial and
  of the trial sitting. A party who has already served one, with information that has not changed, may serve and file an
  affidavit saying so instead. Before filing, the party redacts or omits all identifying financial account numbers and
  personal identification numbers."
- **Sources:**
- r. 13 (14): "Before a settlement conference or trial, each party to a property claim under Part I of the Family Law
    Act shall, no later than the time specified in subrule (14.0.1), serve and file, (a) a net family property statement
    (Form 13B); or (b) if the party has already served a net family property statement and the information in that
    statement has not changed, an affidavit saying that the information in the statement has not changed and is still
    true."
- r. 13 (14.0.1): "A party shall serve and file the document referred to in subrule (14) no later than, (a) for a
    settlement conference, (i) six days before the conference, in the case of the party requesting the conference or, if
    the conference is not requested by a party, the applicant or the party making the motion, as the case may be, and (ii)
    four days before the conference, in the case of the other party; and (b) for a trial, 30 days before the earlier of the
    start of the trial and of the trial sitting, as applicable."
- r. 1.2 (1): "After serving but before filing a document under these rules, including a financial statement (Form 13
    or 13.1) or net family property statement (Form 13B or 13C), the party filing the document shall redact or omit from it
    and from any documents attached to it all identifying financial account numbers and personal identification numbers."

### Family 22A, Response to Request to Admit: complete as it stands; details add the reasons, the case only, and withdrawing

- **Current:** "A response to a request to admit, used to deny or refuse to admit a fact or document. Unless a party serves a response
  within 20 days, the party is considered to have admitted it."
- **Summary (draft, 35 words):** "A response to a request to admit, used to deny or refuse to admit a fact or document. Unless a party serves a response
  within 20 days, the party is considered to have admitted it."
- **Details (draft, 75 words):** "A response to a request to admit, used to deny or refuse to admit a fact or document. Unless a party serves a response
  within 20 days, the party is considered to have admitted it. A party who refuses to admit a fact or document gives the
  reasons for each refusal. An admission is for purposes of the case only, and may be withdrawn only with the other
  party’s consent or with the court’s permission."
- **Sources:**
- r. 22 (4): "The party on whom the request to admit is served is considered to have admitted, for purposes of the case
    only, that the fact is true or that the document is genuine, unless the party serves a response (Form 22A) within 20
    days, (a) denying that a particular fact mentioned in the request is true or that a particular document mentioned in
    the request is genuine; or (b) refusing to admit that a particular fact mentioned in the request is true or that a
    particular document mentioned in the request is genuine, and giving the reasons for each refusal."
- r. 22 (5): "An admission that a fact is true or that a document is genuine (whether contained in a document served in
    the case or resulting from subrule (4)), may be withdrawn only with the other party’s consent or with the court’s
    permission."

### Family 23, Summons to Witness: incomplete (special service; the seven days)

- **Current:** "A summons a party serves on a witness, with the witness fee, so the witness gives evidence in court or is questioned
  and brings documents or other things."
- **Summary (draft, 31 words):** "A summons a party serves on a witness by special service, with the witness fee, so the witness gives evidence in court
  or is questioned and brings documents or other things."
- **Details (draft, 112 words):** "A summons a party serves on a witness by special service, with the witness fee, so the witness gives evidence in court
  or is questioned and brings documents or other things. It is served at least seven days before the person is required
  to be present in court or at a questioning. A summons to a witness outside Ontario is in Form 23A. For each day needed,
  the witness is paid $50 for coming to court or to be questioned, travel money, and $100 per night for meals and
  overnight stay if the person does not live in the city or town where the trial is held and needs to stay overnight."
- **Sources:**
- r. 23 (3): "A party who wants a witness to give evidence in court or to be questioned and to bring documents or other
    things shall serve on the witness a summons to witness (Form 23) by special service in accordance with subrule 6 (4),
    together with the witness fee set out in subrule (4)."
- r. 23 (3.1): "Despite subrule (3), a summons to a witness outside Ontario under the Interprovincial Summonses Act
    shall be in Form 23A."
- r. 23 (3.2): "A summons to witness in Form 23 or 23A, together with the witness fee, shall be served on the person
    summoned as a witness at least seven days before the person is required to be present in court or at a questioning or,
    if clause 20 (14) (b) applies, within the time specified by the court under that clause."
- r. 23 (4): "A person summoned as a witness shall be paid, for each day that the person is needed in court or to be
    questioned, (a) $50 for coming to court or to be questioned; (b) travel money … (c) $100 per night for meals and
    overnight stay, if the person does not live in the city or town where the trial is held and needs to stay overnight."

### Family 23C, Affidavit for Uncontested Trial: complete as it stands; details add no order needed and the forms used with it

- **Current:** "An affidavit that may be used as evidence at an uncontested trial, unless the court directs that oral evidence be
  given."
- **Summary (draft, 21 words):** "An affidavit that may be used as evidence at an uncontested trial, unless the court directs that oral evidence be
  given."
- **Details (draft, 52 words):** "An affidavit that may be used as evidence at an uncontested trial, unless the court directs that oral evidence be
  given. At an uncontested trial, evidence by affidavit in Form 14A or Form 23C and, if applicable, Forms 35.1 and 35.1A
  may be used without an order under clause 1 (7.2) (i)."
- **Sources:**
- r. 23 (22): "At an uncontested trial, evidence by affidavit in Form 14A or Form 23C and, if applicable, Forms 35.1
    and 35.1A may be used without an order under clause 1 (7.2) (i), unless the court directs that oral evidence must be
    given."

### The reasons beside the blank boxes of Family 13B, 22A, 23 and 23C

New words, in `FORM_BOX_WHY` (`src/lib/case-system/copy/formBoxCopy.ts`), plain product words that state no law:
`netFamilyPropertyByHand` "Fill in both spouses' figures by hand, in the order of the categories in the financial
statements." (the form's own instruction), `admitDenyByHand` "Which facts and documents you admit, deny or refuse to
admit is your choice. Fill in by hand, by the numbers in the request to admit." (the form's own instruction),
`summonsByHand` "Fill in by hand: the case record does not hold the witness, the hearing or the witness fee.",
`swornByHand` "Sworn evidence in your own words. Fill in by hand: it is not filled from your story.". Every other blank
box reuses an existing reason.

## 23. Family Forms 29E, 30B and 36: the library's descriptions (added 12 Dec 2026)

**Status: DRAFT, waiting for the site owner's approval.** Nothing below is in the library yet. Counted as in section 15.
The quotes come from rules 29, 30 and 36, in `docs/sources/corpus/family-law-rules.txt` (consolidation from Sept. 18,
2026); the script that wrote this section stops on any quote not found there word for word. Each draft joins the rule's
own words, with "it" for the form. No costs consequences. Forms 38, 43B and 43C have no PDF on the official list, so
they are not mapped and have no draft here.

### Family 29E, Dispute (Payor): incomplete (the 10 days; the hearing on request)

- **Current:** "The form a payor uses to dispute a notice of garnishment or a statutory declaration of indexed support, served on the
  other parties and filed with the court."
- **Summary (draft, 30 words):** "A dispute a payor may serve on the other parties and file within 10 days after being served with a notice of
  garnishment or a statutory declaration of indexed support."
- **Details (draft, 53 words):** "A dispute a payor may serve on the other parties and file within 10 days after being served with a notice of
  garnishment or a statutory declaration of indexed support. The clerk shall, on request, issue a notice of garnishment
  hearing (Form 29H) within 10 days after a dispute is served and filed."
- **Sources:**
- r. 29 (16): "Within 10 days after being served with a notice of garnishment or a statutory declaration of indexed
    support, a payor, garnishee or co-owner of a debt may serve on the other parties and file a dispute (Form 29E, 29F or
    29G)."
- r. 29 (17): "The clerk shall, on request, issue a notice of garnishment hearing (Form 29H), (a) within 10 days after
    a dispute is served and filed; or (b) if the recipient says that the garnishee has not paid any money or has not paid
    enough money."

### Family 30B, Default Dispute: incomplete (the 10 days; the recipient's new statement)

- **Current:** "The form a payor serves on the recipient and files, together with a financial statement, after being served with a
  notice of default hearing."
- **Summary (draft, 30 words):** "A default dispute, which the payor serves on the recipient and files, with a financial statement (Form 13), within 10
  days after being served with a notice of default hearing."
- **Details (draft, 50 words):** "A default dispute, which the payor serves on the recipient and files, with a financial statement (Form 13), within 10
  days after being served with a notice of default hearing. The recipient serves and files a new statement of money owed
  not more than seven days before the default hearing."
- **Sources:**
- r. 30 (3): "Within 10 days after being served with the notice, the payor shall serve on the recipient and file, (a) a
    financial statement (Form 13); and (b) a default dispute (Form 30B)."
- r. 30 (4): "The recipient shall serve and file a new statement of money owed (subrule 26 (5)) not more than seven
    days before the default hearing."

### Family 36, Affidavit for Divorce: incomplete (who files it and when; what it contains; what is filed with it)

- **Current:** "An affidavit filed in a divorce case that contains the information the rules list."
- **Summary (draft, 30 words):** "An affidavit for divorce, filed by the applicant if the respondent files no answer or files an answer and later
  withdraws it, or by the applicants in a joint application."
- **Details (draft, 132 words):** "An affidavit for divorce, filed by the applicant if the respondent files no answer or files an answer and later
  withdraws it, or by the applicants in a joint application. It confirms that all the information in the application is
  correct, except as stated in the affidavit; gives sufficient information to prove the marriage if no marriage
  certificate or marriage registration certificate has been filed; proves any previous divorce or the death of a party’s
  previous spouse, unless the marriage took place in Canada; gives the information about arrangements for support of any
  children of the marriage; and gives any other information necessary for the court to grant the divorce. The applicant
  files with it three copies of a draft divorce order (Form 25A) and a stamped envelope addressed to each party."
- **Sources:**
- r. 36 (5.1): "The affidavit referred to in subrule (5) shall be filed, (a) by the applicant, if the respondent files
    no answer or files an answer and later withdraws it; or (b) in the case of a joint application, by the applicants."
- r. 36 (5): "An affidavit in Form 36 containing the following information shall be filed in accordance with subrule
    (5.1): 1. Confirmation that all the information in the application is correct, except as stated in the affidavit. 2. If
    no marriage certificate or marriage registration certificate has been filed, sufficient information to prove the
    marriage. 3. Proof of any previous divorce or the death of a party’s previous spouse, unless the marriage took place in
    Canada. 4. The information about arrangements for support of any children of the marriage required by paragraph 11 (1)
    (b) of the Divorce Act (Canada), and the income and financial information required by section 21 of the child support
    guidelines attached as exhibits. 5. Any other information necessary for the court to grant the divorce."
- r. 36 (6): "The applicant shall file with the affidavit, (a) three copies of a draft divorce order (Form 25A); (b) a
    stamped envelope addressed to each party; and (c) if the divorce order is to contain a support order, (i) an extra copy
    of the draft divorce order for the clerk to file with the Director of the Family Responsibility Office, and (ii) two
    copies of a draft support deduction order."

### The reasons beside the blank boxes of Family 29E, 30B and 36

New words, in `FORM_BOX_WHY` (`src/lib/case-system/copy/formBoxCopy.ts`), plain product words that state no law:
`swearOrAffirmByHand` "Whether you swear or affirm is your choice. Fill in by hand when you sign.". Every other blank
box reuses an existing reason.
