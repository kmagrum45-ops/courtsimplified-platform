/**
 * FORM 13A, LIST OF PROPOSED WITNESSES (Small Claims Court, Jan. 1, 2021): every box of the official PDF and the fact that
 * fills it (Lane B, 10 Dec 2026; the same method as Forms 7A and 8A). The box names are the PDF's own
 * (docs/sources/forms/scr-13a-jan21-en-fil.pdf, read with pdf.js; test:form-maps checks every one has an entry here).
 *
 * Either side files it, so it is filled only once the case record holds the person's side (FormContext.sideKnown): the
 * plaintiffs and the defendants by name, the person's own name ("My name is") and, at the foot, the person's name,
 * address, email and phone. A person with a representative recorded fills those two by hand, because whether they or
 * their representative signs is their choice.
 *
 * The witnesses and the other people who know about the matters in dispute are not held in the case record, so their
 * boxes are blank, with the fact they need (docs/forms/facts-needed.md). Nothing is taken from the story: a name in the
 * story is not a decision to call that person as a witness.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { BoxEntry, FormContext, FormMapDefinition } from "../formMap";
import { addressLine } from "../formContext";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";

const CLAIM_NUMBER = "the claim number (court file number)";
const WITNESSES = "the witnesses the person plans to call: for each, their name, address, phone number and email address";
const OTHERS = "the other people who know about the matters in dispute: for each, their name, address, phone number and email address";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);
const witness = blank(FORM_BOX_WHY.fillByHand, WITNESSES);
const other = blank(FORM_BOX_WHY.fillByHand, OTHERS);
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };

/** The person using the site: the party the record marks as them. */
const you = (ctx: FormContext): Party | undefined => ctx.yours.find((party) => party.you);
/** With a representative recorded, who signs (the person or the representative) is the person's choice: filled by hand. */
const hasRepresentative = (ctx: FormContext) => Boolean((you(ctx)?.details.repName ?? "").trim());
const notUntilSideKnown = (ctx: FormContext): string | null => (ctx.sideKnown ? null : FORM_BOX_WHY.fillByHand);
const signerBlank = (ctx: FormContext): string | null => notUntilSideKnown(ctx) ?? (hasRepresentative(ctx) ? FORM_BOX_WHY.fillByHand : null);

/** "Name, address, email address and phone number of party or representative": the person's own, as the record holds them. */
function contactBlock(ctx: FormContext): string | null {
  const person = you(ctx);
  if (!person) return null;
  const name = partyName(person);
  // Only a whole address: a city alone ("London ON", story T2) would read as the person's full address on the form.
  if (!name || !(person.details.street ?? "").trim()) return null;
  const address = addressLine(person);
  return [name, address, person.details.email, person.details.phone].map((part) => (part ?? "").trim()).filter(Boolean).join(", ");
}

const witnessBoxes = (n: number): Record<string, BoxEntry> => each([`Name of Witness ${n}`, `Address - Witness ${n}`, `Phone Number - Witness ${n}`, `Email Address - Witness ${n}`], witness);
const otherBoxes = (n: number): Record<string, BoxEntry> => each([`Name of Person ${n}`, `Address - Person ${n}`, `Phone Number - Person ${n}`, `Email Address - Person ${n}`], other);

export const FORM_13A: FormMapDefinition = {
  id: "small-claims/13A",
  court: "small-claims",
  number: "13A",
  title: "List of Proposed Witnesses",
  pdf: {
    file: "docs/sources/forms/scr-13a-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/13a/scr-13a-jan21-en-fil.pdf",
    sha256: "825ff0d4fd3369272599a2d6c3ef9020f645a61d93380b6bbaeec072b35b993a",
    fetched: "2026-12-10",
  },
  boxes: {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim Number, page 2"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Small Claims Court Address", "Small Claims Court Phone number"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Plaintiff(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },
    "Name of party/representative": {
      kind: "fill", fact: "the person's own name (parties: you)",
      read: (ctx) => { const person = you(ctx); return person ? partyName(person) || null : null; },
      missing: { what: "your name", addAt: "parties" }, blankWhen: signerBlank,
    },

    // ---- Pages 1 and 2: the witnesses (five rows), then the other people with knowledge (two rows)
    ...witnessBoxes(1), ...witnessBoxes(2), ...witnessBoxes(3), ...witnessBoxes(4), ...witnessBoxes(5),
    ...otherBoxes(1), ...otherBoxes(2),

    // ---- Page 2: the date, the signature, and who signs
    ...each(["Date (day and month) of signature", "Year (yy) of signature"], blank(FORM_BOX_WHY.writtenOnTheDay)),
    "Signature of party or representative": blank(FORM_BOX_WHY.signedByHand),
    "Name, address, email address and phone number of party or representative": {
      kind: "fill", fact: "the person's own name, address, email and phone (parties: you)",
      read: contactBlock, missing: { what: "your name and street address", addAt: "parties" }, blankWhen: signerBlank,
    },
  },
};
