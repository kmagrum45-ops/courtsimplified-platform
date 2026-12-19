/**
 * FORM 20M, AFFIDAVIT OF DEFAULT OF PAYMENT (Small Claims Court, Jan. 1, 2021): every box of the official PDF and the
 * fact that fills it (Lane B, 11 Dec 2026; the same method as Form 20P, another affidavit). The box names are the PDF's
 * own: docs/sources/forms/scr-20m-jan21-en-fil.pdf, read with pdf.js; test:form-maps checks every one has an entry here.
 *
 * The plaintiff/creditor files it, and the step that lists it is the plaintiff's ("plaintiff:defence-filed"), so the
 * heading is filled for the side that started the case: the court office, and the plaintiffs/creditors and
 * defendants/debtors by name.
 *
 * Everything after the heading is sworn evidence: who swears it, the default (under a proposal of terms of payment or an
 * order for periodic payment, the payments missed, the service of the Notice of Default of Payment) and the sums owing
 * with their interest. It is never filled from the story; the person fills it from what they know and swears or affirms
 * it before a commissioner. Each of those boxes is blank, with the fact it needs (docs/forms/facts-needed.md).
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { juratSections, withSections } from "./boxSections";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";

const DEPONENT = "who swears or affirms the affidavit (the plaintiff/creditor or their representative): their full name and the municipality and province they live in";
const PROPOSAL = "for a default under a proposal of terms of payment in the Defence: the amount paid and the date of the last payment, the defendants who defaulted, the date they failed to pay, and their addresses (sworn evidence, ticked and written by the person)";
const ORDER = "for a default under an order for periodic payment: the debtors who defaulted, the date they failed to pay, and their addresses (sworn evidence, ticked and written by the person)";
const SUMS = "the sums owing: the debt, the pre-judgment interest (the sum, rate, dates and days), the costs to date of judgment, payments received, the post-judgment interest (the sum, rate, dates and days), costs since and the total due";

const claimNumber = claimNumberBox();
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };

/**
 * Each box's section, where the PDF tells boxes apart only by a number in their names (site owner, 18 Dec 2026, C1: "give
 * vague ones their section"; maps/boxSections.ts): the words printed by the box on its page of the official PDF.
 * test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "Date (day and month) - failed payment": "proposed terms of payment in the Defence (Form 9A)",
  "Year (yy) - failed payment": "proposed terms of payment in the Defence (Form 9A)",
  "Date (day and month) - failed payment 2": "terms of payment order",
  "Year (yy) - failed payment 2": "terms of payment order",
  "Date (day and month) - failed payment 3": "order for periodic payment",
  "Year (yy) - failed payment 3": "order for periodic payment",
  "sum (0.00)": "PRE-JUDGMENT INTEREST",
  "sum (0.00) 2": "POST-JUDGMENT INTEREST",
  "percentage": "PRE-JUDGMENT INTEREST",
  "percentage 2": "POST-JUDGMENT INTEREST",
  "Start Date (day and month)": "PRE-JUDGMENT INTEREST",
  "Start Date (day and month) 2": "POST-JUDGMENT INTEREST",
  "Year (yy) - Start date": "PRE-JUDGMENT INTEREST",
  "Year (yy) - Start date 2": "POST-JUDGMENT INTEREST",
  "End date (day and month)": "PRE-JUDGMENT INTEREST",
  "End date (day and month) 2": "POST-JUDGMENT INTEREST",
  "Year (yy) - End date": "PRE-JUDGMENT INTEREST",
  "Year (yy) - End date 2": "POST-JUDGMENT INTEREST",
  "number of days": "PRE-JUDGMENT INTEREST",
  "number of days 2": "POST-JUDGMENT INTEREST",
  ...juratSections({
    inPerson: ["City, town, etc", "Name of city, town, etc", "County, Regional Municipality, etc", "Name of County, Regional Municipality, etc", "Date Sworn/Affirmed", "Signature of Commissioner (or as may be)", "Signature of Deponent"],
    sameTown: ["Deponent’s name", "City, town, etc 2", "Name of city, town, etc 2", "County, Regional Municipality, etc 2", "Name of County, Regional Municipality, etc 2", "Date Sworn/Affirmed 2", "Signature of Commissioner (or as may be) 2", "Signature of Deponent 2"],
    notSameTown: ["Deponent’s name 2", "City, town, etc 3", "Name of city, town, etc 3", "County, Regional Municipality, etc 3", "Name of County, Regional Municipality, etc 3", "Date Sworn/Affirmed 3", "Signature of Commissioner (or as may be) 3", "Signature of Deponent 3"],
    beforeMe: ["City, town, etc 4", "Name of city, town, etc 4", "County, Regional Municipality, etc 4", "Name of County, Regional Municipality, etc 4"],
  }),
};

export const FORM_20M: FormMapDefinition = {
  id: "small-claims/20M",
  court: "small-claims",
  number: "20M",
  title: "Affidavit of Default of Payment",
  pdf: {
    file: "docs/sources/forms/scr-20m-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20m/scr-20m-jan21-en-fil.pdf",
    sha256: "3ea5ab828aac6053499ee66c9a78cb67762b392e4670149a9539f4ec67aea1b1",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim Number, page 2", "Claim Number, page 3"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes("Small Claims Court Address", "Small Claims Court Phone number", FORM_BOX_WHY.courtOfficeNotHeld),
    "Plaintiff(s)/Creditor(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)/Debtor(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- Page 1: the affidavit, sworn by the plaintiff/creditor or their representative
    ...each(["Full name", "Municipality & province", "Plaintiff/creditor", "Representative of the plaintiff(s)/creditor(s)", "Name of plaintiff(s)/creditor(s)"], blank(FORM_BOX_WHY.fillByHand, DEPONENT)),

    // ---- Page 1: the default under a proposal of terms of payment (Form 9A)
    ...each([
      "Amount (0.00)", "Date (day and month) - last payment", "Year (yy) - last payment",
      "the clerk of the court issue a Default Judgment (Form 11B) [R. 9.03(2)(c)]", "Name(s) of defendant(s)", "Date (day and month) - failed payment", "Year (yy) - failed payment", "Address(es) of defendant(s)",
      "the clerk of the court issue a Default Judgment (Form 11B) [R. 9.03(7)]", "Name of defendant(s)", "Date (day and month) - failed payment 2", "Year (yy) - failed payment 2",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, PROPOSAL)),

    // ---- Page 2: the default under an order for periodic payment
    ...each([
      "I may enforce the judgment [R. 20.02(3)]", "Name(s) of debtor(s)", "Date (day and month) - failed payment 3", "Year (yy) - failed payment 3", "Address(es) of debtor(s)",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, ORDER)),

    // ---- Page 2: the sums owing
    ...each([
      "Debt Amount (0.00)", "sum (0.00)", "percentage", "Start Date (day and month)", "Year (yy) - Start date", "End date (day and month)", "Year (yy) - End date", "number of days",
      "Amount (0.00) - Pre-judgment interest", "SUBTOTAL (0.00) - amount of judgment", "Costs to date of judgment (0.00)", "Total amount of payments received from debtor (0.00)",
      "sum (0.00) 2", "percentage 2", "Start Date (day and month) 2", "Year (yy) - Start date 2", "End date (day and month) 2", "Year (yy) - End date 2", "number of days 2",
      "Post-Judgment interest (0.00)", "Subsequent costs (0.00)", "Total due (0.00)",
    ], blank(FORM_BOX_WHY.fillByHand, SUMS)),

    // ---- Pages 2 and 3: the swearing or affirming (three alternative blocks), completed when it is sworn
    ...each([
      "in person", "by video conference",
      "City, town, etc", "Name of city, town, etc", "County, Regional Municipality, etc", "Name of County, Regional Municipality, etc", "Date Sworn/Affirmed",
      "Deponent’s name", "City, town, etc 2", "Name of city, town, etc 2", "County, Regional Municipality, etc 2", "Name of County, Regional Municipality, etc 2", "Date Sworn/Affirmed 2",
      "Deponent’s name 2", "City, town, etc 3", "Name of city, town, etc 3", "County, Regional Municipality, etc 3", "Name of County, Regional Municipality, etc 3",
      "City, town, etc 4", "Name of city, town, etc 4", "County, Regional Municipality, etc 4", "Name of County, Regional Municipality, etc 4", "Date Sworn/Affirmed 3",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each([
      "Signature of Commissioner (or as may be)", "Signature of Deponent",
      "Signature of Commissioner (or as may be) 2", "Signature of Deponent 2",
      "Signature of Commissioner (or as may be) 3", "Signature of Deponent 3",
    ], blank(FORM_BOX_WHY.signedByHand)),
  }),
};
