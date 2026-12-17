/**
 * FAMILY LAW RULES FORM 15C, CONSENT MOTION TO CHANGE (FLR 15C, December 1, 2020; effective March 1, 2021): every box of
 * the official PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/form-15c-en-dec20.pdf; test:form-maps checks every one has an entry here).
 *
 * The parties fill it in together when they agree to change a final order or agreement, and each signs it; the step
 * family:both:asking-to-change-final-order lists it. Filled from the record:
 *   - each side of the case: full legal name, address, phone and email, and the lawyer if given
 *     (familyPartyBoxes.ts familySideBoxes, a box for each detail);
 *   - each side's lawyer's name in the lawyers' certificates, if given.
 * Everything else is blank, each with its reason:
 *   - the court file number and the court office (not held in the record yet);
 *   - an assignee of a support order, by hand if there is one;
 *   - the children, by hand;
 *   - every term the parties agree to (decision-making responsibility, parenting time, contact, child support, special
 *     expenses, spousal support, support owed, the order to change), and the schedule of proposed changes: the parties'
 *     own choice and words; three of them are radio buttons, which no map fills;
 *   - the signatures, the witnesses and the dates.
 *
 * Generated in part: the box lists below were written from the PDF's own box names (Lane B scratch script, 12 Dec 2026),
 * so each name is the PDF's exactly.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import type { Party } from "../../parties/parties";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familySideBoxes } from "../familyPartyBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the order or the application)";
const FILE_NUMBER = "the court file number of the case";
const ASSIGNEE = "an assignee of the support order (an agency the support is owed to), if there is one: its name, address, phone and email, and its lawyer, and its consent";
const CHILDREN = "each child's full legal name, birthdate, age and sex";
const TERMS = "the terms both parties agree to: the order or agreement to change, decision-making responsibility, parenting time, contact, child support, special expenses, spousal support and support owed, and the schedule of proposed changes, each the parties' own choice and words";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromOrder, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromOrder, COURT_OFFICE);
const radio = blank(FORM_BOX_WHY.radioByHand);
const signed = blank(FORM_BOX_WHY.signedWitnessedByHand);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;
/** A side's lawyers' names, as given; "" when none is. */
const lawyers = (parties: readonly Party[]) => parties.map((party) => (party.details.repName ?? "").trim()).filter(Boolean).join("; ");

/** FILE_NUMBERS: 1 boxes. */
const FILE_NUMBERS: readonly string[] = [
  "Court File Number",
];

/** COURT_BOXES: 2 boxes. */
const COURT_BOXES: readonly string[] = [
  "Court office address",
  "Name of court",
];

/** ASSIGNEE_BOXES: 8 boxes. */
const ASSIGNEE_BOXES: readonly string[] = [
  "Assignee full legal name",
  "Assignee address",
  "Assignee phone & fax",
  "Assignee email",
  "Assignee lawyer name",
  "Assignee lawyer address",
  "Assignee lawyer phone & fax",
  "Assignee lawyer email",
];

/** CHILDREN_BOXES: 16 boxes. */
const CHILDREN_BOXES: readonly string[] = [
  "Childs full legal nameRow1",
  "Birthdate d m yRow1",
  "AgeRow1",
  "SexRow1",
  "Childs full legal nameRow2",
  "Birthdate d m yRow2",
  "AgeRow2",
  "SexRow2",
  "Childs full legal nameRow3",
  "Birthdate d m yRow3",
  "AgeRow3",
  "SexRow3",
  "Childs full legal nameRow4",
  "Birthdate d m yRow4",
  "AgeRow4",
  "SexRow4",
];

/** Radio-button groups (financial statements filed; the kind of child support order; whether it is the table amount): 3 boxes. */
const RADIOS: readonly string[] = [
  "Are we filing financial statements with the court?",
  "We agree to an order for child support that is",
  "is or is not",
];

