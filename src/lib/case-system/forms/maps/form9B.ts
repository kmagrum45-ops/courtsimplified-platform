/**
 * FORM 9B, REQUEST TO CLERK (Small Claims Court, RSCC-9B-E 2014/01): every box of the official PDF and the fact that
 * fills it (Lane B, 11 Dec 2026; the same method as Forms 7A, 8A and 13A). The box names are the PDF's own, which are
 * XFA-style paths (the file holds no XFA): docs/sources/forms/rscc-9b-e.pdf, read with pdf.js; test:form-maps checks every
 * one has an entry here. Which tick box goes with which request was read from each box's position on the page (the box
 * and the printed line share a line), not from the order of the names.
 *
 * Either side files it, so it is filled only once the case record holds the person's side (FormContext.sideKnown): the
 * court office, the plaintiffs and the defendants by name, and the person's own name ("My name is"). A person with a
 * representative recorded fills that name by hand, because whether they or their representative signs is their choice.
 *
 * What the person asks the clerk to do is their own choice, so every request box (and the defendants, amount, dates and
 * legislation it names) is blank, with the fact it would need (docs/forms/facts-needed.md).
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { ownNameBox } from "./signerBoxes";
import { withSections } from "./boxSections";

const REQUEST = "what the person asks the clerk to do: the person's own choice, ticked by hand";
const WHICH_DEFENDANTS = "which defendants the person asks the clerk to note in default (those who did not file a Defence in time)";
const PAYMENT = "the amount paid into court and the order, settlement or offer to settle it is paid under, with its date";
const LEGISLATION = "the statute or regulation, and its section, under which money is paid into court";
const OTHER = "any other request to the clerk, in the person's own words";

const P = "form1[0].page1[0].body[0].";
const claimNumber = claimNumberBox();
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].Page2[0].order[0].claimNumber[0]": "PAGE 2",
  "form1[0].page1[0].body[0].#subform[2].year[0]": "according to an order of the court, dated",
  "form1[0].page1[0].body[0].#subform[2].TextField1[1]": "for a person under disability according to an order or settlement dated",
  "form1[0].page1[0].body[0].#subform[2].year[1]": "for a person under disability according to an order or settlement dated",
  "form1[0].page1[0].body[0].#subform[2].TextField1[2]": "pursuant to the attached written offer to settle, dated",
  "form1[0].page1[0].body[0].#subform[2].year[2]": "pursuant to the attached written offer to settle, dated",
  "form1[0].page1[0].body[0].Page2[0].order[0].video[0]": "(tick box)",
  "form1[0].page1[0].body[0].Page2[0].signature[0].year[0]": "(Signature of party or representative)",
};

/** The person using the site: the party the record marks as them. */

export const FORM_9B: FormMapDefinition = {
  id: "small-claims/9B",
  court: "small-claims",
  number: "9B",
  title: "Request to Clerk",
  pdf: {
    file: "docs/sources/forms/rscc-9b-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/09b/rscc-9b-e.pdf",
    sha256: "32bb3da1a982002cb26ed9fc8b9fa75fa1cbf37430bde3f38c8ec8118aaf21b7",
    fetched: "2026-12-10",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court and the parties
    ...each([`${P}sub[0].ClimeNumber[0].claimNumber[0]`, `${P}Page2[0].order[0].claimNumber[0]`], claimNumber),
    [`${P}sub[0].Address[0].smallClaims[0]`]: courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes(`${P}sub[0].Address[0].address[0].address1[0]`, `${P}sub[0].Address[0].phoneNumber[0]`, FORM_BOX_WHY.courtOfficeNotHeld),
    [`${P}Between[0].plaintiff[0]`]: { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    [`${P}Between[0].defendants[0]`]: { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },
    // "TO THE CLERK OF THE (Name of Small Claims Court location) SMALL CLAIMS COURT"
    [`${P}Between[0].nameOfsmallclaims[0]`]: courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    // "My name is (Name of party/representative)"
    [`${P}Between[0].requestingParty[0]`]: ownNameBox(),

    // ---- Page 1: the requests, one tick box each (positions: note in default; assessment hearing; terms of payment
    // hearing; trial; accept payment into court, then its three grounds and the legislation line)
    ...each([0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => `${P}#subform[2].video[${n}]`), blank(FORM_BOX_WHY.fillByHand, REQUEST)),
    [`${P}#subform[2].requestingParty[0]`]: blank(FORM_BOX_WHY.fillByHandIfItApplies, WHICH_DEFENDANTS),
    ...each([
      `${P}#subform[2].#subform[4].section[0]`,
      `${P}#subform[2].TextField1[0]`, `${P}#subform[2].year[0]`,
      `${P}#subform[2].TextField1[1]`, `${P}#subform[2].year[1]`,
      `${P}#subform[2].TextField1[2]`, `${P}#subform[2].year[2]`,
    ], blank(FORM_BOX_WHY.fillByHandIfItApplies, PAYMENT)),
    [`${P}#subform[2].requestingParty[1]`]: blank(FORM_BOX_WHY.fillByHandIfItApplies, LEGISLATION),

    // ---- Page 2: "Other", the date and the signature
    ...each([`${P}Page2[0].order[0].video[0]`, `${P}Page2[0].order[0].Lines[0].Reason[0]`], blank(FORM_BOX_WHY.fillByHandIfItApplies, OTHER)),
    ...each([`${P}Page2[0].signature[0].Day[0]`, `${P}Page2[0].signature[0].year[0]`], blank(FORM_BOX_WHY.writtenOnTheDay)),
    [`${P}Page2[0].signature[0].sig[0]`]: blank(FORM_BOX_WHY.signedByHand),
  }),
};
