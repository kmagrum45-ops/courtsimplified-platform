# Places list: test/fix-list-22dec-all (the site owner's fix list of 22 Dec 2026, merged)

This branch merges the fix list's branches into one PR (site owner, 22 Dec 2026: "one PR from test/fix-list-22dec-all, so
CI's paid checks run once"). Each item's own places list is copied below, under its item, so every changed site file is
named here. Item 13 (docs only: docs/law-map/sc-steps-fee-file-serve-2026-12-22.md) and the T5 documents fixture change no
site file. Item 9 (the preparation bar) was built on this branch after the merge; its places are listed first under each heading.

## The fact

### Item 9 (built on this branch): the preparation bar counts only the current step and side

Site owner, 22 Dec 2026: "count only what applies to the person's CURRENT step and side: (a) facts on "Your case, together"
confirmed; (b) the evidence items the kind's checklist needs, done when a document is linked; (c) boxes the person must fill by
hand on the current step's forms; (d) the limitation deadline counted from a confirmed date. Never count later steps' forms,
court-office or clerk boxes, or optional boxes." Before, the bar counted facts waiting elsewhere, every checklist answer the case
held (and no line never answered), optional and representative boxes marked "not given" as done, the court office's name,
address and phone boxes, the ticks and continuation boxes the site works out, and any form number the step named in another
court. T5 on the last live run (22 Dec, desktop, run 50957001914): "52 of 55 done".

### Item 1 (docs/status/places/fix-menu-never-breaks.md)

Site owner, 22 Dec 2026, item 1: "Top menu breaks words ("Hom e", "Guide s"): never break a menu word, at every width; if
it doesn't fit, use the menu button. Check at 1024, 1280, 1440 and 412 px." Seen on every page of T5's desktop run
50957001914 at 1280 px: the full menu shows from 1024 px (`lg`), and from 1280 px (`xl`) the signed-in email (up to
16rem) joins the same row, so the seven links are squeezed and each word wraps inside its link.

A rule for every page: it is the one header (app/layout.tsx), on every page of every court.

### Item 4 (docs/status/places/fix-one-deadline-sentence.md)

Site owner, 22 Dec 2026, item 4: "One deadline sentence everywhere. Delete "2 years after the day the claim was
discovered"; every place shows the counted date from the one owner or links to it." Seen on T5's run 50957001914 (task A
item 14): page 2's Deadlines box said "The general deadline to start a court case. 2 years after the day the claim was
discovered.", with no date, while the Overview said "Saturday, September 16, 2028" counted from the day it happened (the
owner's rule of 20 Dec 2026: count from the act or omission, s. 5 (2); discovery only a later-start line).

The fact: the general two-year limitation deadline (the stage map's `basic-limitation` deadlines: Small Claims
`deadline:basic-limitation`, `deadline:basic-limitation-claim-drafted`; Civil `deadline:civil:basic-limitation*`; Family
steps have none), as words, when it is counted and when it is not.

Counted, it already has one sentence: the owner's of 20 Dec 2026 (`deadlineTemplates.ts:286`
presumed-discovery-from-injury) and the engine's date statement, from `computedDeadlinesFor`. Not counted, three places
worded it themselves from the stage map's period ("2 years after the day the claim was discovered"). That is what is
fixed: not counted, every place says the owner's sentence of 21 Dec 2026, "Your two-year deadline isn't counted yet.
Confirm the date on Your case, together." (already the preparation bar's, `copy/caseWords.ts:62`), which points to where
the date is confirmed and counted.

A rule for every court: Small Claims and Civil carry the deadline; the person bringing the case only (the person sued is
not shown it: `scResults.ts:390`; no responding view rewrites it, `nextStepPractical.ts:3318`).

### Item 5 (docs/status/places/fix-never-ask-what-reading-holds.md)

Whether page 1 asks a question. Site owner, item 5: "Never ask what the reading holds: build a map from every page-1
question (every kind) to the reading fact that answers it, with a CI check that every question has one; a question shows
only if its fact is missing. T5: \"Do you have a written estimate?\" must not show."

T5's s. 10 question ("Did the other side give you an estimate of the price before doing the work, and then charge you
more than that estimate?", `sc-estimate-exceeded`) is answered by the story ("Kevin O'Brien gave me a written estimate of
$680 ... they charged me $2,140"), but no reading fact held that answer: `estimateFromOtherSide` only decides whether to
ask. A rule for every Small Claims kind and both sides (page 1 is the Small Claims flow's).

### Item 6a/6b (docs/status/places/fix-person-details-attach.md)

Site owner, 22 Dec 2026, item 6 (a): "a named person's address and phone attach to that person". Seen on T5's run
50957001914 (task A item 6): "the story's last sentence gives Natalie Gagnon's address and phone; neither is read." The
story: "My friend TEST Natalie Gagnon was in the car with me and saw it happen." ... "Natalie Gagnon's address is 212 TEST
Bank Street, Ottawa, Ontario K2P 1X1, and her phone is 613-555-0171."

The fact: the details (street, city, province, postal code, phone, email, organisation, title) of a person the story
names who is not a party (a witness, an expert, a contact person). A rule for every story and court.

### Item 6c (docs/status/places/fix-every-document-named.md)

The case's `evidence` fact, "Evidence you have" (`copy/factLabels.ts:43`): what the person has to show their case, read
from the story. Site owner, item 6 (c): "\"Your evidence\" lists every document or record the story names (T5: estimate,
invoice and card record, tow receipt, rental receipt, diagnosis and engine invoice, demand letter and Canada Post record,
Kevin's Oct 26 email)." T5's page 2 (run 50957001914, task A item 10) held one sentence, the demand letter.

A rule for every story and every court that reads the story (the Small Claims flow; Civil and Family hold the person's own
typed answer, unchanged).

### Item 7 (docs/status/places/fix-one-province.md)

Site owner, 22 Dec 2026, item 7: "Province: one picker, one stored value, printed the same way for every party on every
form." Seen on T5's run 50957001914: the person's province showed "ON" (held from the start city, parties.ts
withStartLocation) and Natalie's "Ontario" (the story reading keeps the words as written, readingStated.ts), and both were
printed that way on Form 7A.

The fact is a party's or a person's address province (`details.province`, `details.repProvince`, the own-claim party's
`sc-own-claim-against:province` answer). Not the case's court location (`location.province`, always "Ontario", the home
page's one-option picker): that is where the case is heard, not anyone's address, and is unchanged.

The one stored value: the two-letter code Canada Post writes in an address ("ON", "QC", "BC" ...), for the 13 provinces
and territories, from any way an address writes one ("Ontario", "Ont.", "Que.", "Québec", "B.C."). A place outside
Canada is kept as written. Why the code and not the name: it is what the code reader already stored, what the forms'
province and "municipality & province" boxes are sized and checked for (test:form-text-fit, test:form-maps-more), and the
way an address is written in Canada.

A rule for every court and both sides: the parties record is the one record for all three courts.

### Item 8 (docs/status/places/fix-not-filed-before-filing.md)

Site owner, 22 Dec 2026, item 8: "Stage words: nothing says "filed" before the case is filed ("The claim is filed in
Ottawa" becomes, before filing, "You will file your claim in Ottawa")." Seen on T5's run 50957001914 (task A item 17):
"The claim is filed in Ottawa." on page 2, the Overview and the Forms tab, with nothing filed.

Whether the person is before filing has one owner: `src/lib/case-system/caseFile/factRegistry.ts:62 choosesOfficeToFile`
(Small Claims, the person bringing the case, nothing filed), already used for page 1's question and page 2's label (Part
4.6). The next-step card's office sentence did not ask it.

A rule for every story: Small Claims, the person bringing the case. The person sued and the Civil and Family cards never
said "the claim is filed in" (Civil and Family: "If your case is in {city}, the … court office there is:").

### Item 10 (docs/status/places/fix-add-only-missing.md)

Site owner, 22 Dec 2026, item 10: ""Add a phone number or email" never shows when both are held; show "Add …" only for
what's missing." Seen on T5's run 50957001914, page 1, Parties step: the other side's phone and email were on screen as
story lines ("Phone number: … (from your story, not yet confirmed)") and under them the link "Add a phone number or email
(if you have them)". The link's group counted only details saved as the person's ("known"), never a value the story
already gives (an offer on page 1, confirmed on page 2), and its words named the whole group whatever was held.

A rule for every court and both sides: the Parties step is the one place a party's optional details are added (Small
Claims page 1, the Civil and Family parties step, the case page's Parties tab all draw PartiesStep.tsx).

### Item 11 (docs/status/places/fix-library-under-right-heading.md)

Site owner, 22 Dec 2026, item 11: "Library text under the wrong heading: check every entry, move or split mismatches, and
list them." Seen on T5's run 50957001914 (task A item 16): "The amount claimed reflects the overcharge or repair loss" was
explained with "Small Claims Court's jurisdiction covers claims for money, up to $50,000, not counting interest and costs."

The fact: each catalogue entry's explanation (`plainExplanation`) answers its own heading (`name`). Stored once, in the
claim-kind catalogues: `src/lib/case-system/intake/claimTypes.ts` (with `moreClaimTypes/*`, Small Claims, 196 kinds,
642 elements and 358 considerations), `civilClaimTypes.ts` (27 kinds, 136 entries), `familyMatterTypes.ts` (26 kinds,
152 entries).

### Item 12 (docs/status/places/fix-oldest-first.md)

Site owner, 22 Dec 2026, item 12: "Every list oldest first, everywhere (timeline, log, case file, chronology, exhibits)."
Seen on T5's run 50957001914 (task A item 25): the Timeline's "What you have recorded" newest first, while page 2's "What
happened, in order" is oldest first.

A rule for every court and both sides: the Timeline and the Case file are the same screens for all three courts.

### Item 2 and 3 (page 2) (docs/status/places/fix-page-two-facts-only.md)

What "Your case, together" (page 2 of the Small Claims flow) shows. Site owner, item 3: "Page 2 too long: move the
next-step card to the Overview now (#924/#925 are merged). Page 2 = facts to confirm + one button." Item 2: "page 1 shows
'from your story' lines, page 2 confirms, then ONLY the Overview holds them."

Owner's answers of 22 Dec 2026 (all four recommended options):
1. Page 2's checklist ("What you will need to show", with "I have this" / "I don't have this" / "I'm not sure"), "The law
   for your case" and "Evidence people often gather" go to the Overview under the next-step card; the checklist answers
   save through the case page's save route (`/api/cases/facts`). Filled forms: the Forms tab only.
2. After "Yes, this is right" the facts list folds away once nothing waits; page 2 says it is confirmed, with one filled
   button, "Go to your next step", to the Overview. The list comes back only when something new waits.
3. (Forms tab lines: its own branch.)
4. The printed Case file page keeps the facts list (the print of the Overview, nothing asked, no Change).

The exact day of a date held to the month stays on page 2, inside the fact's line (owner, 21 Dec 2026, decision 1); it was
asked in the next-step card's "Work out your dates" (`asksExactDay`).

### Item 3 (Forms tab) (docs/status/places/fix-forms-tab-one-line.md)

What the case's Forms tab shows. Site owner, item 3: "Forms tab: one line per form ('Form 7A: Plaintiff's Claim, 25 boxes
filled, 3 to fill by hand' + 'Open'), one form open at a time". Owner's answer of 22 Dec 2026: the case's forms (the
current step's forms first, then the next steps'), one line each with Open; the whole court catalogue stays at the bottom,
folded behind "All court forms".

### Decisions 1 and 2 of 22 Dec 2026 (built on this branch), and the interest boxes (feat/interest-from-story, brought in)

- Decision 1: the signature and the date signed are never counted on the preparation bar; each current-step form the person
  signs is a reminder under "Still to do": "When you file: sign and date Form <N>." The interest boxes of Forms 7A and 10A
  (start date; the Courts of Justice Act, or "an agreement at the rate of" with the rate) are filled from the confirmed
  record, as the checked reading holds them from the story, and count once given.
