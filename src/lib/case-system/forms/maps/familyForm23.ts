/**
 * FAMILY LAW RULES FORM 23, SUMMONS TO WITNESS (FLR 23, Sept. 1, 2023; effective Jan. 15, 2024): every box of the official
 * PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-23-sep23-en.pdf; test:form-maps checks every one has an entry here).
 *
 * Served on a witness by special service, with the witness fee, by a party who wants the witness to give evidence in
 * court or to be questioned and to bring documents or other things (r. 23 (3)), at least seven days before the witness
 * must be there (r. 23 (3.2)). Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given;
 *   - on page 2, the person to contact about the summons and the party attending the hearing: the person's own name,
 *     street address and phone, when they act for themselves (signerBoxes.ts; by hand when a representative is recorded).
 * Everything else is blank, each with its reason:
 *   - the witness, where and when they must come, and before whom (the case record does not hold them);
 *   - the days of attendance and the allowances that make up the witness fee;
 *   - the date of issue;
 *   - the documents and things the witness must bring.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameAddressPhoneBox } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const WITNESS = "the witness's full legal name and address, the address they must come to, the date and time, and the court or other person they give evidence before";
const FEE = "the days of attendance and the appearance, travel, and overnight hotel and meal allowances that make up the witness fee";
const ISSUED = "the date the summons is issued";
const DOCUMENTS = "the date and a description of every document or thing the witness must bring";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/**
 * Each box's section, where the PDF tells boxes apart only by a number in their names (site owner, 18 Dec 2026, C1: "give
 * vague ones their section"; maps/boxSections.ts): the words printed by the box on its page of the official PDF.
 * test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "Address:  street & number, municipality, postal code 1": "TO: (full legal name of witness)",
  "Address:  street & number, municipality, postal code 2": "YOU MUST: (1) come to",
};

export const FAMILY_FORM_23: FormMapDefinition = {
  id: "family/23",
  court: "family",
  number: "23",
  title: "Summons to Witness",
  pdf: {
    file: "docs/sources/forms/flr-23-sep23-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/23/flr-23-sep23-en.pdf",
    sha256: "84857a2a41654fd92a4028cfa7c4746119e9010ecdc216d233ba3087eb81181f",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    ...each(["Court File Number, page 1", "Court File Number, page 2"], fileNumber),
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

    // ---- Page 1: "TO: (full legal name of witness) of (address)", "YOU MUST: (1) come to (address) on (date), at
    // (time); (2) give evidence ... before (court or other person)"
    ...each([
      "Full legal name of witness",
      "Address:  street & number, municipality, postal code 1", "Address:  street & number, municipality, postal code - 1 continued",
      "Address:  street & number, municipality, postal code 2", "Address:  street & number, municipality, postal code - 2 continued",
      "Date", "Time", "Court or other person",
    ], blank(FORM_BOX_WHY.summonsByHand, WITNESS)),

    // ---- Page 1: the witness fee, then the date of issue
    ...each([
      "Number of days", "Daily appearance allowance (0.00)", "Total appearance allowance - all days (0.00)", "Travel allowance each way (0.00)",
      "Total travel allowance ($0.00)", "Overnight hotel and meal allowance ($0.00)", "TOTAL ($0.00)",
    ], blank(FORM_BOX_WHY.summonsByHand, FEE)),
    "Date of issue": blank(FORM_BOX_WHY.fillByHand, ISSUED),

    // ---- Page 2: what the witness must bring, then who to contact and who attends (the person, when they act for themselves)
    "Give the date of every document that the witness must bring and give enough of a description to identify each document or thing that the witness must bring": blank(FORM_BOX_WHY.fillByHand, DOCUMENTS),
    "Name, address, telephone number, and email address (if any) of the person to contact for more information about this summons": ownNameAddressPhoneBox,
    "Name, address, telephone number, and email address (if any) of the lawyer or party acting in person who will be attending the hearing": ownNameAddressPhoneBox,
  }),
};
