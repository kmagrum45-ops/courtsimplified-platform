# Facts the case record needs for the official forms (spec for Lane A)

Written 15 Nov 2026 by Lane B (forms), from the form maps in `src/lib/case-system/forms/maps/`. Every box on the
official forms that stays blank today because the record does not hold its fact is listed by
`neededFacts()` (`forms/maps/index.ts`); this spec groups them into facts, in the owner's priority order.

**How to read it.**

- **Fact**: a proposed record name (Lane A owns the record and decides the final name).
- **Type**: what the value is.
- **Forms**: which forms the fact fills.
- **Question**: one question in plain English. It uses the form's own words, quoted from the saved official PDF, and
  states no law.
- **Where**: where the question is asked.
- **Not sure?**: whether "I'm not sure" is offered. Where it is, the box stays blank and says so, and the question is
  never asked again (the standing rule).

Nothing here is built. The forms side reads a fact only once the case file (`caseFileOf`) holds it. No form reads the
fact record or any other store directly.

Questions marked **(needs checked wording)** may not be asked until the legal review chat has given the explanation
that goes with them; see `docs/forms/wording-needed.md`.

---

## (a) First priority: court file number and court office

| Fact | Type | Forms | Question | Where | Not sure? |
|---|---|---|---|---|---|
| `courtFileNumber` | text (as printed, e.g. "SC-26-00001234"); never a number type | 9A, 8A, 1A (claim no.); Family 10, 13, 13.1 (court file number); later 7A/8 once issued | "What is the claim number (court file number) on the papers you were served with? It is at the top right of the first page." | It already exists as a fact (`FACT_IDS`) with a question id `courtFileNumber` (`factsOfQuestion.ts`), but **the case file does not expose it**. Request: add it to `caseFileOf`, so forms read `file.courtFileNumber`. Ask it on the step page for anyone served or with a case going; never for someone starting a case (the office gives it then). | Yes: "I don't have it yet" |
| `courtOffice` | an id from the verified court directory (below), never free text | 9A, 8A (Small Claims Court, address, phone); Family 8, 10, 13, 13.1 (name of court, court office address); 7A (where it will be filed) | Served: "Which court office is named at the top of the papers you were served with?" Starting: "Which court office will you file at?" Both are a choice from the list, searchable by city. | Step page, as a list from the directory, never typed. | Yes: "I don't know yet" |

**Where the court offices come from: verified court data only.**

