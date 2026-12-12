/**
 * FAMILY LAW RULES FORM 12, NOTICE OF WITHDRAWAL (FLR 12, September 1, 2005; effective May 1, 2006): every box of the
 * official PDF and the fact that fills it (Lane B, 11 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-12-sept105-en-fil.pdf; test:form-maps checks every one has an entry here).
 *
 * Either side may withdraw (family:both:withdrawing-a-claim). Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts);
 *   - each side's lawyer, if given;
 *   - "My name is", the person's own name.
 * What is withdrawn (the application, answer, notice of default hearing, notice of motion or other, and its date), against
 * whom, and whether completely or only in part is the person's own choice, left blank with its reason, as are the
 * signature and its date.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { you } from "../familyPartyBoxes";
import { partyName } from "../../parties/parties";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const WHAT = "what the person withdraws (the application, answer, notice of default hearing, notice of motion or another document, and its date), against whom, and whether completely or only in part, each the person's own choice";

const fileNumber = blank("The court file number is not held in the case record yet: copy it from the application.", FILE_NUMBER);
const court = blank("The court office is not held in the case record yet: copy it from the application.", COURT_OFFICE);
const what = blank(FORM_BOX_WHY.fillByHand, WHAT);
const signed = blank("Signed and dated by hand.");

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

export const FAMILY_FORM_12: FormMapDefinition = {
  id: "family/12",
  court: "family",
  number: "12",
  title: "Notice of Withdrawal",
  pdf: {
    file: "docs/sources/forms/flr-12-sept105-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/12/flr-12-sept105-en-fil.pdf",
    sha256: "2b8a198486ef8110b72f3eff2621b2bd95e0fe1b7ed9f95a22902e70b10609a7",
    fetched: "2026-12-11",
  },
  boxes: {
    "Court File Number": fileNumber,
    ...each(["Name of court", "Court office address"], court),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant(s) lawyer - Full legal name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent(s) - Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent(s) lawyer - Full legal name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),

    // ---- "My name is", then what is withdrawn, against whom and how far
    "Full legal name": { kind: "fill", fact: "you: full legal name (\"My name is\")", read: (ctx) => { const party = you(ctx); return party ? partyName(party) : null; }, missing: { what: "your full legal name", addAt: "parties" } },
    ...each([
      "application", "Date of application", "answer", "Date of answer", "notice of default hearing", "Date of notice of default hearing", "notice of motion", "Date of notice of motion", "Other", "Specify",
      "Names of parties against whom there is to be a withdrawal", "completely", "regarding", "State limited nature of withdrawal",
    ], what),
    ...each(["Signature of party making withdrawal or of partys lawyer", "Date of signature"], signed),
  },
};
