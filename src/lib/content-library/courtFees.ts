/**
 * THE COURT FEES: ONE OWNER, BY DATE (site owner, 28 Dec 2026, legal content fixes, Job 1).
 *
 * Every court fee the site shows is here, once: what it is for, and its periods, each with its amount, the first and last
 * day it applies, and the source and pinpoint it is quoted from. The amount shown is picked by the day in Ontario
 * (America/Toronto: dates.ts todayInOntario), never the server's clock: feeOn(id, day). Before a change, the fee of the
 * day is shown with the change ("From Friday, January 1, 2027: $117."); from the day of the change, only the new fee.
 *
 * The fees of January 1, 2027 come from the amending regulations, saved from e-Laws (docs/sources/corpus):
 *   O. Reg. 409/26 amends O. Reg. 332/16 (Small Claims Court), s. 1 (1) substituting s. 1 (2) paras. 1-22;
 *   O. Reg. 407/26 amends O. Reg. 293/92 (Superior Court and Court of Appeal), s. 1 substituting s. 1 (1) paras. 1-11
 *     and s. 2 substituting s. 1.2 (1) paras. 1-9 (the family fees);
 *   O. Reg. 408/26 amends O. Reg. 417/95 (the Family Court branch), s. 1 substituting s. 1 (1) paras. 1-9.
 * Each comes into force "on the later of January 1, 2027 and the day this Regulation is filed" (409/26 s. 5, 407/26 s. 8,
 * 408/26 s. 3); each was filed on December 11, 2026, so January 1, 2027. The ontario.ca fee pages are not a source here.
 *
 * test:court-fees checks every quote word for word against its saved source, that each period's amount is in its own
 * quote, that the periods of a fee meet without a gap or overlap, that December 31, 2026 gives the old amount and
 * January 1, 2027 the new one in all three courts and for both sides, and that no fee amount is typed outside this file.
 */
import type { RuleCitation } from "../case-system/stage-map/citations";
import { formatForPerson, isRealIsoDate, todayInOntario } from "../case-system/dates";

export type FeeCourt = "small-claims" | "civil" | "family";

/** One amount of a fee, for the days from `from` to `until` (inclusive, YYYY-MM-DD; null: no end that way). */
export type FeePeriod = { amount: number; from: string | null; until: string | null; cite: RuleCitation };

/** A fee with every one of its periods: the owner's entry. */
export type FeeItem = {
  id: string;
  court: FeeCourt;
  /** Plain words for what the fee is for; says only what each period's `cite` says. */
  label: string;
  /** A fee only some people pay (the frequent claimant's): listed under "Other fees", folded (round of 15 Dec 2026, F5). */
  other?: true;
  /** Shown only in the court fees guide (guides/court-fees.json), never on a step's card. */
  guide?: true;
  periods: readonly FeePeriod[];
};

/** A fee as of one day: the amount and quote that apply that day, and the next change if one is coming. */
export type Fee = {
  id: string;
  court: FeeCourt;
  label: string;
  other?: true;
  amount: number;
  cite: RuleCitation;
  changes?: { on: string; amount: number; cite: RuleCitation };
};

/** The day the fees of O. Reg. 407/26, 408/26 and 409/26 apply from. */
export const FEES_CHANGE_ON = "2027-01-01";
const LAST_DAY_BEFORE = "2026-12-31";

const cite = (sourceId: RuleCitation["sourceId"], pinpoint: string, quote: string): RuleCitation => ({ sourceId, pinpoint, quote });

/** The fee's amount in a quote: the old quote with the new amount, unless the new paragraph is worded differently. */
// Thousands only ("$1,234"): the comma after "$859, for the first time only" stays the regulation's.
const withAmount = (quote: string, amount: number) => quote.replace(/\$\d+(?:,\d{3})*/, `$${amount}`);

/** A fee that changes on January 1, 2027: the old period (no start) and the new one (no end). */
function changing(old: RuleCitation, oldAmount: number, next: RuleCitation, newAmount: number): FeePeriod[] {
  return [
    { amount: oldAmount, from: null, until: LAST_DAY_BEFORE, cite: old },
    { amount: newAmount, from: FEES_CHANGE_ON, until: null, cite: next },
  ];
}

