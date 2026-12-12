/**
 * FAMILY LAW RULES FORM 17C, SETTLEMENT CONFERENCE BRIEF (FLR 17C, Sept. 1, 2023; effective Nov. 27, 2023): every box of the official PDF and the fact that
 * fills it (Lane B, 12 Dec 2026). Box names are the PDF's own (docs/sources/forms/flr-17c-sep23-en.pdf; test:form-maps checks every
 * one has an entry here).
 *
 * Each party serves and files it for the settlement conference (r. 17 (13)), from either side; the step family:both:settlement-conference-scheduled lists it.
 * Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address), and each side's lawyer, if given;
 *   - "Name of party filing this brief", the person's own name, once their side is known;
 *   - "Married on", ticked when the person recorded they were married to the other party (signerBoxes.ts
 *     `marriedTick`; the date itself is not held).
 * Everything else is blank, each with its reason: the court boxes and the conference date; the Children's Lawyer; each
 * party's age and birthdate and the family dates; the children; which issues are settled and which are not; the
 * incomes; the issues and facts, in the person's own words; the brief's questions and their details; an offer to
 * settle, if the person makes one; the signatures and their dates.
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

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const CONFERENCE_DATE = "the date of the settlement conference, as set by the court";
const ANSWERS = "the person's answers to the brief's questions, and their details, in their own words";
const PERSONAL = "each party's age and birthdate";
const RELATIONSHIP = "the dates the parties married, started living together and separated (or that they never lived together, or another arrangement, explained)";
const CHILDREN = "each child's full legal name, age, birthdate, grade or year and school, and whom they live with";
const SETTLED = "which issues in the case have been settled and which have not, as the person gives them";
const INCOMES = "each party's income and the year it is for";
const ISSUES = "the issues and facts for the settlement conference, in the person's own words";
const OFFER = "whether the person makes an offer to settle all or some of the issues, and its details";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

export const FAMILY_FORM_17C: FormMapDefinition = {
  id: "family/17C",
  court: "family",
  number: "17C",
  title: "Settlement Conference Brief",
  pdf: {
    file: "docs/sources/forms/flr-17c-sep23-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17c/flr-17c-sep23-en.pdf",
    sha256: "052215059690f7754130c516b7add8571ed67ff4d8f1f67869cd62cd3138efa1",
    fetched: "2026-12-12",
  },
  boxes: {
    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any) - Applicant(s)",
      lawyer: "Applicant(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any) - Respondent(s)",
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
    "Date of settlement conference": blank(FORM_BOX_WHY.fillByHand, CONFERENCE_DATE),
    "Name & address of Children’s Lawyer’s agent (street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)) and name of person represented": blank(FORM_BOX_WHY.fillByHandIfItApplies),
    // ---- The family history
    "Married on": marriedTick,
    // Each party's age and birthdate: 4 boxes.
    ...each([
      "Age - Applicant",
      "Birthdate: (d, m, y) - Applicant",
      "Age - Respondent",
      "Birthdate: (d, m, y) - Respondent",
    ], blank(FORM_BOX_WHY.fillByHand, PERSONAL)),
    // The family dates: 8 boxes.
    ...each([
      "Date - Married on",
      "Separated on",
      "Date - Seperated on",
      "Started living together on",
      "Date - Started living together on",
      "Never lived together",
      "Other",
      "Date - Other (explain)",
    ], blank(FORM_BOX_WHY.fillByHand, RELATIONSHIP)),
    // The children: 25 boxes.
    ...each([
      "Child’s full legal name 1",
      "Age 1",
      "Birthdate (d, m, y) 1",
      "Grade/Year and school 1",
      "Now living with 1",
      "Child’s full legal name 2",
      "Age 2",
      "Birthdate (d, m, y) 2",
      "Grade/Year and school 2",
      "Now living with 2",
      "Child’s full legal name 3",
      "Age 3",
      "Birthdate (d, m, y) 3",
      "Grade/Year and school 3",
      "Now living with 3",
      "Child’s full legal name 4",
      "Age 4",
      "Birthdate (d, m, y) 4",
      "Grade/Year and school 4",
      "Now living with 4",
      "Child’s full legal name 5",
      "Age 5",
      "Birthdate (d, m, y) 5",
      "Grade/Year and school 5",
      "Now living with 5",
    ], blank(FORM_BOX_WHY.childrenByHand, CHILDREN)),
    // Issues settled and not settled: 22 boxes.
    ...each([
      "decision-making responsibility",
      "parenting time",
      "contact",
      "spousal support",
      "child support",
      "restraining order",
      "possession of home",
      "ownership of property",
      "equalization of net family property",
      "Other - issues in this case that HAVE been settled",
      "Other (Specify) - issues in this case that HAVE been settled",
      "decision-making responsibility 2",
      "parenting time 2",
      "contact 2",
      "spousal support 2",
      "child support 2",
      "restraining order 2",
      "possession of home 2",
      "ownership of property 2",
      "equalization of net family property (Attach Form 13B: Net Family Property Statement)",
      "Other - issues in this case that have NOT yet been settled:",
      "Other (Specify) - issues in this case that have NOT yet been settled",
    ], blank(FORM_BOX_WHY.fillByHand, SETTLED)),
    // The incomes: 4 boxes.
    ...each([
      "Applicant income (0.00)",
      "Applicant income for the year (yy)",
      "Respondent income (0.00)",
      "Respondent income for the year (yy)",
    ], blank(FORM_BOX_WHY.fillByHand, INCOMES)),
    "Issues and facts for this settlement conference": blank(FORM_BOX_WHY.issuesInYourWords, ISSUES),
    // An offer to settle: 3 boxes.
    ...each([
      "offer to settle all issues",
      "offer to settle some of the issues",
      "Details of offer to settle",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, OFFER)),
    // The signatures of the party and the party's lawyer: 2 boxes.
    ...each([
      "Signature of party",
      "Signature of party’s lawyer",
    ], blank(FORM_BOX_WHY.signedByHand)),
    // Their dates: 2 boxes.
    ...each([
      "Date of party’s signature",
      "Date of lawyer’s signature",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    // The brief's questions: each yes or no, and the details, the person's own: 35 boxes.
    ...each([
      "No 1",
      "Yes 1",
      "Temporary or final order - give details",
      "an order dated",
      "Order date",
      "a written agreement that is attached",
      "No 3",
      "Yes 3",
      "Issues and details. Why are the issues urgent?",
      "Yes 4",
      "Give the tab/page number(s) of the parenting assessment",
      "No 4",
      "Details - why the assessment is not ready",
      "No 5",
      "Yes. (If yes, provide details such as: the type of expert evidence; whether the parties retained a joint expert)",
      "Detail the type of expert evidence",
      "No 2",
      "Yes 2",
      "No 6",
      "Yes 6",
      "Details - When will reports be provided",
      "Yes 7",
      "No 7",
      "Detail the Children’s Lawyer’s position",
      "Yes 8",
      "No 8",
      "Explain what has not been done 1",
      "Yes 9",
      "No 9",
      "Explain what has not been done 2",
      "No 10",
      "Yes 10",
      "Detail further procedural orders needed",
      "Number of days 1",
      "Number of days 2",
    ], blank(FORM_BOX_WHY.fillByHand, ANSWERS)),
  },
};
