/**
 * FAMILY LAW RULES FORM 14, NOTICE OF MOTION (FLR 14, March 1, 2018; effective July 1, 2018): every box of the official
 * PDF and the fact that fills it (Lane B, 11 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/form_14_2018.pdf; test:form-maps checks every one has an entry here).
 *
 * Whoever makes the motion fills it, from either side (r. 14 (9); family:both:bringing-a-motion). Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given;
 *   - "(name of person making the motion)", the person's own name, once their side is known;
 *   - the typed name, address for service and phone of who signs, when the person signs it themselves
 *     (signerBoxes.ts `ownNameAddressPhoneBox`).
 * The motion's date, time and place, the orders asked for, the two ticks for what is served with it and the documents in
 * the continuing record it relies on are the person's own, left blank with their reason, as are the signature and its
 * date.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameAddressPhoneBox, ownNameBox, partyBlank } from "./signerBoxes";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const HEARING = "the date, time and place the motion will be heard, as arranged with the court office";
const ORDERS = "the orders the person asks for on the motion, in their own words";
const SERVED = "what is served with the notice (the affidavits in support, and a notice of case conference with a motion to change an order)";
const RELYING = "the documents in the continuing record the person making the motion also relies on";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

export const FAMILY_FORM_14: FormMapDefinition = {
  id: "family/14",
  court: "family",
  number: "14",
  title: "Notice of Motion",
  pdf: {
    file: "docs/sources/forms/form_14_2018.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/14/form_14_2018.pdf",
    sha256: "d325b0751b026a55668daa8b25872ddc3139cce5df98c62106a5278b2f738634",
    fetched: "2026-12-11",
  },
  boxes: {
    "Court File Number": fileNumber,
    ...each(["Name of court", "Court office address"], court),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant's full legal name & address for servce ­­‑ street & number, municipality, postal code, telephone & fax numers and e-mail address (if any)",
      lawyer: "Applicant lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),

    // ---- The motion: when and where, who makes it, what goes with it, the orders asked for
    ...each(["date", "time", "place of hearing"], blank(FORM_BOX_WHY.fillByHand, HEARING)),
    "name of person making the motion": ownNameBox(partyBlank),
    ...each([
      "A copy of the affidavits in support of this motion isare served with this notice",
      "A notice of a case conference is served with this notice to change an order",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, SERVED)),
    "list documents": blank(FORM_BOX_WHY.fillByHandIfItApplies, RELYING),
    "State the order or orders requested on this motion": blank(FORM_BOX_WHY.ordersInYourWords, ORDERS),

    // ---- Who signs
    "Typed or printed name of person or of persons lawyer address for service, telephone & fax numbers and e-mail address (if any)": ownNameAddressPhoneBox,
    "date of signature": blank(FORM_BOX_WHY.writtenOnTheDay),
    "Signature of person making this motion or of persons lawyer": blank(FORM_BOX_WHY.signedByHand),
  },
};
