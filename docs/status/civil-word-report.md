# Civil forms from the court's own Word files: report and plan

Written for: the site owner. Lane B, 12 Dec 2026. **This is a report only. Nothing in it ships.** Civil gets built after Family.

## What was checked

- **Which forms:** the 37 Civil (Rules of Civil Procedure) forms that a step in `src/lib/content-library/nextStepPractical.ts` names.
- **Where the files came from:** each form's own Word file and PDF, from the links in `src/lib/content-library/forms/officialFormLinks.json` (all on ontariocourtforms.on.ca), downloaded on 12 Dec 2026.
- **How the Word files were read:**
  - Each .docx was opened as a zip and its `word/document.xml` was read.
  - Counted in each one:
    - Word content controls (`w:sdt`);
    - old form fields (text box, tick box, list);
    - bracketed instructions such as "(name)" or "(General heading)";
    - blanks typed as runs of `___` or `......`.
  - 51B is an old binary Word file whose name ends in .docx. It was read with antiword.
- **How the PDFs were checked:** every PDF was opened with the same box reader the Small Claims and Family maps use. pdftotext gave the PDF wording for the comparison.
- **How the wording was compared:** two scores for each form.
  - "Any order" is the share of the PDF's words that also appear in the Word file.
  - "In order" is the share that appear in the same sequence.

## The answers

- **Every one of the 37 forms has a Word file.** No form has neither a Word file nor a PDF.
- **17 forms are Word-only**, with no PDF at all. An earlier message of mine said six; the right number is 17:
  - 14F Information for Court Use
  - 15C Notice of Intention to Act in Person
  - 16B Affidavit of Service
  - 24.1A Notice of Name of Mediator and Date of Session
  - 24.1C Statement of Issues
  - 37B Confirmation of Motion
  - 42A Certificate of Pending Litigation
  - 50A Certificate of readiness
  - 60A Writ of Seizure and Sale
  - 60G Requisition for Garnishment
  - 60H Notice of Garnishment
  - 61A Notice of Motion for Leave to Appeal to the Divisional Court
  - 61A.2 Notice of Appeal to the Court of Appeal
  - 61A.3 Notice of Appeal to the Divisional Court
  - 61C Appellant's Certificate Respecting Evidence
  - 61D Respondent's Certificate Respecting Evidence
  - 76C Notice of Readiness for Pre-Trial Conference
- **None of the 20 Civil PDFs has a single fillable box:** 14A, 14C, 14D, 15B, 18A, 18B, 19A, 19D, 23A, 23B, 25A, 27C, 28B, 29B, 30A, 37A, 49A, 51B, 53A, 62A. So the way Small Claims and Family are filled, typing into the PDF's own boxes, cannot work for Civil. For every Civil form, the Word file is the only official file that can be filled.
- **Most Word files have no real fields:**
  - **Content controls:** 14F has 44, 61A.3 has 20, 61A.2 has 19, 61A has 15 and 60A has 1. None of them has a tag or a name, so a control can only be found by where it sits.
  - **Old tick boxes:** 16B and 30A have 2 each; 53A and 62A have 3 each.
  - **Every other form, and the rest of these files:** the court's own bracketed instructions, such as "(name)", "(Date)" or "(State here the precise relief claimed.)". Where a number or word goes after printed text (for example "admits the allegations contained in paragraphs ……"), the blank is a tab drawn as a dotted line, not typed characters.
- **One instruction can be split across several pieces of text in the file.** In 28B, "(Set out in separate … paragraphs …)" is stored in four pieces with different italics. A plain find-and-replace on the file would miss it. The filler has to join the pieces to find the instruction, then write the value into the first piece without changing the paragraph's own formatting.
- **The wording matches where there is a PDF to compare with.**
  - All 19 .docx forms that have a PDF score 96.3% or higher in any order. 51B, read with antiword, has the same words as its PDF apart from the footer code.
  - What is left over is the footer code ("RCP-E 28B (July 1, 2007)" against "RCP-28B-E (2007/07)"), the word "form", numbers run into words, and the dotted lines.
  - 18A scores 79.4% in order only because pdftotext reads its two-column signature block across the columns. Its any-order score is 99%.
  - **One real difference: 28B, paragraph 3.** The PDF says "the allegations contained in paragraph", the Word file says "paragraphs". Paragraphs 1 and 2 say "paragraphs" in both files. If we fill 28B from the Word file, paragraph 3 prints "paragraphs".
