/**
 * FORM 1C, OBJECTION TO REQUEST TO CHANGE ATTENDANCE METHOD (Small Claims Court, Oct. 15, 2024): every box of the
 * official PDF and the fact that fills it (Lane B, 11 Dec 2026; the same method as Forms 7A, 8A and 13A). The box names
 * are the PDF's own, spelling included ("Small Claim's Court's Address"): docs/sources/forms/scr-01c-oct24-fil-en.pdf,
 * read with pdf.js; test:form-maps checks every one has an entry here.
 *
 * Either side may object, so it is filled only once the case record holds the person's side (FormContext.sideKnown):
 * the court office, the plaintiffs and defendants by name, and "My name is … I am a plaintiff/defendant". With a
 * representative recorded, the name and "I am a" are written by hand (who objects is the person's choice).
 *
 * The hearing, the Form 1B being objected to (who filed it, for whom, and the method it asks for) and the reasons are
 * the person's to give, from the Form 1B they were served with: their boxes are blank, with the fact they need
 * (docs/forms/facts-needed.md). The date and signature are written on the day.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { signerBlank } from "./offerBoxes";
import { SIDE_WORD_BOX } from "./form1B";

const CLAIM_NUMBER = "the claim number (court file number)";
const HEARING = "the hearing the request is about: its type (trial, motion, settlement conference and so on) and its date";
const THE_REQUEST = "the Request to Change Attendance Method (Form 1B) objected to: the party who filed it, each person it is for, and the method it asks for (as written on the Form 1B served)";
const REASONS = "the reasons for the objection, in the person's own words";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };
const you = (ctx: FormContext): Party | undefined => ctx.yours.find((party) => party.you);

export const FORM_1C: FormMapDefinition = {
  id: "small-claims/1C",
  court: "small-claims",
  number: "1C",
  title: "Objection to Request to Change Attendance Method",
  pdf: {
    file: "docs/sources/forms/scr-01c-oct24-fil-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/01c/scr-01c-oct24-fil-en.pdf",
    sha256: "00a23d90b65fc15966be9ebd7d3667af485f0878dfc7b2ca0a73dfa0495ef0e6",
    fetched: "2026-12-11",
  },
  boxes: {
    // ---- The court and the parties
    "Claim Number, page 1": claimNumber,
    "Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Small Claim's Court's Address", "Small Claim's Court's Phone Number"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Plaintiff(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- "My name is … I am a … in this case", when the person objects themselves
    "Name of requesting person": {
      kind: "fill", fact: "the person's own name (parties: you)",
      read: (ctx) => { const person = you(ctx); return person ? partyName(person) || null : null; },
      missing: { what: "your name", addAt: "parties" }, blankWhen: signerBlank,
    },
    "Indicate plaintiff, defendant, or representative": SIDE_WORD_BOX,

    // ---- The hearing, and the Form 1B objected to
    ...each(["Hearing type", "Date of hearing (day and month)", "Date of hearing, year (yy)"], blank(FORM_BOX_WHY.fillByHand, HEARING)),
    ...each(["Name of party", "Name of each person who is the subject of the request", "in person", "by video conference", "by telephone conference"], blank(FORM_BOX_WHY.fillByHand, THE_REQUEST)),

    // ---- The reasons, the date and the signature
    "Reason(s) for objection": blank(FORM_BOX_WHY.fillByHand, REASONS),
    ...each(["Date (day and month) of Signature", "year (yy) of Signature"], blank(FORM_BOX_WHY.writtenOnTheDay)),
    "Signature of party or representative": blank(FORM_BOX_WHY.signedByHand),
  },
};
