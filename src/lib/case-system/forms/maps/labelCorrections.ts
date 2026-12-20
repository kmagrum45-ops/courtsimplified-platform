/**
 * The labels a person sees for boxes whose court PDF misspells them, runs words together, or names them by a code (site
 * owner, round of 18 Dec 2026, C1: "fix spelling in our label table with a corrections list (keep the PDF text recorded
 * beside it)"). Each entry is keyed by the PDF's own box name, which never changes (the filler writes by it), and keeps the
 * words the PDF gives (`pdf`: the box's name, or its description for a box named by a field path) beside the words shown
 * (`shown`). Labels show only on the site, never on the printed form.
 *
 * forms/boxLabel.ts formWordsForBox reads this list; test:box-labels fails when an entry's `pdf` is no longer what the PDF
 * gives (a replaced PDF), when an entry changes nothing, and when any shown label has a word that is neither printed on
 * the official forms nor on its short list of correct words.
 *
 * Found by comparing every shown label's words with the words printed on the 57 mapped PDFs (Lane B, 19 Dec 2026): the
 * PDFs' own typos ("Paintiff", "Ontraio", "Additonal", "plantiff", "Seperated", "Witnesss"), lost apostrophes ("Childs",
 * "Applicants signature"), lost dots and slashes ("Form 351" for Form 35.1, "isare", "orderagreement"), and table rows
 * named "<column>Row<n>". Family 8A's two choice lists are named "Dropdown41"/"Dropdown42"; Family 15B's last "claim"
 * box under paragraph 5 carries the description "undefined". Identical lines the PDF numbers only in its box names ("Name
 * of Witness 4", "First name - Defendant 2") are shown with their place, "(line 4 of 5)" (Lane B, 19 Dec 2026).
 */
export type LabelCorrection = { readonly pdf: string; readonly shown: string };

/**
 * Boxes the form prints identically, one per line or block, that the PDF tells apart only by a number in their names
 * ("Name of Witness 4"): each shown by its words and its place, "(line 4 of 5)" (the owner's plain position, 16 Dec 2026:
 * "Where the form prints nothing that tells two boxes apart, add a plain position to the site's label"). `box` gives the
 * PDF's name for line n; `pdf` the words the PDF gives it, where they are not its name (a box named by a field path).
 */
function lines(count: number, box: (n: number) => string, shown: string, pdf: (n: number) => string = box): Record<string, LabelCorrection> {
  return Object.fromEntries(Array.from({ length: count }, (_, index) => [box(index + 1), { pdf: pdf(index + 1), shown: `${shown} (line ${index + 1} of ${count})` }]));
}

/** The boxes of one table column the PDF names "<column>Row1", "<column>Row2", …: each shown by the column's printed heading and its line. */
const tableRows = (column: string, shown: string, count: number): Record<string, LabelCorrection> => lines(count, (n) => `${column}Row${n}`, shown);

/**
 * Family 13A's document tables: each of its 29 categories prints five lines of four columns (Document Number, Document
 * Description, Date of Document, Date the Document was Provided to the Other Party). The PDF's own name for each column,
 * without its line number; six have two spaces before the dash, shown with one.
 */
