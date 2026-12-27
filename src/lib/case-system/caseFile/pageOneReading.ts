/**
 * WHAT ANSWERS EACH PAGE-1 QUESTION FROM THE STORY (site owner's fix list of 22 Dec 2026, item 5: "Never ask what the
 * reading holds: build a map from every page-1 question (every kind) to the reading fact that answers it, with a CI check
 * that every question has one; a question shows only if its fact is missing. T5: \"Do you have a written estimate?\" must
 * not show." Places list: docs/status/places/fix-never-ask-what-reading-holds.md).
 *
 * Every question page 1 can ask (each FLOW_QUESTIONS id by side, missingFacts.ts, and each date question a Small Claims
 * step asks, casePosition.ts dateQuestionsForStep) is here, by its id, with what answers it from the story:
 *
 *   slot      a case-file slot the story's facts are offered into (flow/storyStated.ts STATED_FACTS): offered, it is not
 *             asked (missingFacts.ts flowQuestions).
 *   extra     a story fact with no slot (STATED_EXTRAS), held under its own answer id.
 *   kind      the reading's kinds (flow/storyAnswers.ts kindRead).
 *   reading   a fact the checked reading reads (readingStated.ts READ_FACTS; "servedDate" is the rules reader's), held as
 *             the question's answer by flow/storyAnswers.ts storyAnswers, the way `held` says, while page 1 asks it.
 *   code      the story's own words read by code (caseFile/cpaQuestions.ts): `asks` says whether page 1 still asks it.
 *
 * Whatever is held is "from your story, not yet confirmed" until the person confirms it on page 2 (s. 4): it fills no form
 * box and counts no deadline before then. test:never-ask-what-reading-holds checks every page-1 question has an entry and
 * that a reading fact held stops its question. Pure: no React, no network, no AI call. States no law.
 */
import type { CaseFile } from "./caseFile";
import { asksLetterCancelled, asksStartInWriting } from "./cpaQuestions";

/** How a reading fact is held as a question's answer. */
export type HeldAs = "yes-no" | "words" | "date" | "amount" | "office" | "own-claim-party";

export type PageOneAnswer =
  | { by: "slot"; fact: string }
  | { by: "extra"; fact: string }
  | { by: "kind" }
  | { by: "reading"; fact: string; held: HeldAs }
  // The story's own words, read by code (caseFile/cpaQuestions.ts): `asks` is false when they answer it (the start day's own
  // sentence names the agreement; the story says it cancelled), and page 1 does not ask it. Items 5 and 6 of L-1, 27 Dec 2026.
  | { by: "code"; fact: string; asks: (file: CaseFile, kind: string | null | undefined) => boolean };

/** The rules reader's facts a page-1 question may be held from (flow/storyStated.ts storyReadOf reads them too). */
export const RULES_READER_FACTS: readonly string[] = ["servedDate"];

export const PAGE_ONE_READING: Readonly<Record<string, PageOneAnswer>> = {
  // FLOW_QUESTIONS (missingFacts.ts), in its order.
  "sc-orient-dispute-category": { by: "kind" },
  "sc-orient-when-happened": { by: "slot", fact: "whenHappened" },
  "sc-amount-claimed": { by: "slot", fact: "amount" },
  "sc-remedy-sought": { by: "slot", fact: "wants" },
  "sc-defendant-outcome": { by: "reading", fact: "outcome", held: "words" },
  "sc-defendant-served": { by: "reading", fact: "claimServed", held: "yes-no" },
  "sc-date-claim-issued": { by: "reading", fact: "claimIssuedDate", held: "date" },
  "sc-date-defendants-claim-served": { by: "slot", fact: "claimAgainstYouServedDate" },
  "sc-court-office": { by: "reading", fact: "courtLocation", held: "office" },
  "sc-claim-number": { by: "reading", fact: "courtFileNumber", held: "words" },
  "sc-claim-number-issued": { by: "reading", fact: "courtFileNumber", held: "words" },
  "sc-defendant-defence-filed": { by: "slot", fact: "defenceFiled" },
  "sc-defence-filed": { by: "slot", fact: "defenceFiled" },
  "sc-defamation-publication-details": { by: "reading", fact: "publication", held: "words" },
  "sc-defamation-newspaper-or-broadcast": { by: "reading", fact: "publishedInNewspaperOrBroadcast", held: "yes-no" },
  "sc-contractor-completion-date": { by: "extra", fact: "completionDate" },
  "sc-contractor-notice-before-replacement": { by: "reading", fact: "noticeToContractor", held: "yes-no" },
  "sc-estimate-exceeded": { by: "reading", fact: "estimateExceeded", held: "yes-no" },
  "sc-start-date-in-writing": { by: "code", fact: "startDateWritten", asks: asksStartInWriting },
  "sc-letter-cancelled": { by: "code", fact: "letterCancelled", asks: asksLetterCancelled },
  "sc-defendant-response-facts": { by: "extra", fact: "responseFacts" },
  "sc-defendant-admission-payment": { by: "reading", fact: "admission", held: "words" },
  "sc-own-claim-amount": { by: "reading", fact: "ownClaimAmount", held: "amount" },
  "sc-own-claim-for": { by: "reading", fact: "ownClaimFor", held: "words" },
  "sc-own-claim-against": { by: "reading", fact: "ownClaimParty", held: "own-claim-party" },
  "sc-own-claim-connection": { by: "reading", fact: "ownClaimConnection", held: "words" },
  "sc-evidence-available": { by: "slot", fact: "evidence" },
  "sc-defendant-response-evidence": { by: "slot", fact: "evidence" },
  // The date questions a Small Claims step asks (casePosition.ts dateQuestionsForStep), not already above.
  "case-date-act-or-omission": { by: "slot", fact: "whenHappened" },
  "sc-date-injury": { by: "slot", fact: "whenHappened" },
  "sc-date-claim-served": { by: "reading", fact: "servedDate", held: "date" },
  "sc-date-defence-filed": { by: "extra", fact: "defenceFiledDate" },
  "sc-date-settlement-conference": { by: "slot", fact: "conferenceDate" },
  "case-date-defence-served": { by: "reading", fact: "defenceServedDate", held: "date" },
  "case-date-motion-hearing-date": { by: "reading", fact: "motionHearingDate", held: "date" },
  "case-date-order-made": { by: "reading", fact: "orderMadeDate", held: "date" },
  "case-date-sc-dismissal-notice-received": { by: "reading", fact: "dismissalNoticeDate", held: "date" },
  "case-date-trial-date": { by: "reading", fact: "courtDate", held: "date" },
  "sc-date-learned-of-judgment": { by: "reading", fact: "learnedOfJudgmentDate", held: "date" },
};
