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
 * The witnesses are the witnesses and experts the person added to their case (the parties record's people, parties.ts
 * peopleOf; owner's BIG TEST 1 item 4b, 19 Dec 2026: "fill witness lines from witnesses and experts held in the case"), in
 * the order they entered them: the first five in the form's five rows, the sixth on on a sheet attached after the form,
 * as the form itself says ("Attach a separate sheet in the above format for additional witnesses or other persons.").
 * The name box takes the name alone (an expert's title and organisation do not fit its one 12pt line: story T3's "TEST
 * Alan Ferreira (General Contractor, TEST Ridgeback Contracting Ltd.)"); the title and organisation start the address
 * box. Each line is worded by parties.ts (personName, personAbout, personAddress), as the Form 13A draft's are. A contact
 * person is never a witness. The other people who know about the matters in dispute are held by no role, so their boxes
 * are blank, with the fact they need (docs/forms/facts-needed.md). Nothing is taken from the story: a name in the story
 * is not a decision to call that person as a witness.
 *
 * Pure. States no law.
 */
import { partyName, peopleOf, personAbout, personAddress, personName, type CasePerson, type Party } from "../../parties/parties";
import type { AttachedSection, BoxEntry, FormContext, FormMapDefinition } from "../formMap";
import { addressLine } from "../formContext";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";

const OTHERS = "the other people who know about the matters in dispute: for each, their name, address, phone number and email address";

const claimNumber = claimNumberBox();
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

/** The form's five witness rows. */
const WITNESS_ROWS = 5;

/** The witnesses and experts the person added, in their order (a contact person is never one; a person with no name yet is not listed). */
const witnesses = (ctx: FormContext): CasePerson[] => peopleOf(ctx.file.parties.people, ["witness", "expert"]).filter((person) => personName(person));

/** "Address, phone number and email address": an expert's title and organisation, then the address; only with an address given. */
function addressOf(person: CasePerson): string | null {
  const address = personAddress(person);
  return address ? [personAbout(person), address].filter(Boolean).join(", ") : null;
}

/** Row n's four boxes: the nth person listed, each detail as entered; a detail not entered is "not given", never "Missing". */
function witnessBoxes(n: number): Record<string, BoxEntry> {
  const fact = (detail: string) => `people[${n - 1}] (witness or expert) ${detail}`;
  const nth = (ctx: FormContext): CasePerson | undefined => witnesses(ctx)[n - 1];
  const row = (detail: string, read: (person: CasePerson) => string | null, what: string): BoxEntry => ({
    kind: "fill", fact: fact(detail), optional: true,
    read: (ctx) => { const person = nth(ctx); return person ? read(person) || null : null; },
    missing: { what, addAt: "parties" },
    blankWhen: (ctx) => (nth(ctx) ? null : FORM_BOX_WHY.fillByHand),
  });
  return {
    [`Name of Witness ${n}`]: row("name", personName, "this witness's name"),
    [`Address - Witness ${n}`]: row("address", addressOf, "this witness's address"),
    [`Phone Number - Witness ${n}`]: row("phone", (person) => person.details.phone?.trim() ?? null, "this witness's phone number"),
    [`Email Address - Witness ${n}`]: row("email", (person) => person.details.email?.trim() ?? null, "this witness's email address"),
  };
}

/**
 * The sixth witness on, on the attached sheet "in the above format" (the form's own words): each numbered on from 6, the
 * name, then the address, phone number and email address as entered. Headed with the form's own heading, "(continued)".
 */
const witnessesAttached = (ctx: FormContext): AttachedSection[] => [{
  title: "Form 13A, List of Proposed Witnesses",
  heading: "The following is my list of proposed witnesses in this case (continued)",
  text: witnesses(ctx).slice(WITNESS_ROWS).map((person, i) => {
    const contact = [addressOf(person), person.details.phone?.trim(), person.details.email?.trim()].filter(Boolean).join(", ");
    return [`${WITNESS_ROWS + 1 + i}. ${personName(person)}`, contact].filter(Boolean).join("\n");
  }).join("\n\n"),
}];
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
    ...courtOfficeDetailBoxes("Small Claims Court Address", "Small Claims Court Phone number", FORM_BOX_WHY.courtOfficeNotHeld),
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
  attachments: witnessesAttached,
};