const FAMILY_13A_TABLE_COLUMNS: readonly string[] = [
  "Personal Income Tax Returns - Date the Document was Provided to the Other Party (yyyy/mm/dd)", "Personal Income Tax Returns - Document Number",
  "Personal Income Tax Returns - Document Description", "Personal Income Tax Returns - Date of Document (yyyy/mm/dd)",
  "Notices of Assessment and Reassessment - Document Number", "Notices of Assessment and Reassessment  - Document Description",
  "Notices of Assessment and Reassessment  - Date of Document (yyyy/mm/dd)", "Notices of Assessment and Reassessment  - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Employment Income - Document Number", "Employment Income  - Document Description",
  "Employment Income - Date of Document (yyyy/mm/dd)", "Employment Income - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Self-Employment Income - Document Number", "Self-Employment Income - Document Description",
  "Self-Employment Income - Date of Document (yyyy/mm/dd)", "Self-Employment Income - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Partnership Income and Interests in a Partnership  - Document Number", "Partnership Income and Interests in a Partnership - Document Description",
  "Partnership Income and Interests in a Partnership - Date of Document (yyyy/mm/dd)", "Partnership Income and Interests in a Partnership - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Income from a Privately Held Corporation - Document Number", "Income from a Privately Held Corporation - Document Description",
  "Income from a Privately Held Corporation - Date of Document (yyyy/mm/dd)", "Income from a Privately Held Corporation - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Beneficial Income from, and Interest in, a Trust - Document Number", "Beneficial Income from, and Interest in, a Trust - Document Description",
  "Beneficial Income from, and Interest in, a Trust - Date of Document (yyyy/mm/dd)", "Beneficial Income from, and Interest in, a Trust - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Income from Employment Insurance or Social Assistance - Document Number", "Income from Employment Insurance or Social Assistance - Document Description",
  "Income from Employment Insurance or Social Assistance - Date of Document (yyyy/mm/dd)", "Income from Employment Insurance or Social Assistance - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Pensions and Annuities - Document Number", "Pensions and Annuities - Document Description",
  "Pensions and Annuities - Date of Document (yyyy/mm/dd)", "Pensions and Annuities - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Income from Spousal Support - Document Number", "Income from Spousal Support - Document Description",
  "Income from Spousal Support - Date of Document (yyyy/mm/dd)", "Income from Spousal Support - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Tax Benefits or Rebates - Document Number", "Tax Benefits or Rebates - Document Description",
  "Tax Benefits or Rebates - Date of Document (yyyy/mm/dd)", "Tax Benefits or Rebates - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Investment and Interest Income - Document Number", "Investment and Interest Income - Document Description",
  "Investment and Interest Income - Date of Document (yyyy/mm/dd)", "Investment and Interest Income - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Rental Income - Document Number", "Rental Income - Document Description",
  "Rental Income - Date of Document (yyyy/mm/dd)", "Rental Income - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Other Income - Document Description", "Other Income - Date of Document (yyyy/mm/dd)",
  "Other Income - Date the Document was Provided to the Other Party (yyyy/mm/dd)", "Other Income  - Document Number",
  "Special and Extraordinary Expenses - Document Number", "Special and Extraordinary Expenses - Document Description",
  "Special and Extraordinary Expenses - Date of Document (yyyy/mm/dd)", "Special and Extraordinary Expenses - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Real Estate - Document Number", "Real Estate - Document Description",
  "Real Estate - Date of Document (yyyy/mm/dd)", "Real Estate - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Savings and Investments - Document Number", "Savings and Investments - Document Description",
  "Savings and Investments - Date of Document (yyyy/mm/dd)", "Savings and Investments - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Pensions - Document Number", "Pensions - Document Description",
  "Pensions - Date of Document (yyyy/mm/dd)", "Pensions - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Life Insurance Policies - Document Number", "Life Insurance Policies - Document Description",
  "Life Insurance Policies - Date of Document (yyyy/mm/dd)", "Life Insurance Policies - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Interest in a Sole Proprietorship - Document Number", "Interest in a Sole Proprietorship - Document Description",
  "Interest in a Sole Proprietorship - Date of Document (yyyy/mm/dd)", "Interest in a Sole Proprietorship - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Interest in a Partnership - Document Number", "Interest in a Partnership - Document Description",
  "Interest in a Partnership - Date of Document (yyyy/mm/dd)", "Interest in a Partnership - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Interest in a Publicly Held Corporation - Document Number", "Interest in a Publicly Held Corporation - Document Description",
  "Interest in a Publicly Held Corporation - Date of Document (yyyy/mm/dd)", "Interest in a Publicly Held Corporation - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Interest in a Privately Held Corporation - Document Number", "Interest in a Privately Held Corporation - Document Description",
  "Interest in a Privately Held Corporation - Date of Document (yyyy/mm/dd)", "Interest in a Privately Held Corporation - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Trust Interests - Document Number", "Trust Interests - Document Description",
  "Trust Interests - Date of Document (yyyy/mm/dd)", "Trust Interests - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Property I own which does not belong in any of the other categories - Document Number", "Property I own which does not belong in any of the other categories - Document Description",
  "Property I own which does not belong in any of the other categories - Date of Document (yyyy/mm/dd)", "Property I own which does not belong in any of the other categories - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Liabilities - Document Number", "Liabilities - Document Description",
  "Liabilities - Date of Document (yyyy/mm/dd)", "Liabilities - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Assets at Marriage Date - Document Number", "Assets at Marriage Date - Document Description",
  "Assets at Marriage Date - Date of Document (yyyy/mm/dd)", "Assets at Marriage Date - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Liabilities at Marriage Date - Document Number", "Liabilities at Marriage Date - Document Description",
  "Liabilities at Marriage Date - Date of Document (yyyy/mm/dd)", "Liabilities at Marriage Date - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
  "Excluded Property - Document Number", "Excluded Property - Document Description",
  "Excluded Property - Date of Document (yyyy/mm/dd)", "Excluded Property - Date the Document was Provided to the Other Party (yyyy/mm/dd)",
];

/**
 * Family 35.1's tables (the children, earlier cases, people in the home, caregivers, places lived, societies): the PDF's
 * own name for each column, without its line number, and how many lines it prints. Shown without the PDF's trailing
 * " - child", which only carries the line number. Line 2 of "My relationship to the child" is named with "Children in this
 * case - " twice in the PDF; it is shown once.
 */
