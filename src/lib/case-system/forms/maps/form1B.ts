/**
 * FORM 1B, REQUEST TO CHANGE ATTENDANCE METHOD (Small Claims Court, Oct. 15, 2024): every box of the official PDF and
 * the fact that fills it (Lane B, 11 Dec 2026; the same method as Forms 7A, 8A and 13A). The box names are the PDF's own
 * (docs/sources/forms/scr-01b-oct24-fil-en.pdf, read with pdf.js; test:form-maps checks every one has an entry here).
 *
 * Either side may ask, so it is filled only once the case record holds the person's side (FormContext.sideKnown): the
 * court office (in the heading and in "TO THE CLERK OF THE … SMALL CLAIMS COURT"), the plaintiffs and defendants by
 * name, and "My name is … I am a plaintiff/defendant". With a representative recorded, the name and "I am a" are written
 * by hand, because whether the person or their representative makes the request is their choice.
 *
 * The hearing (its type and date), whose attendance is to change and how, whether all parties consented, and the
 * reasons are the person's to give: their boxes are blank, with the fact they need (docs/forms/facts-needed.md). The
 * date and signature are written on the day; the disposition is the judge's.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { BoxEntry, FormContext, FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { signerBlank } from "./offerBoxes";
import { knownSideOf } from "../../caseFile/caseFile";
import { sideWordsOf } from "../../caseFile/sideWords";

const CLAIM_NUMBER = "the claim number (court file number)";
const HEARING = "the hearing the request is about: its type (trial, motion, settlement conference and so on) and its date";
const FOR_ME = "how the person asks to attend the hearing themselves: in person, by video conference or by telephone conference";
const FOR_OTHERS = "anyone else whose attendance is to change (the person's representative or a witness): their name, who they are in the case, and how they would attend";
const CONSENT = "whether all parties have consented to the request";
const REASONS = "why the request is being made, in the person's own words";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };
const you = (ctx: FormContext): Party | undefined => ctx.yours.find((party) => party.you);

/** "I am a … in this case": the person's side in the court's own word, from the side's one owner (caseFile/side.ts order,
 *  read by knownSideOf; words from sideWordsOf), lower case as the form prints its hint. Shared with Form 1C. */
export const SIDE_WORD_BOX: BoxEntry = {
  kind: "fill", fact: "the person's side (caseFile knownSideOf), in the court's word (sideWordsOf)",
  read: (ctx) => { const side = knownSideOf(ctx.file); if (!side) return null; const words = sideWordsOf("small-claims"); return (side === "bringing" ? words.starts : words.responds).toLowerCase(); },
  missing: { what: "which side you are on", addAt: "parties" }, blankWhen: signerBlank,
};

export const FORM_1B: FormMapDefinition = {
  id: "small-claims/1B",
  court: "small-claims",
  number: "1B",
  title: "Request to Change Attendance Method",
  pdf: {
    file: "docs/sources/forms/scr-01b-oct24-fil-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/01b/scr-01b-oct24-fil-en.pdf",
    sha256: "dd5cab268c32a1f18a5dd3861645fd6b7abdb8ca2c8c2360521191206c502d98",
    fetched: "2026-12-11",
  },
  boxes: {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim number, page 2"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Address of Small Claims Court", "Phone Number of Small Claims Court"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Plaintiff(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },
    // "TO THE CLERK OF THE (Name of Small Claims Court location) SMALL CLAIMS COURT"
    "Name of Small Claims Court location": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),

    // ---- Page 1: "My name is … I am a … in this case", when the person makes the request themselves
    "Name of requesting person": {
      kind: "fill", fact: "the person's own name (parties: you)",
      read: (ctx) => { const person = you(ctx); return person ? partyName(person) || null : null; },
      missing: { what: "your name", addAt: "parties" }, blankWhen: signerBlank,
    },
    "Indicate plaintiff, defendant, or representative": SIDE_WORD_BOX,

    // ---- Page 1: the hearing, and whose attendance is to change and how
    ...each(["Hearing type", "Date of hearing (day and month)", "year (yy)"], blank(FORM_BOX_WHY.fillByHand, HEARING)),
    ...each(["I request permission to attend the hearing", "in person", "by video conference", "by telephone conference"], blank(FORM_BOX_WHY.fillByHandIfItApplies, FOR_ME)),
    ...each([
      "I request permission for", "Name of person 1", "Indicate plaintiff, defendant, or representative (person 1)",
      "in person (person 1)", "by video conference (person 1)", "by telephone conference (person 1)",
      "I request permission for 2", "Name of person 2", "Indicate plaintiff, defendant, or representative (person 2)",
      "in person (person 2)", "by video conference (person 2)", "by telephone conference (person 2)",
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, FOR_OTHERS)),

    // ---- Page 2: consent, the reasons, the date and signature, and the judge's disposition
    "All parties have consented to this request": blank(FORM_BOX_WHY.fillByHandIfItApplies, CONSENT),
    "Explain why this request is being made": blank(FORM_BOX_WHY.fillByHand, REASONS),
    ...each(["Date (day and month) - Party or representative", "year (yy) - Party or representative"], blank(FORM_BOX_WHY.writtenOnTheDay)),
    "Signature of party or representative": blank(FORM_BOX_WHY.signedByHand),
    ...each(["DISPOSITION: (The judge will complete this section.) Order to go as follows:", "Date (day and month) - Judge", "year (yy) - Judge", "Signature of judge"], blank(FORM_BOX_WHY.forTheCourtOffice)),
  },
};