/** Small Claims: O. Reg. 332/16 s. 1 (2), para. N, then O. Reg. 409/26 s. 1 (1) substituting it. */
function sc(para: number, quote: string, oldAmount: number, newAmount: number, newQuote = withAmount(quote, newAmount)): FeePeriod[] {
  return changing(
    cite("oreg-332-16-small-claims-fees", `s. 1 (2), para. ${para}`, quote),
    oldAmount,
    cite("oreg-409-26-small-claims-fees-2027", `s. 1 (1), substituting O. Reg. 332/16, s. 1 (2), para. ${para}`, newQuote),
    newAmount,
  );
}

/** Small Claims, bailiff and witness fees: O. Reg. 332/16 s. 2 (1) or s. 3, then O. Reg. 409/26 s. 2 or s. 3 substituting it. */
function scAt(oldPinpoint: string, newSection: string, quote: string, oldAmount: number, newAmount: number): FeePeriod[] {
  return changing(
    cite("oreg-332-16-small-claims-fees", oldPinpoint, quote),
    oldAmount,
    cite("oreg-409-26-small-claims-fees-2027", `${newSection}, substituting O. Reg. 332/16, ${oldPinpoint}`, withAmount(quote, newAmount)),
    newAmount,
  );
}

/** Superior Court: O. Reg. 293/92 s. 1 (1), para. N, then O. Reg. 407/26 s. 1 substituting it. */
function sup(pinpoint: string, quote: string, oldAmount: number, newAmount: number, newQuote = withAmount(quote, newAmount)): FeePeriod[] {
  return changing(
    cite("oreg-293-92-superior-court-fees", `s. 1 (1), ${pinpoint}`, quote),
    oldAmount,
    cite("oreg-407-26-superior-court-fees-2027", `s. 1, substituting O. Reg. 293/92, s. 1 (1), ${pinpoint}`, newQuote),
    newAmount,
  );
}

/** Superior Court family fees: O. Reg. 293/92 s. 1.2 (1), para. N, then O. Reg. 407/26 s. 2 substituting it. */
function supFamily(para: number, quote: string, oldAmount: number, newAmount: number): FeePeriod[] {
  return changing(
    cite("oreg-293-92-superior-court-fees", `s. 1.2 (1), para. ${para}`, quote),
    oldAmount,
    cite("oreg-407-26-superior-court-fees-2027", `s. 2, substituting O. Reg. 293/92, s. 1.2 (1), para. ${para}`, withAmount(quote, newAmount)),
    newAmount,
  );
}

/** The Family Court branch: O. Reg. 417/95 s. 1 (1), para. N, then O. Reg. 408/26 s. 1 substituting it. */
function familyCourtBranch(para: number, quote: string, oldAmount: number, newAmount: number): FeePeriod[] {
  return changing(
    cite("oreg-417-95-family-court-fees", `s. 1 (1), para. ${para}`, quote),
    oldAmount,
    cite("oreg-408-26-family-court-fees-2027", `s. 1, substituting O. Reg. 417/95, s. 1 (1), para. ${para}`, withAmount(quote, newAmount)),
    newAmount,
  );
}

const FREQUENT = "if you have already filed 10 or more claims in that office this year";

