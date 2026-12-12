/**
 * FAMILY LAW RULES FORM 36, AFFIDAVIT FOR DIVORCE (FLR 36, April 1, 2024): every box of the official PDF and the fact that
 * fills it (Lane B, 12 Dec 2026). Box names are the PDF's own (docs/sources/forms/flr-36-apr24-en-fil.pdf; test:form-maps
 * checks every one has an entry here).
 *
 * Filed by the applicant if the respondent files no answer or files one and later withdraws it, or by the applicants on a
 * joint application (r. 36 (5.1)), with the information r. 36 (5) lists. Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given;
 *   - "My name is" and "I live in (municipality & province)", the person's own (by hand while their side is not known),
 *     as on Form 13.1.
 * An affidavit is sworn evidence, so none of the rest is filled from the story, even where the record holds a matching
 * fact: the corrections to the application, the marriage certificate or the marriage's details, the separation, the
 * paragraphs for the divorce order, the children and their support, costs, and the respondent's last known address are
 * the person's own words. The date, the place of swearing and the signatures are completed when it is sworn.
 *
 * Pure. States no law.
 */
import type { BoxEntry, FormContext, FormMapDefinition } from "../formMap";
import { municipalityAndProvince } from "../familyPartyBoxes";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameBox, partyBlank, you } from "./signerBoxes";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const APPLICATION = "any corrections or changes to the information in the application (sworn evidence)";
const MARRIAGE = "the marriage certificate or registration and where it is, or the date and place of the marriage and who performed it (sworn evidence)";
const GROUNDS = "the separation and its date, or the other grounds, and the paragraphs of the application to include in the divorce order (sworn evidence)";
const CHILDREN = "the children of the marriage, their birth dates, the parenting arrangements and the child support (sworn evidence)";
const COSTS_ADDRESS = "the details of any claim for costs, and the respondent's address last known to the person (sworn evidence)";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);

/** "I live in (municipality & province)": the person's own, as on Form 13.1. */
const livesIn: BoxEntry = {
  kind: "fill", fact: "you: city, province (\"I live in\")",
  read: (ctx) => municipalityAndProvince(you(ctx)), missing: { what: "your city or town and province", addAt: "parties" }, blankWhen: partyBlank,
};

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

export const FAMILY_FORM_36: FormMapDefinition = {
  id: "family/36",
  court: "family",
  number: "36",
  title: "Affidavit for Divorce",
  pdf: {
    file: "docs/sources/forms/flr-36-apr24-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/36/flr-36-apr24-en-fil.pdf",
    sha256: "a40457825e997e3ac9c552dc7be1b1d4456751281acc0d6eeea7c8af1434ab80",
    fetched: "2026-12-12",
  },
  boxes: {
    ...each(["Court File Number, page 1", "Court File Number, page 2", "Court File Number, page 3", "Court File Number, page 4"], fileNumber),
    ...each(["Name of court", "Court office address"], court),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant(s) - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent(s) - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),

    // ---- "My name is", "I live in" (the person's own, from the record)
    "Full legal name": ownNameBox(partyBlank),
    "Municipality & Province": livesIn,

    // ---- Page 1: corrections to the application, then the marriage (sworn)
    "State any corrections or changes to the information in the application.  Write “NONE” if there are no corrections or changes": blank(FORM_BOX_WHY.swornByHand, APPLICATION),
    ...each([
      "The certificate or registration of my marriage to the respondent has been signed and sealed by the Registrar General of Ontario and:",
      "has been filed with the application", "is attached to this affidavit",
      "The certificate of my marriage to the respondent was issued outside Ontario",
      "Title of certificate", "Place of issue", "Date of issue", "Name and title of person who issued certificate",
      "I have not been able to get a certificate or registration of my marriage",
      "Date of marriage", "Place of marriage", "Name and title of person who performed the marriage",
    ], blank(FORM_BOX_WHY.swornByHand, MARRIAGE)),

    // ---- Page 2: the grounds and the paragraphs for the divorce order (sworn)
    ...each([
      "that the respondent and I have been separated for at least one year", "Date - Separation", "Other (Specify)", "Other - Specify",
      "List the numbers of the paragraphs that you want included in the divorce order. Write “NONE” if none requested",
    ], blank(FORM_BOX_WHY.swornByHand, GROUNDS)),

    // ---- Pages 2 and 3: the children and their support (sworn)
    ...each([
      "Number of children - Write “NONE” if there are no children of the marriage",
      "Full legal name of child 1", "Birth date (d, m, y) 1", "Full legal name of child 2", "Birth date (d, m, y) 2",
      "Full legal name of child 3", "Birth date (d, m, y) 3", "Full legal name of child 4", "Birth date (d, m, y) 4",
      "Full legal name of child 5", "Birth date (d, m, y) 5", "Full legal name of child 6", "Birth date (d, m, y) 6",
      "Parenting arrangements - give summary",
      "Income of the party paying child support (0.00)", "Number of children for whom support is supposed to be paid",
      "Amount of support (0.00)", "Amount of child support paid per month (0.00)",
      "a court order dated", "Date - court order", "A domestic contract order dated", "Date - domestic contract order",
      "a court order or written agreement dated", "Date - court order or written agreement",
      "a written consent between the parties dated", "Date - written consent between the parties",
      "Payment amount (0.00)", "Period of time",
      "are not indexed for any automatic cost-of-living increases", "are indexed according to", "Indexing formula",
      "have not been changed since the day the order or agreement was made", "have been changed on", "Dates and details of changes",
      "The amount being paid under this agreement is a fair and reasonable arrangement for the support of the child(ren) because:",
      "Amount being paid under this agreement is a fair and reasonable - Give reasons",
      "The order or agreement directly or indirectly benefits the children because Give details or benefits",
      "Agreement directly or indirectly benefits the child(ren) - Give details or benefits",
      "The amount to which the parties have consented is reasonable for the support of the children because",
      "Amount to which the parties have consented is reasonable - Give reasons",
    ], blank(FORM_BOX_WHY.swornByHand, CHILDREN)),

    // ---- Page 4: costs and the respondent's last known address (sworn)
    ...each(["Details of this claim", "Respondent’s address"], blank(FORM_BOX_WHY.swornByHand, COSTS_ADDRESS)),

    // ---- The swearing or affirming, completed when it is sworn
    ...each(["Municipality", "Province, state or country", "Date Sworn/Affirmed", "Commissioner for taking affidavits"], blank(FORM_BOX_WHY.writtenOnTheDay)),
    Signature: blank(FORM_BOX_WHY.signedByHand),
  },
};
