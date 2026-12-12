/**
 * The person's own boxes on the Small Claims forms (Lane B, 11 Dec 2026): their name, and their address and phone where a
 * form asks who signs it. One copy, used by every map that fills them (1B, 1C, 9B, 11.2A, 11.3A, 14A to 14C, 18A, 20L,
 * 20R); before this file each map kept its own.
 *
 * Who signs: the person, when the case record holds their side and no representative for them. With a representative
 * recorded, whether the person or the representative signs is their choice, so a box about the signer is filled by
 * hand (`signerBlank`). A box that names the party (not the signer) is filled whenever the side is known (`partyBlank`).
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { BoxEntry, FormContext } from "../formMap";
import { addressLine } from "../formContext";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { bringsTheCase } from "../../caseFile/caseFile";

/** The person in the case record. */
export const you = (ctx: FormContext): Party | undefined => ctx.yours.find((party) => party.you);
const hasRepresentative = (ctx: FormContext) => Boolean((you(ctx)?.details.repName ?? "").trim());

/** A box about who signs: by hand while the side is not known, or when a representative is recorded. */
export const signerBlank = (ctx: FormContext): string | null => (!ctx.sideKnown || hasRepresentative(ctx) ? FORM_BOX_WHY.fillByHand : null);
/** A box naming the person as a party: by hand only while the side is not known. */
export const partyBlank = (ctx: FormContext): string | null => (ctx.sideKnown ? null : FORM_BOX_WHY.fillByHand);

/**
 * A tick for the person's side: "This form is filed by: applicant / respondent" (Family 13.1, 13A), "I am the applicant /
 * the respondent in this case" (14C). Ticked or not only when the person answered which side they are on themselves
 * (side.state "answered"); otherwise blank, as missing. `startsTheCase` is true for the applicant's tick. One copy: the
 * Family maps had two (13.1's `filedBy`, 14C's `iAm`) before 12 Dec 2026.
 */
export const sideTick = (startsTheCase: boolean, blankWhen?: (ctx: FormContext) => string | null): BoxEntry => ({
  kind: "fill",
  fact: `side (the person ${startsTheCase ? "starts" : "answers"} the case), when they answer it themselves`,
  read: (ctx) => (ctx.file.side.state === "answered" ? bringsTheCase(ctx.file) === startsTheCase : null),
  missing: { what: "whether you started the case or are answering it", addAt: "story" },
  ...(blankWhen ? { blankWhen } : {}),
});

/** The person's own name. */
export const ownNameBox = (blankWhen: (ctx: FormContext) => string | null = signerBlank): BoxEntry => ({
  kind: "fill", fact: "the person's own name (parties: you)",
  read: (ctx) => { const person = you(ctx); return person ? partyName(person) || null : null; },
  missing: { what: "your name", addAt: "parties" }, blankWhen,
});

/** The person's street address and phone, on one line. Only a whole address: a city alone would read as the full address. */
export const ownAddressPhoneBox: BoxEntry = {
  kind: "fill", fact: "the person's own street address and phone (parties: you)",
  read: (ctx) => { const person = you(ctx); if (!person || !(person.details.street ?? "").trim()) return null; return [addressLine(person), (person.details.phone ?? "").trim()].filter(Boolean).join(", "); },
  missing: { what: "your street address", addAt: "parties" }, blankWhen: signerBlank,
};

/** The person's name, then their address and phone, in one box of several lines ("Name, address and phone number of …"). */
export const ownNameAddressPhoneBox: BoxEntry = {
  kind: "fill", fact: "the person's own name, street address and phone (parties: you)",
  read: (ctx) => { const person = you(ctx); const name = person ? partyName(person) : ""; if (!person || !name || !(person.details.street ?? "").trim()) return null; return [name, [addressLine(person), (person.details.phone ?? "").trim()].filter(Boolean).join(", ")].join("\n"); },
  missing: { what: "your name and street address", addAt: "parties" }, blankWhen: signerBlank,
};