export const FEE_ITEMS: readonly FeeItem[] = [
  // ---- Small Claims Court (O. Reg. 332/16; from January 1, 2027, O. Reg. 409/26)
  { id: "sc-claim", court: "small-claims", label: "Filing a claim (most people)", periods: sc(1, "On the filing of a claim by an infrequent claimant, $108.", 108, 117) },
  { id: "sc-claim-frequent", court: "small-claims", other: true, label: `Filing a claim, ${FREQUENT}`, periods: sc(2, "On the filing of a claim by a frequent claimant, $228.", 228, 247) },
  { id: "sc-defendants-claim", court: "small-claims", label: "Filing a defendant's claim", periods: sc(3, "On the filing of a defendant’s claim, $108.", 108, 117) },
  { id: "sc-motion", court: "small-claims", label: "Filing a motion (paid by the person bringing it)", periods: sc(4, "On the filing of a notice of motion served on another party, a notice of motion without notice or a notice of motion for a consent order (except a notice of motion under the Wages Act), $127.", 127, 138) },
  { id: "sc-defence", court: "small-claims", label: "Filing a defence", periods: sc(5, "On the filing of a defence, $77.", 77, 83) },
  /*
   * On a defence step (walkthrough run 38525903567, SD: a homeowner who wants
   * the contractor to pay for the repairs read about a Defendant's Claim, Form
   * 10A, but never its fee). Only if they make one: the label says so.
   */
  { id: "sc-defendants-claim-if", court: "small-claims", label: "Only if you also make a defendant's claim (Form 10A)", periods: sc(3, "On the filing of a defendant’s claim, $108.", 108, 117) },
  { id: "sc-trial", court: "small-claims", label: "Setting a trial or assessment hearing date (most people)", periods: sc(6, "For the fixing of a date for a trial or an assessment hearing by an infrequent claimant, $308.", 308, 334) },
  // The frequent claimant's trial and default judgment fees (Job 1, 28 Dec 2026): the published answers named them in
  // their own words; with those words gone, the card holds them, folded under "Other fees" like the claim's.
  { id: "sc-trial-frequent", court: "small-claims", other: true, label: `Setting a trial or assessment hearing date, ${FREQUENT}`, periods: sc(7, "For the fixing of a date for a trial or an assessment hearing by a frequent claimant, $403.", 403, 436) },
  { id: "sc-default", court: "small-claims", label: "Asking for default judgment (most people)", periods: sc(8, "For the filing of a request for default judgment by an infrequent claimant, $94.", 94, 102) },
  { id: "sc-default-frequent", court: "small-claims", other: true, label: `Asking for default judgment, ${FREQUENT}`, periods: sc(9, "For the filing of a request for default judgment by a frequent claimant, $128.", 128, 139) },
  { id: "sc-summons", court: "small-claims", label: "Issuing a summons to a witness", periods: sc(10, "On the issue of a summons to a witness, $33.", 33, 36) },
  { id: "sc-certificate", court: "small-claims", label: "A certificate of judgment", periods: sc(12, "On the issue of a certificate of judgment, $30.", 30, 32) },
  { id: "sc-writ-exam", court: "small-claims", label: "A writ of seizure and sale, a writ of delivery or a notice of examination", periods: sc(13, "On the issue of a writ of delivery, a writ of seizure and sale or a notice of examination, $68.", 68, 74) },
  { id: "sc-garnishment", court: "small-claims", label: "A notice of garnishment", periods: sc(14, "On the issue or renewal of a notice of garnishment, $144.", 144, 156) },
  // Shown in the court fees guide (guides/court-fees.json, each section's `fees`), not on a step's card.
  { id: "sc-consolidation", court: "small-claims", guide: true, label: "Preparing and filing a consolidation order", periods: sc(15, "For preparing and filing a consolidation order, $127.", 127, 138) },
  { id: "sc-forward-appeal", court: "small-claims", guide: true, label: "Forwarding the court file to the Divisional Court for an appeal", periods: sc(16, "For forwarding a court file to Divisional Court for appeal, $105.", 105, 114) },
  { id: "sc-bailiff-delivery", court: "small-claims", guide: true, label: "The bailiff's attempt to enforce a writ of delivery (each attempt)", periods: scAt("s. 2 (1), para. 1", "s. 2", "For each attempt to enforce a writ of delivery, $38.", 38, 42) },
  { id: "sc-bailiff-seizure-no-sale", court: "small-claims", guide: true, label: "The bailiff's attempt to enforce a writ of seizure and sale of personal property, where no sale is needed (each attempt)", periods: scAt("s. 2 (1), para. 2 i", "s. 2", "where no sale is necessary, $38", 38, 42) },
  { id: "sc-bailiff-seizure-sale", court: "small-claims", guide: true, label: "The bailiff's attempt to enforce a writ of seizure and sale of personal property, where a sale is needed (each attempt)", periods: scAt("s. 2 (1), para. 2 ii", "s. 2", "where a sale is necessary, $64.", 64, 70) },
  { id: "sc-witness", court: "small-claims", guide: true, label: "A witness's attendance money, each day", periods: scAt("s. 3, para. 1", "s. 3", "For attendance in court, $11 per day, subject to paragraph 2.", 11, 12) },
  { id: "sc-witness-professional", court: "small-claims", guide: true, label: "A witness's attendance money, each day, for a professional who is not a party, giving evidence of a professional service or a professional opinion", periods: scAt("s. 3, para. 2", "s. 3", "For attendance in court by a barrister, solicitor, physician, surgeon, engineer, veterinary surgeon or other professional who is not a party to the action, to give evidence of a professional service rendered or to give a professional opinion, $27 per day.", 27, 29) },
  // The appeal of a final Small Claims order is filed in the Divisional Court: the Superior Court's fee.
  { id: "sc-appeal", court: "small-claims", label: "Filing a notice of appeal of a final Small Claims order", periods: sup("para. 3 xi", "A notice of appeal or cross-appeal to an appellate court of a final order of the Small Claims Court, $138.", 138, 149) },

  // ---- Superior Court of Justice, civil (O. Reg. 293/92 s. 1; from January 1, 2027, O. Reg. 407/26 s. 1)
  { id: "civ-claim", court: "civil", label: "Issuing a statement of claim or notice of action", periods: sup("para. 1 i", "A statement of claim, notice of action or notice of application, $243.", 243, 263) },
  { id: "civ-third-party", court: "civil", label: "Issuing a third party claim", periods: sup("para. 1 ii", "A third or subsequent party claim, $243.", 243, 263) },
  { id: "civ-defence-counterclaim", court: "civil", guide: true, label: "Issuing a statement of defence and counterclaim that adds a party", periods: sup("para. 1 iii", "A statement of defence and counterclaim adding a party, $243.", 243, 263) },
  { id: "civ-summons", court: "civil", label: "Issuing a summons to a witness", periods: sup("para. 1 iv", "A summons to a witness, $33.", 33, 36) },
  { id: "civ-writ", court: "civil", label: "Issuing a writ of execution", periods: sup("para. 1 vii", "A writ of execution, $77.", 77, 83) },
  { id: "civ-garnishment", court: "civil", label: "A notice of garnishment", periods: sup("para. 1 viii", "A notice of garnishment or notice of renewal of garnishment (including the filing of the notice with the sheriff), $155.", 155, 168) },
  { id: "civ-intent", court: "civil", label: "Filing a notice of intent to defend", periods: sup("para. 3 i", "A notice of intent to defend, $194.", 194, 210) },
  { id: "civ-defence", court: "civil", label: "Filing a defence (no fee if you already filed a notice of intent to defend)", periods: sup("para. 3 ii", "If no notice of intent to defend has been filed by the same party, a statement of defence, a defence to counterclaim, a defence to crossclaim or a third party defence, $194.", 194, 210) },
  { id: "civ-appearance", court: "civil", guide: true, label: "Filing a notice of appearance", periods: sup("para. 3 iii", "A notice of appearance, $172.", 172, 186) },
  { id: "civ-motion", court: "civil", label: "Filing a motion (paid by the person bringing it)", periods: sup("para. 3 iv", "A notice of motion served on another party, a notice of motion without notice, a notice of motion for a consent order or a notice of motion for leave to appeal, other than a notice of motion in a family law appeal, $339.", 339, 367) },
  { id: "civ-return-motion", court: "civil", guide: true, label: "Filing a notice of return of motion", periods: sup("para. 3 v", "A notice of return of motion, other than a notice of return of motion in a family law appeal, $339.", 339, 367) },
  // The new paragraph reads "by the registrar" where the old one read "by registrar" (O. Reg. 407/26 s. 1, para. 3 viii).
  { id: "civ-default", court: "civil", label: "Asking the registrar to sign default judgment", periods: sup("para. 3 viii", "A requisition for signing of default judgment by registrar, $177.", 177, 192, "A requisition for signing of default judgment by the registrar, $192.") },
  { id: "civ-trial-record", court: "civil", label: "Filing the trial record (first time only)", periods: sup("para. 3 ix", "A trial record, $859, for the first time only.", 859, 930) },
  { id: "civ-appeal-interlocutory", court: "civil", label: "A notice of appeal from an interlocutory order", periods: sup("para. 3 x", "A notice of appeal or cross-appeal from an interlocutory order, $243.", 243, 263) },
  { id: "civ-appeal-final", court: "civil", label: "A notice of appeal from a final order", periods: sup("para. 3 xii", "A notice of appeal or cross-appeal to an appellate court of a final order of any court or tribunal, other than the Small Claims Court or the Consent and Capacity Board, $243.", 243, 263) },
  { id: "civ-jury", court: "civil", guide: true, label: "Filing a jury notice", periods: sup("para. 3 xiv", "A jury notice in a civil proceeding, $138.", 138, 149) },
  { id: "civ-commissioner", court: "civil", guide: true, label: "Taking an affidavit or declaration before a commissioner for taking affidavits", periods: sup("para. 10", "For the taking of an affidavit or declaration by a commissioner for taking affidavits, $22.", 22, 24) },
  // Substituted on January 1, 2027 with the same amounts (O. Reg. 407/26 s. 1): no change is announced (feeOn).
  { id: "civ-copies", court: "civil", guide: true, label: "Copies of a court document, not certified (each page)", periods: sup("para. 7 i", "not requiring certification, $1 per page,", 1, 1) },
  { id: "civ-copies-certified", court: "civil", guide: true, label: "Certified copies of a court document (each page)", periods: sup("para. 7 ii", "requiring certification, $4 per page.", 4, 4) },
  { id: "civ-perfect", court: "civil", label: "Perfecting an appeal", periods: sup("para. 5", "For perfecting an appeal or judicial review application, $645.", 645, 699) },

  // ---- Family, Superior Court of Justice (O. Reg. 293/92 s. 1.2; from January 1, 2027, O. Reg. 407/26 s. 2)
  { id: "fam-application", court: "family", label: "Filing an application (Superior Court of Justice)", periods: supFamily(1, "On the filing of an application, $214.", 214, 232) },
  { id: "fam-answer", court: "family", label: "Filing an answer (Superior Court of Justice)", periods: supFamily(2, "On the filing of an answer, other than an answer referred to in paragraph 3, $171.", 171, 185) },
  { id: "fam-answer-divorce", court: "family", label: "Filing an answer that asks for a divorce (Superior Court of Justice)", periods: supFamily(3, "On the filing of an answer that includes a request for a divorce by a respondent, $214.", 214, 232) },
  { id: "fam-list", court: "family", label: "Placing an application on the list for hearing (Superior Court of Justice)", periods: supFamily(4, "On the placing of an application on the list for hearing, $445.", 445, 482) },
  { id: "fam-certificate", court: "family", guide: true, label: "Issuing a certificate (Superior Court of Justice)", periods: supFamily(6, "On the issue of a certificate, $25.", 25, 27) },
  // Family appeals pay the civil fees (s. 1.2 (1) sends rule 38 appeals to section 1).
  { id: "fam-appeal-motion", court: "family", guide: true, label: "A motion in a family law appeal", periods: sup("para. 3 vi", "In a family law appeal, a notice of motion served on another party, a notice of motion without notice, a notice of motion for a consent order or a notice of return of motion, $134.", 134, 145) },
  { id: "fam-leave", court: "family", guide: true, label: "A motion for leave to appeal in a family law case", periods: sup("para. 3 vii", "A notice of motion for leave to appeal in a family law case, $134.", 134, 145) },
  { id: "fam-appeal-final", court: "family", label: "A notice of appeal from a final order", periods: sup("para. 3 xii", "A notice of appeal or cross-appeal to an appellate court of a final order of any court or tribunal, other than the Small Claims Court or the Consent and Capacity Board, $243.", 243, 263) },
  { id: "fam-appeal-interlocutory", court: "family", label: "A notice of appeal from an interlocutory order", periods: sup("para. 3 x", "A notice of appeal or cross-appeal from an interlocutory order, $243.", 243, 263) },
  { id: "fam-summons", court: "family", label: "Issuing a summons to a witness (Superior Court of Justice)", periods: supFamily(5, "On the issue of a summons to a witness, $33.", 33, 36) },

  // ---- Family Court branch of the Superior Court (O. Reg. 417/95; from January 1, 2027, O. Reg. 408/26). Not on a
  // step's card: the card's Family Court branch line says these are the same amounts (test:court-fees holds them equal).
  { id: "fcb-application", court: "family", guide: true, label: "Filing an application (Family Court branch)", periods: familyCourtBranch(1, "On the filing of an application, $214.", 214, 232) },
  { id: "fcb-answer", court: "family", guide: true, label: "Filing an answer (Family Court branch)", periods: familyCourtBranch(2, "On the filing of an answer, other than an answer referred to in paragraph 3, $171.", 171, 185) },
  { id: "fcb-answer-divorce", court: "family", guide: true, label: "Filing an answer that asks for a divorce (Family Court branch)", periods: familyCourtBranch(3, "On the filing of an answer that includes a request for a divorce by a respondent, $214.", 214, 232) },
  { id: "fcb-list", court: "family", guide: true, label: "Placing an application on the list for hearing (Family Court branch)", periods: familyCourtBranch(4, "On the placing of an application on the list for hearing, $445.", 445, 482) },
];

