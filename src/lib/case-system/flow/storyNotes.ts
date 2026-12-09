/**
 * The notes beside facts read from the story, for ONE page (the one owner; docs/status/places/fix-b0-part2.md, "a story
 * sentence is quoted once on a page").
 *
 * Each story sentence is quoted once on a page (the site owner's shown-once rule). Several facts are often read from one
 * sentence (story 4: what was agreed, what was paid, the contract price and "Paid by you" all from "In May 2026 I paid
 * Testfix Appliance Repair Ltd. $1,850 to fix my fridge."), and on 41db6cb6 every line quoted it again: 120 pages failed
 * the full run's rules (f) and (p). So a page makes one of these per render and calls it in the page's order: the first
 * note on a sentence quotes it; a later one quotes only the sentences not yet quoted, or none, and still says "from your
 * story, not yet confirmed" (or "worked out from your story").
 */
import { sentences } from "../sentences";
import { STORY_NOT_CONFIRMED, STORY_SAYS, WORKED_OUT_FROM, WORKED_OUT_NOT_CONFIRMED } from "../copy/flowCopy";

/** A fact held from the story and not yet confirmed (caseFile.ts StoryPending). */
export type StoryNoteMark = { quote: string; workedOut?: true };

/** Comparable words of a sentence: case, quotes, spaces and its closing stop ignored. */
const comparable = (text: string) => text.toLowerCase().replace(/[“”"‘’']/g, "").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");

export type StoryNotes = {
  /** The note beside a fact held from the story, quoting only the sentences this page has not quoted yet. */
  pending: (mark: StoryNoteMark) => string;
  /** The story's sentence beside a confirmed figure (STORY_SAYS), or null when this page already quoted it. */
  says: (sentence: string) => string | null;
};

/** One page's story notes. Make it once per render; call it in the order the page shows its lines. */
export function storyNotesForPage(): StoryNotes {
  const quoted: string[] = [];
  const notYetQuoted = (quote: string): string => {
    const parts = sentences(quote).map((part) => part.trim()).filter(Boolean);
    const fresh = parts.filter((part) => {
      const words = comparable(part);
      return words !== "" && !quoted.some((already) => already.includes(words));
    });
    quoted.push(...fresh.map(comparable));
    return fresh.join(" ");
  };
  return {
    pending: (mark) => {
      const quote = notYetQuoted(mark.quote);
      if (mark.workedOut && mark.quote.trim()) return quote ? WORKED_OUT_FROM(quote) : WORKED_OUT_NOT_CONFIRMED;
      return STORY_NOT_CONFIRMED(quote);
    },
    says: (sentence) => {
      const quote = notYetQuoted(sentence);
      return quote ? STORY_SAYS(quote) : null;
    },
  };
}
