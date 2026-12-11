/**
 * THE STORY'S DATES, BY THE STEP PAGE'S DATE QUESTION: the one reader every page uses (site owner, 10 Dec 2026: "the second
 * story-date reader … go through the date owner (storyReadOf); delete the separate reads"). Page 2, the case page's
 * next-step card and the municipal notice read the story's dates here, and nowhere else.
 *
 * Where the case's own reading (flow/storyStated.ts storyReadOf: the checked AI reading first, the rules reader second)
 * holds a date for a moment, that date is the answer for the moment's questions (the case file's map, caseFile.ts
 * DATE_QUESTIONS_OF), so page 2 never offers a different day than the Overview, Case file and deadline show (measured 10 Dec
 * 2026: 19 of the 29 acceptance stories disagreed; T1's page 2 offered the demand letter's September 20 for the day of the
 * purchase, August 15). A month with no day fills nothing and is asked (site owner, 8 Dec 2026, decision 1). Every other
 * date question (service, the defence, a conference, …) is read by the per-question part (casePosition.ts
 * storyHintsForDates), called by this file alone (test:one-decider). The Timeline is read with the story: the family chat
 * keeps the day a respondent was served there (SERVED_LINE), and that line stays the person's own answer.
 *
 * Pure. A suggestion the person confirms or changes on the page (s. 4); states no law.
 * Asserted by `npm run test:story-answers` (and test:one-decider, that no page calls the part directly).
 */
import { DATE_QUESTIONS_OF, type CaseFile } from "./caseFile";
import { storyReadOf } from "../flow/storyStated";
import { SERVED_LINE, storyHintsForDates, storyWithTimeline, type StoryHint } from "../casePosition";
import { dateSpans, firstWordedDate, isRealIsoDate } from "../dates";
import { parseUserDate } from "../deadlines/deadlineEvents";
import { sentences } from "../sentences";

/** What the reader needs of a case file: its story and its checked reading. A page with no case file yet (the Civil form
 *  while the person is still typing) passes `{ storyText }`. */
export type StoryOfFile = Pick<CaseFile, "storyText" | "savedStory" | "readStated">;

export function storyDatesOf(file: StoryOfFile | null | undefined, timeline?: string | null, now: Date = new Date()): Record<string, StoryHint> {
  const story = (file?.storyText || file?.savedStory || "").trim();
  const hints = storyHintsForDates(storyWithTimeline(story, timeline), now);
  if (!story) return hints;
  const read = storyReadOf(file as CaseFile);
  const storySentences = sentences(story);
  for (const [fact, questionIds] of Object.entries(DATE_QUESTIONS_OF)) {
    const held = read[fact];
    if (!held || typeof held.value !== "string" || !held.value.trim() || !questionIds?.length) continue;
    const iso = isRealIsoDate(held.value) ? held.value : parseUserDate(held.value);
    const quote = sentenceOfDate(storySentences, held.quote, iso) ?? held.quote;
    const hint: StoryHint = { quote: quote.length > 240 ? `${quote.slice(0, 237)}…` : quote, value: iso, ...(iso ? {} : { mentionsDate: true }) };
    for (const id of questionIds) {
      // The person's own answer in the Timeline (the family chat's service line) stays theirs.
      if (hints[id]?.quote.startsWith(SERVED_LINE.trim())) continue;
      hints[id] = hint;
    }
  }
  return hints;
}

/** The story's sentence a held date came from: the one holding the reading's quote, else the one writing that day. */
function sentenceOfDate(storySentences: string[], quote: string, iso: string | null): string | null {
  const words = quote.trim().toLowerCase();
  if (words.length >= 6 && words !== iso) {
    const holding = storySentences.find((sentence) => sentence.toLowerCase().includes(words));
    if (holding) return holding;
  }
  if (!iso) return null;
  return storySentences.find((sentence) => dateSpans(sentence).some((span) => parseUserDate(firstWordedDate(span.source)?.source ?? span.source) === iso)) ?? null;
}