- **The general heading:**
  - Most forms start with "(General heading)", and the Word file does not include the heading itself.
  - r. 4.02 (1) of the Rules of Civil Procedure: every document has a heading in accordance with Form 4A (actions) or 4B (applications), naming the court, the file number and the title of the proceeding as r. 14.06 sets out.
  - 4A has only a Word file (`rcp_e_04a_1105.docx`). 4B has a Word file and a PDF.
  - So filling "(General heading)" means putting in the Form 4A or 4B heading, with that form's own wording, filled from the case.

## Each form

Fields counted in `word/document.xml`. "Bracketed placeholders" counts each bracketed instruction once per place it appears.

| Form | Title (official list) | Date | PDF | Word file | Content controls | Legacy fields (text / tick / list) | Bracketed placeholders | Typed blanks (___ or ......) | Wording, Word vs PDF (any order; in order) |
|---|---|---|---|---|---|---|---|---|---|
| 14A | Statement of Claim (General) | June 9, 2014 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 10 | 4 | 99.4%; 98.6% (499 words) |
| 14C | Notice of Action | June 9, 2014 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 8 | 4 | 99.3%; 98.5% (460 words) |
| 14D | Statement of Claim (Action Commenced by Notice of Action) | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 9 | 0 | 99.2%; 98.5% (132 words) |
| 14F | Information for Court Use | May 1, 2025 | **no** | .docx | 44 | 0 / 0 / 0 | 16 | 0 | no PDF |
| 16B | Affidavit of Service | Feb. 1, 2021 | **no** | .docx | 0 | 0 / 2 / 0 | 40 | 20 | no PDF |
| 37A | Notice of Motion | Sept. 1, 2020 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 15 | 0 | 100%; 98.2% (223 words) |
| 19D | Requisition for Default Judgment | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 16 | 1 | 97.3%; 92.9% (673 words) |
| 19A | Default Judgment (Debt or Liquidated Demand) | Nov. 1, 2005 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 4 | 4 | 100%; 100% (120 words) |
| 25A | Reply | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 5 | 0 | 99%; 98.1% (103 words) |
| 30A | Affidavit of Documents (Individual) | Sept. 1, 2020 | yes, no fillable box | .docx | 0 | 0 / 2 / 0 | 17 | 19 | 100%; 100% (782 words) |
| 27C | Defence to Counterclaim | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 6 | 0 | 97.5%; 95.5% (200 words) |
| 23A | Notice of Discontinuance | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 6 | 0 | 99.2%; 97.5% (119 words) |
| 60A | Writ of Seizure and Sale | May 1, 2025 | **no** | .docx | 1 | 0 / 0 / 0 | 12 | 5 | no PDF |
| 60G | Requisition for Garnishment | Nov. 1, 2005 | **no** | .docx | 0 | 0 / 0 / 0 | 8 | 0 | no PDF |
| 60H | Notice of Garnishment | May 1, 2025 | **no** | .docx | 0 | 0 / 0 / 0 | 9 | 4 | no PDF |
| 18A | Statement of Defence | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 6 | 0 | 99%; 79.4% (102 words) |
| 18B | Notice of Intent to Defend | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 6 | 0 | 98.3%; 96.7% (60 words) |
| 29B | Third Party Defence | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 5 | 0 | 96.7%; 93.3% (120 words) |
| 28B | Defence to Crossclaim | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 7 | 0 | 96.3%; 92.6% (108 words) |
| 23B | Notice of Election to Proceed with Counterclaim | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 5 | 0 | 98%; 96.1% (51 words) |
| 61A.2 | Notice of Appeal to the Court of Appeal | Sept. 1, 2025 | **no** | .docx | 19 | 0 / 0 / 0 | 10 | 0 | no PDF |
| 61A.3 | Notice of Appeal to the Divisional Court | Sept. 1, 2025 | **no** | .docx | 20 | 0 / 0 / 0 | 9 | 0 | no PDF |
| 61C | Appellant’s Certificate Respecting Evidence | Feb. 1, 2021 | **no** | .docx | 0 | 0 / 0 / 0 | 7 | 0 | no PDF |
| 15B | Notice of Appointment of Lawyer | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 7 | 0 | 98.4%; 96.7% (61 words) |
| 15C | Notice of Intention to Act in Person | Feb. 1, 2021 | **no** | .docx | 0 | 0 / 0 / 0 | 12 | 6 | no PDF |
| 76C | Notice of Readiness for Pre-Trial Conference | Feb. 1, 2021 | **no** | .docx | 0 | 0 / 0 / 0 | 6 | 0 | no PDF |
| 24.1A | Notice of Name of Mediator and Date of Session | Feb. 1, 2021 | **no** | .docx | 0 | 0 / 0 / 0 | 7 | 0 | no PDF |
| 24.1C | Statement of Issues | Feb. 1, 2021 | **no** | .docx | 0 | 0 / 0 / 0 | 11 | 0 | no PDF |
| 51B | Response to Request to Admit | July 1, 2007 | yes, no fillable box | old binary .doc, named .docx (read with antiword) | none seen | none seen | 8 | 0 | same words; only the footer code differs |
| 49A | Offer to Settle | July 1, 2007 | yes, no fillable box | .docx | 0 | 0 / 0 / 0 | 8 | 0 | 98.5%; 97% (67 words) |
| 37B | Confirmation of Motion | May 15, 2024 | **no** | .docx | 0 | 0 / 0 / 0 | 11 | 9 | no PDF |
| 42A | Certificate of Pending Litigation | Nov. 1, 2005 | **no** | .docx | 0 | 0 / 0 / 0 | 3 | 4 | no PDF |
| 61A | Notice of Motion for Leave to Appeal to the Divisional Court | Sept. 1, 2025 | **no** | .docx | 15 | 0 / 0 / 0 | 9 | 0 | no PDF |
| 62A | Notice of Appeal to a Judge | Sept. 1, 2020 | yes, no fillable box | .docx | 0 | 0 / 3 / 0 | 15 | 0 | 100%; 98% (153 words) |
| 50A | Certificate of readiness | Nov. 8, 2021 | **no** | .docx | 0 | 0 / 0 / 0 | 12 | 0 | no PDF |
| 53A | Summons to Witness (at Hearing) | Sept. 1, 2020 | yes, no fillable box | .docx | 0 | 0 / 3 / 0 | 11 | 4 | 99.3%; 97.8% (269 words) |
| 61D | Respondent’s Certificate Respecting Evidence | Feb. 1, 2021 | **no** | .docx | 0 | 0 / 0 / 0 | 8 | 0 | no PDF |

