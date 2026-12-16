/**
 * FAMILY LAW RULES FORM 29E, DISPUTE (PAYOR) (FLR 29E, Sept. 1, 2005): every box of the official PDF and the fact that
 * fills it (Lane B, 12 Dec 2026). Box names are the PDF's own (docs/sources/forms/flr-29e-e.pdf, an XFA form whose boxes
 * are named by their place, "form1[0].page1[0]…"; what each holds was read from the printed page beside it, not from the
 * name; test:form-maps checks every box has an entry here).
 *
 * Served and filed by a payor within 10 days after being served with a notice of garnishment or a statutory declaration of
 * indexed support (r. 29 (16)); its paragraph 1 reads "I am the payor in this garnishment case", so the payor is the person.
 * Filled from the record:
 *   - the payor: the person's own side, names and then address, phone and email (maps/familyPartyBlock.ts, two lines a
 *     side as on Form 10A), and its lawyer if given;
 *   - the recipient: the other side, the same way;
 *   - "My name is" and "I live in (municipality & province)", the person's own, as on Form 13.1.
 * Everything else is blank, each with its reason:
 *   - the garnishee and its lawyer (the case record does not hold them);
 *   - whether the person swears or affirms;
 *   - what is disputed and its date, and the reasons (sworn evidence: the person's own words);
 *   - the request for a garnishment hearing (the person's choice);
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

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the notice of garnishment)";
const FILE_NUMBER = "the court file number on the notice of garnishment";
const GARNISHEE = "the garnishee's full legal name and address for service, and its lawyer";
const DISPUTE = "whether the person disputes the notice of garnishment or the statutory declaration of indexed support, its date, and the reasons, in numbered paragraphs (sworn evidence: never filled from the story)";
const HEARING = "whether the person asks for a garnishment hearing in which the court can rule on the dispute";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromOrder, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromOrder, COURT_OFFICE);
const dispute = blank(FORM_BOX_WHY.swornByHand, DISPUTE);

/** "I live in (municipality & province)": the person's own, as on Form 13.1. */
const livesIn: BoxEntry = {
  kind: "fill", fact: "you: city, province (\"I live in\")",
  read: (ctx) => municipalityAndProvince(you(ctx)), missing: { what: "your city or town and province", addAt: "parties" },
};

const B1 = "form1[0].page1[0].body[0]";
const B2 = "form1[0].page2[0].body[0]";
// The payor is the person (paragraph 1); the recipient is the other side.
const payor = (ctx: FormContext) => ctx.yours;
const recipient = (ctx: FormContext) => ctx.others;

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page2[0].header[0].courtFileNumber[0]": "(page 2)",
  "form1[0].page1[0].body[0].#subform[5].sworn[0]": "that the following is true",
  "form1[0].page1[0].body[0].#subform[9].date[0]": "2. I dispute",
  "form1[0].page2[0].body[0].#subform[0].specify[0]": "(page 2)",
  "form1[0].page2[0].body[0].#subform[4].left[0].#subform[0].commissioner[0]": "before me at",
  "form1[0].page2[0].body[0].#subform[4].left[0].#subform[2].date[0]": "before me at",
  "form1[0].page2[0].body[0].#subform[4].left[0].#subform[2].commissioner[2]": "Commissioner for taking affidavits",
  "form1[0].page2[0].body[0].#subform[4].right[0].#subform[0].commissioner[0]": "Signature",
};

export const FAMILY_FORM_29E: FormMapDefinition = {
  id: "family/29E",
  court: "family",
  number: "29E",
  title: "Dispute (Payor)",
  pdf: {
    file: "docs/sources/forms/flr-29e-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/29e/flr-29e-e.pdf",
    sha256: "209474be4a16ca69c8fb67ab5d5987ab6fea7feefc54660bd838d67d9e8936c9",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    ...each(["form1[0].page1[0].header[0].rigth[0].courtFileNumber[0]", "form1[0].page2[0].header[0].courtFileNumber[0]"], fileNumber),
    ...each(["form1[0].page1[0].header[0].middle[0].nameOfCourt[0]", "form1[0].page1[0].header[0].middle[0].courtOfficeAddress[0]"], court),

    // ---- Page 1: the recipient (the other side), the payor (the person) and the garnishee: names, then the rest
    ...familyPartyBlock({
      party: [`${B1}.recipient[0].persons[0].person1[0]`, `${B1}.recipient[0].persons[0].person2[0]`],
      lawyer: [`${B1}.recipient[0].lawyers[0].laywer1[0]`, `${B1}.recipient[0].lawyers[0].laywer2[0]`],
    }, recipient, "the other side (the recipient)", "the recipient"),
    ...familyPartyBlock({
      party: [`${B1}.payor[0].persons[0].person1[0]`, `${B1}.payor[0].persons[0].person2[0]`],
      lawyer: [`${B1}.payor[0].lawyers[0].laywer1[0]`, `${B1}.payor[0].lawyers[0].laywer2[0]`],
    }, payor, "your side (the payor)", "the payor"),
    ...each([
      `${B1}.garnishee[0].persons[0].person1[0]`, `${B1}.garnishee[0].persons[0].person2[0]`,
      `${B1}.garnishee[0].lawyers[0].laywer1[0]`, `${B1}.garnishee[0].lawyers[0].laywer2[0]`,
    ], blank(FORM_BOX_WHY.fillByHand, GARNISHEE)),

    // ---- "My name is", "I live in" (the person's own), "and I swear/affirm"
    [`${B1}.#subform[3].name[0]`]: ownNameBox(() => null),
    [`${B1}.#subform[4].munProvince[0]`]: livesIn,
    [`${B1}.#subform[5].sworn[0]`]: blank(FORM_BOX_WHY.swearOrAffirmByHand),

    // ---- Paragraph 2: "I dispute ☐ the notice of garnishment issued on ☐ the statutory declaration of indexed support made
    // on (date), for the following reason(s)", the reasons running on to page 2
    ...each([
      `${B1}.#subform[7].chk2[0]`, `${B1}.#subform[8].chk2[1]`, `${B1}.#subform[9].date[0]`, `${B1}.#subform[10].date[1]`,
      `${B2}.#subform[0].specify[0]`,
    ], dispute),

    // ---- Page 2: "NOTICE TO THE CLERK OF THE COURT AND TO ALL PARTIES: I am making a request for a garnishment hearing"
    [`${B2}.#subform[3].chk2[0]`]: blank(FORM_BOX_WHY.fillByHandIfItApplies, HEARING),

    // ---- The swearing or affirming, completed when it is sworn
    [`${B2}.#subform[4].left[0].#subform[0].commissioner[0]`]: blank(FORM_BOX_WHY.swearOrAffirmByHand),
    ...each([
      `${B2}.#subform[4].left[0].#subform[0].commissioner[1]`, `${B2}.#subform[4].left[0].#subform[1].province[0]`,
      `${B2}.#subform[4].left[0].#subform[2].date[0]`, `${B2}.#subform[4].left[0].#subform[2].commissioner[2]`,
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    [`${B2}.#subform[4].right[0].#subform[0].commissioner[0]`]: blank(FORM_BOX_WHY.signedByHand),
  }),
};