export const FEE_ITEM_BY_ID: Readonly<Record<string, FeeItem>> = Object.fromEntries(FEE_ITEMS.map((item) => [item.id, item]));

const isDay = (day: string | null | undefined): day is string => typeof day === "string" && isRealIsoDate(day);
const applies = (period: FeePeriod, day: string) => (period.from === null || period.from <= day) && (period.until === null || day <= period.until);

/** The fee as of a day in Ontario (YYYY-MM-DD; not given or not a day: today in Ontario). Null for an id not on the list. */
export function feeOn(id: string, day?: string | null): Fee | null {
  const item = FEE_ITEM_BY_ID[id];
  if (!item) return null;
  const on = isDay(day) ? day : todayInOntario();
  const period = item.periods.find((candidate) => applies(candidate, on));
  if (!period) return null;
  // The next period with a different amount: a paragraph substituted with the same amount (the copy fees) is no change.
  const next = item.periods.find((candidate) => candidate.from !== null && candidate.from > on && candidate.amount !== period.amount);
  return {
    id: item.id,
    court: item.court,
    label: item.label,
    ...(item.other ? { other: true as const } : {}),
    amount: period.amount,
    cite: period.cite,
    ...(next ? { changes: { on: next.from as string, amount: next.amount, cite: next.cite } } : {}),
  };
}

