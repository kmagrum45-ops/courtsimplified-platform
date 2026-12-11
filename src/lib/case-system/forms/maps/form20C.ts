/**
 * FORM 20C, WRIT OF SEIZURE AND SALE OF PERSONAL PROPERTY (Small Claims Court, May 1, 2025): every box of the official
 * PDF and the fact that fills it (Lane B, 11 Dec 2026; the same method as Forms 7A, 8A and 11B). The box names are the
 * PDF's own, spelling included ("Year (yy) of accural"): docs/sources/forms/scr-20c-may25-en-fil.pdf, read with pdf.js;
 * test:form-maps checks every one has an entry here.
 *
 * The creditor asks the clerk to issue it, and every step that lists it is the plaintiff's, so it is filled for the side
 * that started the case: the court office; Creditor No. 1 (the person's side) and Debtor No. 1 with their addresses and
 * representatives; "in favour of" the creditor; and the debtor's names on page 2. The debtor is named only when the
 * record holds one defendant (maps/enforcementBoxes.ts).
 *
 * The order being enforced (its date), the bailiff's court location, and the sums (the judgment, costs, payments since,
 * the post-judgment interest rate and date, later costs) are not held in the case record: their boxes are blank, with
 * the fact they need (docs/forms/facts-needed.md). The clerk dates, signs and seals it.
 *
 * Pure. States no law.
 */
import type { FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { creditorBoxes, morePlaintiffsTick, onlyDebtorBoxes, onlyDebtorNameBoxes, onlyNameOf } from "./enforcementBoxes";

const CLAIM_NUMBER = "the claim number (court file number)";
const ORDER = "the order being enforced: the date it was made";
const BAILIFF = "the Small Claims Court location whose bailiff the writ is directed to";
const THIRD_NAME = "the debtor's third name, if they have one";
const MORE_DEBTORS = "any other debtor, and any other names the debtor is known by, listed on Form 1A.1";
const SUMS = "the sums: the amount of the judgment (debt and pre-judgment interest), costs to date of judgment, payments received from the debtor after judgment, the post-judgment interest rate and the date it runs from, and costs incurred after judgment (including the cost of issuing the writ)";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);

export const FORM_20C: FormMapDefinition = {
  id: "small-claims/20C",
  court: "small-claims",
  number: "20C",
  title: "Writ of Seizure and Sale of Personal Property",
  pdf: {
    file: "docs/sources/forms/scr-20c-may25-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20c/scr-20c-may25-en-fil.pdf",
    sha256: "0bbdcf494e8691817987a2f674a3e6f15068eb463ac2bbecbe4e1ef4e48e0b2b",
    fetched: "2026-12-11",
  },
  boxes: {
    // ---- Page 1: the court, Creditor No. 1 and Debtor No. 1
    ...each(["Claim Number, page 1", "Claim Number, page 2"], claimNumber),
    "Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Small Claims Court Address", "Small Claims Court Phone number"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Additional party(ies) listed on attached Form 1A - Creditor": morePlaintiffsTick,
    ...creditorBoxes({
      lastOrCompany: "Last name, or name of company - creditor", first: "First name - creditor", second: "Second name - creditor", alsoKnownAs: "Also known as - creditor",
      street: "Address (street number, apt., unit) - creditor", city: "City/Town - creditor", province: "Province - creditor", phone: "Phone number - creditor", postalCode: "Postal code - creditor", email: "Email address - creditor",
      repName: "Creditor's Representative", repLso: "Law Society of Ontario Number - Creditor's Representative", repStreet: "Address (street number, apt., unit) - Creditor's Representative", repCity: "City/Town - Creditor's Representative", repProvince: "Province - Creditor's Representative", repPhone: "Phone number - Creditor's Representative", repPostalCode: "Postal code - Creditor's Representative", repEmail: "Email address - Creditor's Representative",
    }),
    ...onlyDebtorBoxes({
      lastOrCompany: "Last name, or name of company - debtor", first: "First name - debtor", second: "Second name - debtor", alsoKnownAs: "Also known as - debtor",
      street: "Address (street number, apt., unit) - debtor", city: "City/Town - debtor", province: "Province - debtor", phone: "Phone number - debtor", postalCode: "Postal code - debtor", email: "Email address - debtor",
      repName: "Debtor's Representative", repLso: "Law Society of Ontario Number - Debtor's Representative", repStreet: "Address (street number, apt., unit) - Debtor's Representative", repCity: "City/Town - Debtor's Representative", repProvince: "Province - Debtor's Representative", repPhone: "Phone number - Debtor's Representative", repPostalCode: "Postal code - Debtor's Representative", repEmail: "Email address - Debtor's Representative",
    }, "Additional party(ies) listed on attached Form 1A - Debtor"),

    // ---- Page 2: to the bailiff, the order, "in favour of", and whose personal property
    "Small Claims Court Location": blank(FORM_BOX_WHY.fillByHand, BAILIFF),
    ...each(["Date (day and month) of court order creation", "Year (yy) of court order creation"], blank(FORM_BOX_WHY.fillByHand, ORDER)),
    "Name of creditor(s)": {
      kind: "fill", fact: "plaintiffs[0] name (the only plaintiff: the creditor)", read: onlyNameOf((ctx) => ctx.plaintiffs),
      missing: { what: "the creditor's name", addAt: "parties" }, blankWhen: (ctx) => (ctx.plaintiffs.length > 1 ? FORM_BOX_WHY.fillByHand : null),
    },
    ...onlyDebtorNameBoxes({ last: "Last name, or name of company", first: "First name", second: "Second name" }),
    "Third name": blank(FORM_BOX_WHY.fillByHandIfItApplies, THIRD_NAME),
    "Additional debtor(s) and also known as names listed on attached Form 1A.1": blank(FORM_BOX_WHY.fillByHandIfItApplies, MORE_DEBTORS),

    // ---- Page 2: the sums, and the clerk's date, signature and seal
    ...each([
      "Amount of Judgment (debt and pre-judgment interest) (0.00)", "Costs to date of judgment (0.00)", "Total Amount of Payments Received from Debtor after Judgment (if any) (0.00)",
      "percentage", "Date (day and month) of accrual", "Year (yy) of accural", "Subsequent Costs Incurred after Judgment (including the cost of issuing this writ) (0.00)",
    ], blank(FORM_BOX_WHY.fillByHand, SUMS)),
    ...each(["Date (day and month) - Signature of Clerk", "Year (yy) - Signature of Clerk)", "Signature of clerk"], blank(FORM_BOX_WHY.forTheCourtOffice)),
  },
};
