/**
 * FORM 11B, DEFAULT JUDGMENT (Small Claims Court, Jan. 1, 2021): every box of the official PDF and the fact that fills it
 * (Lane B, 11 Dec 2026; the same method as Forms 7A and 9A). The box names are the PDF's own
 * (docs/sources/forms/scr-11b-jan21-en-fil.pdf, read with pdf.js; test:form-maps checks every one has an entry here).
 *
 * The plaintiff fills it in and files it; the clerk signs it. Page 1 is filled from the record like Form 7A: the court
 * office and Plaintiff No. 1 (the person, so their phone and email are asked) and Defendant No. 1 with their
 * representatives, and the "listed on attached Form 1A" ticks.
 *
 * Page 2 is blank where the record does not hold the fact:
 *   - which notice applies (noted in default, or a default in payment and the document it was under);
 *   - who the judgment is given against: filled only when the record holds exactly one defendant; with more than one,
 *     which of them were noted in default is not held, so it is filled by hand;
 *   - the sums. The debt is the amount claimed MINUS any payments received since the claim was issued, so the amount
 *     claimed alone is not written there; the interest, costs, total and post-judgment rate are the person's to work out;
 *   - the clerk's date and signature, for the court office.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { partyBoxes } from "../partyBoxes";
import { onlyDebtorNameBoxes } from "./enforcementBoxes";
import { withSections } from "./boxSections";

const WHICH_DEFAULT = "which applies: the defendant was noted in default, or the defendant defaulted in a payment (and the document it was under, with its date)";
const AGAINST = "which defendants were noted in default (the judgment is given against them)";
const DEBT = "the debt: the principal amount claimed minus any payments received since the claim was issued";
const INTEREST = "the pre-judgment interest: the sum it is calculated on, the rate, the dates it runs from and to, the number of days and the amount";
const COSTS = "the costs to date, including the cost of issuing the judgment, and the total";
const POST_JUDGMENT = "the post-judgment interest rate";

const claimNumber = claimNumberBox();
const plaintiff = (ctx: FormContext) => ctx.plaintiffs[0];
const defendant = (ctx: FormContext) => ctx.defendants[0];

export const FORM_11B: FormMapDefinition = {
  id: "small-claims/11B",
  court: "small-claims",
  number: "11B",
  title: "Default Judgment",
  pdf: {
    file: "docs/sources/forms/scr-11b-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/11b/scr-11b-jan21-en-fil.pdf",
    sha256: "9ba0126cfc651df9ba5dddc2d0d6edcdc03c83947c1d44218f5f32ef7cb1d1a6",
    fetched: "2026-12-10",
  },
  // The two interest rates, each by the words printed beside it (site owner, 18 Dec 2026, C1; maps/boxSections.ts).
  boxes: withSections({ "percentage 1": "PRE-JUDGMENT INTEREST", "percentage 2": "This judgment bears post-judgment interest at" }, {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim Number, page 2"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes("Small Claims Court Address", "Small Claims Court Phone number", FORM_BOX_WHY.courtOfficeNotHeld),
    "Additional plaintiff(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one plaintiff", read: (ctx) => ctx.plaintiffs.length > 1, missing: { what: "", addAt: "parties" } },
    ...partyBoxes({
      lastOrCompany: "Last name, or name of company - plaintiff", first: "First name - plaintiff", second: "Second name - plaintiff", alsoKnownAs: "Also known as - plaintiff",
      street: "Address (street number, apt., unit) - plaintiff", city: "City/Town - plaintiff", province: "Province - plaintiff", phone: "Phone number - plaintiff", postalCode: "Postal code - plaintiff", email: "Email address - plaintiff",
      repName: "Plaintiff's Representative", repLso: "Law Society of Ontario Number - Plaintiff's Representative", repStreet: "Address (street number, apt., unit) - Plaintiff's Representative", repCity: "City/Town - Plaintiff's Representative", repProvince: "Province - Plaintiff's Representative", repPhone: "Phone Number - Plaintiff's Representative", repPostalCode: "Postal code - Plaintiff's Representative", repEmail: "Email address - Plaintiff's Representative",
    }, plaintiff, "plaintiffs[0]", "the plaintiff", true),
    "Additional defendant(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one defendant", read: (ctx) => ctx.defendants.length > 1, missing: { what: "", addAt: "parties" } },
    ...partyBoxes({
      lastOrCompany: "Last name, or name of company - Defendant", first: "First name - Defendant", second: "Second name - Defendant", alsoKnownAs: "Also known as - Defendant",
      street: "Address (street number, apt., unit) - Defendant", city: "City/Town - Defendant", province: "Province - Defendant", phone: "Phone number - Defendant", postalCode: "Postal code - Defendant", email: "Email address - Defendant",
      repName: "Defendant's Representative", repLso: "Law Society of Ontario Number - Defendant's Representative", repStreet: "Address (street number, apt., unit) - Defendant's Representative", repCity: "City/Town - Defendant's Representative", repProvince: "Province - Defendant's Representative", repPhone: "Phone number - Defendant's Representative", repPostalCode: "Postal code - Defendant's Representative", repEmail: "Email address - Defendant's Representative",
    }, defendant, "defendants[0]", "the defendant", false),

    // ---- Page 2: the notice to the defendants (one box only)
    ...each(["You have been noted in default according to Rule 11.01", "You have defaulted in your payment according to Rule 9.03(2)(b), pursuant to"], blank(FORM_BOX_WHY.fillByHand, WHICH_DEFAULT)),
    ...each(["Name of document", "Date (day and month)", "year (yy)"], blank(FORM_BOX_WHY.fillByHandIfItApplies, WHICH_DEFAULT)),

    // ---- Page 2: who the judgment is given against
    ...onlyDebtorNameBoxes({ last: "Last name or name of company - Defendant 1", first: "First name - Defendant 1", second: "Second name - Defendant 1", aka: "Also known as - Defendant 1" }),
    ...each([
      "Last name, or name of company - Defendant 2", "First name - Defendant 2", "Second name - Defendant 2", "Also known as - Defendant 2",
      "Last name, or name of company - Defendant 3", "First name - Defendant 3", "Second name - Defendant 3", "Also known as - Defendant 3",
      "Additional defendant(s) listed on attached page (list in same format)",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, AGAINST)),

    // ---- Page 2: the sums
    "Debt (0.00)": blank(FORM_BOX_WHY.fillByHand, DEBT),
    ...each(["sum (0.00)", "percentage 1", "start date (day and month)", "start date - year (yy)", "end date (day and month)", "end date - year (yy)", "number of days", "Pre-judgment interest (0.00)"], blank(FORM_BOX_WHY.fillByHandIfItApplies, INTEREST)),
    ...each(["Costs (0.00)", "TOTAL (0.00)"], blank(FORM_BOX_WHY.fillByHand, COSTS)),
    "percentage 2": blank(FORM_BOX_WHY.fillByHand, POST_JUDGMENT),

    // ---- Page 2: signed by the clerk
    ...each(["Date (day and month) of clerk signature", "Year (yy) of clerk signature", "Signature of clerk"], blank(FORM_BOX_WHY.forTheCourtOffice)),
  }),
};
