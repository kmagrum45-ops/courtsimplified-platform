/**
 * FAMILY LAW RULES FORM 13.1, FINANCIAL STATEMENT (PROPERTY AND SUPPORT CLAIMS) (FLR 13.1, May 1, 2021): every box of the
 * official PDF and the fact that fills it (Lane B, 15 Nov 2026; the same method as Small Claims Form 7A). Box names are
 * the PDF's own (docs/sources/forms/flr-13-1-may21-en-fil.pdf; test:form-maps checks every one has an entry here).
 *
 * Filled from the record: the top of page 1 (each side's names, addresses, phone and email, and lawyers if given;
 * familyPartyBoxes.ts), which side files it (the person's side, from the record), and "My name is ... I live in ..." (the
 * person). The person may be either side, so neither side's phone or email is counted as missing. Everything else is the
 * person's finances and property, sworn: the case record holds none of it, so every one of those boxes is blank, listed
 * page by page below (the names copied from the PDF; the check reads them back against it).
 *
 * Pure. States no law.
 */
import { partyName } from "../../parties/parties";
import type { FormContext, FormMapDefinition } from "../formMap";
import { familySideBoxes, municipalityAndProvince, you } from "../familyPartyBoxes";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY, financesByHand } from "../../copy/formBoxCopy";
import { sideTick } from "./signerBoxes";
import { withSections } from "./boxSections";

const FILE_NUMBER = "the court file number of the case";
const COURT_OFFICE = "the Family court office of the case (its name and address)";
const FINANCES = "the person's finances and property for a sworn financial statement: employment, income, benefits, expenses, household, assets and debts on the valuation date and the date of marriage, disposed-of and excluded property, and the schedules";

