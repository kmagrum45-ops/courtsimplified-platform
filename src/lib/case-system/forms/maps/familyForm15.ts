/**
 * FAMILY LAW RULES FORM 15, MOTION TO CHANGE (FLR 15, September 1, 2021; effective Dec. 1, 2021): every box of the
 * official PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-15-0921-en.pdf; test:form-maps checks every one has an entry here).
 *
 * The party asking to change a final order or agreement (the requesting party, from either side of the original case)
 * fills it in; the step family:both:asking-to-change-final-order lists it. Filled from the record:
 *   - each side of the case: full legal name, address, phone and email, and the lawyer if given
 *     (familyPartyBoxes.ts familySideBoxes, a box for each detail);
 *   - "Name of requesting party" (the person's own name) and "Name(s) of responding party(ies)" (the other side's names),
 *     once their side is known;
 *   - the municipality each of them lives in, from the record's city and province;
 *   - the requesting party's lawyer, if given.
 * Everything else is blank, each with its reason:
 *   - the court file number and the court office (not held in the record yet);
 *   - the order or agreement to change (its date, the judge, the agreement's name and date): not held;
 *   - the first court date, the date of issue and the clerk's signature, completed by the clerk;
 *   - an assignee of a support order, by hand if there is one;
 *   - the relationship dates, birth dates, the children and the incomes, by hand;
 *   - which terms the person asks to change and the changes, their own choice and words;
 *   - the affidavit (pages 5 to 7): sworn evidence, never filled from the story; the swearing and signatures;
 *   - the checklist on page 8, for the person's own use.
 *
 * Generated in part: the box lists below were written from the PDF's own box names (Lane B scratch script, 12 Dec 2026),
 * so each name is the PDF's exactly.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familySideBoxes, municipalityAndProvince } from "../familyPartyBoxes";
import { otherSideNamesBox, ownNameBox, partyBlank, you } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the order or the application)";
const FILE_NUMBER = "the court file number of the case";
const ORDER = "the final order or agreement the person asks to change: whether it is an order, an agreement or a recalculation, its date, and the judge or the agreement's name";
const ASSIGNEE = "an assignee of the support order (an agency the support is owed to), if there is one: its name, address, phone and email, and its lawyer";
const FAMILY_DATES = "the dates the parties started living together, married and separated, and each party's birth date";
const CHILDREN = "each child's full legal name, birthdate, municipality, whom the child lives with now, and whether a change of support is asked for that child";
const INCOME = "each party's income and its sources for the last three years";
const CHANGES = "which terms the person asks to change (decision-making responsibility, parenting time, contact, child support, special expenses, spousal support or other) and the changes, each the person's own choice and words";
const SWORN = "what the person swears or affirms in the affidavit: whether the order is being followed, the facts for the change, support owed, when the change should start and why, and the circumstances (sworn evidence: never filled from the story)";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromOrder, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromOrder, COURT_OFFICE);
const byClerk = blank(FORM_BOX_WHY.completedWhenMotionIssued);
const checklist = blank(FORM_BOX_WHY.ownChecklist);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/** FILE_NUMBERS: 7 boxes. */
const FILE_NUMBERS: readonly string[] = [
  "Court File Number, page 1",
  "Court File Number, page 2",
  "Court File Number, page 3",
  "Court File Number, page 4",
  "Court File Number, page 5",
  "Court File Number, page 6",
  "Court File Number, page 7",
];

/** COURT_BOXES: 2 boxes. */
const COURT_BOXES: readonly string[] = [
  "Name of court",
  "Court office address",
];

/** The order or agreement to change: 8 boxes. */
const ORDER_BOXES: readonly string[] = [
  "Name of Justice",
  "Date of final order",
  "the final order",
  "the agreement",
  "the orderagreement recalculated by the online Child Support Service",
  "Name of agreement",
  "Date of agreement",
  "Date of order/agreement",
];

/** The first court date, the date of issue and the clerk's signature: 9 boxes. */
const CLERK_BOXES: readonly string[] = [
  "THE FIRST COURT DATE IS",
  "First court date",
  "Time of first court date",
  "a.m",
  "p.m",
  "NO COURT DATE HAS BEEN SET FOR THIS CASE",
  "Date of issue by the clerk of the court",
  "Court address",
  "Signature of clerk of the court",
];

/** ASSIGNEE_BOXES: 8 boxes. */
const ASSIGNEE_BOXES: readonly string[] = [
  "Assignee of Support Order - full legal name",
  "Assignee of Support Order - address",
  "Assignee of Support Order - phone & fax",
  "Assignee of Support Order - email",
  "Assignee's Lawyer - name",
  "Assignee's Lawyer - address",
  "Assignee's Lawyer - phone & fax",
  "Assignee's Lawyer - email",
];

