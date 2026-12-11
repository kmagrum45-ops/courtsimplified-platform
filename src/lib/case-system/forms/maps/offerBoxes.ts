/**
 * The boxes Forms 14A (Offer to Settle), 14B (Acceptance of Offer to Settle) and 14C (Notice of Withdrawal of Offer to
 * Settle) share (Lane B, 11 Dec 2026). The three official PDFs (RSCC-14A/B/C-E, 2014/01) have the same heading, the same
 * "My name is … 1. In this action, I am the" block and the same foot (date, signature, and the name, address and phone
 * number of the party or representative), under the same XFA-style box names; only the parent subform of the foot
 * differs. Which box is which was read from each box's position beside the printed words, not from its name ("My name
 * is" is a box called "nameOfsmallclaims").
 *
 * Filled only once the case record holds the person's side (FormContext.sideKnown). A person with a representative
 * recorded fills the name, the "I am the" tick and the foot by hand, because whether they or their representative signs
 * is their choice.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { BoxEntry, FormContext } from "../formMap";
import { addressLine } from "../formContext";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";

export const OFFER_P = "form1[0].page1[0].body[0].";
const CLAIM_NUMBER = "the claim number (court file number)";
const REPRESENTED = "the party or parties the representative acts for, if a representative signs";

const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };
const you = (ctx: FormContext): Party | undefined => ctx.yours.find((party) => party.you);
const hasRepresentative = (ctx: FormContext) => Boolean((you(ctx)?.details.repName ?? "").trim());
export const signerBlank = (ctx: FormContext): string | null => (!ctx.sideKnown || hasRepresentative(ctx) ? FORM_BOX_WHY.fillByHand : null);

/** The heading, "My name is" and "1. In this action, I am the" (Plaintiff(s) / Defendant / representative of). */
export function offerHeadingBoxes(representativeTick: string): Record<string, BoxEntry> {
  const P = OFFER_P;
  return {
    [`${P}sub[0].ClimeNumber[0].claimNumber[0]`]: blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER),
    [`${P}sub[0].Address[0].smallClaims[0]`]: courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each([`${P}sub[0].Address[0].address[0].address1[0]`, `${P}sub[0].Address[0].phoneNumber[0]`], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    [`${P}Between[0].plaintiff[0]`]: { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    [`${P}Between[0].defendants[0]`]: { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },
    // "My name is (Full name)"
    [`${P}Between[0].nameOfsmallclaims[0]`]: {
      kind: "fill", fact: "the person's own name (parties: you)",
      read: (ctx) => { const person = you(ctx); return person ? partyName(person) || null : null; },
      missing: { what: "your name", addAt: "parties" }, blankWhen: signerBlank,
    },
    // "1. In this action, I am the" Plaintiff(s) / Defendant: the person's own side, when they sign themselves.
    [`${P}#subform[2].#subform[3].settlement1[0]`]: { kind: "fill", fact: "the person's side: plaintiff", read: (ctx) => ctx.plaintiffs.some((party) => party.you), missing: { what: "", addAt: "parties" }, blankWhen: signerBlank },
    [`${P}#subform[2].#subform[3].settlement2[0]`]: { kind: "fill", fact: "the person's side: defendant", read: (ctx) => ctx.defendants.some((party) => party.you), missing: { what: "", addAt: "parties" }, blankWhen: signerBlank },
    ...each([`${P}#subform[2].#subform[3].${representativeTick}`, `${P}#subform[2].#subform[3].nameOfsmallclaims[0]`], blank(FORM_BOX_WHY.fillByHandIfItApplies, REPRESENTED)),
  };
}

/** The foot: the date, the signature, and the person's name (the line above the caption) and address and phone (below it). */
export function offerFootBoxes(foot: string): Record<string, BoxEntry> {
  const F = `${OFFER_P}#subform[2].pag2[0].${foot}`;
  return {
    ...each([`${F}TextField1[0]`, `${F}year[0]`], blank(FORM_BOX_WHY.writtenOnTheDay)),
    [`${F}nameOfsmallclaims[0]`]: blank(FORM_BOX_WHY.signedByHand),
    [`${F}con[0]`]: {
      kind: "fill", fact: "the person's own name (parties: you)",
      read: (ctx) => { const person = you(ctx); return person ? partyName(person) || null : null; },
      missing: { what: "your name", addAt: "parties" }, blankWhen: signerBlank,
    },
    [`${F}#subform[${foot === "#subform[4]." ? 5 : 2}].address[0].address1[0]`]: {
      kind: "fill", fact: "the person's own street address and phone (parties: you)",
      // Only a whole address: a city alone would read as the person's full address on the form (as on Form 13A).
      read: (ctx) => { const person = you(ctx); if (!person || !(person.details.street ?? "").trim()) return null; return [addressLine(person), (person.details.phone ?? "").trim()].filter(Boolean).join(", "); },
      missing: { what: "your street address", addAt: "parties" }, blankWhen: signerBlank,
    },
  };
}