## The plan: filling each Civil form from the court's Word file

The same method as Small Claims and Family. The only change is that the box is a place in the Word file, not a PDF field.

1. **Save the source.** Save each form's .docx under `docs/sources/forms/civil/` with its sha256, its address and the date it was fetched. Do the same for 4A and 4B. 51B's file is an old binary .doc; see decision 3 below.
2. **Name each box exactly as the file names it.** A box is one of:
   - a content control, found by its place (14F's controls have no names);
   - an old form field;
   - one bracketed instruction, written exactly as the court wrote it, with its place where the same words appear more than once (for example "(name)" in 28B, paragraphs 1 to 3);
   - one dotted-line blank, named by the printed words before it.
   A new step in `npm run forms:geometry` would list these places in a file kept beside `boxGeometry.json`, as the PDF fields are listed now.
3. **The map stays the same.** Each Civil map uses the same `FormMapDefinition` shape as the Family maps, with the Word file as its source. Each box is filled from a case fact, or left blank with a reason taken from `FORM_BOX_WHY`. The existing helpers carry over: sides, names, addresses, file number, court office.
   - **Sworn content is never filled from the story.** That covers the affidavit body in 16B, the documents lists in 30A and the facts in 24.1C. Nothing is guessed. Missing facts go in `facts-needed.md`.
   - A box we leave blank keeps the court's own instruction in place, so the person still sees what goes there.
4. **The Word filler** is shared code that Lane A would build (decision 2). It opens the court's file and changes only the mapped places:
   - It joins the split pieces to find an instruction, puts the value in the first piece and empties the rest, keeping each paragraph's style.
   - Every other part of the file stays byte for byte as the court published it.
   - It returns a .docx, a PDF made from it, or both (decision 1).
5. **The checks, the same as `test:form-maps`:**
   - Every place in each Word file is either mapped or listed with the reason it is left alone.
   - **The wording is kept:** the filled file's text, with the filled values taken out, equals the court's text word for word. This one check is what keeps the court's words exact.
   - **Read-back:** each filled value is found in its place and nowhere else.
   - Accented names (the w6 story) come through unchanged. If PDFs are made, they are checked with MuPDF, as now.
   - **A negative control:** a filler that changes one word of the court's text must fail the check.
   - Samples are made by the real filler from the T1/T2/B1 or w6/m14 stories and listed in `docs/forms/samples/INDEX.md`. The summary and details wording goes through `wording-needed.md` for your approval.
6. **Order:**
   - Build the general heading (4A and 4B) first, because nearly every form uses it.
   - Then a pilot of three: 14A Statement of Claim, 18A Statement of Defence and 37A Notice of Motion.
   - Then the rest in order of how many steps name them.
   - The five forms with content controls (14F, 60A, 61A, 61A.2, 61A.3) come after the pilot, because their controls must be found by place.
   - As now, 3 to 5 forms go in each PR.

## Decisions for you

1. **What the person gets:** the filled Word file, a PDF made from it, or both. Courts accept documents filed in Word or as PDFs through the online filing portal. I have not looked up which ones it accepts for each form; that would be checked and sourced before anyone is told so.
2. **Who builds the Word filler:** it is shared code outside my area. My suggestion is that Lane A builds it once and I map the forms and write the checks, as with the PDF filler.
3. **51B:** its only official Word file is the old binary format. Choices:
   - convert it to .docx once and check the text against the court's file word for word;
   - fill only the PDF wording into a generated page;
   - leave 51B unfilled for now.
4. **A filled instruction:** when we fill a box, does the court's bracketed instruction (for example "(Date)") give way to the value? That is how a lawyer fills these forms, and it is what this plan assumes. Or should the instruction stay next to the value?
5. **28B paragraph 3:** the Word file says "paragraphs", the PDF says "paragraph". Use the Word file's word, as the plan above does, or treat the PDF as the official wording here?

## Sources

- Rules of Civil Procedure, R.R.O. 1990, Reg. 194, r. 4.02 (1) and r. 14.06: `docs/sources/corpus/rules-of-civil-procedure.txt` (r. 4.02 (1) at line 1715: "Every document in a proceeding shall have a heading in accordance with Form 4A (actions) or 4B (applications) that sets out, (a) the name of the court and the court file number; and (b) the title of the proceeding in accordance with rule 14.06 (action or application), …"; the rule goes on to allow, in a document other than an originating process, pleading, record, order or report with more than two parties, "a short title showing the names of the first party on each side followed by the words \"and others\"").
- The forms: ontariocourtforms.on.ca, Civil forms; each file's address is in `officialFormLinks.json`. Downloaded 12 Dec 2026.