- **Small Claims:** `src/lib/content-library/courts/courtLocations.json` (`COURT_LOCATIONS`). It is built from the
  Superior Court of Justice location pages (https://www.ontariocourts.ca/scj/court-locations/all-court-locations/),
  fetched 2026-09-30. The page text is saved under `docs/sources/court-locations/<slug>.txt`, and
  `npm run test:court-locations` checks every value against it. **59 locations list a Small Claims service. All 59
  have an address; 58 have a phone.** "47 Sheppard – Small Claims Courthouse" has emails only, so its phone box stays
  blank.
- **Family, Superior Court of Justice (including the Family Court branch):** the same directory. **50 locations list
  a family service, all with an address.** Only 30 of them carry a phone on the page.
- **Family, Ontario Court of Justice:** **the 4 family offices the site uses now have an address, from the
  Ministry's own courthouse pages (15 Nov 2026).**
  - `ocjCourthouses.json` (https://www.ontariocourts.ca/ocj/courthouse-email-addresses/, saved as
    `docs/sources/court-locations/ocj-courthouse-email-addresses.txt`) lists 58 courthouses with **emails only**. The
    site treats 4 as family offices, the ones the list marks family (`nextStepPractical.ts` `ocjFamilyEmails`):
    Milton, Thunder Bay, 311 Jarvis Family and 47 Sheppard Family.
  - **Saved 15 Nov 2026:** all 144 courthouse pages of the Ministry's directory (`docs/sources/court-locations/ontario-ca/`,
    rows in `docs/sources/README.md`), read into `src/lib/content-library/courts/ministryCourthouses.json`: each
    courthouse's name, address and types of court, each with its `.txt` line (`test:form-maps`,
    `verifyMinistryCourthouses.ts`).
  - **Correction to my report of 15 Nov (third round):** I wrote that each courthouse's page says which court sits
    there. It does not. A page lists types of court ("Family", "Small claims", "Civil" …) but almost never whether the
    Ontario Court of Justice or the Superior Court of Justice runs them: only 3 of 144 mention the Ontario Court of
    Justice, none the Superior Court. My one checked page (10 Armoury Street) is the exception: its own name is
    "Ontario Court of Justice – Toronto".
  - So each office is matched by evidence, and the method is recorded in the data file:

    | Office (the OCJ list's name) | Method | Address (the Ministry page) |
    |---|---|---|
    | 311 Jarvis Family | street: "311 Jarvis" begins exactly one page's address | 311 Jarvis St., Toronto, Ontario M5B 2C4 |
    | 47 Sheppard Family | street | 47 Sheppard Ave. East, Toronto, Ontario M2N 5N1 |
    | Milton | the only courthouse in Milton the Ministry lists with Family | 491 Steeles Ave E., Milton, Ontario L9T 1Y7 |
    | Thunder Bay | the only courthouse in Thunder Bay with Family | 125 Brodie Street North, Thunder Bay, Ontario P7C 0A3 |

    - 311 Jarvis's page lists **no** types of court; that a family office is there comes from the OCJ list's own name
      for it ("311 Jarvis Family").
    - A "city" match is two sources put together (the OCJ hears family cases in Milton; the Ministry lists one
      family courthouse in Milton), not one page saying both.
    - **Site owner's decision (15 Nov 2026, fifth round):** when the Family forms get screens, wire **only the
      street-matched offices** (311 Jarvis Family, 47 Sheppard Family) into the court office address box. **Milton and
      Thunder Bay stay name-only**, the address box blank with its reason. Nothing is wired yet: no screen offers the
      Family forms.
    - The pages write the city line as "Milton , Ontario" (a space before the comma, from the page's markup). The data
      keeps the line as on the page; a box would need it written "Milton, Ontario".
  - Beyond the 4: of the 58 courthouses on the OCJ list, 46 are in a city where the Ministry lists exactly one family
    courthouse, 10 in a city with several (Toronto, Sudbury, Timmins, Brantford, Napanee, Stratford, Windsor), and 2
    find none only because the names differ ("Durham (Oshawa)"; "L’Orignal" with a different apostrophe). The site
    does not use them as family offices.
- Which court (OCJ or SCJ) a Family case belongs in is not decided here. That is the court-and-process rule in
  CLAUDE.md s. 2a.

---

## (b) Second priority: Form 8A, service facts (the person served the other side)

**Not the same fact as the one asked today.** `sc-defendant-service-method` records how the person *was* served.
Form 8A needs how the person (or whoever they used) *served* someone. That is a new set of facts, one set per service
(a case can have several: the claim on each defendant, later a motion).

| Fact | Type | Forms | Question | Where | Not sure? |
|---|---|---|---|---|---|
| `services[]` | list; each entry is the rows below | 8A (one copy per service) | (a list, built one service at a time) | A "Service" step, offered once the claim or defence is issued | — |
| `service.server` | "me" or another person's full name and municipality/province | 8A "My name is", "I live in", deponent names | "Who served the papers? You, or someone else (their full name and the city or town they live in)?" | Service step | No. The affidavit is sworn by the person who served; if they don't know, the affidavit can't be made yet. |
| `service.servedOn` | a party id (from the parties record), or a named person at a company (name and office or position) | 8A "Full name of person/corporation/etc who was served", "Name 1", "Office or position" | "Who did you serve: which party? If a company, which person did you give it to, and what is their job there?" | Service step, choosing from the parties already recorded | No |
| `service.date` | date | 8A date of service (day, month, year) | "On what day were the papers served?" | Service step | No (the day is sworn to) |
| `service.where` | an address, or an email address; plus which kind of address it was | 8A street/mailing address or email; the six "address of …" ticks | "Where were they served? Give the address (or the email address), and tell us what that address is: their home, their place of business, their representative's address, the address on their last court document, the company's attorney for service, or another address." | Service step | No |
| `service.documents` | list of document names (from the papers the record holds, plus free text) | 8A "Name(s) of document(s) served" | "Which papers did you serve?" | Service step | No |
| `service.method` | one of the methods the form lists | 8A method ticks and their details (mail, courier, email with its time, leaving a copy at home, with a lawyer or paralegal, directors' addresses, substituted service and its order date) | "How were the papers served?" A choice from the form's own list, then only the details that method needs. **(needs checked wording)** Each method's description is the form's own words; which methods are allowed for which papers is law (O. Reg. 258/98 rr. 8.01–8.04, 8.07–8.07.1, saved in `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`) and must come from the checked answer, not the asker. | Service step | No |
| `service.attendanceMoney` | amount, only if a summons to witness was served | 8A "I paid or tendered the witness" | "Was this a summons to witness? If so, how much attendance money did you pay?" | Service step, only when the documents include a summons | Yes |

---

## (c) Third priority: Form 7A interest and under-18

| Fact | Type | Forms | Question | Where | Not sure? |
|---|---|---|---|---|---|
| `interest.claimed` | yes / no | 7A interest section | "Do you want to ask for interest on the money you are claiming?" **(needs checked wording)** | Small Claims amount step, after the amount | Yes (box left blank; the person can decide later) |
| `interest.agreedRate` | yes (with the annual rate as a percentage) / no | 7A "an agreement at the rate of … %" or "the Courts of Justice Act" | "Is there a written agreement (for example a contract you both signed) that sets an interest rate? If so, what is the yearly rate?" **(needs checked wording)** The guide says the rate is given per year, and a monthly rate needs explaining. | Same step | Yes |
| `interest.fromDate` | date | 7A "Start date for accruing prejudgment interest" | "From what date are you asking for interest?" **(needs checked wording)** | Same step | Yes |
| `party.under18` | yes / no, for each party who is a person | 7A "Plaintiff under 18 years of age", "Defendant under 18 years of age"; 9A the same two boxes | For the person: "Are you under 18?" For each other party: "Is [name] under 18, as far as you know?" **(needs checked wording)** If anyone is under 18, rules 4.01–4.02 apply (litigation guardian; saved in `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`), and the next step must come from the map, not the asker. | Parties step, one line per person (a company has no age) | Yes for the other side; no for the person themselves |

Form 1A has no under-18 box; a party listed there is shown on the form as listed. Form 4A (consent to act as litigation
guardian) is now saved for reference (`docs/sources/forms-reference/scr-4a-jan21-en-fil.pdf`); the site does not fill it.

---

## (d) Fourth priority: Family

| Fact | Type | Forms | Question | Where | Not sure? |
|---|---|---|---|---|---|
| `relationship.marriedOn` | date | Family 8 "Date - Married on" | "On what date were you married?" | Family step, only when `married` is yes | Yes |
| `relationship.livedTogetherOn` | date | Family 8 "Started living together on" | "On what date did you start living together?" | Family step | Yes |
| `relationship.separatedOn` | date, or "never lived together", or "still living together" | Family 8 "Separated on", "Never lived together", "Still living together" | "Have you separated? If so, on what date? (Or: you never lived together / you still live together.)" | Family step | Yes |
| `children[]` | list: full legal name, birthdate, municipality and province where they live, whom they live with and that person's relationship to the child | Family 8, the children table (up to 6 rows; age is worked out from the birthdate, never asked) | "For each child: their full legal name, their date of birth, where they live, and who they live with now." | Family step, only when `children` is yes. Names are sent to no model (`test:parties-never-to-ai` and the label layer must cover them before this is built). | Yes, for each field |
| `party.familyDetails` | for each party: birthdate, municipality and province, date they began living there, first and last name just before the marriage, gender, previous divorce (place and date) | Family 8 page 3 | "For you and the other party: date of birth, where you live and since when, your names just before the marriage, gender, and whether either of you was divorced before (where and when)." | Parties step, Family only | Yes for the other party; the person may skip gender |
| `family.claims` | list of the claim ticks on Family 8 p. 4–5 / Family 10 p. 4 | Family 8 claims, Family 10 own claims | "Which orders are you asking the court for?" A list of the form's own claim names. **(needs checked wording)** It needs one checked sentence per claim; the choice is the person's (s. 4), never suggested by the model. | Family "what you want" step (`wants` stays the person's own words, separate) | Yes ("not decided yet": the boxes stay blank) |
| `family.earlierCases` | yes/no and details: earlier court cases, written agreements, child support (re)calculations, arbitration awards, each with its date | Family 8 "No/Yes 1–5" and their details | "Has there been an earlier court case, a written agreement, a child support recalculation or a family arbitration award between you and the other party? If so, when, and what is in dispute?" | Family step | Yes |
| `family.divorceGround` | separation (date, and any time living together again) / adultery (details) / cruelty (details) | Family 8 p. 5 | "If you are asking for a divorce, on what basis?" **(needs checked wording)** The grounds are law: Divorce Act s. 8, saved in `docs/sources/corpus/divorce-act.txt` ("Breakdown of marriage"). | Family step, only when "a divorce" is among the claims | Yes |
| `family.answer.position` | which of the applicant's claims the person agrees with and which they do not (by the application's numbers) | Family 10 para. 1–2 | "Which of the applicant's claims do you agree with, and which do you not? (Use the numbers beside the boxes on page 4 of their application.)" | Family respondent step | Yes |
| `family.answer.historyCorrect` | yes / no | Family 10 "The FAMILY HISTORY … is correct / is not correct" | "Is the family history in the application correct?" | Family respondent step | Yes |
| `family.addedParties` | list: full legal name and address of any added respondent or party | Family 8 / 10 "AND TO", added party; the Children's Lawyer agent box | "Is anyone else a party to this case (an added respondent)? Their full legal name and address." | Parties step, Family | Yes |
| `party.addressForBox` (optional, second round) | text, the person's own shorter version of an address, for one box only | Family 10 "Address - Applicant(s)" (one line at a fixed 12pt: about 28 characters fit) | "This address is too long for its box on the form. If you want, type a shorter version for this box; otherwise write it by hand." Offered only when the full address does not fit. | Beside the box on the form screen | Yes: skipping leaves the box blank, as now. **Weak:** a full Ontario address with its province and postal code does not fit (see `wording-needed.md` s. 9) |

---

## (e) Fifth priority: the defence on Form 9A (the being-sued side is hidden in the beta)

| Fact | Type | Forms | Question | Where | Not sure? |
|---|---|---|---|---|---|
| `defence.response` | dispute / admit all / admit part (with the amount admitted); any mix the form allows ("check as many as apply") | 9A p. 2 ticks, "Admit part … in the amount of $" | "What do you say about the claim against you: you dispute it, you agree you owe all of it, or you agree you owe part of it (how much)?" **(needs checked wording)** Admitting has consequences set out on the form itself (the caution about terms of payment, r. 9.03, saved) that must be shown in checked words. | Defendant step | No ("not decided yet" leaves the boxes blank but is not "not sure") |
| `defence.paymentTerms` | amount, per week or month, first payment date | 9A both "$ … per … commencing" rows | "If you agree you owe some of it, how would you pay: how much, how often, starting when?" | Defendant step, only after an admission | Yes |
| `defence.whyDisagree` | the person's own words | 9A "Why I/we disagree with all or part of the claim" | "In your own words, why do you disagree with the claim?" | Defendant step | Yes (the box stays blank; the story already fills "what happened" when the record says the person is the defendant) |

---

## Family Forms 13 and 13.1: the financial statements are their own feature

No code. A design sketch only, from the saved official forms (`docs/sources/forms/flr-13-may21-en-fil.pdf`,
`flr-13-1-may21-en-fil.pdf`: 344 and 327 boxes; the record holds none of their figures today).

**Why it is its own feature.** It is a sworn statement of the person's whole financial life: around 300 figures, each
of which may need proof. It is not a handful of facts to add to the case file. It needs its own record section, its
own save, and its own screen that can be left and resumed, with figures that add up.

**What to ask, in this order (the order of the form itself):**

1. **Who and where** (already filled: page 1 header, "My name is", "I live in").
2. **Work** (page 1): employed (employer's name and address), self-employed (business name and address), or
   unemployed since (date).
3. **Income** (page 2): the yearly amount for each line the form lists, then which proof documents are attached.
   Form 13.1's page 10 is the extra income sources.
4. **Other benefits** (page 3, item 14).
5. **Expenses** (page 3 on): monthly, line by line as the form groups them. Offer "I'll fill this by hand" per group.
6. **Household** (Form 13.1 page 4): who the person lives with.
7. **Assets, then debts** (Form 13 pages 4–6; Form 13.1 pages 5–7): what is owned, by kind, with its value. Form 13.1
   asks for each value on the valuation date and on the date of marriage.
8. **Form 13.1 only:** property on the date of marriage (page 8), excluded and disposed-of property (page 9), and the
   net family property total.
9. **Schedules** (Form 13 pages 7–8; Form 13.1 page 10): other income in the household; special or extraordinary
   expenses for each child.

**What can be skipped, and how.**

- The site never decides it. When a part may be skipped is law. Form 10's own instructions (saved PDF, page 1) say
  that a person "ONLY responding to a claim for child support in the table amount … AND [who] agree[s] with the claim"
  completes only Parts 1, 2 and 3 of Form 13.
- That sentence, and which of Form 13 or 13.1 applies, must come through the checked answer from the saved forms and
  the Family Law Rules (r. 13, `docs/sources/corpus/family-law-rules.txt`). Never from the asker.
- Every figure can be left for the person to write by hand; a skipped group is said, never filled with 0.
- Totals are added up by code from the person's figures, never by a model.
- **Privacy:** figures, employers and account details are sent to no model. The same build check as the parties
  (`test:parties-never-to-ai`) must cover the new section before anything is asked.

## Printing French in the official boxes (decided and built, 15 Nov 2026)

Not a fact to collect, but it decides whether facts already collected print correctly.

- **The cause.** Many of the court's boxes carry their own copy of Helvetica with **no character map** (no
  `/Encoding`), so only the font's standard set is available, which has no é, è, ç or €. The form's main Helvetica
  (PDFDocEncoding) and its Arial (WinAnsiEncoding) have them. When a value had a character the box's font could not
  encode, pdf.js saved **no drawing** for that box and set `NeedAppearances`, leaving every viewer to draw every box.
  Before the fix, French drew correctly in: 7A 6 of 50 boxes; 1A 60 of 61; 9A 55 of 57; 8A 3 of 62; Family 8 79 of 90;
  Family 10 22 of 41; Family 13 221 of 296; Family 13.1 20 of 302.
- **Site owner's decision (fifth round): option 2**, applied only when the person's words need it. Built as
  `fontMaps.ts`, used by `officialPdf.ts` `fillReadable`:
  - The form is filled as published. Only if pdf.js left a box for viewers to draw is it filled again, on the court's
    file with an **update appended** (as PDF allows) that redefines only the map-less box fonts, adding the character
    map the form's main Helvetica already uses (the court's own map object). Same font, same size, nothing visible
    changes.
  - **The court's protection is kept**, even when the update is added: a font object holds no text, so nothing in the
    update needs encrypting, and every byte of the court's file stays as it was (check 3: same permissions as the
    official file). So nothing was "rebuilt" in the sense of option 2 as first described; the protection question
    did not arise.
  - A download whose words need no map is byte for byte what pdf.js makes of the court's file (check 6, clock and
    randomness fixed: pdf.js encrypts every string it writes with a random starting block, so no two fills are alike
    otherwise).
  - Which fonts, and which map, come from `fontMaps.json` (33 fonts across the 8 forms), built by
    `npm run forms:font-maps` with MuPDF from outside the project (AGPL, build time only), keyed by each PDF's sha256.
    A changed court PDF is refused until the table is rebuilt.