- Decision 2: both "amount claimed" entries quote r. 7.01 (2), para. 2 of O. Reg. 258/98, word for word.
- Courts: Small Claims (Forms 7A and 10A; the reminder for every court's signed forms through the one check). Sides: the
  person suing (7A) and the person sued with their own claim (10A).

### Fixes from the paid run of 22 Dec 2026 (desktop 51220747902, phone 51220752083)

- A saved case had no step once page 2 stopped saving the stage (items 2 and 3): the step now falls back to the stage the
  start answers give, so the Forms tab, fees, deadlines, Case file and Timeline have the step again.
- The case page said the limitation sentence twice (the step's card and the deadlines block): the block leaves it to the step.
- Money not paid counts from the day payment was due: a loan with a repayment day is counted from that day, never the day
  it was lent (the owner's rule of 20 Dec 2026).
- The upload button never doubles an article ("Upload your the Plaintiff's Claim").
- The Forms tab's header writes the amount as money ("$4,500").
- The own-claim question speaks to the person being sued as such ("your own claim").
- Courts: Small Claims. Sides: both.

### The build-spec round of 22 Dec 2026 (spec s. 2, 3, 4 and 6's form filling)

- Step 1, the free regression check (spec s. 12): what page 2 ("Your case, together") shows for the parties, and so what its one "Yes, this is right" accepts, was worked out inside the page; it is now one shared function that the page and the new check (test:saved-readings) both call.
- Step 2, reading the story as rules (spec s. 3): (a) every other party with their own details (F-1's second defendant and her phone and email were dropped after the reading); (b) the court office the story names, read by code from the official list; (c) a value's quote taken by code when the reading's quote does not hold it, and one year rule for date facts and events; (d) every full day the story writes kept as an event; (e) the days the story says something was due marked by code ("Payment due", "Work to start", "Work to be finished"; site owner, 23 Dec 2026), which the unchanged limitation rule counts from; (f) every party on the person's own side with their own details (S1's two plaintiffs), offered and shown like a further other party; (g) code rules for fixed patterns: the person's own address sentence with its one phone and one email (S2), the story's claim number (S3), a reference number never read as money and "She claims $N" read as the claim against the person (S3 showed "$412"); (h) what the person being sued says they want (S3, "I want the claim dismissed.") is their outcome, the answer to page 1's outcome question, filled from their own words (site owner, 20 Dec 2026, A5); it was held as `wants`, a fact that does not apply to them, so page 2 listed it and every other page hid it. Only a sentence in which they say what they want (paid run 51358604576, T2 desktop: the reading kept "I think if anyone owes her it's Stoneline, not me." as wants, page 1 never asked, and the Your story draft printed it). (i) nothing invented as a party: a part of "I am suing ..." after a ";" that starts with the person or a pronoun speaking ("I dealt with their manager, TEST Rachel Moore") is a clause, not a party (paid run 51358604576: S4 had a second defendant named "I dealt with their manager" on page 2, the Overview, Form 7A with Form 1A ticked, the Case file and the drafts; the free check reproduced it with no AI reading, so it came from code). (j) every party's own details kept by the reading's checks (paid run 51358604576, S1, desktop and phone: page 1 had empty boxes for James's and Linda's phone and email and for every detail of TEST Northwood Pools Ltd. and TEST Gary Northwood, though the story gives them, and Gary was a company): the other side's address in "We are suing <name>, a corporation at <address>" is theirs (the person who sues is not at it); a "who ..." clause between a name and its address ("TEST Gary Northwood, who signed our contract personally, of 18 ...") says nothing of whose it is; a later clause about another party does not make it the person's; a phone or email the reading labels with a party's name ("James: 905-555-0131") is the value after the label; and a kind its sentence does not write is the party the reading gives it after, or each party's own when the reading gives one for each.
- Step 4, the case record behind every page (spec s. 4): (k) the Small Claims Defence draft (Form 9A) is built from the case record, like the claim draft (paid run 51358604576, S3: under "What you are asking the court to do" it said "Not entered yet." though the person's own outcome, "I want the claim dismissed.", was held): the court office, every party as the record holds them, what they dispute (their answer to that question), their account, the dates, what they ask the court to do (their own outcome, only when answered) and the evidence, each "Not entered yet." when the record holds nothing. Superior Court and Family Court keep the existing responding draft. (l) The case page, the Case file and the review gate list every party and person the case holds, from one function (paid run 51358604576: S1's second plaintiff TEST Linda Porter and TEST Gary Northwood's details, F-1's second defendant's phone and email, and T4's witness and expert were on page 2 and on no case page; the free check passed them only because its view printed the raw record, now replaced by what the panel draws): a further party on the person's own side by name under the court's word for the side, with its address, phone and email; with two or more other parties, each one's address, phone and email by name ("Address of <name>", the wording the own claim's party already uses); and each witness, expert, contact person and other person under page 2's word for their role, in page 2's words.
- Step 6, forms (spec s. 6, every party where the official form puts them): (m) one other party's kind is the checked reading's ("a company called ...") on page 2's offers too, so its one Yes holds a company as a company (paid run 51358604576, T3: "Brightline Renovations" has no "Inc." or "Ltd.", was offered as a person's full name, and Form 7A printed first name "Brightline", last name "Renovations"; the Parties step already put the reading's kind first, page 2 did not). With no kind read, the name's look decides, as before. The free check's form rows that name no box no longer read the reasons boxes, which print the story as written until the A1 frames are built (39 rows passed on the story's words there; 23 kept passes, all with no reading, are dropped from the baseline because no box of the form held them), and read a person's first and last name boxes together.
- Step 6, forms (spec s. 6; the A1 frames approved by the owner 20 Dec 2026, A1a; owner 23 Dec 2026: "proper numbered paragraphs like a lawyer would do ... without putting in new information"): (n) Form 7A's reasons for the person bringing the claim are numbered paragraphs, one owner (forms/claimReasons.ts claimReasonsOf): 1. the parties by their confirmed names; then the person's own sentences in their order, a new paragraph at each new day (a full day in words written as a court writes it, "a guy named X" for the one defendant as "the defendant", a capital and a full stop); a sentence that only gives a party's details (address, phone, over 18, no lawyer: the checked reading's party facts, or a confirmed party's address, phone or email, and no day or amount) left out, as Form 7A's party boxes carry them; last, "I claim {amount}." with the person's own sentence asking for it and their interest sentence moved there, and change e's sentence only when their words do not already claim the Act's interest. Form 7A's two reasons boxes, its attached pages and the Plaintiff's Claim draft print it. Not built, and why: the parts needing the AI reading (A1b), the year of a day written without one (the saved events list is not in a form's context), the documents paragraph. The person being sued keeps their own words.
- Courts: Small Claims (the reading is shared by every court). Sides: both.
- Step 6, forms, A1b (owner 23 Dec 2026: "build A1b (the AI drafting step for Form 7A's reasons, and 9A's) exactly to the frames approved on 20 Dec with changes a-g ... Code checks every name, date and amount in the draft against the confirmed record and drops any that don't match"): (o) the drafted reasons. On the filled Form 7A (person bringing the claim) or 9A (person being sued), one AI call on the person's click drafts the paragraphs of what happened in the frames' order (agreement with payment terms, payments, what went wrong by date, not finished and defects, demand and reply, cost to fix; for 9A what happened by date), from their reasons, the case's confirmed events and the amount; code checks every sentence (each word the person's, a confirmed event's or name's, or the frames'; each day a confirmed event's with its year or one they wrote; each amount theirs or a total of others in it; no law word, no filing line or court step), drops a sentence that fails, refuses the whole draft if a day or amount they wrote is lost, and keeps calculation lines only when they add up, by code, to the amount held. The person reads it as the form would print it and chooses "Use these reasons" (saved to the case file, flow.reasonsDraft) or keeps their own words; a chosen draft is read only while their reasons and amount are unchanged. Code writes the parties, the amount paragraph with the calculation lines, the interest sentence, 9A's accept and ask sentences from their own answers, and the documents paragraph from their numbered exhibits. The code's reasons (A1a) also leave out a filing line that names no day and no amount. Not built: 9A change g (no words of the person's per point), the panel on the forms page outside a case and on page 2 (they cannot read the case again after a save).
- (p) Between two pieces of "Evidence you have", one mark: the pages showed "... a fine transmission.; Bill of sale ..." (paid run 51358604576: T1, T3, T5, F-1 and others), each piece's own full stop kept before the "; " that joins it to the next. A company's abbreviation keeps its period ("Capital Towing Inc.").
- (q) A law report's citation is one sentence: the one sentence splitter cut a card's lead on T1's case page at "In Queen v. Cognos Inc., [1993] 1 S.C.R." (paid run 51358604576), because an initial went on only into a capital letter. Two or more capital initials now go on into a number or a bracketed series ("S.C.R. 87", "O.R. (2d) 225").
- (r) The preparation bar's button names a paper to upload, never a date or an amount: S3's bar said "Upload your date you were served" (paid run 51358604576). 13 of the library's 1,100 evidence categories start with an example that is a date, a day or an amount; the next example of the category is named instead, else where documents go (the approved words).
- (s) Each of the person's sentences once in the Affidavit outline: one sentence giving two events was written twice (T1 paragraphs 2 and 3), and a sentence was put under its second event's day ("September 30, 2026:" before a letter sent September 20). The sentence is written once, at the first event it gives.
- (t) Form 7A's reasons never print a phone number, an email or a postal code: with the parties not yet confirmed, F-1's "Brandon's phone is 613-555-0156 and his email is ..." and T5's witness's "address is ... and her phone is ..." were printed as reasons (paid runs 51605406798 and 51605411395). A sentence that carries one, and names no day and no amount, is a party detail and is left out, as the person's own "I live at" and "My phone is" already were.
- (u) "im over 18" and "dont have a lawyer", typed without apostrophes, are read as the person's age and no representative: F-3's "Im over 18 and dont have a lawyer." was printed in Form 7A's reasons because neither fact was kept (same runs).
- (v) Form 7A's drafted demand sentence (A1b): when the person wrote "asking for ...", the draft reads "asking for {their words}", never a verb they did not write (owner, 24 Dec 2026; F-3's drafts were refused in 4 of 4 paid runs because the AI wrote "asking the defendant to give", and the check dropped the sentence with its three dates).
- (w) The person being sued who denies owing it (owner, 24 Dec 2026, T2): "What you accept you owe" is "Nothing"; their sentence ("I think if anyone owes her it's Stoneline, not me") goes, in their own words, under "What you may be able to raise" and on Form 9A after what happened (change g); "Outcome you want" is held only from an explicit outcome (the claim dismissed, to pay less, time to pay), never from a denial, so page 1 asks "What do you want to happen with the claim against you?" (paid run 51633902872: the reading held the denial as both).
- (x) "Your next step" never shows "Loading..." above content already drawn after a reload (owner, 24 Dec 2026; S4 in 51605406798, T5 in 51633902872): the case page shows with its card, and the card stays on screen while the same step loads again.
- (y) A read fact never shows without its quote (owner, 24 Dec 2026, T4 in 51633902872): "Whether the contractor was told first: Yes" lost "I texted Daniel the same day with photos." because the line above quoted it first (each sentence quoted once on a page); a line that shows only "Yes" or "No" now always quotes its sentence.

## Every place

### Item 9 (docs: this list; check: test:case-check section 11)

Worked out (the one owner, 1): src/lib/case-system/caseReview/caseCheck.ts:126 caseCheckOf, its `counted` list
(caseCheck.ts:157 evidence, :186 facts, :194 limitation, :230 boxes) and "Still to do" (:235, the check's own items for the
ones not done); the boxes by caseCheck.ts:277 barBoxesOf (replaces formsToFillOf, deleted).
Its inputs (3): src/lib/case-system/caseReview/caseCheckOfCase.ts:67 (the Overview's checklist for the step and side, from
scResults, Small Claims only; Civil and Family keep the checklist answers the case holds); app/cases/[id]/layout.tsx:211
checkForms (the current step's forms of the case's own court); the court office mark, src/lib/case-system/forms/formMap.ts:83
`courtOffice`, set on every court office box by src/lib/case-system/forms/mapHelpers.ts:48 and :65 (83 boxes on the form maps).
Shown (3): app/_components/PreparationBar.tsx:43 (the bar, full on the Overview and small on every case page, now with
data-parts and data-counted for the live run); app/cases/[id]/page.tsx:207 (the full bar) and :368 ("Things to sort out",
the check's items not on the bar, itemsNotInPreparation). The route that returns it: app/api/case/review/route.ts:56.
Not the bar (left as it is): app/forms/FormsWorkspace.tsx:449, the Forms tab's own check for "Missing information" with the
Forms tab's lead forms (an "After the notice" form and the optional Form 10A included): its `preparation` is not drawn.

### Item 1 (docs/status/places/fix-menu-never-breaks.md)

Where it is stored: the link list, one copy: `app/layout.tsx:40` `navLinks` (7 links), passed to the desktop row, the
phone menu and the footer.

Where a menu or a row of menu words is drawn (6):
- `app/layout.tsx:81` the desktop row (`nav aria-label="Primary"`): the 7 links and `AuthNavAction` (email, My Workspace,
  Log out). **The one that broke.** Fixed: shown only from `xl` (1280 px), every link and control `whitespace-nowrap`; the
  email only from `2xl` (1536 px), at most 12rem wide (was 16rem), so the row still fits the page's 1280 px width. Below
  `xl` the menu button.
- `app/_components/MobileNav.tsx:23` the menu button and its list (`lg:hidden` -> `xl:hidden`, so the button shows
  wherever the row does not); its items are one per line already.
- `app/_components/AuthNavAction.tsx:62-75` My Workspace and Log out: `whitespace-nowrap`.
- `app/layout.tsx:124` the footer's links: `whitespace-nowrap` on each, so a two-word link ("Case types", "My Workspace")
  moves to the next line whole.
- `app/forms/guide/page.tsx:67` the court choice pills: `whitespace-nowrap`.
- `app/cases/_components/CaseWorkspace.tsx:420` the section pills: `whitespace-nowrap`.

Already never broken (looked at, not changed): `app/cases/[id]/layout.tsx:363` the case tabs (`whitespace-nowrap`, wrap
whole onto a second line on a phone, owner's decision of 9 Dec 2026); `app/guides/[id]/page.tsx:46` a numbered list of
headings (sentences, not menu words).

Given to the AI: none.

### Item 4 (docs/status/places/fix-one-deadline-sentence.md)

Where the uncounted limitation was worded (3 before, 0 after; each now calls the one owner):
- `src/lib/case-system/results/scResults.ts:228 limitationLine`: page 2's Deadlines box (Small Claims), through
  `periodLine`. **Now `periodLine`, whose limitation words are the owner's sentence.**
- `app/builder/_components/StageAnswerPanel.tsx:645 periodItem`: the next-step card's own copy of the period words, drawn
  at :669, :821, :836, :855 (Civil and Family; the Small Claims flow takes the limitation off the card, :2018
  `withoutLimitation`). **Copy deleted: `periodRest` from periodWords.ts; no "Give the date below" after the limitation.**
- `src/lib/content-library/stageAnswerView.ts:301` (published answers) and `:413` (rules-only steps, the text from
  `stageRules.ts:43 renderDeadlineSection`): the full answer's "Your deadline" section opens the limitation with "You have
  2 years after the day the claim was discovered. The last day is the anniversary of that day ..." (Civil and Family: the
  Small Claims flow drops the full answer, StageAnswerPanel.tsx:2406). **Now `withOneLimitationSentence`: that opening
  becomes the deadline's name and, not counted, the owner's sentence; counted, the engine's sentence follows in "How that
  was counted". The verified exceptions after it are kept word for word.** The published JSON is not edited (its promotion
  gate pins it to `renderDeadlineSection`); the opening is built by `periodOpening`, which `renderDeadlineSection` itself
  uses, so the two cannot drift.

Already one sentence (looked at, not changed): counted, page 2 (`scResults.ts:228`), the card (`StageAnswerPanel.tsx`
deadlineItem, with `presumption`), the Overview and case file deadline lines (`caseFile/stepDeadlines.ts caseDeadlines`,
"…: <date> See your next step"), the preparation bar and "Still to do" (`caseCheck.ts:154`, the owner's sentence).

Not changed, and why: the claim kinds' law notes quote Limitations Act s. 4 itself ("cannot be started after the second
anniversary of the day the claim was discovered", `intake/claimTypes.ts`, `civilClaimTypes.ts`, `moreClaimTypes/*`):
they are the statute's words in "The law for this kind of claim", not a deadline line. Listed for the owner.

Given to the AI: none (the reading is not given the deadline words).

### Item 5 (docs/status/places/fix-never-ask-what-reading-holds.md)

#### Where page 1 decides to ask (worked out)

- `src/lib/case-system/caseFile/missingFacts.ts:203 FLOW_QUESTIONS` (23 facts) and `:277 flowQuestions`: a question is
  asked unless its slot is known, settled or offered, or its answer is held.
- `src/lib/case-system/intakeReview.ts remainingEssentialQuestions`: the step's date questions (13 ids,
  `casePosition.ts:352 dateQuestionsForStep`), asked unless answered.
- `app/builder/_flow/CaseQuestions.tsx:168-175`: page 1's list is the two above (and the own-claim yes/no).

#### Where the story's answer is held so the question is not asked (stored)

- Slots: `flow/storyStated.ts STATED_FACTS` (offered by `withStoryStated`), record slot `source: story`, `storyPending`.
- Extras: `flow/storyStated.ts STATED_EXTRAS` (`record.storyStated`).
- Page 1's answers: `flow/storyAnswers.ts storyAnswers` writes `builder.initialAnswers[question]` and `storyHeldOf` the
  mark (`builder.storyHeld`, read back as `record.storyPendingAnswers`). **Before this change it held only a hard-coded two
  yes/no facts (`noticeToContractor`, `publishedInNewspaperOrBroadcast`, `storyAnswers.ts:77`), the court office (`:85`)
  and the kind. Replaced by the one map.**
- The kind: `storyAnswers.ts kindRead`.
- Whom the own claim is against: `parties/ownClaimParty.ts ownClaimPartyFromStory` (Part 3.7), unchanged.

#### What the reading reads (the AI prompt)

- `caseFile/readingStated.ts READ_FACTS` (its catalogue is the reading's fact list, `readFactsCatalogue`). **Adds the
  facts page 1 asks that no reading fact answered:** `estimateExceeded`, `claimServed`, `outcome`, `admission`,
  `ownClaimConnection`, `courtFileNumber`, and the step dates `courtDate`, `defenceServedDate`, `motionHearingDate`,
  `orderMadeDate`, `dismissalNoticeDate`, `learnedOfJudgmentDate`. Each kept only by `checkedStated`'s checks (a yes/no
  only when its quote shows the answer, `YES_NO_SHOWN`; a court-set day only when its quote writes it and names the moment).

#### Shown (unchanged; every held answer is shown for the person to confirm)

- Page 2 "Your case, together": every page-1 answer by its label (`caseFile/flowAnswers.ts flowAnswerLines`, with its
  pending note), the slots and extras (`flow/reviewLines.ts`). "Yes, this is right" makes them the person's (s. 4).
- A held step date counts no deadline until confirmed: the conditional line (`stepDeadlines.ts:275`, `IfRightDeadline`).

### Item 6a/6b (docs/status/places/fix-person-details-attach.md)

Stored (1): the case record's `people` (`CasePerson`, `parties/parties.ts`), saved from the confirmation on page 2.

Worked out (1): `src/lib/case-system/caseFile/readingStated.ts:808 checkedPeople`, the one check of the reading's people
(called once, `flow/storyStated.ts:227`). It kept a detail only when that person's single quote writes it, so details in
another sentence that names the person were dropped. **Now a detail is also kept from a story sentence that writes this
person's name and no other person's or party's name, by the same checks (postal code and email exactly, phone by its
digits, street, city and province word for word).**

