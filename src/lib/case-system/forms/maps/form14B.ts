/**
 * FORM 14B, ACCEPTANCE OF OFFER TO SETTLE (Small Claims Court, RSCC-14B-E 2014/01): every box of the official PDF and the
 * fact that fills it (Lane B, 11 Dec 2026; the same method as Form 14A). The box names are the PDF's own XFA-style paths
 * (the file holds no XFA): docs/sources/forms/rscc-14b-e-0416.pdf, read with pdf.js; test:form-maps checks every one has
 * an entry here. The heading and the foot are shared with 14A and 14C (offerBoxes.ts).
 *
 * The record fills the court office, the parties, the person's name, their side, and their name, address and phone at
 * the foot. Whose offer is accepted and its date come from the offer the person received, which the record does not hold:
 * those boxes are blank, with the fact they need (docs/forms/facts-needed.md).
 *
 * Pure. States no law.
 */
import type { FormMapDefinition } from "../formMap";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { OFFER_P, offerFootBoxes, offerHeadingBoxes } from "./offerBoxes";
import { withSections } from "./boxSections";

const P = OFFER_P;
const OFFER = "the offer being accepted: who made it and its date (from the offer to settle the person received)";

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].#subform[2].#subform[3].nameOfsmallclaims[0]": "1. In this action, I am the",
  "form1[0].page1[0].body[0].#subform[2].#subform[4].requestingParty[0]": "2. I accept the offer to settle from",
  "form1[0].page1[0].body[0].#subform[2].#subform[4].date[0].year[0]": "2. I accept the offer to settle from",
  "form1[0].page1[0].body[0].#subform[2].pag2[0].#subform[1].year[0]": "(Signature of party or representative accepting offer)",
};

export const FORM_14B: FormMapDefinition = {
  id: "small-claims/14B",
  court: "small-claims",
  number: "14B",
  title: "Acceptance of Offer to Settle",
  pdf: {
    file: "docs/sources/forms/rscc-14b-e-0416.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/14b/rscc-14b-e-0416.pdf",
    sha256: "9d15f91714b57a5bcc32debfe0e073c58370d21a5d6cd880403b54bccc860769",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    ...offerHeadingBoxes("motion1[0]"),
    // "2. I accept the offer to settle from (Name of party(ies)) dated ___, 20__."
    ...each([
      `${P}#subform[2].#subform[4].requestingParty[0]`,
      `${P}#subform[2].#subform[4].date[0].TextField1[0]`, `${P}#subform[2].#subform[4].date[0].year[0]`,
    ], blank(FORM_BOX_WHY.fillByHand, OFFER)),
    ...offerFootBoxes("#subform[1]."),
  }),
};
