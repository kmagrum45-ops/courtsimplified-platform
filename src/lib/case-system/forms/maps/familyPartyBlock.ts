/**
 * THE OLDER FAMILY FORMS' PARTY BOX (Lane B, 11 Dec 2026): Forms 10A and 12 (Sept. 1, 2005) give each side one box,
 * "Full legal name & address for service — street & number, municipality, postal code, telephone & fax numbers and
 * e-mail address (if any)", and its lawyer another ("Lawyer's name & address"). Form 10A splits each into two lines. The
 * newer forms (8, 8A, 10, 13, 13.1) have a box for each detail, filled by familyPartyBoxes.ts `familySideBoxes`.
 *
 * Each party is written as its name, then its address, phone and email, each as the case record holds it, never two
 * parties in one name; a side with more than one party lists each, separated by "; ". The box is filled only when every
 * party on the side has its name and its street address (the box asks for an address for service; a side missing one, or
 * holding only a city, would look complete, as signerBoxes.ts says for the Small Claims forms); otherwise it says what is
 * missing and where to add it. The lawyer's box is filled when given, and never
 * counted as missing.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import { addressLine } from "../formContext";
import type { BoxEntry, FormContext } from "../formMap";

const clean = (value: string | undefined) => (value ?? "").trim();
const repAddress = (party: Party) => addressLine({ details: { street: party.details.repStreet, city: party.details.repCity, province: party.details.repProvince, postalCode: party.details.repPostalCode } });

/** The party's name, then each contact detail it has, on one line. */
const contact = (party: Party) => [addressLine(party), clean(party.details.phone), clean(party.details.email)].filter(Boolean).join(", ");
/** The party's lawyer, as given: name, address, phone, email. */
const lawyer = (party: Party) => [clean(party.details.repName), repAddress(party), clean(party.details.repPhone), clean(party.details.repEmail)].filter(Boolean).join(", ");

/** Every party with a name and a street address, or "" (one missing, or a city alone, would look complete). */
function wholeSide(parties: readonly Party[], line: (party: Party) => string): string {
  if (!parties.length || parties.some((party) => !partyName(party) || !clean(party.details.street))) return "";
  return parties.map(line).join("; ");
}

export type PartyBlockNames = { party: string | [string, string]; lawyer: string | [string, string] };

/**
 * The boxes for one side. `party` is one box (Form 12) or two lines (Form 10A: the names, then their addresses); the
 * same for `lawyer`. `who` names the side in the screen's "missing" line ("the applicant").
 */
export function familyPartyBlock(names: PartyBlockNames, pick: (ctx: FormContext) => readonly Party[], factBase: string, who: string): Record<string, BoxEntry> {
  const missing = { what: `${who}'s full legal name and address for service`, addAt: "parties" as const };
  const lawyers = (ctx: FormContext) => pick(ctx).filter((party) => clean(party.details.repName)).map(lawyer);
  const entries: Record<string, BoxEntry> = {};
  if (typeof names.party === "string") {
    entries[names.party] = { kind: "fill", fact: `${factBase}: name, address, phone, email`, read: (ctx) => wholeSide(pick(ctx), (party) => [partyName(party), contact(party)].filter(Boolean).join(", ")), missing };
  } else {
    const [nameLine, addressBox] = names.party;
    entries[nameLine] = { kind: "fill", fact: `${factBase}: full legal name`, read: (ctx) => (pick(ctx).length && pick(ctx).every((party) => partyName(party)) ? pick(ctx).map(partyName).join("; ") : ""), missing: { what: `${who}'s full legal name`, addAt: "parties" } };
    entries[addressBox] = { kind: "fill", fact: `${factBase}: address, phone, email`, read: (ctx) => wholeSide(pick(ctx), (party) => (pick(ctx).length > 1 ? `${partyName(party)}: ${contact(party)}` : contact(party))), missing: { what: `${who}'s address for service`, addAt: "parties" } };
  }
  if (typeof names.lawyer === "string") {
    entries[names.lawyer] = { kind: "fill", fact: `${factBase}: lawyer`, read: (ctx) => lawyers(ctx).join("; "), missing: { what: `${who}'s lawyer`, addAt: "parties" }, optional: true };
  } else {
    const [nameLine, addressBox] = names.lawyer;
    const withLawyer = (ctx: FormContext) => pick(ctx).filter((party) => clean(party.details.repName));
    entries[nameLine] = { kind: "fill", fact: `${factBase}: lawyer's name`, read: (ctx) => withLawyer(ctx).map((party) => clean(party.details.repName)).join("; "), missing: { what: `${who}'s lawyer`, addAt: "parties" }, optional: true };
    entries[addressBox] = { kind: "fill", fact: `${factBase}: lawyer's address, phone, email`, read: (ctx) => withLawyer(ctx).map((party) => [repAddress(party), clean(party.details.repPhone), clean(party.details.repEmail)].filter(Boolean).join(", ")).filter(Boolean).join("; "), missing: { what: `${who}'s lawyer's address`, addAt: "parties" }, optional: true };
  }
  return entries;
}
