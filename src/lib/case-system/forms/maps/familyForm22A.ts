/**
 * FAMILY LAW RULES FORM 22A, RESPONSE TO REQUEST TO ADMIT (FLR 22A, Sept. 1, 2005; effective May 1, 2006): every box of
 * the official PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-22a-e.pdf, an XFA form whose boxes are named by their place, "form1[0].page1[0]…"; what each
 * holds was read from the printed page beside it; test:form-maps checks every box has an entry here).
 *
 * Served by the party a request to admit (Form 22) was served on, within 20 days (r. 22 (4)). Filled from the record:
 *   - each side's full legal name, and its address for service, phone and email (maps/familyPartyBlock.ts: this form
 *     gives each side two lines, the names and then the rest);
 *   - each side's lawyer, if given;
 *   - "TO: (name of party)", the other side's names, only when the other side is one party (with more than one, which
 *     of them served the request is the person's to write).
 * Everything else is blank, each with its reason:
 *   - the request's date and the date it was served (the case record does not hold them);
 *   - paragraphs 1 to 6: which facts and documents the person admits, denies or refuses to admit, by the request's
 *     numbers, and the reasons for each refusal (their own choice and words);
 *   - the signature and date.
 *
 * Pure. States no law.
 */
import type { BoxEntry, FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { partyBlank } from "./signerBoxes";
import { partyName } from "../../parties/parties";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const REQUEST_DATES = "the date of the request to admit and the date it was served on the person";
const ANSWERS = "which facts and documents in the request to admit the person admits, denies or refuses to admit, by the request's numbers, and the reasons for each refusal (their own choice and words)";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);
const answers = blank(FORM_BOX_WHY.admitDenyByHand, ANSWERS);

/** "TO: (name of party)": the other side's name, when it is one party; with more, whoever served the request is the person's to write. */
const requestingParty: BoxEntry = {
  kind: "fill",
  fact: "the party who served the request to admit: the other side, when it is one party (parties: the other side)",
  read: (ctx) => (ctx.others.length === 1 ? partyName(ctx.others[0]) || null : null),
  missing: { what: "the other party's full legal name", addAt: "parties" },
  blankWhen: (ctx) => partyBlank(ctx) ?? (ctx.others.length > 1 ? FORM_BOX_WHY.fillByHand : null),
};

const P1 = "form1[0].page1[0].body[0]";
const P2 = "form1[0].page2[0].body[0]";
const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].Master[0].Page2[0].#subform[0].courtFileNumber[0]": "(page 2)",
  "form1[0].page1[0].body[0].Table1[0].Row1[0].Cell2[0]": "5. I refuse to admit the following facts for the following reasons",
  "form1[0].page1[0].body[0].Table1[0].Row1[1].Cell2[0]": "5. I refuse to admit the following facts for the following reasons",
  "form1[0].page1[0].body[0].Table1[0].Row1[2].Cell2[0]": "5. I refuse to admit the following facts for the following reasons",
  "form1[0].page1[0].body[0].Table1[0].Row1[3].Cell2[0]": "5. I refuse to admit the following facts for the following reasons",
  "form1[0].page1[0].body[0].Table1[0].Row1[4].Cell2[0]": "5. I refuse to admit the following facts for the following reasons",
  "form1[0].page1[0].body[0].Table1[0].Row1[5].Cell2[0]": "5. I refuse to admit the following facts for the following reasons",
  "form1[0].page2[0].body[0].Table1[0].Row1[0].Cell2[0]": "6. I refuse to admit that the following documents are genuine for the following reasons",
  "form1[0].page2[0].body[0].Table1[0].Row1[1].Cell2[0]": "6. I refuse to admit that the following documents are genuine for the following reasons",
  "form1[0].page2[0].body[0].Table1[0].Row1[2].Cell2[0]": "6. I refuse to admit that the following documents are genuine for the following reasons",
  "form1[0].page2[0].body[0].Table1[0].Row1[3].Cell2[0]": "6. I refuse to admit that the following documents are genuine for the following reasons",
  "form1[0].page2[0].body[0].Table1[0].Row1[4].Cell2[0]": "6. I refuse to admit that the following documents are genuine for the following reasons",
  "form1[0].page2[0].body[0].Table1[0].Row1[5].Cell2[0]": "6. I refuse to admit that the following documents are genuine for the following reasons",
};

