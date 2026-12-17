/**
 * FORM 14D, TERMS OF SETTLEMENT (Small Claims Court, RSCC-14D-E 2014/01): every box of the official PDF and the fact that
 * fills it (Lane B, 11 Dec 2026; the same method as Form 14A). The box names are the PDF's own XFA-style paths (the file
 * holds no XFA): docs/sources/forms/rscc-14d-e.pdf, read with pdf.js; test:form-maps checks every one has an entry here.
 *
 * The parties sign it together, each before a witness. Filled once the case record holds the person's side: the court
 * office and the plaintiffs and defendants by name. Who pays whom, the sum and the terms of payment are what the parties
 * agreed, which the record does not hold: blank, with the fact they need (docs/forms/facts-needed.md), never taken from
 * the story or the amount claimed. The four signature blocks (a party and a witness each) are filled in by hand when the
 * parties sign: which block is whose is theirs to choose.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { withSections } from "./boxSections";

const P = "form1[0].page1[0].body[0].";
const AGREED = "what the parties agreed: who pays, to whom, the sum, and the terms of payment (start date, frequency, amount and duration)";

const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };
const block = (path: string, suffix: "" | "1") => [`${path}day${suffix}[0]`, `${path}preprYear${suffix}[0]`, `${path}sigParty${suffix}[0]`, `${path}partyName${suffix}[0]`, `${path}sigWitness${suffix}[0]`, `${path}witnessName${suffix}[0]`];
const SIGN = `${P}page2[0].#subform[2].`;
const blocks = [...block(`${SIGN}partySig[0].`, ""), ...block(`${SIGN}partySig[0].party2[0].`, "1"), ...block(`${SIGN}partySig2[0].`, ""), ...block(`${SIGN}partySig2[0].party2[0].`, "1")];

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].page2[0].titl[0].ti[0].claimNumber[0]": "PAGE 2",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].day[0]": "(Signature of party) (line 1 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].preprYear[0]": "(Signature of party) (line 1 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].party2[0].day1[0]": "(Signature of party) (line 3 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].party2[0].preprYear1[0]": "(Signature of party) (line 3 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].day[0]": "(Signature of party) (line 2 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].preprYear[0]": "(Signature of party) (line 2 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].party2[0].day1[0]": "(Signature of party) (line 4 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].party2[0].preprYear1[0]": "(Signature of party) (line 4 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].sigWitness[0]": "(Signature of party) (line 1 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].party2[0].sigParty1[0]": "(Signature of party) (line 3 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].party2[0].sigWitness1[0]": "(Signature of party) (line 3 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].sigParty[0]": "(Signature of party) (line 2 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].sigWitness[0]": "(Signature of party) (line 2 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].party2[0].sigParty1[0]": "(Signature of party) (line 4 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].party2[0].sigWitness1[0]": "(Signature of party) (line 4 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].witnessName[0]": "(Signature of party) (line 1 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].party2[0].partyName1[0]": "(Signature of party) (line 3 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig[0].party2[0].witnessName1[0]": "(Signature of party) (line 3 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].partyName[0]": "(Signature of party) (line 2 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].witnessName[0]": "(Signature of party) (line 2 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].party2[0].partyName1[0]": "(Signature of party) (line 4 of 4)",
  "form1[0].page1[0].body[0].page2[0].#subform[2].partySig2[0].party2[0].witnessName1[0]": "(Signature of party) (line 4 of 4)",
};

export const FORM_14D: FormMapDefinition = {
  id: "small-claims/14D",
  court: "small-claims",
  number: "14D",
  title: "Terms of Settlement",
  pdf: {
    file: "docs/sources/forms/rscc-14d-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/14d/rscc-14d-e.pdf",
    sha256: "fb18bca864ab4e42c0c857591e693b98bdf9d1cb42b30cddf4cc95649b3400c1",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court and the parties
    ...each([`${P}sub[0].claimNumber[0]`, `${P}page2[0].titl[0].ti[0].claimNumber[0]`], claimNumberBox()),
    [`${P}sub[0].addr[0].smallClaims[0]`]: courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes(`${P}sub[0].addr[0].address[0].address1[0]`, `${P}sub[0].addr[0].phoneNumber[0]`, FORM_BOX_WHY.courtOfficeNotHeld),
    [`${P}#subform[2].plaintiff[0]`]: { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    [`${P}#subform[2].defendants[0]`]: { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- "1. (Name of party(ies)) shall pay to (Name of party(ies)) the sum of $ as follows …"
    ...each([`${P}#subform[2].partyName1[0]`, `${P}#subform[2].partyName2[0]`, `${P}#subform[2].amt[0]`, `${P}#subform[2].Lines1[0].Reason[0]`], blank(FORM_BOX_WHY.fillByHand, AGREED)),

    // ---- Page 2: each party signs before a witness, on the day
    ...each(blocks.filter((box) => /\.(day1?|preprYear1?)\[0\]$/.test(box)), blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each(blocks.filter((box) => /\.(sigParty1?|sigWitness1?)\[0\]$/.test(box)), blank(FORM_BOX_WHY.signedByHand)),
    ...each(blocks.filter((box) => /\.(partyName1?|witnessName1?)\[0\]$/.test(box)), blank(FORM_BOX_WHY.fillByHand)),
  }),
};