- **Result:** every text box of the 8 forms reads back each of the owner's values ("Gagné", "Élève", "Saint-Jérôme",
  "François-Xavier", "œuvre", "€") exactly, in pdf.js and in MuPDF. **No box still cannot draw French.** The only
  values left out are ones too long for their box (two-digit year boxes, age boxes and the like), which the site leaves
  blank with the whole value to write by hand, as for any text.
- MuPDF is not a dependency of the site, so CI reads back with pdf.js only and says the MuPDF part was skipped. Run
  with `MUPDF_MODULE=<path to mupdf/dist/mupdf.js>` to include it.
- Downloads with **attached pages** are still rebuilt by pdf.js and have no protection, as before (unchanged by this).
- **Trap for later:** pdf.js's page assembly (`extractPages`) splits a box name at a full stop. Family 13's 75 boxes
  named like "Value or Amount (0.00) 2" come out as "00) 2". No form with such names has attached pages today; if one
  gets them, that must be solved first.
- Characters no font here covers (Chinese, for example) are still refused, in the boxes and the attached pages, with
  the same message.

## Civil forms: untested at the PDF level (recorded 16 Nov 2026)

Not a fact to collect: a gap in what has been tested.

- **No Civil court PDF is saved** under `docs/sources/forms/` (only Small Claims 1A, 7A, 8A, 9A and Family 8, 10, 13,
  13.1), and no Civil form has a map or a form screen. So **Civil forms are untested at the PDF level**: nothing has
  checked that a Civil form's boxes fill, print French, or keep the court's protection.
- What is tested for Civil: the older form filler's values (`/api/generate-form` `getCaseValues` with a Civil case)
  go through the printing check, keep French and refuse Chinese (`verifyPrintableEverywhere.ts` check 5), and the
  exhibit book is built for a Civil case (checks 7 and 8).
- To close it: save the Civil form PDFs a Civil screen will offer (with their source URL and date, as for the others),
  then run them through the same checks (`verifyFormCharacters.ts`, `buildFontMaps.ts` if a box font has no character
  map).

## Form 10A, Defendant's Claim (mapped 26 Nov 2026)

The map (`src/lib/case-system/forms/maps/form10A.ts`) fills only the person's own details, in the form's "Plaintiff by
Defendant's Claim" boxes, and only when the case record says the person is the defendant. Every other box is blank until
the record holds its fact (site owner, 26 Nov 2026: leave unheld boxes blank and list each needed fact):

- **Who the defendant's claim is against** (the plaintiff, or another person), and that party's details: the 18
  "Defendant by Defendant's Claim" boxes and their Form 1A tick. Filling them with the other side would be right only
  when the claim is against the plaintiff, so they stay blank until the record says. (7 Dec 2026, a3: filled with the
  other party. 11 Dec 2026: replaced by the owner's decision below; the spec for Lane A is in the table that follows.)
- **Whether anyone else on the person's side makes the claim with them**: the "Additional plaintiff(s)" Form 1A tick.
- **The reasons for the person's own claim**, in their own words, held apart from their defence: the two reasons boxes
  (pages 2 and 3). The story the record holds is the plaintiff's claim and the person's answer to it, not this claim.
- **The principal amount of the person's own claim**. The amount the record holds is the plaintiff's claim.
- **The claim number** and **the court office** the claim is filed at (as for Form 9A, section (a)).
- Not facts but wording: the interest boxes (date, which Act or agreement, the rate), as on Form 7A
  (`wording-needed.md` section 11).

Since 1 Dec 2026 the reasons and the amount are asked after the person's yes (`sc-own-claim-for`, `sc-own-claim-amount`)
and fill their boxes.

### Whom the person's own claim is against (site owner, 11 Dec 2026; Lane A builds the question, Part 3.7)

The owner's decision, which replaces the one of 7 Dec (a3):
- The 18 "Defendant by Defendant's Claim" boxes are filled from whom the person says their own claim is against.
- If they say the person suing them (the case's other party), the boxes hold that party.
- If they say someone else, the boxes hold the person or company they name (for T2: TEST Stoneline Concrete Ltd.).
- Until they say, the boxes stay blank with the reason "Whom your claim is against is not answered yet."

The choice is already asked: `sc-own-claim-against`, "Who is your own claim against?", with the choices "The person
suing me", "Someone else (for example a subcontractor)" and "Both" (questionBank.ts; the site owner's words, round of 10 Dec
2026, Part 3.7). The map reads it. Since Part 3.7 (feat/own-claim-against) page 1 also asks the someone else's kind, name
and address, under the answer ids below (app/builder/_flow/OwnClaimPartyBoxes.tsx).

| Fact | Type | Forms | Question | Where | Not sure? |
|---|---|---|---|---|---|
| `ownClaim.against` | "plaintiff" \| "someone else" (and "both", which the question offers) | 10A: the 18 "Defendant by Defendant's Claim" boxes and "Additional defendant(s) listed on attached Form 1A" | Built: "Who is your own claim against?" (`sc-own-claim-against`) | After the person's yes to a claim of their own (as `sc-own-claim-amount`) | Yes, already offered (the boxes stay blank and say it is not answered) |
| `ownClaim.party` | the party's kind (person or company); a company's name, or a person's last, first and second name; street, city, province, postal code; phone and email if given | 10A: the same 18 boxes, when the answer is someone else | Built: person or company, the name, the address (the parties page's own labels) | Right after "Someone else" or "Both" | Yes, for each detail (that box stays blank: fill in by hand) |

**How the map reads `ownClaim.party` until Lane A names it** (`form10A.ts` `ownClaimPartyOf`, the only reader): the
answer ids `sc-own-claim-against:kind` ("person" or "company") and `sc-own-claim-against:<detail>`, one per party detail
(`companyName`, `lastName`, `firstName`, `secondName`, `street`, `city`, `province`, `postalCode`, `phone`, `email`, as in
parties.ts `PARTY_DETAILS`). If Lane A holds the party another way (a separate party record, for example), only
`ownClaimPartyOf` changes.

**What each answer fills:**
- **Not answered:** all 18 boxes and the Form 1A tick are blank, each with "Whom your claim is against is not answered
  yet."
