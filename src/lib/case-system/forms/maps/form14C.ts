/**
 * FORM 14C, NOTICE OF WITHDRAWAL OF OFFER TO SETTLE (Small Claims Court, RSCC-14C-E 2014/01): every box of the official
 * PDF and the fact that fills it (Lane B, 11 Dec 2026; the same method as Form 14A). The box names are the PDF's own
 * XFA-style paths (the file holds no XFA): docs/sources/forms/rscc-14c-e.pdf, read with pdf.js; test:form-maps checks
 * every one has an entry here. The heading and the foot are shared with 14A and 14B (offerBoxes.ts).
 *
 * The record fills the court office, the parties, the person's name, their side, and their name, address and phone at
 * the foot. To whom the offer was made and its date are the person's own offer, which the record does not hold: those
 * boxes are blank, with the fact they need (docs/forms/facts-needed.md).
 *
 * Pure. States no law.
 */
import type { FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { OFFER_P, offerFootBoxes, offerHeadingBoxes } from "./offerBoxes";
import { withSections } from "./boxSections";

const P = OFFER_P;
const OFFER = "the offer being withdrawn: to whom it was made and its date (from the person's own offer to settle)";

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].#subform[2].#subform[3].nameOfsmallclaims[0]": "1. In this action, I am the",
  "form1[0].page1[0].body[0].#subform[2].#subform[4].requestingParty[0]": "2. I withdraw the offer to settle provided to",
  "form1[0].page1[0].body[0].#subform[2].#subform[4].date[0].year[0]": "2. I withdraw the offer to settle provided to",
  "form1[0].page1[0].body[0].#subform[2].pag2[0].#subform[1].year[0]": "(Signature of party or representative withdrawing offer)",
};

export const FORM_14C: FormMapDefinition = {
  id: "small-claims/14C",
  court: "small-claims",
  number: "14C",
  title: "Notice of Withdrawal of Offer to Settle",
  pdf: {
    file: "docs/sources/forms/rscc-14c-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/14c/rscc-14c-e.pdf",
    sha256: "1a2c5c7a7660e797b5f9ed6aea1e571559fd6f5e1a35a1384df88150acd72afc",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    ...offerHeadingBoxes("motion1[0]"),
    // "2. I withdraw the offer to settle provided to (Name of party(ies)) dated ___, 20__, which has not been accepted."
    ...each([
      `${P}#subform[2].#subform[4].requestingParty[0]`,
      `${P}#subform[2].#subform[4].date[0].TextField1[0]`, `${P}#subform[2].#subform[4].date[0].year[0]`,
    ], blank(FORM_BOX_WHY.fillByHand, OFFER)),
    ...offerFootBoxes("#subform[1]."),
  }),
};
