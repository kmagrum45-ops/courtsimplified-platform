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
  /**
   * The note beside a fact held from the story, quoting only the sentences this page has not shown yet. `shown`: the words
   * the line itself shows, which are on the page too (a fact held in the story's own sentence, story 1's "On April 20,
   * 2026 I sent them a demand letter …", is never quoted again beside itself: judge on 61c9dce6).
   */
  pending: (mark: StoryNoteMark, shown?: string) => string;
  /** The story's sentence beside a confirmed figure (STORY_SAYS), or null when this page already shows it. */
  says: (sentence: string, shown?: string) => string | null;
  /**
   * Story words another part of the page quotes its own way, ABOVE the notes (the other party's suggestion, "From your
   * story: …", OtherPartySuggestion.tsx): never quoted again (full run 48392844788 on 3d153062, stories 8 and 8b).
   */
  seen: (text: string) => void;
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
    pending: (mark, shown = "") => {
      notYetQuoted(shown);
      const quote = notYetQuoted(mark.quote);
      if (mark.workedOut && mark.quote.trim()) return quote ? WORKED_OUT_FROM(quote) : WORKED_OUT_NOT_CONFIRMED;
      return STORY_NOT_CONFIRMED(quote);
    },
    says: (sentence, shown = "") => {
      notYetQuoted(shown);
      const quote = notYetQuoted(sentence);
      return quote ? STORY_SAYS(quote) : null;
    },
    seen: (text) => {
      notYetQuoted(text);
    },
  };
}

/**
 * The note for a fact a page shows a second time, in a part of the page that is not its line (the step's dates box under
 * "When it happened"): marked, never quoted again, since its line quotes the sentence (rules (f) and (p)).
 */
export function storyNoteWithoutQuote(mark: StoryNoteMark): string {
  return mark.workedOut && mark.quote.trim() ? WORKED_OUT_NOT_CONFIRMED : STORY_NOT_CONFIRMED("");
}