- **"The person suing me":** the case's first other party (`otherPartyOf`). The Form 1A tick is unticked, unless the
  person was sued by more than one party: then it says "Fill in by hand.", because which of them the claim is against
  is not held.
- **"Someone else (for example a subcontractor)":** the party named. If no one is named yet, every box says "The name and address of the person or
  company your claim is against are not held in the case record yet. Fill them in by hand." If a party is named, a
  detail not given says "Fill in by hand." The Form 1A tick is unticked.
- **"Both":** the case's other party, and the Form 1A tick says "Your claim is also against someone other than the person
  suing you. Tick this box by hand and attach Form 1A with their details."

## (f) Forms 13A, 15A and 15B (mapped 10 Dec 2026)

The maps (`src/lib/case-system/forms/maps/form13A.ts`, `form15A.ts`, `form15B.ts`) fill only the court office, the
parties by side, and, on 13A, the person's own name and contact details and (from 20 Dec 2026) their witnesses and
experts. Every other box is blank until the record
holds its fact. The questions use the forms' own words and state no law.

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `witnesses[]` | **HELD (20 Dec 2026):** the parties record's `people`, role `witness` or `expert` (Lane A, #906), read by `parties.ts peopleOf`; a contact person is never listed | 13A rows 1 to 5 in the order entered, the sixth on on the attached sheet, as the form says (`form13A.ts`; `verifyFormMapsMore.ts` check 25) | Entered on the Parties step (Lane A, #906) | Parties step, either side | A detail not entered shows "not given"; rows with nobody stay blank. Names are sent to no model (`test:parties-never-to-ai`, #906). |
| `personsWithKnowledge[]` | the same four details | 13A "other persons" rows 1 and 2 | "Who else knows about the matters in dispute? For each: name, address, phone number and email address." (13A: "my list of other persons with knowledge of the matter in dispute in this case") | Same step | Yes |
| `motion.hearing` | date and time, as given by the court office | 15A Part A "on … , 20 … , at (Time)" | "What date and time did the court office give for the motion?" (15A's instructions: "The clerk of the court will provide a hearing date and time. Put the date and time on the form.") | Motion step, after the person has the date | Yes ("I don't have it yet") |
| `motion.attending` | by video conference (details), by telephone conference (details), or in person (court address and courtroom) | 15A Part A | "How will the motion be heard: by video conference, by teleconference, or in person, and with what details?" (15A's own three choices) | Motion step | Yes |
| `motion.kind` and `motion.order` | Part A (a hearing) or Part B (in writing); the order asked for, from the form's own list or "other" in the person's words | 15A pages 2 and 3 | "Which order are you asking for?" (a choice of 15A's own list) | Motion step | No: it is the person's choice; "not decided yet" leaves the boxes blank. **(needs checked wording):** which orders may be asked in writing is law (r. 15.02, 11.03 (2)) |
| `affidavit.deponent` | full name, municipality and province | 15A affidavit; 15B "My name is", "I live in" | "Who will swear or affirm this affidavit?" | Motion step | No |
| `affidavit.purpose` | the person's own words | 15B "I make this affidavit in relation to" | "What is this affidavit for?" (15B: "Specify why the affidavit is being filed with the court") | Motion step | No |

**Never a fact to collect:** the affidavit's own facts (15A "Affidavit in support of motion", 15B "Set out the facts in
numbered paragraphs"). They are sworn evidence: the person writes them from what they know. They are not filled from
the story, and a check fails if a story word reaches them (`verifyFormMapsMore.ts` check 13).

**Found while mapping (10 Dec 2026), for the screens' owner (not Lane B's to fix):** Forms 9A and 15A tick
"Additional plaintiff(s) / defendant(s) listed on attached Form 1A" when a side has more than one party. Only the 7A
card offers the Form 1A copies (`app/_components/FilledForm7A.tsx:16`). On 9A's or 15A's card the tick points to a
Form 1A the card does not give.

## (g) Forms 9B, 11A, 11B and 18A (mapped 11 Dec 2026)

The maps (`src/lib/case-system/forms/maps/form9B.ts`, `form11A.ts`, `form11B.ts`, `form18A.ts`) fill the court office,
the parties by side, and the person's own name where the form asks it (9B "My name is", 18A "Name of party"); 11B also
Plaintiff No. 1 and Defendant No. 1 in full, and the defendant judgment is given against when the record holds only one.
Every other box is blank until the record holds its fact. The questions use the forms' own words and state no law.
18A's "Name of witness" is not filled from `witnesses[]` (section (f)): which listed witness a summons is for is the
person's choice for each summons, so it stays blank to fill by hand (20 Dec 2026).

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `clerkRequest` | which of 9B's requests: note defendant(s) in default (and which), assessment hearing, terms of payment hearing, trial, accept payment into court (amount, and the order, settlement, offer or legislation it is under, with its date), other (own words) | 9B page 1 ticks and page 2 "Other" | "What are you asking the clerk to do?" (a choice of 9B's own list: "(Check appropriate box(es))") | The step that lists 9B (noted in default, assessment, trial, terms of payment) | No: it is the person's choice; "not decided yet" leaves the boxes blank. **(needs checked wording):** when each request may be made is law (r. 11.01 (1), 11.03 (2) (b), 9.03 (3), 16.01 (1) (b)) |
| `defaults.notedInDefault[]` | which defendants the clerk noted in default | 9B "note defendant(s)"; 11B "DEFAULT JUDGMENT IS GIVEN against" when more than one defendant | "Which defendants did the clerk note in default?" | Plaintiff steps after noting in default | Yes ("I'm not sure": the boxes stay blank) |
| `jurisdiction.basis` | where the event took place / where the defendant lives or carries on business / the court nearest to that place | 11A paragraph 3 | Not asked: sworn evidence, the person ticks it when they swear it. The record may hold where things happened, but a sworn tick is never filled from it | Not collected | — |
| `affidavit.deponent` (section (f)) | the plaintiff or the plaintiff's representative, full name, municipality and province | 11A "My name is", "I live in", paragraph 1 | "Who will swear or affirm this affidavit?" | Same as section (f) | No |
| `default.notice` | noted in default (r. 11.01), or defaulted in payment under a document (its name and date) | 11B page 2 "NOTICE TO THE DEFENDANT(S)" ("Check one box only.") | "Was the defendant noted in default, or did they miss a payment under an agreement or order? If a payment, under which document, and its date?" | Plaintiff steps after noting in default | No |
| `default.paymentsSinceIssued` | money, or none | 11B "DEBT (principal amount claimed minus any payments received since the plaintiff's claim was issued)" | "Have you received any payments since your claim was issued? If so, how much in total?" The debt is worked out from it and the amount claimed, and shown for the person to confirm | Plaintiff step before 11B | Yes ("not sure": the debt box stays blank) |
| `default.interest`, `default.costs` | the sum, rate and dates of pre-judgment interest; costs to date; the post-judgment rate | 11B (B), (C), TOTAL, post-judgment rate | Not asked until checked wording exists: the rates and what costs may be claimed are law (Courts of Justice Act s. 128 "Prejudgment interest" and s. 129 "Postjudgment interest", `docs/sources/corpus/cja-courts-of-justice-act.txt`; Small Claims rule 19, "Costs") **(needs checked wording)** | — | — |
| `trial.notice` | date, time, by videoconference (details) or in person (court address) | 18A "at the trial of this action on …" | "What date, time and place (or video details) does your notice of trial give?" | Trial-date-set step, either side | Yes ("I don't have it yet") |
| `summons.documents` | the person's own words, per witness | 18A "YOU ARE ALSO REQUIRED TO PRODUCE AT THE TRIAL" | "Should this witness bring any documents or other things? (Identify and describe particular documents and other things required)" | Trial-date-set step | Yes (blank: nothing is required) |

**Not the person's:** 11B's clerk's date and signature and 18A's (the clerk issues the summons and signs it): "For the
court office."

## (h) Forms 14A, 14B, 14C and 14D (mapped 11 Dec 2026)

The maps (`src/lib/case-system/forms/maps/form14A.ts` to `form14D.ts`, with the shared heading and foot in
`offerBoxes.ts`) fill the court office, the parties by side, and on 14A to 14C the person's name, the "I am the
Plaintiff(s) / Defendant" tick from their side, and their name, address and phone at the foot. With a representative
recorded those are filled by hand (who signs is the person's choice). The offer itself is never filled from the story.

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `offer.toWhom` | the party or parties | 14A "I offer to settle this action against (Name of party(ies))" | "Who are you making this offer to?" (a choice of the other parties in the record) | The offer-to-settle step, either side | No: the person's choice |
| `offer.terms` | the person's own words, in numbered paragraphs | 14A "on the following terms" | Not asked: the terms are the person's decision, written by them (s. 4). Never suggested from the story or the amount claimed (`verifyFormMapsMore.ts` check 15) | Not collected | — |
| `offer.openUntil` | date, optional | 14A "3. This offer to settle is available for acceptance until" | "Is this offer open only until a certain date? If so, which?" | Same step | Yes (blank: no date set) |
| `offerReceived` | who made it, its date | 14B "I accept the offer to settle from … dated" | "Whose offer are you accepting, and what date is on it?" | Same step, after an offer is received | No |
| `offerWithdrawn` | to whom it was made, its date | 14C "I withdraw the offer to settle provided to … dated" | "Which of your offers are you withdrawing: to whom, and its date?" | Same step | No |
| `settlement.terms` | who pays, to whom, the sum, and the terms of payment | 14D "1. … shall pay to … the sum of $ … as follows" | Not asked: what the parties agreed, written by them when they sign (s. 4) | Not collected | — |

**Never filled by the site:** 14D's four signature blocks. Each party signs before a witness, and which block is whose
is theirs to choose.

## (i) Forms 1B, 1C, 11.2A and 11.3A (mapped 11 Dec 2026)

The maps (`src/lib/case-system/forms/maps/form1B.ts`, `form1C.ts`, `form11_2A.ts`, `form11_3A.ts`) fill the court
office, the parties by side, and the person's own name where the form asks it: on 1B and 1C also "I am a
plaintiff/defendant" from their side; on 11.2A Plaintiff No. 1 and Defendant No. 1 with their details and the Form 1A
ticks; on 11.3A the person's name, address and phone at the foot. With a representative recorded, 1B's, 1C's and
11.3A's name and side are filled by hand (who signs is the person's choice).

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `hearing.type`, `hearing.date` | the hearing's type and its date | 1B, 1C "The Court has scheduled a (Hearing type, e.g. trial, motion, etc.) on (Date of hearing)" | "Which hearing is this about: is it a trial, a motion or a conference, and what date is it on?" | The step where a hearing is scheduled (from the notice the court sent), either side | Yes (blank: filled by hand) |
| `attendance.request` | for each person: who (the person, their representative or a witness), and the method (in person, by video conference, by telephone conference) | 1B "I request permission to attend the hearing" / "I request permission for (Name of person), who is a …" | "Who is asking to attend differently, and how would they attend: in person, by video conference or by telephone conference?" | Same step | No: the person's choice |
| `attendance.consented` | yes / no | 1B "All parties have consented to this request" | "Have all the other parties agreed to this request?" | Same step | Yes (left unticked) |
| `attendance.reasons` | the person's own words | 1B "Explain why this request is being made" | Not suggested from the story: the person writes their reasons (s. 4) | Not collected | — |
| `attendance.objectedTo` | who filed the Form 1B, for whom, and the method asked for | 1C "A Request to Change Attendance Method (Form 1B) has been filed by (Name of party) requesting permission for (Name of each person …) to attend" | "Whose request are you objecting to, who is it for, and how did they ask to attend?" (from the Form 1B served) | The step after a Form 1B is served | No |
| `attendance.objectionReasons` | the person's own words | 1C "I object to the Request for the following reasons" | Not suggested from the story (s. 4) | Not collected | — |
| `consentOrder.relief` | which orders, and each one's details (defendants, matter, person to be examined, writs and garnishments with debtor, sheriff, bailiff or garnishee and instructions, amount of costs and who pays whom, claim or defence dates, parties added, deleted or substituted) | 11.2A "I request that the clerk make the following order(s) on the consent of all parties" | Not asked: what the parties agreed, ticked and written by them when they sign (s. 4) | Not collected | — |
| `consentOrder.statements` | three yes / no | 11.2A "Each party has received a copy of this form." / "No party that would be affected by the order is under disability." / "This form has been signed and consented to by all parties …" | Ticked by hand, only if true, when every party has signed | Not collected | — |
| `discontinued.defendants` | the defendants who did not file a defence that the claim is discontinued against | 11.3A "TAKE NOTICE that the plaintiff discontinues the claim against the following defendant(s) who did not file a defence" | "Which defendants are you discontinuing the claim against?" (a choice of the defendants in the record who did not file a defence) | The discontinue step, the person suing | No: the person's choice |

**Never filled by the site:** 11.2A's consenting parties' and witnesses' names, dates and signatures (each signs; which
block is whose is theirs to choose), and its disposition (the clerk's); 1B's disposition (the judge's).

## (j) Forms 20C, 20D, 20E and 20P (mapped 11 Dec 2026)

The maps (`src/lib/case-system/forms/maps/form20C.ts`, `form20D.ts`, `form20E.ts`, `form20P.ts`, with the creditor and
debtor boxes in `enforcementBoxes.ts`) fill the court office; the creditor (the person's own side: every step that lists
these forms is the plaintiff's) with address and representative; the debtor (only when the record holds one defendant:
with more, which of them the judgment is against is not held); and the creditor and debtor named in a sentence. Form 20P
is an affidavit: only its heading is filled.

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `judgment.date`, `judgment.court` | date; the court location | 20C, 20D "Under an order of this court made on … , 20 …"; 20P "A judgment was made in this action against … on … in the … Small Claims Court" | "What date was the judgment (order) made, and at which court?" | The judgment step, the person suing | No |
| `judgment.against` | which defendants | 11B, 20C, 20D, 20E, 20P (asked only with more than one defendant) | "Who was the judgment against?" (a choice of the defendants in the record) | Same step | No |
| `judgment.sums` | amounts and a rate | 20C, 20D "(A) AMOUNT OF JUDGMENT … (B) COSTS to date of judgment … (C) TOTAL AMOUNT OF PAYMENTS RECEIVED … at the rate of % per annum from … (D) SUBSEQUENT COSTS"; 20E "(Amount unsatisfied)"; 20P (A) to (F) and TOTAL DUE | "What does the judgment say is owed (the debt and interest, and the costs), and what has been paid since?" | Same step | Yes (blank: written by hand from the judgment) |
| `enforcement.bailiff`, `enforcement.sheriff` | a court location; a county or region | 20C "TO THE BAILIFF OF THE (Small Claims Court location)"; 20D "TO THE SHERIFF OF (Name of county/region in which the enforcement office is located)" | "Where is the property: which Small Claims Court location's bailiff, or which county or region's sheriff?" | The enforcement step | Yes |
| `garnishee` | name, address, phone, email | 20E "Garnishee"; 20P "I believe that the garnishee (Name of garnishee) at (Address of garnishee) is indebted to the debtor … for the following reasons" | "Who owes the debtor money (for example their employer or bank), and where are they?" | The garnishment step | No |
| `garnishment.court` | the issuing court and its address | 20E "YOU ARE REQUIRED TO PAY to the clerk of the (Garnishment issuing court) Small Claims Court"; payment notice "Court address" | "Which court office will issue the garnishment?" | Same step | Yes |

**Never filled by the site:** 20P below its heading (sworn evidence: who swears it, what is requested, the judgment and
the sums); the garnishment number and the clerk's date and signature (the court office's); the date and amount of each
payment on 20E's payment notice (the garnishee's).