/** CHILDREN_BOXES: 20 boxes. */
const CHILDREN_BOXES: readonly string[] = [
  "Child 1 - Full legal name",
  "Child 1 - Birthdate (d, m, y)",
  "Child 1 - Municipality & province",
  "Child 1 - Now living with (name of person and relationship to child)",
  "Child 1 - Change of support being requested, yes or no",
  "Child 2 - Full legal name",
  "Child 2 - Birthdate (d, m, y)",
  "Child 2 - Municipality & province",
  "Child 2 - Now living with (name of person and relationship to child)",
  "Child 2 - Change of support being requested, yes or no",
  "Child 3 - Full legal name",
  "Child 3 - Birthdate (d, m, y)",
  "Child 3 - Municipality & province",
  "Child 3 - Now living with (name of person and relationship to child)",
  "Child 3 - Change of support being requested, yes or no",
  "Child 4 - Full legal name",
  "Child 4 - Birthdate (d, m, y)",
  "Child 4 - Municipality & province",
  "Child 4 - Now living with (name of person and relationship to child)",
  "Child 4 - Change of support being requested, yes or no",
];

/** What the person asks to change: 9 boxes. */
const CHANGE_TICKS: readonly string[] = [
  "decision-making responsibility",
  "child support - table amount",
  "child support - special or extraordinary expenses",
  "parenting time",
  "spousal support",
  "contact",
  "other",
  "List types of expenses",
  "Details of other change",
];

/** Page 3: each current term and the change asked for: 14 boxes. */
const CHANGE_TERMS: readonly string[] = [
  "Current term 1",
  "Requested change 1",
  "Current term 2",
  "Requested change 2",
  "Current term 3",
  "Requested change 3",
  "Current term 4",
  "Requested change 4",
  "Current term 5",
  "Requested change 5",
  "Current term 6",
  "Requested change 6",
  "Current term 7",
  "Requested change 7",
];

/** PAGE_4_SIGNATURES: 2 boxes. */
const PAGE_4_SIGNATURES: readonly string[] = [
  "Requesting party's signature",
  "Lawyer's signature",
];

/** PAGE_4_DATES: 2 boxes. */
const PAGE_4_DATES: readonly string[] = [
  "Date of lawyer's signature",
  "Date of requesting party's signature",
];

/** Pages 5 to 7: the affidavit: 19 boxes. */
const SWORN_BOXES: readonly string[] = [
  "Yes 1",
  "No 1",
  "Details - Are you and the responding party following the current order/agreement",
  "Facts that show why the court should change the order/agreement",
  "Child support owed to recipient (0.00)",
  "Child support owed to any assignee(s) (0.00)",
  "Spousal support owed to recipient (0.00)",
  "Spousal support owed to any assignee(s) (0.00)",
  "Today",
  "Before today",
  "Give exact date (d, m, y)",
  "Date you first asked the responding party for updated income information or to change support",
  "No 3",
  "Yes 3",
  "Details - Did the responding party do anything to make it difficult for you to know if support should change",
  "Details - Why didn’t you ask the court to change support sooner",
  "Yes 2",
  "No 2",
  "Your circumstances and the childs circumstances that support this request",
];

/** SWEARING_BOXES: 5 boxes. */
const SWEARING_BOXES: readonly string[] = [
  "municipality",
  "province, state or country",
  "date sworn/affirmed",
  "Sworn/Affirmed",
  "Name of commissioner for taking affidavits, if necessary",
];

/** SWEARING_SIGNATURES: 2 boxes. */
const SWEARING_SIGNATURES: readonly string[] = [
  "Signature",
  "Signature of commissioner for taking affidavits",
];

/** Page 8: the checklist: 17 boxes. */
const CHECKLIST: readonly string[] = [
  "the final court order you want to change or",
  "the agreement that you want to change You can only use this form to change support terms in an agreement that",
  "A copy of any Notice of Recalculation from the online Child Support Service",
  "If you are asking to change your parenting or contact arrangement a completed Affidavit decisionmaking",
  "If you are asking to change child support or spousal support",
  "A completed Financial Statement Form 13 including specific financial documents You do not need this form if you",
  "A Confirmation of Assignment form You can find this form at the court office or online at wwwformsssbgovonca If your",
  "A current schedule of arrears from the Family Responsibility Office FRO if your case is registered with FRO You",
  "Get someone other than you who is at least 18 years old to serve a copy of all your completed courtissued",
  "Complete and file an Affidavit of Service Form 6B with the court",
  "Complete the following forms",
  "Serve a copy of all your completed forms on the other party",
  "Complete an Affidavit of Service Form 6B",
  "File all your completed forms and the Affidavit of Service with the court",
  "Response to Motion to Change Form 15B",
  "An Affidavit decisionmaking responsibility parenting time contact Form 351 if you or the other party is",
  "A Financial Statement Form 13 if you or the other party is asking to change any child support or spousal support",
];

