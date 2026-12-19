/**
 * FORM 11.2A, REQUEST FOR CLERK'S ORDER ON CONSENT (Small Claims Court, Jan. 1, 2021): every box of the official PDF and
 * the fact that fills it (Lane B, 11 Dec 2026; the same method as Forms 7A, 8A and 15A). The box names are the PDF's own,
 * spacing included ("City/Town  - Defendant"): docs/sources/forms/scr-11-2a-jan21-en-fil.pdf, read with pdf.js;
 * test:form-maps checks every one has an entry here.
 *
 * Either side may file it, so it is filled only once the case record holds the person's side (FormContext.sideKnown):
 * the court office; Plaintiff No. 1 and Defendant No. 1 with their addresses and representatives, and the "listed on
 * attached Form 1A" ticks; and "THIS REQUEST IS FILED BY" with the person's own name.
 *
 * Everything the parties consent to is theirs to decide and write: the three statements (each party has a copy, no
 * party affected is under disability, all parties signed), the order or orders asked for and their details (the
 * defendants, the matter, the enforcement steps, the debtors and garnishee, the amount of costs, the claim or defence
 * dates, the parties added, deleted or substituted), and the consenting parties' names, witnesses, dates and
 * signatures. Their boxes are blank, with the fact they need (docs/forms/facts-needed.md). Nothing is ticked from the
 * story. The disposition is the clerk's.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { withSections } from "./boxSections";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { ownNameBox, partyBlank } from "./signerBoxes";
import { partyBoxes } from "../partyBoxes";

const STATEMENTS = "the three statements, each ticked only if true: each party has received a copy of the form; no party that would be affected by the order is under disability; all parties, including any to be added, deleted or substituted, have signed and consented";
const ORDERS = "which order or orders all parties consent to (each ticked by the parties)";
const DEFAULT_SET_ASIDE = "for setting aside a noting in default or a default judgment: the name of each defendant it is set aside for";
const RESTORE = "for restoring a matter dismissed under Rule 11.1: which matter";
const EXAMINATION = "for cancelling an examination hearing: the name of the person to be examined";
const ENFORCEMENT = "for the enforcement steps not yet completed: each writ or garnishment to withdraw or terminate, the debtor named in it, the sheriff's county or region, the bailiff's court location or the garnishee, and the instructions for any proceeds, property or money held";
const COSTS = "for costs: the amount, and the party or parties paying and paid";
const BEFORE_TRIAL = "for an order asked for when the originally scheduled trial date is less than 30 days away: which claim or defence is amended and the date it was issued or filed, or which party is added, deleted or substituted and in which claim";
const CONSENTING = "each consenting party's name, the date and their signature, and a witness's name and signature";

const claimNumber = claimNumberBox();
const plaintiff = (ctx: FormContext) => ctx.plaintiffs[0];
const defendant = (ctx: FormContext) => ctx.defendants[0];

/**
 * Each box's section, where the PDF tells boxes apart only by a number in their names (site owner, 18 Dec 2026, C1: "give
 * vague ones their section"; maps/boxSections.ts): the words printed by the box on its page of the official PDF.
 * test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "Name of party": "THIS REQUEST IS FILED BY",
  "Name of defendant(s)": "set aside the noting in default of",
  "Name of defendant(s) 2": "set aside Default Judgment against",
  "Name of debtor(s)": "withdraw the Writ of Seizure and Sale of Land issued against",
  "Name of debtor(s) 2": "withdraw the Writ of Seizure and Sale of Personal Property issued against",
  "Name of debtor(s) 3": "terminate the Notice of Garnishment or Notice of Renewal of Garnishment issued against",
  "Name of party(ies)": "costs to be paid to",
  "Name of party(ies) 2": "costs to be paid by",
  "Plaintiffs Claim": "dismiss the",
  "Name of party 2": "add",
  "Plaintiffs Claim 2": "add",
  "Defendants Claim 2": "add",
  "Name of party 3": "delete",
  "Plaintiffs Claim 3": "delete",
  "Defendants Claim 3": "delete",
  "Name of party 4": "substitute",
  "Name of party 5": "substitute — with",
  "Plaintiffs Claim 4": "substitute",
  "Defendants Claim 4": "substitute",
};

export const FORM_11_2A: FormMapDefinition = {
  id: "small-claims/11.2A",
  court: "small-claims",
  number: "11.2A",
  title: "Request for Clerk's Order on Consent",
  pdf: {
    file: "docs/sources/forms/scr-11-2a-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/11_2A/scr-11-2a-jan21-en-fil.pdf",
    sha256: "366e730cea5ce8cc2dbfb6996dd609cb83a2f5cb6ec99be25d794dc18c11972f",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim Number, page 2", "Claim Number, page 3", "Claim Number, page 4"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes("Small Claims Court Address", "Small Claims Court Phone number", FORM_BOX_WHY.courtOfficeNotHeld),
    "Additional plaintiff(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one plaintiff", read: (ctx) => ctx.plaintiffs.length > 1, missing: { what: "", addAt: "parties" } },
    ...partyBoxes({
      lastOrCompany: "Last name or name of company - Plaintiff", first: "First name - Plaintiff", second: "Second name - Plaintiff", alsoKnownAs: "Also known as - Plaintiff",
      street: "Address (street number, apt., unit) - Plaintiff", city: "City/Town - Plaintiff", province: "Province - Plaintiff", phone: "Phone number - Plaintiff", postalCode: "Postal code - Plaintiff", email: "Email address - Plaintiff",
      repName: "Plaintiff's Representative", repLso: "Law Society of Ontario Number - Plaintiff's Representative", repStreet: "Address (street number, apt., unit) - Plaintiff's Representative", repCity: "City/Town - Plaintiff's Representative", repProvince: "Province - Plaintiff's Representative", repPhone: "Phone number - Plaintiff's Representative", repPostalCode: "Postal code - Plaintiff's Representative", repEmail: "Email address - Plaintiff's Representative",
    }, plaintiff, "plaintiffs[0]", "the plaintiff", false),
    "Additional defendant(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one defendant", read: (ctx) => ctx.defendants.length > 1, missing: { what: "", addAt: "parties" } },
    ...partyBoxes({
      lastOrCompany: "Last name or name of company - Defendant", first: "First name - Defendant", second: "Second name - Defendant", alsoKnownAs: "Also known as - Defendant",
      street: "Address (street number, apt., unit) - Defendant", city: "City/Town  - Defendant", province: "Province - Defendant", phone: "Phone number - Defendant", postalCode: "Postal code  - Defendant", email: "Email address - Defendant",
      repName: "Defendant's Representative", repLso: "Law Society of Ontario Number - Defendant's Representative", repStreet: "Address (street number, apt., unit) - Defendant's Representative", repCity: "City/Town - Defendant's Representative", repProvince: "Province - Defendant's Representative", repPhone: "Phone number - Defendant's Representative", repPostalCode: "Postal code - Defendant's Representative", repEmail: "Email address - Defendant's Representative",
    }, defendant, "defendants[0]", "the defendant", false),

    // ---- Page 2: "THIS REQUEST IS FILED BY (Name of party)", and the three statements
    "Name of party": ownNameBox(partyBlank),
    ...each([
      "Each party has received a copy of this form", "No party that would be affected by the order is under disability",
      "This form has been signed and consented to by all parties, including any parties to be added, deleted or substituted",
    ], blank(FORM_BOX_WHY.fillByHand, STATEMENTS)),

    // ---- Pages 2 and 3: the orders asked for (one tick each) and their details
    ...each([
      "set aside the noting in default of", "set aside Default Judgment against", "restore to the list the following matter that was dismissed under Rule 11.1: (Specify)",
      "cancel the examination hearing regarding", "with respect to the following step(s) taken to enforce the default judgment that are not yet completed",
      "note that payment has been made in full satisfaction of an order or terms of settlement", "dismiss the", "costs in the amount of $",
      "amend a Plaintiffs Claim issued on", "amend a Defence filed on", "amend a Defendants Claim issued on", "add", "delete", "substitute",
    ], blank(FORM_BOX_WHY.fillByHand, ORDERS)),
    ...each(["Name of defendant(s)", "Name of defendant(s) 2"], blank(FORM_BOX_WHY.fillByHandIfItApplies, DEFAULT_SET_ASIDE)),
    "Matter that was dismissed under Rule 11.1": blank(FORM_BOX_WHY.fillByHandIfItApplies, RESTORE),
    "Name of person to be examined": blank(FORM_BOX_WHY.fillByHandIfItApplies, EXAMINATION),
    ...each([
      "withdraw the Writ of Seizure and Sale of Land issued against:", "Name of debtor(s)", "Name of county/region in which the sheriff (enforcement office) is located",
      "Provide instructions about what is to be done with any proceeds held or property seized by the sheriff",
      "withdraw the Writ of Seizure and Sale of Personal Property issued against:", "Name of debtor(s) 2", "Small Claims Court location",
      "Provide instructions about what is to be done with any proceeds held by the clerk of the court or property that has been seized by the bailiff",
      "terminate the Notice of Garnishment or Notice of Renewal of Garnishment issued against", "Name of debtor(s) 3", "Name of garnishee",
      "Provide instructions about what is to be done with any money held by the clerk of the court",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, ENFORCEMENT)),
    ...each(["Plaintiffs Claim", "Defendant's Claim"], blank(FORM_BOX_WHY.fillByHandIfItApplies, ORDERS)),
    ...each(["Amount (0.00)", "Name of party(ies)", "Name of party(ies) (continued)", "Name of party(ies) 2"], blank(FORM_BOX_WHY.fillByHandIfItApplies, COSTS)),
    ...each([
      "Date (day and month) issued - Plaintiff's Claim", "year (yy) - Plaintiff's claim",
      "Date (day and month) - Defence filed", "year (yy) - Defence filed",
      "Date (day and month) issued - Defendant's Claim", "year (yy) issued - Defendant's claim",
      "Name of party 2", "Plaintiffs Claim 2", "Defendants Claim 2", "defendant", "Plaintiff",
      "Name of party 3", "Plaintiffs Claim 3", "Defendants Claim 3",
      "Name of party 4", "Name of party 5", "Plaintiffs Claim 4", "Defendants Claim 4",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, BEFORE_TRIAL)),

    // ---- Page 4: the consenting parties and their witnesses (up to four), and the clerk's disposition
    ...each([1, 2, 3, 4].flatMap((n) => [`Name of party consenting ${n}`, `Name of witness ${n}`]), blank(FORM_BOX_WHY.fillByHand, CONSENTING)),
    ...each([1, 2, 3, 4].flatMap((n) => [`Date (day and month) of signature ${n}`, `year of signature (yy) ${n}`]), blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each([1, 2, 3, 4].flatMap((n) => [`Signature of party consenting ${n}`, `Signature of witness ${n}`]), blank(FORM_BOX_WHY.signedByHand)),
    ...each([
      "order to go as asked (clerk of the court will complete this section)", "order refused because", "Order refused because (clerk of the court will complete this section)",
      "Date (day and month) of clerk's signature", "year (yy) of clerk's signature", "Signature of clerk",
    ], blank(FORM_BOX_WHY.forTheCourtOffice)),
  }),
};
