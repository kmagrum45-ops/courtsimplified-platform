/**
 * FORM 20R, NOTICE OF TERMINATION OF GARNISHMENT (Small Claims Court, May 1, 2019): every box of the official PDF and the
 * fact that fills it (Lane B, 11 Dec 2026; the same method as Form 20E, whose debtor rule it shares). The box names are
 * the PDF's own (XFA-style, under `form1[0].page1[0].body[0].`): docs/sources/forms/rscc-20r-e-0519.pdf, read with
 * pdf.js; test:form-maps checks every one has an entry here.
 *
 * The creditor serves it on the garnishee and the clerk, and the step that lists it is the plaintiff's
 * ("plaintiff:judgment-in-my-favour-unpaid"), so it is filled for the side that started the case: the court office;
 * the creditors and debtors by name; the debtor's names and address (only with one defendant held:
 * maps/enforcementBoxes.ts); and the name, address and phone of who signs (maps/signerBoxes.ts).
 *
 * The garnishee, the court location whose clerk it goes to, the garnishment number and the date of the Notice of
 * Garnishment being ended are on that notice, not in the case record: blank, with the fact they need
 * (docs/forms/facts-needed.md).
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, claimNumberBox, courtOfficeDetailBoxes, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { moreThanOneDefendant, onlyAddressOf, onlyDebtorNameBoxes } from "./enforcementBoxes";
import { ownAddressPhoneBox, ownNameBox } from "./signerBoxes";
import { withSections } from "./boxSections";

const B = "form1[0].page1[0].body[0].";
const S = `${B}#subform[2].`;
const GARNISHMENT = "the garnishment being ended, from its Notice of Garnishment (Form 20E) or Notice of Renewal of Garnishment (Form 20E.1): its garnishment number, its date, the garnishee it was served on, and the court location that issued it";

const claimNumber = claimNumberBox();
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };

/**
 * Each box's section, where the form gives another box the same label (site owner, 16 Dec 2026; maps/boxSections.ts):
 * the words printed by the box on its page of the official PDF. test:form-maps checks they are printed there.
 */
const SECTIONS: Readonly<Record<string, string>> = {
  "form1[0].page1[0].body[0].#subform[2].sub1[0].dayMonth1[0]": "The Notice of Garnishment/Notice of Renewal of Garnishment dated",
  "form1[0].page1[0].body[0].#subform[2].sub1[0].servYear[0]": "The Notice of Garnishment/Notice of Renewal of Garnishment dated",
  "form1[0].page1[0].body[0].#subform[2].end[0].Day[0]": "(Signature of creditor or representative)",
  "form1[0].page1[0].body[0].#subform[2].end[0].year[0]": "(Signature of creditor or representative)",
};

export const FORM_20R: FormMapDefinition = {
  id: "small-claims/20R",
  court: "small-claims",
  number: "20R",
  title: "Notice of Termination of Garnishment",
  pdf: {
    file: "docs/sources/forms/rscc-20r-e-0519.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20r/rscc-20r-e-0519.pdf",
    sha256: "dbeae4ece8c5bee61f44f3fe68be9186d24cc2dca97bf4511c5701cd8d8a6d19",
    fetched: "2026-12-11",
  },
  boxes: withSections(SECTIONS, {
    // ---- The court and the parties
    [`${B}sub[0].claimNumber[0]`]: claimNumber,
    [`${B}sub[0].garnNumber[0]`]: blank(FORM_BOX_WHY.fillByHand, GARNISHMENT),
    [`${B}sub[0].smallClaims[0]`]: courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...courtOfficeDetailBoxes(`${B}sub[0].address[0].address1[0]`, `${B}sub[0].phoneNumber[0]`, FORM_BOX_WHY.courtOfficeNotHeld),
    [`${S}between[0].plaintiff[0]`]: { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    [`${S}between[0].defendants[0]`]: { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- "TO (garnishee) AND TO the clerk of the (court location) Small Claims Court: The Notice of Garnishment … dated …"
    ...each([`${S}sub1[0].courtName[0]`, `${S}sub1[0].courtName1[0]`, `${S}sub1[0].dayMonth1[0]`, `${S}sub1[0].servYear[0]`], blank(FORM_BOX_WHY.fillByHand, GARNISHMENT)),

    // ---- "served on you with respect to the debt of": the debtor
    ...onlyDebtorNameBoxes({ last: `${S}sub1[0].debtor[0].lastName[0]`, first: `${S}sub1[0].debtor[0].firstName[0]`, second: `${S}sub1[0].debtor[0].secondName[0]`, aka: `${S}sub1[0].debtor[0].knownas[0]` }),
    [`${S}sub1[0].debtor[0].address[0]`]: {
      kind: "fill", fact: "defendants[0] street address (the only defendant: the debtor)", read: onlyAddressOf((ctx) => ctx.defendants),
      missing: { what: "the debtor's street address", addAt: "parties" }, blankWhen: moreThanOneDefendant,
    },

    // ---- Signed by the creditor or their representative
    ...each([`${S}end[0].Day[0]`, `${S}end[0].year[0]`], blank(FORM_BOX_WHY.writtenOnTheDay)),
    [`${S}end[0].sig1[0]`]: blank(FORM_BOX_WHY.signedByHand),
    [`${S}end[0].secondName[0]`]: ownNameBox(),
    [`${S}end[0].addr[0].addrlines[0]`]: ownAddressPhoneBox,
  }),
};