const FAMILY_35_1_TABLE_COLUMNS: readonly (readonly [string, number])[] = [
  ["Children in this case - Name(s) of all people child lives with now (include address if child does not live with you) - child", 5],
  ["Children in this case - full legal name - child", 5],
  ["Children in this case - Birthdate (d, m, y) - child", 5],
  ["Children in this case - Age - child", 5],
  ["Children in this case - Full legal name(s) of parent(s) - child", 5],
  ["Children in this case - My relationship to the child (specify if parent, grandparent, family friend, etc.) - child", 5],
  ["Not listed in paragraph 2 - Name(s) of person(s) with whom child lives now (if child is under 18 years old) - child", 3],
  ["Not listed in paragraph 2 - Full Legal Name - child", 3],
  ["Not listed in paragraph 2 - Birthdate (d, m, y) - child", 3],
  ["Not listed in paragraph 2 - My relationship to the child (specify if parent, step-parent, grandparent, etc.) - child", 3],
  ["Family court case(s) - Names of parties in the case", 3],
  ["Family court case(s) - Name(s) of child(ren)", 3],
  ["Family court case(s) - Court orders made (include dates)", 3],
  ["Family court case(s) - Court location", 3],
  ["Civil protection proceedings - Names of people involved in the case", 3],
  ["Civil protection proceedings - Civil protection orders made (include dates)", 3],
  ["Civil protection proceedings - Court location", 3],
  ["Found guilty - Charge", 3],
  ["Found guilty - Approximate date of finding of guilt", 3],
  ["Found guilty - Sentence received", 3],
  ["Charged with criminal offence(s) - Date of next court appearance", 3],
  ["Charged with criminal offence(s) - Terms of release while waiting for trial", 3],
  ["Charged with criminal offence(s) - Charge", 3],
  ["Name(s) of Caregiver(s) or children’s aid society)", 5],
  ["Period(s) of Time with Caregiver(s) (d,m,y to d,m,y)", 5],
  ["Child's Name", 5],
  ["Has a child of this person ever been in the care of a children’s aid society? (if yes, give details)", 4],
  ["Full legal name and other names this person has used", 4],
  ["Has this person been found guilty of a criminal offence (for which he/she has not received a pardon) or is he/she currently facing criminal charges? (if yes, give details)", 4],
  ["Birthdate (d, m, y)", 4],
  ["Relationship to you", 4],
  ["Name of child", 4],
  ["Type of Case", 5],
  ["Details of Case", 5],
  ["Child(ren)’s name(s)", 5],
  ["Approximate dates (month/year to month/year)", 7],
  ["City, town or municipality where you lived (if outside of Ontario, give name of province, state or country)", 7],
  ["Name of children’s aid society", 6],
];
const FAMILY_35_1_DOUBLED = "Children in this case - Children in this case - My relationship to the child (specify if parent, grandparent, family friend, etc.) - child 2";

/** Family 13, Part 2: the expense category each "Subtotal" box closes, in the PDF's box order (pages 3 and 4). */
const FAMILY_13_SUBTOTALS: readonly string[] = [
  "Automatic Deductions", "Housing", "Transportation", "Health", "Utilities", "Household Expenses", "Childcare Costs", "Personal", "Other expenses",
];

/**
 * Family 13, Parts 3 (assets) and 4 (debts): each kind prints three lines, and the PDF numbers the value, amount and
 * payment boxes straight through all the kinds ("Value or Amount (0.00) 1" to "18"). Each is shown with its kind, by the
 * words the PDF prints or names it by, and its line. The PDF names the value boxes of Interest in Business, Money Owed to
 * You and Other Assets "Cash Surrender Value"; the column they sit in prints "Value or Amount", which is shown.
 */
function throughKinds(count: number, box: (n: number) => string, shown: string, kinds: readonly string[]): Record<string, LabelCorrection> {
  return Object.fromEntries(kinds.flatMap((kind, k) =>
    Array.from({ length: count }, (_, i) => [box(k * count + i + 1), { pdf: box(k * count + i + 1), shown: `${shown} - ${kind} (line ${i + 1} of ${count})` }])));
}
const FAMILY_13_DEBTS = ["Mortgages, Lines of Credits, Loans", "Outstanding Credit Card Balances", "Unpaid Support Amounts", "Other Debts"];
const FAMILY_13_ASSET_AND_DEBT_LINES: Record<string, LabelCorrection> = {
  ...throughKinds(3, (n) => `Value or Amount (0.00) ${n}`, "Value or Amount (0.00)", ["Real Estate", "Cars, Boats, Vehicles", "Other Possessions of Value", "Investments", "Bank Accounts", "Savings Plans"]),
  ...throughKinds(3, (n) => `Cash Surrender Value (0.00) ${n}`, "Cash Surrender Value (0.00)", ["Life Insurance"]),
  ...throughKinds(3, (n) => `Cash Surrender Value (0.00) ${n + 3}`, "Value or Amount (0.00)", ["Interest in Business", "Money Owed to You", "Other Assets"]),
  ...throughKinds(3, (n) => `Account Number ${n}`, "Account Number", ["Bank Accounts", "Savings Plans"]),
  ...lines(3, (n) => `Address and Nature of Ownership ${n}`, "Address and Nature of Ownership - Real Estate"),
  ...lines(3, (n) => `Year and Make - Cars, Boats, Vehicles ${n}`, "Year and Make - Cars, Boats, Vehicles"),
  ...lines(3, (n) => `Address - Other Possessions ${n}`, "Address - Other Possessions"),
  ...lines(3, (n) => `Investments: Type – Issuer – Due Date – Number of Shares ${n}`, "Investments: Type – Issuer – Due Date – Number of Shares"),
  ...lines(3, (n) => `Name and Address of Institution - Bank Accounts ${n}`, "Name and Address of Institution - Bank Accounts"),
  ...lines(3, (n) => `Type and Issuer - Savings Plans ${n}`, "Type and Issuer - Savings Plans"),
  ...lines(3, (n) => `Life Insurance: Type – Beneficiary – Face Amount ${n}`, "Life Insurance: Type – Beneficiary – Face Amount"),
  ...lines(3, (n) => `Name and Address of Business ${n}`, "Name and Address of Business"),
  ...lines(3, (n) => `Name and Address of Debtors ${n}`, "Name and Address of Debtors"),
  ...lines(3, (n) => `Other Assets ${n}`, "Other Assets"),
  ...Object.assign({}, ...FAMILY_13_DEBTS.map((debt) => lines(3, (n) => `Creditor (name and address) - ${debt} ${n}`, `Creditor (name and address) - ${debt}`))),
  ...throughKinds(3, (n) => `Full amount now owing (0.00) ${n}`, "Full amount now owing (0.00)", FAMILY_13_DEBTS),
  ...throughKinds(3, (n) => `Monthly Payments (0.00) ${n}`, "Monthly Payments (0.00)", FAMILY_13_DEBTS),
  ...throughKinds(3, (n) => `Yes ${n}`, "Are Payments Being Made? Yes", FAMILY_13_DEBTS),
  ...throughKinds(3, (n) => `No ${n}`, "Are Payments Being Made? No", FAMILY_13_DEBTS),
};

