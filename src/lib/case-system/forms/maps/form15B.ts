/**
 * FORM 15B, AFFIDAVIT (Small Claims Court, Jan. 1, 2021): every box of the official PDF and the fact that fills it (Lane B,
 * 10 Dec 2026; the same method as Form 8A). The box names are the PDF's own (docs/sources/forms/scr-15b-jan21-en-fil.pdf,
 * read with pdf.js; test:form-maps checks every one has an entry here).
 *
 * What the record holds fills the title of the proceeding only: the plaintiffs and the defendants by name, by side
 * (empty while the side is not known), and the court office. The rest is the affidavit itself: who swears it, why it is
 * filed, and the facts. An affidavit is sworn evidence, so none of it is filled from the story; the person writes it
 * from what they know and swears or affirms it before a commissioner. Each of those boxes is blank, with the fact it
 * would need.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { juratSections, withSections } from "./boxSections";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";

const DEPONENT = "who swears or affirms the affidavit: their full name and the municipality and province they live in";
const WHY = "why the affidavit is being filed with the court, in the person's own words";
const FACTS = "the facts the person swears or affirms, in numbered paragraphs, in their own words (sworn evidence: never filled from the story)";

const claimNumber = claimNumberBox();
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };

/**
 * Each box's section, where the PDF tells boxes apart only by a number in their names (site owner, 18 Dec 2026, C1: "give
 * vague ones their section"; maps/boxSections.ts): the words printed by the box on its page of the official PDF.
 * test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = juratSections({
  inPerson: ["city, town, etc", "Name of city, town, etc", "County, Regional Municipality, etc", "Name of County, Regional Municipality, etc", "Date", "Signature of Commissioner (or as may be)", "Signature of Deponent"],
  sameTown: ["deponent’s name", "city, town, etc 2", "Name of city, town, etc 2", "County, Regional Municipality, etc 2", "Name of County, Regional Municipality, etc 2", "Date 2", "Signature of Commissioner (or as may be) 2", "Signature of Deponent 2"],
  notSameTown: ["Deponent’s name 2", "City, town, etc 3", "Name of city, town, etc 3", "County, Regional Municipality, etc 3", "Name of County, Regional Municipality, etc 3", "Date 3", "Signature of Commissioner (or as may be) 3", "Signature of Deponent 3"],
  beforeMe: ["city, town, etc 4", "Name of city, town, etc 4", "County, Regional Municipality, etc 4", "Name of County, Regional Municipality, etc 4"],
});

export const FORM_15B: FormMapDefinition = {
  id: "small-claims/15B",
  court: "small-claims",
  number: "15B",
  title: "Affidavit",
  pdf: {
    file: "docs/sources/forms/scr-15b-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/15b/scr-15b-jan21-en-fil.pdf",
    sha256: "76326bbc3a9732bb1900cfc604f0e1b0a5604960732c408819badecfe9436c68",
    fetched: "2026-12-10",
  },
  boxes: withSections(SECTIONS, {
    // ---- Page 1: the court and the parties (filled from the record)
    ...each(["Claim Number, page 1", "Claim Number, page 2", "Claim Number, page 3"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes("Small Claims Court Address", "Small Claims Court Phone number", FORM_BOX_WHY.courtOfficeNotHeld),
    "Plaintiff(s)/Creditor(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)/Debtor(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- Pages 1 and 2: who swears it, why, and the facts (sworn evidence: the person's own)
    ...each(["Full name", "Municipality & province", "deponent’s name", "Deponent’s name 2"], blank(FORM_BOX_WHY.fillByHand, DEPONENT)),
    "Specify why the affidavit is being filed with the court": blank(FORM_BOX_WHY.fillByHand, WHY),
    ...each(["Set out the facts in numbered paragraphs", "Set out the facts in numbered paragraphs (continued)"], blank(FORM_BOX_WHY.fillByHand, FACTS)),

    // ---- Pages 2 and 3: the swearing or affirming (three alternative blocks), completed when it is sworn
    ...each([
      "in person", "by video conference",
      "city, town, etc", "Name of city, town, etc", "County, Regional Municipality, etc", "Name of County, Regional Municipality, etc", "Date",
      "city, town, etc 2", "Name of city, town, etc 2", "County, Regional Municipality, etc 2", "Name of County, Regional Municipality, etc 2", "Date 2",
      "City, town, etc 3", "Name of city, town, etc 3", "County, Regional Municipality, etc 3", "Name of County, Regional Municipality, etc 3",
      "city, town, etc 4", "Name of city, town, etc 4", "County, Regional Municipality, etc 4", "Name of County, Regional Municipality, etc 4", "Date 3",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each([
      "Signature of Commissioner (or as may be)", "Signature of Deponent", "Signature of Commissioner (or as may be) 2", "Signature of Deponent 2",
      "Signature of Commissioner (or as may be) 3", "Signature of Deponent 3",
    ], blank(FORM_BOX_WHY.signedByHand)),
  }),
};