export const FAMILY_FORM_22A: FormMapDefinition = {
  id: "family/22A",
  court: "family",
  number: "22A",
  title: "Response to Request to Admit",
  pdf: {
    file: "docs/sources/forms/flr-22a-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/22a/flr-22a-e.pdf",
    sha256: "ca189ad937a424f9e328d689e3e7e28107e3f9a2ffc3d3dc35e4b288dfc8aae1",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    ...each([`${P1}.courtDetails[0].courtFileNumber[0]`, "form1[0].Master[0].Page2[0].#subform[0].courtFileNumber[0]"], fileNumber),
    ...each([`${P1}.courtDetails[0].court[0].nameOfCourt[0]`, `${P1}.courtDetails[0].court[0].#subform[0].courtOfficeAddress[0]`], court),

    // ---- Page 1: the parties (filled from the record): each side's names on the first line, the rest on the second
    ...familyPartyBlock({
      party: [`${P1}.applicants[0].appliant[0].textfield[0]`, `${P1}.applicants[0].appliant[0].textfield[1]`],
      lawyer: [`${P1}.applicants[0].applicantLawyer[0].textfield[0]`, `${P1}.applicants[0].applicantLawyer[0].textfield[1]`],
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: [`${P1}.respondents[0].respondant[0].textfield[0]`, `${P1}.respondents[0].respondant[0].textfield[1]`],
      lawyer: [`${P1}.respondents[0].respondantLawyer[0].textfield[0]`, `${P1}.respondents[0].respondantLawyer[0].textfield[1]`],
    }, respondents, "respondents", "the respondent"),

    // ---- Page 1: "TO: (name of party)", "This is my response to your Request to Admit of (date)", "that was served on me
    // on (date)", then paragraphs 1 to 4 (fact and document numbers admitted or denied)
    [`${P1}.four[0].liveIn[0]`]: requestingParty,
    ...each([`${P1}.four[0].liveIn[1]`, `${P1}.four[0].liveIn[2]`], blank(FORM_BOX_WHY.fillByHand, REQUEST_DATES)),
    ...each([`${P1}.four[0].liveIn[3]`, `${P1}.four[0].liveIn[4]`, `${P1}.four[0].liveIn[5]`, `${P1}.four[0].liveIn[6]`], answers),

    // ---- Paragraph 5 (page 1, fact number and reasons) and paragraph 6 (page 2, document number and reasons)
    ...each([
      `${P1}.Table1[0].Row1[0].Cell1[0]`, `${P1}.Table1[0].Row1[0].Cell2[0]`, `${P1}.Table1[0].Row1[1].Cell1[0]`, `${P1}.Table1[0].Row1[1].Cell2[0]`,
      `${P1}.Table1[0].Row1[2].Cell1[0]`, `${P1}.Table1[0].Row1[2].Cell2[0]`, `${P1}.Table1[0].Row1[3].Cell1[0]`, `${P1}.Table1[0].Row1[3].Cell2[0]`,
      `${P1}.Table1[0].Row1[4].Cell1[0]`, `${P1}.Table1[0].Row1[4].Cell2[0]`, `${P1}.Table1[0].Row1[5].Cell1[0]`, `${P1}.Table1[0].Row1[5].Cell2[0]`,
      `${P2}.Table1[0].Row1[0].Cell1[0]`, `${P2}.Table1[0].Row1[0].Cell2[0]`, `${P2}.Table1[0].Row1[1].Cell1[0]`, `${P2}.Table1[0].Row1[1].Cell2[0]`,
      `${P2}.Table1[0].Row1[2].Cell1[0]`, `${P2}.Table1[0].Row1[2].Cell2[0]`, `${P2}.Table1[0].Row1[3].Cell1[0]`, `${P2}.Table1[0].Row1[3].Cell2[0]`,
      `${P2}.Table1[0].Row1[4].Cell1[0]`, `${P2}.Table1[0].Row1[4].Cell2[0]`, `${P2}.Table1[0].Row1[5].Cell1[0]`, `${P2}.Table1[0].Row1[5].Cell2[0]`,
    ], answers),

    // ---- Page 2: the signature and its date
    [`${P2}.#subform[1].sig[0]`]: blank(FORM_BOX_WHY.signedByHand),
    [`${P2}.#subform[1].sigDate[0]`]: blank(FORM_BOX_WHY.writtenOnTheDay),
  }),
};
