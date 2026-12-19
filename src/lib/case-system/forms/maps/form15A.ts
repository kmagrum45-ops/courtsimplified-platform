/**
 * FORM 15A, NOTICE OF MOTION AND SUPPORTING AFFIDAVIT (Small Claims Court, Aug. 1, 2022): every box of the official PDF and
 * the fact that fills it (Lane B, 10 Dec 2026; the same method as Forms 7A, 8A and 9A). The box names are the PDF's own,
 * spelling included ("plantiff", "Addtional", "wwas"): docs/sources/forms/scr-15a-aug22-en-fil.pdf, read with pdf.js;
 * test:form-maps checks every one has an entry here.
 *
 * What the record holds fills page 1: the court office and Plaintiff No. 1 and Defendant No. 1 with their representatives,
 * by side (FormContext.plaintiffs / defendants, empty while the side is not known), the "listed on attached Form 1A"
 * ticks as on Form 9A. Everything after page 1 is the person's own:
 *   - Part A (a hearing) or Part B (a motion in writing): which one, and the order asked for, are the person's choice;
 *   - the hearing's date, time and way of attending come from the court office;
 *   - the affidavit is sworn evidence. It is never filled from the story: the person sets out the facts from what they
 *     know, and swears or affirms it before a commissioner.
 * Each of those boxes is blank, with the fact it would need. The page 2 and 3 "tick" boxes are text boxes in this PDF.
 *
 * Pure. States no law.
 */
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { partyBoxes } from "../partyBoxes";
import { withSections } from "./boxSections";

const HEARING = "the date and time of the motion hearing, which the court office gives";
const ATTENDING = "how the motion hearing is attended (video conference, telephone conference or in person) and its details, which the court office gives";
const WHICH_PART = "whether the motion is heard (Part A) or made in writing (Part B), and who makes it: the person's own choice";
const ORDER = "the order the person asks for, chosen and worded by the person";
const DEPONENT = "who swears or affirms the affidavit: their full name and the municipality and province they live in";
const AFFIDAVIT = "the facts the person swears or affirms, in numbered paragraphs, in their own words (sworn evidence: never filled from the story)";

const claimNumber = claimNumberBox();
const plaintiff = (ctx: FormContext) => ctx.plaintiffs[0];
const defendant = (ctx: FormContext) => ctx.defendants[0];

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "deponent’s name_1": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are in same city or town",
  "deponent's name_3": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town",
  "city, town, etc_1": "Complete if affidavit is being sworn or affirmed in person",
  "Specify city, town, etc_1": "Complete if affidavit is being sworn or affirmed in person",
  "County, Regional Municipality, etc_1": "Complete if affidavit is being sworn or affirmed in person",
  "Specify County, Regional Municipality, etc_1": "Complete if affidavit is being sworn or affirmed in person",
  "Signature Date_1": "Complete if affidavit is being sworn or affirmed in person",
  "city, town, etc_2": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are in same city or town",
  "Specify city, town, etc_2": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are in same city or town",
  "County, Regional Municipality, etc_2": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are in same city or town",
  "Specify County, Regional Municipality, etc_2": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are in same city or town",
  "Signature date_2": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are in same city or town",
  "city, town, etc_3": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town",
  "County, Regional Municipality, etc_3": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town",
  "Specify County, Regional Municipality, etc_3": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town",
  "city, town, etc_4": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town — before me at the",
  "Specify city, town, etc_4": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town — before me at the",
  "County, Regional Municipality, etc_4": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town — before me at the",
  "Specify County, Regional Municipality, etc_4": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town — before me at the",
  "Signature date_3": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town",
  "Signature of Commissioner (or as may be)_1": "Complete if affidavit is being sworn or affirmed in person",
  "Signature of Deponent_1": "Complete if affidavit is being sworn or affirmed in person",
  "Signature of Commissioner (or as may be)_2": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are in same city or town",
  "Signature of Deponent_2": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are in same city or town",
  "Signature of Commissioner (or as may be)_3": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town",
  "Signature of Deponent_3": "Complete if affidavit is being sworn/affirmed by videoconference and deponent and commissioner are not in same city or town",
  // The "other" order, in Part A (a motion heard) and in Part B (a motion in writing) (owner, 18 Dec 2026, C1).
  "other 1": "A. THIS COURT WILL HEAR A MOTION",
  "Other details 1": "A. THIS COURT WILL HEAR A MOTION",
  "other 2": "B. This motion in writing is made by",
  "Other details 2": "B. This motion in writing is made by",
};