## (k) Forms 20H, 20I, 20L, 20M and 20R (mapped 11 Dec 2026)

The maps (`src/lib/case-system/forms/maps/form20H.ts`, `form20I.ts`, `form20L.ts`, `form20M.ts`, `form20R.ts`, with
the person's own boxes in `signerBoxes.ts` and the creditor and debtor rules in `enforcementBoxes.ts`) fill the court
office; the creditors and debtors by name; the one creditor's name and address and the one debtor's name and address
where the form names them in a sentence (only when the record holds one on that side); and who signs (only when the
person signs themselves). Form 20I is the debtor's: only their name beside the signature is filled, and never a
company's. Form 20M is an affidavit: only its heading is filled.

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `examination.person` | name and address | 20H "TO: (Name of person to be examined) of (Address of person to be examined)" | "Who is to be examined: the debtor, or another person (for a company, an officer or director)? Where do they live or carry on business?" | The examination step, the person suing | No |
| `judgment.date`, `judgment.court` | as in (j) | 20H "has obtained a judgment against … on … , 20 …, in the (Name of court where judgment was made) Small Claims Court" | As in (j) | As in (j) | No |
| `judgment.totalDue`, `judgment.totalDueDate` | amount; date | 20H "the total due on the judgment is $ (Total)" "costs to this date" (both must match the supporting affidavit, Form 20P) | "What is the total due, and to what date is it counted (as in your Form 20P)?" | The examination step | Yes (blank: written by hand from Form 20P) |
| `paymentDefault.under`, `paymentDefault.date` | a choice (an order for periodic payment, or a proposal of terms of payment in the Defence); a date | 20L "under an order for periodic payment, dated … , 20 …" / "under a proposal of terms of payment in the Defence (Form 9A) dated … , 20 …" | "Were the missed payments under a court order for payment by instalments, or under the payment terms proposed in the defence? What is its date?" | The default-of-payment step, the person suing | No |
| `garnishment.number`, `garnishment.date`, `garnishee`, `garnishment.court` | the clerk's number; a date; as in (j) | 20R "Garnishment No."; "TO (Name of garnishee) AND TO the clerk of the (Name of court location) Small Claims Court: The Notice of Garnishment/Notice of Renewal of Garnishment dated … , 20 …" | "Which garnishment is being ended: its number and date, the garnishee, and the court location that issued it?" | The garnishment step | No |

**Never filled by the site:** 20M below its heading (sworn evidence: who swears it, the default, the payments and the
sums); everything on 20I but the debtor's name (their employers, income, expenses, debts and assets: from their own
records, never asked or stored); 20H's hearing and the clerk's date and signature (the court office's).

## (l) Family Forms 8A, 10A and 12 (mapped 11 Dec 2026)

The maps (`src/lib/case-system/forms/maps/familyForm8A.ts`, `familyForm10A.ts`, `familyForm12.ts`, with the party and
lawyer boxes of 10A and 12 in `familyPartyBlock.ts`) fill each side's name; each side's address, phone and email where
the form has its own box for them (8A); the person's own name in "My name is" (10A) and "Full legal name" (12); where
each spouse lives (8A, "Resident in (municipality & province)"); and 8A's "Married" tick from `married`. Form 12's party
boxes hold the name and the address together in one box, so the box is filled only when both are held, never a name
alone. Form 10A puts the name on one line and the address on the next. Nothing is filled when the side is not known.
The facts already listed are reused: `courtFileNumber` and `courtOffice` (top), the addresses (`parties`), and
`relationship.*`, `party.familyDetails`, `children[]` and `family.claims` from (d).

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `divorce.kind` | a choice: simple (divorce only), or joint | 8A "Simple (divorce only)", "Joint", "THIS CASE IS A JOINT APPLICATION FOR DIVORCE", and which page's claims and signature frames apply | "Are you applying on your own and asking only for a divorce, or are you and your spouse applying together?" | The Family step, the person starting a divorce | No |
| `party.ontarioResidentOneYear` | yes/no, for each spouse | 8A "Habitually resident in the province of Ontario for at least one year immediately before this application was filed - Yes / No" | "Has each of you lived in Ontario for at least one year right before the application is filed?" | Parties step, Family divorce only | Yes |
| `childrensLawyer` | the Children's Lawyer's agent: name and address for service, and the name of the person represented | 10A "Name & address of Children's Lawyer's agent for service … and name of person represented" | "Is a lawyer from the Office of the Children's Lawyer in this case? If so, their name and address, and whom they represent." | The Family step, once a case is going | Yes (blank: by hand if it applies) |
| `reply.claimsAgreed`, `reply.claimsDisputed` | lists of the claim numbers in the answer | 10A "2. I agree with the following claim(s) …", "3. I do not agree with the following claim(s) …", "4. … dismissed …" | "Which of the claims in the answer do you agree with, and which not? Use the numbers beside the boxes on page 3 of the answer." | The reply step | Yes (blank: the person's choice, by hand) |
| `withdrawal.document`, `withdrawal.date` | a choice (the application, the answer, a notice of default hearing, a notice of motion, or something else, named); its date | 12 "I withdraw this application / answer / notice of default hearing / notice of motion dated (date)", "(Other; specify.)" | "What are you withdrawing, and what is its date?" | The withdrawal step | No |
| `withdrawal.against`, `withdrawal.extent` | names of parties; completely, or only part (in the person's words) | 12 "against (names of parties against whom there is to be a withdrawal)", "completely", "regarding (State limited nature of withdrawal.)" | "Against whom is it withdrawn, and is it withdrawn completely or only in part? If in part, which part?" | The withdrawal step | No |

**Never filled by the site:** 8A's divorce grounds (separation, adultery, cruelty: the person's own statement, by hand
if they claim a divorce); its details of other orders and the facts for each claim (in the person's own words); the
I/We choice of the certificate (`Dropdown41`, `Dropdown42`); 10A's position facts (paragraph 5, in the person's own
words); signatures and dates; the lawyer's boxes; the court office's boxes (the court file number and issue date when
starting).

**Found while mapping:**

- Form 10A is an XFA-style form whose boxes are named `form1[0].page1[0].body[0]…`, not by printed label. Its "Reply
  By applicant / added respondent" choice is one radio group (`courtDetails[0].application[0]`), and the filler refuses
  radio buttons (`officialPdf.ts`), so it stays blank, "Fill in by hand", even though the side is known. Three of its
  boxes are the PDF's own save, print and clear buttons.
- Form 8A ticks "Married" from `married` even when the side is not known: the tick says the same thing whoever files.

## (m) Family Forms 14A, 14C and 35.1 (mapped 11 Dec 2026; Form 14 mapped, held back, shipped 12 Dec 2026)

The maps (`src/lib/case-system/forms/maps/familyForm14A.ts`, `familyForm14C.ts`, `familyForm35_1.ts`) fill each side's
one box for name and address for service, and its lawyer's (`familyPartyBlock.ts`: only with a street address); Form
14C's "My name is" and "I am the applicant / the respondent in this case" (when the person confirms it themselves,
no lawyer recorded); Form 35.1's "My name is" and where the person lives. Form 14A's deponent is never filled: a witness
may swear it. The facts already listed are reused: `courtFileNumber` and `courtOffice` (top), the addresses
(`parties`), `childrensLawyer` from (l), and `children[]` and `party.familyDetails` from (d).

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `motion.hearing` | date, time and place | 14 "THE COURT WILL HEAR A MOTION on (date) at … , or as soon as possible after that time, at (place of hearing)"; 14C "The scheduled date and time for this motion is (date) at" | "When and where will the motion be heard, as the court office arranged it?" | The motion step, the person bringing it | No (blank: by hand once it is set) |
| `motion.orders` | text, the person's own words | 14 "State the order or orders requested on this motion"; 14C "List the specific orders below" | "What orders are you asking for on the motion?" (never suggested by the model, s. 4) | The motion step | Yes (blank: in their own words) |
| `motion.served` | two ticks: the affidavits, a notice of case conference | 14 "A copy of the affidavit(s) in support of this motion is/are served with this notice.", "A notice of a case conference is served with this notice to change an order." | "Are you serving your affidavits with the notice? Is this a motion to change an order, served with a notice of case conference?" | The motion step | Yes |
| `motion.relyingOn` | a list of documents | 14 "The person making this motion is also relying on the following documents in the continuing record: (List documents.)" | "Which documents already in the continuing record do you also rely on?" | The motion step | Yes (blank: by hand if it applies) |
| `motion.confirmation` | conferred yes/no and why not; whether a case conference was held, and before whom; what is going ahead; the pages relied on; time estimates | 14C paragraphs 2 to 10 | "Have you conferred with the other party about the motion? Has a case conference been held? Is the motion going ahead, and on which issues?" | The confirmation step, three days before the motion | Yes (blank: by hand) |

**Never filled by the site:** Form 14A's deponent and statements of fact, and everything on Form 35.1 but the parties,
the person's name and where they live (sworn evidence: their birthdate and other names, the children, earlier and
criminal cases, child protection history, the plan for the children and the police records check); signatures, dates
and the swearing; the lawyer's boxes.

