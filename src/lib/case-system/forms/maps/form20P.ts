/**
 * FORM 20P, AFFIDAVIT FOR ENFORCEMENT REQUEST (Small Claims Court, Jan. 1, 2021): every box of the official PDF and the
 * fact that fills it (Lane B, 11 Dec 2026; the same method as Form 11A, another affidavit). The box names are the PDF's
 * own: docs/sources/forms/scr-20p-jan21-en-fil.pdf, read with pdf.js; test:form-maps checks every one has an entry here.
 *
 * The creditor files it, and every step that lists it is the plaintiff's, so the heading is filled for the side that
 * started the case: the court office, and the plaintiffs/creditors and defendants/debtors by name.
 *
 * Everything after the heading is sworn evidence: who swears it, which enforcement the clerk is asked to issue and its
 * details (the courts, the sheriff, the garnishee and why they owe the debtor, the debtor's address for service, the
 * property to be delivered), the judgment (against whom, when, where) and the sums owing with their interest. It is
 * never filled from the story; the person fills it from what they know and swears or affirms it before a commissioner.
 * Each of those boxes is blank, with the fact it needs (docs/forms/facts-needed.md).
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { juratSections, withSections } from "./boxSections";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";

const DEPONENT = "who swears or affirms the affidavit (the plaintiff/creditor or their representative): their full name and the municipality and province they live in";
const REQUEST = "which enforcement the clerk is asked to issue (sworn evidence: ticked by the person, never filled from the story), with the court, sheriff or bailiff it is directed to";
const GARNISHMENT = "for a garnishment: the garnishee's name and address, why they owe or will owe the debtor money, and the debtor's name and address for service";
const DELIVERY = "for a writ of delivery: the property to be delivered, the person the order was made against, its date, and the court locations";
const OTHER = "any other request, in the person's own words";
const JUDGMENT = "the judgment: the debtor or debtors it was made against, its date and the court that made it";
const SUMS = "the sums owing: the debt, the pre-judgment interest (the sum, rate, dates and days), the costs to date of judgment, payments received since, the post-judgment interest to date (the sum, rate, dates and days), costs since judgment and the total due";

const claimNumber = claimNumberBox();
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };

/**
 * Each box's section, where the PDF tells boxes apart only by a number in their names (site owner, 18 Dec 2026, C1: "give
 * vague ones their section"; maps/boxSections.ts): the words printed by the box on its page of the official PDF.
 * test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "Name of court location": "Writ of Seizure and Sale of Personal Property (Form 20C) directed to the bailiff of",
  "Name of court location 2": "Writ of Delivery (Form 20B)",
  "Date (day and month) - action against": "An order for the delivery of the following personal property",
  "Year (yy) - action against": "An order for the delivery of the following personal property",
  "Date (day and month) - action against 2": "A judgment was made in this action against",
  "Year (yy) - action against 2": "A judgment was made in this action against",
  "Name of court where judgment was made 2": "A judgment was made in this action against",
  "Sum (0.00)": "PRE-JUDGMENT INTEREST",
  "Sum (0.00) 2": "POST-JUDGMENT INTEREST",
  "Percentage": "PRE-JUDGMENT INTEREST",
  "percentage 2": "POST-JUDGMENT INTEREST",
  "Start date (day and month)": "PRE-JUDGMENT INTEREST",
  "Start date (day and month) 2": "POST-JUDGMENT INTEREST",
  "Year (yy) - Start date": "PRE-JUDGMENT INTEREST",
  "Year (yy) - Start date 2": "POST-JUDGMENT INTEREST",
  "End date (day and month)": "PRE-JUDGMENT INTEREST",
  "End date (day and month) 2": "POST-JUDGMENT INTEREST",
  "Year (yy) - end date": "PRE-JUDGMENT INTEREST",
  "Year (yy) - end date 2": "POST-JUDGMENT INTEREST",
  "number of days": "PRE-JUDGMENT INTEREST",
  "Number of days 2": "POST-JUDGMENT INTEREST",
  ...juratSections({
    inPerson: ["City, town, etc", "Name of City, town, etc", "County, Regional Municipality, etc", "Name of County, Regional Municipality, etc", "Date Sworn/Affirmed", "Signature of Commissioner (or as may be)", "Signature of Deponent"],
    sameTown: ["Deponent’s name", "City, town, etc 2", "Name of City, town, etc 2", "County, Regional Municipality etc 2", "Name of County, Regional Municipality, etc 2", "Date Sworn/Affirmed 2", "Signature of Commissioner (or as may be) 2", "Signature of Deponent 2"],
    notSameTown: ["Deponent’s name 2", "City, town, etc 3", "Name of City, town, etc 3", "County, Regional Municipality etc 3", "Name of County, Regional Municipality, etc 3", "Date Sworn/Affirmed 3", "Signature of Commissioner (or as may be) 3", "Signature of Deponent 3"],
    beforeMe: ["City, town, etc 4", "Name of City, town, etc 4", "County, Regional Municipality etc 4", "Name of County, Regional Municipality, etc 4"],
  }),
};

export const FORM_20P: FormMapDefinition = {
  id: "small-claims/20P",
  court: "small-claims",
  number: "20P",
  title: "Affidavit for Enforcement Request",
  pdf: {
    file: "docs/sources/forms/scr-20p-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20p/scr-20p-jan21-en-fil.pdf",
    sha256: "e92356598c6fb0b43a0314d2c685f43af996d94adf62b7abc2d8791dbcd78b8d",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim Number, page 2", "Claim Number, page 3", "Claim Number, page 4"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes("Small Claims Court Address", "Small Claims Court Phone number", FORM_BOX_WHY.courtOfficeNotHeld),
    "Plaintiff(s)/Creditor(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)/Debtor(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- Page 1: the affidavit, sworn by the plaintiff/creditor or their representative
    ...each(["Full name", "Municipality & province", "plaintiff/creditor", "representative of the plaintiff(s)/creditor(s)"], blank(FORM_BOX_WHY.fillByHand, DEPONENT)),

    // ---- Pages 1 and 2: the enforcement requested, and its details
    ...each([
      "Certificate of Judgment (Form 20A) to the clerk of the", "Name of court where the judgment is to be filed",
      "Writ of Seizure and Sale of Personal Property (Form 20C) directed to the bailiff of", "Name of court location",
      "Writ of Seizure and Sale of Land (Form 20D) directed to the sheriff of", "Name of county/region in which the enforcement office is located",
      "Notice of Garnishment (Form 20E)/Notice of Renewal of Garnishment (Form 20E.1)", "Notice of Examination (Form 20H)", "Writ of Delivery (Form 20B)",
    ], blank(FORM_BOX_WHY.fillByHand, REQUEST)),
    ...each(["Name of garnishee", "Address of garnishee", "Indebted - reasons", "Name of debtor", "Address of debtor for service"], blank(FORM_BOX_WHY.fillByHandIfItApplies, GARNISHMENT)),
    ...each(["Other (Set out the nature of your request)", "Nature of Request"], blank(FORM_BOX_WHY.fillByHandIfItApplies, OTHER)),
    ...each([
      "Description of the property to be delivered", "Name of person against whom the order was made", "Date (day and month) - action against", "Year (yy) - action against",
      "Name of court location where order was made", "Name of court location 2",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, DELIVERY)),

    // ---- Page 3: the judgment and the sums owing
    ...each(["Name of debtor(s)", "Date (day and month) - action against 2", "Year (yy) - action against 2", "Name of court where judgment was made 2"], blank(FORM_BOX_WHY.fillByHand, JUDGMENT)),
    ...each([
      "Debt amount (0.00)", "Sum (0.00)", "Percentage", "Start date (day and month)", "Year (yy) - Start date", "End date (day and month)", "Year (yy) - end date", "number of days",
      "Pre-judgment interest (0.00)", "Subtotal (Amount of Judgment) (0.00)", "Costs to date of judgment (0.00)", "Total amount of payments received from debtor (0.00)",
      "Sum (0.00) 2", "percentage 2", "Start date (day and month) 2", "Year (yy) - Start date 2", "End date (day and month) 2", "Year (yy) - end date 2", "Number of days 2",
      "Post-judgment interest (0.00)", "Subsequent Costs (0.00)", "Total due (0.00)",
    ], blank(FORM_BOX_WHY.fillByHand, SUMS)),

    // ---- Pages 3 and 4: the swearing or affirming (three alternative blocks), completed when it is sworn
    ...each([
      "in person", "by video conference",
      "City, town, etc", "Name of City, town, etc", "County, Regional Municipality, etc", "Name of County, Regional Municipality, etc", "Date Sworn/Affirmed",
      "Deponent’s name", "City, town, etc 2", "Name of City, town, etc 2", "County, Regional Municipality etc 2", "Name of County, Regional Municipality, etc 2", "Date Sworn/Affirmed 2",
      "Deponent’s name 2", "City, town, etc 3", "Name of City, town, etc 3", "County, Regional Municipality etc 3", "Name of County, Regional Municipality, etc 3",
      "City, town, etc 4", "Name of City, town, etc 4", "County, Regional Municipality etc 4", "Name of County, Regional Municipality, etc 4", "Date Sworn/Affirmed 3",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each([
      "Signature of Commissioner (or as may be)", "Signature of Deponent",
      "Signature of Commissioner (or as may be) 2", "Signature of Deponent 2",
      "Signature of Commissioner (or as may be) 3", "Signature of Deponent 3",
    ], blank(FORM_BOX_WHY.signedByHand)),
  }),
};
