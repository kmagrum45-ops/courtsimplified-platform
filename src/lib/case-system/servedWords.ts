/**
 * Words saying the person was SERVED (given court papers). A date in such a sentence is the day served, its own fact
 * (servedDate), never the day the dispute happened (Chrome check of #547 at 0e0f7e9, G3a). One rule, read by every story
 * reader that suggests "When it happened" (intakeReview.ts whenItHappened, storyAnswerProposals.ts).
 */
import { sentenceAt } from "./sentences";

// Handed, given or received the papers, the person the one given them ("I was handed a plaintiff's claim in person on
// November 13 2026": T2, round of 10 Dec 2026, Part 1.5, was held as "When it happened"); a phone's curly apostrophe too;
// never "I handed the papers to the clerk".
export const SERVED_WORDS = /\b(?:(?:was|were|been|got|get|being)\s+served|served\s+(?:me|us|on\s+me|on\s+us)|service\s+of\s+(?:the|a|their|his|her)\s+(?:claim|papers|application|statement|motion)|(?:(?:was|were|been|got|get|being)\s+(?:handed|given)|(?:handed|gave)\s+(?:me|us)|(?:i|we)\s+(?:got|received))\s+(?:(?:a|the|some|their|his|her)\s+)?(?:court\s+)?(?:papers|plaintiff['’]?s?\s+claim|statement\s+of\s+claim|claim|application))\b/i;

/** Whether the date at `index` sits in a sentence about being served (the shared sentence reader, sentences.ts). */
export function servedDateAt(text: string, index: number): boolean {
  const sentence = sentenceAt(text, index);
  return SERVED_WORDS.test(sentence ? sentence.text : text);
}