/** Pages 1 to 3 and 5: the terms both parties agree to: 100 boxes. */
const TERMS_BOXES: readonly string[] = [
  "We have attached the existing final order or support agreement and ask the court to make an order that changesthat order or agreement as set out below",
  "We agree that the party shall have decision-making responsibility for the following child(ren) as described in the attached schedule",
  "Since the order/agreement for child support was made, a Notice of Recalculation was issued by the",
  "date",
  "name(s) of person(s) or party(ies)",
  "name(s) of person(s) or party(ies)_2",
  "We agree that the party shall have parenting time as described in the attached schedule",
  "We agree that the party shall have contact as described in the attached schedule",
  "name(s) and birthdate(s) of child(ren)",
  "name(s) of person(s) or party(ies)_3",
  "name(s) and birthdate(s) of child(ren)_2",
  "annual income",
  "name of party",
  "Based on the payors annual income of",
  "Starting on date",
  "Complete only if the parties are agreeing to special or extraordinary expenses The recipients total annual income is",
  "The order or agreement for child support with respect to the children names and birthdates of children",
  "name of party_2",
  "dollar amount",
  "name(s) and birthdate(s) of child(ren)_3",
  "date_2",
  "date_3",
  "name of party_3",
  "name of party_4",
  "dollar amount_2",
  "Childs nameRow1",
  "Type of expenseRow1",
  "Total amount of expenseRow1",
  "Terms of Payment frequency of payment date due etc",
  "Childs nameRow2",
  "Type of expenseRow2",
  "Total amount of expenseRow2",
  "Terms of Payment frequency of payment date due etc_2",
  "Childs nameRow3",
  "Type of expenseRow3",
  "Total amount of expenseRow3",
  "Terms of Payment frequency of payment date due etc_3",
  "Childs nameRow4",
  "Type of expenseRow4",
  "Total amount of expenseRow4",
  "Terms of Payment frequency of payment date due etc_4",
  "Childs nameRow5",
  "Type of expenseRow5",
  "Total amount of expenseRow5",
  "Terms of Payment frequency of payment date due etc_5",
  "annual income_2",
  "name(s) and birthdate(s) of child(ren)_4",
  "date_4",
  "date_5",
  "Payor's shareRow1",
  "Payor's shareRow2",
  "Payor's shareRow3",
  "Payor's shareRow4",
  "Payor's shareRow5",
  "following reasons",
  "The child support owed to name of recipient",
  "name of recipient",
  "dollar amount_3",
  "date_6",
  "name of payor",
  "name of recipient_2",
  "dollar amount_4",
  "date_7",
  "The child support owed to name of agency or other person",
  "name of agency or other person",
  "dollar amount_5",
  "date_8",
  "name of payor_2",
  "name of agency or other person_2",
  "dollar amount_6",
  "date_9",
  "Name of party",
  "name of party_5",
  "name of party_6",
  "dollar amount_7",
  "date_10",
  "The order or agreement for spousal support dated",
  "date_11",
  "date_12",
  "The spousal support owed to name of recipient",
  "name of recipient_3",
  "dollar amount_8",
  "date_13",
  "name of payor_3",
  "name of recipient_4",
  "dollar amount_9",
  "date_14",
  "The spousal support owed to name of agency or other person",
  "name of agency or other person_3",
  "dollar amount_10",
  "date_15",
  "name of payor_4",
  "name of recipient_5",
  "dollar amount_11",
  "date_16",
  "specify which paragraphs of the order are to be changed",
  "name of judge",
  "date_17",
  "give details of the order you want the court to make",
  "Schedule of proposed changes",
];

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "Date_18": "LAWYER’S CERTIFICATE — and I am the applicant’s lawyer in this case",
  "Date_19": "LAWYER’S CERTIFICATE — and I am the respondent’s lawyer in this case",
  "date": "3. Notice of Recalculation was issued by the online Child Support Service dated",
  "name(s) of person(s) or party(ies)": "4. shall have decision-making responsibility",
  "name(s) of person(s) or party(ies)_2": "shall have parenting time with",
  "name(s) and birthdate(s) of child(ren)": "shall have parenting time with",
  "name(s) of person(s) or party(ies)_3": "shall have contact with",
  "name(s) and birthdate(s) of child(ren)_2": "shall have contact with",
  "annual income": "7. Based on the payor’s annual income of $",
  "name of party": "7. Based on the payor’s annual income of $",
  "name of party_2": "7. shall pay to",
  "dollar amount": "7. per month",
  "name(s) and birthdate(s) of child(ren)_3": "7. for the following child(ren)",
  "date_2": "7. with payments to begin on (date)",
  "date_3": "7. Starting on (date)",
  "name of party_3": "7. Starting on (date)",
  "name of party_4": "7. following special or extraordinary expenses",
  "dollar amount_2": "7. following special or extraordinary expenses",
  "Terms of Payment frequency of payment date due etc_2": "7. following special or extraordinary expenses (line 1 of 4)",
  "Terms of Payment frequency of payment date due etc_3": "7. following special or extraordinary expenses (line 2 of 4)",
  "Terms of Payment frequency of payment date due etc_4": "7. following special or extraordinary expenses (line 3 of 4)",
  "Terms of Payment frequency of payment date due etc_5": "7. following special or extraordinary expenses (line 4 of 4)",
  "annual income_2": "7. The recipient’s total annual income is",
  "name(s) and birthdate(s) of child(ren)_4": "7. The order or agreement for child support",
  "date_4": "7. The order or agreement for child support — dated",
  "date_5": "7. The order or agreement for child support — shall be terminated as of (date)",
  "name of recipient": "8. The child support owed to (name of recipient)",
  "dollar amount_3": "8. The child support owed to (name of recipient) — fixed at $",
  "date_6": "8. The child support owed to (name of recipient) — as of (date)",
  "name of payor": "8. The child support owed to (name of recipient)",
  "name of recipient_2": "8. The child support owed to (name of recipient) — shall pay (name of recipient)",
  "dollar amount_4": "8. The child support owed to (name of recipient) — per month",
  "date_7": "8. The child support owed to (name of recipient) — with payments to begin on (date)",
  "name of agency or other person": "8. The child support owed to (name of agency or other person)",
  "dollar amount_5": "8. The child support owed to (name of agency or other person) — fixed at $",
  "date_8": "8. The child support owed to (name of agency or other person) — as of (date)",
  "name of payor_2": "8. The child support owed to (name of agency or other person)",
  "name of agency or other person_2": "8. The child support owed to (name of agency or other person) — shall pay (name of agency or other person)",
  "dollar amount_6": "8. The child support owed to (name of agency or other person) — per month",
  "date_9": "8. The child support owed to (name of agency or other person) — with payments to begin on (date)",
  "Name of party": "9. We agree that the spousal support payments should be as follows (tick box)",
  "name of party_5": "9. shall pay to",
  "name of party_6": "9. the amount of",
  "dollar amount_7": "9. per month",
  "date_10": "9. with payments to begin on (date)",
  "date_11": "9. The order or agreement for spousal support, dated",
  "date_12": "9. The order or agreement for spousal support — shall be terminated as of",
  "dollar amount_8": "10. The spousal support owed to (name of recipient) — fixed at $",
  "date_13": "10. The spousal support owed to (name of recipient) — as of (date)",
  "name of payor_3": "10. The spousal support owed to (name of recipient)",
  "name of recipient_4": "10. The spousal support owed to (name of recipient) — shall pay (name of recipient)",
  "dollar amount_9": "10. The spousal support owed to (name of recipient) — per month",
  "date_14": "10. The spousal support owed to (name of recipient) — with payments to begin on (date)",
  "name of agency or other person_3": "10. The spousal support owed to (name of agency or other person)",
  "dollar amount_10": "10. The spousal support owed to (name of agency or other person) — shall be fixed at $",
  "date_15": "10. The spousal support owed to (name of agency or other person) — as of (date)",
  "name of payor_4": "10. The spousal support owed to (name of agency or other person)",
  "name of recipient_5": "10. The spousal support owed to (name of agency or other person) — shall pay (name of recipient)",
  "dollar amount_11": "10. The spousal support owed to (name of agency or other person) — per month",
  "date_16": "10. The spousal support owed to (name of agency or other person) — with payments to begin on (date)",
  "date_17": "11. of Justice (name of judge) — dated",
};