/**
 * Each box's section, where the PDF tells boxes apart only by a number in their names (site owner, 18 Dec 2026, C1: "give
 * vague ones their section"; maps/boxSections.ts): the words printed by the box on its page of the official PDF.
 * test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "Yes 1": "12. Are you and the responding party following the current order/agreement?",
  "No 1": "12. Are you and the responding party following the current order/agreement?",
  "Yes 2": "14. Is support owed under the current order/agreement?",
  "No 2": "14. Is support owed under the current order/agreement?",
  "Yes 3": "b. Did the responding party do anything to make it difficult for you to know if support should change?",
  "No 3": "b. Did the responding party do anything to make it difficult for you to know if support should change?",
};

export const FAMILY_FORM_15: FormMapDefinition = {
  id: "family/15",
  court: "family",
  number: "15",
  title: "Motion to Change",
  pdf: {
    file: "docs/sources/forms/flr-15-0921-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/15/flr-15-0921-en.pdf",
    sha256: "f9f987e040e2b5e0330a3a346044d7ff5d48c8af051c488a84eb49937908cf0d",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    // ---- The parties (filled from the record): a box for each detail of each side, and of its lawyer
    ...familySideBoxes({
      name: "Applicant(s) - full legal name", address: "Applicant(s) - address", phone: "Applicant(s) - phone & fax", email: "Applicant(s) - email",
      lawyerName: "Applicant(s) Lawyer - name", lawyerAddress: "Applicant(s) Lawyer - address", lawyerPhone: "Applicant(s) Lawyer - phone & fax", lawyerEmail: "Applicant(s) Lawyer - email",
    }, applicants, "applicants", "applicant", false),
    ...familySideBoxes({
      name: "Respondent(s) - full legal name", address: "Respondent(s) - address", phone: "Respondent(s) - phone & fax", email: "Respondent(s) - email",
      lawyerName: "Responndent(s) Lawyer - name", lawyerAddress: "Responndent(s) Lawyer - address", lawyerPhone: "Responndent(s) Lawyer - phone & fax", lawyerEmail: "Responndent(s) Lawyer - email",
    }, respondents, "respondents", "respondent", false),
    // ---- The court file number, on every page
    ...each(FILE_NUMBERS, fileNumber),
    ...each(COURT_BOXES, court),
    // ---- Page 1: who asks, and of whom
    "Name of requesting party": ownNameBox(partyBlank),
    "Name(s) of responding party(ies)": otherSideNamesBox,
    ...each(ORDER_BOXES, blank(FORM_BOX_WHY.fillByHand, ORDER)),
    ...each(CLERK_BOXES, byClerk),
    ...each(ASSIGNEE_BOXES, blank(FORM_BOX_WHY.fillByHandIfItApplies, ASSIGNEE)),
    // ---- Page 2: the family
    // FAMILY_DATE_BOXES: 5 boxes.
    ...each([
      "Date parties started living together",
      "Date parties married",
      "Date parties separated",
      "Requesting party’s birth date",
      "Responding party’s birth date",
    ], blank(FORM_BOX_WHY.fillByHand, FAMILY_DATES)),
    "Municipality requesting party lives in": { kind: "fill", fact: "the person's own city and province (parties: you)", read: (ctx) => municipalityAndProvince(you(ctx)) || null, missing: { what: "your city or town and province", addAt: "parties" }, blankWhen: partyBlank },
    "Municipality responding party lives in": { kind: "fill", fact: "the other side's city and province (parties: the other side, one party)", read: (ctx) => (ctx.others.length === 1 ? municipalityAndProvince(ctx.others[0]) || null : null), missing: { what: "the other party's city or town and province", addAt: "parties" }, blankWhen: partyBlank },
    ...each(CHILDREN_BOXES, blank(FORM_BOX_WHY.childrenByHand, CHILDREN)),
    // INCOME_BOXES: 15 boxes.
    ...each([
      "Year 1",
      "Requesting party’s income source 1",
      "Responding party’s income source 1",
      "Year 2",
      "Requesting party’s income source 2",
      "Responding party’s income source 2",
      "Year 3",
      "Requesting party’s income source 3",
      "Responding party’s income source 3",
      "Requesting party’s income (0.00) 1",
      "Requesting party’s income (0.00) 2",
      "Requesting party’s income (0.00) 3",
      "Responding party’s income (0.00) 1",
      "Responding party’s income (0.00) 2",
      "Responding party’s income (0.00) 3",
    ], blank(FORM_BOX_WHY.fillByHand, INCOME)),
    ...each(CHANGE_TICKS, blank(FORM_BOX_WHY.ordersYouAskFor, CHANGES)),
    ...each(CHANGE_TERMS, blank(FORM_BOX_WHY.ordersInYourWords, CHANGES)),
    // ---- Page 4: signatures
    "Name of requesting party’s lawyer": { kind: "fill", fact: "the person's own lawyer, if given (parties: you)", read: (ctx) => (you(ctx)?.details.repName ?? "").trim() || null, missing: { what: "your lawyer's name", addAt: "parties" }, optional: true },
    ...each(PAGE_4_SIGNATURES, blank(FORM_BOX_WHY.signedByHand)),
    ...each(PAGE_4_DATES, blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each(SWORN_BOXES, blank(FORM_BOX_WHY.fillByHand, SWORN)),
    ...each(SWEARING_BOXES, blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each(SWEARING_SIGNATURES, blank(FORM_BOX_WHY.signedByHand)),
    ...each(CHECKLIST, checklist),
  }),
};
