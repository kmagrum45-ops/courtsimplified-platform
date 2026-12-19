/**
 * FAMILY LAW RULES FORM 15B, RESPONSE TO MOTION TO CHANGE (FLR 15B, December 1, 2020; effective March 1, 2021): every
 * box of the official PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/form-15b-en-dec20.pdf; test:form-maps checks every one has an entry here).
 *
 * The party served with a motion to change (the responding party, from either side of the original case) fills it in;
 * the step family:both:served-with-motion-to-change lists it. Filled from the record:
 *   - each side of the case: full legal name, address, phone and email, and the lawyer if given
 *     (familyPartyBoxes.ts familySideBoxes, a box for each detail);
 *   - "My name is" (the person's own name) and "I live in" (their city and province), once their side is known;
 *   - the lawyer's name in the lawyer's certificate, if a lawyer is given.
 * Everything else is blank, each with its reason:
 *   - the court file number and the court office (not held in the record yet);
 *   - an assignee of a support order, by hand if there is one;
 *   - whether to convert the motion under the Divorce Act, which claims the person agrees or disagrees with and why,
 *     and whether they ask that the rest be dismissed: their own choice and words;
 *   - the incomes and the support details (payor or recipient, assignment), by hand; two of them are radio buttons,
 *     which no map fills;
 *   - any different change the person asks for, their own choice and words;
 *   - the affidavit (pages 4 to 6): sworn evidence, never filled from the story; the swearing and signatures;
 *   - the checklist on page 7, for the person's own use.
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
import { ownNameBox, partyBlank, you } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the motion to change)";
const FILE_NUMBER = "the court file number on the motion to change";
const ASSIGNEE = "an assignee of the support order (an agency the support is owed to), if there is one: its name, address, phone and email, and its lawyer";
const CONVERT = "whether the person asks to convert the motion to change support from s. 17 to s. 18.1 of the Divorce Act, their own choice";
const POSITION = "which claims in paragraph 11 of the motion to change the person agrees and disagrees with, the facts they disagree with and why, and whether they ask that the rest be dismissed, each the person's own choice and words";
const SUPPORT = "the support details: each party's income and its sources for the last three years, whether the person is the payor or the recipient, whether the order is assigned, and any Notice of Recalculation's date";
const CHANGES = "any different or additional change the person asks for (the terms, the current terms and the changes), their own choice and words";
const SWORN = "what the person swears or affirms in the affidavit: whether the order is being followed, the facts, support owed, when a change in support should start and why, and the circumstances (sworn evidence: never filled from the story)";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromMotionToChange, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromMotionToChange, COURT_OFFICE);
const radio = blank(FORM_BOX_WHY.radioByHand);
const checklist = blank(FORM_BOX_WHY.ownChecklist);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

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
  "Assignee's full legal name",
  "Assignee's address",
  "Assignee's phone & fax",
  "Assignee's email",
  "Assignee lawyer's name",
  "Assignee lawyer's address",
  "Assignee lawyer's phone & fax",
  "Assignee lawyer's email",
];

/** CONVERT_TICK: 1 boxes. */
const CONVERT_TICK: readonly string[] = [
  "I request to convert this motion to change support from s 17 to s 181 of the Divorce Act You can make this request only",
];

/** Paragraphs 5 to 8: what the person agrees and disagrees with: 26 boxes. */
const POSITION_BOXES: readonly string[] = [
  "I agree with the following claims made by the requesting party at paragraph 11 of their Motion to Change Form",
  "I disagree with the following claims made by the requesting party at paragraph 11 of their Motion to Change",
  "claim 1",
  "claim 2",
  "claim 3",
  "claim 4",
  "claim 5",
  "claim 6",
  "claim 7",
  "claim 8",
  "claim 9",
  "claim 10",
  "claim 1_1",
  "claim 2_1",
  "claim 3_1",
  "claim 4_1",
  "claim 5_1",
  "claim 6_1",
  "claim 7_1",
  "claim 8_1",
  "claim 9_1",
  "claim 10_1",
  "briefly explain why you do not think that the current orderagreement should be changed",
  "I also disagree with the following facts in the requesting partys Motion to Change Form Form 15 briefly",
  "briefly explain what information you do not agree with and explain why",
  "I am asking that the motion to change except the parts that I agree with be dismissed with costs",
];

