/**
 * FORM 14A, OFFER TO SETTLE (Small Claims Court, RSCC-14A-E 2014/01): every box of the official PDF and the fact that
 * fills it (Lane B, 11 Dec 2026; the same method as Forms 9B and 13A). The box names are the PDF's own XFA-style paths
 * (the file holds no XFA): docs/sources/forms/rscc-14a-e.pdf, read with pdf.js; test:form-maps checks every one has an
 * entry here. The heading and the foot are shared with 14B and 14C (offerBoxes.ts).
 *
 * Either side may make an offer. The record fills the court office, the parties, the person's name, which side they are
 * on, and their name, address and phone at the foot. Whom the offer is made to, its terms and how long it is open are
 * the person's own decisions: those boxes are blank, with the fact they need (docs/forms/facts-needed.md). The terms are
 * never taken from the story.
 *
 * Pure. States no law.
 */
import type { FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { OFFER_P, offerFootBoxes, offerHeadingBoxes } from "./offerBoxes";
import { withSections } from "./boxSections";

const P = OFFER_P;
const TO_WHOM = "the party or parties the offer is made to";
const TERMS = "the terms of the offer, in numbered paragraphs, in the person's own words (their decision: never taken from the story)";
const UNTIL = "the date until which the offer is open for acceptance, if the person sets one";

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].#subform[2].#subform[3].nameOfsmallclaims[0]": "1. In this action, I am the",
  "form1[0].page1[0].body[0].#subform[2].pag2[0].#subform[0].claimNumber[0]": "PAGE 2",
  "form1[0].page1[0].body[0].#subform[2].#subform[4].requestingParty[0]": "2. I offer to settle this action against",
  "form1[0].page1[0].body[0].#subform[2].pag2[0].line[0].Lines[0].Reason[0]": "PAGE 2",
  "form1[0].page1[0].body[0].#subform[2].pag2[0].date[0].year[0]": "3. This offer to settle is available for acceptance until",
  "form1[0].page1[0].body[0].#subform[2].pag2[0].#subform[4].year[0]": "(Signature of party or representative making offer)",
};

export const FORM_14A: FormMapDefinition = {
  id: "small-claims/14A",
  court: "small-claims",
  number: "14A",
  title: "Offer to Settle",
  pdf: {
    file: "docs/sources/forms/rscc-14a-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/14a/rscc-14a-e.pdf",
    sha256: "7e19bf574952fdc1c06bb6cfe55b03881cc9c4c9a128dc59d8f942737b6fe86d",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court, the parties, "My name is", "I am the"
    ...offerHeadingBoxes("motion3[0]"),
    [`${P}#subform[2].pag2[0].#subform[0].claimNumber[0]`]: claimNumberBox(),

    // ---- "2. I offer to settle this action against (Name of party(ies)) on the following terms" (pages 1 and 2)
    [`${P}#subform[2].#subform[4].requestingParty[0]`]: blank(FORM_BOX_WHY.fillByHand, TO_WHOM),
    ...each([`${P}#subform[2].#subform[4].Lines[0].Reason[0]`, `${P}#subform[2].pag2[0].line[0].Lines[0].Reason[0]`], blank(FORM_BOX_WHY.fillByHand, TERMS)),

    // ---- Page 2: "3. This offer to settle is available for acceptance until ___, 20__."
    ...each([`${P}#subform[2].pag2[0].date[0].TextField1[0]`, `${P}#subform[2].pag2[0].date[0].year[0]`], blank(FORM_BOX_WHY.fillByHandIfItApplies, UNTIL)),

    // ---- Page 2: the date, the signature, and the name, address and phone number of the person making the offer
    ...offerFootBoxes("#subform[4]."),
  }),
};
