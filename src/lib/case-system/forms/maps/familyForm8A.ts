/**
 * FAMILY LAW RULES FORM 8A, APPLICATION (DIVORCE) (FLR 8A, April 1, 2024; effective July 15, 2024): every box of the
 * official PDF and the fact that fills it (Lane B, 11 Dec 2026; the same method as Form 8). Box names are the PDF's own
 * (docs/sources/forms/flr-8a-apr24-en-fil.pdf; test:form-maps checks every one has an entry here).
 *
 * The person is the applicant (they start the case). Filled from the record, as on Form 8: each side's names, addresses,
 * phone and email, the respondent's lawyer if given (familyPartyBoxes.ts), where each lives, and the "Married" tick when
 * the person recorded they were married to the other party. Everything else is a fact the record does not hold, or the
 * person's own choice: blank, each with its reason. That includes:
 *   - whether the application is simple or joint;
 *   - the family history's personal details and dates, and the children;
 *   - earlier agreements and support;
 *   - the claims, the divorce ground and its details;
 *   - the joint application's orders and facts;
 *   - the certificate's "I/We" choice;
 *   - the signatures.
 * The person's story is not poured into any box: the facts follow the claims ticked.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { familySideBoxes, municipalityAndProvince } from "../familyPartyBoxes";
import { blank, each, needsWording } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { marriedTick } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the application is filed at (its name and address)";
const KIND = "whether the application is simple (divorce only) or joint, the person's choice";
const PERSONAL = "each spouse's age, birthdate, names before the marriage, gender, any previous divorce, and whether each has been habitually resident in Ontario for the year before the application";
const RELATIONSHIP_DATES = "the dates the spouses married, started living together and separated (or that they never lived together)";
const CHILDREN = "each child's full legal name, age, birthdate, where they live and whom they live with";
const EARLIER = "earlier court cases, written agreements and child support calculations between the spouses, with their dates";
const CLAIMS = "which orders the person asks the court for (the claims on page 4), each ticked by the person";
const DIVORCE_GROUNDS = "the divorce ground (separation, adultery or cruelty), its dates and its details, in the person's own words";
const JOINT_ORDERS = "for a joint application: the other orders the spouses jointly ask for, in their own words";
const JOINT_FACTS = "for a joint application: the important facts supporting the claims, in the spouses' own words";

const fileNumber = blank("For the court office.");
const court = blank("The court office is not held in the case record yet. Fill in the court the application is filed at.", COURT_OFFICE);
const issued = blank(FORM_BOX_WHY.completedWhenIssued);
const kind = blank(FORM_BOX_WHY.fillByHand, KIND);
const personal = blank(FORM_BOX_WHY.fillByHand, PERSONAL);
const dates = blank(FORM_BOX_WHY.fillByHand, RELATIONSHIP_DATES);
const children = blank(FORM_BOX_WHY.childrenByHand, CHILDREN);
const earlier = blank(FORM_BOX_WHY.fillByHand, EARLIER);
const claims = blank(FORM_BOX_WHY.ordersYouAskFor, CLAIMS);
const grounds = blank(FORM_BOX_WHY.divorceGroundsByHand, DIVORCE_GROUNDS);
const signed = blank(FORM_BOX_WHY.signedAndDatedByHand);
const lawyer = blank("Completed by your lawyer, if you have one.");

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/**
 * Each box's section, where the PDF tells boxes apart only by a number in their names (site owner, 18 Dec 2026, C1: "give
 * vague ones their section"; maps/boxSections.ts): the words printed by the box on its page of the official PDF.
 * test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "No 1": "Have the parties or the children been in a court case before?",
  "Yes 1": "Have the parties or the children been in a court case before?",
  "No 2": "Have the parties made a written agreement dealing with any matter involved in this case?",
  "Yes 2": "Have the parties made a written agreement dealing with any matter involved in this case?",
  "No 3": "Has a Notice of Calculation and/or a Notice of Recalculation been issued by the online Child Support Service in this case?",
  "Yes 3": "Has a Notice of Calculation and/or a Notice of Recalculation been issued by the online Child Support Service in this case?",
  "No 4": "If yes, are you asking the court to make an order for child support that is different from the amount set out in the Notice?",
  "Yes 4": "If yes, are you asking the court to make an order for child support that is different from the amount set out in the Notice?",
  "Name of applicant's lawyer in this case 1": "LAWYER’S CERTIFICATE (line 1 of 2)",
  "Date of lawyer's signature 1": "LAWYER’S CERTIFICATE (line 1 of 2)",
  "Lawyer's signature 1": "LAWYER’S CERTIFICATE (line 1 of 2)",
  "Name of applicant's lawyer in this case 2": "LAWYER’S CERTIFICATE (line 2 of 2)",
  "Date of lawyer's signature 2": "LAWYER’S CERTIFICATE (line 2 of 2)",
  "Lawyer's signature 2": "LAWYER’S CERTIFICATE (line 2 of 2)",
};

export const FAMILY_FORM_8A: FormMapDefinition = {
  id: "family/8A",
  court: "family",
  number: "8A",
  title: "Application (Divorce)",
  pdf: {
    file: "docs/sources/forms/flr-8a-apr24-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/08a/flr-8a-apr24-en-fil.pdf",
    sha256: "76b3b39ee43248db3deedb2fb1686ef0de66ddf8b7511745aa592e57c75a67c3",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    ...each(["Court File Number", "Court File Number, page 2", "Court file number, page 3", "Court file number, page 4", "Court File Number, page 5", "Court File Number, page 6"], fileNumber),
    ...each(["Name of court", "Court office address"], court),
    ...each(["Simple (divorce only)", "Joint", "THIS CASE IS A JOINT APPLICATION FOR DIVORCE"], kind),

    // ---- Page 1: the parties (filled from the record)
    ...familySideBoxes({
      name: "Applicant(s) - Full legal name", address: "Applicant(s) - Address", phone: "Applicant(s) - Phone & fax", email: "Applicant(s) - Email",
      lawyerName: "Applicant(s) Lawyer - Full legal name", lawyerAddress: "Applicant(s) Lawyer - Address", lawyerPhone: "Applicant(s) Lawyer - Phone & fax", lawyerEmail: "Applicant(s) Lawyer - Email",
    }, applicants, "applicants", "applicant", true),
    ...familySideBoxes({
      name: "Respondent(s) - Full legal name", address: "Respondent(s) - Address", phone: "Respondent(s) - Phone & fax", email: "Respondent(s) - Email",
      lawyerName: "Respondent(s) Lawyer - Full legal name", lawyerAddress: "Respondent(s) Lawyer - Address", lawyerPhone: "Respondent(s) Lawyer - Phone & fax", lawyerEmail: "Respondent(s) Lawyer - Email",
    }, respondents, "respondents", "respondent", false),

    // ---- Pages 1 and 2: the claim of divorce only, and the clerk's issue
    "IN THIS CASE, THE APPLICANT IS CLAIMING DIVORCE ONLY": claims,
    "Date of issue": issued,
    "Signature - clerk of the court": blank("For the court office."),

    // ---- Page 3: family history
    "Applicant - Resident in (municipality & province)": { kind: "fill", fact: "applicants[0] city, province", read: (ctx) => municipalityAndProvince(ctx.plaintiffs[0]), missing: { what: "the applicant's city or town and province", addAt: "parties" } },
    "Respondent/Joint Applicant - Resident in (municipality & province)": { kind: "fill", fact: "respondents[0] city, province", read: (ctx) => municipalityAndProvince(ctx.defendants[0]), missing: { what: "the respondent's city or town and province", addAt: "parties" } },
    ...each([
      "Applicant - Age", "Applicant - Birthdate (d, m, y)", "Applicant - First name on the day before the marriage date", "Applicant - Last name on the day before the marriage date",
      "Applicant - Male", "Applicant - female", "Applicant - another gender", "Applicant - divorced before - no", "Applicant - divorced before -yes", "Applicant - Place and date of previous divorce",
      "Applicant - Habitually resident in the province of Ontario for at least one year immediately before this application was filed - No",
      "Applicant - Habitually resident in the province of Ontario for at least one year immediately before this application was filed - Yes",
      "Respondent/Joint Applicant - Age", "Respondent/Joint Applicant - Birthdate (d, m,y )", "Respondent/Joint Applicant - First name on the day before the marriage date", "Respondent/Joint Applicant - Last name on the day before the marriage date",
      "Respondent/Joint Applicant - Male", "Respondent/Joint Applicant - Female", "Respondent/Joint Applicant - Another gender", "Respondent/Joint Applicant - Gender information not available",
      "Respondent/Joint Applicant - divorced before - no", "Respondent/Joint Applicant - divorced before - yes", "Respondent/Joint Applicant - Place and date of previous divorce",
      "Respondent/Joint Applicant - Habitually resident in the province of Ontario for at least one year immediately before this application was filed - No",
      "Respondent/Joint Applicant - Habitually resident in the province of Ontario for at least one year immediately before this application was filed - Yes",
    ], personal),
    "Married": marriedTick,
    ...each(["Date married", "Started living together", "Date started living together", "Separated", "Date separated", "Never lived together"], dates),
    ...each([1, 2, 3, 4, 5, 6].flatMap((n) => [`${n === 2 ? "Child 2- Full legal name" : `Child ${n} - Full legal name`}`, `Child ${n} - Age`, `Child ${n} - Birthdate (d, m, y)`, `Child ${n} - resident in (municipality & province)`, `Child ${n} - now living with (name of person and relationship to child)`]), children),
    ...each(["No 1", "Yes 1", "No 2", "Yes 2", "Give date of agreement. Indicate which of its terms are in dispute"], earlier),

    // ---- Page 4: earlier support, then the claims
    ...each(["No 3", "Yes 3", "Date(s) of Notice(s) of Calculation or Recalculation", "No 4", "Yes 4", "Provide an explanation"], earlier),
    ...each([
      "00 - a divorce", "01 - spousal support", "02 - support for child(ren) - table amount", "03 - support for child(ren) - other than table amount", "04 - decision-making responsibility for child(ren)", "05 - parenting time with child(ren)",
      "10 - spousal support", "11 - support for child(ren) – table amount", "12 - support for child(ren) – other than table amount", "13 - decision-making responsibility for children", "14 - parenting time with child(ren)",
      "15 - restraining/non-harassment order", "16 - indexing spousal support", "17 - declaration of parentage", "18 - guardianship over child's property",
      "20 - equalization of net family properties", "21 - exclusive possession of matrimonial home", "22 - exclusive possession of contents of matrimonial home", "23 - freezing assets", "24 - sale of family property",
      "30 - costs", "31 - annulment of marriage", "32 - prejudgment interest", "50 - Other", "Specify other claim",
      "IF THE APPLICANT’S ONLY CLAIM IN THIS CASE IS FOR DIVORCE - 00 - divorce", "IF THE APPLICANT’S ONLY CLAIM IN THIS CASE IS FOR DIVORCE - 30 - costs",
    ], claims),

    // ---- Pages 4 and 5: the divorce ground
    ...each([
      "Separation", "date", "have not lived together again since that date in an unsuccessful attempt to reconcile", "have lived together again during the following periods(s) in an unsuccessful attempt to reconcile",
      "Spouses have lived together again - give dates", "Adultery", "Adultery - name of spouse", "Details of adultery",
      "Cruelty", "Name of spouse who has treated other spouse with cruelty", "Name of spouse who has been treated with cruelty", "Details of cruelty",
    ], grounds),

    // ---- Page 5: a joint application's orders and facts, the certificate and the signatures
    "Joint application for divorce - details of other order(s)": needsWording(FORM_BOX_WHY.ordersInYourWords, JOINT_ORDERS),
    "Joint application for divorce - facts that form the legal basis for your claims": blank(FORM_BOX_WHY.claimFactsInYourWords, JOINT_FACTS),
    // The certificate's "I/We" and "I am/We are" (drop-down lists in the official PDF): one applicant or two joint applicants, chosen by hand.
    ...each(["Dropdown41", "Dropdown42"], kind),
    ...each(["Divorce - signature of applicant", "Joint application for divorce - signature of joint applicant 1", "Joint application for divorce - signature of joint applicant 2",
      "Divorce - date of signature", "Joint application for divorce - date of signature 1", "Joint application for divorce - date of signature 2"], signed),

    // ---- Page 6: the lawyer's certificate
    ...each(["Name of applicant's lawyer in this case 1", "Date of lawyer's signature 1", "Lawyer's signature 1", "Name of applicant's lawyer in this case 2", "Date of lawyer's signature 2", "Lawyer's signature 2"], lawyer),
  }),
};