/** Radio-button groups ("I am the" payor or recipient; the assignment; the yes-or-no questions of the affidavit): 6 boxes. */
const RADIOS: readonly string[] = [
  "I am the",
  "I have attached a completed confirmation of assignment form, returned to me by the Ontario Ministry of Children, Community and Social Services showing that:",
  "Are you and the other party following the current order/agreement?",
  "Is support owed under the current order/agreement?",
  "When do you want the change in support to start? (check one)",
  "Did the other party do anything to make it difficult for you to know if support should change?",
];

/** Paragraph 10: a different change: 23 boxes. */
const CHANGE_BOXES: readonly string[] = [
  "decisionmaking responsibility",
  "child support  table amount",
  "child support  special or extraordinary expenses",
  "parenting time",
  "spousal support",
  "contact",
  "other give details",
  "Current term",
  "Requested change",
  "Current term_2",
  "Requested change_2",
  "Current term_3",
  "Requested change_3",
  "Current term_4",
  "Requested change_4",
  "Current term_5",
  "Requested change_5",
  "Current term_6",
  "Requested change_6",
  "Current term_7",
  "Requested change_7",
  "list type of expenses",
  "give details",
];

/** Pages 4 to 6: the affidavit: 11 boxes. */
const SWORN_BOXES: readonly string[] = [
  "No. (Give details in the box below.)",
  "Briefly give the facts that show why the court should change the order/agreement, including how your situation has changed since the orderagreement was made",
  "child support owed to recipient",
  "child support owed to any assignee(s)",
  "spousal support owed to recipient",
  "spousal support owed to any assignee(s)",
  "give exact date: d, m, y",
  "What date did you first ask the other party for updated income information or to change support",
  "Yes. (Give details in the box below.)",
  "Why didn’t you ask the court to change support sooner?",
  "What are your circumstances and the child’s circumstances that support this request?",
];

/** SWEARING_BOXES: 4 boxes. */
const SWEARING_BOXES: readonly string[] = [
  "municipality",
  "province state or country",
  "date",
  "Commissioner for taking affidavits",
];

/** LAWYER_SIGNATURE: 2 boxes. */
const LAWYER_SIGNATURE: readonly string[] = [
  "date_2",
  "Lawyers signature",
];

/** Page 7: the checklist: 7 boxes. */
const CHECKLIST: readonly string[] = [
  "Complete the following forms",
  "Response to Motion to Change (Form 15B)",
  "An Affidavit (decision-making responsibility, parenting time, contact) (Form 35.1) if you or the other party is asking to change your parenting or contact arrangement",
  "A Financial Statement (Form 13) if you or the other party is asking to change any child support or spousal support that you pay",
  "Serve a copy of all your completed forms on the other party",
  "Complete an Affidavit of Service (Form 6B)",
  "File all your completed forms and the Affidavit of Service with the court",
];

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "claim 1": "4. I agree with the following claims",
  "claim 2": "4. I agree with the following claims",
  "claim 3": "4. I agree with the following claims",
  "claim 4": "4. I agree with the following claims",
  "claim 5": "4. I agree with the following claims",
  "claim 6": "4. I agree with the following claims",
  "claim 7": "4. I agree with the following claims",
  "claim 8": "4. I agree with the following claims",
  "claim 9": "4. I agree with the following claims",
  // The PDF describes 10_1 as "undefined" (maps/labelCorrections.ts shows it as "claim 10"), so the pair was not told apart.
  "claim 10": "4. I agree with the following claims",
  "claim 1_1": "5. I disagree with the following claims",
  "claim 2_1": "5. I disagree with the following claims",
  "claim 3_1": "5. I disagree with the following claims",
  "claim 4_1": "5. I disagree with the following claims",
  "claim 5_1": "5. I disagree with the following claims",
  "claim 6_1": "5. I disagree with the following claims",
  "claim 7_1": "5. I disagree with the following claims",
  "claim 8_1": "5. I disagree with the following claims",
  "claim 9_1": "5. I disagree with the following claims",
  "claim 10_1": "5. I disagree with the following claims",
  "Income sources for example employer self employment social assistance etc_2": "Responding party’s income (line 1 of 3)",
  "Income sources for example employer self employment social assistance etc_3": "Requesting party’s income (line 2 of 3)",
  "Income sources for example employer self employment social assistance etc_4": "Responding party’s income (line 2 of 3)",
  "Income sources for example employer self employment social assistance etc_5": "Requesting party’s income (line 3 of 3)",
  "Income sources for example employer self employment social assistance etc_6": "Responding party’s income (line 3 of 3)",
  "Current term": "11. a.",
  "Requested change": "11. a.",
  "Current term_2": "11. b.",
  "Requested change_2": "11. b.",
  "Current term_3": "11. c.",
  "Requested change_3": "11. c.",
  "Current term_4": "11. d.",
  "Requested change_4": "11. d.",
  "Current term_5": "11. e.",
  "Requested change_5": "11. e.",
  "Current term_6": "11. f.",
  "Requested change_6": "11. f.",
  "Current term_7": "11. g.",
  "Requested change_7": "11. g.",
  "date": "RESPONDING PARTY’S CERTIFICATE",
  "date_2": "LAWYER’S CERTIFICATE",
};

