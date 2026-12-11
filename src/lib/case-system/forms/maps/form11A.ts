/**
 * FORM 11A, AFFIDAVIT FOR JURISDICTION (Small Claims Court, Jan. 1, 2021): every box of the official PDF and the fact
 * that fills it (Lane B, 11 Dec 2026; the same method as Forms 7A, 8A and 15A). The box names are the PDF's own, spelling
 * included ("Small Claim's Court's Address"): docs/sources/forms/scr-11a-jan21-en-fil.pdf, read with pdf.js;
 * test:form-maps checks every one has an entry here.
 *
 * The plaintiff files it, so the heading is filled from the record: the court office and the plaintiffs and defendants by
 * name. Everything after the heading is sworn evidence: who swears it (the plaintiff or the plaintiff's representative),
 * and which of the three reasons makes this court's territorial division the right one. It is never filled from the
 * story; the person ticks and fills it from what they know and swears or affirms it before a commissioner. Each of those
 * boxes is blank, with the fact it would need (docs/forms/facts-needed.md).
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { FormMapDefinition } from "../formMap";
import { blank, courtOfficeDetailBox, courtOfficeNameBox, each } from "../mapHelpers";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";

const CLAIM_NUMBER = "the claim number (court file number)";
const DEPONENT = "who swears or affirms the affidavit (the plaintiff or the plaintiff's representative): their full name and the municipality and province they live in";
const WHY_HERE = "which of the three places on the form makes this court's territorial division the right one (sworn evidence: ticked by the person, never filled from the story)";

const claimNumber = blank(FORM_BOX_WHY.claimNumberNotHeld, CLAIM_NUMBER);
const names = (parties: readonly Party[]): string | null => { const all = parties.map(partyName); return all.length && all.every(Boolean) ? all.join("; ") : null; };

export const FORM_11A: FormMapDefinition = {
  id: "small-claims/11A",
  court: "small-claims",
  number: "11A",
  title: "Affidavit for Jurisdiction",
  pdf: {
    file: "docs/sources/forms/scr-11a-jan21-en-fil.pdf",
    url: "https://ontariocourtforms.on.ca/static/media/uploads/courtforms/scc/11a/scr-11a-jan21-en-fil.pdf",
    sha256: "f9b04f5c30fdb2deaf4da655af8d2b5a7abf16d66e06c4a06815d8ec8a263c7b",
    fetched: "2026-12-10",
  },
  boxes: {
    // ---- Page 1: the court and the parties
    ...each(["Claim Number, page 1", "Claim Number, page 2"], claimNumber),
    "Small Claims Court": courtOfficeNameBox(FORM_BOX_WHY.courtOfficeNotHeld),
    ...each(["Small Claim's Court's Address", "Small Claim's Court's Phone number"], courtOfficeDetailBox(FORM_BOX_WHY.courtOfficeNotHeld)),
    "Plaintiff(s)": { kind: "fill", fact: "plaintiffs[*] names", read: (ctx) => names(ctx.plaintiffs), missing: { what: "the name of each plaintiff", addAt: "parties" } },
    "Defendant(s)": { kind: "fill", fact: "defendants[*] names", read: (ctx) => names(ctx.defendants), missing: { what: "the name of each defendant", addAt: "parties" } },

    // ---- Page 1: the affidavit, sworn by the plaintiff or the plaintiff's representative
    ...each(["Full name", "Municipality & province", "plaintiff", "representative of the plaintiff(s)", "Name of plaintiff(s)"], blank(FORM_BOX_WHY.fillByHand, DEPONENT)),
    ...each([
      "where the event (cause of action) took place", "where the defendant lives or carries on business",
      "the court nearest to the place where the defendant lives or carries on business",
    ], blank(FORM_BOX_WHY.fillByHand, WHY_HERE)),

    // ---- Pages 1 and 2: the swearing or affirming (three alternative blocks), completed when it is sworn
    ...each([
      "in person", "by video conference",
      "city, town, etc", "Name of city, town, etc", "County, Regional Municipality, etc", "Name of County, Regional Municipality, etc", "Date sworn",
      "deponent’s name", "city, town, etc (2)", "Name of city, town, etc (2)", "County, Regional Municipality, etc (2)", "Name of County, Regional Municipality, etc (2)", "Date sworn (2)",
      "deponent’s name (2)", "city, town, etc (3)", "Name of city, town, etc (3)", "County, Regional Municipality, etc (3)", "Name of County, Regional Municipality, etc (3)",
      "city, town, etc (4)", "Name of city, town, etc (4)", "County, Regional Municipality, etc (4)", "Name of County, Regional Municipality, etc (4)", "Date sworn (3)",
    ], blank(FORM_BOX_WHY.writtenOnTheDay)),
    ...each([
      "Signature of Commissioner (or as may be)", "Signature of Deponent",
      "Signature of Commissioner (or as may be) (2)", "Signature of Deponent (2)",
      "Signature of Commissioner (or as may be) (3)", "Signature of Deponent (3)",
    ], blank(FORM_BOX_WHY.signedByHand)),
  },
};