**Found while mapping:** Form 14A's facts box and Form 35.1's "Name of child 1" hold the PDF's own default text ("1." and
a space), which stays when the box is left blank (`docs/SOURCING_NOTES.md`, Official form PDFs).

**Form 14, held back.** Its map is written (it would fill each side's box, "(name of person making the motion)" and the
typed name and address of who signs; the rows above that name Form 14 are its facts), but in 10 of its 14 text boxes an
accented name is drawn blank: pdf.js gives no sign, so the filler never adds the character map (`docs/SOURCING_NOTES.md`,
Official form PDFs). It goes in once the filler is fixed. **Shipped 12 Dec 2026**, after the filler fix (#755): its
sample is rebuilt with accented TEST names and every box prints.

## (n) Family Forms 6, 13A and 15 (mapped 12 Dec 2026; Forms 15B and 15C mapped, held back, shipped the same day)

The maps (`src/lib/case-system/forms/maps/familyForm6.ts`, `familyForm13A.ts`, `familyForm15.ts`) fill each side's
boxes, a box for each detail (`familySideBoxes`); Form 6's "To", on the back of the card (the person mailing it: their
name and street address, by hand when a lawyer is recorded); Form 13A's "This form is filed by: applicant / respondent"
(the shared side tick, `signerBoxes.ts` `sideTick`, which Forms 13.1 and 14C now use too); Form 15's requesting party
(the person), responding parties (the other side), where each lives (the record's city and province) and the person's
lawyer, if given. The facts already listed are reused: `courtFileNumber` and `courtOffice` (top), the addresses
(`parties`), and `relationship.*`, `party.familyDetails` and `children[]` from (d).

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `service.documentsMailed` | a list: each document and its date | 6 "I acknowledge receiving a copy of the following document(s)" (Application dated, Financial statement dated, Answer dated, Affidavit of (name) … dated, Notice of motion dated, Statement of money owed dated, Other) | Not asked: the person served ticks and dates them on the card | None (blank: by the person served) | n/a |
| `disclosure.documents` | a list: each document's number, description, date, and the date it was given | 13A, 29 kinds (income tax returns, notices of assessment, employment income … excluded property), five rows each | "Which documents have you given the other party, and when?" | The case conference step | Yes (blank: by hand) |
| `orderToChange` | the order or agreement: which (order, agreement, recalculation), its date, the judge or the agreement's name | 15 "the final order of Justice … , dated", "the agreement … , dated", "the order/agreement recalculated by the online Child Support Service on" | "What final order or agreement do you want to change, and what is its date?" | The motion-to-change step | No (blank: copy it from the order) |
| `assignee` | name, address, phone, email, lawyer | 15 "Assignee of Support Order (if applicable)" | "Is the support order assigned to an agency?" | The motion-to-change step | Yes (blank: by hand if it applies) |
| `party.incomeThreeYears` | for each party, each of the last three years: the income and its sources | 15 page 2, the income table | "What was each party's income in each of the last three years, and from what?" | The motion-to-change step | Yes for the other party |
| `change.terms` | the terms to change, each current term and the change asked | 15 "decision-making responsibility", "parenting time", "contact", "child support - table amount", "child support - special or extraordinary expenses", "spousal support", "other"; "Current term", "Requested change" | "Which terms do you want changed, and to what?" (the person's own choice and words, s. 4) | The motion-to-change step | Yes (blank: in their own words) |

**Never filled by the site:** everything the person served writes on Form 6 (their name and address, the documents,
"From", the signature); Form 13A's checklist rows, the place and date it is certified and the signature; Form 15's
family dates, birth dates, children, incomes, the affidavit (pages 5 to 7: sworn evidence), the swearing and signatures,
the clerk's boxes and the checklist on page 8.

**Found while mapping:** Form 13A's printed note says the applicant files it "seven days before the case conference";
r. 13 (5.0.2) (b) (i) now says six (`docs/SOURCING_NOTES.md`). No family test story holds a street address, so Form 6's
sample shows its one box as missing.

**Forms 15B and 15C, held back.** Their maps are written (each side's boxes; on 15B "My name is", "I live in" and the
lawyer's name in the lawyer's certificate; on 15C each side's lawyer in the lawyers' certificates), but French is drawn
blank in their boxes, as on Form 14 (`docs/SOURCING_NOTES.md`). They go in once the filler is fixed. **Shipped 12 Dec
2026** with Form 14, after the filler fix (#755). Their address boxes print at a fixed 12 points in about 200 points, so
a street address does not fit and is left to write by hand (the filler's own reason); no new fact is needed for that.

## (o) Family Forms 17, 17A, 17C, 17E and 17F (mapped 12 Dec 2026)

The maps (`src/lib/case-system/forms/maps/familyForm17.ts`, `familyForm17A.ts`, `familyForm17C.ts`,
`familyForm17E.ts`, `familyForm17F.ts`) fill each side's one box and its lawyer (`familyPartyBlock`); Form 17's "TO"
(the other side's names, `signerBoxes.ts` `otherSideNamesBox`, which Form 15 now uses too) and who asked for the
conference (the shared side tick); the briefs' "Name of party filing this brief" (the person) and, on 17A and 17C,
"Married on" (`signerBoxes.ts` `marriedTick`, which Forms 8 and 8A now use too); Form 17F's "My name is" and "I am the
applicant / the respondent", as on Form 14C. The facts already listed are reused: `courtFileNumber` and `courtOffice`
(top), the addresses (`parties`), `relationship.*`, `party.familyDetails` and `children[]` from (d), and
`party.incomeThreeYears` from (n) (the briefs ask one year's income).

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `conference.scheduled` | which conference (case, settlement, trial management), its date, time and place, how to take part (in court, by video or telephone, and the arrangements), the case management judge | 17 "A case conference / settlement conference / trial management conference will be held at (place of conference) at (time) on (date)", "You must participate at the time and date by"; 17A, 17C, 17E "Date of … conference"; 17F 3, "Date", "Time", "Name of case management judge" | "When and where is the conference, and how will you take part?" | The conference steps | Yes (blank: by hand) |
| `conference.requestedBy` | the applicant, the respondent, the case management judge, or someone else | 17 "The conference has been arranged at the request of" | "Who asked for the conference?" | The conference steps | Yes (the person's own side is filled; the others by hand) |
| `conference.issues` | the person's own words | 17 "to deal with the following issues"; 17A "Issues and important facts for this case conference"; 17C "Issues and facts for this settlement conference"; 17F 6, "Important issue to be resolved" (a to f) | "What issues should the conference deal with?" | The conference steps | Yes (blank: their own words) |
| `issues.settled` | for each issue (decision-making responsibility, parenting time, contact, support, restraining order, the home, property, equalization, other): settled or not | 17A, 17C, 17E "Issues in this case that have been settled" / "have not yet been settled" | "Which issues have been settled, and which have not?" | The conference steps | Yes |
| `conference.confirmation` | what the parties conferred about (or why not), what is going ahead (the issues, a consent order, an adjournment and why), the pages relied on, the time estimates, whether costs were discussed | 17F 2 to 9 | The form's own questions | The conference steps | Yes (blank: by hand) |
| `brief.answers` | each yes-or-no question of the brief and its details (earlier orders or agreements, urgent issues, assessments, experts, disclosure, parties to add, procedural orders) | 17A, 17C, 17E | The form's own questions | The conference steps | Yes (blank: by hand) |
| `settlement.offer` | whether the person makes an offer to settle all or some of the issues, and its details | 17C "offer to settle all issues", "offer to settle some of the issues" | "Are you making an offer to settle?" | The settlement conference step | Yes (blank: by hand if it applies) |
| `trial.witnesses` | each witness: name, topic, time estimate | 17E "Name of witness", "Topic about which witness will testify", "Current time estimate for witness" (7 rows) | "Whom will you call as witnesses?" | The trial management step | Yes |
| `trial.experts` | each expert: name, area of expertise, report and CV filed, qualifications admitted, time estimate | 17E (7 rows) | "Will you call an expert?" | The trial management step | Yes |
| `trial.days` | days for the person's part and the other side's | 17E "Number of days - estimated trial time" | "How many days will the trial take?" | The trial management step | Yes |

**Never filled by the site:** Form 17's place, time and date (arranged with the court office), its two sets of radio
buttons (the kind of conference, how to take part; no map fills a radio), and the clerk's date and signature; every
answer in the briefs and in Form 17F; the signatures and their dates.

**Found while mapping:** Form 17 is signed by the clerk ("Signature of clerk of the court"), though r. 17 (4.1) has the
party who asks for the case conference serve and file it; the map leaves both the signature and its date "For the court
office". In the Superior Court of Justice, Form 17E is filed only in the cases r. 17 (13), para. 5 names; in others the
parties file the trial scheduling endorsement form, an offer and an outline instead (r. 17 (13), para. 4). The step
`family:both:trial-management-conference-scheduled` lists 17E for every court; that is for Lane A
(`docs/status/lane-b.md`).

## (p) Family Forms 13B, 22A, 23 and 23C (mapped 12 Dec 2026)

The maps (`src/lib/case-system/forms/maps/familyForm13B.ts`, `familyForm22A.ts`, `familyForm23.ts`,
`familyForm23C.ts`) fill each side and its lawyer (`familyPartyBlock`: two lines a side on 13B and 22A, as on Form 10A;
one box on 23 and 23C); 13B's and 23C's "My name is" (`signerBoxes.ts` `ownNameBox`, by hand while the side is not
known) and 23C's "I live in" (as on Form 13.1); 22A's "TO: (name of party)", the other side's name when it is one party;
Form 23's contact person and party attending (`ownNameAddressPhoneBox`, by hand when a representative is recorded). The
facts already listed are reused: `courtFileNumber` and `courtOffice` (top), the addresses (`parties`), `children[]`
and `relationship.*` from (d).

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `property.valuationDate` | a date | 13B "The valuation date for the following material is (date)" | "What is the valuation date?" | The trial step | Yes (blank: by hand) |
| `property.netFamilyProperty` | each spouse's assets and debts on the valuation date, property and debts on the date of marriage, excluded property, item by item | 13B Tables 1 to 4 and the totals (176 boxes) | The form's own tables, from the financial statements | The trial step | Yes (blank: by hand) |
| `requestToAdmit.served` | the request's date, the date it was served, who served it | 22A "This is my response to your Request to Admit of (date)", "that was served on me on (date)", "TO" (with more than one other party) | "When was the request to admit dated and served, and by whom?" | The request-to-admit step | Yes (blank: by hand) |
| `requestToAdmit.answers` | for each fact and document by its number: admit, deny or refuse, and the reasons for each refusal | 22A paragraphs 1 to 6 | The form's own questions | The request-to-admit step | Yes (blank: the person's own choice) |
| `witness.summons` | each witness: full legal name and address, where and when to come, before whom, the documents to bring, the days and the fee | 23 page 1 and page 2 | "Whom will you summon, and what must they bring?" | The trial step | Yes (blank: by hand) |

**Never filled by the site:** 13B's figures and 22A's answers (the person's own); Form 23's date of issue; everything 23C
swears to (the children, the orders asked for and the reasons, the relationship dates, the respondent's income, the
restraining order, why the respondent is not served, other issues), even where the record holds a matching fact, because
an affidavit is sworn evidence; the dates, the place of swearing and the signatures.

**Found while mapping:**
- Form 13C (Comparison of Net Family Property Statements) has no PDF on the official list (Word only); it is not mapped
  (`docs/SOURCING_NOTES.md`).
- Rule 13 (14) has each party to a property claim serve and file Form 13B "Before a settlement conference or trial", six
  or four days before a settlement conference (r. 13 (14.0.1) (a)). The step `family:both:trial-scheduled` lists 13B;
  `family:both:settlement-conference-scheduled` does not. That is for Lane A (`docs/status/lane-b.md`).
- Rule 23 does not say who issues a summons to witness; Form 23 has a "Date of issue" line and no clerk's signature, so
  the map leaves the date "Fill in by hand".
- 22A's "TO" box is 32 points tall over a one-line rule (the other line boxes are 14); the shared filler centres a value
  in its box, so the name prints just above the rule (`docs/forms/samples/family-22A-m14-p1.png`). Told to Lane A.

## (q) Family Forms 29E, 30B and 36 (mapped 12 Dec 2026)

The maps (`src/lib/case-system/forms/maps/familyForm29E.ts`, `familyForm30B.ts`, `familyForm36.ts`) fill each side and
its lawyer (`familyPartyBlock`: on 29E and 30B two lines a side, the payor being the person, as each form's paragraph 1
says, and the recipient the other side; on 36 one box a side), and "My name is" and "I live in" (the person's own, as on
Form 13.1). The facts already listed are reused: `courtFileNumber` and `courtOffice` (top), the addresses (`parties`),
`relationship.*` and `children[]` from (d).

| Fact | Type | Forms | Question (the form's own words) | Where | Not sure? |
|---|---|---|---|---|---|
| `garnishment.garnishee` | the garnishee's full legal name and address for service, and its lawyer | 29E "Garnishee" | "Who is the garnishee?" | The garnishment step | Yes (blank: by hand) |
| `garnishment.dispute` | what is disputed (the notice of garnishment or the statutory declaration of indexed support), its date, the reasons, and whether a hearing is asked for | 29E paragraph 2 and the notice to the clerk | The form's own questions | The garnishment step | Yes (blank: sworn, by hand) |
| `default.dispute` | which of paragraphs 2 to 5 apply, the sum owed instead, and the reasons | 30B paragraphs 2 to 5 | The form's own questions | The default-hearing step | Yes (blank: sworn, by hand) |
| `divorce.affidavit` | corrections to the application, the marriage certificate or the marriage's details, the grounds, the paragraphs for the order, the children's support arrangements, costs, the respondent's last known address | 36 paragraphs 3 to 13 | The form's own questions | The uncontested-divorce step | Yes (blank: sworn, by hand) |

**Never filled by the site:** everything 29E, 30B and 36 swear to, even where the record holds a matching fact (36's
marriage and separation dates, the children), because an affidavit is sworn evidence; whether the person swears or
affirms; the place, date, commissioner and signature.

**Found while mapping:**
- Forms 38 (Notice of Appeal), 43B and 43C have no PDF on the official list (Word only); they are not mapped
  (`docs/SOURCING_NOTES.md`).
- 30B's XFA names three boxes for something else: `childrensLawyer[0].Name[0]` is "My name is",
  `childrensLawyer[0].Municipality[0]` is "I live in", and `nameOfCourt[0]` (page 1 and page 2) is the choice of
  "swear/affirm". The map follows the printed page.
- 29E's reasons box holds the court PDF's own default "1.", its first paragraph number, as Form 14A's does.

## Form 20D: one-line boxes flagged multi-line are refused at 8pt (found 11 Dec 2026; CLOSED 19 Dec 2026)

**Closed.** The owner's live test of story T3 (19 Dec 2026) hit it on 20D and on 20E's court address. `fitBox` now holds
a value of one or two lines (`SHORT_VALUE_LINES`) to `MIN_FONT_SIZE` (6pt) and keeps `MIN_LINES_FONT_SIZE` past that;
`test:form-accented-names` check 5 fills every map with T3's kinds of values and fails on any box left "too long" whose
value pdf.js and MuPDF draw whole. The note as found:

Not a fact to collect: a defect found while mapping Form 20D, for the owner of `src/lib/case-system/forms/textFit.ts`.

- **What.** Form 20D's page-1 party boxes (Creditor No. 1, Debtor No. 1, their representatives: 32 boxes) are one line
  high (11.1 to 13.3pt) but flagged multi-line, with a fitted size, in the court's file (`boxGeometry.json`; 20C's same
  boxes are single-line). `fitBox` treats every fitted multi-line box as several lines of prose and holds it to 8pt
  (`MIN_LINES_FONT_SIZE`). One line in a box 12.4pt high would draw at about 7.7pt, so the value is refused whatever it
  is: "Too long for this box on the official form … Write it by hand: \"Pell\"". Boxes 12.6pt or taller fill (in the
  20D-T1 sample: the debtor's first name and the two provinces), so the page comes out partly filled.
- **Effect.** Safe (nothing is cut off or printed too small), but the 20D card asks for most of page 1 by hand, with a
  reason that is wrong for a short value. Measured in `docs/forms/samples/20D-T1.summary.txt`.
- **To close it** (outside Lane B's area): in `fitBox`, use `MIN_FONT_SIZE` (6pt) for a value that fits on one line of
  a fitted multi-line box, and keep `MIN_LINES_FONT_SIZE` for the person's own words (the reasons). `verifyFormMapsMore.ts`
  check 2 tables 20D by that property (each value prints exactly when textFit says it fits), so it keeps passing when
  this is fixed.

## French in a narrow auto-sized box: one box measured smaller than pdf.js draws it (found 10 Dec 2026)

Not a fact to collect: a defect found while mapping Form 15A, for the owner of `src/lib/case-system/forms/textFit.ts`.

- **What.** `test:form-maps` (`verifyFormCharacters.ts` check 3) run with MuPDF (`MUPDF_MODULE` set, as on this
  machine) fails one value on Form 15A: "Year (yy)" given "œuvre" reads back in MuPDF as "œuvr". CI runs without MuPDF,
  so this part is skipped there, and CI passes.
- **Why, measured.** The box is 23.9pt wide with an automatic font size. `fitValue` says "œuvre" fits at 6.53pt. pdf.js
  draws it at 10.22pt, and its last letter ends 8pt past the right edge (`pdfDrawnText` `cutOff`: "runs 8pt past the
  right edge at 10.22pt"). MuPDF clips at the edge, so it reads "œuvr"; pdf.js reads its own text back whole, so the
  pdf.js half of the check passes. "Gagné" and "€" in the same box draw inside it. So pdf.js measures "œ" narrower than
  `helveticaWidths.json` does when it picks the size.
- **Effect today: none on a filled form.** Form 15A's map never fills "Year (yy)" (written by hand on the day).
- **Same failure on Form 18A (11 Dec 2026):** "Year (yy)" and "Year (yy) - Signature of clerk" read "œuvre" back as
  "œuvr" in MuPDF. The map never fills either (the trial year is filled by hand; the clerk's is the court office's).
  No other form mapped so far (9B, 11A, 11B included) fails.
- **To close it** (outside Lane B's area): make `fitBox` size an automatic box the way pdf.js does for "œ", or refuse a
  value with "œ" in an automatic box narrower than its text at the box's height. Then this MuPDF check passes on 15A.
