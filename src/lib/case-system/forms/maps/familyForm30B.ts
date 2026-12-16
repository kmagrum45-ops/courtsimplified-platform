/**
 * FAMILY LAW RULES FORM 30B, DEFAULT DISPUTE (FLR 30B, Sept. 1, 2005): every box of the official PDF and the fact that
 * fills it (Lane B, 12 Dec 2026). Box names are the PDF's own (docs/sources/forms/flr-30b-e.pdf, an XFA form whose boxes
 * are named by their place, "form1[0].page1[0]…"; what each holds was read from the printed page beside it, not from the
 * name: "childrensLawyer[0].Name[0]" is "My name is", "…Municipality[0]" is "I live in", and "nameOfCourt[0]" there and
 * on page 2 is the choice of "swear/affirm"; test:form-maps checks every box has an entry here).
 *
 * Served on the recipient and filed by the payor, with a financial statement (Form 13), within 10 days after being served
 * with a notice of default hearing (r. 30 (3)); its paragraph 1 reads "I am the person named as payor in this case", so
 * the payor is the person. Filled from the record:
 *   - the payor: the person's own side, names and then address, phone and email (maps/familyPartyBlock.ts, two lines a
 *     side as on Form 10A), and its lawyer if given;
 *   - the recipient: the other side, the same way;
 *   - "My name is" and "I live in (municipality & province)", the person's own, as on Form 13.1.
 * Everything else is blank, each with its reason:
 *   - whether the person swears or affirms;
 *   - paragraphs 2 to 5: no missed payments, a different amount owed (and the sum), the amount claimed owed, and the
 *     reasons for not paying (sworn evidence: the person's own words and figures);
 *   - the place, date, commissioner and signature, completed when it is sworn.
 *
 * Pure. States no law.
 */
import type { BoxEntry, FormContext, FormMapDefinition } from "../formMap";
import { municipalityAndProvince } from "../familyPartyBoxes";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { familyPartyBlock } from "./familyPartyBlock";
import { ownNameBox, you } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the notice of default hearing)";
const FILE_NUMBER = "the court file number on the notice of default hearing";
const DISPUTE = "which of paragraphs 2 to 5 apply (no missed payments, a different amount owed and the sum, the amount claimed owed, the reasons for not paying), each with the person's reasons (sworn evidence: never filled from the story)";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromOrder, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromOrder, COURT_OFFICE);
const dispute = blank(FORM_BOX_WHY.swornByHand, DISPUTE);

/** "I live in (municipality & province)": the person's own, as on Form 13.1. */
const livesIn: BoxEntry = {
  kind: "fill", fact: "you: city, province (\"I live in\")",
  read: (ctx) => municipalityAndProvince(you(ctx)), missing: { what: "your city or town and province", addAt: "parties" },
};

const B = "form1[0].page1[0].body[0]";
const P2 = `${B}.Page2[0]`;
// The payor is the person (paragraph 1); the recipient is the other side.
const payor = (ctx: FormContext) => ctx.yours;
const recipient = (ctx: FormContext) => ctx.others;

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].Page2[0].PageHeader[0].courtFileNumber[0]": "page 2",
  "form1[0].page1[0].body[0].childrensLawyer[0].nameOfCourt[0]": "that the following is true",
  "form1[0].page1[0].body[0].Page2[0].BottomSection[0].Section3[0].nameOfCourt[0]": "before me at",
};

export const FAMILY_FORM_30B: FormMapDefinition = {
  id: "family/30B",
  court: "family",
  number: "30B",
  title: "Default Dispute",
  pdf: {
    file: "docs/sources/forms/flr-30b-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/30b/flr-30b-e.pdf",
    sha256: "22fdcd6b5830f1c811d55a20168123879b986a661e2456a20299e193d98472cc",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    ...each([`${B}.courtDetails[0].courtFileNumber[0]`, `${P2}.PageHeader[0].courtFileNumber[0]`], fileNumber),
    ...each([`${B}.courtDetails[0].court[0].nameOfCourt[0]`, `${B}.courtDetails[0].court[0].courtOfficeAddress[0]`], court),

    // ---- Page 1: the recipient (the other side) and the payor (the person): names on the first line, the rest on the second
    ...familyPartyBlock({
      party: [`${B}.applicants[0].Recipient[0].textfield[0]`, `${B}.applicants[0].Recipient[0].textfield[1]`],
      lawyer: [`${B}.applicants[0].Lawyer[0].textfield[0]`, `${B}.applicants[0].Lawyer[0].textfield[1]`],
    }, recipient, "the other side (the recipient)", "the recipient"),
    ...familyPartyBlock({
      party: [`${B}.Payor[0].Payor[0].textfield[0]`, `${B}.Payor[0].Payor[0].textfield[1]`],
      lawyer: [`${B}.Payor[0].PayorLawyer[0].textfield[0]`, `${B}.Payor[0].PayorLawyer[0].textfield[1]`],
    }, payor, "your side (the payor)", "the payor"),

    // ---- "My name is", "I live in" (the person's own), "and I swear/affirm"
    [`${B}.childrensLawyer[0].Name[0]`]: ownNameBox(() => null),
    [`${B}.childrensLawyer[0].Municipality[0]`]: livesIn,
    [`${B}.childrensLawyer[0].nameOfCourt[0]`]: blank(FORM_BOX_WHY.swearOrAffirmByHand),

    // ---- Paragraphs 2 and 3 (page 1), 4 and 5 (page 2): each a tick and the person's reasons; paragraph 3's sum
    ...each([
      `${B}.conditions[0].check[0]`, `${B}.conditions[0].Reasons[0]`,
      `${B}.conditions[0].check[1]`, `${B}.conditions[0].Sum[0]`, `${B}.conditions[0].Reasons[1]`,
      `${P2}.check[0]`, `${P2}.Reasons[0]`, `${P2}.check[1]`, `${P2}.Reasons[1]`,
    ], dispute),

    // ---- The swearing or affirming, completed when it is sworn
    [`${P2}.BottomSection[0].Section3[0].nameOfCourt[0]`]: blank(FORM_BOX_WHY.swearOrAffirmByHand),
    ...each([
      `${P2}.BottomSection[0].Section3[0].Municipality[0]`, `${P2}.BottomSection[0].Section3[0].Province[0]`,
      `${P2}.BottomSection[0].Section3[0].Date[0]`, `${P2}.BottomSection[0].Section3[0].Commissioner[0]`,
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    [`${P2}.BottomSection[0].Signature[0].Signature[0]`]: blank(FORM_BOX_WHY.signedByHand),
  }),
};
