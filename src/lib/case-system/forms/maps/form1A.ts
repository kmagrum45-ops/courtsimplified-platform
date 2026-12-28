/**
 * FORM 1A, ADDITIONAL PARTIES (Small Claims Court, Jan. 1, 2021): every party after the first on each side, each its own
 * entry, three to a copy (site owner, 14 Nov 2026, rule 2: a second defendant is never merged into another party's
 * name). The box names are the PDF's own (docs/sources/forms/scr-1a-jan21-en-fil.pdf; test:form-maps checks them all).
 *
 * Pure. States no law.
 */
import { fillForm, type AdditionalParty, type BoxEntry, type FormContext, type FormMapDefinition } from "../formMap";
import type { Party } from "../../parties/parties";
import { partyBoxes } from "../partyBoxes";
import { claimNumberBox } from "../mapHelpers";
import { withSections } from "./boxSections";

export const ENTRIES_PER_1A = 3;

/** Every party after the first on each side, in order (plaintiffs, then defendants), with its number on its side. */
export function additionalParties(plaintiffs: readonly Party[], defendants: readonly Party[]): AdditionalParty[] {
  return [
    ...plaintiffs.slice(1).map((party, index) => ({ party, side: "plaintiff" as const, number: index + 2 })),
    ...defendants.slice(1).map((party, index) => ({ party, side: "defendant" as const, number: index + 2 })),
  ];
}

/** The copies of Form 1A a case needs: three parties to each (none when each side has one party). */
export function form1ACopies(additional: readonly AdditionalParty[]): AdditionalParty[][] {
  const copies: AdditionalParty[][] = [];
  for (let at = 0; at < additional.length; at += ENTRIES_PER_1A) copies.push(additional.slice(at, at + ENTRIES_PER_1A));
  return copies;
}

/** The ticks on a form's first page that send the parties after the first to Form 1A (Forms 7A, 9A, 10A, 11B, 11.2A, 15A). */
export const FORM_1A_TICKS: readonly string[] = ["Additional plaintiff(s) listed on attached Form 1A", "Additional defendant(s) listed on attached Form 1A"];

/**
 * THE FORM 1A COPIES A FORM COMES WITH (the owner's batch of 28 Dec 2026, item 7; the owner's item 3 of 11 Dec 2026:
 * Forms 9A, 15A and 11.2A ticked the box and offered no Form 1A). Exactly when the form's own map ticks one of
 * FORM_1A_TICKS for this case, so the offer and the tick never disagree; none with one party on each side, and none
 * where the tick is left for the person to fill by hand (Form 10A, site owner, 26 Nov and 11 Dec 2026).
 */
export function form1AFor(map: FormMapDefinition, ctx: FormContext): AdditionalParty[][] {
  if (map.id === FORM_1A_ID) return [];
  const ticked = fillForm(map, ctx).some((result) => FORM_1A_TICKS.includes(result.box) && result.state === "filled" && result.value === true);
  return ticked ? form1ACopies(additionalParties(ctx.plaintiffs, ctx.defendants)) : [];
}

const FORM_1A_ID = "small-claims/1A";

function entry(index: number, names: { rep: { street: string; postal: string; email: string; phone: string } }): Record<string, BoxEntry> {
  const n = index + 1;
  const at = (ctx: FormContext) => ctx.additional?.[index];
  const whoOf = `the party in entry ${n}`;
  const boxes: Record<string, BoxEntry> = {
    [`Plaintiff ${n}`]: { kind: "fill", fact: `additional[${index}].side`, read: (ctx) => (at(ctx) ? at(ctx)!.side === "plaintiff" : false), missing: { what: "", addAt: "parties" } },
    [`Defendant ${n}`]: { kind: "fill", fact: `additional[${index}].side`, read: (ctx) => (at(ctx) ? at(ctx)!.side === "defendant" : false), missing: { what: "", addAt: "parties" } },
    [`Plaintiff number ${n}`]: { kind: "fill", fact: `additional[${index}].number`, read: (ctx) => (at(ctx)?.side === "plaintiff" ? String(at(ctx)!.number) : ""), missing: { what: "", addAt: "parties" }, optional: true },
    [`Defendant number ${n}`]: { kind: "fill", fact: `additional[${index}].number`, read: (ctx) => (at(ctx)?.side === "defendant" ? String(at(ctx)!.number) : ""), missing: { what: "", addAt: "parties" }, optional: true },
    ...Object.fromEntries(Object.entries(partyBoxes({
      lastOrCompany: `Last name or name of company ${n}`, first: `First name ${n}`, second: `Second name ${n}`, alsoKnownAs: `Also known as ${n}`,
      street: `Address (street number, apartment, unit) ${n}`, city: `City/Town ${n}`, province: `Province ${n}`, phone: `Phone number ${n}`, postalCode: `Postal code ${n}`, email: `Email address ${n}`,
      repName: `Representative ${n}`, repLso: `Representative's Law Society of Ontario number ${n}`, repStreet: names.rep.street, repCity: `Representative's City/Town ${n}`, repProvince: `Representative's Province ${n}`, repPhone: names.rep.phone, repPostalCode: names.rep.postal, repEmail: names.rep.email,
    }, (ctx) => at(ctx)?.party, `additional[${index}]`, whoOf, false)).map(([box, value]) => {
      // An entry with no party on this copy is left empty, not "missing".
      if (value.kind !== "fill") return [box, value];
      const read = value.read;
      return [box, { ...value, read: (ctx: FormContext) => (at(ctx) ? read(ctx) : ""), blankWhen: (ctx: FormContext) => (at(ctx) ? value.blankWhen?.(ctx) ?? null : "No party in this entry.") }];
    })),
  };
  // The three blocks are printed alike under the form's title, so each box's section is the title and its block's place
  // (site owner, 16 Dec 2026: "(line 1 of 3)"; maps/boxSections.ts).
  return withSections(Object.fromEntries(Object.keys(boxes).map((box) => [box, `Additional Parties (line ${n} of ${ENTRIES_PER_1A})`])), boxes);
}

export const FORM_1A: FormMapDefinition = {
  id: FORM_1A_ID,
  court: "small-claims",
  number: "1A",
  title: "Additional Parties",
  pdf: {
    file: "docs/sources/forms/scr-1a-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/01a/scr-1a-jan21-en-fil.pdf",
    sha256: "a1c9688900ec8b19fc675b9ff6485ee04aba84df47ad5ab80822a0d9ea107501",
    fetched: "2026-11-14",
  },
  boxes: {
    "Claim Number": claimNumberBox("For the court office."),
    ...entry(0, { rep: { street: "Representative's Address, (street number, apartment, unit) 1", postal: "Representative's Postal code 1", email: "Representative's Email address 1", phone: "Representative's phone number 1" } }),
    ...entry(1, { rep: { street: "Representative's Address (street number, apartment number, unit) 2", postal: "Representative's postal code 2", email: "Representative's email address 2", phone: "Representative's phone number 2" } }),
    ...entry(2, { rep: { street: "Representative's Address (street number, apartment, unit) 3", postal: "Representative's postal code 3", email: "Representative's email address 3", phone: "Representative's phone number 3" } }),
  },
};
