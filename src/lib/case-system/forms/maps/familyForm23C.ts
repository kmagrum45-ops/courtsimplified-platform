/**
 * FAMILY LAW RULES FORM 23C, AFFIDAVIT FOR UNCONTESTED TRIAL (FLR 23C, Dec. 1, 2020; effective March 1, 2021): every box of
 * the official PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/form-23c-en-dec20.pdf; test:form-maps checks every one has an entry here).
 *
 * Evidence by affidavit at an uncontested trial (r. 23 (22)); its paragraph 1 reads "I am the applicant in this case".
 * Filled from the record:
 *   - each side's full legal name and address for service, with phone and email, in the side's one box
 *     (maps/familyPartyBlock.ts: filled only with a street address);
 *   - each side's lawyer, if given;
 *   - "My name is" and "I live in (municipality & province)", the person's own (by hand while their side is not known),
 *     as on the sworn financial statement (Form 13.1).
 * An affidavit is sworn evidence, so none of the rest is filled from the story: the children, the orders asked for and
 * the reasons for each, the relationship dates, the respondent's income, the restraining order's terms, why the
 * respondent is not served and any other issues are the person's own words. The date, the place of swearing and the
 * signatures are completed when it is sworn.
 *
 * Pure. States no law.
 */
import type { BoxEntry, FormContext, FormMapDefinition } from "../formMap";
import { municipalityAndProvince } from "../familyPartyBoxes";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameBox, partyBlank, you } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const CHILDREN = "the number of children of the relationship, and each child's full legal name, age, birthdate, where they live and with whom (sworn evidence)";
const ORDERS = "which orders the person asks for (decision-making responsibility, parenting time, contact, support, a restraining order, other) and for whom (sworn evidence)";
const RELATIONSHIP = "whether and when the person and the respondent married, separated and started living together (sworn evidence)";
const REASONS = "the facts and reasons for each order asked for, in the person's own words (sworn evidence: never filled from the story)";
const INCOME = "the respondent's income sources and the amount the person believes it is, with their reasons (sworn evidence)";
const RESTRAINING = "the person to be restrained, the people and places it covers, its exceptions and terms, and the reasons (sworn evidence)";
const NOT_SERVED = "why the application or motion is not being served on the respondent, and any other issues (sworn evidence)";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);

/** "I live in (municipality & province)": the person's own, as on Form 13.1. */
const livesIn: BoxEntry = {
  kind: "fill", fact: "you: city, province (\"I live in\")",
  read: (ctx) => municipalityAndProvince(you(ctx)), missing: { what: "your city or town and province", addAt: "parties" }, blankWhen: partyBlank,
};

const applicants = (ctx: FormContext) => ctx.plaintiffs;
const respondents = (ctx: FormContext) => ctx.defendants;

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "number of children": "2. There is/are (number)",
  "number of children_2": "11. I am claiming support for (number)",
  "other (specify)": "3. I am asking for the following order",
  "time": "8. every other weekend from",
  "time_2": "8. p.m. on Friday until",
  "date": "8. every other weekend — starting on (date)",
  "date_2": "8. one half of the winter break, starting on (date)",
  "date_3": "8. one half of the winter break — and ending",
  "other (specify)_2": "List any other special days such as religious festivals",
  "other (specify)_3": "12. the source(s) of the respondent’s income",
  "any additional terms": "15. c) (tick box)",
  "any additional terms_2": "15. c)",
  "Date": "Sworn/Affirmed before me at",
  // Two tables print the same "Birthdate (d, m, y)" column (maps/labelCorrections.ts, C1): the children, and the people a
  // restraining order protects.
  ...Object.fromEntries([1, 2, 3, 4, 5].flatMap((row) => [
    [`Birthdate d m yRow${row}`, "2. child(ren) from our relationship, namely"],
    [`Birthdate dmyRow${row}`, "15. a) contacting or communicating directly or indirectly with the following people"],
  ])),
};