const fileNumber = blank("The court file number is not held in the case record yet. Fill in by hand.", FILE_NUMBER);
const court = blank("The court office is not held in the case record yet. Fill in by hand.", COURT_OFFICE);
const money = (page: number) => blank(financesByHand(page), FINANCES);
const sworn = blank("Filled in when the statement is sworn or affirmed before a commissioner.");
/** Page 1: 6 boxes. */
const PAGE_1: readonly string[] = [
  "employed by (name and address of employer)",
  "name and address of employer",
  "self-employed, carrying on business under the name of (name and address of business)",
  "name and address of business",
  "unemployed since (date when last employed)",
  "date when last employed",
];
/** Page 2: 25 boxes. */
const PAGE_2: readonly string[] = [
  "pay cheque stub",
  "social assistance stub",
  "pension stub",
  "workers' compensation stub",
  "employment insurance stub and last Record of Employment",
  "statement of income and expenses/ professional activities (for self-employed individuals)",
  "other (e.g. a letter from your employer confirming all income received to date this year)",
  "gross income from all sources (0.00)",
  "I am attaching all of the following required documents to this financial statement as proof of my income over the past three years, if they have not already been provided",
  "I am an Indian within the meaning of the Indian Act Canada and I have chosen not to file income tax returnsfor the past three years. I am attaching the following proof of income for the last three years",
  "list documents you have provided",
  "Employment income (before deductions) - Amount Received/Month (0.00)",
  "Commissions, tips and bonuses - Amount Received/Month (0.00)",
  "Monthly amount before expenses (0.00)",
  "Self-employment income (Monthly amount before expenses) - Amount Received/Month (0.00)",
  "Employment Insurance benefits - Amount Received/Month (0.00)",
  "Workers' compensation benefits - Amount Received/Month (0.00)",
  "Social assistance income (including ODSP payments) - Amount Received/Month (0.00)",
  "Interest and investment income - Amount Received/Month (0.00)",
  "Pension income (including CPP and OAS) - Amount Received/Month (0.00)",
  "Spousal support received from a former spouse/partner - Amount Received/Month (0.00)",
  "Child Tax Benefits or Tax Rebates (e.g. GST) - Amount Received/Month (0.00)",
  "Other sources of income (e.g. RRSP withdrawals, capital gains) - Amount Received/Month (0.00)",
  "Total monthly income from all sources (0.00)",
  "Total monthly income times 12 = Total annual income (0.00)",
];
/** Page 3: 42 boxes. */
const PAGE_3: readonly string[] = [
  "Other non-cash benefits - Item 1",
  "Other non-cash benefits - Details 1",
  "Other non-cash benefits - Yearly Market Value 1",
  "Other non-cash benefits - Item 2",
  "Other non-cash benefits - Details 2",
  "Other non-cash benefits - Yearly Market Value 2",
  "Other non-cash benefits - Item 3",
  "Other non-cash benefits - Details 3",
  "Other non-cash benefits - Yearly Market Value 3",
  "Other non-cash benefits - Item 4",
  "Other non-cash benefits - Details 4",
  "Other non-cash benefits - Yearly Market Value 4",
  "CPP contributions - Monthly Amount (0.00)",
  "Public transit, taxis - Monthly Amount (0.00)",
  "EI premiums - Monthly Amount (0.00)",
  "Gas and oil - Monthly Amount (0.00)",
  "Income taxes - Monthly Amount (0.00)",
  "Car insurance and license - Monthly Amount (0.00)",
  "Employee pension contributions - Monthly Amount (0.00)",
  "Transportation Repairs and maintenance - Monthly Amount (0.00)",
  "Union dues - Monthly Amount (0.00)",
  "Parking - Monthly Amount (0.00)",
  "Automatic Deductions Subtotal - Monthly Amount (0.00)",
  "Car Loan or Lease Payments - Monthly Amount (0.00)",
  "Transportation Subtotal- Monthly Amount (0.00)",
  "Rent or mortgage - Monthly Amount (0.00)",
  "Property taxes - Monthly Amount (0.00)",
  "Health insurance premiums - Monthly Amount (0.00)",
  "Property insurance - Monthly Amount (0.00)",
  "Dental expenses - Monthly Amount (0.00)",
  "Condominium fees - Monthly Amount (0.00)",
  "Medicine and drugs - Monthly Amount (0.00)",
  "Housing Repairs and maintenance - Monthly Amount (0.00)",
  "Eye care - Monthly Amount (0.00)",
  "Housing Subtotal - Monthly Amount (0.00)",
  "Health Subtotal - Monthly Amount (0.00)",
  "Water - Monthly Amount (0.00)",
  "Clothing - Monthly Amount (0.00)",
  "Heat - Monthly Amount (0.00)",
  "Hair care and beauty - Monthly Amount (0.00)",
  "Electricity - Monthly Amount (0.00)",
  "Alcohol and tobacco - Monthly Amount (0.00)",
];
/** Page 4: 49 boxes. */
const PAGE_4: readonly string[] = [
  "Telephone - Monthly Amount (0.00)",
  "Education - Monthly Amount (0.00)",
  "Cell phone - Monthly Amount (0.00)",
  "Entertainment/recreation (including children) - Monthly Amount (0.00)",
  "Cable - Monthly Amount (0.00)",
  "Gifts - Monthly Amount (0.00)",
  "Internet - Monthly Amount (0.00)",
  "Personal Expenses Subtotal- Monthly Amount (0.00)",
  "Utilities Subtotal - Monthly Amount (0.00)",
  "Life Insurance premiums - Monthly Amount (0.00)",
  "Groceries - Monthly Amount (0.00)",
  "RRSP/RESP withdrawals - Monthly Amount (0.00)",
  "Household supplies - Monthly Amount (0.00)",
  "Vacations - Monthly Amount (0.00)",
  "Meals outside the home - Monthly Amount (0.00)",
  "School fees and supplies - Monthly Amount (0.00)",
  "Pet care - Monthly Amount (0.00)",
  "Clothing for children - Monthly Amount (0.00)",
  "Laundry and Dry Cleaning - Monthly Amount (0.00)",
  "Children’s activities - Monthly Amount (0.00)",
  "Household Expenses - Monthly Amount (0.00)",
  "Summer camp expenses - Monthly Amount (0.00)",
  "Debt payments - Monthly Amount (0.00)",
  "Daycare expense - Monthly Amount (0.00)",
  "Support paid for other children - Monthly Amount (0.00)",
  "Babysitting costs - Monthly Amount (0.00)",
  "Other expenses not shown above - Monthly Amount (0.00)",
  "Childcare Costs Subtotal - Monthly Amount (0.00)",
  "Other Expenses Subtotal - Monthly Amount (0.00)",
  "Total Amount of Monthly Expenses (0.00)",
  "Total Amount of Yearly Expenses (0.00)",
  "I live alone",
  "I am living with (full legal name of person you are married to or cohabiting with)",
  "I/we live with the following other adult(s)",
  "I/we have (give number) child(ren) who live(s) in the home",
  "full legal name of person you are married to or cohabiting with",
  "number of children",
  "full legal name(s) of other adult(s) you are cohabiting with",
  "place of work or business",
  "works at (place of work or business)",
  "does not work outside the home",
  "earns (give amount) of income",
  "does not earn any income",
  "amount earned (0.00)",
  "frequency",
  "amount contributed (0.00)",
  "frequency_2",
  "specify education expenses",
  "specify other expenses",
];
/** Page 5: 30 boxes. */
const PAGE_5: readonly string[] = [
  "marriage date",
  "valuation date",
  "commencement of cohabitation date (if different from date of marriage)",
  "Nature & Type of Ownership (Give your percentage interest where relevant.)",
  "Address of Property",
  "Land - Estimated Market Value of YOUR Interest on date of marriage (0.00)",
  "Land - Estimated Market Value of YOUR Interest on valuation date (0.00)",
  "Land - Estimated Market Value of YOUR Interest today (0.00)",
  "TOTAL VALUE OF LAND on valuation date (0.00)",
  "Description of Household goods & furniture",
  "Indicate if NOT in your possession - Household goods & furniture",
  "Household goods & furniture - Estimated Market Value of YOUR Interest on date of marriage (0.00)",
  "Household goods & furniture - Estimated Market Value of YOUR Interest on valuation date (0.00)",
  "Household goods & furniture - Estimated Market Value of YOUR Interest today (0.00)",
  "Description of Cars, boats, vehicles",
  "Indicate if NOT in your possession - Cars, boats, vehicles",
  "Cars, boats, vehicles  - Estimated Market Value of YOUR Interest on date of marriage (0.00)",
  "Cars, boats, vehicles - Estimated Market Value of YOUR Interest on valuation date (0.00)",
  "Cars, boats, vehicles - Estimated Market Value of YOUR Interest today (0.00)",
  "Description of Jewellery, art, electronics, tools, sports & hobby equipment",
  "Indicate if NOT in your possession - Jewellery, art, electronics, tools, sports & hobby equipment",
  "Jewellery, art, electronics, tools, sports & hobby equipment - Estimated Market Value of YOUR Interest on date of marriage (0.00)",
  "Jewellery, art, electronics, tools, sports & hobby equipment - Estimated Market Value of YOUR Interest on valuation date (0.00)",
  "Jewellery, art, electronics, tools, sports & hobby equipment - Estimated Market Value of YOUR Interest today (0.00)",
  "Description of Other special items",
  "Indicate if NOT in your possession - Other special items",
  "Other special items - Estimated Market Value of YOUR Interest on date of marriage (0.00)",
  "Other special items - Estimated Market Value of YOUR Interest on valuation date (0.00)",
  "Other special items - Estimated Market Value of YOUR Interest today (0.00)",
  "TOTAL VALUE OF GENERAL HOUSEHOLD ITEMS AND VEHICLES on valuation date (0.00)",
];
/** Page 6: 21 boxes. */
const PAGE_6: readonly string[] = [
  "Category (example: cash, accounts in financial institutions, pensions, registered retirement or other savings plans, deposit receipts, any other savings, bonds, warrants, options, notes and other securities)",
  "INSTITUTION (including location)/ DESCRIPTION (including issuer and date)",
  "Account number",
  "Amount/Estimated Market Value on date of marriage (0.00)",
  "Amount/Estimated Market Value on valuation date (0.00)",
  "Amount/Estimated Market Value today (0.00)",
  "TOTAL VALUE OF ACCOUNTS, SAVINGS, SECURITIES AND PENSIONS on valuation date (0.00)",
  "Company, Type & Policy No",
  "Owner",
  "Beneficiary",
  "Face Amount",
  "Cash Surrender Value on date of marriage (0.00)",
  "Cash Surrender Value on valuation date (0.00)",
  "Cash Surrender Value today (0.00)",
  "TOTAL CASH SURRENDER VALUE OF INSURANCE POLICIES on valuation date (0.00)",
  "Name of Firm or Company",
  "Interest",
  "Business Interests - Estimated Market Value of YOUR Interest on marriage date (0.00)",
  "Business Interests - Estimated Market Value of YOUR Interest on valuation date (0.00)",
  "Business Interests - Estimated Market Value of YOUR Interest today (0.00)",
  "TOTAL VALUE OF BUSINESS INTERESTS on valuation date (0.00)",
];
/** Page 7: 18 boxes. */
const PAGE_7: readonly string[] = [
  "Money owed to you - Details",
  "Amount Owed to You on date of marriage (0.00)",
  "Amount Owed to You on valuation date (0.00)",
  "Amount Owed to You today (0.00)",
  "TOTAL OF MONEY OWED TO YOU on valuation date (0.00)",
  "Other property - Category",
  "Other property - Details",
  "Other Property - Estimated Market Value of YOUR interest on date of Marriage (0.00)",
  "Other Property - Estimated Market Value of YOUR interest on valuation date (0.00)",
  "Other Property - Estimated Market Value of YOUR interest today (0.00)",
  "TOTAL VALUE OF OTHER PROPERTY on valuation date (0.00)",
  "VALUE OF ALL PROPERTY OWNED ON THE VALUATION DATE (0.00)",
  "DEBTS AND OTHER LIABILITIES - Category",
  "DEBTS AND OTHER LIABILITIES - Details",
  "Amount Owing on date of marriage (0.00)",
  "Amount Owing on valuation date (0.00)",
  "Amount Owing today (0.00)",
  "TOTAL OF DEBTS AND OTHER LIABILITIES on valuation date (0.00)",
];
/** Page 8: 32 boxes. */
const PAGE_8: readonly string[] = [
  "Land details",
  "Land – value of assets on date of marriage (0.00)",
  "land – value of liabilities on date of marriage (0.00)",
  "General household items & vehicles details",
  "General household items & vehicles – value of assets on date of marriage (0.00)",
  "General household items & vehicles – value of liabilities on date of marriage (0.00)",
  "Bank accounts, savings, securities & pensions details",
  "Bank accounts, savings, securities & pensions – value of assets on date of marriage (0.00)",
  "Bank accounts, savings, securities & pensions – value of liabilities on date of marriage (0.00)",
  "Life & disability insurance details",
  "Life & disability insurance  – value of assets on date of marriage (0.00)",
  "Life & disability insurance – value of liabilities on date of marriage (0.00)",
  "Business interests details",
  "Business interests  – value of assets on date of marriage (0.00)",
  "Business interests – value of liabilities on date of marriage (0.00)",
  "Money owed to you details",
  "Money owed to you  – value of assets on date of marriage (0.00)",
  "Money owed to you – value of liabilities on date of marriage (0.00)",
  "Other property (Specify) details",
  "Other property  – value of assets on date of marriage (0.00)",
  "Other property – value of liabilities on date of marriage (0.00)",
  "Debts and other liabilities (Specify) details",
  "Debts and other liabilities  – value of assets on date of marriage (0.00)",
  "Debts and other liabilities – value of liabilities on date of marriage (0.00)",
  "Total  – value of assets on date of marriage (0.00)",
  "Total – value of liabilities on date of marriage (0.00)",
  "NET VALUE OF PROPERTY OWNED ON DATE OF MARRIAGE (0.00)",
  "VALUE OF ALL DEDUCTIONS (0.00)",
  "Excluded Property Category",
  "Excluded Property Details",
  "Excluded Property value on valuation date (0.00)",
  "TOTAL VALUE OF EXCLUDED PROPERTY on valuation date (0.00)",
];
/** Page 9: 10 boxes. */
const PAGE_9: readonly string[] = [
  "Disposed-of Property Category",
  "Disposed-of Property Details",
  "Disposed-of Property value (0.00)",
  "TOTAL VALUE OF DISPOSED-OF PROPERTY (0.00)",
  "Value of all property owned on valuation date (0.00)",
  "value of all deductions (0.00)",
  "Balance after subtracting value of all deductions (0.00)",
  "value of excluded property (0.00)",
  "Balance after subtracting total value of excluded property (0.00)",
  "NET FAMILY PROPERTY (0.00)",
];
/** Page 10: 56 boxes. */
const PAGE_10: readonly string[] = [
  "Net partnership income - Annual Amount (0.00)",
  "Gross annual rental income (0.00)",
  "Net rental income - Annual Amount (0.00)",
  "Total amount of dividends received from taxable Canadian corporations - Annual Amount (0.00)",
  "Total capital gains (0.00)",
  "Total capital losses (0.00)",
  "Total capital gains less capital losses - Annual Amount (0.00)",
  "Registered retirement savings plan withdrawals - Annual Amount (0.00)",
  "Income from a Registered Retirement Income Fund or Annuity - Annual Amount (0.00)",
  "Specify other income source",
  "Any other income - Annual Amount (0.00)",
  "Additional Sources of Income Subtotal (0.00)",
  "Child's Name 1",
  "Expense 1",
  "amount per year 1",
  "Available Tax Credits or Deductions 1",
  "Child's Name 2",
  "Expense 2",
  "amount per year 2",
  "Available Tax Credits or Deductions 2",
  "Child's Name 3",
  "Expense 3",
  "amount per year 3",
  "Available Tax Credits or Deductions 3",
  "Child's Name 4",
  "Expense 4",
  "amount per year 4",
  "Available Tax Credits or Deductions 4",
  "Child's Name 5",
  "Expense 5",
  "amount per year 5",
  "Available Tax Credits or Deductions 5",
  "Child's Name 6",
  "Expense 6",
  "amount per year 6",
  "Available Tax Credits or Deductions 6",
  "Child's Name 7",
  "Expense 7",
  "amount per year 7",
  "Available Tax Credits or Deductions 7",
  "Child's Name 8",
  "Expense 8",
  "amount per year 8",
  "Available Tax Credits or Deductions 8",
  "Child's Name 9",
  "Expense 9",
  "amount per year 9",
  "Available Tax Credits or Deductions 9",
  "Child's Name 10",
  "Expense 10",
  "amount per year 10",
  "Available Tax Credits or Deductions 10",
  "I earn (amount) per year which should be used to determine my share of the above expenses",
  "amount (0.00)_3",
  "Total Net Annual Amount (0.00)",
  "Total Net Monthly Amount (0.00)",
];

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "frequency": "6. My spouse/partner earns (give amount)",
  "frequency_2": "7. My spouse/partner or other adult residing in the home contributes about $",
  "VALUE OF ALL DEDUCTIONS (0.00)": "PART 6: PROPERTY, DEBTS AND OTHER LIABILITIES ON DATE OF MARRIAGE",
  "value of all deductions (0.00)": "PART 9: CALCULATION OF NET FAMILY PROPERTY",
};

