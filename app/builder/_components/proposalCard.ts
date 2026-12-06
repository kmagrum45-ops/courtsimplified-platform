import { sideWordOf } from "@/src/lib/case-system/caseFile/side";
import { firstWordedDate } from "../../../src/lib/case-system/dates";
import { formatRecordedAmount } from "../../../src/lib/case-system/format/recordedAmount";
import { factsOfQuestion } from "../../../src/lib/case-system/caseFile/factsOfQuestion";
/**
 * How the "Here's what I understood" card reads (2026-10-13).
 *
 * The walkthrough's ice-slip case (her own words: "i slipped ... this happened
 * january 13 2025") scored "asks twice" because the card printed each bank
 * question as a question -- "Are you the person or business bringing this
 * claim, or the one responding to a claim?" -- and showed the same date twice,
 * once as "when did it happen" and once as "the injury date". The answers
 * were already filled in from her story; the card just read like a
 * questionnaire.
 *
 * So the card states what was understood ("Your side: Bringing the claim"),
 * and two date answers that name the same day are shown once and confirmed
 * together. Nothing changes about what is saved: each question still gets its
 * own confirmed answer, exactly as before.
 *
 * Pure: no browser, no network, no model.
 */

/** What the card calls each answer. A question not listed shows its own text. */
export const CARD_LABELS: Record<string, string> = {
  "sc-orient-when-happened": "When it happened",
  "sc-orient-role": "Your side",
  "sc-orient-dispute-category": "What it's about",
  "sc-amount-claimed": "The amount",
  "sc-claim-filed": "Whether a claim has been filed",
  "sc-defendant-served": "Whether the other side has been served",
  "sc-defence-filed": "Whether a defence has been filed",
  "sc-defendant-claim-received": "Whether you were served with a claim",
  "sc-defendant-defence-filed": "Whether you filed a defence",
  "sc-defendant-outcome": "What you want to happen with the claim",
  "sc-defendant-service-method": "How you were served",
  "sc-defendant-counterclaim": "A claim of your own against them",
  "sc-evidence-available": "What proof you have",
  "sc-remedy-sought": "What you're asking the court to order",
  "sc-date-injury": "The date of the injury",
  "sc-date-claim-served": "The date the claim was served",
  "sc-date-claim-issued": "The date the claim was issued",
  "sc-date-defence-filed": "The date the defence was filed",
  "sc-date-settlement-conference": "The settlement conference date",
};

/*
 * The person RESPONDING to the claim (walkthrough run 38525903567, SD: "The
 * date the claim was served: September 28" for "i got the plaintiffs claim in
 * the mail on september 28"). That is the day the claim reached them; when
 * service counts depends on how it was served (mail counts on the fifth day
 * after mailing, r. 8.07 (2)), which the next-step card works out. So the
 * label says what the day is, not that it is the day of service.
 */
export const RESPONDING_CARD_LABELS: Record<string, string> = {
  "sc-date-claim-served": "The day the claim reached you",
};

/**
 * A held answer in words, as the card and the chat's summary show it: an amount as the rest of the site shows one
 * ("$1,500.00", formatRecordedAmount; Chrome check of #550, 2.6), words that are not a plain sum as written.
 */
export function answerWords(questionId: string, value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  const words = String(value ?? "");
  return factsOfQuestion(questionId).includes("amount") ? formatRecordedAmount(words) || words : words;
}

export function cardLabel(questionId: string, questionText: string, side: { responding?: boolean } = {}): string {
  return (side.responding ? RESPONDING_CARD_LABELS[questionId] : undefined) ?? CARD_LABELS[questionId] ?? questionText;
}

/**
 * Whether the person is responding to the claim: the intake's recorded side
 * (`facts.role`), or a side answer ("sc-orient-role") confirmed or on the card.
 */
export function respondingFromAnswers(
  answers: readonly { questionId: string; answer?: string; answerText?: string; keep?: boolean }[],
  facts: { role?: unknown } = {},
): boolean {
  if (sideWordOf(facts.role) === "responding") return true;
  const side = answers.find((item) => item.questionId === "sc-orient-role" && item.keep !== false);
  return sideWordOf(side?.answer ?? side?.answerText) === "responding";
}

type Draft = { questionId: string; answer: string; keep: boolean };

/** "January 13, 2025, at 2 pm" -> "2025-01-13". Null when there is no full day (dates.ts). */
export function dayOf(answer: string): string | null {
  return firstWordedDate(answer)?.iso ?? null;
}

const isDateQuestion = (questionId: string) => questionId === "sc-orient-when-happened" || questionId.startsWith("sc-date-");

/**
 * For each draft, the index of the earlier draft it is shown with, or -1 when
 * it gets its own row: two date answers naming the same full day are one row.
 */
export function sameDayAs(drafts: readonly Draft[]): number[] {
  return drafts.map((draft, index) => {
    if (!isDateQuestion(draft.questionId)) return -1;
    const day = dayOf(draft.answer);
    if (!day) return -1;
    return drafts.findIndex((other, otherIndex) => otherIndex < index && isDateQuestion(other.questionId) && dayOf(other.answer) === day);
  });
}

/**
 * The drafts as confirmed: a row shown with another takes that row's tick,
 * and, if the person changed the day there, the changed answer.
 */
export function confirmedDrafts<T extends Draft>(drafts: readonly T[], shownWith: readonly number[], originals: readonly string[]): T[] {
  return drafts.map((draft, index) => {
    const lead = shownWith[index];
    if (lead === undefined || lead < 0) return draft;
    const leader = drafts[lead];
    const edited = leader.answer.trim() !== (originals[lead] ?? "").trim();
    // The choice made on the shown row (Yes / No / not sure) is the hidden row's too.
    const choice = "choice" in leader ? { choice: (leader as { choice?: unknown }).choice } : {};
    return { ...draft, keep: leader.keep, ...choice, answer: edited ? leader.answer : draft.answer } as T;
  });
}