export const FAMILY_FORM_15C: FormMapDefinition = {
  id: "family/15C",
  court: "family",
  number: "15C",
  title: "Consent Motion to Change",
  pdf: {
    file: "docs/sources/forms/form-15c-en-dec20.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/15c/form-15c-en-dec20.pdf",
    sha256: "c41e02463eb1ed26badce383871f9262e398750f380405b545502b7ce3d36326",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    // ---- The parties (filled from the record): a box for each detail of each side, and of its lawyer
    ...familySideBoxes({
      name: "Applicant full legal name", address: "Applicant address", phone: "Applicant phone & fax", email: "Applicant email",
      lawyerName: "Applicant lawyer name", lawyerAddress: "Applicant lawyer address", lawyerPhone: "Applicant lawyer phone & fax", lawyerEmail: "Applicant lawyer email",
    }, applicants, "applicants", "applicant", false),
    ...familySideBoxes({
      name: "Respondent full legal name", address: "Respondent address", phone: "Respondent phone & fax", email: "Respondent email",
      lawyerName: "Respondent lawyer name", lawyerAddress: "Respondent lawyer address", lawyerPhone: "Respondent lawyer phone & fax", lawyerEmail: "Respondent lawyer email",
    }, respondents, "respondents", "respondent", false),
    // ---- The court file number, on every page
    ...each(FILE_NUMBERS, fileNumber),
    ...each(COURT_BOXES, court),
    ...each(ASSIGNEE_BOXES, blank(FORM_BOX_WHY.fillByHandIfItApplies, ASSIGNEE)),
    ...each(CHILDREN_BOXES, blank(FORM_BOX_WHY.childrenByHand, CHILDREN)),
    ...each(RADIOS, radio),
    // ---- Page 4: the lawyers' certificates, the signatures and the witnesses
    "applicant's lawyer name": { kind: "fill", fact: "the applicants' lawyer, if given (parties: applicants)", read: (ctx) => lawyers(applicants(ctx)) || null, missing: { what: "the applicant's lawyer", addAt: "parties" }, optional: true },
    "respondent's lawyer name": { kind: "fill", fact: "the respondents' lawyer, if given (parties: respondents)", read: (ctx) => lawyers(respondents(ctx)) || null, missing: { what: "the respondent's lawyer", addAt: "parties" }, optional: true },
    // Signatures, witnesses and dates: 21 boxes (inline: a box name starts with a role word, test:side-one-owner).
    ...each(["Applicants signature", "Signature of witness", "Address of witness", "Telephone number of witness", "Respondents signature", "Signature of witness_2", "Address of witness_2", "Telephone number of witness_2", "Signature of person authorized to sign on behalf of assignee", "Print name and title of person signing the consent", "Witnesss signature", "Name of witness type or print legibly", "Date_18", "Lawyers signature", "Date_19", "Lawyers signature_2", "Date of applicant's signature", "Date of respondent's signature", "Type or print name of witness to applicant's signature", "Type or print name of witness to respondent's signature", "Date of signature",], signed),
    // ---- The terms the parties agree to
    ...each(TERMS_BOXES, blank(FORM_BOX_WHY.ordersInYourWords, TERMS)),
  }),
};