export const FAMILY_FORM_13_1: FormMapDefinition = {
  id: "family/13.1",
  court: "family",
  number: "13.1",
  title: "Financial Statement (Property and Support Claims)",
  pdf: {
    file: "docs/sources/forms/flr-13-1-may21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/13_1/flr-13-1-may21-en-fil.pdf",
    sha256: "26c3dc34267f93a107ffdec0a9c31693e998f54bf81778756fe9f33cf2c00e53",
    fetched: "2026-11-15",
  },
  boxes: withSections(SECTIONS, {
    ...each(["Court File Number", "Court file number - Page 2", "Court file number - Page 3", "Court file number - Page 4", "Court file number - Page 5", "Court file number - Page 6", "Court file number - Page 7", "Court file number - Page 8", "Court file number - Page 9"], fileNumber),
    ...each(["Name of court", "Court office address"], court),

    // ---- Page 1: the parties (filled from the record)
    ...familySideBoxes({
      name: "Applicant(s) — Full legal name", address: "Applicant(s) — Address", phone: "Applicant(s) — Phone & fax", email: "Applicant(s) — Email",
      lawyerName: "Applicant(s) — Lawyer Full legal name", lawyerAddress: "Applicant(s) — Lawyer Address", lawyerPhone: "Applicant(s) — Lawyer Phone & fax", lawyerEmail: "Applicant(s) — Lawyer Email",
    }, (ctx: FormContext) => ctx.plaintiffs, "applicants", "applicant", false),
    ...familySideBoxes({
      name: "Respondent(s) — Full legal name", address: "Respondent(s) — Address", phone: "Respondent(s) — Phone & fax", email: "Respondent(s) — Email",
      lawyerName: "Respondent(s) — Lawyer Full legal name", lawyerAddress: "Respondent(s) — Lawyer Address", lawyerPhone: "Respondent(s) — Lawyer Phone & fax", lawyerEmail: "Respondent(s) — Lawyer Email",
    }, (ctx: FormContext) => ctx.defendants, "respondents", "respondent", false),
    "This form is filed by the applicant": sideTick(true),
    "This form is filed by the respondent": sideTick(false),
    "full legal name": { kind: "fill", fact: "you: full legal name (\"My name is\")", read: (ctx) => { const party = you(ctx); return party ? partyName(party) : null; }, missing: { what: "your full legal name", addAt: "parties" } },
    "municipality & province": { kind: "fill", fact: "you: city, province (\"I live in\")", read: (ctx) => municipalityAndProvince(you(ctx)), missing: { what: "your city or town and province", addAt: "parties" } },

    // ---- The finances and property, page by page (not held by the record)
    ...each(PAGE_1, money(1)), ...each(PAGE_2, money(2)), ...each(PAGE_3, money(3)), ...each(PAGE_4, money(4)), ...each(PAGE_5, money(5)),
    ...each(PAGE_6, money(6)), ...each(PAGE_7, money(7)), ...each(PAGE_8, money(8)), ...each(PAGE_9, money(9)), ...each(PAGE_10, money(10)),

    // ---- Swearing (pages 1 and 9)
    ...each(["date sworn/affirmed", "municipality", "province, state or country", "date", "Name of commissioner for taking affidavits"], sworn),
    ...each(["Signature of commissioner for taking affidavits", "Signature"], blank(FORM_BOX_WHY.signedBeforeCommissioner)),
  }),
};
