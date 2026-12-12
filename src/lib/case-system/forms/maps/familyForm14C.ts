/**
 * FAMILY LAW RULES FORM 14C, CONFIRMATION OF MOTION (FLR 14C, September 24, 2024; effective Jan. 22, 2025): every box
 * of the official PDF and the fact that fills it (Lane B, 11 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-14c-sep24-en.pdf; test:form-maps checks every one has an entry here).
 *
 * The party making the motion gives it to the clerk, from either side (r. 14 (11) (e); family:both:bringing-a-motion).
 * Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given;
 *   - "My name is" and "I am the applicant / the respondent in this case", when the person confirms it themselves (no
 *     representative recorded and their side known: signerBoxes.ts `signerBlank`).
 * Whether the parties conferred, the motion's date and time, the case conference, what is going ahead, the orders, the
 * pages relied on, the time estimates and the confirmations are the person's own, left blank with their reason, as are
 * the signature and its date.
 *
 * Pure. States no law.
 */
import { bringsTheCase } from "../../caseFile/caseFile";
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameBox, signerBlank } from "./signerBoxes";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const LAWYER_OR_OTHER = "who gives the confirmation when it is not the person themselves (their lawyer, or someone else), with the name";
const MOTION = "the motion's scheduled date and time, the judge, whether a case conference was held, and what is going ahead, as the person confirms them";
const CONFERRED = "whether the person conferred with the other party about the motion (and if not, why), in their own words";
const ORDERS = "the specific orders the person asks for on the motion, in their own words";
const MATERIAL = "the pages or tabs of the motion material the person relies on, the time estimates and the confirmations, as the person gives them";

const fileNumber = blank("The court file number is not held in the case record yet: copy it from the application.", FILE_NUMBER);
const court = blank("The court office is not held in the case record yet: copy it from the application.", COURT_OFFICE);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/**
 * "I am the applicant / the respondent in this case": ticked from the side, when the person confirms it themselves.
 * `startsTheCase` is true for the applicant's tick, false for the respondent's.
 */
const iAm = (startsTheCase: boolean) => ({
  kind: "fill" as const,
  fact: `side (the person ${startsTheCase ? "starts" : "answers"} the case), when they confirm it themselves`,
  read: (ctx: FormContext): boolean | null => (ctx.file.side.state === "answered" ? bringsTheCase(ctx.file) === startsTheCase : null),
  missing: { what: "whether you started the case or are answering it", addAt: "story" as const },
  blankWhen: signerBlank,
});

export const FAMILY_FORM_14C: FormMapDefinition = {
  id: "family/14C",
  court: "family",
  number: "14C",
  title: "Confirmation of Motion",
  pdf: {
    file: "docs/sources/forms/flr-14c-sep24-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/14c/flr-14c-sep24-en.pdf",
    sha256: "2e310b61539922e17d1a8c8da184a1c960b31e2d3c463f66b0d93869fd3b47df",
    fetched: "2026-12-11",
  },
  boxes: {
    ...each(["Court File Number, page 1", "Court File Number page 2"], fileNumber),
    ...each(["Name of court", "Court office address"], court),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant(s) - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent(s) - Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),
    "Name & address of Children’s Lawyer’s agent (street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)) and name of person represented": blank(FORM_BOX_WHY.fillByHandIfItApplies),

    // ---- 1. Who confirms it
    "Full legal name": ownNameBox(),
    "the applicant in this case": iAm(true),
    "the respondent in this case": iAm(false),
    ...each(["the lawyer", "Name", "other", "Specify"], blank(FORM_BOX_WHY.fillByHandIfItApplies, LAWYER_OR_OTHER)),

    // ---- 2 to 10. Conferring, the motion, the orders, the material
    ...each(["Yes", "No", "Provide reasons"], blank(FORM_BOX_WHY.fillByHand, CONFERRED)),
    ...each([
      "Date and time for this motion", "AM/PM", "Name of Justice", "Yes a case conference was held",
      "No a case conference has not been held on the substantive issues in this case", "Name of Justice (case managment judge)",
      "going ahead on the issues listed in paragraph 7 below", "going ahead for a consent order", "being adjourned on consent",
      "Date adjourned on consent", "event", "reasons for adjournment", "going ahead for a contested adjournment",
      "date of contested adjournment", "name of person asking for adjournment", "Reasons for contested adjournment",
    ], blank(FORM_BOX_WHY.fillByHand, MOTION)),
    "List the specific orders below": blank(FORM_BOX_WHY.ordersInYourWords, ORDERS),
    ...each([
      "I confirm that I will bring a draft order to the motion", "pages / tabs", "I confirm that the parties have discussed costs",
      "Applicant - time estimate (in minutes)", "Respondent - time estimate (in minutes)", "total minutes",
      "If the information in this form is no longer correct at any time before the motion is heard, I will update this form as required by subrule 14(11.2) of the Family Law Rules",
    ], blank(FORM_BOX_WHY.fillByHand, MATERIAL)),

    // ---- Who signs
    "Date of signature": blank(FORM_BOX_WHY.writtenOnTheDay),
    "Lawyers or party's signature": blank(FORM_BOX_WHY.signedByHand),
  },
};