export const FAMILY_FORM_23C: FormMapDefinition = {
  id: "family/23C",
  court: "family",
  number: "23C",
  title: "Affidavit for Uncontested Trial",
  pdf: {
    file: "docs/sources/forms/form-23c-en-dec20.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/23c/form-23c-en-dec20.pdf",
    sha256: "3f5f0110943f805eddae0f63309b3fefb9f75a1a4ea564be8e65a10ab82a5420",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    "Court File Number": fileNumber,
    ...each(["Name of court", "court office address"], court),
    // "Form 23C: Affidavit for Uncontested Trial, dated": the day it is sworn.
    dated: blank(FORM_BOX_WHY.writtenOnTheDay),

    // ---- The parties (filled from the record): one box for each side, one for its lawyer
    ...familyPartyBlock({
      party: "Applicant's full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Applicant's lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, applicants, "applicants", "the applicant"),
    ...familyPartyBlock({
      party: "Respondent's full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
      lawyer: "Respondent lawyer’s name & address — street & number, municipality, postal code, telephone & fax numbers and e-mail address (if any)",
    }, respondents, "respondents", "the respondent"),

    // ---- "My name is", "I live in" (the person's own, from the record)
    "full legal name": ownNameBox(partyBlank),
    "municipality & province": livesIn,

    // ---- Paragraph 2: the children (sworn)
    ...each([
      "number of children", "number of children_2",
      "Full Legal NameRow1", "AgeRow1", "Birthdate d m yRow1", "Resident in municipality  provinceRow1", "Now living with name of person and relationship to childRow1",
      "Full Legal NameRow2", "AgeRow2", "Birthdate d m yRow2", "Resident in municipality  provinceRow2", "Now living with name of person and relationship to childRow2",
      "Full Legal NameRow3", "AgeRow3", "Birthdate d m yRow3", "Resident in municipality  provinceRow3", "Now living with name of person and relationship to childRow3",
      "Full Legal NameRow4", "AgeRow4", "Birthdate d m yRow4", "Resident in municipality  provinceRow4", "Now living with name of person and relationship to childRow4",
      "Full Legal NameRow5", "AgeRow5", "Birthdate d m yRow5", "Resident in municipality  provinceRow5", "Now living with name of person and relationship to childRow5",
    ], blank(FORM_BOX_WHY.swornByHand, CHILDREN)),

    // ---- Paragraph 3: the orders asked for (one radio-button group in the official PDF, with the details beside it)
    "I am asking for the following order:": blank(FORM_BOX_WHY.radioByHand, ORDERS),
    ...each(["name of recipient(s)", "name of respondent", "date of birth", "other (specify)"], blank(FORM_BOX_WHY.swornByHand, ORDERS)),

    // ---- Paragraph 4: the relationship (sworn)
    ...each([
      "married on date", "married on (date)", "separated on date", "separated on (date)",
      "started living together on date", "started living together on (date)", "never lived together",
    ], blank(FORM_BOX_WHY.swornByHand, RELATIONSHIP)),

    // ---- Pages 2 and 3: decision-making responsibility, parenting time and contact (sworn; the radio-button groups by hand)
    ...each([
      "An order giving the respondent parenting time with the children", "If an order for parenting time is made, it should be:", "The contact order should be:",
    ], blank(FORM_BOX_WHY.radioByHand, REASONS)),
    ...each([
      "An order giving me decision-making responsibility for the child(ren) is in the best interests of the child(ren) because (Give reasons)",
      "An order giving me parenting time with the child(ren) is in the best interests of the child(ren) because: (Give reasons.)",
      "An order giving the respondent parenting time with the children is or is not in the best interests of the child(ren) because: (Give reasons)",
      "every other weekend from", "time", "time_2", "date",
      "alternate spring breaks starting in year", "year",
      "numbe of weeks during the summer vacation, to be decided by the parties before April 1 of each year", "number of weeks",
      "one half of the winter break starting on date", "date_2", "date_3", "shared as follows",
      "List any other special days such as religious festivals Christmas Day birthdays Mothers Day Fathers",
      "List any other special days such as religious festivals, Christmas Day, birthdays, Mother’s Day, Father’s Day, etc., and indicate with which person the children will be on each day. (Specify dates and times.)",
      "other Specify", "other (specify)_2",
      "An order giving me contact with the child(ren) is in the best interests of the child(ren) because:  (Give reasons.)",
      "on the following terms:  (Specify when, where, and how you want to have contact with the children, including dates and times, whether by phone or in-person, etc.)",
    ], blank(FORM_BOX_WHY.swornByHand, REASONS)),

    // ---- Page 4: support (sworn)
    ...each([
      "employment income at employers name and address", "employment income at (employer’s name and address)",
      "commissions tips overtime bonuses etc",
      "selfemployment as name or nature of respondents business", "self-employment as (name or nature of respondent’s business)",
      "other specify_2", "other (specify)_3", "dollar amount",
      "I believe that the respondent’s current annual income from all income sources is a given amount for the following reasons: (Give your reasons for believing the dollar amount set out.)",
      "I need spousal support for the following reasons:  (Give details of your financial needs.)",
    ], blank(FORM_BOX_WHY.swornByHand, INCOME)),

    // ---- Page 5: the restraining order (sworn; the unit of distance is a radio-button group)
    "unit of distance": blank(FORM_BOX_WHY.radioByHand, RESTRAINING),
    ...each([
      "full legal name of person restrained", "date of birth of person restrained",
      "contacting or communicating directly or indirectly with the following people full legal name and dates of",
      "NameRow1", "Birthdate dmyRow1", "NameRow2", "Birthdate dmyRow2", "NameRow3", "Birthdate dmyRow3",
      "NameRow4", "Birthdate dmyRow4", "NameRow5", "Birthdate dmyRow5",
      "except through name of person or agency", "name of person or agency",
      "except to permit parenting time with the children names and birth dates", "names and birth dates",
      "except through or in the presence of counsel",
      "except through or in the presence of counsel or a clinical investigator from the Office of the",
      "dates/days and times", "coming within", "distance (in numbers)", "locations and addresses",
      "except under the following conditions provide details of conditions including times purposes of",
      "provide details of conditions, including time(s), purpose(s) of  exception(s) and address(es) as applicable",
      "any additional terms", "any additional terms_2",
      "I need a restraining order for the following reasons:",
    ], blank(FORM_BOX_WHY.swornByHand, RESTRAINING)),

    // ---- Page 6: lack of service and other issues (sworn)
    ...each([
      "My application/motion is not being served on the respondent for the following reasons:", "other issues",
    ], blank(FORM_BOX_WHY.swornByHand, NOT_SERVED)),

    // ---- The swearing or affirming, completed when it is sworn
    ...each(["municipality", "province state or country", "Date", "Commissioner for taking affidavits"], blank(FORM_BOX_WHY.writtenOnTheDay)),
    Signature: blank(FORM_BOX_WHY.signedByHand),
  }),
};
