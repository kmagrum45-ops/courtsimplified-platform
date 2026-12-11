/**
 * FORM 20D, WRIT OF SEIZURE AND SALE OF LAND (Small Claims Court, May 1, 2025): every box of the official PDF and the fact
 * that fills it (Lane B, 11 Dec 2026; the same method as Form 20C, whose page 1 it shares). The box names are the PDF's
 * own: docs/sources/forms/scr-20d-may25-en-fil.pdf, read with pdf.js; test:form-maps checks every one has an entry here.
 *
 * Filled for the side that started the case, as Form 20C: the court office, Creditor No. 1 and Debtor No. 1, "in favour
 * of" the creditor, and the debtor's names (only with one defendant held: maps/enforcementBoxes.ts). The order's date,
 * the sheriff's county or region and the sums are not held: blank, with the fact they need. The clerk signs it.
 *
 * Pure. States no law.
 */
import type { FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { creditorBoxes, morePlaintiffsTick, onlyDebtorBoxes, onlyDebtorNameBoxes, onlyNameOf } from "./enforcementBoxes";

const CLAIM_NUMBER = "the claim number (court file number)";
const ORDER = "the order being enforced: the date it was made";
const SHERIFF = "the county or region of the enforcement office (sheriff) the writ is directed to";
const THIRD_NAME = "the debtor's third name, if they have one";
const MORE_DEBTORS = "any other debtor, and any other names the debtor is known by, listed on Form 1A.1";
const SUMS = "the sums: the amount of the judgment (debt and pre-judgment interest), costs to date of judgment, payments received from the debtor after judgment, the post-judgment interest rate and the date it runs from, and costs incurred after judgment (including the cost of issuing the writ)";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);

export const FORM_20D: FormMapDefinition = {
  id: "small-claims/20D",
  court: "small-claims",
  number: "20D",
  title: "Writ of Seizure and Sale of Land",
  pdf: {
    file: "docs/sources/forms/scr-20d-may25-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20d/scr-20d-may25-en-fil.pdf",
    sha256: "2313dd7bb2ce818d020101b58d1e24f469f0b6382c5c2198fbb5795e1588c5b3",
    fetched: "2026-12-11",
  },
  boxes: {
    // ---- Page 1: the court, Creditor No. 1 and Debtor No. 1
    ...each(["Claim Number, page 1", "Claim Number, page 2"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Small Claims Court Address", "Small Claims Court Phone number"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Additional party(ies) listed on attached Form 1A (creditor)": morePlaintiffsTick,
    ...creditorBoxes({
      lastOrCompany: "Last name, or name of company - creditor", first: "First name - creditor", second: "Second name - creditor", alsoKnownAs: "Also known as - creditor",
      street: "Address (street number, apt., unit) - creditor", city: "City/Town - creditor", province: "Province - creditor", phone: "Phone number - creditor", postalCode: "Postal code - creditor", email: "Email address - creditor",
      repName: "Creditor's Representative", repLso: "Law Society of Ontario number - Creditor's Representative", repStreet: "Address (street number, apt., unit) - Creditor's Representative", repCity: "City/Town - Creditor's Representative", repProvince: "Province - Creditor's Representative", repPhone: "Phone number - Creditor's Representative", repPostalCode: "Postal code - Creditor's Representative", repEmail: "Email address - Creditor's Representative",
    }),
    ...onlyDebtorBoxes({
      lastOrCompany: "Last name, or name of company - debtor", first: "First name - debtor", second: "Second name - debtor", alsoKnownAs: "Also known as - debtor",
      street: "Address (street number, apt., unit) - debtor", city: "City/Town - debtor", province: "Province - debtor", phone: "Phone number - debtor", postalCode: "Postal code - debtor", email: "Email address - debtor",
      repName: "Debtor's Representative", repLso: "Law Society of Ontario number - Debtor's Representative", repStreet: "Address (street number, apt., unit) - Debtor's Representative", repCity: "City/Town - Debtor's Representative", repProvince: "Province - Debtor's Representative", repPhone: "Phone number - Debtor's Representative", repPostalCode: "Postal code - Debtor's Representative", repEmail: "Email address - Debtor's Representative",
    }, "Additional party(ies) listed on attached Form 1A (debtor)"),

    // ---- Page 2: to the sheriff, the order, "in favour of", and whose land
    "Name of county/region in which the enforcement office is located": blank(FORM_BOX_WHY.fillByHand, SHERIFF),
    ...each(["Date (day and month) court order made", "Year (yy) court order made"], blank(FORM_BOX_WHY.fillByHand, ORDER)),
    "Name of creditor(s)": {
      kind: "fill", fact: "plaintiffs[0] name (the only plaintiff: the creditor)", read: onlyNameOf((ctx) => ctx.plaintiffs),
      missing: { what: "the creditor's name", addAt: "parties" }, blankWhen: (ctx) => (ctx.plaintiffs.length > 1 ? FORM_BOX_WHY.fillByHand : null),
    },
    ...onlyDebtorNameBoxes({ last: "Last name, or name of company", first: "First name", second: "Second name" }),
    "Third name": blank(FORM_BOX_WHY.fillByHandIfItApplies, THIRD_NAME),
    "Additional debtor(s) and also known as names listed on attached Form 1A.1": blank(FORM_BOX_WHY.fillByHandIfItApplies, MORE_DEBTORS),

    // ---- Page 2: the sums, and the clerk's date and signature
    ...each([
      "Amount of Judgment (debt and pre-judgment interest) (0.00)", "Costs to date of judgment (0.00)", "Total amount of payments received from debtor after judgment (if any) (0.00)",
      "percentage", "Date (day and month) of accrual", "Year (yy) of accrual", "Subsequent costs incurred after judgment (including the cost of issuing this writ) (0.00)",
    ], blank(FORM_BOX_WHY.fillByHand, SUMS)),
    ...each(["Date (day and month) - Signature of clerk", "Year (yy) - Signature of clerk", "Signature of clerk"], blank(FORM_BOX_WHY.forTheCourtOffice)),
  },
};
