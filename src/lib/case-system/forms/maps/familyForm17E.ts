/**
 * FAMILY LAW RULES FORM 17E, TRIAL MANAGEMENT CONFERENCE BRIEF (FLR 17E, Sept. 1, 2023; effective Nov. 27, 2023): every box of the official PDF and the fact that
 * fills it (Lane B, 12 Dec 2026). Box names are the PDF's own (docs/sources/forms/flr-17e-sep23-en.pdf; test:form-maps checks every
 * one has an entry here).
 *
 * Each party serves and files it for the trial management conference (r. 17 (13)), from either side; the step family:both:trial-management-conference-scheduled lists it.
 * Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address), and each side's lawyer, if given;
 *   - "Name of party filing this brief", the person's own name, once their side is known.
 * Everything else is blank, each with its reason: the court boxes and the conference date; the Children's Lawyer; the
 * issues settled and for trial (including a child protection case's orders); the witnesses and experts, and the trial
 * time; the brief's questions and their details; the signatures and their dates.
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
import { ownNameBox, partyBlank } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const CONFERENCE_DATE = "the date of the trial management conference, as set by the court";
const ANSWERS = "the person's answers to the brief's questions, and their details, in their own words";
const ISSUES = "which issues have been settled and which are for trial (in a child protection case, the orders sought), as the person gives them";
const WITNESSES = "each witness the person will call, the topic of their evidence and the time it will take";
const EXPERTS = "each expert the person will call: their name, area of expertise, whether their report and CV are filed and their qualifications admitted, and the time it will take";
const TRIAL_TIME = "the number of days the trial is estimated to take, for the person's part and the other side's";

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
  "No 1": "Are any of the parties First Nations, Inuit, or Métis?",
  "access": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "finding in need of protection": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "placing the child(ren) with 1": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "Name of person to supervise child(ren) 1": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "number of months to be under supervision 1": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "interim society care for": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "number of months in interm society care 1": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "extended society care 1": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "other": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "Other (Specify) 1": "1. What are the issues in this case that HAVE been settled or about which an order has been made — Child protection cases",
  "child support": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "decision-making responsibility": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "entitlement": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "parenting time": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "payor's income": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "contact": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "retroactive child support": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "spousal support": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "special or extraordinary expenses": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "restraining order": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "Other 2": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "other (Specify) 2": "1. What are the issues in this case that HAVE been settled or about which an order has been made — All other cases",
  "Yes": "3. Are any of the issues in this case urgent?",
  "No 2": "3. Are any of the issues in this case urgent?",
  "Access 2": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "finding in need of protection 2": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "placing the child(ren) with 2": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "Name of person to supervise child(ren) 2": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "number of months to be under supervision 2": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "interim society care for 2": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "number of months in interm society care 2": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "extended society care 2": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "Other 3": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "Other (Specify) 3": "4. What are the issues in this case that have NOT yet been settled — Child protection cases",
  "child support 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "decision-making responsibility 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "entitlement 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "parenting time 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "payor's income 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "contact 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "retroactive child support 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "spousal support 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "special or extraordinary expenses 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "restraining order 2": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "Other 4": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "Other (Specify) 4": "4. What are the issues in this case that have NOT yet been settled — All other cases",
  "No (Explain why not) 1": "8. Have the parties signed a statement of agreed facts?",
  "Yes 1": "9. If automatic orders were issued under rule 8.0.1, have the parties complied with all the orders?",
  "No (Explain what has not been done) 1": "9. If automatic orders were issued under rule 8.0.1, have the parties complied with all the orders?",
  "Yes 2": "10. Have the parties finished the disclosing of documents and the questioning of witnesses?",
  "No (Explain what has not been done) 2": "10. Have the parties finished the disclosing of documents and the questioning of witnesses?",
  "No 3": "11. Are there any expert reports that you intend to rely on at trial?",
  "Yes 3": "11. Are there any expert reports that you intend to rely on at trial?",
  "No 4": "12. Have all of the reports you intend to rely on been provided to all of the parties and the Children’s Lawyer (if involved)?",
  "Yes 4": "12. Have all of the reports you intend to rely on been provided to all of the parties and the Children’s Lawyer (if involved)?",
  "No 5": "14. Are there any orders or directions for trial that have not been carried out?",
  "Yes (Explain) 1": "14. Are there any orders or directions for trial that have not been carried out?",
  "No (Explain why not)": "15. Have the parties produced a joint document brief?",
  "Yes  (Attach a copy) 2": "15. Have the parties produced a joint document brief?",
  "Yes 5": "16. Has an order been made for affidavit evidence at trial?",
  "No (Explain) 1": "16. Has an order been made for affidavit evidence at trial?",
  "No 6": "17. Are there any preliminary or procedural matters that need to be dealt with before or at the start of the trial?",
  "Yes (Explain) 2": "17. Are there any preliminary or procedural matters that need to be dealt with before or at the start of the trial?",
  "Yes 6": "18. Have all parties been served?",
  "No (Explain) 2": "18. Have all parties been served?",
  "Yes 7": "19. Have you served a request to admit?",
  "No (Explain) 3": "19. Have you served a request to admit?",
};

export const FAMILY_FORM_17E: FormMapDefinition = {
  id: "family/17E",
  court: "family",
  number: "17E",
  title: "Trial Management Conference Brief",
  pdf: {
    file: "docs/sources/forms/flr-17e-sep23-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17e/flr-17e-sep23-en.pdf",
    sha256: "b3a46106271329124ce13aabd326a633c68f975a52ce9e38e44e41f8c3549af9",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),
    // The court file number, on every page: 5 boxes.
    ...each([
      "Court File Number, page 1",
      "Court File Number, page 2",
      "Court File Number, page 3",
      "Court File Number, page 4",
      "Court File Number, page 5",
    ], fileNumber),
    // The court office: 2 boxes.
    ...each([
      "Name of court",
      "Court office address",
    ], court),
    // ---- Who files it, and for which conference
    "Name of party filing this brief": ownNameBox(partyBlank),
    "Date of trial management conference": blank(FORM_BOX_WHY.fillByHand, CONFERENCE_DATE),
    "Name & address of Children’s Lawyer’s agent (street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)) and name of person represented": blank(FORM_BOX_WHY.fillByHandIfItApplies),
    // The issues settled and for trial: 44 boxes.
    ...each([
      "access",
      "finding in need of protection",
      "placing the child(ren) with 1",
      "Name of person to supervise child(ren) 1",
      "number of months to be under supervision 1",
      "interim society care for",
      "number of months in interm society care 1",
      "extended society care 1",
      "other",
      "Other (Specify) 1",
      "child support",
      "decision-making responsibility",
      "entitlement",
      "parenting time",
      "payor's income",
      "contact",
      "retroactive child support",
      "spousal support",
      "special or extraordinary expenses",
      "restraining order",
      "Other 2",
      "other (Specify) 2",
      "Access 2",
      "finding in need of protection 2",
      "placing the child(ren) with 2",
      "Name of person to supervise child(ren) 2",
      "number of months to be under supervision 2",
      "interim society care for 2",
      "number of months in interm society care 2",
      "extended society care 2",
      "Other 3",
      "Other (Specify) 3",
      "child support 2",
      "decision-making responsibility 2",
      "entitlement 2",
      "parenting time 2",
      "payor's income 2",
      "contact 2",
      "retroactive child support 2",
      "spousal support 2",
      "special or extraordinary expenses 2",
      "restraining order 2",
      "Other 4",
      "Other (Specify) 4",
    ], blank(FORM_BOX_WHY.fillByHand, ISSUES)),
    // The witnesses: 21 boxes.
    ...each([
      "Name of witness 1",
      "Topic about which witness will testify 1",
      "Current time estimate for witness 1",
      "Name of witness 2",
      "Topic about which witness will testify 2",
      "Current time estimate for witness 2",
      "Name of witness 3",
      "Topic about which witness will testify 3",
      "Current time estimate for witness 3",
      "Name of witness 4",
      "Topic about which witness will testify 4",
      "Current time estimate for witness 4",
      "Name of witness 5",
      "Topic about which witness will testify 5",
      "Current time estimate for witness 5",
      "Name of witness 6",
      "Topic about which witness will testify 6",
      "Current time estimate for witness 6",
      "Name of witness 7",
      "Topic about which witness will testify 7",
      "Current time estimate for witness 7",
    ], blank(FORM_BOX_WHY.fillByHand, WITNESSES)),
    // The experts: 35 boxes.
    ...each([
      "Name of expert 1",
      "Expert report and CV filed? (Yes or No) 1",
      "Area of expertise 1",
      "Qualifications admitted? (Yes or No) 1",
      "Current time estimate for expert witness 1",
      "Name of expert 2",
      "Expert report and CV filed? (Yes or No) 2",
      "Area of expertise 2",
      "Qualifications admitted? (Yes or No) 2",
      "Current time estimate for expert witness 2",
      "Name of expert 3",
      "Expert report and CV filed? (Yes or No) 3",
      "Area of expertise 3",
      "Qualifications admitted? (Yes or No) 3",
      "Current time estimate for expert witness 3",
      "Name of expert 4",
      "Expert report and CV filed? (Yes or No) 4",
      "Area of expertise 4",
      "Qualifications admitted? (Yes or No) 4",
      "Current time estimate for expert witness 4",
      "Name of expert 5",
      "Expert report and CV filed? (Yes or No) 5",
      "Area of expertise 5",
      "Qualifications admitted? (Yes or No) 5",
      "Current time estimate for expert witness 5",
      "Name of expert 6",
      "Expert report and CV filed? (Yes or No) 6",
      "Area of expertise 6",
      "Qualifications admitted? (Yes or No) 6",
      "Current time estimate for expert witness 6",
      "Name of expert 7",
      "Expert report and CV filed? (Yes or No) 7",
      "Area of expertise 7",
      "Qualifications admitted? (Yes or No) 7",
      "Current time estimate for expert witness 7",
    ], blank(FORM_BOX_WHY.fillByHand, EXPERTS)),
    // The trial time: 2 boxes.
    ...each([
      "Number of days - estimated trial time",
      "Number of days - estimated trial time for other side's part",
    ], blank(FORM_BOX_WHY.fillByHand, TRIAL_TIME)),
    // The signatures of the party and the party's lawyer: 2 boxes.
    ...each([
      "Signature of party",
      "Signature of party's lawyer",
    ], blank(FORM_BOX_WHY.signedByHand)),
    // Their dates: 2 boxes.
    ...each([
      "Date of party’s signature",
      "Date of lawyer's signature",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    // The brief's questions: each yes or no, and the details, the person's own: 40 boxes.
    ...each([
      "No 1",
      "Yes (Who?)",
      "Full name(s)",
      "Where is the child living at the time of this conference?",
      "No 2",
      "Yes",
      "Identify the issues and give details of why the issues are urgent",
      "Yes  (Attach a copy)",
      "No (Explain why not) 1",
      "Explain why the parties have not signed a statement of agreed facts",
      "Yes 1",
      "No (Explain what has not been done) 1",
      "Explain what order(s) have not been complied with",
      "Yes 2",
      "No (Explain what has not been done) 2",
      "Explain what has not been done (disclosing documents and the questioning of witnesses)",
      "No 3",
      "Yes 3",
      "Give details about the reports such as who prepared them and the issues addressed",
      "No 4",
      "Yes 4",
      "Explain when the reports will be provided",
      "No 5",
      "Yes (Explain) 1",
      "Explain the orders that have not been carried out",
      "Yes  (Attach a copy) 2",
      "No (Explain why not)",
      "Explain why the joint document brief has not bee produced",
      "Yes 5",
      "No (Explain) 1",
      "Explain why an order for affidavit evidence has not been made",
      "No 6",
      "Yes (Explain) 2",
      "Explain any preliminary or procedural matters that need to be dealt with before or at the start of the trial",
      "Yes 6",
      "No (Explain) 2",
      "Explain why all parties have not been served",
      "Yes 7",
      "No (Explain) 3",
      "Explain why a request to admit has not been served",
    ], blank(FORM_BOX_WHY.fillByHand, ANSWERS)),
  }),
};