Asked of the AI (1): `src/lib/case-system/understanding/understandCase.ts` the `people` instruction. **Now says a detail
may come from another sentence that names the person.**

Shown: page 2's "Witnesses and others" and the case page's people list read the record's `people` (unchanged).

### Item 6c (docs/status/places/fix-every-document-named.md)

#### Stored

- The record's `evidence` slot (`caseFile.ts`, `slotFacts.ts:8`): value (a string, or a list), source `{kind: "story",
  quote}`, `confirmed`. Written by `flow/storyStated.ts withStoryStated` (`:261-277`, the loop over the stated facts).
- `record.readStated.evidence` (the checked reading's kept facts, `storyStated.ts:220` and `:243`).
- Saved with the case in its record (no column of its own).

#### Worked out

1. `caseFile/readingStated.ts:57` READ_FACTS.evidence.means: what the reading is asked for. **Changed: one entry for each
   piece, each with the sentence that names it.**
2. `understanding/understandCase.ts withSentenceQuotes`: the quote of each entry (unchanged; each item now has its own).
3. `understanding/understandCase.ts statedEntries`: at most 60 entries. **Changed to 80**, so a story with many documents
   does not push other facts out.
4. `caseFile/readingStated.ts checkedStated` (`:845`): each entry checked (quote in the story, value in the quote, not the
   opposite of its line). **Changed: `evidence` may come more than once; each entry is checked on its own; the same item
   twice is refused; at most 12.**
5. `caseFile/readingStated.ts heldValueOf` (`:577`): each item's held words (unchanged).
6. `flow/storyStated.ts withStoryStated` (`:220`): the kept facts by id. **Changed: the kept evidence items are held as one
   value, in the story's order, joined with "; ", with the first item's quote as its source. One fact, stored once.**
7. `caseFile/storyFacts.ts:282 evidenceIn` via `storyReader.ts:235` (the rules reader, Small Claims): the first "I have"
   sentence. Used only where the reading kept no evidence (`storyStated.ts storyReadOf`: the reading wins). Unchanged;
   no new pattern (owner's design of 10 Dec 2026).

#### Shown (all read the one slot, unchanged)

- Page 2, "Your case, together", group "Your evidence" (`app/builder/_flow/CaseTogether.tsx:335`, `reviewIn("evidence")`).
- The case page's facts list, "Evidence you have" (`app/cases/_components/CaseFilePanel.tsx`).
- The evidence record's `told` (`evidence/evidenceRecord.ts:79`), read by "Check my case file" (`caseReview.ts:178`,
  `caseReviewModel.ts:111`, `:161`), the drafts (`drafts/recordDrafts.ts`) and "Things to sort out".
- Family's start values (`caseFile.ts:1433`).
- `caseFile/storyLines.ts:124` (an extra line joins the slot holding the same sentence: a list is no one sentence, so it
  joins nothing).

### Item 7 (docs/status/places/fix-one-province.md)

The one owner (new): `src/lib/case-system/parties/province.ts` — `provinceCode` (moved from parties.ts:274, where it was
private), `PROVINCES` (the 13, code and name, the picker's list), `isProvinceWord`, `isOntario`.

Where it is stored (3):
- `parties.list[*].details.province` and `.repProvince` (the case file's parties record): read and checked by
  `parties.ts readParties` (:120), the one reader every save (app/api/cases/facts/route.ts:68, app/_components/caseWrite.ts:119)
  and every read (caseFile.ts:699 caseFileOf, caseTitle.ts:51, requestNames.ts:158) goes through. **Now stores and returns the
  code.**
- `parties.people[*].details.province` (witnesses, experts, contacts): `parties.ts readPeople`. **Now the code.**
- the own-claim party's answer `sc-own-claim-against:province` (page 1, OwnClaimPartyBoxes.tsx): read by
  `ownClaimParty.ts heldOwnClaimPartyDetails` (:61), `ownClaimAgainstOf` (:84) and `form10A.ts ownClaimPartyOf` (:93).
  **Each reads it through provinceCode.**

Where it is worked out (8):
- `parties.ts addressIn` (:283): an address in the story, already the code.
- `parties.ts provinceAnsweredForStartCity` (:480): already the code.
- `parties.ts withStartLocation` (:505): "ON", already the code.
- `parties.ts storyPartyOffers` (:670), the city's province: "ON", already the code.
- `parties.ts startConflicts` (:754): compared by code, now through province.ts.
- `readingStated.ts` (:831), a witness's or expert's province read by the AI: **was kept as written ("Ontario"); now the code.**
  `PROVINCE_WORD` (:765), the reading's check that a value is a province: **deleted, now province.ts isProvinceWord.**
- `otherPartySuggestion.ts readPartyDetails` (:62): the AI reading's `yourProvince` / `otherPartyProvince`, offered on the
  Parties step: **was as written; now the code.**
- `oldParties.ts` (:36): an older case's `yourProvince` box: **now the code.**
- `otherParty.ts` (:121) and `ownClaimParty.ts` (:76): "outside Ontario" (service lines): **their own Ontario patterns
  deleted, now province.ts isOntario.**

Where it is shown (printed) (10):
- `forms/partyBoxes.ts` (:45, :53): every Small Claims form's province boxes (7A, 9A, 10A, 11B, 11.2A, 15A, 1A, 20C, 20D,
  20E): read the stored code; **now through provinceCode**, so a value from any older source prints the same way.
- `forms/formContext.ts addressLine` (:18): the one-line address on forms (Family 6, 13A, party blocks, signer, enforcement)
  and on screens (storyLines.ts:186, recordDrafts.ts:79/191/362, OtherPartySuggestion.tsx:155, CaseTogether.tsx):
  **through provinceCode.**
- `forms/familyPartyBoxes.ts municipalityAndProvince` (:63): Family "municipality & province": **through provinceCode.**
- `parties.ts personAddress` (:106): a witness's or expert's address line (case file, drafts): **through provinceCode.**
- `app/_components/PartiesStep.tsx` (:282 box, :426): the province box and the representative's province: **was a text box;
  now ProvincePicker.** The held line shows the stored code.
- `app/_components/CasePeople.tsx` (:52 box): a witness's or expert's province: **was a text box; now ProvincePicker.**
- `app/builder/_flow/OwnClaimPartyBoxes.tsx` (:47 input): the someone else's province: **was a text box; now ProvincePicker.**
- `app/builder/_flow/CaseTogether.tsx` (:68): the story's address offers, in order: shows offer values (the code).
- `app/_components/OtherPartySuggestion.tsx` (:155): the held address (addressLine).
- the case file's own-claim lines (storyLines.ts:185, heldOwnClaimPartyDetails).

The one picker (new): `app/_components/ProvincePicker.tsx` — a list of the 13 by name (stored as the code) and "Outside
Canada", which opens a box for the place as written. Used by the three boxes above; no other province box exists
(searched: every `<input` and `<select` beside "province").

Given to the AI: the reading prompt asks for `yourProvince` / `otherPartyProvince` and a person's `province` as written
(understandCase.ts:241, :545); the answer is turned into the code where it is read (above), never shown as written.

### Item 8 (docs/status/places/fix-not-filed-before-filing.md)

Where the office sentence is chosen (1): `app/_components/NextStepPractical.tsx:260`, `officeBelongsIn` or `officeFiledAt`.
**Now also `officeWillFile` before filing.**

Its words (1): `src/lib/content-library/nextStepPractical.ts:334 CARD_TEXT.officeFiledAt`. **Added `officeWillFile`:
"You will file your claim in {city}. The Small Claims court office there:"** (the owner's words of 22 Dec, with the
card's own second sentence).

Where the card's office is worked out (2 before, 1 after):
- `src/lib/case-system/caseFile/courtCity.ts:124 stepOfficeOf` (the owner, read by the case page's card through
  `app/cases/_components/casePractical.ts:61`): **now also says `willFile`** (choosesOfficeToFile, never on the
  filed-in-the-wrong-place step).
- `app/builder/_components/StageAnswerPanel.tsx:2030-2031`: worked out the city and "belongs" on its own (a copy of
  stepOfficeOf). **Deleted; now stepOfficeOf.**

Where the card is drawn (2): `app/builder/_components/StageAnswerPanel.tsx:870` (page 2 and the Overview's step answer)
and `app/cases/[id]/forms/page.tsx:90` (the Forms tab). **Both pass `courtCityWillFile` from stepOfficeOf.**

Already right (looked at, not changed): page 2's court office line (`flowAnswers.ts:202`, "Court office you will file at"
before filing); page 1's question (`CaseQuestions.tsx:330`); a form box's "choose the office the claim is filed at"
(`mapHelpers.ts:93`, only once papers exist).

Given to the AI: none.

### Item 10 (docs/status/places/fix-add-only-missing.md)

Where the link is drawn (1): `app/_components/PartiesStep.tsx:437-440` (`parties-links`, one button per optional group,
`PARTY_MORE_LINKS[group](...)`). **The one place.** Fixed: a group's link shows only while a detail of it is neither held
nor given by the story (`parties/partyMore.ts missingForLink`), and names only those details.

Where its words are kept (1): `src/lib/case-system/copy/flowCopy.ts:272` `PARTY_MORE_LINKS`. **Now built from the missing
details**: "Add an email (if you have it)", "Add a phone number or email (if you have them)"; the three wordings already
approved come out word for word when the same details are missing.

Where "held" is worked out (1): `src/lib/case-system/parties/parties.ts:186 detailStatus` (known / settled / ask), the one
owner, read by the new helper; "given by the story" is the party's offers (`PartiesStep.tsx:254 offersFor`, from
`storyPartyOffersOf`, the one owner of the story's party details).

Other "Add …" links for a party's or person's detail: none (searched below). The witnesses' and experts' "Add a witness" /
"Add an expert" buttons add a person, not a detail, and are not this.

Given to the AI: none.

### Item 11 (docs/status/places/fix-library-under-right-heading.md)

Checked: all 1,288 entries (Small Claims 1,000, Civil 136, Family 152), by
- every explanation that is the court's monetary limit ("jurisdiction", "$50,000") under an amount heading: 17 in Small Claims; 15 right (13 under a heading
  about the limit ("falls within Small Claims Court's jurisdiction", "is money, within the Small Claims limit"), 2 with the guide's "calculate and explain" words);
  **2 under "the amount claimed reflects ..." with the limit alone, wrong** (below); Civil and Family: 6, each using "jurisdiction" in
  another sense (the Divorce Act's court, a society, a municipality's road), right;
- every explanation shared by 3 or more different headings: 9 texts, 55 entries, each the same law under its kind's
  heading (Mustapha, Negligence Act ss. 1 and 3, Occupiers' Liability Act s. 1, Sale of Goods Act s. 12 (3), CPA ss. 10
  and 93), right;
- every entry whose heading and explanation share no word: 51 Small Claims, 5 Civil, 3 Family, each read: 8 general
  "the plaintiff has the burden of proof" explanations under "an agreement existed" headings (true and on point, kept);
  the rest the law of the heading in other words, right.

Mismatches (3), each in `src/lib/case-system/intake/claimTypes.ts`, all Small Claims elements, all shown on page 2's
"What you will need to show", the case check and the preparation bar's "Still to do". The rule found: **the limit is on
point beside how the amount is worked out** (about 90 amount elements carry the limit and the guide's "calculate and
explain" words, and three value elements the limit's "value of all goods" with "how that value was worked out"); **the
limit alone, or leading an explanation of something else, is not**:
- `loss-amount-dog-bite` "The amount claimed reflects the injury or damage": the limit only. **Moved: the guide's
  sentence (one copy, `GUIDE_AMOUNT_EXPLANATION`), the words `loss-amount-goods` and `loss-amount-services` already
  carry.**
- `amount-claimed-repair` "The amount claimed reflects the overcharge or repair loss" (T5's): the limit only. **Moved,
  the same.**
- `services-or-money-provided` "Services were provided, or money was loaned or is owed": the limit, then the guide's "give
  a full explanation of what happened". **Split: the limit removed; the rest word for word.**

Both guide sentences checked against `docs/sources/corpus/guide-making-a-claim.txt` line 60 ("Give a full explanation of
what happened, including the dates and places and nature of the occurrences involved. Calculate and explain the amount
of money and any interest you are claiming.") and line 61 ("Attach a copy of supporting documents to the claim."); source
URL unchanged (ontario.ca, making a claim). Listed in `docs/status/needs-review-wording.md`.

Given to the AI: the kind's elements are not given to the reading.

### Item 12 (docs/status/places/fix-oldest-first.md)

The one order of the case's events with the Communication log's entries: `src/lib/case-workspace/communicationLog.ts:204
recordedSteps`. **Was newest day first; now oldest day first, undated last, two on one day in the order they were saved.**
Read by (2): `app/cases/_components/CaseTimeline.tsx:498` (the Timeline's "What you have recorded") and
`app/cases/[id]/case-file/page.tsx:236, :253` (the Case file's "Steps you recorded" and its Communication log section).

Already oldest first (looked at, not changed):
- the Communication log: `communicationLog.ts:239 buildCommunicationLog` (by day, then time, untimed last);
- the Timeline's key dates and documents: `src/lib/case-workspace/timeline.ts:350`;
- page 2's "What happened, in order": `src/lib/case-system/caseFile/storyEvents.ts:112, :177`;
- the Drafts chronology: `app/cases/[id]/drafts/page.tsx:124` (reads the route's rows oldest first) and
  `src/lib/case-system/drafts/caseDrafts.ts:244`;
- the exhibits: `src/lib/case-workspace/exhibitNumbering.ts:118` (dated oldest first, then undated by upload) and the book
  in exhibit order (`exhibitBook.ts:252`); the evidence list (`evidence/evidenceRecord.ts:171`, by exhibit, then date).

Newest first on purpose, not a list of what happened (kept, each named in the guard with its reason):
- `app/api/cases/events/route.ts:348` the events route's rows, newest saved first: data, not a list on screen; the
  suggested dates take the latest record of each kind from it (`casePosition.ts:403 suggestedDatesFromEvents`), and
  recordedSteps orders it for every screen.
- `app/api/cases/chat/route.ts:101` the latest chat messages fetched (shown in order: chat/route.ts:44 sorts them oldest first).
- `app/api/cases/route.ts:250`, `app/dashboard/page.tsx:186` the person's cases, most recently worked on first (a list of
  cases, not of a case's events).
- `src/lib/case-system/drafts/caseDrafts.ts:159` the person's saved drafts, most recently changed first (a list of
  documents being written, not of events).
- `src/lib/supabase/serverAuth.ts:178` the latest row of a lookup.

Given to the AI: none.

### Item 2 and 3 (page 2) (docs/status/places/fix-page-two-facts-only.md)

#### Page 2 today (shown), `app/builder/page.tsx` the `scV2Results` section (1 place, 6 blocks)

- `app/builder/page.tsx:2005-2050`: `TogetherHeading`, `WhatWeHave`, the "next" heading (`TOGETHER_HEADINGS.next`),
  `UpcomingDeadlines`, `StageAnswerPanel` (with `asksExactDay`, `onStepShown`, `onSaved` -> `positionThisVisit`),
  `TogetherForms`, `ResultsBlocks`.
- `app/builder/_flow/CaseTogether.tsx:156 WhatWeHave` (facts and the one "Yes, this is right", `story-confirm-yes`),
  `:361 TogetherForms` (filled 7A/9A/10A and "Evidence people often gather", `evidence-guidance`).
- `app/builder/_flow/ResultsBlocks.tsx:38 ResultsBlocks`: kind line, deadlines rows, the checklist (`results-checklist`,
  writes `flow.elementStates` through `writeAnswer`), "The law for your case" (`results-advice`, `checkedAdvice`), the
  law notes, the actions (`results-actions`: Open your case, Documents, Forms, Change answers), sources.

#### The exact-day ask (shown and stored)

- `app/builder/_components/StageAnswerPanel.tsx:2084-2101`: asked only with `asksExactDay`; words `askCopy.ts:69
  HELD_ROUGH_DATE`, `:73 ADD_EXACT_DATE`, `:75 DONT_KNOW_EXACT_DAY`; the decline stored once, `offerChoice.ts:70
  exactDayKey(questionId)` through `useOfferChoices`.
- `app/builder/page.tsx:2032` (Small Claims page 2) and `:2297` (Civil and Family builder) pass `asksExactDay`.
- The fact's line on page 2: `CaseTogether.tsx reviewLineView` (slot lines, `ChangeAnswer`), value from
  `caseFile.ts:1569 slotText` ("March 2026 (day not given yet)" when `state === "unsure"` with words).

#### The Overview (the one home after this change), `app/cases/[id]/page.tsx`

- `:233 CaseFactsPanel` (the facts, `CASE_DETAILS_ANCHOR`), `:285-347` "Your next step": `UpcomingDeadlines`,
  `StageAnswerPanel`, `OwnClaimCard`; `:364 CaseStrategySection` (the other side's points, strategy switch).
- Save route: `app/api/cases/facts/route.ts` (facts, offers, parties, document links; no element states before this
  change), writer `caseFile/factSave.ts saveFactWrites`, element map `intake/depth/elementStateMap.ts`.
- Element lines also read on a case page: `app/cases/_components/CaseWorkspace.tsx:1541 DocumentLinks` (scResults).

#### Printed page (kept, owner answer 4)

- `app/cases/[id]/case-file/page.tsx:167` "What we have so far" (`CaseFactsPanel printed`).

#### Tests that read the moved blocks on page 2 (changed to read them on the Overview)

- `tests/browser/acceptance/small-claims-journeys.spec.ts`: the story fit (page 2 `together-have` reading/settled; the case
  page `evidence-guidance` fitted/full), (3.5) made and full list, (B3), (F2), (h), (A4), "I have this" pressed and kept after
  the case page's reload, "Count my deadline", the Forms tab (F) rows and the (fee) row compared with the case page.
- `tests/browser/acceptance/journeyRows.ts` (the rows' screens), `agreement.ts feeLinesProblems` (its base page named).
- `tests/browser/two-pages-one-tab.spec.ts` (Yes, then "Go to your next step"; the edit kept, read on the case page),
  `walkthrough.spec.ts visitCaseHome`, `acceptance/evidence-live.spec.ts` (A4 on the case page),
  `deadlines-one-place.spec.ts` (only an asking held date has "Add the date").
- Suites that read the moved code: `verifyUiFaults` (j), `verifyCaseReader`, `verifyCatalogueConditions` 8j,
  `verifyFormOneOwner`, `verifyReadingStated` 26, `verifyDocumentLinks`.

### Item 3 (Forms tab) (docs/status/places/fix-forms-tab-one-line.md)

#### The Forms tab today (shown), `app/cases/[id]/forms/page.tsx` (1 page)

- `:59` the "Your case details" link (#935; kept).
- `:63-117` "Your forms, step by step" (`FORMS_STEPS`): earlier steps folded, the current step (`forms-step-now` or
  `forms-for-next-step` with the whole `NextStepPractical` card: form, fee, where to file, how to serve, the step repeated
  from the Overview), the next steps (`forms-steps-next`), later steps folded; each form a `StepFormRow`
  (`app/_components/NextStepPractical.tsx:51`: number, title, PDF and Word links, note, `FillFromCaseButton`).
- `:122` `OwnClaimCard` (Form 10A's card, after the person's yes).
- `:125` `FormsWorkspace` (the whole court catalogue, embedded, `app/forms/FormsWorkspace.tsx`).

#### How a form is filled and counted (worked out)

- `src/lib/case-system/forms/fillable.ts fillableMap` (which forms the case fills: the side's own form with a map, 10A
  after the yes), `forms/formMap.ts fillForm` (each box: filled, missing, not-given, blank).
- `app/_components/FillFromCase.tsx FillFromCaseButton` (opens `FilledForm` / `FilledForm7A`; the case's form context
  from `FillFromCaseContext`, provided by the case layout).
- `app/_components/FilledForm.tsx` (the filled form: download, each box; its own count line, "N boxes still need
  something from you").

#### Other pages that list a step's forms (not changed here)

- The Overview's next-step card (`StageAnswerPanel` -> `NextStepPractical`, with its fee, office and service lines).
- `app/_components/OwnClaimCard.tsx` on the Overview.

#### The header line (site owner, 22 Dec 2026)

- Side, other party, amount and court office on the Forms tab: ONE line, `app/cases/[id]/forms/page.tsx` `forms-case-line`,
  from `src/lib/case-system/caseFile/formsHeader.ts formsHeaderOf` (owners: `caseFile.ts knownSideOf`, `otherParty.ts
  otherPartyOf`, `amounts.ts claimsOf`, `casePractical.ts casePracticalOf` courtCity), words `caseWords.ts FORMS_HEADER`;
  each part marked as the agreement check reads it (`data-fact` side, otherParty with `data-party-name`, amount, courtOffice).
- The facts list itself: the Overview only (`CaseFactsPanel`); the printed Case file keeps its list (owner's answer 4).
- The case layout's own top line (`situation.ts situationLine`, "You're suing in Small Claims Court · ... now: ...") is
  the court and the step, not these facts; unchanged.

### Merge resolutions (made on this branch, not on an item's branch)

- src/lib/case-system/intake/readingStated.ts:1 -- item 7 (province code) and item 6a (contact values from every source)
  both changed the details reader; both kept.
- app/cases/[id]/forms/page.tsx:1 -- item 3's Forms tab, with item 8's `courtCityWillFile` prop on its step card.
- app/_components/ChangeAnswer.tsx:1 -- changed on fix/page-two-facts-only (that item's list names it by its short path).
- app/builder/_flow/StoryEvents.tsx:1 -- changed on fix/page-two-facts-only (that item's list names it by its short path).
- app/builder/_flow/useStoryFit.ts:1 -- changed on fix/page-two-facts-only (that item's list names it by its short path).
- app/cases/_components/CaseFormLines.tsx:1 -- changed on fix/forms-tab-one-line (that item's list names it by its short path).
- src/lib/case-system/caseFile/caseFile.ts:1 -- changed on fix/page-two-facts-only (that item's list names it by its short path).
- src/lib/case-system/caseFile/courtOfficeSuggestions.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/caseFile/factSave.ts:1 -- changed on fix/page-two-facts-only (that item's list names it by its short path).
- src/lib/case-system/caseFile/factTypes.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/caseFile/oldParties.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/caseFile/otherParty.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/caseFile/pageOneReading.ts:1 -- changed on fix/never-ask-what-reading-holds (that item's list names it by its short path).
- src/lib/case-system/caseFile/stepDeadlines.ts:1 -- changed on fix/one-deadline-sentence (that item's list names it by its short path).
- src/lib/case-system/copy/askCopy.ts:1 -- changed on fix/page-two-facts-only (that item's list names it by its short path).
- src/lib/case-system/copy/caseWords.ts:1 -- changed on fix/forms-tab-one-line, fix/one-deadline-sentence (that item's list names it by its short path).
- src/lib/case-system/evidence/documentLinks.ts:1 -- changed on fix/page-two-facts-only (that item's list names it by its short path).
- src/lib/case-system/evidence/elementAnswers.ts:1 -- changed on fix/page-two-facts-only (that item's list names it by its short path).
- src/lib/case-system/flow/storyAnswers.ts:1 -- changed on fix/never-ask-what-reading-holds (that item's list names it by its short path).
- src/lib/case-system/flow/storyStated.ts:1 -- changed on fix/every-document-named (that item's list names it by its short path).
- src/lib/case-system/forms/boxCounts.ts:1 -- changed on fix/forms-tab-one-line (that item's list names it by its short path).
- src/lib/case-system/forms/familyPartyBoxes.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/forms/formContext.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/forms/maps/form10A.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/forms/partyBoxes.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/parties/otherPartySuggestion.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/parties/ownClaimParty.ts:1 -- changed on fix/one-province (that item's list names it by its short path).
- src/lib/case-system/parties/partyMore.ts:1 -- changed on fix/add-only-missing (that item's list names it by its short path).
- src/lib/content-library/periodWords.ts:1 -- changed on fix/one-deadline-sentence (that item's list names it by its short path).
- src/lib/content-library/stageAnswers.ts:1 -- changed on fix/one-deadline-sentence (that item's list names it by its short path).

### Decisions 1 and 2, and the interest boxes

#### Stored
- src/lib/case-system/caseFile/caseFile.ts (storyStated keys interestFrom, interestUnder, interestRate)
- src/lib/case-system/caseFile/factRecord.ts, src/lib/case-system/caseFile/factRegistry.ts, src/lib/case-system/caseFile/factsOfQuestion.ts, src/lib/case-system/caseFile/factTypes.ts, src/lib/case-system/caseFile/factMeanings.ts, src/lib/case-system/caseFile/reviewGroups.ts (the three facts registered once each)
- src/lib/case-system/flow/storyStated.ts (STATED_EXTRAS, READING_ONLY_FACTS: held from the story until "Yes, this is right")

#### Worked out
- src/lib/case-system/caseFile/readingStated.ts (READ_FACTS interestFrom, interestUnder, interestRate; checkedStated's interest checks)
- src/lib/case-system/format/interestRate.ts (rateOf, new: the rate as the form writes it)
- src/lib/case-system/forms/mapHelpers.ts (interestBoxes, new: the one owner of the four interest boxes)
- src/lib/case-system/caseReview/caseCheck.ts (the "sign-when-filing" reminder, never counted)
- src/lib/case-system/copy/formBoxCopy.ts (SIGNED_BY_THE_PERSON; the signing reasons moved here by id)

#### Shown
- src/lib/case-system/forms/maps/form7A.ts and src/lib/case-system/forms/maps/form10A.ts (the interest boxes, from interestBoxes)
- src/lib/case-system/forms/maps/form8A.ts, src/lib/case-system/forms/maps/familyForm8.ts, src/lib/case-system/forms/maps/familyForm8A.ts, src/lib/case-system/forms/maps/familyForm10.ts, src/lib/case-system/forms/maps/familyForm10A.ts, src/lib/case-system/forms/maps/familyForm12.ts, src/lib/case-system/forms/maps/familyForm13.ts, src/lib/case-system/forms/maps/familyForm13_1.ts (their signing reason by id, words unchanged)
- src/lib/case-system/copy/caseWords.ts (signWhenFiling), src/lib/case-system/copy/flowCopy.ts (page 2's "Interest rate agreed" line)
- src/lib/case-system/intake/claimTypes.ts (GUIDE_AMOUNT_EXPLANATION, AMOUNT_RULE_CITE: the two amount entries)
- app/_components/PreparationBar.tsx draws "Still to do" from the check (unchanged: a reminder has no button, fix null)

Count: 30 site files.

### Fixes from the paid run of 22 Dec 2026

#### Worked out
- src/lib/case-system/caseStep.ts (suggestedStepForCase: the stage the start answers give, caseStageOf, when none is confirmed)
- src/lib/case-system/caseFile/limitationStart.ts (limitationEventOf: a payment-due day wins over the loan's own day)
- src/lib/case-system/results/scResults.ts (the limitation line left to a step whose deadlines hold it)
- src/lib/case-system/caseFile/formsHeader.ts (the amount written as money, formatRecordedAmount)

#### Shown
- src/lib/case-system/copy/caseWords.ts (PREPARATION_WORDS.upload: an example's own article dropped)
- src/lib/case-system/intake/questionBank.ts (sc-own-claim-connection: "your own claim against the other person")

Count: 6 site files.

### The build-spec round of 22 Dec 2026 (spec s. 2, 3, 4 and 6's form filling)

#### Stored
- src/lib/case-system/caseFile/caseFile.ts:168 (readOthers: every other party the reading named, each with their own details), :171 (readYours: every party on the person's own side, when two or more), :162 (readEvents now typed as storyEvents.ts StoryEvent, with the limitation marks it already held)
- src/lib/case-system/flow/storyStated.ts:251 (readOthers set), :255 (readYours set), :246 (readStated keeps the first value of each fact), :264 (readEvents: the reading's events, then the due days, then every other day the story writes)

#### Worked out
- src/lib/case-system/caseFile/otherPartiesRead.ts:71 (a fact its sentence does not write, given once for each party: each party's own, in the reading's order), :81 (a kind its sentence does not write: the party it follows in the reading)
- src/lib/case-system/caseFile/readingStated.ts:786 (SUE_WORD), :793 (pastRelativeClause), :804 (restOfClause), :852 (whyNotOtherSide reads the clause back only to "suing" or "against"), :1027 and :1050 (a phone or email labelled with a party's name: the value after the label)
- src/lib/case-system/parties/parties.ts:404 (allStoryOffers: a part of "I am suing ..." that starts "I ", "We ", "He ", "She ", "They " or "It " ends the parties read from that sentence)
- src/lib/case-system/flow/storyStated.ts:84 (STATES_A_WISH: a sentence in which the person says what they want), :123 (the person being sued's outcome from their own words, only such a sentence)
- src/lib/case-system/caseFile/obligationDates.ts:37 (WEEKDAY_TAIL now built from dates.ts WEEKDAY_NAMES_PATTERN, the one date reader; test:shared-behaviour)
- src/lib/case-system/caseFile/readingStated.ts:192 (EACH_OTHER_PARTY_FACTS: the other side's facts kept once for each party), :201 and :1102 (EACH_OWN_PARTY_FACTS: the person's own facts once for each party on their side; a second own name only from a sentence that speaks for more than one), :797 (whyNotOtherSide: the other side's own name names them), :1089 (the quote taken by code), :616 (one year rule for date facts)
- src/lib/case-system/caseFile/otherPartiesRead.ts:60 (partiesRead: whose each detail is, from its sentence), :76 (otherPartiesRead), :78 (ownPartiesRead)
- src/lib/case-system/parties/otherPartySuggestion.ts:89 (readPartyDetails: each own-side party's details; the person's own share), :94 (each other party's details)
- src/lib/case-system/parties/parties.ts:239 (ADDRESS_RE: unit and street direction), :242 (PHONE_RE: no stray bracket), :273 and :381 (the person's own address sentence, with its one phone and one email), :448 (ReadOtherPartyDetails), :640 and :738 (partyOfOffer and withOfferAccepted for a further own-side party), :659 and :677 (storyPartyOffers: each party offered under their own name, own side and other side)
- src/lib/case-system/claimAmount.ts:93 (a number that is part of a reference is never money), :43 ("She claims $N" is the claim against the person)
- src/lib/case-system/caseFile/claimNumber.ts:57 (claimNumberNamedIn: the story's own claim number; private), :64 (withClaimNumberNamed: adds it to the rules layer where none is held)
- src/lib/case-system/caseFile/courtCity.ts:83 (courtOfficeNamedIn: the court office the story names, official list; private), :101 (withCourtOfficeNamed: adds it to the rules layer where none is held)
- src/lib/case-system/flow/storyStated.ts:101 (storyReadOf: the code-read court office and claim number in the rules layer; the reading's win)
- src/lib/case-system/flow/storyStated.ts:116 (storyReadOf: the person being sued's "I want ..." is their outcome, never the claim sentence or its figure), :317 (withStoryStated: "wants" never held for a person it does not apply to)
- src/lib/case-system/caseFile/storyEvents.ts:73 (monthAndDayWritten, now shared with the facts), :144 (withStoryDates)
- src/lib/case-system/caseFile/obligationDates.ts:67 (obligationEvents, private), :98 (withObligationDates, called only by storyStated.ts)
- src/lib/case-system/caseFile/limitationStart.ts:87 (DEMAND_SENTENCE, exported so the due days never take a demand's day; the rule itself unchanged)
- src/lib/case-system/drafts/recordDrafts.ts:189 (ownWantsText: the person's own outcome, answered only), :202 (defenceDraftOfRecord: the Small Claims Defence draft from the record)
- src/lib/case-system/caseFile/storyLines.ts:192 (morePartyLines: every further party's details and every person, each fact its own line), :146 (heldExtraLines includes them), :180 (personWords: a person's line, moved here from page 2)
- src/lib/case-system/parties/otherPartySuggestion.ts:78 (readPartyDetails: otherKind, the checked reading's kind for one other party), :105 (returned with the details)
- src/lib/case-system/parties/parties.ts:446 (readDetails.otherKind), :699 (storyPartyOffers: the reading's kind over the name's look for other:1's offers; a company's name offered as its company name)
- src/lib/case-system/forms/claimReasons.ts:182 (claimReasonsOf: numbered, for the person bringing the claim; anyone else the person's words), :188 (claimParagraphsOf), :60 (partiesParagraph), :171 (onlyPartyDetails), :148 (factsBySentence: the facts storyReadOf read, by sentence), :120 (amountSentence: dollar figures by format/dollarFigures.ts dollarFiguresIn), :86 (defendantNamed)
- src/lib/case-system/caseFile/storyEvents.ts:71 (daysWrittenIn: the days a sentence writes), :83 (withCourtDates: a full day in words as a court writes it), both through dates.ts

#### Shown
- src/lib/case-system/flow/pageTwoParties.ts:28 (moreYours: a further party on the person's own side), :32 (each further party's own details)
- app/builder/_flow/CaseTogether.tsx:172 (reads pageTwoParties; its own copy deleted), :298 (a further own-side party with their details, under the court's own word for the side), :324 (a further other party's details under the name)
- app/_components/PartiesStep.tsx:464 (a further own-side party offered under the own side's label, never "Another <other side>")
- src/lib/case-system/copy/flowCopy.ts:515 (OBLIGATION_EVENT_LABELS: the owner's words for the due days)
- app/cases/[id]/drafts/page.tsx:283 and :432 (the Drafts page builds a Small Claims Defence draft with defenceDraftOfRecord, on refresh and when started; other courts keep respondingDocumentDraft)
- app/cases/_components/CaseFilePanel.tsx:99 and :205 (draws every heldExtraLines line; unchanged), through app/cases/_components/CaseFactsPanel.tsx:21 on the case page (app/cases/[id]/page.tsx:234) and the Case file (app/cases/[id]/case-file/page.tsx:168), and app/cases/[id]/layout.tsx:299 (the review gate)
- app/builder/_flow/CaseTogether.tsx:46, :330, :337 (page 2 reads personWords from storyLines.ts; its own copy deleted)
- src/lib/case-system/copy/flowCopy.ts:206 (the named party's address, phone and email labels, one definition for the own claim's party and every further party)
- app/_components/PartiesStep.tsx:262 (the Parties step's own reading of the kind, storyReadOf otherPartyKind, first; unchanged, now in step with page 2's offers)
- src/lib/case-system/forms/maps/form7A.ts:85 and :86 (the two reasons boxes), :36 (the attached pages), all through claimReasonsOf; the Forms tab, the filled-form download (app/api/cases/forms/filled/route.ts:51) and the case check (caseReview/caseCheckOfCase.ts:60) fill through this map
- src/lib/case-system/drafts/recordDrafts.ts:180 (the Plaintiff's Claim draft's reasons part, one paragraph a part, on app/cases/[id]/drafts/page.tsx)

#### Read by
- scripts/verification/savedReadings/savedCase.ts, pages.ts, expected.ts and scripts/verification/verifySavedReadings.ts (the free check; check 3 always plants a failing row; check 4: the due days by code alone)
- scripts/verification/verifyClaimAmount.ts, verifyPartiesRecord.ts, verifyCourtOfficeOneOwner.ts (the new code rules, as properties)
- scripts/verification/savedReadings/draftsOffered.ts (the free check's copy of the Drafts page's rule)
- scripts/verification/savedReadings/pages.ts (the overview draws the parties as the panel does: the names line, the one party's address, then heldExtraLines; the raw record dump deleted)
- scripts/verification/verifyReadingStated.ts section 36 (the reading's kind for one other party; two controls)
- scripts/verification/verifySavedReadings.ts (form rows naming no box skip the reasons boxes; first and last name read together)
- scripts/verification/verifyClaimReasons.ts (new, test:claim-reasons: numbered; nothing added; nothing dropped; party details out with a negative control; interest once; the person being sued unchanged; a word added is caught)
- scripts/verification/verifyFormMaps.ts (7A's reasons box expected as numbered paragraphs), verifyFormTextFit.ts, verifyAttachedPages.ts and verifyFormCharacters.ts (every word of the printed reasons kept across the boxes and the pages, now the numbered reasons)

- (o) STORED: src/lib/case-system/caseFile/caseFile.ts:185 (reasonsDraft, read from flow.reasonsDraft at :382); src/lib/case-system/caseFile/fieldFacts.ts:112 (flow.reasonsDraft, not a fact value); written only by src/lib/case-system/caseFile/factSave.ts:71 (flowWithReasonsDraft) from app/api/cases/facts/route.ts:89 (the body's reasonsDraft, readReasonsDraft)
- (o) WORKED OUT: src/lib/case-system/forms/reasonsDraft.ts:226 checkedReasonsDraft (the one checker), :269 heldReasonsDraft (read only for these reasons and amount), :111 isCourtStep, :277 flowWithReasonsDraft; src/lib/case-system/intelligence/reasonsDraftModel.ts:71 draftReasons (the one AI call, prompts at :35 and :52); src/lib/case-system/forms/reasonsDocuments.ts:14 documentsParagraphOf; src/lib/case-system/forms/claimReasons.ts:194 claimReasonsOf, :203 chosenDraftOf, :215 calculatedAmount, :236 defenceParagraphsOf, :253 acceptedSentence, :262 askedSentence, :277 claimParagraphsOf; src/lib/case-system/forms/admission.ts:24 responseOf (moved from maps/form9A.ts, now read by the boxes and the drafted defence; an amount in the answer is read by the one figure reader, dollarFigures.ts); src/lib/case-system/forms/reasonsDraftCase.ts:30 reasonsDraftCaseOf (what the route reads of the saved case: the side, the reasons, the amount and the documents paragraph, never a party detail, since the route reaches the AI client); src/lib/case-system/caseFile/storyEvents.ts:96 daysWithYearsIn, :110 withEventYears, :132 lawWordsIn; app/api/case/reasons-draft/route.ts:47 confirmedEventsOf, :62 createReasonsDraftPost (reads only); src/lib/case-system/policy/switches.ts:152 (reasonsDraft switch)
- (o) SHOWN: app/_components/ReasonsDraft.tsx (the button, the offered draft as printed, Use / Keep, the chosen line and undo; words by id in src/lib/case-system/copy/flowCopy.ts REASONS_DRAFT); drawn by app/_components/FillFromCase.tsx:61 FilledFormFromCase, the one opened form both openers draw (FillFromCase.tsx:88 the button, app/cases/_components/CaseFormLines.tsx:69 the Forms tab's line; the copied 7A-or-other choice deleted from both); the case read again after a save by app/cases/[id]/layout.tsx (useCaseFill's reload); printed by Form 7A's boxes (maps/form7A.ts :85, :86, :36) and now Form 9A's (src/lib/case-system/forms/maps/form9A.ts:32 reasons, through claimReasonsOf) and the claim draft (drafts/recordDrafts.ts:180)
- (o) THE AI SEES: the person's reasons, the confirmed events (day, label, their words) and the amount (reasonsDraftModel.ts reasonsDraftUserPrompt), inside the case's names (withConfirmedGuidance)

#### Read by (o)
- scripts/verification/verifyClaimReasons.ts checks 9 to 18 (the checker, nothing lost, the calculation, the chosen draft printed, stale drafts ignored, 9A, filing lines, the documents paragraph, the route with stand-ins)
- tests/browser/acceptance/small-claims-journeys.spec.ts draftedReasons (the paid run presses the button on Form 7A and T2's Form 9A, reads the draft, presses Use, reads the box)


#### (p) Stored
- the one "Evidence you have" value of the case file, joined once: src/lib/case-system/flow/storyStated.ts:276 (withStoryStated, from the reading's pieces; EVIDENCE_JOIN at src/lib/case-system/caseFile/readingStated.ts:204); read by caseFile.ts:1447 (held("evidence"))
#### (p) Shown (all read the one value; none joins its own copy)
- page 1's evidence slot (src/lib/case-system/caseFile/pageOneReading.ts:60, :61)
- page 2, the Overview and the Case file: caseFile/storyLines.ts:48 ("Evidence you have")
- the drafts' "In your words" under the evidence (drafts/recordDrafts.ts:174, :206, through evidenceListed)

#### (q) Worked out
- the one sentence splitter: src/lib/case-system/sentences.ts:45 (REPORT_INITIALS), :49 (continues); 53 site files import it (the person's story, the site's own text, a card's lead)
#### (q) Shown
- T1's case page card lead from src/lib/case-system/intake/civilClaimTypes.ts:1623, :1694, :1796 and sc-goods-and-services-1.ts (the Cognos text), through sentences()


#### (r) Worked out
- the one example the bar names: src/lib/case-system/results/scResults.ts evidenceExampleOf (NOT_A_PAPER beside it); called by caseReview/caseCheckOfCase.ts:76 (the server's check)
#### (r) Shown
- the preparation bar's buttons: caseReview/caseCheck.ts preparationButtonWords, through copy/caseWords.ts PREPARATION_WORDS.upload, drawn by app/_components/PreparationBar.tsx (no copy of its own)

#### (s) Worked out
- the outline's paragraphs: src/lib/case-system/drafts/caseDrafts.ts affidavitOutlineDraft (one per sentence, at its first event), statement by affidavitStatement
#### (s) Shown
- the Drafts page's Affidavit outline: app/cases/[id]/drafts/page.tsx:281 calls drafts/recordDrafts.ts affidavitOutlineOfRecord, which calls affidavitOutlineDraft (the free check reads the same function); the page builds the timeline entries only (page.tsx:137, the sentence each event was read from), never a statement of its own


#### (t) Worked out
- which sentence is only a party's details: src/lib/case-system/forms/claimReasons.ts onlyPartyDetails (now also any phone number, email or postal code the sentence carries, read by the one contact reader, parties/parties.ts contactValuesIn), called only by claimParagraphsOf in the same file
#### (t) Shown
- Form 7A's reasons boxes and attached pages: forms/maps/form7A.ts:36, :85, :86 (claimReasonsOf)
- Form 9A's reasons, once a drafted defence is chosen: forms/maps/form9A.ts:32 (claimReasonsOf; the defence's own paragraphs are not changed)
- the Plaintiff's Claim draft on the Drafts page: drafts/recordDrafts.ts:180 (claimReasonsOf)
- the drafted reasons shown before "Use these reasons": app/_components/ReasonsDraft.tsx:74 (claimReasonsOf)

#### (u) Worked out
- the check of what the AI read: src/lib/case-system/caseFile/readingStated.ts OWN_SUBJECT and NO_REPRESENTATIVE (used only in that file: yourOver18 at :396-397, the "none" representative at :931)
#### (u) Shown
- page 1's and page 2's lines for the person's age and representative (the checked reading, storyStated.ts storyReadOf), and Form 7A's reasons through claimReasons.ts factsBySentence (a sentence whose facts are all party details is left out)

Count: 37 site files.


#### (v) Worked out
- the drafting prompt: src/lib/case-system/intelligence/reasonsDraftModel.ts REASONS_DRAFT_SYSTEM_PROMPT_7A frame 5 (:42), sent only by draftReasons in the same file (:83), called only by app/api/case/reasons-draft/route.ts
#### (v) Shown
- the drafted reasons before "Use these reasons" (app/_components/ReasonsDraft.tsx) and, once chosen, Form 7A's reasons (forms/claimReasons.ts claimParagraphsOf): unchanged, they print what the checked draft holds

#### (w) Stored
- the reading's held facts: the case file's readStated.admission and readStated.outcome (caseFile/caseFile.ts:157), set only by flow/storyStated.ts withStoryStated (:306) from caseFile/readingStated.ts checkedStated; page 1's held answers sc-defendant-admission-payment and sc-defendant-outcome (caseFile/pageOneReading.ts:55 and the outcome row; flow/storyAnswers.ts storyAnswers)
#### (w) Worked out
- whether a sentence denies owing any of it: src/lib/case-system/forms/admission.ts deniesOwing (:34), the one test; used by readingStated.ts checkedStated (:1078, :1173: "Nothing" held, the sentence as its quote) and admission.ts denialInOwnWords (:60)
- whether a sentence names an outcome: src/lib/case-system/caseFile/readingStated.ts statesAnOutcome (:352), used by checkedStated (:1094) and flow/storyStated.ts storyReadOf (:126, the person's "I want ..." held as their outcome)
- the person's own words denying it: forms/admission.ts denialInOwnWords (:60), the one reader; called by results/scResults.ts (:419, raisedInOwnWords) and forms/claimReasons.ts raisedSentence (:256)
#### (w) Shown
- "What you may be able to raise" on the case page's Overview: app/builder/_flow/ResultsBlocks.tsx:193-198 (results-raise-own-words), drawn only by app/cases/[id]/page.tsx:380
- Form 9A's reasons once a drafted defence is chosen: forms/claimReasons.ts defenceParagraphsOf (change g, after what happened), printed by forms/maps/form9A.ts (claimReasonsOf)
- "What you accept you owe" (copy/flowCopy.ts:103) on page 2, the case facts, the Case file and the Forms page, and Form 9A's dispute box (forms/maps/form9A.ts, responseOf: "Nothing" is accepting none): each reads the held answer, unchanged
- page 1's question "What do you want to happen with the claim against you?" (intake/questionBank.ts:489): asked when no outcome is held (caseFile/missingFacts.ts), unchanged

#### (x) Worked out
- when the card says "Loading..." and hides: app/builder/_components/StageAnswerPanel.tsx (switching, onFirstDrawn), the one panel; drawn by app/cases/[id]/page.tsx:299 and app/builder/page.tsx:2234
#### (x) Shown
- the case page's Overview: app/cases/[id]/page.tsx shows its content once the card has drawn (pageReady), at most CARD_WAIT_MS (20 s) later
- page 2's panel (app/builder/page.tsx:2234): the same panel, so the same card stays on screen while its step loads again

#### (y) Worked out
- the note beside a line held from the story: src/lib/case-system/flow/storyNotes.ts storyNotesForPage pending, the one owner
#### (y) Shown
- page 2's lines: app/builder/_flow/CaseTogether.tsx:207, :212, :261, :347, :354
- the case facts: app/cases/_components/CaseFilePanel.tsx:181, :202, :208
- the analysis overview: app/builder/_components/IntelligenceOverviewPanel.tsx:394-397, :419

Count: 23 site files.

## How searched

### Item 9

grep "preparation" and ".preparation" over app/ and src/ (the readers: PreparationBar.tsx, page.tsx, caseCheck.ts
itemsNotInPreparation; the other hits are other engines' own word "preparation"); grep "caseCheckOf(", "caseCheckOfCase(",
"useCaseCheck(" (layout, FormsWorkspace); grep the court office facts across forms/ (only mapHelpers.ts makes them) and
"optional: true"; the words on screen "How prepared your case is", "of", "done", "Still to do" (copy/caseWords.ts
PREPARATION_WORDS, one owner).

### Item 1 (docs/status/places/fix-menu-never-breaks.md)

`grep -rn "navLinks|aria-label=\"Primary\"|<nav" app src --include=*.tsx`; the menu's words ("Courthouses", "Glossary");
`grep -rn "Case sections|Parts of this section|Choose a court"`.

### Item 4 (docs/status/places/fix-one-deadline-sentence.md)

- `git grep -n "claim was discovered"` over app/ and src/: 46 lines; each read (stage map `countFrom` fields, the
  published blocks' `yourDeadline`, the statute quotes in the claim kinds, comments).
- `git grep -n "periodLine\|periodUnit\|countFrom}"`: the two places that word a period (scResults, StageAnswerPanel).
- `git grep -n "yourDeadline\|renderDeadlineSection("`: the full answer's two paths (stageAnswerView.ts :301, :413).
- The words on screen: T5's 18 screens (run 50957001914) searched for "claim was discovered", "2 years", "two years",
  "Your deadline", "2028": the discovery words on screen 6 only (page 2, before confirming).

### Item 5 (docs/status/places/fix-never-ask-what-reading-holds.md)

`git grep -n "storyAnswers\|storyHeldOf\|storyAnswerKey"` (the holders); `missingFacts(.*"questions")` (8 suites);
`FLOW_QUESTIONS` and `dateQuestionsForStep` (listed for every Small Claims step: 13 ids); `READ_FACTS` keys (55 before);
the question words of each unmapped fact in `intake/questionBank.ts`; `storyPendingAnswers` (where a held answer is shown
and counted).

### Item 6a/6b (docs/status/places/fix-person-details-attach.md)

`git grep -n "checkedPeople("` (1 caller), `git grep -n "people:" src/lib/case-system/understanding/understandCase.ts`,
and T5's screens (run 50957001914) for "Gagnon": her entry with no address or phone.

### Item 6c (docs/status/places/fix-every-document-named.md)

`git grep -n -E "(record|file|next|read|readStated|merged|kept)\??\.evidence\b|\"evidence\""` over src and app (34 lines,
the old Civil and Family analyse routes and masterCase types are other stores of a typed answer, not this slot);
`git grep -n "evidenceIn"`; `git grep -n "checkedStated("` (2: the definition and `storyStated.ts:218`); the words
"Evidence you have" and "Your evidence" (`factLabels.ts:43`, `flowCopy.ts:473`, `storyLines.ts:47`, `intakeReview.ts:72`,
and the Civil and Family intake boxes, which are the person's own answer).

### Item 7 (docs/status/places/fix-one-province.md)

`grep -rniE "province" app src` (123 files) narrowed to field reads and writes:
`grep -rnE "\.province\b|province:|\"province\"|provinceCode|PROVINCE" app src`; the owning function's callers
(`provinceCode`, `readParties(`, `addressLine`, `personAddress`, `municipalityAndProvince`, `heldOwnClaimPartyDetails`);
the Ontario patterns (`grep -rn "const ONTARIO"`); the boxes people type into (`<input` and `<select` in PartiesStep,
CasePeople, OwnClaimPartyBoxes); the words on screen ("Province", "Your province", "Representative's province").

### Item 8 (docs/status/places/fix-not-filed-before-filing.md)

`grep -rnE "filed in|is filed\b|been filed|are filed" app src` (user-visible strings); `grep -rn "officeFiledAt|courtOfficeChooseFiled|choosesOfficeToFile"`;
the card's callers (`grep -rn "<NextStepPractical"`, `courtCityBelongs=`); the copy of stepOfficeOf (`rightCourtCityOf(` in app/).

### Item 10 (docs/status/places/fix-add-only-missing.md)

`grep -rn "phone number or email" app src`; `grep -rn "PARTY_MORE_LINKS"` (its one screen and its one suite);
`grep -rnE "\"Add (a|an|your|their|the)? ?(phone|email|second|address|postal|street|representative)|Add phone|Add email|Add contact" app src`
(no other link); the link's testid `parties-optional-open`.

### Item 11 (docs/status/places/fix-library-under-right-heading.md)

Scripts over `CLAIM_TYPES`, `CIVIL_CLAIM_TYPES`, `FAMILY_MATTER_TYPES` (the three scans above), and
`git grep -n "jurisdiction covers claims for money\|can handle any action for the payment of money"` over src/.

### Item 12 (docs/status/places/fix-oldest-first.md)

`grep -rnE "ascending: false|b\.[a-zA-Z_.]*(date|Date|day|At|_at|occurred|On)[a-zA-Z_]*\)?\.localeCompare\(a\.|(day|date|At|_at|On)[a-zA-Z]* < b\.[a-zA-Z_.]* \? 1 : -1|\.reverse\(\)" app src`;
every `.sort(` in `src/lib/case-workspace/`, `src/lib/case-system/evidence/`, the case pages; every reader of
`GET /api/cases/events`; the words "newest" and "oldest".

### Item 2 and 3 (page 2) (docs/status/places/fix-page-two-facts-only.md)

- `git grep` for `scV2Results`, `<ResultsBlocks`, `<TogetherForms`, `<StageAnswerPanel`, `<UpcomingDeadlines`,
  `asksExactDay`, `exactDayKey`, `HELD_ROUGH_DATE`, `ADD_EXACT_DATE`, `DONT_KNOW_EXACT_DAY`, `elementStates`,
  `scResults(`, `checkedAdvice`, `evidenceForRecord`, `EVIDENCE_HEADING`, `CASE_DETAILS_ANCHOR`, `<CaseFilePanel`.
- The words on screen: "What we have so far", "What you will need to show", "Evidence people often gather", "Work out
  your dates", "day not given yet", "Can you give the exact date?".
- `git grep` in tests/ and scripts/ for `together-forms`, `results-`, `open-case-home`, `evidence-guidance`,
  `stage-answer-date-held`, `pageTwoF`, `pressedKey`, and every suite reading `ResultsBlocks.tsx`, `CaseTogether.tsx` or
  `builder/page.tsx` (`findsuites.cjs`).
- The last paid T5 run (50957001914, e1120ebb2, before #935): which screens show each block.

### Item 3 (Forms tab) (docs/status/places/fix-forms-tab-one-line.md)

- `git grep` for `FORMS_STEPS`, `StepFormRow`, `NextStepPractical`, `FillFromCaseButton`, `fillableMap`, `fillForm(`,
  `forms-step`, `forms-for-next-step`, `OwnClaimCard`, `FormsWorkspace`.
- The words on screen: "Your forms, step by step", "Your step now", "Steps that usually come next", "Fill in Form",
  "boxes still need".

### Decisions 1 and 2, and the interest boxes

- grep "interestUnder", "interestByHand", "interestUnderByHand", "interestRateByHand" in src and app (7A and 10A, nothing else).
- grep "Signature", "Signed" box reasons over every form map (FORM_MAPS survey: 57 maps; 6 "Signed ..." reasons).
- grep "GUIDE_AMOUNT_EXPLANATION" (the two entries only).
- grep "When you file", "sign and date" in app and src (none before).

### Fixes from the paid run of 22 Dec 2026

- grep "confirmedStage" in src (caseStep.ts is the one place the step is suggested from the stage).
- grep "limitationLine(" in src (scResults.ts and the step's deadlines; the step's card draws the step's).
- grep "Upload your" in src and app (caseWords.ts upload, the one builder).
- grep "formsHeaderOf(" in app and src (the Forms page only).
- grep "claim against the other person" in src (questionBank.ts only).

### The build-spec round of 22 Dec 2026 (spec s. 2, 3, 4 and 6's form filling)

- grep -rn "otherPartyContactLines(\|ownPartyLines(" app src: storyLines.ts (the owner of the lines), pageTwoParties.ts, and app/api/workspace/organisation/route.ts:182 (the organisation report's own use of ownPartyLines, a different view, left as it is).
- grep -n "shownOffers\|moreOthers\|otherNameOffer" app src: only CaseTogether.tsx and pageTwoParties.ts.
- grep -rn "checkedStated(" src app: storyStated.ts withStoryStated only (the scripts' calls are suites).
- grep -rn "readPartyDetails\|readDetails" src app: otherPartySuggestion.ts and parties.ts only.
- grep -rn "courtLocation" src app: the fact of the court office question (sc-court-office, factRegistry.ts:94 includes a person starting a claim), read through storyReadOf by storyAnswers.ts (page 1) and courtCity.ts courtOfficeOf (every page and form box).
- grep -rn "checkedEvents(\|readEvents" src app: storyStated.ts sets it; countedFrom.ts, CaseTogether.tsx (eventsAsLeft) and the limitation start read it.
- grep -rn "payment-due\|work-due" src: limitationStart.ts (the rule), storyEvents.ts eventMarks, and now obligationDates.ts.
- grep -rln "moneyMentions(\|claimAmountFromStory(" app src: storyAnswers.ts, amounts.ts, storyLines.ts, storyOffers.ts, narrativePrefill.ts and claimAmount.ts itself, all through the one reader, so the reference-number and "she claims" rules reach every one.
- grep -rln "readYours\|\"yours:" app src: caseFile.ts, storyStated.ts, otherPartySuggestion.ts, parties.ts, pageTwoParties.ts, CaseTogether.tsx.
- grep -rn "offer.party !== \"you\"" app src: PartiesStep.tsx:257 (unheldOffers, which would have labelled a further plaintiff as the other side; now labelled by side) and parties.ts:680 (readsOther; a "yours:N" offer is the reading's own).
- grep -rln "courtFileNumber" src: the claim number is read by page 1 through storyReadOf (pageOneReading.ts "sc-claim-number", by reading), so the code-read number reaches page 1, page 2 and the Overview through the existing path.
- "The plaintiff is <name>, of ..." (S3) was read by code at first and taken out: a role word is read only by the side's one owner (test:side-one-owner flagged it, and its list may only shrink), so S3's Paula address and phone wait for the reading.
- grep -rn "wantsFactOf\|sc-defendant-outcome" src app: factRegistry.ts (the owner), storyLines.ts (one "what you want" line), recordDrafts.ts, pageOneReading.ts (the outcome question, filled by reading through storyAnswers.ts), storyStated.ts (the reader). The words "Outcome you want" and "What do you want to happen with the claim against you?" come from the question bank and the fact labels only.
- What the person being sued wants: grep -rn "wantsFactOf\|merged.outcome" src: storyStated.ts storyReadOf is the one place the story's wants becomes their outcome; recordDrafts.ts heldWantsText reads that outcome, so the one gate covers page 1 and the Your story draft.
- The Drafts page is unchanged: moving its offering rules into a shared module put its allowed reads (test:case-file-guard, a list that may only shrink) in a new file, so the free check copies them instead (scripts/verification/savedReadings/draftsOffered.ts, a declared stand-in).
- No party from a spoken clause: grep -rn "SUING_RE\|am suing" src app: parties.ts is the only reader that splits "I am suing ..." into parties (claimAmount.ts reads the same words only for money). Every page and form takes its parties from the offers parties.ts allStoryOffers makes, so the one rule covers page 1, page 2, the Overview, the Case file, Forms 7A and 1A and the drafts (test:saved-readings: 7 S4 rows fail without it, and every story carries the "no party is named from a clause the person speaks" rows).
- Every party's own details after the checks: the free check now rebuilds S1 to S4 from the paid run's real readings (fixtures/saved-readings, desktop and phone) and reproduced S1's empty boxes with no AI call; the checks that refused them were found by running checkedStated on the saved reading (rejections: "the person's own address" for every other-party detail, "the other side's detail" and "not an email address" for the labelled phones and emails, "the quote does not show the answer" for Gary's kind). grep -rn "whyNotOtherSide\|otherPartiesRead\|ownPartiesRead" src: whyNotOtherSide is read only inside readingStated.ts (partyDetailWhy and the other side's street and city); otherPartiesRead and ownPartiesRead are read by flow/storyStated.ts (readOthers, readYours), which every page and form takes its parties from.
- grep -rn "respondingDocumentDraft(" app src: app/cases/[id]/drafts/page.tsx (two calls, both now choose defenceDraftOfRecord for Small Claims) and the module itself; no other page builds a Defence draft.
- grep -rn "claimDraftOfRecord\|defenceDraftOfRecord" app src: recordDrafts.ts and drafts/page.tsx only.
- grep -rn "heldExtraLines(" app src scripts: CaseFilePanel.tsx:99 is the one page reader; the free check's pages.ts and suites (verifyCaseFileDetails, verifyCourtOfficeOneOwner, verifyFactMatrix, verifyReadingStated, verifyScFlowCore).
- grep -rn "<CaseFilePanel\|<CaseFactsPanel" app: app/cases/[id]/layout.tsx (review gate), CaseFactsPanel.tsx, app/cases/[id]/page.tsx and app/cases/[id]/case-file/page.tsx; none prints the parties or people another way (grep -n "people\|parties\.\|witness" on both pages: nothing).
- grep -rn "personWords" app src: CaseTogether.tsx only (its copy, now storyLines.ts); src/lib/case-system/personWords.ts personWordsOnly is a different reader (the person's own words), left as it is.
- grep -rn "CASE_PEOPLE" app src: CasePeople.tsx (the Parties step), CaseTogether.tsx (page 2) and now storyLines.ts, the same role words.
- grep -rn "otherPartyKind" app src: readingStated.ts (the check), PartiesStep.tsx:262 (reading first), storyStated.ts:129 (a business name read as a company), otherPartySuggestion.ts (now otherKind for one party, partyOf for two or more); the fact's registry entries (factMeanings, factRecord, factRegistry, factsOfQuestion, factTypes).
- grep -rn "isCompanyName(" src/lib/case-system/parties/parties.ts: the name's look in allStoryOffers, the named push and the read parties' fallback; the reading's kind now wins for one other party as it already did for two or more.
- grep -rn "ctx.reasons\|reasonsOf\|splitReasons\|reasonsText" src app: form7A.ts (three reads, now claimReasonsOf), form9A.ts (the person being sued: unchanged), recordDrafts.ts:106 reasonsText (the claim draft now reads claimReasonsOf; "Your story", the defence and the affidavit keep the person's words).
- grep -rn "Reasons for claim\|REASONS FOR CLAIM\|Reasons for the claim" app src: only form7A.ts and recordDrafts.ts print the claim's reasons; form10A.ts is the person's own claim from their own-claim answer (unchanged); the claim-type library's guide quotes are text, not the reasons.
- grep -rn "formContextOf(" app src: every form fill (FillFromCase.tsx, forms/filled route, drafts page, caseCheckOfCase.ts) goes through fillForm with the one map.
- The copy guards on the first run: test:amount-one-reader (a dollar-figure pattern of its own: now dollarFiguresIn), test:case-file-guard (findDates outside the case file module: moved to caseFile/storyEvents.ts; a "yourCity" literal: the facts are matched by their prefix), test:one-decider (a second checkedStated read: now storyReadOf, the one home). Nothing added to any allowed list.
- (o) grep -rn "claimReasonsOf\|ctx.reasons" app src: form7A.ts, form9A.ts (now claimReasonsOf, so a chosen defence prints), recordDrafts.ts:180; the defence draft and the affidavit keep the person's words (not this change).
- (o) grep -rn "FilledForm7A\|<FilledForm " app: FillFromCase.tsx and CaseFormLines.tsx drew the same choice (now one FilledFormFromCase); app/builder's CaseTogether.tsx draws FilledForm7A on page 2, where no panel is shown (page 2 saves the whole checkpoint from its own copy, and the case is not read again there).
- (o) grep -rn "flowWithElementAnswers\|flowWithDocumentLinks" src: the facts route's flow writers (factSave.ts); the drafted reasons write beside them, by their own writer.
- (o) grep -rn "case_events\|liveCaseEvents\|getAuthenticatedOwnedCaseEvents" app src: the confirmed events are read on the server only (serverAuth.ts), never in a form's context; the route reads them, so the years come from the confirmed events.
- (o) grep -rn "exhibit_number" app src: the exhibit book route and evidenceRecord.ts evidenceRecordOf (the one name and date of each document); the documents paragraph reads evidenceRecordOf.
- (o) grep -rn "responseOf\|NONE_ACCEPTED\|ADMISSION_QUESTION" src app scripts: only maps/form9A.ts; moved whole to forms/admission.ts (no copy left).
- (o) grep -rn "settlement conference\|want to file\|nothing filed" src/lib/case-system/forms: none before; isCourtStep is the one pattern, read by the checker and the code's reasons.
- (o) grep -rn "may be able to raise\|raiseElementId" src: the A4 points carry the site's wording and an answer, no words of the person's per point (storyFit keeps no topic quote): change g not built.
- (p) grep -rn "EVIDENCE_JOIN" src app scripts tests: one join (flow/storyStated.ts) and one check (verifyReadingStated.ts check 33, which splits on it). grep -rn '\.; ' over the free check's page text (scripts/verification/savedReadings/pages.ts views of all 10 stories, 20 readings): 100 lines before, 4 after, the 4 being "TEST Northwood Pools Ltd.; TEST Gary Northwood" (a company's period). grep -rn "Evidence you have\|held(\"evidence\")" src app: storyLines.ts and caseFile.ts only.
- (q) grep -rn "In Queen v. Cognos" src app: civilClaimTypes.ts (3) and sc-goods-and-services-1.ts; every reader splits through sentences.ts (grep -rln "/sentences\"" src app: 53 files); no second splitter for a card's lead.
- (r) grep -rn "evidenceExampleOf\|preparationButtonWords\|Upload your" src app scripts: one picker (scResults.ts), one button (caseCheck.ts), one wording (caseWords.ts); the library scanned for first examples starting with a date, a day, when or an amount (13 of 1,100 categories, all Small Claims kinds).
- (s) grep -rn "affidavitOutlineDraft\|affidavitStatement\|Affidavit outline" src app scripts: one builder (caseDrafts.ts), called by recordDrafts.ts and the Drafts page; the free check's page text of all 10 stories (20 readings and 10 with none): 22 of 30 outlines repeated a sentence before, 0 after.
- (t) grep -rn "claimReasonsOf\|claimParagraphsOf\|onlyPartyDetails" src app: one filter (claimReasons.ts), four places that print it (form7A.ts, form9A.ts, recordDrafts.ts, ReasonsDraft.tsx); every Form 7A reasons box of both paid runs read for "phone", "email", "lawyer", "over 18" and contact values: F-1, T5 and F-3 printed them, T1, T3, T4, S1, S2, S4 did not.
- (u) grep -rn "OWN_SUBJECT\|NO_REPRESENTATIVE" src app: used only in readingStated.ts.
- (v) grep -rn "REASONS_DRAFT_SYSTEM_PROMPT_7A" src app: one prompt, one caller. F-3's refusal reproduced with two local calls on its reasons and page 2's eight events: one refused (missing 11-09, 11-27, 11-12: "[word: give]"), one passed.
- (w) grep -rn "admission\b" src/lib/case-system (questionBank, pageOneReading, factsOfQuestion, form9A, claimReasons, readingStated); grep the screen words "What you accept you owe" and "Outcome you want" (copy/flowCopy.ts:103, copy/factLabels.ts:36); T2's screens of paid run 51633902872 read at steps 08, 09, 11, 12, 16 and 19: both lines held the denial on every one.
- (x) grep -rn "Loading…" app: StageAnswerPanel.tsx (the card), CaseWorkspace.tsx (the case layout's own, before the case loads), CaseTimeline.tsx (the Timeline tab); grep -rn "<StageAnswerPanel" app: two pages. The two failing rows' screens read: "Loading…" right under "Your step: ...", "What you will need to show" next.
- (y) grep -rn "\.pending(" app: the callers above; T4's page 2 in 51633902872 read: "What you have tried to settle it" quoted "I texted Daniel the same day with photos.", and "told first" then showed "Yes (from your story, not yet confirmed)"; on the phone run the order quoted it on "told first".

## Owner

### Item 9

caseCheck.ts caseCheckOf (its `preparation.counted`), one function for the bar, "Still to do", "Things to sort out" and
"Check my case file".

### Item 1 (docs/status/places/fix-menu-never-breaks.md)

`app/layout.tsx` `navLinks` and its desktop row; the check: `tests/browser/header-account.spec.ts` (every menu word on one
line at 412, 1024, 1280, 1440 and 1600 px, signed in, and the menu button visible wherever the row is not).

### Item 4 (docs/status/places/fix-one-deadline-sentence.md)

`src/lib/content-library/periodWords.ts`: `periodRest` / `periodLine` (a period with no date counted) and
`isLimitationDeadline` (moved here from `caseFile/stepDeadlines.ts`, which re-exports it). The sentence:
`copy/caseWords.ts LIMITATION_NOT_COUNTED` (the case check's `limitationNotCounted` is it).

### Item 5 (docs/status/places/fix-never-ask-what-reading-holds.md)

`caseFile/pageOneReading.ts PAGE_ONE_READING`: for every page-1 question id, what answers it from the story. `storyAnswers`
reads it to hold an answer; nothing else decides it.

### Item 6a/6b (docs/status/places/fix-person-details-attach.md)

`checkedPeople` (readingStated.ts). Check: `test:reading-stated` check 29 (extended: T5's details sentence, the tow
company, the friend who saw it; old code fails both T5 checks).

### Item 6c (docs/status/places/fix-every-document-named.md)

`checkedStated` decides which items are kept; `withStoryStated` holds them in the one `evidence` slot. Every screen reads
the slot.

### Item 7 (docs/status/places/fix-one-province.md)

`src/lib/case-system/parties/province.ts`. Guard: `npm run test:one-province` (new) — every way of writing a province
gives its code; readParties turns a saved "Ontario" into "ON"; a reading's "Ontario" is offered as "ON"; every form box
and address line prints the code; no other file holds a province list or an Ontario pattern; each province box on the
three screens is the picker.

### Item 8 (docs/status/places/fix-not-filed-before-filing.md)

`choosesOfficeToFile` (factRegistry.ts), read through `stepOfficeOf` (courtCity.ts). Guard: `npm run test:not-filed-before-filing`
(new): before filing the card's office is "will file", after filing and for the person sued it is not; the card picks
`officeWillFile` from it; every place that draws the card passes it from stepOfficeOf; no screen works the office out on
its own.

### Item 10 (docs/status/places/fix-add-only-missing.md)

`src/lib/case-system/parties/partyMore.ts missingForLink` (new, pure) with `PARTY_MORE_LINKS` for the words. Guard:
`npm run test:ui-faults` (its check (i), updated) and `npm run test:add-only-missing` (new): both held, both from the story,
or one of each: no link; one missing: the link names it alone; the screen draws the link only through missingForLink.

### Item 11 (docs/status/places/fix-library-under-right-heading.md)

The catalogue entry itself (`claimTypes.ts`); every screen reads it through `results/scResults.ts` and `kindView.ts`.
The check: `test:library-headings` (new) fails when the monetary limit alone explains a heading that is not about the
limit, or a "the amount claimed reflects" heading is not explained by how the amount is worked out. Old code: 2 of 4
checks fail, naming these 3 entries.

### Item 12 (docs/status/places/fix-oldest-first.md)

`recordedSteps`. Guard: `npm run test:communications-recorded` (its check 5, now oldest first) and `npm run test:oldest-first`
(new): recordedSteps lists oldest first with same-day ties in saved order; no other newest-first ordering of dated rows
in app/ or src/ but the ones named above, each with its reason.

### Item 2 and 3 (page 2) (docs/status/places/fix-page-two-facts-only.md)

- Page 2's content: `app/builder/page.tsx` `scV2Results` section (layout) and `CaseTogether.tsx WhatWeHave`.
- The moved blocks: one component each, drawn on the Overview only.
- The exact-day ask: the fact's line (`WhatWeHave`), its words `askCopy.ts`, its decline `offerChoice.ts exactDayKey`.

### Item 3 (Forms tab) (docs/status/places/fix-forms-tab-one-line.md)

- The Forms tab's layout: `app/cases/[id]/forms/page.tsx`.
- A form's line and its count: one component (`app/cases/_components/CaseFormLines.tsx`) and one count function
  (`forms/boxCounts.ts`), over `fillableMap` and `fillForm`.

### Decisions 1 and 2, and the interest boxes

- The interest boxes: forms/mapHelpers.ts interestBoxes. The rate: format/interestRate.ts rateOf. The reminder:
  caseReview/caseCheck.ts, from copy/formBoxCopy.ts SIGNED_BY_THE_PERSON. The amount entries: intake/claimTypes.ts
  GUIDE_AMOUNT_EXPLANATION.

### Fixes from the paid run of 22 Dec 2026

- The step: caseStep.ts suggestedStepForCase. The counting day: caseFile/limitationStart.ts limitationEventOf. The upload
  words: copy/caseWords.ts PREPARATION_WORDS. The header: caseFile/formsHeader.ts.

### The build-spec round of 22 Dec 2026 (spec s. 2, 3, 4 and 6's form filling)

- What page 2 shows for the parties and what Yes accepts: src/lib/case-system/flow/pageTwoParties.ts pageTwoParties.
- Whose each other-side detail is: caseFile/otherPartiesRead.ts otherPartiesRead.
- The court office the story names: caseFile/courtCity.ts courtOfficeNamedIn, through withCourtOfficeNamed, called only by flow/storyStated.ts storyReadOf.
- The story's events: flow/storyStated.ts withStoryStated (checkedEvents, withObligationDates, withStoryDates).
- The days something was due: caseFile/obligationDates.ts obligationEvents.
- Every party on the person's own side: caseFile/otherPartiesRead.ts ownPartiesRead, held as readYours.
- The story's own claim number: caseFile/claimNumber.ts claimNumberNamedIn, through withClaimNumberNamed, called only by flow/storyStated.ts storyReadOf.
- What an amount in the story is: claimAmount.ts moneyMentions (unchanged owner).
- The parties the story's "I am suing ..." sentence names: parties/parties.ts allStoryOffers (unchanged owner).
- Whose a party detail is, in the reading's checks: caseFile/readingStated.ts whyNotOtherSide; whose among two or more parties: caseFile/otherPartiesRead.ts partiesRead (unchanged owners).
- The Small Claims Defence draft: drafts/recordDrafts.ts defenceDraftOfRecord (new owner; the old responding draft still owns Superior Court and Family Court).
- Every further party and person on the case page and the Case file: caseFile/storyLines.ts morePartyLines, through heldExtraLines (new owner); a person's line: storyLines.ts personWords (moved from page 2).
- One other party's kind on the offers: parties/parties.ts storyPartyOffers, from parties/otherPartySuggestion.ts readPartyDetails otherKind (the checked reading through storyReadOf).
- Form 7A's reasons as numbered paragraphs: forms/claimReasons.ts claimReasonsOf (Form 7A's map and the claim draft read it; formContext.ts reasonsOf still gives the person's own words it is built from).
- The drafted reasons: forms/reasonsDraft.ts (checkedReasonsDraft checks, heldReasonsDraft reads, flowWithReasonsDraft writes), the AI call intelligence/reasonsDraftModel.ts draftReasons, assembled by forms/claimReasons.ts (claimParagraphsOf for 7A, defenceParagraphsOf for 9A); the person being sued's answer to the claim: forms/admission.ts responseOf (moved, one owner).
- "Evidence you have" as one value: flow/storyStated.ts withStoryStated (the one join).
- Where a sentence ends: sentences.ts sentenceSpans (continues), for the person's words and the site's own text alike.
- The paper a checklist item's button names: results/scResults.ts evidenceExampleOf.
- The Affidavit outline's paragraphs: drafts/caseDrafts.ts affidavitOutlineDraft.
- Whether a sentence of the story is only a party's details, for the reasons: forms/claimReasons.ts onlyPartyDetails.
- Whether a quote says the person is 18 or over, or has no representative: caseFile/readingStated.ts.
- The drafting prompt: intelligence/reasonsDraftModel.ts.
- Whether a sentence denies owing any of it, and the person's own words doing so: forms/admission.ts deniesOwing and denialInOwnWords. Whether a sentence names an outcome: caseFile/readingStated.ts statesAnOutcome.
- When "Your next step" says "Loading...": app/builder/_components/StageAnswerPanel.tsx; when the case page shows: app/cases/[id]/page.tsx.
- The note beside a line held from the story: flow/storyNotes.ts.

## Other notes from the items' lists

### Item 5: Check

`test:never-ask-what-reading-holds`: every page-1 question (each `FLOW_QUESTIONS` id by side, each step date question)
has an entry; every entry names a real holder (a slot in `STATED_FACTS`, an extra in `STATED_EXTRAS`, a reading fact in
`READ_FACTS`); and, for every entry held from a reading fact, a case where page 1 asks the question stops asking it once
the reading holds that fact. T5's estimate question, from T5's own sentences, is held and not asked.

### Item 6a/6b: Item 6b: a business that provided a service is "also involved", not a witness

Site owner, item 6 (b): "businesses that provided a service are "others involved", not witnesses". T5 (task A item 7):
"TEST Capital Towing (the company that towed the car) is listed as a witness."
The item also says: "a witness is a person the story says saw or heard something; an expert is a person who examined
and reported".

- The roles: `src/lib/case-system/parties/parties.ts:59 PERSON_ROLES` (stored in the record's `people`). **Adds
  `involved`.**
- Asked of the AI: `understandCase.ts` the `people` schema and instruction. **Adds the role and says a business or person
  that only provided a service (towed, rented, stored, sold or repaired) and did not see or hear what the case is about is
  "involved", never a witness.**
- Checked: `readingStated.ts checkedPeople`. **A "witness" whose quote and "did" say no seeing or hearing is held as
  `involved`. An "expert" whose quote and "did" say no examining or reporting (examined, inspected, diagnosis, report,
  estimate, quote, found) is held as `involved` too.** The instruction's expert is now "examined something and reported
  on it" (it said "inspected, estimated, repaired or reported": a shop that only repaired was an expert).
- Words (one place, `copy/flowCopy.ts CASE_PEOPLE`): role "Also involved", its hint, "Add someone else involved"
  (listed in needs-review-wording.md for the owner).
- Shown: page 2's "Witnesses and others" and the Parties step's people (`app/_components/CasePeople.tsx`, boxes: name,
  organisation, address, phone, email). Never on Form 13A or the drafts' witness list, nor counted by the case check's
  "a witness is not added" (each reads only witnesses and experts, `peopleOf`: `form13A.ts:58`, `recordDrafts.ts:220`,
  `caseCheck.ts:131`).

### Item 6c: Why it held one sentence (the cause, in code)

- The reading asks for `evidence` as ONE words fact, "as one list in the story's order" (`readingStated.ts:57`, E2 of
  15 Dec 2026, #841).
- The reading writes sentence numbers, and code puts back one stretch of the story as the quote: "one sentence, or a run
  of at most three in a row ... otherwise the first" (`understandCase.ts withSentenceQuotes`, 21 Dec 2026). T5's documents
  are in sentences 7 to 15, so the quote was the first of them only, and the list could hold only what that one sentence
  says.
- `checkedStated` refuses a second entry of a fact ("fact already read", `readingStated.ts:912`), so the reading could not
  give the items one by one either.

### Item 6c: Check

`test:reading-stated` check 33 (T5's nine pieces, each with its own sentence): every piece kept; the same piece twice kept
once; a piece not in its sentence refused; at most 12; through `withStoryStated` the one slot holds all nine in the story's
order, from the story, not yet confirmed. On the old code 7 of its 9 checks fail.

### Item 2 and 3 (page 2): Not changed here, and why

- Civil and Family builder results (`app/builder/page.tsx:2279-2320`): those courts have no "Your case, together" page
  yet (their two pages are the Civil/Family plan); their step card stays until then.

### Item 3 (Forms tab): Found and not decided here

- Kept, not removed: the owner's 7 Dec 2026 rule (`tests/browser/acceptance/agreement.ts REQUIRED_FACTS`, "the forms page
  shows side, other party, amount, court office, form(s) and fee") and the 15 Dec 2026 fee decision ("$108 on the Forms page
  too"). The step's card and the own claim's card stay under the lines, with the listed forms left out (`listedKeys`), so
  each form is one line and the fee, filing, court office and service still show here. Reported to the owner as a choice
  they may change.
