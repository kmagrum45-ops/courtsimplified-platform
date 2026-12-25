/**
 * THE CASE'S MONEY, EACH VALUE ONCE (the owner's live test of T5, 24 Dec 2026, item 4: "'Your case, together': no repeated
 * values. One Money group: agreed/estimate, charged, paid, claimed, each once; the claim's breakdown as separate lines ($1,460,
 * $6,850, $165, $420). Merge 'Amount'/'What you want', 'What was agreed'/'Contract price', 'What was paid'/'Paid by you'.").
 *
 * One rule for page 2 (flow/reviewLines.ts, drawn by CaseTogether.tsx) and the Overview (CaseFilePanel.tsx, through
 * storyLines.ts heldExtraLines): a money line whose every dollar figure its pair's line already shows is folded into that line.
 * The pair's line carries both labels and is drawn once; the folded line's value is still held, still confirmed by "Yes, this
 * is right", still found by its fact. "What you want" folds into the amount when its figures are the amount and the claim's
 * parts (amounts.ts amountBreakdownOf: the parts, by code, from the person's own sentence; drawn as separate lines under the
 * amount). Nothing is folded when a figure would be lost. Pure: no AI.
 */
import { slotText, type CaseFile } from "./caseFile";
import { extraHeld } from "./flowAnswers";
import { amountBreakdownOf } from "./amounts";
import { dollarFiguresIn } from "../format/dollarFigures";

/** Each fact that may fold, and the line it folds into. */
export const MONEY_PAIRS = [
  { fact: "contractPrice", into: "agreementTerms" },
  { fact: "amountPaid", into: "paymentHistory" },
  { fact: "wants", into: "amount" },
] as const;

/** The Money group's order (item 4: agreed or estimated, paid, claimed), then the rest as listed. */
export const MONEY_ORDER: readonly string[] = ["agreementTerms", "contractPrice", "estimateExceeded", "paymentHistory", "amountPaid", "amount", "wants", "claimAgainst", "interestFrom", "interestUnder", "interestRate", "admission", "ownClaimAmount"];

/** The place of a fact in the Money group (MONEY_ORDER), unlisted facts after, as they came. */
export const moneyRank = (fact: string): number => { const at = MONEY_ORDER.indexOf(fact); return at < 0 ? MONEY_ORDER.length : at; };

const centsOf = (text: string): number[] => dollarFiguresIn(text).map((figure) => Math.round(figure.value * 100));

/** The words a money fact holds, as the case file holds them (a slot's text, an extra's answer); "" when none is held. */
function heldWords(file: CaseFile, fact: string): string {
  if (fact === "agreementTerms" || fact === "amount" || fact === "wants") {
    const slot = file[fact];
    return slot && slot.state === "answered" && !slot.removed ? slotText(slot, (iso) => iso) : "";
  }
  const held = extraHeld(file, fact as Parameters<typeof extraHeld>[1]);
  return held && !held.notKnown ? held.words : "";
}

/** The facts folded into another line, by fact: the line they fold into. */
export function moneyFoldsOf(file: CaseFile | null | undefined): Map<string, string> {
  const out = new Map<string, string>();
  if (!file) return out;
  const parts = amountBreakdownOf(file).map((part) => Math.round(part.amount * 100));
  for (const { fact, into } of MONEY_PAIRS) {
    const mine = centsOf(heldWords(file, fact));
    const theirs = heldWords(file, into);
    if (!mine.length || !theirs) continue;
    const shown = new Set([...centsOf(theirs), ...(into === "amount" ? parts : [])]);
    if (mine.every((value) => shown.has(value))) out.set(fact, into);
  }
  return out;
}

/** What "What you want" asks for besides the money, each drawn as its own line under the amount when that line is folded. */
export type AskedBesidesMoney = "costs" | "interest";

/**
 * What the person asks for besides the money, when "What you want" is folded into the amount and its words are therefore
 * not drawn (the owner's live test of T5, 25 Dec 2026, fix 2: "Page 2's Money group shows 'Court costs: asked for' (and the
 * interest line) when the story asks for them"; T5: "... plus pre-judgment and post-judgment interest and court costs.").
 * Costs when its words ask for costs; interest when they ask for interest and no interest line of its own is held (the day it
 * runs from, what it is claimed under, its rate: those lines already show it). Costs first, then interest, as the owner
 * listed them. Nothing when "What you want" is drawn on its own line (its words show it there). Pure: no AI.
 */
export function askedBesidesMoneyOf(file: CaseFile | null | undefined): AskedBesidesMoney[] {
  if (!file || moneyFoldsOf(file).get("wants") !== "amount") return [];
  const words = heldWords(file, "wants");
  const interestHeld = ["interestFrom", "interestUnder", "interestRate"].some((fact) => heldWords(file, fact));
  return [
    ...(/\bcosts?\b/i.test(words) ? (["costs"] as const) : []),
    ...(/\binterest\b/i.test(words) && !interestHeld ? (["interest"] as const) : []),
  ];
}
