/**
 * FAMILY LAW RULES FORM 17A, CASE CONFERENCE BRIEF (FLR 17A, Sept. 1, 2023; effective Nov. 27, 2023): every box of the official PDF and the fact that
 * fills it (Lane B, 12 Dec 2026). Box names are the PDF's own (docs/sources/forms/flr-17a-sep23-en-fil.pdf; test:form-maps checks every
 * one has an entry here).
 *
 * Each party serves and files it for the case conference (r. 17 (13)), from either side; the step family:both:case-conference-scheduled lists it.
 * Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address), and each side's lawyer, if given;
 *   - "Name of party filing this brief", the person's own name, once their side is known;
 *   - "Married on (date)", ticked when the person recorded they were married to the other party (signerBoxes.ts
 *     `marriedTick`; the date itself is not held).
 * Everything else is blank, each with its reason: the court boxes and the conference date; the Children's Lawyer; each
 * party's age and birthdate and the family dates; the children; which issues are settled and which are not; the
 * incomes; the issues and important facts, in the person's own words; the brief's questions and their details; the
 * signatures and their dates.
 *
 * Generated in part: the box lists below were written from the PDF's own box names (Lane B scratch script, 12 Dec 2026),
 * so each name is the PDF's exactly.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { marriedTick, ownNameBox, partyBlank } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const CONFERENCE_DATE = "the date of the case conference, as set by the court";
const ANSWERS = "the person's answers to the brief's questions, and their details, in their own words";
const PERSONAL = "each party's age and birthdate";
const RELATIONSHIP = "the dates the parties married, started living together and separated (or that they never lived together, or another arrangement, explained)";
const CHILDREN = "each child's full legal name, age, birthdate, grade or year and school, and whom they live with";
const SETTLED = "which issues in the case have been settled and which have not, as the person gives them";
const INCOMES = "each party's income and the year it is for";
const ISSUES = "the issues and important facts for the case conference, in the person's own words";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/**
 * Each box's section, where the PDF tells boxes apart only by a number in their names (site owner, 18 Dec 2026, C1: "give
 * vague ones their section"; maps/boxSections.ts): the words printed by the box on its page of the official PDF.
 * test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "decision-making responsibility": "What are the issues in this case that HAVE been settled",
  "spousal support": "What are the issues in this case that HAVE been settled",
  "possession of home": "What are the issues in this case that HAVE been settled",
  "parenting time": "What are the issues in this case that HAVE been settled",
  "child support": "What are the issues in this case that HAVE been settled",
  "ownership of property": "What are the issues in this case that HAVE been settled",
  "restraining order": "What are the issues in this case that HAVE been settled",
  "equalization of net family property": "What are the issues in this case that HAVE been settled",
  "other (Specify)": "What are the issues in this case that HAVE been settled",
  "contact": "What are the issues in this case that HAVE been settled",
  "decision-making responsibility 2": "6. What are the issues in this case that have NOT yet been settled",
  "spousal support 2": "6. What are the issues in this case that have NOT yet been settled",
  "possession of home 2": "6. What are the issues in this case that have NOT yet been settled",
  "parenting time 2": "6. What are the issues in this case that have NOT yet been settled",
  "child support 2": "6. What are the issues in this case that have NOT yet been settled",
  "ownership of property 2": "6. What are the issues in this case that have NOT yet been settled",
  "restraining order 2": "6. What are the issues in this case that have NOT yet been settled",
  "equalization of net family property 2": "6. What are the issues in this case that have NOT yet been settled",
  "other (Specify) 2": "6. What are the issues in this case that have NOT yet been settled",
  "contact_2": "6. What are the issues in this case that have NOT yet been settled",
  "No": "8. Have you explored any ways to settle the issues that are still in dispute in this case?",
  "Yes (Give details)": "8. Have you explored any ways to settle the issues that are still in dispute in this case?",
  "Give details": "8. Have you explored any ways to settle the issues that are still in dispute in this case?",
  "No 2": "9. Have any of the issues that have been settled been turned into a court order or a written agreement?",
  "Yes": "9. Have any of the issues that have been settled been turned into a court order or a written agreement?",
  "No 3": "10. Have the parents attended a family law or parenting education session?",
  "Explain 2": "10. Have the parents attended a family law or parenting education session?",
  "Yes (Give details) 2": "10. Have the parents attended a family law or parenting education session?",
  "Give details 2": "10. Have the parents attended a family law or parenting education session?",
  "No 4": "13. Do you want the court to make a temporary or final order at the case conference about any of these issues?",
  "Yes (Give details) 3": "13. Do you want the court to make a temporary or final order at the case conference about any of these issues?",
  "Give details 3": "13. Do you want the court to make a temporary or final order at the case conference about any of these issues?",
  "No 5": "16. (a) Is a parenting assessment needed?",
  "No 6": "(b) Does a child or a parent under 18 years of age need legal representation from the Office of the Children’s Lawyer?",
  "Yes 2": "17. If automatic orders were issued under rule 8.0.1, have the parties complied with all the orders?",
  "No 7": "18. Does any party need an order for the disclosure of documents, the questioning of witnesses, a property valuation or any other matter in this case?",
  "Yes (Give details) 4": "18. Does any party need an order for the disclosure of documents, the questioning of witnesses, a property valuation or any other matter in this case?",
  "Give details 4": "18. Does any party need an order for the disclosure of documents, the questioning of witnesses, a property valuation or any other matter in this case?",
  "No 8": "19. Are any other procedural orders needed?",
  "Yes (Give details) 5": "19. Are any other procedural orders needed?",
  "Give details 5": "19. Are any other procedural orders needed?",
  "Yes 3": "20. Have all the persons who should be parties in this case been added as parties?",
  "No 9": "21. Are there issues that may require expert evidence or a report?",
  "No 10": "22. Are there any other issues that should be reviewed at the case conference?",
  "Yes (Give details) 6": "22. Are there any other issues that should be reviewed at the case conference?",
  "Give details 6": "22. Are there any other issues that should be reviewed at the case conference?",
};

export const FAMILY_FORM_17A: FormMapDefinition = {
  id: "family/17A",
  court: "family",
  number: "17A",
  title: "Case Conference Brief",
  pdf: {
    file: "docs/sources/forms/flr-17a-sep23-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17a/flr-17a-sep23-en-fil.pdf",
    sha256: "ba6ffecd7067d033c15417b8363e400849ee43d8a0b822f16b6a8c1ba5efa9de",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant(s) — Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent(s) — Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent(s) — Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),
    // The court file number, on every page: 4 boxes.
    ...each([
      "Court File Number",
      "Court File Number - Page 2",
      "Court File Number - Page 3",
      "Court File Number - Page 4",
    ], fileNumber),
    // The court office: 2 boxes.
    ...each([
      "Name of court",
      "Court office address",
    ], court),
    // ---- Who files it, and for which conference
    "Name of party filing this brief": ownNameBox(partyBlank),
    "Date of case conference": blank(FORM_BOX_WHY.fillByHand, CONFERENCE_DATE),
    "Name & address of Children’s Lawyer’s agent (street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)) and name of person represented": blank(FORM_BOX_WHY.fillByHandIfItApplies),
    // ---- The family history
    "Married on date": marriedTick,
    // Each party's age and birthdate: 4 boxes.
    ...each([
      "Applicant Age",
      "Applicant Birthdate (d, m, y)",
      "Respondent Age",
      "Respondent Birthdate (d, m, y)",
    ], blank(FORM_BOX_WHY.fillByHand, PERSONAL)),
    // The family dates: 8 boxes.
    ...each([
      "marriage date",
      "Separated on",
      "Separation date",
      "Started living together on date",
      "date",
      "Never lived together",
      "Other (Explain)",
      "Explain",
    ], blank(FORM_BOX_WHY.fillByHand, RELATIONSHIP)),
    // The children: 25 boxes.
    ...each([
      "Child 1 - full legal name",
      "Child 1 - age",
      "Child 1 - Birthdate (d, m, y)",
      "Child 1 - Grade/Year and school",
      "Child 1 - Now living with",
      "Child 2 - full legal name",
      "Child 2 - age",
      "Child 2 - Birthdate (d, m, y)",
      "Child 2 - Grade/Year and school",
      "Child 2 - Now living with",
      "Child 3 - full legal name",
      "Child 3 - age",
      "Child 3 - Birthdate (d, m, y)",
      "Child 3 - Grade/Year and school",
      "Child 3 - Now living with",
      "Child 4 - full legal name",
      "Child 4 - age",
      "Child 4 - Birthdate (d, m, y)",
      "Child 4 - Grade/Year and school",
      "Child 4 - Now living with",
      "Child 5 - full legal name",
      "Child 5 - age",
      "Child 5 - Birthdate (d, m, y)",
      "Child 5 - Grade/Year and school",
      "Child 5 - Now living with",
    ], blank(FORM_BOX_WHY.childrenByHand, CHILDREN)),
    // Issues settled and not settled: 22 boxes.
    ...each([
      "decision-making responsibility",
      "parenting time",
      "contact",
      "other (Specify)",
      "spousal support",
      "child support",
      "restraining order",
      "possession of home",
      "ownership of property",
      "equalization of net family property",
      "Specify other issues settled",
      "decision-making responsibility 2",
      "parenting time 2",
      "contact_2",
      "other (Specify) 2",
      "spousal support 2",
      "child support 2",
      "restraining order 2",
      "possession of home 2",
      "ownership of property 2",
      "equalization of net family property 2",
      "Specify other issues not settled",
    ], blank(FORM_BOX_WHY.fillByHand, SETTLED)),
    // The incomes: 4 boxes.
    ...each([
      "Applicant income (0.00)",
      "Applicant income – year (00)",
      "Respondent income (0.00)",
      "Respondent income – year (00)",
    ], blank(FORM_BOX_WHY.fillByHand, INCOMES)),
    "List Issues and important facts for this case conference": blank(FORM_BOX_WHY.issuesInYourWords, ISSUES),
    // The signatures of the party and the party's lawyer: 2 boxes.
    ...each([
      "Signature of party",
      "Signature of party's lawyer",
    ], blank(FORM_BOX_WHY.signedByHand)),
    // Their dates: 2 boxes.
    ...each([
      "Date of party's signature",
      "Date of lawyer's signature",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    // The brief's questions: each yes or no, and the details, the person's own: 43 boxes.
    ...each([
      "No",
      "Yes (Give details)",
      "date of order",
      "an order dated",
      "a written agreement that is attached",
      "No 3",
      "Yes (Give details) 2",
      "Explain 2",
      "Give details",
      "Give details 2",
      "No 2",
      "Yes",
      "No 4",
      "Yes (Give details) 3",
      "Page or tab number",
      "proposal to resolve these issues",
      "Give details 3",
      "Give details or attach additional information",
      "briefly outline reasons",
      "No 5",
      "Yes (Give names of possible assessors)",
      "No 6",
      "Yes (Give details and reasons)",
      "Yes 2",
      "No (Explain what has not been done)",
      "No 7",
      "Yes (Give details) 4",
      "No 8",
      "Yes (Give details) 5",
      "Yes 3",
      "No (Who needs to be added)",
      "No 9",
      "Yes (If yes provide details)",
      "No 10",
      "Yes (Give details) 6",
      "Give names of possible assessors",
      "Give details and reasons",
      "Explain what has not been done",
      "Give details 4",
      "Give details 5",
      "Who needs to be added",
      "Provide details: type of expert evidence; whether the parties will be retaining a joint expert; who the expert will be; who will be paying the expert; how long it will take to obtain a report, etc",
      "Give details 6",
    ], blank(FORM_BOX_WHY.fillByHand, ANSWERS)),
  }),
};