export const FORM_15A: FormMapDefinition = {
  id: "small-claims/15A",
  court: "small-claims",
  number: "15A",
  title: "Notice of Motion and Supporting Affidavit",
  pdf: {
    file: "docs/sources/forms/scr-15a-aug22-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/15a/scr-15a-aug22-en-fil.pdf",
    sha256: "ece8a6c4328631a754bcf604dc50ffd43e122f85ccd7b83fed5e4eb03b8eb353",
    fetched: "2026-12-10",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number page 1", "Claim Number page 2", "Claim Number page 3", "Claim Number page 4", "Claim Number page 5"], claimNumber),
    "Small Claims Court's name": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes("Small Claims Court's Address", "Small Claims Court's Phone number", FORM_BOX_WHY.courtOfficeNotHeld),
    "Additional plaintiff(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one plaintiff", read: (ctx) => ctx.plaintiffs.length > 1, missing: { what: "", addAt: "parties" } },
    ...partyBoxes({
      lastOrCompany: "Last name, or name of company for plantiff", first: "First name for plantiff", second: "Second name for plantiff", alsoKnownAs: "Plantiff also known as",
      street: "Plantiff's Address (street number, apartment., unit)", city: "City/Town for plantiff", province: "Province for plantiff", phone: "Plantiff's phone number", postalCode: "Plantiff's postal code", email: "Plantiff's email address",
      repName: "Plantiff's representative's name", repLso: "Plantiff's representative's Law Society of Ontario number", repStreet: "Plantiff's representative's address (street number, apartment., unit)", repCity: "City/Town for plantiff's representative", repProvince: "Province for plantiff's representative", repPhone: "Plantiff's representative's phone number", repPostalCode: "Plantiff's representative's postal code", repEmail: "Plantiff's representative's email address",
    }, plaintiff, "plaintiffs[0]", "the plaintiff", false),
    "Additional defendant(s) listed on attached Form 1A": { kind: "fill", fact: "parties: more than one defendant", read: (ctx) => ctx.defendants.length > 1, missing: { what: "", addAt: "parties" } },
    ...partyBoxes({
      lastOrCompany: "Last name or name of company for defendant", first: "First name for defendant", second: "Second name for defendant", alsoKnownAs: "Defendant also known as",
      street: "Defendant's address (street number, apartment., unit)", city: "City/Town for defendant", province: "Province for defendant", phone: "Defendant's phone number", postalCode: "Defendant's postal code", email: "Defendant's email address",
      repName: "Defendant's representative's name", repLso: "Defendant's representative's Law Society of Ontario number", repStreet: "Defendant's representative's address (street number, apartment., unit)", repCity: "City/Town for defendant's representative", repProvince: "Province for defendant's representative", repPhone: "Defendant's representative's phone number", repPostalCode: "Defendant's representative's postal code", repEmail: "Defendant's representative's email address",
    }, defendant, "defendants[0]", "the defendant", false),

    // ---- Page 2, Part A: the hearing, who makes the motion, how it is attended, and the order asked for
    ...each(["Day and month", "Year (yy)", "Time of motion"], blank(FORM_BOX_WHY.fillByHand, HEARING)),
    "Name of party": blank(FORM_BOX_WHY.fillByHand, WHICH_PART),
    ...each(["by videoconference", "Video conference details", "by teleconference", "Telephone conference details", "in person, at", "Address of court location and courtroom number"], blank(FORM_BOX_WHY.fillByHandIfItApplies, ATTENDING)),
    ...each([
      "the court's permission to extend time", "Specify time", "set aside default judgement and noting in default", "set aside noting in default", "permission to file a Defence",
      "permission to file a Defendant's Claim", "set aside order dismissing claim as abandoned", "terminate garnishment an/or withdraw writ(s)", "other 1", "Other details 1",
    ], blank(FORM_BOX_WHY.fillByHand, ORDER)),
    "Addtional pages are attached because more room wwas needed": blank(FORM_BOX_WHY.pagesAttachedByHand),
    "Documents are attached": blank(FORM_BOX_WHY.fillByHandIfItApplies),

    // ---- Page 3, Part B: a motion in writing
    "Name of party(ies)": blank(FORM_BOX_WHY.fillByHand, WHICH_PART),
    ...each([
      "assessing damages against", "Name of defendant(s)", "Substituted service of a plaintiff's claim or defendant's claim on",
      "For a plaintiff’s claim, name(s) of defendant(s); for a defendant’s claim, name(s) of defendant(s) by defendant’s claim", "other 2", "Other details 2",
    ], blank(FORM_BOX_WHY.fillByHand, ORDER)),

    // ---- Pages 3 and 4: the affidavit in support, sworn by the person who knows the facts
    ...each(["Full name", "Municipality & province", "deponent’s name_1", "deponent's name_3"], blank(FORM_BOX_WHY.fillByHand, DEPONENT)),
    ...each(["Affidavit in support of motion", "Affidavit in support of motion_continued"], blank(FORM_BOX_WHY.fillByHand, AFFIDAVIT)),

    // ---- Pages 4 and 5: the swearing or affirming (three alternative blocks), completed when it is sworn
    ...each([
      "in person", "by video conference",
      "city, town, etc_1", "Specify city, town, etc_1", "County, Regional Municipality, etc_1", "Specify County, Regional Municipality, etc_1", "Signature Date_1",
      "city, town, etc_2", "Specify city, town, etc_2", "County, Regional Municipality, etc_2", "Specify County, Regional Municipality, etc_2", "Signature date_2",
      "city, town, etc_3", "Specify city, town etc_3", "County, Regional Municipality, etc_3", "Specify County, Regional Municipality, etc_3",
      "city, town, etc_4", "Specify city, town, etc_4", "County, Regional Municipality, etc_4", "Specify County, Regional Municipality, etc_4", "Signature date_3",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each([
      "Signature of Commissioner (or as may be)_1", "Signature of Deponent_1", "Signature of Commissioner (or as may be)_2", "Signature of Deponent_2",
      "Signature of Commissioner (or as may be)_3", "Signature of Deponent_3",
    ], blank(FORM_BOX_WHY.signedByHand)),
  }),
};
