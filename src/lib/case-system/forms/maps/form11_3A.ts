/**
 * FORM 11.3A, NOTICE OF DISCONTINUED CLAIM (Small Claims Court, RSCC-11-3A-E, 2014/01): every box of the official PDF
 * and the fact that fills it (Lane B, 11 Dec 2026; the same method as Forms 7A, 8A and 13A). The PDF's box names are
 * XFA-style ("form1[0].page1[0].body[0]…", with no XFA in the file), so which box is which was read from each box's
 * position beside the printed words, not from its name: the fourth name box of each defendant ("knownas") sits under
 * "Third name", and the name of the party or representative at the foot is a box called "secondName"
 * (docs/sources/forms/rscc-11-3a-e.pdf; test:form-maps checks every one has an entry here).
 *
 * The plaintiff files it. Filled from the record: the court office, the plaintiffs and defendants by name, and at the
 * foot the person's name, address and phone, when they sign themselves (with a representative recorded, by hand).
 *
 * Which defendants the claim is discontinued against is the plaintiff's decision, so the three defendant blocks and the
 * "additional defendant(s)" tick are blank, with the fact they need (docs/forms/facts-needed.md). The date and
 * signature are written on the day.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormContext, FormMapDefinition } from "../formMap";
import { addressLine } from "../formContext";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { signerBlank } from "./offerBoxes";

const P = "form1[0].page1[0].body[0].";
const CLAIM_NUMBER = "the claim number (court file number)";
const WHICH_DEFENDANTS = "which defendants who did not file a defence the claim is discontinued against (the plaintiff's decision): each one's last name or company name, and first, second and third names";

const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };
const you = (ctx: FormContext): Party | undefined => ctx.yours.find((party) => party.you);
const defendantBlock = (n: number) => ["lastName", "firstName", "secondName", "knownas"].map((box) => `${P}pg1[0].defendantList[0].def${n}[0].${box}[0]`);

export const FORM_11_3A: FormMapDefinition = {
  id: "small-claims/11.3A",
  court: "small-claims",
  number: "11.3A",
  title: "Notice of Discontinued Claim",
  pdf: {
    file: "docs/sources/forms/rscc-11-3a-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/11_3a/rscc-11-3a-e.pdf",
    sha256: "77b17351bd30469958615cc3da8a61102e152145236802fe1574a421ff926a66",
    fetched: "2026-12-11",
  },
  boxes: {
    // ---- The court and the parties
    [`${P}sub[0].ClimeNumber[0].claimNumber[0]`]: blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER),
    [`${P}sub[0].Address[0].smallClaims[0]`]: courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each([`${P}sub[0].Address[0].addr[0].adress2[0]`, `${P}sub[0].Address[0].phoneNumber[0]`], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    [`${P}pg1[0].plaintiff[0]`]: { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    [`${P}pg1[0].defendants[0]`]: { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- "TAKE NOTICE that the plaintiff discontinues the claim against the following defendant(s)": the plaintiff's choice
    ...each([...defendantBlock(1), ...defendantBlock(2), ...defendantBlock(3), `${P}pg1[0].ck4[0]`], blank(FORM_BOX_WHY.fillByHand, WHICH_DEFENDANTS)),

    // ---- The foot: the date, the signature, and the name, address and phone of the party (or by hand, a representative)
    ...each([`${P}pg1[0].Day[0]`, `${P}pg1[0].year[0]`], blank(FORM_BOX_WHY.writtenOnTheDay)),
    [`${P}pg1[0].sig1[0]`]: blank(FORM_BOX_WHY.signedByHand),
    [`${P}pg1[0].secondName[0]`]: {
      kind: "fill", fact: "the person's own name (parties: you)",
      read: (ctx) => { const person = you(ctx); return person ? partyName(person) || null : null; },
      missing: { what: "your name", addAt: "parties" }, blankWhen: signerBlank,
    },
    [`${P}pg1[0].addr[0].addrlines[0]`]: {
      kind: "fill", fact: "the person's own street address and phone (parties: you)",
      // Only a whole address: a city alone would read as the person's full address on the form (as on Form 13A).
      read: (ctx) => { const person = you(ctx); if (!person || !(person.details.street ?? "").trim()) return null; return [addressLine(person), (person.details.phone ?? "").trim()].filter(Boolean).join(", "); },
      missing: { what: "your street address", addAt: "parties" }, blankWhen: signerBlank,
    },
  },
};
