import { UUID_PATTERN } from "../events/caseEventRequest";
/** One bounded contract for the front door and its API; never trim away facts. */
export const MAX_UNDERSTAND_TEXT = 48_000;
/**
 * One answer to a home question. `id` is the site's own question id (caseFile/factQuestions.ts): the card keeps answers by
 * it (19 Nov 2026). Answers saved before then carry only the question and the answer.
 */
export type UnderstandingAnswer = { id?: string; question: string; answer: string };

export function understandingInputError(story: string, city: string, answers: readonly UnderstandingAnswer[]): string | null {
  if (story.trim().length < 10) return "Please describe your situation in at least 10 characters.";
  if (story.length > 6_000 || city.length > 120 || answers.length > 200 ||
      answers.some((item) => item.question.length > 400 || item.answer.length > 1_000) ||
      story.length + city.length + answers.reduce((n, item) => n + item.question.length + item.answer.length + 10, 0) > MAX_UNDERSTAND_TEXT) {
    return "This request is too long to process together. Your text is still here. Each answer can contain up to 1,000 characters, with up to 48,000 characters in total.";
  }
  return null;
}

/**
 * The page's request: which saved case to read (rule R5, 7 Dec 2026: the route reads every fact from the saved case, never from
 * the browser), and the page's own id for this reading, under which the route keeps the result for the page to fetch if its
 * request drops (site owner, 21 Dec 2026). Both UUIDs; nothing else.
 */
type Body = { caseId: string; readingId?: string };

export function isUnderstandingBody(value: unknown): value is Body {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const body = value as Record<string, unknown>;
  const keys = Object.keys(body);
  return keys.every((key) => key === "caseId" || key === "readingId") && typeof body.caseId === "string" && UUID_PATTERN.test(body.caseId) &&
    (body.readingId === undefined || (typeof body.readingId === "string" && UUID_PATTERN.test(body.readingId)));
}
