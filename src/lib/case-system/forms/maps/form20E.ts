/**
 * FORM 20E, NOTICE OF GARNISHMENT (Small Claims Court, Jan. 1, 2021): every box of the official PDF and the fact that
 * fills it (Lane B, 11 Dec 2026; the same method as Form 20C, whose creditor and debtor boxes it shares). The box names
 * are the PDF's own: docs/sources/forms/scr-20e-jan21-en-fil.pdf, read with pdf.js; test:form-maps checks every one has
 * an entry here. Page 4 (instructions, "DO NOT FILE THIS PAGE") has no boxes.
 *
 * Filled for the side that started the case: the court office; the creditor (the person's side) with address and
 * representative; the debtor with address (only with one defendant held: maps/enforcementBoxes.ts); and the creditor
 * and debtor on the garnishee's payment notice (page 3).
 *
 * The garnishee (who owes the debtor money), the court that issues the garnishment and its address, and the amount
 * unsatisfied are not held: blank, with the fact they need (docs/forms/facts-needed.md). The garnishment number is the
 * clerk's; the date and amount of each payment are the garnishee's to write.
 *
 * Pure. States no law.
 */
import type { FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { creditorBoxes, moreThanOneDefendant, morePlaintiffsTick, onlyDebtorBoxes, onlyNameOf } from "./enforcementBoxes";

const CLAIM_NUMBER = "the claim number (court file number)";
const GARNISHEE = "the garnishee (the person or business that owes or will owe the debtor money, such as an employer or bank): their name, address, phone and email";
const ISSUING_COURT = "the Small Claims Court that issues the garnishment, and its address (where the garnishee sends each payment)";
const UNSATISFIED = "the amount unsatisfied on the judgment";
const PAYMENT = "the date and amount of each payment, written by the garnishee when they pay";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);

export const FORM_20E: FormMapDefinition = {
  id: "small-claims/20E",
  court: "small-claims",
  number: "20E",
  title: "Notice of Garnishment",
  pdf: {
    file: "docs/sources/forms/scr-20e-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20e/scr-20e-jan21-en-fil.pdf",
    sha256: "44be8b9df1c8008276609481353cbbb3a813c50d2bcceb2af18d72a090826f98",
    fetched: "2026-12-11",
  },
  boxes: {
    // ---- Page 1: the court, the creditor, the debtor and the garnishee
    ...each(["Claim Number, page 1", "Claim Number, page 2", "Claim Number, page 3", "Claim Number"], claimNumber),
    ...each(["Garnishment Number (Assigned by clerk), page 1", "Garnishment Number (Assigned by clerk), page 2", "Garnishment Number (Assigned by clerk), page 3", "Garnishment Number"], blank(FORM_BOX_WHY.forTheCourtOffice)),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Small Claims Court Address", "Small Claims Court Phone number"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Additional creditor(s) listed on the attached Form 1A": morePlaintiffsTick,
    ...creditorBoxes({
      lastOrCompany: "Last name, or name of company - creditor", first: "First name - creditor", second: "Second name - creditor", alsoKnownAs: "Also known as - creditor",
      street: "Address (street number, apt., unit) - creditor", city: "City/Town - creditor", province: "Province - creditor", phone: "Phone number - creditor", postalCode: "Postal code - creditor", email: "Email address - creditor",
      repName: "Creditor's Representative", repLso: "Law Society of Ontario number - Creditor's Representative", repStreet: "Address (street number, apt., unit) - Creditor's Representative", repCity: "City/Town - Creditor's Representative", repProvince: "Province - Creditor's Representative", repPhone: "Phone number - Creditor's Representative", repPostalCode: "Postal code - Creditor's Representative", repEmail: "Email address - Creditor's Representative",
    }),
    ...onlyDebtorBoxes({
      lastOrCompany: "Last name, or name of company - debtor", first: "First name - debtor", second: "Second name - debtor", alsoKnownAs: "Also known as - debtor",
      street: "Address (street number, apt., unit) - debtor", city: "City/Town - debtor", province: "Province - debtor", phone: "Phone number - debtor", postalCode: "Postal code - debtor", email: "Email address - debtor",
    }),
    ...each([
      "Last name, or name of company - garnishee", "First name - garnishee", "Second name - garnishee", "Also known as - garnishee",
      "Address (street number, apt., unit) - garnishee", "City/Town - garnishee", "Province - garnishee", "Phone number - garnishee", "Postal code - garnishee", "Email address - garnishee",
    ], blank(FORM_BOX_WHY.fillByHand, GARNISHEE)),

    // ---- Page 2: to the garnishee: the issuing court and the amount unsatisfied; the clerk signs
    "Garnishment issuing court": blank(FORM_BOX_WHY.fillByHand, ISSUING_COURT),
    "Amount unsatisfied (0.00)": blank(FORM_BOX_WHY.fillByHand, UNSATISFIED),
    ...each(["Date (day and month) - Signature of clerk", "Year (yy) - Signature of clerk", "Signature of clerk"], blank(FORM_BOX_WHY.forTheCourtOffice)),

    // ---- Page 3: the garnishee's payment notice (its top part is the creditor's)
    "Court address": blank(FORM_BOX_WHY.fillByHand, ISSUING_COURT),
    "Name of Creditor": {
      kind: "fill", fact: "plaintiffs[0] name (the only plaintiff: the creditor)", read: onlyNameOf((ctx) => ctx.plaintiffs),
      missing: { what: "the creditor's name", addAt: "parties" }, blankWhen: (ctx) => (ctx.plaintiffs.length > 1 ? FORM_BOX_WHY.fillByHand : null),
    },
    "Name of Debtor": {
      kind: "fill", fact: "defendants[0] name (the only defendant: the debtor)", read: onlyNameOf((ctx) => ctx.defendants),
      missing: { what: "the debtor's name", addAt: "parties" }, blankWhen: moreThanOneDefendant,
    },
    "Name of Garnishee": blank(FORM_BOX_WHY.fillByHand, GARNISHEE),
    ...each(["Date (day and month) of payment", "Year (yy) of payment", "Amount enclosed (0.00)"], blank(FORM_BOX_WHY.fillByHand, PAYMENT)),
  },
};
