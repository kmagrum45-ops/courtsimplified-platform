# Lane B (forms): status

Lane B builds only the form maps and their explanations (owner's brief, 10 Dec 2026). The rules are `CLAUDE.md` and
`docs/PLAN.md` on `main`. This file lives only on branch `status/lane-b` (Vercel builds off, `vercel.json`).

## Now

- **Done 11 Dec 2026:** Small Claims maps through 20R; approved wording for 20 Small Claims forms in the library (#735,
  #741, #744); the rule index whole and complete, the guide showing three (#740, #745); samples for 7A, 8A, 9A, 10A
  (#746); Form 10A from whom the person's own claim is against, and the five samples from the owner's TEST names (#749);
  Family Forms 8A, 10A and 12 (#751); Family Forms 14A, 14C and 35.1 (#752, 12 Dec); approved wording for 14, 14A and
  35.1 (#753, 12 Dec); Family Forms 6, 13A and 15 (#754, 12 Dec); Family Forms 14, 15B and 15C after Lane A's filler fix
  #755 (#757, 12 Dec); Family Forms 17, 17A, 17C, 17E and 17F (#759, 12 Dec); Family Forms 13B, 22A, 23 and 23C
  (#761, 12 Dec; 13C has no official PDF); Family Forms 29E, 30B and 36 (#764, 12 Dec; 38, 43B and 43C have no
  official PDF); the Civil Word-file report (`docs/status/civil-word-report.md`, report only, 12 Dec); box sections where a form gives two boxes the same label, 346 boxes on 20 maps (#832, 16 Dec); the form samples rebuilt on current main, 68 files, after Lane A's B2/#795/office-note changes made them stale; the sample PDFs differ by a few trailing bytes build to build, so only summaries and PNGs are compared (#878, 19 Dec); C1, box labels: 80 PDF typos and 80 "Row<n>" table boxes corrected through maps/labelCorrections.ts (PDF words kept beside), the owner's 9A/10A vague examples given their printed sections, spelling check over every label in test:box-labels; 1,574 labels ending in a bare index wait on a per-form count that only falls (#885, 19 Dec). C1 Small Claims group 1: 1A, 1B, 8A, 11B, 13A given their printed sections or "(line n of m)"; #885's "(row n of m)" corrected to the owner's "(line n of m)" (my deviation); an index may end in a letter, apostrophes and spaces set aside, a vague label alone shows its section; 231 labels (#887, 19 Dec). C1 Small Claims group 2: 11.2A, 15A, 15B, 20M, 20P given their printed sections (jurat blocks through one helper, boxSections.ts juratSections); 168 labels; no Small Claims label ends in a bare index (#889, 19 Dec). C1 Family group 1: 8A, 10, 14A, 22A, 36 given their printed sections or "(line n of m)"; 57 labels (#892, 19 Dec). Owner, 19 Dec: "dont worry about vercel. lets continue" (no longer listed as a blocker; previews stay off). C1 Family group 2: 13.1, 15, 17A, 17F, 23 given their printed questions or "(line n of m)"; 134 labels (#895, 19 Dec). Owner live test of story T3 (19 Dec), item 1: the fit check held every short multi-line box to 8pt, refusing short values (20D "Natarajan", 20E court address); one or two lines now held to 6pt; 34 boxes on 20D, 15B, 20E, 11A fill; test:form-accented-names check 5 judges "too long" by drawing (#898, 19 Dec). Item 2: 7A shared "Also known as" blank with "Write '<name>' by hand in the defendant's 'Also known as' box." (#899, 19 Dec). C1 Family group 3: 8, 17C, 17E; 238 labels (#901, 19 Dec). C1 Family group 4: 13, 13A, 35.1; 933 labels; no label on any mapped form ends in a bare index, WAITING_FOR_HEADINGS empty (#903, 19 Dec). C1 done. OpenAI credit out again 19 Dec (relayed by Lane A): no live runs; Lane B merges on CI green, live NOT PROVEN. BIG TEST 1, 4b: Form 13A witness rows built on forms/13a-witnesses (4a35f243, 20 Dec): rows 1-5 from #906 people (witness, expert; never contact), name box = personName, address box = personAbout + personAddress (T3 expert line too long for the 12pt name box), sixth on on the attached sheet; test:form-maps check 25 (#914, 20 Dec, merged 7a596afc after #906). Live NOT PROVEN. Next: owner decisions (7A plaintiff AKA line, hold visible merges?, s. 18 and s. 20-23 wording, 14C details, Civil Word files, 30B/29E).
- **Family:** every Family form a step names that has an official PDF is now mapped. Not mapped, because the official
  list gives only a Word file: 13C, 38, 43B, 43C (they would follow the Civil Word-file plan if the owner approves it).
- **Waiting for the owner:** s. 18 wording (8A, 10A, 12); the revised 14C details (s. 19); s. 20 wording (6, 13A, 15,
  15B, 15C); s. 21 wording (17, 17A, 17C, 17E, 17F); s. 22 wording (13B, 22A, 23, 23C); s. 23 wording (29E, 30B, 36);
  the five decisions in the Civil Word-file report; the 17E step finding (Lane A reports it, G7).
- **Next:** Civil, once the owner decides the Word-file questions (Civil PDFs have no fillable boxes).

---

# Report 16: each box's printed section where a form gives two boxes the same label (#832), 16 Dec 2026

- **The owner's order (16 Dec):** 129 box labels were shared by two or more boxes on one form, across 20 forms and 379 boxes (capitals ignored). Lane A's #830 tells 6 groups apart from the map's facts. Lane B gave the other 123 each box's section, the words printed above or beside it on its PDF page. Lane A's `boxLabel` shows "<label> - <section>".
- **#832**: merged, `d235f44d6af7ab525746f4b439042cf38e8070c1`. Rebased on #830 and #831. typecheck-and-build passed twice: 25m51s, then 23m44s after the owner's wording. Locally: tsc; test:form-maps, form-accented-names, box-labels, site-map, places-list, no-control-characters, case-file-guard; the 24 other suites that read the changed files.
- **Result:** 346 boxes on 20 maps carry a section. 19 are bare on purpose, at most one per group (the page-1 copy of a box repeated on a later page; a text line beside its own checkbox). Lane A's `WAITING_FOR_SECTIONS` is empty (123 lines deleted). test:box-labels check 6 passes: no two boxes on any mapped form read the same.
- **The owner's plain positions (16 Dec):** used only where the form prints nothing that tells boxes apart. Labels show on the site only, never on the printed form.
  - "(line 1 of 3)": 59 boxes (20I 16, 11.3A 12, 14D 22, 15B 5, 15C 4).
  - "(tick box)": 10 boxes (Family 6 7, 9B 1, 15C 1, 23C 1).

| Form | Sections | Examples (label - section) |
|---|---|---|
| SC 15A | 26 | Signature of Deponent - Complete if affidavit is being sworn or affirmed in person / … by videoconference and deponent and commissioner are in same city or town / … are not in same city or town |
| SC 9B | 8 | Year - pursuant to the attached written offer to settle, dated; Claim Number - PAGE 2; Other: (Specify.) - (tick box) |
| SC 14A, 14B, 14C | 6, 4, 4 | (Name of party(ies)) - 1. In this action, I am the / 2. I offer to settle this action against |
| SC 14D | 23 | Signature of witness - (Signature of party) (line 3 of 4) |
| SC 11.3A | 12 | First name - the following defendant(s) (line 2 of 3) |
| SC 20I | 18 | Employer(s) - MONTHLY INCOME (line 1 of 2); Other. Dollars. - VALUE OF ASSETS |
| SC 20R | 4 | Year - The Notice of Garnishment/Notice of Renewal of Garnishment dated |
| Family 6 | 7 | Application dated - (tick box) |
| Family 10A, 13, 13.1 | 1, 2, 4 | frequency - 6. My spouse/partner earns (give amount) |
| Family 13B | 90 | APPLICANT. Item 1 - TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM |
| Family 15B | 39 | Current term - 11. c.; Income source(s) … - Responding party’s income (line 2 of 3) |
| Family 15C | 61 | date - 10. The spousal support owed to (name of recipient) — with payments to begin on (date) |
| Family 22A | 13 | My reasons 01 - 6. I refuse to admit that the following documents are genuine for the following reasons |
| Family 23C | 13 | time - 8. p.m. on Friday until |
| Family 29E, 30B | 8, 3 | Sworn/Affirmed - that the following is true / before me at |

- **How the sections were read:** each form's page text and box positions were dumped and read in order. Hard cases were checked against the rendered page (15C p3, 20I p1, 29E and 30B swear blocks). test:form-maps check 8 now proves:
  - every word of every section is printed on the box's own page, the plain positions aside;
  - "(tick box)" appears only on a check box;
  - any other way of writing a position fails;
  - negative controls cover all of the above, and a mutation run showed the check catches an unprinted word.
- **Found and fixed:** on SC 20I, the box on the "Monthly income of other adult household members" row carried the court's description of the row above ("Maintenance (if any). Dollars."). It is now labelled from its own row (`BESIDE_THE_BOX`, `forms:box-labels` rerun). The 20I group no longer needs sections.
- **Found, for the owner:** several court PDFs describe boxes wrongly, beyond 20I:
  - 30B: the box named for the court is the swear/affirm choice;
  - 29E: the box described as a commissioner box is the deponent's signature.
  Their sections now say what each box is ("that the following is true", "before me at", "Signature"). The labels still carry the court's descriptions.
- **Pages read by eye:** 15C p3 and 20I p1 (rendered pictures). The rest, 13.1 included, were read from the page-text dump and are checked by the suite's printed-words check, not by eye. No live run: no Vercel previews (owner, 11 Dec). The labels show on the Forms tab's filled-form card (`FilledForm.tsx`), which is not seen on screen in this PR.

---

# Report 15: Family Forms 29E, 30B and 36 (#764), 12 Dec 2026

- **#764**: merged, `2d01a95f002aaf4b7d86447ea1532e07c88103ec`. Lane A's #762 merged first; Lane A held #763 for it.
  Checks green: typecheck-and-build (runs `test:form-maps` and `test:form-accented-names`, 24m40s), changes,
  browser-regression. Locally: tsc clean; 100 source-scanning suites; after rebasing on #762, places-list, site-map,
  form-maps, form-accented-names, side-one-owner, filled-form-reachable, no-control-characters, case-file-guard.
- **Forms 38, 43B and 43C are not mapped:** the official list gives no PDF (Word only) (SOURCING_NOTES).

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| Family 29E Dispute (Payor) | `docs/forms/samples/family-29E-w6.pdf` (Form 14's accented TEST record; no test story has a garnishment) | 31 | 6: the recipient's lines (TEST Zoë Bélanger, address); the payor's lines (TEST Hélène Côté-Séguin, address and phone); "My name is"; "I live in" (Sudbury, ON) | 25: court file numbers (2) and office (2); lawyers (4); the garnishee and its lawyer (4), by hand; swear or affirm (2), by hand; what is disputed, its date and the reasons (5), sworn; the hearing request (1), if it applies; place, date, commissioner (4), signature (1) |
| Family 30B Default Dispute | `family-30B-w6.pdf` (the same record) | 30 | 6: the recipient's and the payor's lines; "My name is"; "I live in" | 24: court file numbers (2) and office (2); lawyers (4); swear or affirm (2), by hand; paragraphs 2 to 5 and the sum (9), sworn; place, date, commissioner (4), signature (1) |
| Family 36 Affidavit for Divorce | `family-36-w6.pdf` (the same record) | 77 | 4: each side's box; "My name is" (TEST Hélène Côté-Séguin); "I live in" (Sudbury, ON) | 73: court file numbers (4) and office (2); lawyers (2); corrections, the marriage, the grounds, the children and support, costs, the respondent's last known address (60), sworn; place, date, commissioner (4), signature (1) |

- **Pages read by eye:** page 1 of 29E, 30B and 36. Every accented letter prints. The rest are read back by the suites.
- **Facts added** (`facts-needed.md` (q)): `garnishment.garnishee`, `garnishment.dispute`, `default.dispute`,
  `divorce.affidavit`.
- **Wording waiting** (`wording-needed.md` s. 23): 29E (30 / 53 words), 30B (30 / 50), 36 (30 / 132). Every quote
  checked word for word against `family-law-rules.txt` by the writing script. No costs.
- **Found:** 29E and 30B are XFA forms whose box names mislead (on 30B, `childrensLawyer[0].Name[0]` is "My name is" and
  `nameOfCourt[0]` is the swear-or-affirm choice); each box's meaning was read from the rendered page. 29E's paragraph
  number box carries the court's own default "1.", kept. The Civil Rules PDFs have no fillable boxes at all (12 checked
  in SOURCING_NOTES; all 20 in the Civil report).
- **New reason** (FORM_BOX_WHY): `swearOrAffirmByHand`.

---

# Report 14: Family Forms 13B, 22A, 23 and 23C (#761), 12 Dec 2026

- **#761**: merged, `86ee602cbb4c3ff25e0073756d5caf4015ede337`. Lane A's #760 merged first; CI handed back. Checks green:
  typecheck-and-build (runs `test:form-maps` and `test:form-accented-names`, 24m49s), changes, browser-regression.
  Locally: tsc clean; 99 source-scanning suites; after rebasing on #760, places-list, site-map, form-accented-names,
  side-one-owner, filled-form-reachable, no-control-characters, case-file-guard; `test:form-maps` with MuPDF.
- **Form 13C is not mapped:** the official list gives no PDF (Word only); a guessed URL returned 404 (SOURCING_NOTES).

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| Family 13B Net Family Property Statement | `docs/forms/samples/family-13B-m14.pdf` | 193 | 3: each side's name line (TEST Sarah Lindqvist, TEST Robert Lindqvist); "My name is" (TEST Robert Lindqvist) | 190: court (5); address lines (2), **missing**; lawyers (4); valuation date (1); Tables 1 to 4 and totals (176), both spouses' figures by hand; date and signature (2) |
| Family 22A Response to Request to Admit | `family-22A-m14.pdf` | 45 | 3: each side's name line; "TO" (TEST Sarah Lindqvist, the other side, one party) | 42: court (4); address lines (2), **missing**; lawyers (4); the request's dates (2); paragraphs 1 to 6 (28), the person's choice; signature and date (2) |
| Family 23 Summons to Witness | `family-23-w6.pdf` (Form 14's accented TEST record) | 27 | 4: each side's box (TEST Hélène Côté-Séguin, TEST Zoë Bélanger, with addresses); page 2's contact person and party attending | 23: court (4); lawyers (2); witness, where, when, before whom (8) and the fee (7); date of issue (1); documents to bring (1) |
| Family 23C Affidavit for Uncontested Trial | `family-23C-w6.pdf` (the same record) | 119 | 4: each side's box; "My name is" (TEST Hélène Côté-Séguin); "I live in" (Sudbury, ON) | 115: court (3); lawyers (2); everything it swears to (104, 5 of them radio groups), by hand; date, place of swearing, commissioner, signature (6) |

- **Pages read by eye:** 13B p1, 22A p1, 23 p1 and p2, 23C p1. Every accented letter prints. The rest are read back by
  the suites, not by eye.
- **Facts added** (`facts-needed.md` (p)): `property.valuationDate`, `property.netFamilyProperty`,
  `requestToAdmit.served`, `requestToAdmit.answers`, `witness.summons`.
- **Wording waiting** (`wording-needed.md` s. 22): 13B (29 / 127 words), 22A (35 / 75), 23 (31 / 112), 23C (21 / 52).
  Every quote checked word for word against `family-law-rules.txt` by the writing script. No costs.
- **Found:** r. 13 (14) puts 13B before a settlement conference too; only `family:both:trial-scheduled` lists it (sent
  to Lane A). 22A's "TO" box is 32 pt tall over a one-line rule, so the centred name prints just above the rule (sent to
  Lane A, the shared filler). Rule 23 does not say who issues a summons; the date of issue is left by hand. 23C's
  "self-employment as …" box is marked NoView by the court (prints, hidden on screen); `verifyFormCharacters` now reads
  it as it prints.
- **New reasons** (FORM_BOX_WHY): `netFamilyPropertyByHand`, `admitDenyByHand`, `summonsByHand`, `swornByHand`.

---

# Report 13: Family Forms 17, 17A, 17C, 17E and 17F (#759), 12 Dec 2026

- **#759**: merged, `c0c40dbbeced4c39fb661cb17e0a99d71a94d37d`. Checks green: typecheck-and-build (runs
  `test:form-maps` and `test:form-accented-names`, 24m52s), changes, browser-regression. Locally: tsc clean; 100
  source-scanning suites; `test:form-maps` and `test:form-accented-names` with MuPDF.

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| Family 17 Conference Notice | `docs/forms/samples/family-17-w6.pdf` | 24 | 3: "TO" (TEST Daniel Okafor); "the applicant" ticked, "the respondent" unticked (who asked for the conference) | 21: court (3); each side's box (2), **missing** (no address); lawyers (2); Children's Lawyer, judge or other requester, video arrangements (6), if they apply; conference kind and how to take part (2), radios; place, time, date (3); issues (1), own words; clerk's date and signature (2) |
| Family 17A Case Conference Brief | `family-17A-w6.pdf` | 125 | 2: "Name of party filing this brief" (TEST Maya Chen); "Married on (date)" (unticked) | 123: court (6); sides (2), **missing**; lawyers (2); by hand (82); Children's Lawyer (1); children (25); issues (1); signatures and dates (4) |
| Family 17C Settlement Conference Brief | `family-17C-m14.pdf` | 121 | 2: "Name of party filing this brief" (TEST Robert Lindqvist); "Married on" (ticked) | 119: court (7); sides (2), **missing**; lawyers (2); by hand (74); Children's Lawyer and offer to settle (4), if they apply; children (25); issues (1); signatures and dates (4) |
| Family 17E Trial Management Conference Brief | `family-17E-m14.pdf` | 160 | 1: "Name of party filing this brief" (TEST Robert Lindqvist) | 159: court (7); sides (2), **missing**; lawyers (2); issues, witnesses, experts, trial days, questions (143), by hand; Children's Lawyer (1); signatures and dates (4) |
| Family 17F Confirmation of Conference | `family-17F-w6.pdf` | 50 | 3: "My name is" (TEST Maya Chen); "I am the applicant" ticked, "I am the respondent" unticked | 47: court (4); sides (2), **missing**; lawyers (2); Children's Lawyer and who confirms if not the person (5); conferring, the conference, pages, times, costs (26), by hand; issues (6), own words; date and signature (2) |

- **Facts added** (`facts-needed.md` (o)): `conference.scheduled`, `conference.requestedBy`, `conference.issues`,
  `issues.settled`, `conference.confirmation`, `brief.answers`, `settlement.offer`, `trial.witnesses`,
  `trial.experts`, `trial.days`.
- **Wording waiting** (`wording-needed.md` s. 21): 17 (16 / 75 words), 17A (15 / 67), 17C (15 / 67), 17E (23 / 141),
  17F (36 / 107). Every quote checked word for word against `family-law-rules.txt` by the writing script. No costs.
- **Found:** Form 17 is signed by the clerk, though r. 17 (4.1) has the requesting party serve and file it. The step
  `family:both:trial-management-conference-scheduled` lists 17E for every court; in the Superior Court of Justice it is
  filed only in the cases r. 17 (13), para. 5 names. Lane A reports it to the owner (a library entry, G7).
- **One copy:** `marriedTick` (Forms 8, 8A each kept one) and `otherSideNamesBox` (Form 15 kept one) in
  `signerBoxes.ts`; FORM_BOX_WHY `issuesInYourWords`.

---

# Report 12: Family Forms 14, 15B and 15C (#757), 12 Dec 2026

- **#757**: merged, `df7831070722d9e34e5060ce364827189f9de8de`. Lane A's filler fix #755 (`18422975`) merged first, as
  the owner required. Checks green: typecheck-and-build (runs `test:form-maps` and the new `test:form-accented-names`,
  24m47s), changes, browser-regression. Locally: tsc clean; 99 source-scanning suites; `test:form-maps` and
  `test:form-accented-names` with MuPDF; `test:side-one-owner`, `test:places-list`, `test:site-map`,
  `test:no-control-characters`, `test:case-file-guard`.

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| Family 14 Notice of Motion | `docs/forms/samples/family-14-w6.pdf` (w6 with accented TEST names, owner 12 Dec) | 18 | 4: applicant's box (TEST Hélène Côté-Séguin, 123 rue Saint-Évariste, Sudbury ON, P3A 1A1, 705-555-0101), respondent's box (TEST Zoë Bélanger, 45 côte du Château, Hearst ON, P0L 1N0), "(name of person making the motion)", typed name and address of who signs. Every accented letter prints: page 1 read by eye; every box read back by pdf.js and MuPDF | 14: court file number (1) and office (2), copy from the application; lawyers (2), not given; date, time, place of hearing (3); affidavit and case conference ticks, documents relied on (3), if they apply; the orders (1), own words; date and signature (2) |
| Family 15B Response to Motion to Change | `family-15B-m14.pdf` | 127 | 3: both names, "My name is" (TEST Robert Lindqvist) | 124: court (3); addresses (2) and where the person lives (1), **missing**; contacts and lawyers (13), not given; assignee and Divorce Act conversion (9), if they apply; claims agreed or disagreed (26); incomes and support (27) and radios (6), by hand; a different change (23), own words; affidavit dates and signature (5); lawyer's signature (2); checklist (7) |
| Family 15C Consent Motion to Change | `family-15C-w6.pdf` | 169 | 2: both names | 167: court (3); addresses (2), **missing**; contacts and lawyers (14), not given; assignee (8); children (16); radios (3); signatures, witnesses, dates (21); the terms agreed (100), the parties' own words |

- **Found:** 15B's and 15C's party address boxes are fixed at 12 pt in about 196–210 pt; a street address does not fit,
  so the filler leaves it blank with the address to write by hand (textFit.ts `fitBox`). Correct: printed, it would be
  cut off. Lane A agrees (12 Dec). Recorded in SOURCING_NOTES and INDEX.
- **Facts added:** none new (Form 14's are in (m), 15B's and 15C's in (n)).
- **Wording waiting:** s. 20 (15B, 15C) as before; Form 14's library text was approved in #753.
- **One copy:** 5 new FORM_BOX_WHY ids; Form 14 and 15C reuse the existing court reasons, 15B's checklist reuses
  `ownChecklist`.

---

# Report 11: approved wording (#753); Family Forms 6, 13A and 15 (#754), 12 Dec 2026

- **#753** (approved wording for 14, 14A, 35.1, word for word from s. 19): merged, `dd6ad35e886f76f3d5f545e6334ed7bb73719466`;
  typecheck-and-build 20m5s. The 14C details are revised to name the r. 14 (11.0.1) exception and wait for approval.
- **#754**: merged, `3d8515798c40f83b6689f13022cfc49a8c9a8d8a`. Checks green: typecheck-and-build (runs `test:form-maps`,
  21m21s), changes, browser-regression. Locally: tsc clean; 97 source-scanning suites; `test:places-list`,
  `test:site-map`, `test:side-one-owner`, `test:no-names-to-model`, `test:no-control-characters`.

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| Family 6 Acknowledgement of Service | `docs/forms/samples/family-6-w6.pdf` | 33 | 0 (the back's "To", own name and address for service, fills when the street is held; w6 holds none, so **missing**) | 33: court file number (1) and office (2), copy from the application; the person served's name and address (3), the documents ticked and dated (24), signature and date (2), all by the person served |
| Family 13A Certificate of Financial Disclosure | `family-13A-w6.pdf` | 610 | 4: both names (TEST Maya Chen, TEST Daniel Okafor), "applicant" ticked, "respondent" unticked | 606: court file numbers (7) and office (2); each side's address (2), **missing**; phones, emails, lawyers (12), not given; the documents list (580), by hand; city and date (2), on the day; signature (1) |
| Family 15 Motion to Change | `family-15-w6.pdf` | 165 | 4: both names; requesting party (TEST Maya Chen); responding party (TEST Daniel Okafor) | 161: court file numbers (7) and office (2), copy from the order or application; each side's address (2), **missing**; phones, emails, lawyers (12), not given; where each party lives (2), **missing**; clerk's boxes (9); assignee (8), if it applies; children (20); the orders asked for (9 ticks, 14 terms), the person's own choice and words; dates, income and the affidavit (47), by hand, sworn content never from the story; checklist (17); signatures (4) and dates (7) |

- **Facts added** (`facts-needed.md` (n)): `service.documentsMailed`, `disclosure.documents`, `orderToChange`, `assignee`,
  `party.incomeThreeYears`, `change.terms`.
- **Wording waiting** (`wording-needed.md` s. 20): 6 (40 / 112 words), 13A (50 / 124), 15 (27 / 144), 15B (43 / 115),
  15C (39 / 150). No costs.
- **15B and 15C held**: accented names draw blank, the same cause as Form 14 (the font map is applied only when pdf.js
  leaves NeedAppearances set; tested per PDF: 15 sets it, 15B and 15C do not). Maps, PDFs (sha256 in
  `docs/sources/README.md`) and sample entries are kept ready.
- **Found:** 13A's printed note says the certificate is served "seven days" before the conference; r. 13 (5.0.2) (b) (i)
  now says six (last amended by O. Reg. 522/21, s. 4 (3)). Recorded in `docs/sources/README.md` and SOURCING_NOTES; the
  site's deadline comes from the rule, not the form.
- **One copy:** the side tick is `sideTick` in `signerBoxes.ts`, used by 13A, 13.1 and 14C (check 21 fails on a second
  copy); the court-office and file-number reasons of 8 maps are in `FORM_BOX_WHY`. Still worded differently: Family 8,
  8A, 13, 13.1; Small Claims 8A, 9A (later).

---

# Report 10: Family Forms 14A, 14C and 35.1 (#752), Form 14 and Form 6, 12 Dec 2026

- **#752**: merged, `12558ae93a3effa632b86ee90e07fa5eae73fbc4`. Checks green: typecheck-and-build (runs
  `test:form-maps`, 20m57s), changes, browser-regression. Locally before pushing: tsc clean, 97 source-scanning suites
  pass, plus `test:places-list`, `test:site-map`, `test:no-control-characters`.

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| Family 14A Affidavit (General) | `docs/forms/samples/family-14A-w6.pdf` | 20 | 0 | 20: court file number (2) and office (2), copy from the application; each side's name and address for service (2), **missing** (no address held); lawyers (2), not given; who swears it and the facts (4), by hand (sworn evidence, never from the story); the swearing (6) and signatures (2) |
| Family 14C Confirmation of Motion | `family-14C-w6.pdf` | 45 | 3: "My name is" (TEST Maya Chen), "the applicant in this case" (ticked), "the respondent in this case" (unticked) | 42: court file number (2) and office (2); each side's name and address (2), **missing**; lawyers (2), not given; Children's Lawyer and other lawyer (5), by hand if it applies; conferring, the motion, pages, time estimates, confirmations (26), by hand; the orders (1), their own words; date and signature (2) |
| Family 35.1 Affidavit (parenting) | `family-35.1-w6.pdf` | 246 | 1: "Full legal name" (TEST Maya Chen) | 245: court file numbers (8) and office (2); each side's name and address (2), **missing**; lawyers (2), not given; where the person lives (1), **missing** (w6 holds no city); the children (97), by hand; what the person swears to (123), by hand, never from the story; the swearing (6) and signatures (4) |

- **Facts added** (`docs/forms/facts-needed.md` (m)): `motion.hearing`, `motion.orders`, `motion.served`,
  `motion.relyingOn`, `motion.confirmation`.
- **Wording waiting for the owner** (`docs/forms/wording-needed.md` s. 19): summary and details for 14 (35 / 133 words),
  14A (38 / 109), 14C (35 / 145), 35.1 (36 / 131). No costs.
- **8A sample story:** approved by the owner (11 Dec). INDEX.md now says so: only the sample script tells m14 from TEST
  Sarah Lindqvist's side; the acceptance story texts are unchanged.
- **Form 14 (Notice of Motion), the owner's 11 Dec question.** The version is confirmed. The official Family Law Rules
  forms list gives "14 | Notice of Motion | March 1, 2018 | July 1, 2018 | form_14_2018.pdf", at
  `/static/media/uploads/courtforms/family/14/form_14_2018.pdf`. The PDF footer reads "FLR 14 (March 1, 2018)". It was
  fetched 11 Dec 2026, sha256 `d325b0751b026a55668daa8b25872ddc3139cce5df98c62106a5278b2f738634`. The Central Forms
  Repository's flr-14 dataset is not publicly readable: its API (`package_show?id=flr-14`) answers 403 "Access denied:
  User not authorised to read Form Profile", `/dataset/flr-14` answers 404, and a public search for "flr" finds no
  forms. So the second source could not be compared, and only one official version was seen. **The reason it is still
  held is the filler, not the version.** French accented names draw blank in 10 of its 14 text boxes, because
  `fillReadable` (`officialPdf.ts`, outside Lane B's area) applies the font map only when pdf.js leaves
  NeedAppearances set, and on this PDF it does not. The map, PDF and sample are ready. The owner's choice: (a) Lane A
  fixes the trigger (use the font map whenever a value has a character outside ASCII); (b) ship Form 14 with a
  `FRENCH_IN_BOXES_PENDING` entry, so accented names print blank on it until (a); (c) keep holding.
- **Form 6 (Acknowledgment of Service): nothing is wrong with its page.** `/en/family-law-rules-forms/6/` loads Form 6
  (Version Date Sept. 1, 2005, effective May 1, 2006) and links `family/06/flr_06-e.pdf`. The footer reads "FLR-6-E
  (2005/09)"; sha256 `17f787873c1655c0f965f3d19e790d967c5349e707fdfdf1ea45188e57a32b53`; 33 boxes. I left it out of
  #751 only to keep that PR small. The step `family:applicant:application-filed-not-served` lists it
  (`nextStepPractical.ts:1654`). It goes in the next batch.

---

# Report 9: Family Forms 8A, 10A and 12 (#751), 11 Dec 2026

- **#751**: merged, `4a10dfb1b9e4cef5ba017fc09bc61e9c06ba3554`. Checks green: typecheck-and-build (runs
  `test:form-maps`, 23m44s), changes, browser-regression.
- **Fixed on the branch before merging.** (1) `test:no-names-to-model` asserted that every Family form holds both names;
  Form 12's box asks for the name and the address for service together, so it stays blank without an address. The check
  now asserts the property: the person's name is in each Family form, the other party's too unless its box needs an
  address that is not held, and at least one form holds both (this suite is outside Lane B's area; changed because the
  new map broke a value it pinned). (2) Found on my own read: the 10A and 12 party boxes counted a city alone as the
  address for service. They now need a street, as the Small Claims signer boxes already do; check 19 covers it.

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| Family 8A Application (Divorce) | `docs/forms/samples/family-8A-m14.pdf` (6 pages) | 160 | 3: TEST Sarah Lindqvist, TEST Robert Lindqvist, "Married" (ticked) | 157: simple or joint, personal details, dates (47), by hand; addresses and where each lives (6), **missing**; claims (28); children (30); divorce grounds (12); and the rest |
| Family 10A Reply | `family-10A-w6.pdf` (2) | 24 | 3: TEST Maya Chen, TEST Daniel Okafor, "My name is" | 21: "Reply By applicant / added respondent" (a radio group the filler refuses), by hand; addresses (2), **missing**; claims agreed and disputed (3) and facts (1), the person's own |
| Family 12 Notice of Withdrawal | `family-12-m14.pdf` (1) | 24 | 1: "Full legal name" (TEST Robert Lindqvist) | 23: each side's name and address (2), **missing** (one box holds both); what is withdrawn (14), by hand |

- **Facts added** (`docs/forms/facts-needed.md` (l)): `divorce.kind`, `party.ontarioResidentOneYear`, `childrensLawyer`,
  `reply.claimsAgreed` / `reply.claimsDisputed`, `withdrawal.document` / `withdrawal.date`, `withdrawal.against` /
  `withdrawal.extent`.
- **Wording waiting for the owner** (`docs/forms/wording-needed.md` s. 18, summary and details for each): 8A from r. 8
  (1), 36 (1), (2), (4), 6 (4.1), (4.2) and the form's own words; 10A from r. 10 (6) and the form's words; 12 from r. 12
  (1), (2) and 38 (31). Left out under the no-costs rule: r. 12 (3), Form 12's printed costs note, Form 10A's
  "dismissed with costs".
- **For the owner:** the 8A sample is m14 told from TEST Sarah Lindqvist's side (no test story starts a divorce). Keep?
- **Read by eye:** 10A page 1.

## Form 14 (Notice of Motion): held back, the filler's trigger

In 10 of Form 14's 14 text boxes an accented name (for example "Élève") is drawn blank. pdf.js leaves no sign it could
not draw it, so `fillReadable` (`src/lib/case-system/forms/officialPdf.ts`) keeps the first fill and never adds the
character map. With the map applied from the start, all 14 boxes draw it exactly (tested 11 Dec). The map in
`fontMaps.json` is right; the trigger misses. The fix is in `fillReadable`, outside Lane B's area: for example, fill on
the mapped file whenever a value holds a character outside ASCII. `test:form-maps` check 3 already catches it. Form 14's
map, PDF and sample are kept aside, and go in once the filler is fixed. Recorded in `docs/SOURCING_NOTES.md`, Official
form PDFs.

---

# Report 8: Form 10A from whom the person's own claim is against, and the five samples (#749), 11 Dec 2026

- **#749**: merged, `dc2e05674596d56382f0824163a2816aaa20274e`. Checks green: typecheck-and-build (runs
  `test:form-maps`, 19m45s), changes, browser-regression.
- **First CI run failed, fixed on the same branch.** `test:side-one-owner` found that form10A.ts read the answer with
  its own role-word pattern ("person who sued me") and compared it to "plaintiff". The map now reads the answer by its
  position in the question bank's own choices (the first is the case's other party, the second someone else, the third
  both), so no role words are read outside the one reader. A full local run of the 93 CI suites that scan source then
  found a second problem, now fixed: a comment quoted the question's words (`test:one-decider`). The branch was rebased
  onto #748 before pushing again.

## Form 10A (owner's decision of 11 Dec, replacing 7 Dec a3)

The "Defendant by Defendant's Claim" boxes follow the person's answer to `sc-own-claim-against`:

| Answer | The boxes |
|---|---|
| Not answered | All blank: "Whom your claim is against is not answered yet." (and the Form 1A tick) |
| The person suing them | The case's other party, as before |
| Another person, named | That person or company, from `sc-own-claim-against:` + the party fields (`companyName`, `firstName`, `lastName`, address ...) |
| Another person, not named yet | Blank: "The name and address of the person or company your claim is against are not held in the case record yet. Fill them in by hand." |
| Both | The Form 1A tick left blank: "Your claim is also against someone other than the person suing you. Tick this box by hand and attach Form 1A with their details." |

These three reasons are new words, in `formBoxCopy.ts`. The site does not ask for the named party yet: Lane A, Part 3.7.
The proposed answer ids are in `docs/forms/facts-needed.md`, "Whom the person's own claim is against".

## Samples (#749)

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| 10A Defendant's Claim | `docs/forms/samples/10A-T2.pdf` (rebuilt) | 60 | 6: TEST Dana Ruiz; TEST Stoneline Concrete Ltd. (the claim is against "Another person", a company); the 1A tick, unticked | 54: the company's address (4), by hand; first and second name (2), not used for a company; own claim's reasons and amount (2), **missing**; and the rest as before |
| 1A Additional Parties | `1A-T1.pdf` (T1 with TEST Pell Auto Sales Inc. as Defendant No. 2) | 67 | 8: entry 1, Defendant No. 2, TEST Pell Auto Sales Inc. | 59: its address (4), **missing**; entries 2 and 3 (36), no party; and the rest not given |
| Family 8 Application (General) | `family-8-w6.pdf` | 159 | 3: TEST Maya Chen, TEST Daniel Okafor, "Married on" (unticked) | 156: family history, children, claims, by hand; addresses (6), **missing** |
| Family 13 Financial Statement (Support Claims) | `family-13-w6.pdf` | 344 | 3: both names, "My name is" | 341: sworn financial details, never from the story |
| Family 10 Answer | `family-10-m14.pdf` | 86 | 3: TEST Sarah Lindqvist, TEST Robert Lindqvist, "My name is" | 83: claims and history, the person's choice, by hand |
| Family 13.1 Financial Statement (Property and Support Claims) | `family-13.1-m14.pdf` | 327 | 5: both names, "filed by the respondent", "My name is" | 322: sworn financial details |

Only the boxes each form needs use the owner's TEST names. The child's name and birthdate and the m14 dates are not
filled: Family 8 and 13 leave the children and dates "Fill in by hand". The acceptance story texts are unchanged.

---

# Report 7: s. 16 and s. 17 wording (#744), every title link (#745), samples 7A, 8A, 9A, 10A (#746), 11 Dec 2026

- **#744**: the owner-approved s. 16 and s. 17 wording (20C, 20D, 20E, 20P, 20H, 20I, 20L with "(Form 13B)", 20M, 20R)
  in the library, word for word. Merged, `83acc808a97fb47b450cab47ee2171b94483948e`; typecheck-and-build 19m19s.
- **#745**: the index keeps every title link; the forms guide shows at most three quotes. Merged,
  `efc83ebce85bc3c8d4f2d1f2aff3df49da14a712`; typecheck-and-build 20m24s.
- **#746**: samples for 7A, 8A, 9A, 10A. Merged, `9aa1e540f9382503eccb970689df2e0117aee125`; typecheck-and-build 23m21s.

## Title links (#745)

The suite finds every title link itself: 357 pass the three checks (52 Small Claims, 175 Civil, 130 Family). The index
keeps **277** and leaves out **80**, each with its reason in `formRuleIndex.json` `titleLinksLeftOut`:

- **17: the words are only part of another form's longer title in that quote.** Small Claims 20E in r. 8.01 (9) and
  20.08 (15.1) ("notice of garnishment" inside 20Q's title); Civil 74C in r. 74.04 (2), 74.14 (4) (inside 74A's), 74.45 in
  r. 74.18 (11.5) (inside 74.49.4's "reply to notice of objection to accounts"), 74.1C in r. 74.1.03 (2), (3), 74.1.04 (4)
  (inside 74.1A's "application for a small estate certificate"); Family 13B in r. 13 (14.3) (inside 13C's), 15 in r. 15
  (6), (14), (16), (17), (18) ("motion to change" inside 15B's, 15C's or 15D's), 15C in r. 15 (18) (inside 15D's), 29A and
  29B in r. 29 (17) (inside 29H's).
- **59: the rule names another form with the very same title words, so the words do not say which form.** Civil 14A, 14B,
  14D "statement of claim" (r. 14.03, and 14D in r. 4.05.1 (7)); 30A and 30B "affidavit of documents" (r. 30.03 (5),
  76.03 (2), (3)); 63A and 63B "certificate of stay" (r. 63.03); 74.49.2 and 74.49.3 "request for increased costs"
  (r. 74.18 (11.3), (11.4)); Family 29A and 29B "notice of garnishment" (18 subrules of r. 29 each).
- **4: doubted on the read-through (`DOUBTED_TITLE_LINKS`).**
  - Civil 14B in r. 64.03 (12), (18) and 64.04 (9): "statement of claim" is also the title of Forms 14A and 14D; there it
    names the pleading in a foreclosure or sale action, not Form 14B (and r. 64.04 is about sale actions).
  - Civil 14E in r. 14.05 (3): clause (g)'s "a proceeding properly commenced by a notice of application" means any notice
    of application, and r. 14.05 (1) names five forms for one (2.2B, 14E, 14E.1, 68A, 73A).
- **Read and kept** (generic-looking words that the rule ties to its form): Family 14 "notice of motion" in r. 38 (51),
  (52) (r. 38 (50): "The notice of motion (Form 14)"); Family 37 "notice of hearing" in r. 37 (4), (8) and 37.1 (8)
  (r. 37 (3.1) and 37.1 (5) name it as Form 37); Civil 55F "conditions of sale" in r. 55.06 (9) (r. 55.06 (3): "set out
  in Form 55F").

The guide (`formGuide.ts` `shownRules`, `GUIDE_QUOTES` 3) shows the number links first, then title links. Checks:
every link in the index, word for word and whole; each kept title link also passes the two precision rules; each
left-out link has its reason, is absent and is a real title link; every one of the 357 is accounted for; the guide shows
at most three, number links first. Negative controls for each; dropping one title link fails two checks.

## Samples (#746)

| Form | Sample | Boxes | Filled | Blank |
|---|---|---|---|---|
| 7A Plaintiff's Claim | `docs/forms/samples/7A-T1.pdf` (4 pages) | 59 | 14: plaintiff, defendant (with address), reasons (T1's words), amount 4,500.00, ticks | 45: court office and clerk (9); plaintiff's street, postal code, phone, email and the defendant's postal code (5), **missing**; not given (21); interest (4), dates (2), signature (1), under 18 (2), continued (1) |
| 8A Affidavit of Service | `8A-T1.pdf` (4) | 97 | 2: plaintiffs, defendants | 95: the service, sworn by whoever served, never from the story |
| 9A Defence | `9A-T2.pdf` (4) | 66 | 11: plaintiff, defendant, reasons (T2's words), ticks | 55: claim number and office (6); addresses (8), **missing**; dispute or admit (3), **missing** and by hand; payment terms (9); not given (22); and the rest by hand |
| 10A Defendant's Claim | `10A-T2.pdf` (4) | 60 | 6: plaintiff by defendant's claim (TEST Dana Ruiz), defendant by defendant's claim (TEST Grace Whitfield) | 54: own claim's reasons and amount (2), **missing**; addresses (8), **missing**; not given (22); and the rest by hand |

- The sample stories name their people and businesses with TEST (7A and 9A print the person's own words). Rebuilding
  every sample changed no other sample's boxes.
- Read by eye: 7A page 2 (reasons) and 10A page 1.

## For the owner

1. **10A for T2:** the Defendant by Defendant's Claim is the case's other party (decision of 7 Dec 2026, a3), so the
   sample names TEST Grace Whitfield, but T2's story says the claim would be against the subcontractor (Stoneline). The
   record holds no "against whom", so the person changes it by hand. Keep, or leave those boxes blank until the person
   says whom the claim is against?
2. **Samples still to make, and no test story reaches them:** Small Claims 1A (needs a second party on a side) and
   Family 8, 10, 13, 13.1 (T1, T2 and B1 are Small Claims). Proposed: Family from the live-run story pack, w6
   (applicant, never married, child support and parenting: Forms 8 and 13) and m14 (respondent served with a divorce,
   the home and spousal support: Forms 10 and 13.1), and 1A from a two-defendant case. Those stories name no adults, so
   the samples need TEST names from you, as T1 and T2 got on 10 Dec, or they will show the name boxes blank.

## Found, for others (unchanged)

Lane A: no step lists Form 1C; the guide does not show `details` yet (now set for 20 Small Claims forms); the Form 1A
tick; the textFit defect on tiny year boxes (MuPDF only; CI passes).

---

# Report 6: Forms 20H, 20I, 20L, 20M and 20R (#739), the rule index (#740), the s. 15 wording (#741), 11 Dec 2026

- **#735** (the approved wording of 11 Dec as each form's details): merged, `3559b5779768c26c1b1778cf27dae17758a45c35`.
- **#739** (20H, 20I, 20L, 20M, 20R): merged, `0e411457a2edc91f6b2447af6ec368234a78f856`. Checks green: typecheck-and-build
  (runs `test:form-maps`, 23m36s), changes, browser-regression.
- **#740** (rule index: whole provisions, and title links): merged, `ca31be5d5a548ed09b01df18217bb7f4ea197c30`. Checks
  green (typecheck-and-build 23m50s).
- **#741** (s. 15 wording, 1B, 1C, 11.2A, 11.3A, approved word for word): merged, `8b1998052459517fe5878bde3252f300b2ca5afb`. Checks green (typecheck-and-build 19m59s). The library now holds the approved summary and details for 1B (30 words / 100), 1C (29 / 109), 11.2A (37 / 148), 11.3A (31 / 90).

## Boxes filled and blank (#739)

| Form | Sample | Boxes | Filled | Blank, and why |
|---|---|---|---|---|
| 20H Notice of Examination | `docs/forms/samples/20H-T1.pdf` | 27 | 4: creditors, debtors, "The creditor (…) has obtained a judgment against (…)" | 23. Claim number (2), court office (3): not held. Person to be examined and address, judgment date and court, total due and its date (8): by hand. Creditor's address (1): **missing** (T1 has no street). Hearing, clerk's date and signature (9): the court office's |
| 20I Financial Information Form | `docs/forms/samples/20I-T2.pdf` | 61 | 1: the debtor's name beside the signature (never for a company) | 60. Employers, income, expenses, debts, assets (59): by hand, from the debtor's own records, never from the story. Signature (1) |
| 20L Notice of Default of Payment | `docs/forms/samples/20L-T1.pdf` | 19 | 4: plaintiffs/creditors, defendants/debtors, "TO:", "you defaulted in your payment(s) to" | 15. Claim number (2), court office (3): not held. Order or proposal and its date (6): by hand. Date (2): on the day. Signature (1). Name, address and phone of who signs (1): **missing** (no street address) |
| 20M Affidavit of Default of Payment | `docs/forms/samples/20M-T1.pdf` | 81 | 2: plaintiffs/creditors, defendants/debtors (heading only) | 79. Claim number (3), court office (3): not held. Who swears it and the sums (27): by hand (sworn). Default under a proposal or an order (17): by hand if it applies. Swearing blocks (23): on the day. Signatures (6) |
| 20R Notice of Termination of Garnishment | `docs/forms/samples/20R-T1.pdf` | 21 | 6: creditors, debtors, the debtor's name and address, who signs | 15. Claim number (1), court office (3): not held. Garnishment number and date, garnishee, court location (5): by hand. Debtor's second name and other names (2): optional. Date (2): on the day. Signature (1). Address and phone of who signs (1): **missing** |

## Facts added (`docs/forms/facts-needed.md`, section (k))

`examination.person` (20H: who is examined, and where they live or carry on business); `judgment.date`,
`judgment.court` (as in (j)); `judgment.totalDue`, `judgment.totalDueDate` (20H, from Form 20P); `paymentDefault.under`,
`paymentDefault.date` (20L: an order for periodic payment or a proposal in the defence, and its date);
`garnishment.number`, `garnishment.date`, `garnishee`, `garnishment.court` (20R). Never filled by the site: 20M below its
heading, 20I beyond the debtor's name, 20H's hearing and the clerk's part.

## The rule index (#740): what the title links add

The rule: a provision that names a form by its title, in a rule where an earlier subrule names the form's number, is
linked to that form too, quoted whole and checked word for word. Title links fill only the places the number links
leave, so a form still has at most three quotes on the forms guide (the guide was built for three; uncapped it would
be 357 links on 87 forms, Civil 60A alone 30). No number link changed. 79 title links on 56 forms:

- **Small Claims (5):** 14A r. 14.01.1 (3); 20B r. 20.05 (2); 20G r. 20.08 (16); 20H r. 8.01 (11); **20L r. 20.02 (4)**.
- **Civil (52 links, 36 forms):** 2.2G r. 2.2.07 (4); 7B r. 7.03.1 (3), (9); 11A r. 11.02 (2); 18B r. 18.02 (2);
  30C r. 30.04 (2), (3); 34A r. 34.04 (2), (3); 34B r. 34.04 (5), (6); 34D r. 34.07 (3); 38A r. 38.07 (2), (3);
  42A r. 42.01 (2); 49D r. 49.12 (2), (3); 51A r. 51.02 (2); 53A r. 53.04 (2), (3); 55F r. 55.06 (9); 60C r. 60.10 (2);
  60D r. 60.04 (2); 60E r. 60.07 (8.1), (9.1); 60H r. 60.08 (6.1), (6.2); 60I.1 r. 60.08 (15.2); 61E r. 61.07 (1.1), (2);
  63A r. 63.03 (5), (5.1); 63B r. 63.03 (5.2); 64A r. 64.03 (7); 64E r. 64.03 (15), (16); 64L r. 64.04 (11);
  74.45 r. 74.18 (8.2); 74.46.1 r. 74.18 (9), (11.1); 74.49.4 r. 74.18 (11.7); 74.1C r. 74.1.03 (2);
  74.1F r. 74.1.05 (2), (3); 75.1 r. 75.03 (2), (3); 75.3 r. 75.03 (5); 75.4 r. 75.03 (6); 75.10 r. 75.07 (4);
  75.13 r. 75.08 (3), (4); 76C r. 76.09 (3).
- **Family (22 links, 15 forms):** 4 r. 4 (11); 17E r. 17 (21); 22 r. 22 (3), (4); 28 r. 5 (7.1); 29A r. 29 (2), (3);
  29B r. 29 (2), (3); 29D r. 29 (15), (16); 30 r. 30 (2), (5); 32.1 r. 32.1 (3); 34J r. 34 (12), (13); 37 r. 37 (4);
  37C r. 37 (14); 38 r. 38 (6), (7); 43 r. 43 (8); 43C r. 43 (19).

`test:form-explanations` checks each title link: the quote contains the form's title words, does not name the form's
number, and an earlier provision of the same rule names the number; a negative control for each, and a check that 20L
has r. 20.02 (4). With the index, 20L's details keep "(Form 13B)" and pass.

## Wording waiting for the owner: s. 17 (20H, 20I, 20L, 20M, 20R), in full, with each rule quoted whole

Each draft is checked as `test:form-explanations` checks it: summary at most 50 words, details at most 150, every number
in the form's rule quotes (with the merged index), no "you" or advice word. No costs consequences. Rules are quoted
whole from `docs/sources/corpus/oreg-258-98-small-claims-rules.txt` (O. Reg. 258/98).

### 20H, Notice of Examination

- **Summary (32 words):** "Issued by the clerk, at the creditor's request, when there is default under an order for the
  payment or recovery of money, directed to the debtor or another person to be examined."
- **Details (150 words):** "Issued by the clerk, at the creditor's request, when there is default under an order for the
  payment or recovery of money, directed to the debtor or another person to be examined. The request is accompanied by
  an affidavit for enforcement request (Form 20P) and, if the order was made in another territorial jurisdiction, a
  certificate of judgment (Form 20A). The creditor serves it on the debtor or person to be examined personally or by an
  alternative to personal service, together with a blank financial information form (Form 20I) if the person to be
  examined is the debtor and the debtor is an individual. The person served must be prepared to answer questions about
  matters such as the reason for nonpayment, the debtor's income and property, and the debts owed to and by the debtor.
  An officer or director of a corporate debtor may be examined on the debtor's behalf."
- **Rules:**
  - r. 20.10 (1): "If there is default under an order for the payment or recovery of money, the clerk of a court in the
    territorial division in which the debtor or other person to be examined resides or carries on business shall, at
    the creditor's request, issue a notice of examination (Form 20H) directed to the debtor or other person."
  - r. 20.10 (2): "The creditor's request shall be accompanied by, (a) an affidavit for enforcement request (Form 20P)
    setting out, (i) the date of the order and the amount awarded, (ii) the territorial division in which the order was
    made, (iii) the rate of postjudgment interest payable, (iv) the total amount of any payments received since the
    order was granted, and (v) the amount owing, including postjudgment interest; and (b) a certificate of judgment
    (Form 20A), if the order was made in another territorial jurisdiction."
  - r. 8.01 (10): "A notice of examination (Form 20H) shall be served by the creditor on the debtor or person to be
    examined personally as provided in rule 8.02 or by an alternative to personal service as provided in rule 8.03."
  - r. 8.01 (11): "If the person to be examined is the debtor and the debtor is an individual, the creditor shall serve
    the notice of examination on the debtor together with a blank financial information form (Form 20I)."
  - r. 20.10 (4): "The debtor, any other persons to be examined and any witnesses whose evidence the court considers
    necessary may be examined in relation to, (a) the reason for nonpayment; (b) the debtor's income and property; (c)
    the debts owed to and by the debtor; (d) the disposal the debtor has made of any property either before or after
    the order was made; (e) the debtor's present, past and future means to satisfy the order; (f) whether the debtor
    intends to obey the order or has any reason for not doing so; and (g) any other matter pertinent to the enforcement
    of the order."
  - r. 20.10 (4.1): "A person who is served with a notice of examination shall, (a) inform himself or herself about the
    matters mentioned in subrule (4) and be prepared to answer questions about them; and (b) in the case of an
    examination of a debtor who is an individual, complete a financial information form (Form 20I) and, (i) serve it on
    the creditor requesting the examination, but not file it with the court, and (ii) provide a copy of it to the judge
    presiding at the examination hearing."
  - r. 20.10 (5): "An officer or director of a corporate debtor, or, in the case of a debtor that is a partnership or
    sole proprietorship, the sole proprietor or any partner, may be examined on the debtor's behalf in relation to the
    matters set out in subrule (4)."
- **Note for the checker:** the details say "an officer or director of a corporate debtor" and leave out r. 20.10 (5)'s
  partnership and sole proprietorship words, for the 150-word limit.

### 20I, Financial Information Form

- **Summary (30 words):** "A financial information form that a debtor who is an individual completes for an examination,
  serving it on the creditor requesting the examination but not filing it with the court."
- **Details (120 words):** "A financial information form that a debtor who is an individual completes for an examination,
  serving it on the creditor requesting the examination but not filing it with the court. The debtor also provides a
  copy of it to the judge presiding at the examination hearing, and brings to the hearing the documents necessary to
  support the information in it. The creditor serves a blank copy on the debtor together with the notice of
  examination (Form 20H). The clerk also serves it on a defendant who is an individual together with the notice of a
  terms of payment hearing; the defendant completes it and serves it on the creditor before the hearing, but does not
  file it with the court."
- **Rules:**
  - r. 20.10 (4.1): as quoted for 20H.
  - r. 20.10 (4.2): "A debtor required under clause (4.1) (b) to complete a financial information form (Form 20I) shall
    bring such documents to the examination hearing as are necessary to support the information that he or she
    provides in the financial information form."
  - r. 8.01 (11): as quoted for 20H.
  - r. 9.03 (3): "The plaintiff may dispute the proposal within 20 days after service of the defence by filing with the
    clerk and serving on the defendant a request to clerk (Form 9B) for a terms of payment hearing before a referee or
    other person appointed by the court."
  - r. 9.03 (4.2): "The clerk shall serve a financial information form (Form 20I) on the defendant, together with the
    notice of hearing, if the defendant is an individual."
  - r. 9.03 (4.3): "Where a defendant receives a financial information form under subrule (4.2), he or she shall
    complete it and serve it on the creditor before the hearing, but shall not file it with the court."

### 20L, Notice of Default of Payment

- **Summary (46 words):** "Served on the debtor by the creditor when the debtor fails to make payments under an order for
  periodic payment, or on the defendant by the plaintiff when the defendant fails to make payment in accordance with a
  proposal of terms of payment in the defence."
- **Details (147 words):** "Served on the debtor by the creditor when the debtor fails to make payments under an order for
  periodic payment, or on the defendant by the plaintiff when the defendant fails to make payment in accordance with a
  proposal of terms of payment in the defence. For an order for periodic payment, the creditor files a copy of it
  together with an affidavit of default of payment (Form 20M), and the order terminates on the day that is 15 days
  after the debtor is served, unless a consent (Form 13B) in which the creditor waives the default is filed within the
  15-day period. For a proposal the plaintiff did not dispute, the clerk signs judgment for the unpaid balance of the
  undisputed amount once the plaintiff files an affidavit of default of payment swearing, among other things, that 15
  days have passed since the notice was served."
- **Rules:**
  - r. 20.02 (3): "The creditor may serve the debtor with a notice of default of payment (Form 20L) in accordance with
    subrule 8.01 (14) and file a copy of it, together with an affidavit of default of payment (Form 20M), if the debtor
    fails to make payments under an order for periodic payment."
  - r. 20.02 (4) (linked to 20L by its title, #740): "An order for periodic payment terminates on the day that is 15 days
    after the creditor serves the debtor with the notice of default of payment, unless a consent (Form 13B) in which the
    creditor waives the default is filed within the 15-day period."
  - r. 9.03 (2): "If the plaintiff does not dispute the proposal within the 20-day period referred to in subrule (3), (a)
    the defendant shall make payment in accordance with the proposal as if it were a court order; (b) the plaintiff may
    serve a notice of default of payment (Form 20L) on the defendant if the defendant fails to make payment in
    accordance with the proposal; and (c) the clerk shall sign judgment for the unpaid balance of the undisputed amount
    on the filing of an affidavit of default of payment (Form 20M) by the plaintiff swearing, (i) that the defendant
    failed to make payment in accordance with the proposal, (ii) to the amount paid by the defendant and the unpaid
    balance, and (iii) that 15 days have passed since the defendant was served with a notice of default of payment."

### 20M, Affidavit of Default of Payment

- **Summary (37 words):** "A sworn affidavit of default of payment, filed by a plaintiff or creditor when payments are not
  made in accordance with a proposal of terms of payment in the defence, or under an order for periodic payment."
- **Details (132 words):** "A sworn affidavit of default of payment, filed by a plaintiff or creditor when payments are not
  made in accordance with a proposal of terms of payment in the defence, or under an order for periodic payment. For a
  proposal the plaintiff did not dispute, the clerk signs judgment for the unpaid balance of the undisputed amount on
  its filing, with the plaintiff swearing that the defendant failed to make payment in accordance with the proposal, to
  the amount paid by the defendant and the unpaid balance, and that 15 days have passed since the defendant was served
  with a notice of default of payment (Form 20L). For an order for periodic payment, the creditor files it together
  with a copy of the notice of default of payment served on the debtor."
- **Rules:** r. 9.03 (2) and r. 20.02 (3), as quoted for 20L.

### 20R, Notice of Termination of Garnishment

- **Summary (26 words):** "Served by the creditor on the garnishee and on the clerk immediately once the amount owing under
  an order that is enforced by garnishment is paid."
- **Details (73 words):** "Served by the creditor on the garnishee and on the clerk immediately once the amount owing under an
  order that is enforced by garnishment is paid. It names the garnishee, the court location whose clerk receives it,
  the date of the notice of garnishment or notice of renewal of garnishment being ended, and the debtor, and tells the
  garnishee that the garnishment is terminated and not to make any further payments under it."
- **Rules:**
  - r. 20.08 (20.2): "Once the amount owing under an order that is enforced by garnishment is paid, the creditor shall
    immediately serve a notice of termination of garnishment (Form 20R) on the garnishee and on the clerk."
  - Form 20R (RSCC-20R-E (2019/05), `docs/sources/forms/rscc-20r-e-0519.pdf`), its printed words: "TO (Name of
    garnishee) AND TO the clerk of the (Name of court location) Small Claims Court: The Notice of Garnishment/Notice of
    Renewal of Garnishment dated … served on you with respect to the debt of (the debtor) is terminated and you are not
    to make any further payments under it."
- **Note for the checker:** the second sentence of the details comes from the form's printed words, not a rule.

## Samples

`docs/forms/samples/20H-T1.pdf` (3 pages; page 3 is the court's instructions), `20I-T2.pdf` (2), `20L-T1.pdf` (2),
`20M-T1.pdf` (3), `20R-T1.pdf` (1), each with a PNG per page and a row in `docs/forms/samples/INDEX.md`. TEST names only.

## Found, for others

- Lane A (repeated): no step lists Form 1C; the forms guide does not show the `details` field yet (now set for 1B, 1C,
  11.2A, 11.3A and the seven of #735); the Form 1A tick; the textFit defect on tiny year boxes ("œuvre" with MuPDF,
  15A, 18A, 20C, 20D, 20E, 20H, 20L; CI runs without MuPDF and passes).

---

# Report 5: Forms 1B, 1C, 11.2A and 11.3A (PR #736, merged 11 Dec 2026)

- **Forms:** Small Claims 1B (Request to Change Attendance Method), 1C (Objection to Request to Change Attendance
  Method), 11.2A (Request for Clerk's Order on Consent), 11.3A (Notice of Discontinued Claim).
- **PR:** #736, merge commit `23b6006cc922044249291c005ade67d816a42e8a`. Every check green: typecheck-and-build (which
  runs `test:form-maps`, 23m16s), changes, browser-regression, Vercel.

## Boxes filled and blank (sample counts)

| Form | Sample | Boxes | Filled | Blank, and why |
|---|---|---|---|---|
| 1B | `docs/forms/samples/1B-T1.pdf` | 38 | 4: plaintiffs, defendants, "My name is", "I am a" (plaintiff) | 34. Claim number (2) and court office (4): not held. Hearing type and date (3), reasons (1): by hand. Methods asked for and consent (17): by hand if it applies. Date (2): on the day. Signature (1). The judge's disposition (4): the court office's |
| 1C | `docs/forms/samples/1C-T2.pdf` | 20 | 4: plaintiffs, defendants, "My name is", "I am a" (defendant) | 16. Claim number (1) and court office (3): not held. Hearing (3), the Form 1B objected to (5), reasons (1): by hand. Date (2): on the day. Signature (1) |
| 11.2A | `docs/forms/samples/11.2A-T2.pdf` | 133 | 7, and 2 Form 1A ticks left unticked: Plaintiff No. 1, Defendant No. 1, "This request is filed by" | 124. Claim number (4) and court office (3): not held. Parties' other details (30): 6 **missing** (T2 gives no street addresses), 24 optional. Statements, order ticks, consenting parties and witnesses (25): by hand. Each order's details (40): by hand if it applies. Dates (8): on the day. Signatures (8). The clerk's disposition (6) |
| 11.3A | `docs/forms/samples/11.3A-T1.pdf` | 24 | 3: plaintiffs, defendants, the name at the foot | 21. Claim number (1) and court office (3): not held. Defendants discontinued against and the tick (13): by hand (the plaintiff's decision, even with one defendant). Date (2): on the day. Signature (1). Address and phone at the foot (1): **missing**, T1 gives no street address |

## Facts added to `docs/forms/facts-needed.md` (section (i))

`hearing.type`, `hearing.date`, `attendance.request`, `attendance.consented`, `attendance.objectedTo`,
`consentOrder.relief`, `consentOrder.statements`, `discontinued.defendants`. The reasons on 1B and 1C
(`attendance.reasons`, `attendance.objectionReasons`) are the person's own words and are never suggested from the story.

## Wording waiting for the owner (`docs/forms/wording-needed.md` s. 15)

#### 1B, Request to Change Attendance Method: incomplete (the telephone limit, the objection, what the court may do)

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

#### 1C, Objection to Request to Change Attendance Method: incomplete (what the court considers)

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

#### 11.2A, Request for Clerk's Order on Consent: incomplete (the full list of relief, and what the request states)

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
- **One thing to decide:** `test:form-explanations` checks every number against the rule index's quote for the form,
  and the index quotes r. 11.2.01 (1) only up to "1." (`formRuleIndex.json`, built by
  `scripts/forms/buildFormRuleIndex.ts`). So "30" and "11.1", both in the rule, would fail the check as the index
  stands. Either the index quotes the whole of r. 11.2.01 (1) (outside Lane B's area), or the details leave out the
  30-day condition and the rule number. Say which.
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

#### 11.3A, Notice of Discontinued Claim: incomplete (a person under disability, and a later action)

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

The reasons beside the blank boxes: no new words (every one reuses `FORM_BOX_WHY`).

## Samples

`docs/forms/samples/1B-T1.pdf`, `1C-T2.pdf`, `11.2A-T2.pdf`, `11.3A-T1.pdf`, with PNGs and summaries, listed in
`docs/forms/samples/INDEX.md`.

## Found, for others

- **Lane A:** no step lists Form 1C, so it is offered nowhere yet (the sample uses T2, objecting to the other side's 1B).
- **Lane A:** the `details` field (#735) is not yet shown on the forms guide.
- **Lane A:** the "listed on attached Form 1A" tick on 9A, 15A and 11.2A points to a Form 1A that only the 7A card gives.

---

# Report 2: Forms 13A, 15A and 15B (PR #729, merged 11 Dec 2026)

- **Forms:** Small Claims 13A (List of Proposed Witnesses), 15A (Notice of Motion and Supporting Affidavit), 15B
  (Affidavit).
- **PR:** #729, merge commit `781f288078ac0504fe7d7fdc06e8fc310cccffcb`. Every check green (typecheck-and-build, which
  runs `test:form-maps`, browser-regression, Vercel).

## Boxes filled and blank (sample counts)

| Form | Sample | Boxes | Filled | Blank, and why |
|---|---|---|---|---|
| 13A | `docs/forms/samples/13A-T2.pdf` | 40 | 3: plaintiffs, defendants, "My name is" | 37. Claim number (2) and court office (3): not held. 28 witness and other-person boxes: by hand, needing `witnesses[]` and `personsWithKnowledge[]`. Date (2): on the day. Signature (1): by hand. Foot name and address (1): **missing**, because T2 gives no street address |
| 15A | `docs/forms/samples/15A-T1.pdf` | 108 | 11: Plaintiff No. 1 and Defendant No. 1, and both Form 1A ticks (unticked) | 97. Claim number (5) and court office (3): not held. Street and postal codes: missing. Phone, email, representatives, second names: not given. Hearing (3), attending (6), which part (2), order (16): by hand. Deponent (4) and affidavit (2): by hand, sworn, never from the story. Attachments (2). Jurat (21): on the day. Signatures (6): by hand |
| 15B | `docs/forms/samples/15B-T2.pdf` | 42 | 2: plaintiffs, defendants | 40. Claim number (3) and court office (3): not held. Who swears (4), why (1), facts (2): by hand, sworn. Jurat (21): on the day. Signatures (6): by hand |

## Facts added to `docs/forms/facts-needed.md` (section (f))

`witnesses[]`, `personsWithKnowledge[]`, `motion.hearing`, `motion.attending`, `motion.kind` / `motion.order`,
`affidavit.deponent`, `affidavit.purpose`. Each is asked in the form's own words, with "I'm not sure" offered where it
applies. The affidavit's facts are never collected: they are sworn evidence.

## Wording waiting for the owner (`docs/forms/wording-needed.md` s. 12)

**13A, draft:** "A list of the witnesses a party plans to call and of other people who know about the matters in
dispute. The clerk sends a blank one to each party with the notice of settlement conference. Each party serves it on
every other party and files it with the court at least 14 days before the date of the settlement conference."

- r. 13.01 (2): "The clerk shall fix a time, date and place for the settlement conference and serve a notice of
  settlement conference, together with a list of proposed witnesses (Form 13A), on the parties."
- r. 13.03 (2): "At least 14 days before the date of the settlement conference, each party shall serve on every other
  party and file with the court, ... (b) a list of proposed witnesses (Form 13A) and of other persons with knowledge of
  the matters in dispute in the action."
- The form's own page 2: "EACH PARTY MUST SERVE THIS LIST on all other parties and file it with the court at least
  fourteen (14) days before the settlement conference [R. 13.03(2)(b)]."

**15A, draft:** "The form used to bring a motion, combining the notice of motion and a supporting affidavit (sworn
statement). The party bringing the motion gets a hearing date from the clerk before serving it. It is served on every
party who has filed a claim and on any defendant who has not been noted in default at least seven days before the
hearing date, and filed, with proof of service, at least three days before the hearing date. A motion made after
judgment has been signed is served on all parties, including those noted in default. A plaintiff may also use it to
ask for a motion in writing for an assessment of damages."

- r. 15.01 (1): "A motion shall be made by a notice of motion and supporting affidavit (Form 15A)."
- r. 15.01 (2): "The moving party shall obtain a hearing date from the clerk before serving the notice of motion and
  supporting affidavit under subrule (3)."
- r. 15.01 (3): "The notice of motion and supporting affidavit, (a) shall be served on every party who has filed a
  claim and any defendant who has not been noted in default, at least seven days before the hearing date; and (b) shall
  be filed, with proof of service, at least three days before the hearing date."
- r. 15.01 (6): "A motion that is made after judgment has been signed shall be served on all parties, including those
  who have been noted in default."
- r. 11.03 (2) (a): "file a notice of motion and supporting affidavit (Form 15A) requesting a motion in writing for an
  assessment of damages".

**15B:** checked against r. 1.06 (5) and r. 15.01 (4). No change proposed.

## Samples

`docs/forms/samples/13A-T2.pdf`, `15A-T1.pdf`, `15B-T2.pdf`, with PNGs and summaries, listed in
`docs/forms/samples/INDEX.md`.

## Found, for others

- With MuPDF set, the French check fails on 15A's "Year (yy)" ("œuvre" read back as "œuvr"), and on 18A in #730. The
  map fills neither box. This is for the owner of `textFit.ts` (`facts-needed.md`).
- On 9A and 15A, the "listed on attached Form 1A" tick points to a Form 1A that only the 7A card gives
  (`FilledForm7A.tsx:16`). This is for the owner of the screens.

---


# Report 1: every Small Claims form in the catalogue (10 Dec 2026)

**Read from `main` at ffa5dc85.** Nothing was built for this report.

**Where each part comes from.**

- **The catalogue:** `src/lib/content-library/forms/officialFormLinks.json`, the ontariocourtforms.on.ca list fetched
  2026-10-04. It holds 52 entries marked small-claims. Six of them (74.1A to 74.1F) are Civil small-estate forms that the
  title filter caught, so **46 Small Claims forms**.
- **The rule for each form:** `formRuleIndex.json`, which quotes `docs/sources/corpus/oreg-258-98-small-claims-rules.txt`
  (O. Reg. 258/98).
- **Who fills each form in:** the ontario.ca Small Claims guides saved in `docs/sources/corpus/guide-*.txt`, quoted with
  the file and line.
- **The steps, sides and deadlines:** `STEP_PRACTICAL` (`src/lib/content-library/nextStepPractical.ts`, what
  `practicalFor` reads) and `CASE_STAGES` (`src/lib/case-system/stage-map/stageMap.ts`), read by importing them.

**Counts.** (a) the person fills it in: **29**, five of them already mapped (7A, 8A, 1A, 9A, 10A). (b) the court, the
clerk or someone who is not a party fills it in: **4**. (c) rarely used by people who represent themselves: **13**.

## (a) The person fills it in (29)

"Map" says whether a form map exists. "Steps" are the next-step table's steps that list the form, with the step's
side. "Deadline" is the step map's own deadline for that step; "none" means the step map gives none for this form.

| Form | Name | Map | Steps (side) | Rule (quoted) | Deadline (step map) | Files / serves |
|---|---|---|---|---|---|---|
| 1A | Additional Parties | yes | no step of its own; comes with 7A (`FILED_BY` "with-7A") | r. 1.06 (3): "the remaining parties shall be listed in Form 1A, which shall be appended to the form immediately following the first page." | none of its own (the form it is attached to) | with the form it is attached to |
| 1B | Request to Change Attendance Method | no | plaintiff:awaiting-settlement-conference (plaintiff) | r. 1.07 (4): "by serving on every other party and filing, with proof of service, a request in Form 1B setting out the party's reasons at least 30 days before the hearing date." | **none** (see gap G3) | the party asking; serves every other party; files with proof of service |
| 1C | Objection to Request to Change Attendance Method | no | **no step** (gap G3) | r. 1.07 (5): "by serving on every other party and filing, with proof of service, an objection in Form 1C no later than seven days after being served with the request." | none | the party objecting; serves every other party; files with proof of service |
| 7A | Plaintiff's Claim | yes | before-filing:deciding-whether-to-sue, before-filing:notice-deadline-missed, before-filing:claim-exceeds-small-claims-limit, plaintiff:claim-drafted-not-filed (plaintiff) | r. 7.01 (1): "An action shall be commenced by filing a plaintiff's claim (Form 7A) with the clerk, together with a copy of the claim for each defendant." r. 8.01 (1): "shall be served personally as provided in rule 8.02 or by an alternative to personal service as provided in rule 8.03." | deadline:basic-limitation (2 years, Limitations Act s. 4); deadline:serve-claim-six-months (6 months after issue, r. 8.01 (2)) | plaintiff files; plaintiff serves |
| 8A | Affidavit of Service | yes | plaintiff:claim-issued-not-served, plaintiff:service-attempted-failed, plaintiff:served-awaiting-defence (plaintiff) | r. 8.09.1 (2): "Service of a document may be proved by an affidavit of service (Form 8A) of the person who served it." | none of its own | sworn by the person who served; filed with the document it proves (gap G1) |
| 9A | Defence | yes | defendant:served-defence-period-running, defendant:defence-period-expired-not-yet-noted, defendant:admitted-and-proposed-terms (defendant); plaintiff:served-with-defendants-claim (plaintiff); both:filed-in-wrong-place (responding side only) | r. 9.01: "within 20 days of being served with the claim, (a) serve on every other party a defence (Form 9A); and (b) file the defence, with proof of service, with the clerk." r. 10.03: the same "within 20 days after service of the defendant's claim". | deadline:defence-20-days; deadline:sc-defence-with-proposal-20-days; deadline:defence-to-defendants-claim-20-days (all 20 days) | defendant (or plaintiff answering a defendant's claim) serves every other party, then files with proof of service |
| 9B | Request to Clerk | no | plaintiff:served-awaiting-defence, plaintiff:defence-period-expired-no-defence, plaintiff:defendant-noted-in-default, plaintiff:assessment-of-damages-needed, plaintiff:settlement-conference-held, plaintiff:defendant-proposed-terms (plaintiff) | r. 11.01 (1) (a): "a request to note the defendant in default, which may be made in Form 9B"; r. 11.03 (2) (b): "file a request for an assessment hearing, which may be in Form 9B"; r. 9.03 (3): "within 20 days after service of the defence by filing with the clerk and serving on the defendant a request to clerk (Form 9B) for a terms of payment hearing"; r. 16.01 (1) (b): "a party has filed a request to the clerk (Form 9B) to fix a date for trial and has paid the required fee" (gap G9) | deadline:sc-dispute-proposal-20-days (terms of payment hearing only) | plaintiff files with the clerk; served on the defendant only for a terms of payment hearing |
| 10A | Defendant's Claim | yes | defendant:considering-defendants-claim (defendant) | r. 10.01 (2): "shall be in Form 10A and may be issued, (a) within 20 days after the day on which the defence is filed; or (b) after the time described in clause (a) but before trial or default judgment, with leave of the court." r. 8.01 (1) (served like 7A) | deadline:issue-defendants-claim-20-days (20 days after the defence is filed) | defendant files; serves personally or by an alternative |
| 11A | Affidavit for Jurisdiction | no | plaintiff:defence-period-expired-no-defence (plaintiff) | r. 11.01 (3): "the clerk shall not note any defendant in default until it is proved by an affidavit for jurisdiction (Form 11A) filed with the clerk, or by evidence presented before a judge, that the action was properly brought in that territorial division." | none | plaintiff files with the clerk; the rule names no service |
| 11B | Default Judgment | no | plaintiff:defence-period-expired-no-defence, plaintiff:defendant-noted-in-default (plaintiff) | r. 11.02 (1): "the clerk may sign default judgment (Form 11B) in respect of the claim or any part of the claim to which the default applies that is for a debt or liquidated demand in money, including interest if claimed." Guide (`guide-making-a-claim.txt:221`): "you can fill out a Default Judgment [Form 11B] and file it with the clerk". | none | plaintiff fills and files; the clerk signs; r. 8.01 (4): "shall be served by the clerk on all parties named in the claim by mail or by email." |
| 11.2A | Request for Clerk's Order on Consent | no | plaintiff:action-dismissed-for-delay (plaintiff); defendant:noted-in-default, defendant:default-judgment-against-me, defendant:judgment-against-me (defendant) | r. 11.2.01 (1): "The clerk shall, on the filing of a request for clerk's order on consent (Form 11.2A), make an order granting the relief sought, including costs, if the following conditions are satisfied". Guide (`guide-making-a-claim.txt:247`): "signed by all of the parties". | none of its own | filed by a party, signed by all parties; if refused, the clerk serves it (r. 11.2.01 (3)) |
| 11.3A | Notice of Discontinued Claim | no | plaintiff:wants-to-discontinue (plaintiff) | r. 11.3.01 (1): "(a) serving a notice of discontinued claim (Form 11.3A) on all defendants who were served with the claim; and (b) filing the notice with proof of service." | none (the rule sets none) | plaintiff serves all defendants served with the claim; files with proof of service |
| 13A | List of Proposed Witnesses | no | plaintiff:defence-filed, plaintiff:awaiting-settlement-conference (plaintiff); defendant:defence-filed, defendant:awaiting-settlement-conference (defendant); both:missed-settlement-conference (both) | r. 13.03 (2): "At least 14 days before the date of the settlement conference, each party shall serve on every other party and file with the court, ... (b) a list of proposed witnesses (Form 13A) and of other persons with knowledge of the matters in dispute in the action." r. 13.01 (2): the clerk serves a blank 13A with the notice of settlement conference. | deadline:settlement-conference-disclosure-14-days (14 days before the conference) | each party serves every other party and files |
| 14A | Offer to Settle | no | both:offer-to-settle (both) | r. 14.01.1 (2): "An offer to settle may be in Form 14A" | deadline:sc-offer-7-days-before-trial (7 days before trial, r. 14.02 (2), for the costs consequences) | the party offering serves it; not filed (step `files: false`) |
| 14B | Acceptance of Offer to Settle | no | both:offer-to-settle (both) | r. 14.01.1 (2): "an acceptance of an offer to settle may be in Form 14B" | the step's 7-day deadline is the offer's, not the acceptance's | the party accepting serves it |
| 14C | Notice of Withdrawal of Offer to Settle | no | both:offer-to-settle (both) | r. 14.01.1 (2): "a notice of withdrawal of an offer to settle may be in Form 14C." | none of its own | the party withdrawing serves it |
| 14D | Terms of Settlement | no | plaintiff:settlement-conference-held (plaintiff) | r. 14.01.1 (3): "The terms of an accepted offer to settle may be set out in terms of settlement (Form 14D)." | none | signed by the parties; guide (`guide-getting-ready-for-court.txt:140`): "file it with the court" (gap G6) |
| 15A | Notice of Motion and Supporting Affidavit | no | 12 steps: plaintiff:service-attempted-failed, plaintiff:six-month-service-window-expired, plaintiff:defendant-noted-in-default, plaintiff:assessment-of-damages-needed, plaintiff:action-dismissed-for-delay (plaintiff); defendant:noted-in-default, defendant:default-judgment-against-me, defendant:judgment-against-me, defendant:judgment-being-enforced (defendant); both:missed-trial, both:filed-in-wrong-place, both:bringing-a-motion, both:motion-to-strike-out (both) | r. 15.01 (1): "A motion shall be made by a notice of motion and supporting affidavit (Form 15A)." r. 11.03 (2) (a): a motion in writing for an assessment of damages. | deadline:sc-motion-serve-7-days and deadline:sc-motion-file-3-days (r. 15.01 (3)), on both:bringing-a-motion and both:motion-to-strike-out only (gap G4) | the moving party serves and files with proof of service |
| 15B | Affidavit | no | both:responding-to-a-motion, both:missed-trial (both) | r. 15.01 (4): "A party who prepares an affidavit (Form 15B) in response to the moving party's notice of motion and supporting affidavit shall serve it on every party who has filed a claim or defence and file it, with proof of service, at least two days before the hearing date." r. 1.06 (5): the general affidavit "unless another form is specified." | deadline:sc-motion-response-2-days (2 days before the hearing) | the responding party serves and files with proof of service; sworn by the person making it |
| 18A | Summons to Witness | no | plaintiff:trial-date-set (plaintiff); defendant:trial-date-set (defendant) | r. 18.03 (1): "may serve the person with a summons to witness (Form 18A) requiring him or her to attend the trial". r. 8.01 (7): "shall be served personally by the party who requires the presence of the witness, or by the party's representative, at least 10 days before the trial date; at the time of service, attendance money ... shall be paid or tendered to the witness." | deadline:trial-summons-10-days (10 days before trial) | the party needing the witness serves it personally; guide (`guide-getting-ready-for-court.txt:243`): "You can fill out and file a Summons to Witness [Form 18A]" |
| 20C | Writ of Seizure and Sale of Personal Property | no | plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid (plaintiff) | r. 20.06 (1): "the clerk shall, at the creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing, issue to a bailiff a writ of seizure and sale of personal property (Form 20C)". Guide (`guide-after-judgment.txt:268`): "You fill out a Writ of Seizure and Sale of Personal Property [Form 20C]". | deadline:sc-enforce-six-years-leave (6 years, r. 20.08 (2.1)) | creditor fills; the clerk issues it to a bailiff |
| 20D | Writ of Seizure and Sale of Land | no | same two plaintiff steps | r. 20.07 (1): "the clerk shall at the creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing, issue to the sheriff specified by the creditor a writ of seizure and sale of land (Form 20D)." Guide (`guide-after-judgment.txt:309`): "You fill out a Writ of Seizure and Sale of Land [Form 20D]". | the same 6-year deadline | creditor fills; the clerk issues it to the sheriff |
| 20E | Notice of Garnishment | no | same two plaintiff steps | r. 20.08 (4): "the clerk shall issue a notice of garnishment (Form 20E) naming as garnishee the person named in the affidavit." r. 8.01 (8): served by the creditor on the debtor (with Form 20P) and on the garnishee (with Form 20F). Guide (`guide-after-judgment.txt:204`): "You fill out a Notice of Garnishment [Form 20E]". | the same 6-year deadline | creditor fills and serves; the clerk issues |
| 20H | Notice of Examination | no | plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid, plaintiff:debtor-examination (plaintiff) | r. 20.10 (1): "shall, at the creditor's request, issue a notice of examination (Form 20H) directed to the debtor or other person." r. 8.01 (10): "shall be served by the creditor on the debtor or person to be examined personally ... or by an alternative to personal service". Guide (`guide-after-judgment.txt:114`): "You fill out a Notice of Examination [Form 20H]". | the 6-year deadline on two steps; none on plaintiff:debtor-examination | creditor fills and serves; the clerk issues |
| 20I | Financial Information Form | no | plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid (plaintiff: serves it blank); defendant:judgment-against-me (defendant: fills it) | r. 20.10 (4.1) (b): the debtor who is an individual shall "complete a financial information form (Form 20I) and, (i) serve it on the creditor requesting the examination, but not file it with the court, and (ii) provide a copy of it to the judge". r. 8.01 (11): the creditor serves it blank with the notice. | none | the debtor fills it and serves it on the creditor; not filed (gap G7) |
| 20L | Notice of Default of Payment | no | plaintiff:defence-filed (plaintiff) (gap G2) | r. 9.03 (2) (b): "the plaintiff may serve a notice of default of payment (Form 20L) on the defendant if the defendant fails to make payment in accordance with the proposal". r. 20.02 (3): the same under an order for periodic payment. | none | plaintiff (creditor) serves it; files a copy with 20M under r. 20.02 (3) |
| 20M | Affidavit of Default of Payment | no | plaintiff:defence-filed (plaintiff) (gap G2) | r. 9.03 (2) (c): "the clerk shall sign judgment for the unpaid balance of the undisputed amount on the filing of an affidavit of default of payment (Form 20M) by the plaintiff swearing, ... (iii) that 15 days have passed since the defendant was served with a" notice of default. | none (the rule's 15 days are not in the step map) | plaintiff swears and files |
| 20P | Affidavit for Enforcement Request | no | plaintiff:default-judgment-signed, plaintiff:judgment-in-my-favour-unpaid, plaintiff:debtor-examination (plaintiff) | r. 20.04 (1), 20.06 (1), 20.07 (1): each enforcement request is "supported by an affidavit for enforcement request (Form 20P) stating the amount still owing". r. 8.01 (8) (a): served "together with a sworn affidavit for enforcement request (Form 20P), on the debtor" with a notice of garnishment. Guide (`guide-after-judgment.txt:115`): "You fill out an Affidavit for Enforcement Request [Form 20P]". | the 6-year deadline on two steps | creditor swears and files; served on the debtor with a notice of garnishment |
| 20R | Notice of Termination of Garnishment | no | plaintiff:judgment-in-my-favour-unpaid (plaintiff) | r. 20.08 (20.2): "Once the amount owing under an order that is enforced by garnishment is paid, the creditor shall immediately serve a notice of termination of garnishment (Form 20R) on the garnishee and on the clerk." | none ("immediately" is in the rule, not the step map) | creditor serves on the garnishee and the clerk |

## (b) The court, the clerk, or someone who is not a party fills it in (4)

| Form | Name | Who | Rule (quoted) |
|---|---|---|---|
| 18B | Warrant for Arrest of Defaulting Witness | the trial judge | r. 18.03 (6): "the trial judge may, by warrant (Form 18B) directed to all police officers in Ontario, cause the witness to be apprehended" |
| 20J | Warrant of Committal | the clerk | r. 20.11 (8) (b): "the clerk shall issue a warrant of committal (Form 20J)" |
| 20F | Garnishee's Statement | the garnishee (for example an employer), not a party | r. 20.08 (11): "A garnishee referred to in subrule (12) shall, within 10 days after service of the notice of garnishment, file with the court a statement (Form 20F)". The creditor only serves it blank (r. 8.01 (8) (b)). |
| 20A | Certificate of Judgment | the clerk issues it; **who completes it is unconfirmed** | r. 20.04 (1): "the clerk shall, at the creditor's request, supported by an affidavit for enforcement request (Form 20P) stating the amount still owing, issue a certificate of judgment (Form 20A)". The saved guide (`guide-after-judgment.txt:95`) says only that it "is required" when the debtor is in another court's area. Neither says the creditor fills it in, so it is not in (a). |

## (c) Rarely used by people who represent themselves (13)

| Form | Name | Why rare (from its rule) |
|---|---|---|
| 1A.1 | Additional Debtors | an attachment to enforcement forms when there are too many debtors (r. 1.06 (4)) |
| 4A | Consent to Act as Litigation Guardian | only when a party is under disability (r. 4.01 (3), 4.02 (2)) |
| 4B | Affidavit (Motion for Payment Out of Court) | only for money payable to a person under disability (r. 4.08 (3)) |
| 5A | Notice to Alleged Partner | only when suing a partnership by its firm name (r. 5.03 (1)) |
| 8B | Lawyer or Paralegal's Certificate of Service | only a lawyer or paralegal may use it (r. 8.09.1 (3)) |
| 13B | Consent | consent to disclose conference matters, or to final judgment at the conference (r. 13.03 (4), 13.05 (4), 16.1.02 (3)) |
| 20B | Writ of Delivery | only after an order to deliver personal property (r. 20.05 (1)); **no step lists it** |
| 20E.1 | Notice of Renewal of Garnishment | renewing a garnishment before it expires (r. 20.08 (5.2)); no step |
| 20G | Notice to Co-owner of Debt | only when a garnishee reports a co-owner (r. 20.08 (14)); no step |
| 20K | Identification Form | to help police find a witness or a person named in a warrant (r. 18.03 (6.1), 20.11 (8)); no step |
| 20N | Request to Renew Writ of Seizure and Sale | renewing a writ before it expires (r. 20.06 (3), 20.07 (4)); no step |
| 20O | Direction to Enforce Writ of Seizure and Sale of Personal Property | filed with the bailiff to enforce a writ (r. 20.06 (4)); no step |
| 20Q | Notice of Garnishment Hearing | served by whoever asks for a garnishment hearing (r. 20.08 (15.1)); no step |

## For Lane A: where the step map or the next-step table is missing a form or disagrees with the rule

Lane B changes none of these. Each is the step map's or the next-step table's to fix.

- **G1. Form 8A is missing wherever a rule says "with proof of service" on the person's own filing.** It is listed only
  on three plaintiff service steps. The rules: r. 9.01 (b) "file the defence, with proof of service" (the defendant's
  three defence steps and plaintiff:served-with-defendants-claim); r. 15.01 (3) and (4) (every 15A and 15B step);
  r. 11.3.01 (1) (b) (plaintiff:wants-to-discontinue); r. 1.07 (4) and (5) (1B and 1C). `FILED_BY` already says 8A is
  "either" side.
- **G2. 20L and 20M sit on the wrong step.** They are listed on plaintiff:defence-filed (any defence). Rule 9.03 (2) ties
  them to a defence that admits the claim and proposes terms, which the plaintiff did not dispute:
  plaintiff:defendant-proposed-terms lists only 9B. Under an order for periodic payment (r. 20.02 (3)),
  plaintiff:judgment-in-my-favour-unpaid quotes them in its `also` lines but does not list the forms. The 15 days of
  r. 9.03 (2) (c) (iii) are not in the step map.
- **G3. 1B and 1C.** 1B is listed only on plaintiff:awaiting-settlement-conference. It is missing from
  defendant:awaiting-settlement-conference, both trial-date-set steps and the motion steps. r. 1.07 (4) applies to any
  step with a hearing date. 1C is on no step. The step map has neither deadline: 30 days before the hearing for 1B, and
  7 days after being served for 1C.
- **G4. 15A's service and filing deadlines** (r. 15.01 (3): serve 7 days and file 3 days before the hearing) are on
  both:bringing-a-motion and both:motion-to-strike-out only. The ten other steps that list 15A carry none.
- **G5. 15B on both:missed-trial.** The step's deadline is the person's own motion (r. 17.01 (5), Form 15A). Rule
  15.01 (4) makes 15B the affidavit in response to someone else's motion. Either the step means both directions (and
  should say so), or 15B does not belong there.
- **G6. 14D** is listed only on plaintiff:settlement-conference-held. It is missing from both:offer-to-settle
  (r. 14.01.1 (3): "The terms of an accepted offer to settle may be set out in terms of settlement (Form 14D)") and from
  the defendant side.
- **G7. 20I and 20F are listed among the creditor's forms.** The creditor serves 20I blank (r. 8.01 (11)) and 20F blank
  (r. 8.01 (8) (b)). The debtor fills 20I (r. 20.10 (4.1)); the garnishee fills 20F (r. 20.08 (11)). Fine for a "serve
  these" list, but neither is a form the plaintiff fills in. For the debtor, 20I is on defendant:judgment-against-me.
  There is no step for "I was served with a notice of examination".
- **G8. Forms listed before their rule's moment.** 9B is listed on plaintiff:served-awaiting-defence, while the defence
  time still runs; r. 11.01 (1) allows noting in default only once it has run. 11B is listed on
  plaintiff:defence-period-expired-no-defence, before noting; r. 11.02 (1) says "If a defendant has been noted in
  default". This may be intended (the next papers), but the card does not say so.
- **G9. 9B on plaintiff:settlement-conference-held is right** (r. 16.01 (1) (b): "a party has filed a request to the clerk
  (Form 9B) to fix a date for trial and has paid the required fee"). But `formRuleIndex.json` misses that mention,
  because the rule's text wraps and double-spaces "(Form  9B)". That is the index builder's
  (`scripts/forms/buildFormRuleIndex.ts`) and outside Lane B's area. The defendant has no settlement-conference-held step
  of its own.
- **G10. No step reaches 20B, 20E.1, 20G, 20K, 20N, 20O or 20Q.** Listed in (c), for when the enforcement steps grow.

- **27 Dec 2026, owner standing job (box map + live tester):** Part 1 built on forms/box-map (2ea9e5d89): docs/spec/box-map/ (fields, forms: 1,506 SC boxes, pages, flags, results) and scripts/verification/verifyBoxMapStories.ts (free, saved readings): 1,941 rows, 1,928 PASS, 13 FAIL (page 1 shows no story case facts: S3 claim number, every court office and amount), sent to Lane A. Waiting for the CI slot. Part 2 waits on the production test account file name from Lane A.
- **27 Dec 2026, box map merged:** #962 squash 532ac146f (gate typecheck-and-build passed; first run failed only test:docs-allow-list, fixed by listing docs/spec/box-map/ in the suite with the owner's instruction). Slot back to Lane A. Part 2 waits on the owner filling C:\Users\kmagr\.courtsimplified\.env.test.local and Lane A's prodTestAccount.ts / prodRun.sh merging. Next: L-1 (owner via Lane A): every defendant's name, kind, business/other name, address, phone, exactly two defendants everywhere, reasons numbered in date order with no phone/email/postal code; FAIL "no saved reading yet" until Lane A's L-1.json is on main.

### 27 Dec 2026: #966 merged (box map with L-1), d97f0b745

- The free check now covers L-1 and the parties as a whole: party count on every page, draft and form; person or business;
  business or other name; no legal name demanded when incorporation is not known; reasons numbered, in date order (7A),
  no contact details. On main 83b566882: 2,309 rows, 2,263 PASS, 46 FAIL, none for the owner to decide.
- S3's Form 9A reasons are in date order since #965, so the owner question for S3 fell away.
- L-1's second defendant (31 rows) waits for Lane A's bundle 2; it comes from a page 1 answer, so the check will build it
  through bundle 2's own withAgainstChosen(..., "both"), incorporated "unknown", Same address (Lane A's instruction).
- Correction, local commit 5d097a68b (follow-up PR): L-1's court office was asked on page 1, not stated in the story; its
  page 1 FAIL was the check's error. New StoryFacts.askedOnPageOne; 2,308 rows, 45 FAIL.
- Owner questions: the amount on page 1 as a "from your story" line (Lane A's report); the 6 L-1 lines shown twice (4b).

### 27 Dec 2026: #968 merged (box map: page 1 as it draws itself), 4a61d2879

- Page 1 read through flowAnswers.ts pageOneStoryLines (boxMap/pageOne.ts, until Lane A's pages.ts PR); the amount is page
  2 only (owner, 27 Dec, through Lane A) and its page 1 row asserts absence; L-1's court office (asked on page 1) moved to
  "Checked live only". On main e16e76fca: 2,308 rows, 2,277 PASS, 31 FAIL, all L-1's second defendant.
- Next: Lane A's fix/saved-readings-page-one-view (savedCase.ts applies L-1's page 1 "both" answer; pages.ts page1 view).
  Then Lane B: page 2 party lines matcher, page 1 count = the "X of Y" question offered, L-1's typed values checked after
  page 1, owner question on Mike's other name once Brightline is its own defendant; delete boxMap/pageOne.ts.

### 27 Dec 2026: #970 merged (box map: L-1's two defendants), 7a931cfaa

- On main after Lane A's #969: 2,365 rows, 2,365 PASS, 0 FAIL, 2 for the owner to decide (TEST Mike Doyle's other name not
  drawn under him on the Overview and the Case file now that TEST Brightline Renovations is Defendant 2).
- boxMap/views.ts reads pages.ts' shared views (boxMap/pageOne.ts removed); page 1 counts the "X of Y" question; page 2
  reads the held-party lines; L-1's typed values checked from page 2 on; Form 7A's defendant "Also known as" (the by-hand
  note on the defendant's name box) now checked (L-1, T5 pass).
- Part 2 waits on Lane A's prodRun.sh / sign-in helper PR and the owner filling the test-account file.

### 27 Dec 2026: Part 2 live runs of #972 on https://courtsimplified.com (production test account)

- Production: 082063085 (#972) for S3 desktop; 89527bfca (#974, ledger only) for L-1 desktop and the phone run.
- S3 desktop: one FAIL, TS3-10, the case strategy cut-word rule (Lane A: a false positive). Seen by eye: page 1 claim
  number "(from your story, not yet confirmed)", court office Hamilton, no amount; page 2 and the case page right;
  Count my deadline "Counted from Monday, November 2, 2026 ... your last day is Monday, November 23, 2026"; Forms tab
  Form 9A 27 filled, 5 by hand. No PDF downloaded.
- L-1 desktop: FAILs TL-1-12 (strategy cut-word) and TL-1-19 (A1b: "A draft could not be made just now."). Seen: title
  with both defendants; both defendants and their address; court office asked and Ottawa chosen; Forms tab header
  "You're suing TEST Mike Doyle and TEST Brightline Renovations for $4,500 · Ottawa court office"; Form 7A 18 filled,
  17 by hand. Found: raw ids "letterCancelled" and "startDateWritten" shown as labels on page 2 and the case page
  (FLOW_ANSWER_LABELS has no entry). Script gap: the defendants' province and phone never entered (Lane A's spec).
- Phone (S3 then L-1): the reading never came back on either ("unfinished" after 261 s); nothing after page 1 reached.
  Cause NOT PROVEN.
- All sent to Lane A. Lane B fixed none (standing job).

### 28 Dec 2026: Part 2 independent runs on production 3dcbdbaaf (#977, #981, #982, #983, #985; spec #986)

- Desktop S3 and L-1, every page reached. Seen working: #983 labels ("Start date written in the agreement", "Your letter
  said you were cancelling"); #985 "Suggested as the day you said it happened." with CJA s. 128 (1); L-1 Form 7A PDF
  matches the box map box by box (Defendant 1 province ON and phone, Form 1A box ticked, reasons end "7. I claim
  $4,500.00.", CJA from October 1, 2026); S3 Form 9A PDF matches the box map. Form 1A download not pressed (not checked).
- Desktop FAILs: L-1 page 2 has no defendant phone; L-1 case page shows each address twice; S3 strategy quote starts
  mid-word ("...o the parties' respective degrees ...").
- Phone: S3 every page reached (9A draft refused; strategy built no answer). L-1 stopped at page 1: safety check failed
  again ("safety" after 261 s, about 08:36-08:40Z). Cause NOT PROVEN; #981's log line should name it.
- Owner observations: S3's drafted 9A reasons put Aug 14 before June 2; page 3's "Why I/we disagree" repeats them.
- Lane B follow-up: the box map has no S3 row for 9A page 3 "Reasons for disagreeing with all or part of the claim".
- All sent to Lane A. Lane B fixed none.
- Cause of the L-1 phone stop, proven by Lane A from #981's Vercel log: "AI call failed: safety check (page) (Error,
  status 429, code credit_balance_exhausted)" at 08:35:49Z. Production's OpenAI balance is empty: no live runs until the
  owner tops up.

## 2026-12-28: desktop live round on the 28 Dec batch (production 688b7fa8b)

Spec and production both on 688b7fa8b (GitHub Production deployment checked). Desktop only, stories S3 and L-1.
All 26 pages were reached in both stories (L-1: 26 screens, 343 rows PASS; S3: 22 screens, 300 rows PASS).
One FAIL in each: after the last page the dashboard never showed the new case's card within 30 s (TL-1-wait,
TS3-wait). The spec takes no dashboard screenshot, so the cause is NOT PROVEN; the round on 3dcbdbaaf passed this step.

Seen live:
- Item 1: L-1 7A reasons in date order, actor named ("TEST Mike Doyle replied"), 9 paragraphs, ends "9. I claim $4,500.00." (TL-1-19, TL-1-21; PDF read). S3 9A: June 2 (para 3) before August 14 (para 4) (TS3-16, TS3-17, TS3-18; PDF read).
- Item 2: S3 9A page 3 "Reasons for disagreeing": "See paragraphs 3 and 4 above." (TS3-17, PDF).
- Item 3: no strategy quote cut mid-word on either story (TS3-10, TL-1-12); the earlier s. 3 quote did not reappear in this run's text.
- Items 4-6: L-1 page 2 and case page show "Business name or other name of TEST Mike Doyle: TEST Brightline Renovations", "Phone number of TEST Mike Doyle 613-555-0193", "Phone number of TEST Brightline Renovations 613-555-0193", each address once under "Their address" (TL-1-09, TL-1-10, TL-1-15).
- Item 7: Form 1A downloaded with 7A: Defendant No. 2 ticked, TEST Brightline Renovations, 310 TEST Industrial Avenue, Unit 4, Ottawa ON K1G 0Z4, 613-555-0193; 7A ticks "listed on attached Form 1A" (TL-1-21, TL-1-22). Matches box-map rows results.md 2462-2470.
- Owed: L-1 three texts + Nov 10 email ticked as contacts on page 2 (TL-1-09) and in the Case file's Communication log (TL-1-23). S3 "Your side: Responding to the case (defendant)" and "Your side of what happened" (TS3-07, TS3-08).
- 7A and 9A PDFs: every box-map row matches.

For the owner (not FAILs against any row): L-1 7A para 2 says "the defendants and I signed a written quote" where the story says "We signed a written quote"; the Oct 8 reply from Mike is an event but not marked a contact, so the Communication log has 4 entries, all outgoing.

## 2026-12-29 (UTC): desktop round on production 8017a818b (S3, L-1, then M-1)

Spec = production = 8017a818b. Two runs (one FRESH_STORY per run): S3 + L-1 (L-1 fresh) 00:20-00:35Z, M-1 fresh 00:35-00:47Z.
S3 22 screens (299 PASS), L-1 25 screens (339 PASS), M-1 stopped at page 1.

Main finding: the site's own daily AI limit ("You've reached today's limit for AI help…", limitWords.ts AI_LIMIT_WORDS)
shows from TL-1-12 (case strategy, ~00:33Z) on every later L-1 screen. After it: L-1 7A draft refused (TL-1-19), Case file
stuck on "Preparing your case file…" (TL-1-22, so its Communication log rows read empty), M-1's reading failed (500 on
TM-1-03, "safety" after 261 s). Which limit (person, address or whole site) is NOT PROVEN.

Seen live: top priority (story-read party details marked "from your story, not yet confirmed" on page 1, TL-1-05, TS3-05),
but each of the person's own details shows twice on page 1 (rule (f) FAIL, TL-1-05 to 08, TS3-05/06); #997 Oct 8 reply as
"Received by text message" on page 2 and Timeline (TL-1-09, TL-1-23); I: each contact's own summary on the Timeline (TL-1-23);
J: Confirmed + "Go to your next step" at the top after a reload (TS3-22, TL-1-25); H: S3 and L-1 strategy every section, took
~152 s each; L-1 has a stray "; 1." ending the "could not confirm" list (TL-1-12). Dashboard step passed.
Not seen: A, E, F (M-1 never passed page 1); B (spec leaves the letter question "Not known yet", never answers No);
G (spec uploads no documents); the "up to three minutes" wait words (no screenshot of the wait); K on the Case file (not loaded).
For the owner: with the letter question "Not known yet", L-1's checklist states "The work did not start, and the agreement was
cancelled: no document is saved for it yet." (TL-1-10).

## 2026-12-29 (UTC): M-1 rerun on production 2082f9ff2 (desktop, after Lane A's PRs 0-2)

Spec = production = 2082f9ff2. M-1 fresh, 06:34-06:38Z. Every page was reached (13 in the table, 21 screenshots, all read by eye).
Form 7A PDF read box by box: it matches the box map.

- TOP PRIORITY seen: page 1 shows the company's address and email from the story as lines; only its phone (not in the story) is asked (TM-1-05).
- F seen (witness, contact person and expert each once); I seen (Communication log, 4 rows with own summaries, TM-1-18); J seen (TM-1-21).
- FAIL, item E: the Form 7A draft was refused ("did not match your case exactly"). The kept reasons already have the contacts stripped and end "I claim $1,959.99, worked out as follows: …" (TM-1-16, PDF).
- FAIL, #1005: the plaintiff's name is drawn twice on page 1 ("Name:" line plus First name / Last name lines) (TM-1-05).
- Item A partly seen: CPA s. 10 shows, but under "Case strategy (beta) > What the other side may raise", not under "What you will need to show" (TM-1-09).
- Against item B: the s. 16 "held belongings back" ground and its upload task show, though the story never says it (TM-1-09).
- Test input, not site: 5 "TM-1-plan" rows came from an answers.parties block in m1-fresh.json (PARTIES_ANSWERS).
- Not seen: G (no uploads), H (strategy not built on M-1), K.
- Sent to Lane A page by page.

## 2026-12-29 (UTC): #1007 check on production a2964f4b2 (M-1, desktop and phone)

Page 1 Parties step (TM-1-05, read by eye on both): the plaintiff's name shows once ("Name:" line); no First name / Last name boxes.
Defendant 1: each story detail once; only the phone is asked. Not seen: Change on the Name line (the spec doesn't press it).
Both runs reached every page (12 each). The only FAIL is the known Form 7A draft refusal (TM-1-15), waiting on the owner.
The story file had no parties block, so the TM-1-plan rows did not appear. Sent to Lane A.

## 2026-12-29 (UTC): memory fixes 1-3 round on production f40610468 (T4, S3, M-1; desktop and phone)

Real readings (no recordings exist for T4, S3 or M-1). Desktop tmp.IhfAXOw4I1, phone tmp.rhCZVsQXYg; 37 pages each; 0 questions asked twice.
- #1008, S3: PROVEN. Page 2 shows "$3,200 claimed against you (from your story, not yet confirmed)"; the amount is never asked; the Overview Amount row and the Forms header show $3,200.
- #1009, T4: PROVEN. Page 2, the Overview and the Case file list the parts on their own lines (no "part:" prefix). The 7A list ends "To rebuild the fence: $6,900.00. Removal: $250.00."
  The PDF holds the chosen AI draft, which renames the parts (desktop: "Remove and rebuild the fence" / "Haul away the fallen section").
- #1010: PROVEN. The M-1 and T4 Communication logs keep each direction; T4 Sep 21 reads "Phoned. No answer.".
- New FAIL (D2): the Case file fee line now adds "From Friday, January 1, 2027: $117." ($83 for the defence), which the D2 rule does not accept. Sent to Lane A.
- Known: T4 7A "Also known as" (T4-4); M-1 7A draft refused (item E).

## 29 Dec: the owner's regression gate, runner merged (#1016, 2a7a55d0a); not run yet

- 29 Dec, later: Lane A relays the owner: OpenAI credit out again. No live or billed run until he says it is topped up. Merged since: #1017 scroll, #1018 derived dates, #1019 quote not Expert, #1020 tracking number in the Communication log; still coming: item 9 and the CPA s. 10 heading by side. The regression run waits for the top-up, his texts, lines R86+ and his go.

- 29 Dec, later: owner approved the read-only spend read (item 5) and asked for a one-run estimate (item 6). Sent to Lane A: about $1-2 per full run (6 stories), under $3, from the production log's per-call cost lines for exempt accounts (50 calls, $0.83 on 29 Dec; uploads call no model). No production DB access here (the only Supabase credentials point at the deleted April project), so the run's spend will be the sum of those log lines over the run, the owner's own account included if he uses the site meanwhile. R86-R97 + three 29 Dec texts in Lane A's #1021: steps to add when it is in main.

- 29 Dec, later: #1022 merged (a6ceb4002): R86-R97 and the owner's 29 Dec Priya, Daniel and defamation texts (typed from the list's bullets). 96 lines run, R83 the owner's own. Waiting for the credit top-up and his go.

- 29 Dec, evening: #1025 merged (aafc539bd): S3 start steps after item 9. Owner: site working first, cost last; spend in one line (log-sum method approved). Order: Lane A finishes the batch, then the full 96-line run on credit, fix every FAIL and repeat until all pass, then R83 to the owner.

- Branch forms/regression-script (a6f3779e5, local): scripts/verification/regression/ (lines.ts, regression.spec.ts,
  ownerRun.ts, playwright.config.ts, run.sh) and scripts/verification/verifyRegressionScript.ts (free check).
- Reads the owner's lines from docs/status/owner-regression-list.md (Lane A's PR, not merged yet) by R id; story texts from
  the saved fixtures. 85 lines: 84 shown by 104 steps (T5, S3, L-1, M-1 with the 8 Priya files, T4); R83 NOT RUN (owner's
  own account). No goto after each story's start, no Back, one reload (R26, T5's last step).
- Can't run as written (told Lane A): R83; the 29 Dec Priya/Daniel texts and the defamation story are not in the sources
  (R77 and R81 need the 29 Dec Priya text). Spend: "not measured" until the owner says yes to a read-only production read.
- Waiting on: Lane A's list PR in main, the CI slot, the owner's go for a run.

## 30 Dec: the first full regression runs (production 53f99672c); runner fixes merged (#1037, f5440a9cc)

- Owner topped up OpenAI ($65), via Lane A. Run 1 (96 lines, desktop): many pictures taken before pages loaded, tabs caught mid-load, R19 at the press, tall pages unreadable, L-1 stopped at its letter drop-down. About 40 lines could not be judged; fixed in the runner, not reported as site FAILs.
- #1037 merged (f5440a9cc): each picture waits until no "..." status line and no "Not read yet" shows (up to 90 s; a line still showing is named in the note); each case tab is waited for until current; tall pages also in 2,400 px parts; L-1's letter drop-down; "sue both"/"Same address" only when shown; download/upload waits never left unhandled.
- Run 2 (T5, S3, L-1) + run 2b (M-1, T4, DEF), judged by eye: 34 FAIL lines sent to Lane A with screenshot paths (R6, R7, R9, R11, R15, R16, R17, R19 (T5, T4), R23, R27, R47/R95, R53, R55, R56/R86, R97, R90, R96, R59/R91, L-1 one-defendant reading (R57, R61, R63-R66, R84, R85), R70, R74, R79, R81, R94). R79 judged by suggestions (decision 2a): none shown (Lane A's #1031 bug, matcher got "Needs a name"). R74: reads finish after ~20 s; types only in the detail panel; the photo gets no type.
- Not judged yet: Timeline/Case file parts (now fixed in the runner), L-1 steps 068-074, R82 on a phone. R83 the owner's.
- Spend today: $0.79 (39 AI calls on the test account, Vercel log sum).
- Lane A's fix order: R57, R79, R74, deadline R9/R23/R97, page-1 asks, reasons, strategy, R11/R27, forms, fees, the rest. After each merge: rerun the named lines only, then one full run when all pass, then R83 to the owner.

## 30 Dec, evening: L-1 rerun on b89b24738 (#1041) and a spend correction

- **Spend correction.** The $0.79 above was wrong. Each Vercel log line is one request, and one request can log many model calls (strategy logs about 82). Recounted from every call line: 18:36-21:25 UTC = 681 calls, **$12.66** (run 1 $5.56, run 2 $3.57, run 2b $1.61, L-1 reruns $0.29 + $1.63). A full 96-line run is about $10.7. Under the $25 stop. Proposed to Lane A: reruns skip strategy unless a strategy line is named.
- **L-1 rerun (reg4-L1, all 25 steps, Form 1A downloaded).** Named lines: PASS R59, R61 (dashboard not shown), R63, R64, R65, R66, R90, R91; FAIL R57 (PDF "Also known as" and defendant province blank; no "I don't know" incorporated), R84 (no "I don't know"), R85 (no "Same address" seen). Others: FAIL R7, R19, R47/R95, R71, R88 (letter question not asked; cancellation items still shown), R94 (Case file $108), R96; NOT SHOWN R68. New: defendant province lost between page 1 and 7A; the stage label changes by itself; two 7A box counts. Sent to Lane A with screenshot numbers.
- #1043 (runner: Form 1A button inside 7A's panel) in CI.
- **Lane A, 30 Dec:** reruns skip the two strategy steps unless a strategy line (R6/R47/R75/R93/R95) is named; the final full run keeps them (scratch generator flag `--no-strategy`). **R7: date order PASSES; the "amounts only in the last paragraph" clause is "owner to rule"** (it conflicts with the approved 20 Dec frames, e.g. "estimated {amount} to {what}" in a middle paragraph). Lane A is taking R57 (7A "Also known as", defendant province), R84, R85, R88, R71 and R96 next.
- **#1043 merged (744fafc03):** the runner downloads Form 1A from its button inside Form 7A's panel. Slot handed back to Lane A.
- **Province: a runner gap, not a site fault (so far).** Playwright's selectOption never focuses a drop-down, so ProvincePicker's save-on-leave never ran; the L-1 Defendant 1 province stayed a draft and Form 7A said "Missing". R57's province part, found item 1 and R85's province count as "could not run". Fix on forms/regression-select-leave (7e855326e: focus, choose, leave), waiting for the CI slot after #1042. The next L-1 rerun checks that the person's way saves.
- **Money (owner via Lane A, 30 Dec night): $13 of OpenAI credit left.** No paid runs of any kind until Lane A says so. After all fixes merge, ONE all-stories run with no strategy steps (estimate $1.00–1.50: strategy was 70–80% of a full run), then stop and report. #1044's CI makes no OpenAI call (the ten-run check was cached as already passed).
- R88/R71 cause confirmed from saved page text (reg3-L1 vs reg4-L1): the letter question was asked only when the AI's evidence line carried "November 10, 2026" with the year. Lane A's fix/letter-question-from-story reads the person's own sentence.
- **#1044 merged (f1d66a871):** the runner chooses a drop-down as a person does (focus, choose, leave), so the province picker's save-on-leave runs. CI made no OpenAI call. Slot handed back to Lane A. Proof on the site: the one final all-stories run (no strategy), when Lane A says.
- **R57 "Also known as":** PASS on that part. The box is blank by the owner's 19 Dec decision (T3; form7A.ts comment), and the by-hand note "Write 'TEST Brightline Renovations' by hand in the defendant's 'Also known as' box." shows (5 saved pages, reg4-L1). Left: incorporated "I don't know" (R84, Lane A) and the province (runner #1044, to be seen in the final run).
- **R47/R95/R6 from saved strategy text (no run), sent to Lane A:** each story restates points under several headings (L-1: limitation 4x, interest 3x, the court/location question twice; S3: causation 5x; T5: each "court must decide" point twice). Stray numbers in the "could not confirm" list (M-1 "1; 2; … 10."; T5 "1;"). M-1 shows only two of the four sections. No mid-word cuts. R6: no chair/$479/Worksheet in run-1 text (T5's run-2 page text was lost).
- **Correction:** M-1's strategy DID show all four headings (strat-M1.txt lines 341, 388, 392, 396). "Other side" said nothing could be confirmed, and "court must decide" held only the number list. My script missed headings with no "Each statement below was checked" line. Lane A's run plan (30 Dec night): no in-between rerun; once every fix merges, ONE final full run WITH strategy (~$5.20–5.60, allow $6), then report. No paid runs until Lane A says.
- **R19 (blank after Yes), from saved pictures:** the same press ends two ways. PASS in S3 and L-1 (reg2) and M-1 (reg2b): "Confirmed" and "Go to your next step" sit just under the header (scrollY ≈138). FAIL in T5 (reg2), T4 (reg2b) and L-1 (reg4): the window is at the bottom of the 1,167 px page (scrollY ≈440) and the card is above it. A timing race (L-1 passed once, failed once), not header height. Sent to Lane A with the runner's exact steps between the press and the picture.
- **Balance fell $13 → $4 (owner, 30 Dec ~23:30 UTC). Not Lane B:** no site AI calls after my 21:25 run (the production log since 21:00 has 96 calls, $1.79, all mine at 21:10–21:25). Cause found: CI's ten-run "when it happened" check reads 60 times (6 stories × 10), and each reading is 5 model calls, so ≈300 calls ≈ $8 per run (not the $0.80 I estimated). It ran 5 times today (19:49, 20:51, 20:58, 21:33, 23:26 on #1046). It also runs twice per reading-changing PR, because main can't see the PR's cached pass (same key, paid at 20:58 and 21:33). Told Lane A: don't merge #1046 until the step is stopped (an owner money decision; I changed nothing).
