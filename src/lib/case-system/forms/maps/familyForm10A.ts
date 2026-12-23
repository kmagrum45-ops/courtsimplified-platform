/**
 * FAMILY LAW RULES FORM 10A, REPLY (FLR 10A, Sept. 1, 2005; effective May 1, 2006): every box of the official PDF and the
 * fact that fills it (Lane B, 11 Dec 2026). Box names are the PDF's own (docs/sources/forms/flr-10a-e.pdf, an XFA form
 * whose boxes are named by their place, "form1[0].page1[0]…textfield[0]"; what each holds was read from the printed
 * page beside it and checked on a filled copy; test:form-maps checks every box has an entry here).
 *
 * The steps list it for both sides: family:applicant:answer-received and family:respondent:answer-filed. Filled from the
 * record:
 *   - each side's full legal name, and its address for service, phone and email (maps/familyPartyBlock.ts: this form gives
 *     each side two lines, the names and then the rest);
 *   - each side's lawyer, if given;
 *   - "My name is", the person's own name.
 * Everything else is blank, each with its reason:
 *   - whether the reply is by the applicant or an added respondent (a pair of radio buttons, which no map fills);
 *   - the Children's Lawyer;
 *   - which of the answer's claims the person agrees with or not, and the facts for their position (their own choice
 *     and words);
 *   - the signature and date.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { you } from "../familyPartyBoxes";
import { partyName } from "../../parties/parties";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const WHO_REPLIES = "whether the reply is by the applicant or by an added respondent";
const CHILDRENS_LAWYER = "the Children's Lawyer's agent for service, if one acts, and the person represented";
const POSITION = "which of the claims in the answer the person agrees with and which they do not (by the numbers on page 3 of the answer), and whether they ask that the rest be dismissed with costs, each the person's own choice";
const FACTS = "the important facts supporting the person's position, in numbered paragraphs, in their own words";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);
const position = blank(FORM_BOX_WHY.positionByHand, POSITION);
const signed = blank(FORM_BOX_WHY.signedAndDatedByHand);
const formButton = blank("A button of the PDF itself (save, print or clear), not part of the printed form.");

const P1 = "form1[0].page1[0].body[0]";
const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].#subform[5].courtFileNumber[0]": "(page 2)",
};

export const FAMILY_FORM_10A: FormMapDefinition = {
  id: "family/10A",
  court: "family",
  number: "10A",
  title: "Reply",
  pdf: {
    file: "docs/sources/forms/flr-10a-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/10a/flr-10a-e.pdf",
    sha256: "4787d1e6d52ee2ae2671f84ab438dcdb571043f4175ee7abc458cb613ba32c7b",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    ...each([`${P1}.courtDetails[0].courtFileNo[0]`, `${P1}.#subform[5].courtFileNumber[0]`], fileNumber),
    ...each([`${P1}.courtDetails[0].court[0].nameOfCourt[0]`, `${P1}.courtDetails[0].court[0].courtOfficeAddress[0]`], court),
    // "Form 10A: Reply By ☐ applicant ☐ added respondent": one radio-button group in the official PDF.
    [`${P1}.courtDetails[0].application[0]`]: blank(FORM_BOX_WHY.fillByHand, WHO_REPLIES),

    // ---- Page 1: the parties (filled from the record): each side's names on the first line, the rest on the second
    ...familyPartyBlock({
      party: [`${P1}.applicants[0].appliant[0].textfield[0]`, `${P1}.applicants[0].appliant[0].textfield[1]`],
      lawyer: [`${P1}.applicants[0].applicantLawyer[0].textfield[0]`, `${P1}.applicants[0].applicantLawyer[0].textfield[1]`],
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: [`${P1}.respondents[0].respondant[0].textfield[0]`, `${P1}.respondents[0].respondant[0].textfield[1]`],
      lawyer: [`${P1}.respondents[0].respondantLawyer[0].textfield[0]`, `${P1}.respondents[0].respondantLawyer[0].textfield[1]`],
    }, respondents, "respondents", "the respondent"),
    [`${P1}.childrensLawyer[0].lawyer[0].textfield[0]`]: blank(FORM_BOX_WHY.fillByHandIfItApplies, CHILDRENS_LAWYER),

    // ---- Page 1: "1. My name is", then the person's position (paragraphs 2 to 4)
    [`${P1}.instrunctionFinancial[0].applicant[0].q2[0].info[0]`]: { kind: "fill", fact: "you: full legal name (\"My name is\")", read: (ctx) => { const party = you(ctx); return party ? partyName(party) : null; }, missing: { what: "your full legal name", addAt: "parties" } },
    ...each([
      `${P1}.instrunctionFinancial[0].applicant[0].q2[1].sub[0].info[0]`,
      `${P1}.instrunctionFinancial[0].applicant[0].q3[0].sub[0].info[0]`,
      `${P1}.instrunctionFinancial[0].applicant[0].q4[0].claim[0]`,
    ], position),

    // ---- Page 2: the facts, the date and the signature
    [`${P1}.q5[0].sub[0].info[0]`]: blank(FORM_BOX_WHY.positionFactsInYourWords, FACTS),
    ...each(["form1[0].page1[0].signature[0].signature[0].Date[0]", "form1[0].page1[0].signature[0].signature[0].sig[0]"], signed),
    ...each(["form1[0].page1[0].navigationBtns[0].saveForm[0]", "form1[0].page1[0].navigationBtns[0].Print[0]", "form1[0].page1[0].navigationBtns[0].Reset[0]"], formButton),
  }),
};
