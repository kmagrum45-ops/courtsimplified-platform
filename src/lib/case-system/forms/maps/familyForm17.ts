/**
 * FAMILY LAW RULES FORM 17, CONFERENCE NOTICE (FLR 17, Nov. 1, 2018; effective Jan. 1, 2019): every box of the official
 * PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-17-nov18-en-fil.pdf; test:form-maps checks every one has an entry here).
 *
 * "A party who asks for a case conference shall serve and file a case conference notice (Form 17)" (r. 17 (4.1)); the
 * steps family:applicant:answer-received and family:respondent:answer-filed list it. Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given;
 *   - "TO (name of party or parties or lawyers)", the other side's names, once the person's side is known;
 *   - "This conference has been requested by: the applicant / the respondent", from the side the person answered
 *     (signerBoxes.ts `sideTick`): the person asking for the conference is the one filling the notice.
 * Everything else is blank, each with its reason: the court boxes; the Children's Lawyer; the kind of conference and how
 * to take part (radio buttons, which no map fills); its place, date and time, arranged with the court office; the issues,
 * in the person's own words; a conference asked for by the judge or someone else; and the clerk's date and signature.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { otherSideNamesBox, sideTick } from "./signerBoxes";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const WHEN_WHERE = "the conference's place, time and date, as arranged with the court office";
const HOW = "the kind of conference and how to take part (in person, by video or by telephone), as arranged with the court office";
const OTHER_REQUESTER = "who asked for the conference when it is not a party (the case management judge, or someone else)";
const ISSUES = "the issues the conference is to deal with, in the person's own words";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

export const FAMILY_FORM_17: FormMapDefinition = {
  id: "family/17",
  court: "family",
  number: "17",
  title: "Conference Notice",
  pdf: {
    file: "docs/sources/forms/flr-17-nov18-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/17/flr-17-nov18-en-fil.pdf",
    sha256: "16f44674e2f1bee25ac4d984fa7a7ea68f5575016aa938dcbcbdc53950f710cd",
    fetched: "2026-12-12",
  },
  boxes: {
    "Court File Number": fileNumber,
    ...each(["Name of court", "Court office address"], court),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant's full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),
    "Name & address of Children’s Lawyer’s agent (street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)) and name of person represented": blank(FORM_BOX_WHY.fillByHandIfItApplies),

    // ---- To whom, which conference, when and where
    "TO name of party or parties or lawyers": otherSideNamesBox,
    "Type of conference": blank(FORM_BOX_WHY.radioByHand, HOW),
    ...each(["place of conference", "time", "date"], blank(FORM_BOX_WHY.fillByHand, WHEN_WHERE)),

    // ---- Who asked for it
    "the applicant": sideTick(true),
    "the respondent": sideTick(false),
    ...each(["the case management judge", "Other specify", "other; specify"], blank(FORM_BOX_WHY.fillByHandIfItApplies, OTHER_REQUESTER)),

    // ---- The issues, and how to take part
    "to deal with the following issues:": blank(FORM_BOX_WHY.issuesInYourWords, ISSUES),
    "You must participate at the time and date by": blank(FORM_BOX_WHY.radioByHand, HOW),
    ...each(["location of video terminal or telephone", "name of person"], blank(FORM_BOX_WHY.fillByHandIfItApplies, HOW)),

    // ---- The clerk signs
    ...each(["Date of signature", "Signature of clerk of the court"], blank(FORM_BOX_WHY.forTheCourtOffice)),
  },
};
