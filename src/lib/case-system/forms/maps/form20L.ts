/**
 * FORM 20L, NOTICE OF DEFAULT OF PAYMENT (Small Claims Court, Jan. 23, 2014): every box of the official PDF and the fact
 * that fills it (Lane B, 11 Dec 2026; the same method as Form 20H). The box names are the PDF's own:
 * docs/sources/forms/scr-20l-jan14-en-fil.pdf, read with pdf.js; test:form-maps checks every one has an entry here.
 *
 * The plaintiff/creditor serves it, and the step that lists it is the plaintiff's ("plaintiff:defence-filed"), so it is
 * filled for the side that started the case: the court office; the plaintiffs/creditors and defendants/debtors by name;
 * "TO: …" (the debtor, only with one defendant held: maps/enforcementBoxes.ts); "you defaulted in your payment(s) to …"
 * (the plaintiffs/creditors); and the name, address and phone of who signs (maps/signerBoxes.ts).
 *
 * Whether the payments were under an order for periodic payment or a proposal of terms of payment in the Defence, and
 * that order's or proposal's date, are not held: blank, with the fact they need (docs/forms/facts-needed.md).
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { moreThanOneDefendant, onlyNameOf } from "./enforcementBoxes";
import { ownNameAddressPhoneBox } from "./signerBoxes";

const CLAIM_NUMBER = "the claim number (court file number)";
const UNDER = "what the missed payments were under (an order for periodic payment, or a proposal of terms of payment in the Defence, Form 9A) and its date";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };

export const FORM_20L: FormMapDefinition = {
  id: "small-claims/20L",
  court: "small-claims",
  number: "20L",
  title: "Notice of Default of Payment",
  pdf: {
    file: "docs/sources/forms/scr-20l-jan14-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/20l/scr-20l-jan14-en-fil.pdf",
    sha256: "6a201cb57a69b78fa82b8140d7e6ad9fccea50e66f581e34a9899708f03670d5",
    fetched: "2026-12-11",
  },
  boxes: {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number", "Claim Number - page 2"], claimNumber),
    "Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Address of Small Claims Court", "Phone number of Small Claims Court"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Plaintiff(s)/Creditor(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)/Debtor(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- Page 1: "TO: …  TAKE NOTICE that you defaulted in your payment(s) to …"
    "Name of defendant(s)/debtor(s)": {
      kind: "fill", fact: "defendants[0] name (the only defendant: the debtor)", read: onlyNameOf((ctx) => ctx.defendants),
      missing: { what: "the debtor's name", addAt: "parties" }, blankWhen: moreThanOneDefendant,
    },
    "Name of plaintiff(s)/creditor(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },

    // ---- Page 1: what the payments were under, and its date (one box ticked)
    ...each([
      "under an order for periodic payment", "Date of order - day and month", "Date of order - year (00)",
      "under a proposal of terms of payment", "Date of proposal - day and month", "Date of proposal - year (00)",
    ], blank(FORM_BOX_WHY.fillByHand, UNDER)),

    // ---- Page 2: signed by the plaintiff/creditor or their representative
    ...each(["Date of signature - day and month", "Date of signature - year (00)"], blank(FORM_BOX_WHY.writtenOnTheDay)),
    "Signature of plaintiffcreditor or representative": blank(FORM_BOX_WHY.signedByHand),
    "Name, address and phone number of plaintiff/creditor or representative": ownNameAddressPhoneBox,
  },
};