export const FAMILY_FORM_15B: FormMapDefinition = {
  id: "family/15B",
  court: "family",
  number: "15B",
  title: "Response to Motion to Change",
  pdf: {
    file: "docs/sources/forms/form-15b-en-dec20.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/15b/form-15b-en-dec20.pdf",
    sha256: "5f2c5d5b58bfcb1a7feb122bdbd214b61643b8ab311a85645049a9a80f87f784",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    // ---- The parties (filled from the record): a box for each detail of each side, and of its lawyer
    ...familySideBoxes({
      name: "Applicant's full legal name", address: "Applicant's address", phone: "Applicant's phone & fax", email: "Applicant's email",
      lawyerName: "Applicant lawyer's name", lawyerAddress: "Applicant lawyer's address", lawyerPhone: "Applicant lawyer's phone & fax", lawyerEmail: "Applicant lawyer's email",
    }, applicants, "applicants", "applicant", false),
    ...familySideBoxes({
      name: "Respondent's full legal name", address: "Respondent's address", phone: "Respondent's phone & fax", email: "Respondent's email",
      lawyerName: "Respondent lawyer's name", lawyerAddress: "Respondent lawyer's address", lawyerPhone: "Respondent lawyer's phone & fax", lawyerEmail: "Respondent lawyer's email",
    }, respondents, "respondents", "respondent", false),
    // ---- The court file number, on every page
    ...each(FILE_NUMBERS, fileNumber),
    ...each(COURT_BOXES, court),
    ...each(ASSIGNEE_BOXES, blank(FORM_BOX_WHY.fillByHandIfItApplies, ASSIGNEE)),
    // ---- 1. "My name is", 2. "I live in"
    "full legal name": ownNameBox(partyBlank),
    "municipality & province": { kind: "fill", fact: "the person's own city and province (parties: you)", read: (ctx) => municipalityAndProvince(you(ctx)) || null, missing: { what: "your city or town and province", addAt: "parties" }, blankWhen: partyBlank },
    ...each(CONVERT_TICK, blank(FORM_BOX_WHY.fillByHandIfItApplies, CONVERT)),
    ...each(POSITION_BOXES, blank(FORM_BOX_WHY.positionByHand, POSITION)),
    ...each(RADIOS, radio),
    // Paragraph 9: support: 16 boxes (inline: a box name starts with a role word, test:side-one-owner).
    ...each(["dated", "YearRow1", "Income sources for example employer self employment social assistance etc", "Income sources for example employer self employment social assistance etc_2", "YearRow2", "Income sources for example employer self employment social assistance etc_3", "Income sources for example employer self employment social assistance etc_4", "YearRow3", "Income sources for example employer self employment social assistance etc_5", "Income sources for example employer self employment social assistance etc_6", "Requesting party's incomeRow1", "Requesting party's incomeRow2", "Requesting party's incomeRow3", "Responding party's incomeRow1", "Responding party's incomeRow2", "Responding party's incomeRow3",], blank(FORM_BOX_WHY.fillByHand, SUPPORT)),
    ...each(CHANGE_BOXES, blank(FORM_BOX_WHY.ordersInYourWords, CHANGES)),
    ...each(SWORN_BOXES, blank(FORM_BOX_WHY.fillByHand, SWORN)),
    ...each(SWEARING_BOXES, blank(FORM_BOX_WHY.writtenOnTheDay)),
    "Signature": blank(FORM_BOX_WHY.signedByHand),
    // ---- The lawyer's certificate, if the person has a lawyer
    "my name is": { kind: "fill", fact: "the person's own lawyer, if given (parties: you), in the lawyer's certificate", read: (ctx) => (you(ctx)?.details.repName ?? "").trim() || null, missing: { what: "your lawyer's name", addAt: "parties" }, optional: true },
    ...each(LAWYER_SIGNATURE, blank(FORM_BOX_WHY.signedByLawyer)),
    ...each(CHECKLIST, checklist),
  }),
};