export const LABEL_CORRECTIONS: Readonly<Record<string, Readonly<Record<string, LabelCorrection>>>> = {
  "small-claims/7A": {
    "Start date for accruing prejudgement interest": { pdf: "Start date for accruing prejudgement interest", shown: "Start date for accruing prejudgment interest" },
    "Paintiff's representative's postal code": { pdf: "Paintiff's representative's postal code", shown: "Plaintiff's representative's postal code" },
  },
  "small-claims/10A": {
    "Province - Paintiff": { pdf: "Province - Paintiff", shown: "Province - Plaintiff" },
    "Plaintiff's Representative's Law Society Of Ontraio Number": { pdf: "Plaintiff's Representative's Law Society Of Ontraio Number", shown: "Plaintiff's Representative's Law Society of Ontario Number" },
    "Additonal pages are attached because more room was needed": { pdf: "Additonal pages are attached because more room was needed", shown: "Additional pages are attached because more room was needed" },
  },
  "small-claims/1B": {
    ...lines(2, (n) => (n === 1 ? "I request permission for" : "I request permission for 2"), "I request permission for"),
    ...lines(2, (n) => `Name of person ${n}`, "Name of person"),
  },
  "small-claims/8A": {
    ...lines(5, (n) => (n === 5 ? "Name of  director 5" : `Name of director ${n}`), "Name of director"),
    ...lines(5, (n) => `Director's address ${n}`, "Director's address"),
    "County, Regional, Municipality, etc 3": { pdf: "County, Regional, Municipality, etc 3", shown: "County, Regional Municipality, etc 3" },
  },
  "small-claims/11B": {
    ...lines(3, (n) => (n === 1 ? "Last name or name of company - Defendant 1" : `Last name, or name of company - Defendant ${n}`), "Last name, or name of company - Defendant"),
    ...lines(3, (n) => `First name - Defendant ${n}`, "First name - Defendant"),
    ...lines(3, (n) => `Second name - Defendant ${n}`, "Second name - Defendant"),
    ...lines(3, (n) => `Also known as - Defendant ${n}`, "Also known as - Defendant"),
  },
  "small-claims/13A": {
    ...lines(5, (n) => `Name of Witness ${n}`, "Name of Witness"),
    ...lines(5, (n) => `Address - Witness ${n}`, "Address - Witness"),
    ...lines(5, (n) => `Phone Number - Witness ${n}`, "Phone Number - Witness"),
    ...lines(5, (n) => `Email Address - Witness ${n}`, "Email Address - Witness"),
    ...lines(2, (n) => `Name of Person ${n}`, "Name of Person"),
    ...lines(2, (n) => `Address - Person ${n}`, "Address - Person"),
    ...lines(2, (n) => `Phone Number - Person ${n}`, "Phone Number - Person"),
    ...lines(2, (n) => `Email Address - Person ${n}`, "Email Address - Person"),
  },
  "small-claims/15A": {
    "Last name, or name of company for plantiff": { pdf: "Last name, or name of company for plantiff", shown: "Last name, or name of company for plaintiff" },
    "First name for plantiff": { pdf: "First name for plantiff", shown: "First name for plaintiff" },
    "Second name for plantiff": { pdf: "Second name for plantiff", shown: "Second name for plaintiff" },
    "Plantiff's Address (street number, apartment., unit)": { pdf: "Plantiff's Address (street number, apartment., unit)", shown: "Plaintiff's Address (street number, apartment, unit)" },
    "City/Town for plantiff": { pdf: "City/Town for plantiff", shown: "City/Town for plaintiff" },
    "Province for plantiff": { pdf: "Province for plantiff", shown: "Province for plaintiff" },
    "Plantiff's postal code": { pdf: "Plantiff's postal code", shown: "Plaintiff's postal code" },
    "Plantiff's phone number": { pdf: "Plantiff's phone number", shown: "Plaintiff's phone number" },
    "Plantiff's email address": { pdf: "Plantiff's email address", shown: "Plaintiff's email address" },
    "Plantiff's representative's name": { pdf: "Plantiff's representative's name", shown: "Plaintiff's representative's name" },
    "Plantiff's representative's Law Society of Ontario number": { pdf: "Plantiff's representative's Law Society of Ontario number", shown: "Plaintiff's representative's Law Society of Ontario number" },
    "Plantiff's representative's address (street number, apartment., unit)": { pdf: "Plantiff's representative's address (street number, apartment., unit)", shown: "Plaintiff's representative's address (street number, apartment, unit)" },
    "City/Town for plantiff's representative": { pdf: "City/Town for plantiff's representative", shown: "City/Town for plaintiff's representative" },
    "Province for plantiff's representative": { pdf: "Province for plantiff's representative", shown: "Province for plaintiff's representative" },
    "Plantiff's representative's phone number": { pdf: "Plantiff's representative's phone number", shown: "Plaintiff's representative's phone number" },
    "Plantiff's representative's postal code": { pdf: "Plantiff's representative's postal code", shown: "Plaintiff's representative's postal code" },
    "Plantiff's representative's email address": { pdf: "Plantiff's representative's email address", shown: "Plaintiff's representative's email address" },
    "Plantiff also known as": { pdf: "Plantiff also known as", shown: "Plaintiff also known as" },
    "Defendant's address (street number, apartment., unit)": { pdf: "Defendant's address (street number, apartment., unit)", shown: "Defendant's address (street number, apartment, unit)" },
    "Defendant's representative's address (street number, apartment., unit)": { pdf: "Defendant's representative's address (street number, apartment., unit)", shown: "Defendant's representative's address (street number, apartment, unit)" },
    "set aside default judgement and noting in default": { pdf: "set aside default judgement and noting in default", shown: "set aside default judgment and noting in default" },
    "Addtional pages are attached because more room wwas needed": { pdf: "Addtional pages are attached because more room wwas needed", shown: "Additional pages are attached because more room was needed" },
  },
  "small-claims/11A": {
    "Small Claim's Court's Address": { pdf: "Small Claim's Court's Address", shown: "Small Claims Court's Address" },
    "Small Claim's Court's Phone number": { pdf: "Small Claim's Court's Phone number", shown: "Small Claims Court's Phone number" },
  },
  "small-claims/1C": {
    "Small Claim's Court's Address": { pdf: "Small Claim's Court's Address", shown: "Small Claims Court's Address" },
    "Small Claim's Court's Phone Number": { pdf: "Small Claim's Court's Phone Number", shown: "Small Claims Court's Phone Number" },
  },
  "small-claims/11.2A": {
    "amend a Plaintiffs Claim issued on": { pdf: "amend a Plaintiffs Claim issued on", shown: "amend a Plaintiff's Claim issued on" },
    "Plaintiffs Claim": { pdf: "Plaintiffs Claim", shown: "Plaintiff's Claim" },
    "Plaintiffs Claim 2": { pdf: "Plaintiffs Claim 2", shown: "Plaintiff's Claim 2" },
    "Plaintiffs Claim 3": { pdf: "Plaintiffs Claim 3", shown: "Plaintiff's Claim 3" },
    "Plaintiffs Claim 4": { pdf: "Plaintiffs Claim 4", shown: "Plaintiff's Claim 4" },
    // Page 4: four signing blocks printed alike.
    ...lines(4, (n) => `Signature of party consenting ${n}`, "Signature of party consenting"),
    ...lines(4, (n) => `Name of party consenting ${n}`, "Name of party consenting"),
    ...lines(4, (n) => `Signature of witness ${n}`, "Signature of witness"),
    ...lines(4, (n) => `Name of witness ${n}`, "Name of witness"),
    ...lines(4, (n) => `Date (day and month) of signature ${n}`, "Date (day and month) of signature"),
    ...lines(4, (n) => `year of signature (yy) ${n}`, "year of signature (yy)"),
  },
  "small-claims/20C": {
    "Year (yy) of accural": { pdf: "Year (yy) of accural", shown: "Year (yy) of accrual" },
  },
  "small-claims/20H": {
    "Date (day and month) - judgement obtained": { pdf: "Date (day and month) - judgement obtained", shown: "Date (day and month) - judgment obtained" },
    "Year (yy) - judgement obtained": { pdf: "Year (yy) - judgement obtained", shown: "Year (yy) - judgment obtained" },
  },
  "small-claims/20L": {
    "Signature of plaintiffcreditor or representative": { pdf: "Signature of plaintiffcreditor or representative", shown: "Signature of plaintiff/creditor or representative" },
  },
  "family/8": {
    // The children table, six lines. The PDF numbers its "Now Living With" boxes 1, 2, 3, 4, 6, 7.
    ...lines(6, (n) => `Full legal name ${n}`, "Full legal name"),
    ...lines(6, (n) => `Age ${n}`, "Age"),
    ...lines(6, (n) => `Birthdate: (d, m, y) ${n}`, "Birthdate: (d, m, y)"),
    ...lines(6, (n) => `Resident in (municipality & province) ${n}`, "Resident in (municipality & province)"),
    ...lines(6, (n) => `Now Living With (name of person and relationship to child) ${[1, 2, 3, 4, 6, 7][n - 1]}`, "Now Living With (name of person and relationship to child)"),
    "Date - seperation": { pdf: "Date - seperation", shown: "Date - separation" },
    "Applicants signature": { pdf: "Applicants signature", shown: "Applicant's signature" },
  },
  "family/13": {
    "List doucments provided": { pdf: "List doucments provided", shown: "List documents provided" },
    // 14. Other Benefits: a table of four lines.
    ...lines(4, (n) => `Item ${n}`, "Other Benefits - Item"),
    ...lines(4, (n) => `Details ${n}`, "Other Benefits - Details"),
    ...lines(4, (n) => (n === 4 ? "Yearly Market Value 4" : `Yearly Market Value ${n} [0.00]`), "Other Benefits - Yearly Market Value"),
    // Part 2: each expense category's subtotal, named in the PDF only by its number.
    ...Object.fromEntries(FAMILY_13_SUBTOTALS.map((category, index) => {
      const box = index === 7 ? "Subtotal 8" : `Subtotal ${index + 1} [0.00]`;
      return [box, { pdf: box, shown: `Subtotal - ${category}` }];
    })),
    // Parts 3 and 4: each kind of asset or debt prints three lines.
    ...FAMILY_13_ASSET_AND_DEBT_LINES,
    // Schedule B: a table of ten lines.
    ...lines(10, (n) => `Child’s Name ${n}`, "Child’s Name"),
    ...lines(10, (n) => `Expense ${n}`, "Expense"),
    ...lines(10, (n) => `Amount (0.00)/year ${n}`, "Amount (0.00)/year"),
    ...lines(10, (n) => `Available Tax Credits or Deductions (0.00) ${n}`, "Available Tax Credits or Deductions (0.00)"),
  },
  "family/13.1": {
    // Two tables printed row by row: non-cash benefits (4 lines) and special or extraordinary expenses (10 lines).
    ...lines(4, (n) => `Other non-cash benefits - Details ${n}`, "Other non-cash benefits - Details"),
    ...lines(4, (n) => `Other non-cash benefits - Yearly Market Value ${n}`, "Other non-cash benefits - Yearly Market Value"),
    ...lines(10, (n) => `Child's Name ${n}`, "Child's Name"),
    ...lines(10, (n) => `Expense ${n}`, "Expense"),
    ...lines(10, (n) => `amount per year ${n}`, "amount per year"),
    ...lines(10, (n) => `Available Tax Credits or Deductions ${n}`, "Available Tax Credits or Deductions"),
    "I am an Indian within the meaning of the Indian Act Canada and I have chosen not to file income tax returnsfor the past three years. I am attaching the following proof of income for the last three years": { pdf: "I am an Indian within the meaning of the Indian Act Canada and I have chosen not to file income tax returnsfor the past three years. I am attaching the following proof of income for the last three years", shown: "I am an Indian within the meaning of the Indian Act Canada and I have chosen not to file income tax returns for the past three years. I am attaching the following proof of income for the last three years" },
  },
  "family/8A": {
    "Dropdown41": { pdf: "Dropdown41", shown: "I/We (certify that I am/we are aware of these duties)" },
    "Dropdown42": { pdf: "Dropdown42", shown: "I am/We are (aware of these duties under the Divorce Act)" },
    // Page 5: the two joint applicants sign alike.
    ...lines(2, (n) => `Joint application for divorce - signature of joint applicant ${n}`, "Joint application for divorce - signature of joint applicant"),
    ...lines(2, (n) => `Joint application for divorce - date of signature ${n}`, "Joint application for divorce - date of signature"),
  },
  "family/14A": {
    // The date of the affidavit, repeated in the heading of page 2 ("Affidavit (general) dated … (page 2)").
    "date of affidavit (d, m, y) 2": { pdf: "date of affidavit (d, m, y) 2", shown: "date of affidavit (d, m, y), page 2" },
  },
  "family/22A": {
    // Two six-line tables; the PDF describes line n as "Fact number <n-1>1" / "Document number <n-1>1".
    ...lines(6, (n) => `form1[0].page1[0].body[0].Table1[0].Row1[${n - 1}].Cell1[0]`, "Fact number", (n) => `Fact number ${n - 1}1`),
    ...lines(6, (n) => `form1[0].page2[0].body[0].Table1[0].Row1[${n - 1}].Cell1[0]`, "Document number", (n) => `Document number ${n - 1}1`),
  },
  "family/35.1": Object.assign({}, ...FAMILY_35_1_TABLE_COLUMNS.map(([column, count]) => {
    const box = (n: number) => (`${column} ${n}` === FAMILY_35_1_DOUBLED.replace("Children in this case - Children in this case - ", "Children in this case - ") ? FAMILY_35_1_DOUBLED : `${column} ${n}`);
    return lines(count, box, column.replace(/ - child$/, ""));
  })),
  "family/36": {
    // Six lines for the children of the marriage.
    ...lines(6, (n) => `Full legal name of child ${n}`, "Full legal name of child"),
    ...lines(6, (n) => `Birth date (d, m, y) ${n}`, "Birth date (d, m, y)"),
  },
  "family/12": {
    "Signature of party making withdrawal or of partys lawyer": { pdf: "Signature of party making withdrawal or of partys lawyer", shown: "Signature of party making withdrawal or of party's lawyer" },
  },
  "family/14C": {
    "Name of Justice (case managment judge)": { pdf: "Name of Justice (case managment judge)", shown: "Name of Justice (case management judge)" },
  },
  "family/15": {
    // The three-year income table, and the seven terms to change (a. to g.), printed line by line.
    ...lines(3, (n) => `Year ${n}`, "Year"),
    ...lines(3, (n) => `Requesting party’s income (0.00) ${n}`, "Requesting party’s income (0.00)"),
    ...lines(3, (n) => `Requesting party’s income source ${n}`, "Requesting party’s income source"),
    ...lines(3, (n) => `Responding party’s income (0.00) ${n}`, "Responding party’s income (0.00)"),
    ...lines(3, (n) => `Responding party’s income source ${n}`, "Responding party’s income source"),
    ...lines(7, (n) => `Current term ${n}`, "Current term"),
    ...lines(7, (n) => `Requested change ${n}`, "Requested change"),
    "Responndent(s) Lawyer - name": { pdf: "Responndent(s) Lawyer - name", shown: "Respondent(s) Lawyer - name" },
    "Responndent(s) Lawyer - address": { pdf: "Responndent(s) Lawyer - address", shown: "Respondent(s) Lawyer - address" },
    "Responndent(s) Lawyer - phone & fax": { pdf: "Responndent(s) Lawyer - phone & fax", shown: "Respondent(s) Lawyer - phone & fax" },
    "Responndent(s) Lawyer - email": { pdf: "Responndent(s) Lawyer - email", shown: "Respondent(s) Lawyer - email" },
    "the orderagreement recalculated by the online Child Support Service": { pdf: "the orderagreement recalculated by the online Child Support Service", shown: "the order/agreement recalculated by the online Child Support Service" },
    "Your circumstances and the childs circumstances that support this request": { pdf: "Your circumstances and the childs circumstances that support this request", shown: "Your circumstances and the child's circumstances that support this request" },
    "If you are asking to change your parenting or contact arrangement a completed Affidavit decisionmaking": { pdf: "If you are asking to change your parenting or contact arrangement a completed Affidavit decisionmaking", shown: "If you are asking to change your parenting or contact arrangement a completed Affidavit decision-making" },
    "A Confirmation of Assignment form You can find this form at the court office or online at wwwformsssbgovonca If your": { pdf: "A Confirmation of Assignment form You can find this form at the court office or online at wwwformsssbgovonca If your", shown: "A Confirmation of Assignment form You can find this form at the court office or online at www.forms.ssb.gov.on.ca If your" },
    "Get someone other than you who is at least 18 years old to serve a copy of all your completed courtissued": { pdf: "Get someone other than you who is at least 18 years old to serve a copy of all your completed courtissued", shown: "Get someone other than you who is at least 18 years old to serve a copy of all your completed court-issued" },
    "An Affidavit decisionmaking responsibility parenting time contact Form 351 if you or the other party is": { pdf: "An Affidavit decisionmaking responsibility parenting time contact Form 351 if you or the other party is", shown: "An Affidavit decision-making responsibility parenting time contact Form 35.1 if you or the other party is" },
  },
  "family/14": {
    "Applicant's full legal name & address for servce \u00ad\u00ad\u2011 street & number, municipality, postal code, telephone & fax numers and e-mail address (if any)": { pdf: "Applicant's full legal name & address for servce \u00ad\u00ad\u2011 street & number, municipality, postal code, telephone & fax numers and e-mail address (if any)", shown: "Applicant's full legal name & address for service - street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)" },
    "A copy of the affidavits in support of this motion isare served with this notice": { pdf: "A copy of the affidavits in support of this motion isare served with this notice", shown: "A copy of the affidavits in support of this motion is/are served with this notice" },
  },
  "family/15B": {
    "claim 10_1": { pdf: "undefined", shown: "claim 10" },
    "briefly explain why you do not think that the current orderagreement should be changed": { pdf: "briefly explain why you do not think that the current orderagreement should be changed", shown: "briefly explain why you do not think that the current order/agreement should be changed" },
    "I also disagree with the following facts in the requesting partys Motion to Change Form Form 15 briefly": { pdf: "I also disagree with the following facts in the requesting partys Motion to Change Form Form 15 briefly", shown: "I also disagree with the following facts in the requesting party's Motion to Change (Form 15) briefly" },
    "decisionmaking responsibility": { pdf: "decisionmaking responsibility", shown: "decision-making responsibility" },
    "Briefly give the facts that show why the court should change the order/agreement, including how your situation has changed since the orderagreement was made": { pdf: "Briefly give the facts that show why the court should change the order/agreement, including how your situation has changed since the orderagreement was made", shown: "Briefly give the facts that show why the court should change the order/agreement, including how your situation has changed since the order/agreement was made" },
    ...tableRows("Year", "Year", 3),
    ...tableRows("Requesting party's income", "Requesting party's income", 3),
    ...tableRows("Responding party's income", "Responding party's income", 3),
  },
  "family/15C": {
    "Applicants signature": { pdf: "Applicants signature", shown: "Applicant's signature" },
    "Respondents signature": { pdf: "Respondents signature", shown: "Respondent's signature" },
    "Witnesss signature": { pdf: "Witnesss signature", shown: "Witness's signature" },
    "We have attached the existing final order or support agreement and ask the court to make an order that changesthat order or agreement as set out below": { pdf: "We have attached the existing final order or support agreement and ask the court to make an order that changesthat order or agreement as set out below", shown: "We have attached the existing final order or support agreement and ask the court to make an order that changes that order or agreement as set out below" },
    "Based on the payors annual income of": { pdf: "Based on the payors annual income of", shown: "Based on the payor's annual income of" },
    "Complete only if the parties are agreeing to special or extraordinary expenses The recipients total annual income is": { pdf: "Complete only if the parties are agreeing to special or extraordinary expenses The recipients total annual income is", shown: "Complete only if the parties are agreeing to special or extraordinary expenses The recipient's total annual income is" },
    ...tableRows("Childs full legal name", "Child's full legal name", 4),
    ...tableRows("Birthdate d m y", "Birthdate (d, m, y)", 4),
    ...tableRows("Age", "Age", 4),
    ...tableRows("Sex", "Sex", 4),
    ...tableRows("Childs name", "Child's name", 5),
    ...tableRows("Type of expense", "Type of expense", 5),
    ...tableRows("Total amount of expense", "Total amount of expense", 5),
    ...tableRows("Payor's share", "Payor's share", 5),
  },
  "family/13A": Object.assign({}, ...FAMILY_13A_TABLE_COLUMNS.map((column) => lines(5, (n) => `${column} ${n}`, column.replace(/\s+/g, " ")))),
  "family/17C": {
    // The children table, five lines.
    ...lines(5, (n) => `Child’s full legal name ${n}`, "Child’s full legal name"),
    ...lines(5, (n) => `Age ${n}`, "Age"),
    ...lines(5, (n) => `Birthdate (d, m, y) ${n}`, "Birthdate (d, m, y)"),
    ...lines(5, (n) => `Grade/Year and school ${n}`, "Grade/Year and school"),
    ...lines(5, (n) => `Now living with ${n}`, "Now living with"),
    "Date - Seperated on": { pdf: "Date - Seperated on", shown: "Date - Separated on" },
  },
  "family/17E": {
    // The witness and expert tables, seven lines each.
    ...lines(7, (n) => `Name of witness ${n}`, "Name of witness"),
    ...lines(7, (n) => `Topic about which witness will testify ${n}`, "Topic about which witness will testify"),
    ...lines(7, (n) => `Current time estimate for witness ${n}`, "Current time estimate for witness"),
    ...lines(7, (n) => `Name of expert ${n}`, "Name of expert"),
    ...lines(7, (n) => `Expert report and CV filed? (Yes or No) ${n}`, "Expert report and CV filed? (Yes or No)"),
    ...lines(7, (n) => `Area of expertise ${n}`, "Area of expertise"),
    ...lines(7, (n) => `Qualifications admitted? (Yes or No) ${n}`, "Qualifications admitted? (Yes or No)"),
    ...lines(7, (n) => `Current time estimate for expert witness ${n}`, "Current time estimate for expert witness"),
    "number of months in interm society care 1": { pdf: "number of months in interm society care 1", shown: "number of months in interim society care 1" },
    "number of months in interm society care 2": { pdf: "number of months in interm society care 2", shown: "number of months in interim society care 2" },
    "Explain why the joint document brief has not bee produced": { pdf: "Explain why the joint document brief has not bee produced", shown: "Explain why the joint document brief has not been produced" },
  },
  "family/23C": {
    "List any other special days such as religious festivals Christmas Day birthdays Mothers Day Fathers": { pdf: "List any other special days such as religious festivals Christmas Day birthdays Mothers Day Fathers", shown: "List any other special days such as religious festivals Christmas Day birthdays Mother's Day, Father's" },
    "employment income at employers name and address": { pdf: "employment income at employers name and address", shown: "employment income at employer's name and address" },
    "selfemployment as name or nature of respondents business": { pdf: "selfemployment as name or nature of respondents business", shown: "self-employment as name or nature of respondent's business" },
    ...tableRows("Full Legal Name", "Full legal name", 5),
    ...tableRows("Age", "Age", 5),
    ...tableRows("Birthdate d m y", "Birthdate (d, m, y)", 5),
    ...tableRows("Resident in municipality  province", "Resident in (municipality & province)", 5),
    ...tableRows("Now living with name of person and relationship to child", "Now living with (name of person and relationship to child)", 5),
    ...tableRows("Name", "Name", 5),
    ...tableRows("Birthdate dmy", "Birthdate (d, m, y)", 5),
  },
};
