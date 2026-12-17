/**
 * FAMILY LAW RULES FORM 6, ACKNOWLEDGEMENT OF SERVICE (FLR-6-E, 2005/09; version date Sept. 1, 2005, effective May 1,
 * 2006): every box of the official PDF and the fact that fills it (Lane B, 12 Dec 2026). Box names are the PDF's own
 * (docs/sources/forms/flr_06-e.pdf, an XFA form whose boxes are named by their place, "form1[0].page1[0]…"; what each
 * holds was read from the printed words beside it; test:form-maps checks every box has an entry here).
 *
 * Form 6 is the prepaid return postcard mailed with a document served by mail (r. 6 (3) (c)): the person served fills
 * in and signs the front and mails it back, and the sender files the signed card in the continuing record. The step
 * family:applicant:application-filed-not-served lists it. Filled from the record:
 *   - "To", on the back: the sender, the person themselves, whose name and address the card comes back to.
 * Everything else is blank, each with its reason:
 *   - the court file number and the court office (not held in the record yet);
 *   - "My name is", "may be served at", the documents received and their dates, "From", the signature and its date:
 *     all written by the person served, about themselves, and never filled for them.
 *
 * Pure. States no law.
 */
import type { FormMapDefinition } from "../formMap";
import { partyName } from "../../parties/parties";
import { addressLine } from "../formContext";
import { blank, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { signerBlank, you } from "./signerBoxes";
import { withSections } from "./boxSections";

const COURT_OFFICE = "the Family court office the case is filed at (its name and address, as on the application)";
const FILE_NUMBER = "the court file number on the application";
const SERVED_PERSON = "the person served: their full legal name and the address where court documents may be mailed to them";
const DOCUMENTS = "the documents mailed with the card and their dates, ticked and dated by the person served";

const fileNumber = blank(FORM_BOX_WHY.fileNumberFromApplication, FILE_NUMBER);
const court = blank(FORM_BOX_WHY.courtOfficeFromApplication, COURT_OFFICE);
const byServedPerson = blank(FORM_BOX_WHY.byServedPerson, SERVED_PERSON);
const documents = blank(FORM_BOX_WHY.ticksByServedPerson, DOCUMENTS);
const signed = blank(FORM_BOX_WHY.signedByServedPerson);

const P1 = "form1[0].page1[0].body[0]";
const P2 = "form1[0].page2[0].body[0].objects[0]";

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].#subform[16].chk2[0]": "(tick box)",
  "form1[0].page1[0].body[0].#subform[16].chk2[2]": "(tick box)",
  "form1[0].page1[0].body[0].#subform[16].chk2[4]": "(tick box)",
  "form1[0].page1[0].body[0].#subform[16].chk2[5]": "(tick box)",
  "form1[0].page1[0].body[0].#subform[16].chk2[6]": "(tick box)",
  "form1[0].page1[0].body[0].#subform[25].chk2[7]": "(tick box)",
  "form1[0].page1[0].body[0].#subform[25].chk2[8]": "(tick box)",
};

export const FAMILY_FORM_6: FormMapDefinition = {
  id: "family/6",
  court: "family",
  number: "6",
  title: "Acknowledgement of Service",
  pdf: {
    file: "docs/sources/forms/flr_06-e.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/family/06/flr_06-e.pdf",
    sha256: "17f787873c1655c0f965f3d19e790d967c5349e707fdfdf1ea45188e57a32b53",
    fetched: "2026-12-12",
  },
  boxes: withSections(SECTIONS, {
    [`${P1}.#subform[2].courtFileNumber[0]`]: fileNumber,
    ...each([`${P1}.#subform[5].nameOfCourt[0]`, `${P1}.#subform[8].courtOfficeAddress[0]`], court),

    // ---- The front: written by the person served. "My name is: (full legal name)", "may be served at: (address …)"
    ...each([`${P1}.#subform[11].fullLegalName[0]`, `${P1}.#subform[14].address[0]`], byServedPerson),

    // ---- "I acknowledge receiving a copy of the following document(s)": the left column (Application dated, Blank form
    // of application, Financial statement dated, Blank form of financial statement, Answer dated, Blank form of answer,
    // Affidavit of (name) … dated) and the right (Notice of motion dated, Statement of money owed dated, four "Other.
    // Give title and date of document." lines), each a tick and, where it has one, its date or name box.
    ...each([
      `${P1}.#subform[16].chk2[0]`, `${P1}.#subform[16].#subform[17].address[1]`,
      `${P1}.#subform[16].chk2[1]`,
      `${P1}.#subform[16].chk2[2]`, `${P1}.#subform[16].#subform[19].address[2]`,
      `${P1}.#subform[16].chk2[3]`,
      `${P1}.#subform[16].chk2[4]`, `${P1}.#subform[16].#subform[21].address[3]`,
      `${P1}.#subform[16].chk2[5]`, `${P1}.#subform[16].#subform[22].address[4]`,
      `${P1}.#subform[16].chk2[6]`, `${P1}.#subform[16].#subform[23].address[5]`, `${P1}.#subform[16].#subform[24].address[6]`,
      `${P1}.#subform[25].chk2[7]`, `${P1}.#subform[25].#subform[26].address[7]`,
      `${P1}.#subform[25].chk2[8]`, `${P1}.#subform[25].#subform[28].address[8]`,
      `${P1}.#subform[25].chk2[9]`, `${P1}.#subform[25].chk2[10]`, `${P1}.#subform[25].#subform[31].address[9]`,
      `${P1}.#subform[25].chk2[11]`, `${P1}.#subform[25].#subform[32].address[10]`,
      `${P1}.#subform[25].chk2[12]`, `${P1}.#subform[25].#subform[33].address[11]`,
    ], documents),

    // ---- "Signature", "Date of signature"
    ...each([`${P1}.#subform[35].signature[0]`, `${P1}.#subform[37].dateSignature[0]`], signed),

    // ---- The back: "From/De" (the person served) and "To/À" (the sender, the person themselves)
    [`${P2}.fullLegalName[0]`]: byServedPerson,
    [`${P2}.fullLegalName[1]`]: {
      kind: "fill",
      fact: "the person's own name and street address, where the signed card is mailed back (parties: you)",
      read: (ctx) => {
        const person = you(ctx);
        const name = person ? partyName(person) : "";
        if (!person || !name || !(person.details.street ?? "").trim()) return null;
        return [name, addressLine(person)].join("\n");
      },
      missing: { what: "your name and street address", addAt: "parties" },
      blankWhen: signerBlank,
    },
  }),
};
