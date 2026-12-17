/**
 * FAMILY LAW RULES FORM 13B, NET FAMILY PROPERTY STATEMENT (FLR 13B, May 15, 2009; effective Aug. 19, 2009): every box of
 * the official PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr-13b-e.pdf, an XFA form whose boxes are named by their place, "form1[0].page1[0]…"; what each
 * holds was read from the printed page beside it; test:form-maps checks every box has an entry here).
 *
 * Served and filed by each party to a property claim under Part I of the Family Law Act, before a settlement conference
 * or trial (r. 13 (14)). Filled from the record:
 *   - each side's full legal name, and its address for service, phone and email (maps/familyPartyBlock.ts: this form
 *     gives each side two lines, the names and then the rest);
 *   - each side's lawyer, if given;
 *   - "My name is", the person's own name (by hand while their side is not known).
 * Everything else is blank, each with its reason:
 *   - the valuation date (the case record does not hold it);
 *   - Tables 1 to 4 and the totals: both spouses' assets, debts, property on the date of marriage and excluded property,
 *     from the financial statements (the case record holds none of it);
 *   - the date and the signature.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameBox, partyBlank } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const VALUATION_DATE = "the valuation date the statement's figures are given for";
const FIGURES = "both spouses' assets and debts on the valuation date, property and debts on the date of marriage, and excluded property, item by item, with the totals, in the order of the categories in the financial statements";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);
const figures = (page: number) => blank(FORM_BOX_WHY.netFamilyPropertyByHand, `${FIGURES} (page ${page})`);

const P = "form1[0].page1[0].body[0]";
const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].p2[0].title[0].courtFileNumber[0]": "(page 2)",
  "form1[0].page1[0].body[0].p3[0].title[0].courtFileNumber[0]": "(page 3)",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[0].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[0].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[1].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[1].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[2].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[2].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[3].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[3].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[4].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[4].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[5].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[5].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[6].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[6].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[7].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[7].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[8].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[8].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[9].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[9].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[10].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[10].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[11].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[11].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[12].Cell2[0]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p1[0].Table1[0].Row1[12].Cell2[1]": "TABLE 1: Value of assets owned on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[0].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[0].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[1].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[1].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[2].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[2].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[3].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[3].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[4].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[4].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[5].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[5].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[6].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[6].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[7].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[7].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[8].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[8].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[9].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[9].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[10].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[10].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[11].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[11].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[12].Cell2[0]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].Table2[0].Row1[12].Cell2[1]": "TABLE 2: Value of debts and liabilities on valuation date",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[0].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[0].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[1].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[1].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[2].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[2].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[3].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[3].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[4].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[4].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[5].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3[0].Row1[5].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), PROPERTY ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[0].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[0].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[1].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[1].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[2].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[2].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[3].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[3].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[4].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[4].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[5].Cell2[0]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p2[0].table3[0].Table3b[0].Row1[5].Cell2[1]": "TABLE 3: Net value on date of marriage of property (other than a matrimonial home), DEBT ITEM",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[0].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[1].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[2].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[3].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[4].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[5].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[6].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[7].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[8].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[9].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[10].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
  "form1[0].page1[0].body[0].p3[0].Table4[0].Row1[11].Cell2[0]": "TABLE 4: Value or property excluded under subsection 4(2) of the Family Law Act",
};

export const FAMILY_FORM_13B: FormMapDefinition = {
  id: "family/13B",
  court: "family",
  number: "13B",
  title: "Net Family Property Statement",
  pdf: {
    file: "docs/sources/forms/flr-13b-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/13b/flr-13b-e.pdf",
    sha256: "22a82c57845347f5904172dbf81b3b7de79174d16a95fd6b94a4da696e746381",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    ...each([`${P}.p1[0].courtDetails[0].courtFileNumber[0]`, `${P}.p2[0].title[0].courtFileNumber[0]`, `${P}.p3[0].title[0].courtFileNumber[0]`], fileNumber),
    ...each([`${P}.p1[0].courtDetails[0].court[0].nameOfCourt[0]`, `${P}.p1[0].courtDetails[0].court[0].courtOfficeAddress[0]`], court),

    // ---- Page 1: the parties (filled from the record): each side's names on the first line, the rest on the second
    ...familyPartyBlock({
      party: [`${P}.p1[0].applicants[0].appliant[0].textfield[0]`, `${P}.p1[0].applicants[0].appliant[0].textfield[1]`],
      lawyer: [`${P}.p1[0].applicants[0].applicantLawyer[0].textfield[0]`, `${P}.p1[0].applicants[0].applicantLawyer[0].textfield[1]`],
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: [`${P}.p1[0].respondents[0].respondant[0].textfield[0]`, `${P}.p1[0].respondents[0].respondant[0].textfield[1]`],
      lawyer: [`${P}.p1[0].respondents[0].respondantLawyer[0].textfield[0]`, `${P}.p1[0].respondents[0].respondantLawyer[0].textfield[1]`],
    }, respondents, "respondents", "the respondent"),

    // ---- Page 1: "My name is (full legal name)", then "The valuation date for the following material is (date)"
    [`${P}.p1[0].text[0].name[0]`]: ownNameBox(partyBlank),
    [`${P}.p1[0].text[0].name[1]`]: blank(FORM_BOX_WHY.fillByHand, VALUATION_DATE),

    // ---- Tables 1 to 4 and the totals: item, applicant, respondent on each row (not held by the record)
    // Page 1: 41 boxes
    ...each([
      `${P}.p1[0].Table1[0].Row1[0].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[0].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[0].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[1].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[1].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[1].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[2].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[2].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[2].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[3].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[3].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[3].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[4].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[4].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[4].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[5].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[5].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[5].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[6].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[6].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[6].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[7].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[7].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[7].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[8].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[8].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[8].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[9].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[9].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[9].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[10].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[10].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[10].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[11].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[11].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[11].Cell2[1]`,
      `${P}.p1[0].Table1[0].Row1[12].Cell1[0]`, `${P}.p1[0].Table1[0].Row1[12].Cell2[0]`, `${P}.p1[0].Table1[0].Row1[12].Cell2[1]`,
      `${P}.p1[0].Table1[0].total[0].Cell2[0]`, `${P}.p1[0].Table1[0].total[0].Cell2[1]`,
    ], figures(1)),
    // Page 2: 83 boxes
    ...each([
      `${P}.p2[0].Table2[0].Row1[0].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[0].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[0].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[1].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[1].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[1].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[2].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[2].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[2].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[3].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[3].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[3].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[4].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[4].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[4].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[5].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[5].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[5].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[6].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[6].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[6].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[7].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[7].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[7].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[8].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[8].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[8].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[9].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[9].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[9].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[10].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[10].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[10].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[11].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[11].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[11].Cell2[1]`,
      `${P}.p2[0].Table2[0].Row1[12].Cell1[0]`, `${P}.p2[0].Table2[0].Row1[12].Cell2[0]`, `${P}.p2[0].Table2[0].Row1[12].Cell2[1]`,
      `${P}.p2[0].Table2[0].to[0].Cell2[0]`, `${P}.p2[0].Table2[0].to[0].Cell2[1]`, `${P}.p2[0].table3[0].Table3[0].Row1[0].Cell1[0]`,
      `${P}.p2[0].table3[0].Table3[0].Row1[0].Cell2[0]`, `${P}.p2[0].table3[0].Table3[0].Row1[0].Cell2[1]`, `${P}.p2[0].table3[0].Table3[0].Row1[1].Cell1[0]`,
      `${P}.p2[0].table3[0].Table3[0].Row1[1].Cell2[0]`, `${P}.p2[0].table3[0].Table3[0].Row1[1].Cell2[1]`, `${P}.p2[0].table3[0].Table3[0].Row1[2].Cell1[0]`,
      `${P}.p2[0].table3[0].Table3[0].Row1[2].Cell2[0]`, `${P}.p2[0].table3[0].Table3[0].Row1[2].Cell2[1]`, `${P}.p2[0].table3[0].Table3[0].Row1[3].Cell1[0]`,
      `${P}.p2[0].table3[0].Table3[0].Row1[3].Cell2[0]`, `${P}.p2[0].table3[0].Table3[0].Row1[3].Cell2[1]`, `${P}.p2[0].table3[0].Table3[0].Row1[4].Cell1[0]`,
      `${P}.p2[0].table3[0].Table3[0].Row1[4].Cell2[0]`, `${P}.p2[0].table3[0].Table3[0].Row1[4].Cell2[1]`, `${P}.p2[0].table3[0].Table3[0].Row1[5].Cell1[0]`,
      `${P}.p2[0].table3[0].Table3[0].Row1[5].Cell2[0]`, `${P}.p2[0].table3[0].Table3[0].Row1[5].Cell2[1]`, `${P}.p2[0].table3[0].Table3[0].to[0].Cell2[0]`,
      `${P}.p2[0].table3[0].Table3[0].to[0].Cell2[1]`, `${P}.p2[0].table3[0].Table3b[0].Row1[0].Cell1[0]`, `${P}.p2[0].table3[0].Table3b[0].Row1[0].Cell2[0]`,
      `${P}.p2[0].table3[0].Table3b[0].Row1[0].Cell2[1]`, `${P}.p2[0].table3[0].Table3b[0].Row1[1].Cell1[0]`, `${P}.p2[0].table3[0].Table3b[0].Row1[1].Cell2[0]`,
      `${P}.p2[0].table3[0].Table3b[0].Row1[1].Cell2[1]`, `${P}.p2[0].table3[0].Table3b[0].Row1[2].Cell1[0]`, `${P}.p2[0].table3[0].Table3b[0].Row1[2].Cell2[0]`,
      `${P}.p2[0].table3[0].Table3b[0].Row1[2].Cell2[1]`, `${P}.p2[0].table3[0].Table3b[0].Row1[3].Cell1[0]`, `${P}.p2[0].table3[0].Table3b[0].Row1[3].Cell2[0]`,
      `${P}.p2[0].table3[0].Table3b[0].Row1[3].Cell2[1]`, `${P}.p2[0].table3[0].Table3b[0].Row1[4].Cell1[0]`, `${P}.p2[0].table3[0].Table3b[0].Row1[4].Cell2[0]`,
      `${P}.p2[0].table3[0].Table3b[0].Row1[4].Cell2[1]`, `${P}.p2[0].table3[0].Table3b[0].Row1[5].Cell1[0]`, `${P}.p2[0].table3[0].Table3b[0].Row1[5].Cell2[0]`,
      `${P}.p2[0].table3[0].Table3b[0].Row1[5].Cell2[1]`, `${P}.p2[0].table3[0].Table3b[0].Row1[6].Cell2[0]`, `${P}.p2[0].table3[0].Table3b[0].Row1[6].Cell2[1]`,
      `${P}.p2[0].table3[0].Table3b[0].to[0].Cell2[0]`, `${P}.p2[0].table3[0].Table3b[0].to[0].Cell2[1]`,
    ], figures(2)),
    // Page 3: 52 boxes
    ...each([
      `${P}.p3[0].Table4[0].Row1[0].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[0].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[0].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[1].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[1].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[1].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[2].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[2].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[2].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[3].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[3].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[3].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[4].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[4].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[4].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[5].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[5].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[5].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[6].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[6].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[6].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[7].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[7].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[7].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[8].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[8].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[8].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[9].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[9].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[9].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[10].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[10].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[10].Cell2[1]`,
      `${P}.p3[0].Table4[0].Row1[11].Cell1[0]`, `${P}.p3[0].Table4[0].Row1[11].Cell2[0]`, `${P}.p3[0].Table4[0].Row1[11].Cell2[1]`,
      `${P}.p3[0].Table4[0].to[0].Cell2[0]`, `${P}.p3[0].Table4[0].to[0].Cell2[1]`, `${P}.p3[0].table5[0].total4[0].Row1[0].Cell2[0]`,
      `${P}.p3[0].table5[0].total4[0].Row1[0].Cell2[1]`, `${P}.p3[0].table5[0].total4[0].Row1[1].Cell2[0]`, `${P}.p3[0].table5[0].total4[0].Row1[1].Cell2[1]`,
      `${P}.p3[0].table5[0].total4[0].Row1[2].Cell2[0]`, `${P}.p3[0].table5[0].total4[0].Row1[2].Cell2[1]`, `${P}.p3[0].table5[0].total4[0].to[0].Cell2[0]`,
      `${P}.p3[0].table5[0].total4[0].to[0].Cell2[1]`, `${P}.p3[0].table6[0].total4[0].Row1[0].Cell2[0]`, `${P}.p3[0].table6[0].total4[0].Row1[0].Cell2[1]`,
      `${P}.p3[0].table6[0].total4[0].Row1[1].Cell2[0]`, `${P}.p3[0].table6[0].total4[0].Row1[1].Cell2[1]`, `${P}.p3[0].table6[0].total4[0].to[0].Cell2[0]`,
      `${P}.p3[0].table6[0].total4[0].to[0].Cell2[1]`,
    ], figures(3)),

    // ---- Page 3: the date and the signature
    [`${P}.p3[0].signature[0].Date[0]`]: blank(FORM_BOX_WHY.writtenOnTheDay),
    [`${P}.p3[0].signature[0].sig[0]`]: blank(FORM_BOX_WHY.signedByHand),
  }),
};
