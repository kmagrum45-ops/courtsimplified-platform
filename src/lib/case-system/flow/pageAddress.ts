/**
 * THE TWO PAGES' ADDRESSES (site owner, 1 Dec 2026: the Small Claims flow is two pages). Page 1, "Your case", is the home
 * page's Small Claims start (/?path=small-claims), where the location, the story and every question still missing are;
 * page 2, "Your case, together", is the builder's results address (?step=results), which the case page's "Show my next
 * step" already opens. Every link between them is built here, so none drops the case: a query-only link ("?step=review")
 * replaced the whole query and opened "Opening your cases..." with no case (found 1 Dec 2026).
 *
 * A link to one question on page 1 ends in its anchor (#q-<question id>): the question it names, never My cases.
 */
export type CaseAddress = { caseId: string | null; flowId: string | null };

const which = ({ caseId, flowId }: CaseAddress): string => (caseId ? `caseId=${encodeURIComponent(caseId)}` : flowId ? `intake=${encodeURIComponent(flowId)}` : "");

/** The anchor of one question on page 1 (its element's id). */
export const questionAnchor = (questionId: string): string => `q-${questionId.replace(/[^A-Za-z0-9_-]/g, "-")}`;

/**
 * The other party's own entry in page 1's Parties step (PartiesStep.tsx), where their name and address are changed: the
 * place "Change" beside their name or "Their address" opens (owner, round of 18 Dec 2026, E2: T1's Change jumped to the
 * top of page 1).
 */
export const OTHER_PARTY_QUESTION = "other-party";

/**
 * The page-1 box the case page's `?change=<fact>` names, for a party (CaseFilePanel.tsx): the other party's entry, or the
 * Parties step. Any other fact has no box of its own here, and page 1 opens as it does.
 */
export function changeQuestionOf(change: string | null | undefined): string | undefined {
  if (change === "otherParty") return OTHER_PARTY_QUESTION;
  if (change === "parties") return "parties";
  return undefined;
}

/** Page 1 of this case; with a question id, that question. */
export function pageOneHref(at: CaseAddress, questionId?: string): string {
  const id = which(at);
  return `/?path=small-claims${id ? `&${id}` : ""}${questionId ? `#${questionAnchor(questionId)}` : ""}`;
}

/** Page 2 of this case. */
export function pageTwoHref(at: CaseAddress): string {
  const id = which(at);
  return `/builder?path=small-claims${id ? `&${id}` : ""}&step=results`;
}

/**
 * "Your case, together" for a case in its own court (site owner, 9 Dec 2026, decision 1 after #715: the conditional deadline's
 * link): page 2 for Small Claims; for Civil and Family, the builder under that court (the case page's builderHref address).
 * The one address every "If <date> is right" sentence links to (app/_components/IfRightDeadline.tsx).
 */
export function togetherHref(at: CaseAddress, court: string | null | undefined): string {
  if (court !== "civil" && court !== "family") return pageTwoHref(at);
  const id = which(at);
  return `/builder?${id ? `${id}&` : ""}path=${court}`;
}

/**
 * The page 1 question a form box's missing fact names (forms/formMap.ts: each box carries the fact it reads). An answer's
 * own question (answers["sc-own-claim-for"]) is that question; the claim's amount is the amount question; the parties and
 * the story have their own places on page 1 (q-parties, q-story). Until 1 Dec 2026 a box only knew one of three places, so
 * "what your own claim is for" said "Add the amount" and went to My cases.
 */
export function questionOfFormFact(addAt: "parties" | "amount" | "story", fact: string): string {
  const answer = /answers\["([^"]+)"\]/.exec(fact);
  if (answer) return answer[1];
  if (addAt === "parties") return "parties";
  if (addAt === "story") return "story";
  return "sc-amount-claimed";
}
