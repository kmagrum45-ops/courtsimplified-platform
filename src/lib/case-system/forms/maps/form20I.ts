/**
 * FORM 20I, FINANCIAL INFORMATION FORM (Small Claims Court, Jan. 23, 2014): every box of the official PDF and the fact
 * that fills it (Lane B, 11 Dec 2026). The box names are the PDF's own (XFA-style, under `form1[0].page1[0].body[0].`):
 * docs/sources/forms/rscc-20i-e.pdf, read with pdf.js; test:form-maps checks every one has an entry here.
 *
 * The debtor completes it and serves it on the creditor (it is not filed), and the step that offers it is the
 * defendant's ("defendant:judgment-against-me"), so it is filled for the side that responds: only the debtor's name
 * beside their signature, which is the person's own name once their side is known (maps/signerBoxes.ts). A company is
 * not named: the form asks for an individual's income and expenses.
 *
 * Everything else is the debtor's own money: their employers, monthly income and expenses, debts and the value of what
 * they own. None of it is held or asked for, and none is filled from the story: blank, filled by hand from the debtor's
 * own records.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { ownNameBox, partyBlank, you } from "./signerBoxes";
import { NOT_FOR_COMPANY } from "./enforcementBoxes";
import { withSections } from "./boxSections";

const B = "form1[0].page1[0].body[0].";
const INC = `${B}page1[0].monthlyInc[0].`;
const EXP = `${B}page1[0].monthlyExp[0].`;
const DEBTS = `${B}page2[0].debtsAssets[0].monthlydebts[0].`;
const ASSETS = `${B}page2[0].debtsAssets[0].valueOfAssets[0].`;

const INCOME = "the debtor's employers and monthly income (salary, commissions, tips, benefits, pensions, investment, rental and business income, and any other), from their own records";
const EXPENSES = "the debtor's monthly expenses, from their own records";
const DEBTS_OWED = "the debtor's monthly debt payments: each creditor and the amount paid to them each month";
const ASSETS_HELD = "the value of what the debtor owns (real estate, vehicles, accounts, investments, insurance, money owed to them, personal property, cash and other)";

const range = (prefix: string, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `${prefix}amt1[${from + i}]`);
const notForCompany = (ctx: FormContext): string | null => partyBlank(ctx) ?? (you(ctx)?.kind === "company" ? NOT_FOR_COMPANY : null);

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].page1[0].monthlyInc[0].emp1[0]": "MONTHLY INCOME (1 of 2)",
  "form1[0].page1[0].body[0].page1[0].monthlyInc[0].emp2[0]": "MONTHLY INCOME (2 of 2)",
  "form1[0].page1[0].body[0].page1[0].monthlyInc[0].amt1[9]": "MONTHLY INCOME — Maintenance (if any)",
  "form1[0].page1[0].body[0].page1[0].monthlyInc[0].amt1[10]": "MONTHLY INCOME",
  "form1[0].page1[0].body[0].page1[0].monthlyInc[0].sub[0].amt1[0]": "MONTHLY INCOME — Monthly income of other adult household members",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].creditPymt1[0]": "MONTHLY DEBTS (1 of 3)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].amt1[0]": "MONTHLY DEBTS (1 of 3)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].creditPymt2[0]": "MONTHLY DEBTS (2 of 3)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].amt2[0]": "MONTHLY DEBTS (2 of 3)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].creditPymt3[0]": "MONTHLY DEBTS (3 of 3)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].amt3[0]": "MONTHLY DEBTS (3 of 3)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].creditPymt3[1]": "MONTHLY DEBTS (1 of 2)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].amt3[1]": "MONTHLY DEBTS (1 of 2)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].creditPymt2[1]": "MONTHLY DEBTS (2 of 2)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].amt2[1]": "MONTHLY DEBTS (2 of 2)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].creditPymt1[1]": "MONTHLY DEBTS (1 of 2)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].amt1[1]": "MONTHLY DEBTS (1 of 2)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].creditPymt1[2]": "MONTHLY DEBTS (2 of 2)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].monthlydebts[0].amt1[2]": "MONTHLY DEBTS (2 of 2)",
  "form1[0].page1[0].body[0].page2[0].debtsAssets[0].valueOfAssets[0].amt1[11]": "VALUE OF ASSETS",
};

export const FORM_20I: FormMapDefinition = {
  id: "small-claims/20I",
  court: "small-claims",
  number: "20I",
  title: "Financial Information Form",
  pdf: {
    file: "docs/sources/forms/rscc-20i-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20i/rscc-20i-e.pdf",
    sha256: "da6d29f918532faf1f58e09efb33e8d6251c772c9d602b8f1182c51e29642e43",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: monthly income
    ...each([`${INC}emp1[0]`, `${INC}emp2[0]`, ...range(INC, 0, 12), `${INC}sub[0].amt1[0]`], blank(FORM_BOX_WHY.fillByHand, INCOME)),
    // ---- Page 1: monthly expenses
    ...each([...range(EXP, 0, 10), `${EXP}sub1[0].amt1[0]`, `${EXP}expTot[0].amt1[0]`], blank(FORM_BOX_WHY.fillByHand, EXPENSES)),
    // ---- Page 2: monthly debt payments
    ...each([
      `${DEBTS}creditPymt1[0]`, `${DEBTS}amt1[0]`, `${DEBTS}creditPymt2[0]`, `${DEBTS}amt2[0]`, `${DEBTS}creditPymt3[0]`, `${DEBTS}amt3[0]`,
      `${DEBTS}creditPymt3[1]`, `${DEBTS}amt3[1]`, `${DEBTS}creditPymt2[1]`, `${DEBTS}amt2[1]`, `${DEBTS}creditPymt1[1]`, `${DEBTS}amt1[1]`,
      `${DEBTS}creditPymt1[2]`, `${DEBTS}amt1[2]`, `${DEBTS}amt1[3]`,
    ], blank(FORM_BOX_WHY.fillByHand, DEBTS_OWED)),
    // ---- Page 2: the value of assets
    ...each([
      `${ASSETS}amt1[0]`, `${ASSETS}sub2[0].amt1[0]`, `${ASSETS}amt1[1]`, `${ASSETS}amt1[2]`, `${ASSETS}#subform[1].amt1[3]`, `${ASSETS}amt1[4]`,
      `${ASSETS}sub1[0].amt1[0]`, ...range(ASSETS, 5, 11), `${ASSETS}expTot[0].amt1[0]`,
    ], blank(FORM_BOX_WHY.fillByHand, ASSETS_HELD)),
    // ---- Page 2: (Name) and (Signature): the debtor
    [`${B}page2[0].name[0]`]: ownNameBox(notForCompany),
    [`${B}page2[0].sig1[0]`]: blank(FORM_BOX_WHY.signedByHand),
  }),
};