/** The fees of a list of ids as of a day, in that order; ids not on the list are left out. */
export function feesOn(ids: readonly string[], day?: string | null): Fee[] {
  return ids.map((id) => feeOn(id, day)).filter((fee): fee is Fee => fee !== null);
}

/** Every amount a fee has had or will have (every period): for a check that a written amount is a fee. */
export function everyAmountOf(id: string): number[] {
  return (FEE_ITEM_BY_ID[id]?.periods ?? []).map((period) => period.amount);
}

/** Every amount of every fee of a court (every period). */
export function everyFeeAmount(court?: FeeCourt): Set<number> {
  return new Set(FEE_ITEMS.filter((item) => !court || item.court === court).flatMap((item) => item.periods.map((period) => period.amount)));
}

/** The words shown after a fee whose change is coming: "From Friday, January 1, 2027: $117." (ours; needs review, row 283).
 *  The day in the shared screen words (dates.ts formatForPerson: a screen names the weekday, owner 16 Dec 2026). */
export const FEE_CHANGE_WORDS = "From {date}: ${amount}.";
export function feeChangeWords(fee: Pick<Fee, "changes">): string | null {
  if (!fee.changes) return null;
  return FEE_CHANGE_WORDS.replace("{date}", formatForPerson(fee.changes.on)).replace("{amount}", String(fee.changes.amount));
}

