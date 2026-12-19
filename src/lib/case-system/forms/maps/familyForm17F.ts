/**
 * FAMILY LAW RULES FORM 17F, CONFIRMATION OF CONFERENCE (FLR 17F, September 24, 2024; effective Jan. 22, 2025): every box
 * of the official PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-17f-sep24-en-fil.pdf; test:form-maps checks every one has an entry here).
 *
 * Each party gives it to the clerk before a case, settlement or trial management conference (r. 17 (14); the steps
 * family:both:case-conference-scheduled, settlement-conference-scheduled and trial-management-conference-scheduled).
 * Filled from the record, as Form 14C (the confirmation of motion, the same layout):
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given;
 *   - "My name is" and "I am the applicant / the respondent", when the person confirms it themselves (no representative
 *     recorded and their side known: signerBoxes.ts `signerBlank`).
 * Whether the parties conferred, which conference, its date and time, what is going ahead, the issues, the pages relied
 * on, the time estimates and costs are the person's own, left blank with their reason, as are the signature and its
 * date.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameBox, sideTick, signerBlank } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const LAWYER_OR_OTHER = "who gives the confirmation when it is not the person themselves (their lawyer, with the client's name, or someone else)";
const CONFERRED = "what the person conferred with the other party about (disclosure, resolving the issues, the material, the time estimates), or why they did not, in their own words";
const CONFERENCE = "which conference, its date and time, the case management judge, and what is going ahead (the issues, a consent order, or an adjournment and why), as the person confirms them";
const ISSUES = "the important issues to be resolved at the conference, in the person's own words";
const MATERIAL = "the pages or tabs of the material the person relies on, the time estimates, and whether costs were discussed, as the person gives them";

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
  "Date 1": "3. The scheduled date and time for this",
  "Date 2": "being adjourned on consent to",
  "Date 3": "going ahead for a contested adjournment to",
};

export const FAMILY_FORM_17F: FormMapDefinition = {
  id: "family/17F",
  court: "family",
  number: "17F",
  title: "Confirmation of Conference",
  pdf: {
    file: "docs/sources/forms/flr-17f-sep24-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17f/flr-17f-sep24-en-fil.pdf",
    sha256: "6f587da9f53aaaa54f1a2de8d9e2e6373bdf6407f774681d086999da00d019a7",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    ...each(["Court File Number, page 1", "Court File Number, page 2"], fileNumber),
    ...each(["Name of court", "Court office address"], court),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent(s) Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),
    "Name & address of Children’s Lawyer’s agent (street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)) and name of person represented": blank(FORM_BOX_WHY.fillByHandIfItApplies),

    // ---- 1. Who confirms it
    "Full legal name": ownNameBox(),
    "I am the applicant": sideTick(true, signerBlank),
    "I am the respondent": sideTick(false, signerBlank),
    ...each(["I am the lawyer", "Name of lawyer's client", "I am (other)", "Other (Specify)"], blank(FORM_BOX_WHY.fillByHandIfItApplies, LAWYER_OR_OTHER)),

    // ---- 2. Conferring
    ...each([
      "disclosure issues", "a resolution of the outstanding issues (whether on a temporary or final basis", "material for the conference",
      "time estimates for the conference", "Reasons for not conferring with the opposing counsel or party",
    ], blank(FORM_BOX_WHY.fillByHand, CONFERRED)),

    // ---- 3 to 5. The conference and what is going ahead
    ...each([
      "case conference", "settlement conference", "trial management conference", "Date 1", "Time (00:00)", "Name of case management judge",
      "going ahead on the issues listed in paragraph 6 below", "going ahead for a consent order", "being adjourned on consent", "Date 2", "Event",
      "Reasons  for adjournment", "going ahead for a contested adjournment", "Date 3", "Name of person asking for adjournment", "Reasons for contested adjournment",
    ], blank(FORM_BOX_WHY.fillByHand, CONFERENCE)),

    // ---- 6. The issues
    ...each([
      "a) Important issue to be resolved", "b) Important issue to be resolved", "c) Important issue to be resolved",
      "d) Important issue to be resolved", "e) Important issue to be resolved", "f) Important issue to be resolved",
    ], blank(FORM_BOX_WHY.issuesInYourWords, ISSUES)),

    // ---- 7 to 9. The material, the time estimates, costs
    ...each([
      "Pages/tabs", "Number of minutes - applicant", "Number of minutes - respondent", "Total number of minutes",
      "I confirm that the parties have discussed costs",
    ], blank(FORM_BOX_WHY.fillByHand, MATERIAL)),

    // ---- Who signs
    "Date of signature": blank(FORM_BOX_WHY.writtenOnTheDay),
    "Lawyer’s or party’s signature": blank(FORM_BOX_WHY.signedByHand),
  }),
};
