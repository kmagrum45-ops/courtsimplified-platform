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

/**
 * Words saying THE PERSON THEMSELF was served: "I" or "we" served, handed or given the papers, or someone served, handed or
 * gave them to "me" or "us". Stricter than SERVED_WORDS, which also hears "he was served on May 5": that sentence keeps its
 * date out of "When it happened", but it is never the person's own served day (review, 2026-10-13: "he was served on may 5"
 * and "i served my ex on september 3" were offered as their own service date). Read by the one reader of the person's
 * served day (app/builder/_components/storyAnswers.ts, the rules reader's servedDate) and of family papers served on them.
 * Moved here from storyAnswers.ts so both served-words rules sit in one file; "I was handed a Plaintiff's Claim" added
 * (Lane B's regression of 30 Dec 2026, S3, R56/R86: SERVED_WORDS heard it and kept its date out of "When it happened",
 * this rule did not, so the day was neither offered nor kept, and page 1 asked it). Every person-served sentence
 * SERVED_WORDS hears, this rule hears too (test:served-papers).
 */
const PAPER = String.raw`(?:(?:a|an|the|some|their|his|her) )?(?:court )?(?:papers|application|plaintiff['’]?s? claim|statement of claim|claim)`;
export const PERSON_SERVED_WORDS = new RegExp(
  String.raw`\b(?:(?:i|we)(?:'ve|’ve|ve| have| had)?(?: just)?(?: (?:got|was|were|been))+(?: just)? served|served (?:on )?(?:me|us)|(?:a )?process server (?:gave|handed|served|brought) (?:me|us)|(?:gave|handed) (?:me|us) ${PAPER}` +
    String.raw`|(?:i|we)(?:'ve|’ve|ve| have| had)?(?: just)?(?: (?:got|was|were|been))+(?: just)? (?:handed|given) ${PAPER}|(?:i|we) (?:just )?(?:got|received) (?:(?:a|the|some) )?(?:court )?(?:papers|application|statement of claim|plaintiff['’]?s? claim))\b`,
  "i",
);

/** Whether the date at `index` sits in a sentence about being served (the shared sentence reader, sentences.ts). */
export function servedDateAt(text: string, index: number): boolean {
  const sentence = sentenceAt(text, index);
  return SERVED_WORDS.test(sentence ? sentence.text : text);
}