/**
 * ONE FEE AS A LINE, IN ITS PARTS, for every screen that shows one (the Case file, the next-step card, the own-claim card):
 * "Filing a claim (most people): " "$108" "." "From Friday, January 1, 2027: $117." A screen marks the amount and puts the
 * fee's source after `end`, the change's after `change`; it never writes the label, the colon or the amount itself. The
 * full stop ends the amount exactly when a change follows, so the two never run together (Lane B's live run of 29 Dec 2026,
 * rule D2: the Case file read "Filing a claim (most people): $108 From Friday, January 1, 2027: $117.").
 */
export function feeLineParts(fee: Fee, label: string = fee.label): { label: string; amount: string; end: string; change: string | null } {
  const change = feeChangeWords(fee);
  return { label: `${label}: `, amount: `$${fee.amount}`, end: change ? "." : "", change };
}

/** One fee as a line of the court fees guide: "Filing a defence: $77. From Friday, January 1, 2027: $83." */
export function feeLine(fee: Fee): string {
  const parts = feeLineParts(fee);
  return `${parts.label}${parts.amount}.${parts.change ? ` ${parts.change}` : ""}`;
}

/**
 * One day inside every period of every fee, oldest first (the day before the first change, then each change day): a
 * list built for every day the fees can differ, such as the content inventory, uses each of these days.
 */
export function feeDays(): string[] {
  const starts = [...new Set(FEE_ITEMS.flatMap((item) => item.periods.map((period) => period.from)).filter((day): day is string => day !== null))].sort();
  if (!starts.length) return [todayInOntario()];
  // The last day of the earliest period that ends: the day before the first change (each period's `until`).
  const before = FEE_ITEMS.flatMap((item) => item.periods.map((period) => period.until)).filter((day): day is string => day !== null).sort()[0];
  return before ? [before, ...starts] : starts;
}
