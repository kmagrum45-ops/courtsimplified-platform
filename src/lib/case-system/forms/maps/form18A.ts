/**
 * FORM 18A, SUMMONS TO WITNESS (Small Claims Court, Oct. 15, 2024): every box of the official PDF and the fact that fills
 * it (Lane B, 11 Dec 2026; the same method as Forms 7A, 8A and 13A). The box names are the PDF's own
 * (docs/sources/forms/scr-18a-oct24-fil-en.pdf, read with pdf.js; test:form-maps checks every one has an entry here).
 *
 * Either side may summon a witness, so it is filled only once the case record holds the person's side
 * (FormContext.sideKnown): the court office, the plaintiffs and the defendants by name, and the person's own name as the
 * party who asked the clerk to issue it ("Name of party").
 *
 * The witness, the trial's date, time and how it is attended, and the documents the witness must bring are not held in
 * the case record, so their boxes are blank, with the fact they need (docs/forms/facts-needed.md). A name in the story is
 * not a decision to summon that person. The date and signature at the foot are the clerk's.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormContext, FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";

const CLAIM_NUMBER = "the claim number (court file number)";
const WITNESS = "the witness to be summoned: their name";
const TRIAL = "the trial's date and time, and whether it is by videoconference or in person, with the videoconference details or the court's address (from the notice of trial)";
const DOCUMENTS = "the documents or other things the witness must bring to the trial, each identified and described";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };
const you = (ctx: FormContext): Party | undefined => ctx.yours.find((party) => party.you);

export const FORM_18A: FormMapDefinition = {
  id: "small-claims/18A",
  court: "small-claims",
  number: "18A",
  title: "Summons to Witness",
  pdf: {
    file: "docs/sources/forms/scr-18a-oct24-fil-en.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/18a/scr-18a-oct24-fil-en.pdf",
    sha256: "909f50de0c39cfa8107b549544d1578a7c42e03c6f78e9d1939fb19de0a534ed",
    fetched: "2026-12-10",
  },
  boxes: {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim Number, page 2"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Small Claims Court Address", "Small Claims Court Phone number"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Plaintiff(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- Page 1: the witness, the trial, and what the witness must bring
    "Name of witness": blank(FORM_BOX_WHY.fillByHand, WITNESS),
    ...each(["Date (day and month)", "Year (yy)", "Time", "by videoconference", "in person", "Videoconference details or address of court location, as applicable"], blank(FORM_BOX_WHY.fillByHand, TRIAL)),
    ...each(["Identify and describe particular documents and other things required", "Identify and describe particular documents and other things required (continued)"], blank(FORM_BOX_WHY.fillByHandIfItApplies, DOCUMENTS)),

    // ---- Page 2: who asked for it, and the clerk's date and signature
    "Name of party": {
      kind: "fill", fact: "the person's own name (parties: you)",
      read: (ctx) => { const person = you(ctx); return person ? partyName(person) || null : null; },
      missing: { what: "your name", addAt: "parties" }, blankWhen: (ctx) => (ctx.sideKnown ? null : FORM_BOX_WHY.fillByHand),
    },
    ...each(["Date (day and month) - Signature of clerk", "Year (yy) - Signature of clerk", "Signature of clerk"], blank(FORM_BOX_WHY.forTheCourtOffice)),
  },
};
