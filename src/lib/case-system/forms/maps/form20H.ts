/**
 * FORM 20H, NOTICE OF EXAMINATION (Small Claims Court, Oct. 15, 2024): every box of the official PDF and the fact that
 * fills it (Lane B, 11 Dec 2026; the same method as Form 20C, whose creditor and debtor rules it shares). The box names
 * are the PDF's own: docs/sources/forms/scr-20h-oct24-en-fil.pdf, read with pdf.js; test:form-maps checks every one has
 * an entry here.
 *
 * The clerk issues it at the creditor's request, and every step that lists it is the plaintiff's, so it is filled for
 * the side that started the case: the court office, the creditors and debtors by name, and "The creditor … of … has
 * obtained a judgment against …" (the creditor's name and address only with one plaintiff held, the debtor's name only
 * with one defendant held: maps/enforcementBoxes.ts).
 *
 * Who is to be examined (the debtor, or another person such as a company's officer) is the creditor's choice; the
 * judgment's date and court, and the total due with its date (which must match the supporting affidavit, Form 20P), are
 * not held: blank, with the fact they need (docs/forms/facts-needed.md). The hearing on page 2 and its signature are the
 * clerk's.
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { moreThanOneDefendant, onlyAddressOf, onlyNameOf } from "./enforcementBoxes";

const CLAIM_NUMBER = "the claim number (court file number)";
const EXAMINED = "who is to be examined (the debtor, or another person, such as an officer of a company that is the debtor) and their address";
const JUDGMENT = "the judgment: the date it was made and the court that made it";
const TOTAL = "the total due on the judgment and the date it is counted to (both as in the supporting affidavit, Form 20P)";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };
const morePlaintiffs = (ctx: { plaintiffs: readonly Party[] }) => (ctx.plaintiffs.length > 1 ? FORM_BOX_WHY.fillByHand : null);

export const FORM_20H: FormMapDefinition = {
  id: "small-claims/20H",
  court: "small-claims",
  number: "20H",
  title: "Notice of Examination",
  pdf: {
    file: "docs/sources/forms/scr-20h-oct24-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20h/scr-20h-oct24-en-fil.pdf",
    sha256: "e61868fb2c2125731cdd8897f6d66701c0c45310a1d5f543a3b00b969a8c5ff4",
    fetched: "2026-12-11",
  },
  boxes: {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim Number, page 2"], claimNumber),
    "Name of Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Small Claims Court Address", "Small Claims Court Phone number"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Creditor(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Debtor(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- Page 1: "TO: … of …": the person to be examined
    ...each(["Name of person to be examined", "Address of person to be examined"], blank(FORM_BOX_WHY.fillByHand, EXAMINED)),

    // ---- Page 1: "The creditor … of … has obtained a judgment against … on …, 20…, in the … Small Claims Court."
    "Name of creditor": {
      kind: "fill", fact: "plaintiffs[0] name (the only plaintiff: the creditor)", read: onlyNameOf((ctx) => ctx.plaintiffs),
      missing: { what: "the creditor's name", addAt: "parties" }, blankWhen: morePlaintiffs,
    },
    "Address of creditor": {
      kind: "fill", fact: "plaintiffs[0] street address (the only plaintiff: the creditor)", read: onlyAddressOf((ctx) => ctx.plaintiffs),
      missing: { what: "the creditor's street address", addAt: "parties" }, blankWhen: morePlaintiffs,
    },
    "Name of debtor": {
      kind: "fill", fact: "defendants[0] name (the only defendant: the debtor)", read: onlyNameOf((ctx) => ctx.defendants),
      missing: { what: "the debtor's name", addAt: "parties" }, blankWhen: moreThanOneDefendant,
    },
    ...each(["Date (day and month) - judgement obtained", "Year (yy) - judgement obtained", "Name of court where judgment was made"], blank(FORM_BOX_WHY.fillByHand, JUDGMENT)),

    // ---- Page 1: the total due, and the date it is counted to
    ...each(["Total (0.00)", "Date (day and month)", "Year (yy)"], blank(FORM_BOX_WHY.fillByHand, TOTAL)),

    // ---- Page 2: the examination hearing, set and signed by the clerk
    ...each([
      "Date (day and month) - examination hearing", "Year (yy) - examination hearing", "Time - examination hearing", "by videoconference", "in person",
      "Videoconference details or address of court location and courtroom number, as applicable",
      "Date (day and month) - Signature of clerk", "Year (yy) - Signature of clerk", "Signature of clerk",
    ], blank(FORM_BOX_WHY.forTheCourtOffice)),
  },
};
