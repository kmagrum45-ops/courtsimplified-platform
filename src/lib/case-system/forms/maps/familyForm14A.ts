/**
 * FAMILY LAW RULES FORM 14A, AFFIDAVIT (GENERAL) (FLR 14A, Sept. 1, 2005; effective May 1, 2006): every box of the
 * official PDF and the fact that fills it (Lane B, 11 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-14a-sept105-en-fil.pdf; test:form-maps checks every one has an entry here).
 *
 * Filed by either side, with a motion or on its own (r. 14 (9) and the rules that name it). Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given.
 * An affidavit is sworn evidence, so none of it is filled from the story. Who swears it ("My name is", "I live in") may be
 * the person or a witness, so it is filled by hand, as on Small Claims Form 15B; the statements of fact are the person's
 * own, in numbered paragraphs. The date, the place of swearing and the signatures are completed when it is sworn.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const DEPONENT = "who swears or affirms the affidavit (the person or a witness): their full legal name and the municipality and province they live in";
const FACTS = "the statements of fact the deponent swears or affirms, in numbered paragraphs, in their own words (sworn evidence: never filled from the story)";

const fileNumber = blank("The court file number is not held in the case record yet: copy it from the application.", FILE_NUMBER);
const court = blank("The court office is not held in the case record yet: copy it from the application.", COURT_OFFICE);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

export const FAMILY_FORM_14A: FormMapDefinition = {
  id: "family/14A",
  court: "family",
  number: "14A",
  title: "Affidavit (General)",
  pdf: {
    file: "docs/sources/forms/flr-14a-sept105-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/14a/flr-14a-sept105-en-fil.pdf",
    sha256: "ff0ff2936d6f195004ba517dd32c7b89b8c8a814584437b9d27cee014a815333",
    fetched: "2026-12-11",
  },
  boxes: {
    ...each(["Court File Number", "Court File Number - Page 2"], fileNumber),
    ...each(["Name of court", "Court office address"], court),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant(s) — Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant(s) — Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent(s) — Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent(s) — Lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),

    // ---- Who swears it, and the facts (sworn evidence: the deponent's own)
    ...each(["full legal name", "municipality & province"], blank(FORM_BOX_WHY.fillByHand, DEPONENT)),
    ...each([
      "Set out the statements of fact in consecutively numbered paragraphs",
      "Set out the statements of fact in consecutively numbered paragraphs - continued",
    ], blank(FORM_BOX_WHY.fillByHand, FACTS)),

    // ---- The swearing or affirming, completed when it is sworn
    ...each([
      "date of affidavit (d, m, y)", "date of affidavit (d, m, y) 2", "municipality", "province, state, or country", "date of signature",
      "Name of Commissioner for taking affidavits",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each(["Signature", "Signature of Commissioner for taking affidavits"], blank(FORM_BOX_WHY.signedByHand)),
  },
};
