/**
 * The boxes the Small Claims forms after judgment share (Lane B, 11 Dec 2026): Creditor No. 1 and Debtor No. 1 on Forms
 * 20C, 20D and 20E, and the debtor's names where a form says whom the judgment, writ or garnishment is against (11B,
 * 20C, 20D, 20E). The steps that list these forms are the plaintiff's (nextStepPractical.ts "plaintiff:…"), so the
 * creditor is the person's own side (FormContext.plaintiffs) and the debtor the other side (FormContext.defendants).
 *
 * The debtor is named only when the record holds exactly one defendant: with more than one, which of them the judgment
 * is against is not held, so those boxes are filled by hand (the rule Form 11B set on 11 Dec 2026, moved here so every
 * form names the debtor the same way).
 *
 * Pure. States no law.
 */
import { partyName, type Party } from "../../parties/parties";
import type { BoxEntry, FormContext } from "../formMap";
import { addressLine } from "../formContext";
import { FORM_BOX_WHY } from "../../copy/formBoxCopy";
import { partyBoxes, type PartyBoxNames } from "../partyBoxes";

const text = (value: string | undefined) => (value ?? "").trim();
const debtor = (ctx: FormContext): Party | undefined => ctx.defendants[0];
const company = (ctx: FormContext) => debtor(ctx)?.kind === "company";
/** More than one defendant held: which of them the order is against is not held. */
export const moreThanOneDefendant = (ctx: FormContext): string | null => (ctx.defendants.length > 1 ? FORM_BOX_WHY.fillByHand : null);
/** The reason beside a box that names a person (a first or second name), or asks for an individual's money, when the party is a company. */
export const NOT_FOR_COMPANY = FORM_BOX_WHY.notForCompany;
const notForCompany = (ctx: FormContext): string | null => moreThanOneDefendant(ctx) ?? (company(ctx) ? NOT_FOR_COMPANY : null);

/** The "listed on attached Form 1A" tick for the person's own side: ticked with more than one plaintiff. */
export const morePlaintiffsTick: BoxEntry = { kind: "fill", fact: "parties: more than one plaintiff", read: (ctx) => ctx.plaintiffs.length > 1, missing: { what: "", addAt: "parties" } };

/** Creditor No. 1: the first party on the person's own side, with their address and representative. */
export function creditorBoxes(names: PartyBoxNames): Record<string, BoxEntry> {
  return partyBoxes(names, (ctx) => ctx.plaintiffs[0], "plaintiffs[0]", "the creditor", true);
}

type RepNames = "repName" | "repLso" | "repStreet" | "repCity" | "repProvince" | "repPhone" | "repPostalCode" | "repEmail";
const REP_KEYS: readonly RepNames[] = ["repName", "repLso", "repStreet", "repCity", "repProvince", "repPhone", "repPostalCode", "repEmail"];

/**
 * Debtor No. 1: the only defendant, with their address (and representative, where the form has those boxes); every box
 * filled by hand with more than one defendant. `moreTick` is the form's "listed on attached Form 1A" box for debtors,
 * if it has one: unticked with one defendant, by hand with more.
 */
export function onlyDebtorBoxes(names: Omit<PartyBoxNames, RepNames> & Partial<Pick<PartyBoxNames, RepNames>>, moreTick?: string): Record<string, BoxEntry> {
  const unused = (key: RepNames) => `__unused:${key}`;
  const full = { ...Object.fromEntries(REP_KEYS.map((key) => [key, names[key] ?? unused(key)])), ...names } as PartyBoxNames;
  const entries = Object.entries(partyBoxes(full, debtor, "defendants[0]", "the debtor", false)).filter(([box]) => !box.startsWith("__unused:"));
  const out: Record<string, BoxEntry> = Object.fromEntries(entries.map(([box, entry]) => [box, entry.kind === "fill"
    ? { ...entry, blankWhen: (ctx: FormContext) => moreThanOneDefendant(ctx) ?? entry.blankWhen?.(ctx) ?? null }
    : entry]));
  if (moreTick) out[moreTick] = { kind: "fill", fact: "parties: the only defendant (no other debtor)", read: () => false, missing: { what: "", addAt: "parties" }, blankWhen: moreThanOneDefendant };
  return out;
}

/** The debtor's names where the form says whom it is against (no address): the only defendant's, by hand with more. */
export function onlyDebtorNameBoxes(names: { last: string; first: string; second: string; aka?: string }): Record<string, BoxEntry> {
  const out: Record<string, BoxEntry> = {
    [names.last]: {
      kind: "fill", fact: "defendants[0].lastName | defendants[0].companyName (the only defendant)",
      read: (ctx) => { const p = debtor(ctx); if (!p) return null; return company(ctx) ? text(p.details.companyName) || partyName(p) : text(p.details.lastName); },
      missing: { what: "the defendant's last name, or the company's name", addAt: "parties" }, blankWhen: moreThanOneDefendant,
    },
    [names.first]: { kind: "fill", fact: "defendants[0].firstName", read: (ctx) => text(debtor(ctx)?.details.firstName), missing: { what: "the defendant's first name", addAt: "parties" }, blankWhen: notForCompany },
    [names.second]: { kind: "fill", fact: "defendants[0].secondName", read: (ctx) => text(debtor(ctx)?.details.secondName), missing: { what: "the defendant's second name", addAt: "parties" }, optional: true, blankWhen: notForCompany },
  };
  if (names.aka) out[names.aka] = { kind: "fill", fact: "defendants[0].alsoKnownAs", read: (ctx) => text(debtor(ctx)?.details.alsoKnownAs), missing: { what: "other names the defendant is known by", addAt: "parties" }, optional: true, blankWhen: moreThanOneDefendant };
  return out;
}

/** One name for a whole side, when the side holds exactly one party: the creditor or the debtor named in a sentence. */
export const onlyNameOf = (pick: (ctx: FormContext) => readonly Party[]) => (ctx: FormContext): string | null => {
  const parties = pick(ctx);
  return parties.length === 1 ? partyName(parties[0]) || null : null;
};

/** That party's address on one line, when the side holds exactly one party and a street (a city alone is not an address). */
export const onlyAddressOf = (pick: (ctx: FormContext) => readonly Party[]) => (ctx: FormContext): string | null => {
  const parties = pick(ctx);
  return parties.length === 1 && text(parties[0].details.street) ? addressLine(parties[0]) || null : null;
};
