/**
 * The notes beside facts read from the story, for ONE page (the one owner; docs/status/places/fix-b0-part2.md, "a story
 * sentence is quoted once on a page").
 *
 * Each story sentence is quoted once on a page (the site owner's shown-once rule). Several facts are often read from one
 * sentence (story 4: what was agreed, what was paid, the contract price and "Paid by you" all from "In May 2026 I paid
 * Testfix Appliance Repair Ltd. $1,850 to fix my fridge."), and on 41db6cb6 every line quoted it again: 120 pages failed
 * the full run's rules (f) and (p). So a page makes one of these per render and calls it in the page's order: the first
 * note on a sentence quotes it; a later one quotes only the sentences not yet quoted, or, when all are quoted above, the
 * words of the sentence that hold its own fact (pieceHolding: R27, "a read fact never shows without its quote", site owner,
 * 24 Dec 2026), and still says "from your story, not yet confirmed" (or "worked out from your story").
 */
import { sentences } from "../sentences";
import { STORY_NOT_CONFIRMED, STORY_OFFERED, STORY_SAYS, WORKED_OUT_FROM, WORKED_OUT_NOT_CONFIRMED } from "../copy/flowCopy";

/** A fact held from the story and not yet confirmed (caseFile.ts StoryPending). */
export type StoryNoteMark = { quote: string; workedOut?: true };

/** Comparable words of a sentence: case, quotes, commas and the like, spaces and its closing stop ignored. */
// A comma inside a number is dropped first ("$500,000" is one word, "$500000"; "$4,000" and "$4000" the same figure), so
// "i paid $500" never sits inside "i paid $500,000" as whole words (second review of 13ee1dde).
const comparable = (text: string) => text.toLowerCase().replace(/[“”"‘’']/g, "").replace(/[.!?]+\s*$/, "").replace(/(\d),(?=\d)/g, "$1").replace(/[,;:()]/g, " ").replace(/\s+/g, " ").trim();

/**
 * Whether `words` sits inside `already` as whole words (everywhere review of 4b1c003b: "i paid $500" sat inside "i paid
 * $5000 for the roof", and "he refused" inside "she refused to pay", by characters, so a different sentence lost its quote).
 */
const holdsWords = (already: string, words: string) => ` ${already} `.includes(` ${words} `);

/** The words that may join two quoted pieces of one sentence without adding a fact of their own. */
const JOINING = new Set(["and", "then", "but", "so", "also", "or"]);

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
  /** Story words a part of the page quotes its own way, BELOW the notes: only the sentences not yet quoted, or "". */
  quote: (text: string) => string;
  /** The note beside a figure the story offers that "Yes" does not confirm (STORY_OFFERED), quoting only what is not yet quoted. */
  offered: (quote: string, shown?: string) => string;
};

/**
 * THE WORDS OF A QUOTED SENTENCE THAT HOLD ONE FACT (R27; site owner, 24 Dec 2026: "a read fact never shows without its
 * quote"). A fact whose sentence a line above already quoted shows the piece of it that holds the fact, never the whole
 * sentence again (rule (f): no sentence of 60+ characters twice on a screen): the clause sharing the most words with the
 * line's own words ("phone 905-555-0162" of "... Ontario L8S 2B7, phone 905-555-0162"), cut around its first shared word to
 * under MOST_PIECE characters, an "…" where it is cut. "" when the line's own words already hold the piece (a line showing
 * the story's sentence is never quoted beside itself: judge on 61c9dce6). Pure.
 */
const MOST_PIECE = 55;
const CLAUSE_BREAK = /[,;:](?=\s)|\s+[-–—]\s+/;
export function pieceHolding(quote: string, shown = ""): string {
  const wordsOf = (text: string) => comparable(text).split(" ").filter((word) => word.length >= 3 || /\d/.test(word));
  const wanted = new Set(wordsOf(shown));
  const score = (text: string) => wordsOf(text).filter((word) => wanted.has(word)).length;
  const best = (pieces: string[]) => pieces.reduce((top, piece) => (score(piece) > score(top) ? piece : top), pieces[0] ?? "");
  const sentence = best(sentences(quote).map((part) => part.trim()).filter(Boolean));
  const clause = best(sentence.split(CLAUSE_BREAK).map((part) => part.trim()).filter(Boolean)).replace(/[.!?]+$/, "");
  if (!clause) return "";
  const tokens = clause.split(/\s+/);
  const first = Math.max(0, tokens.findIndex((token) => wanted.has(comparable(token))));
  let [start, end] = [first, first + 1];
  const fits = (from: number, to: number) => tokens.slice(from, to).join(" ").length < MOST_PIECE;
  for (let grew = true; grew;) {
    grew = false;
    if (end < tokens.length && fits(start, end + 1)) { end += 1; grew = true; }
    if (start > 0 && fits(start - 1, end)) { start -= 1; grew = true; }
  }
  const piece = `${start > 0 ? "… " : ""}${tokens.slice(start, end).join(" ")}${end < tokens.length ? " …" : ""}`;
  const core = comparable(tokens.slice(start, end).join(" "));
  return core && !holdsWords(comparable(shown), core) ? piece : "";
}

/** One page's story notes. Make it once per render; call it in the order the page shows its lines. */
export function storyNotesForPage(): StoryNotes {
  const quoted: string[] = [];
  // A sentence made of pieces this page already quoted, with at most one joining word left ("and"), is quoted already
  // (judge on 3d153062, story b0: "i started work on november3 2026" and "we signed a contract the day before …" on
  // their own lines, then the agreement quoted "i started work on november3 2026 and we signed a contract …" again).
  // Only pieces of three words or more count, so a figure the page shows ("$4,000") never hides a sentence.
  // Anything else left over ("late" in "the contractor finished the work late") is a fact of its own, so the sentence is
  // quoted (everywhere review of 4b1c003b).
  const madeOfQuotedPieces = (words: string): boolean => {
    let rest = ` ${words} `;
    for (const already of quoted) if (already.split(" ").length >= 3) rest = rest.split(` ${already} `).join("  ");
    const left = rest.split(/\s+/).filter((word) => /[a-z0-9]/.test(word));
    return rest.trim() !== words && left.every((word) => JOINING.has(word));
  };
  const notYetQuoted = (quote: string): string => {
    const parts = sentences(quote).map((part) => part.trim()).filter(Boolean);
    const fresh = parts.filter((part) => {
      const words = comparable(part);
      return words !== "" && !quoted.some((already) => holdsWords(already, words)) && !madeOfQuotedPieces(words);
    });
    quoted.push(...fresh.map(comparable));
    return fresh.join(" ");
  };
  return {
    pending: (mark, shown = "") => {
      notYetQuoted(shown);
      // A line that shows only "Yes" or "No" shows nothing without its sentence: it always quotes it, even when a line above
      // quoted it already (site owner, 24 Dec 2026: "a read fact never shows without its quote"; paid run 51633902872, T4:
      // "Whether the contractor was told first: Yes" lost "I texted Daniel the same day with photos." to the line above).
      const bare = /^(?:yes|no)$/i.test(shown.trim());
      const fresh = notYetQuoted(mark.quote);
      // Its sentence quoted above already: the words of it that hold this fact (pieceHolding; R27).
      const quote = bare ? mark.quote.trim() : fresh || pieceHolding(mark.quote, shown);
      if (mark.workedOut && mark.quote.trim()) return quote ? WORKED_OUT_FROM(quote) : WORKED_OUT_NOT_CONFIRMED;
      // Held from the story with no words of it to quote (the kind of claim: the site's reading of the whole story, which no
      // sentence states; every saved reading): worked out from the story, never shown as if a sentence said it (R27).
      if (!mark.quote.trim()) return WORKED_OUT_NOT_CONFIRMED;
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
    quote: (text) => notYetQuoted(text),
    offered: (quote, shown = "") => {
      notYetQuoted(shown);
      return STORY_OFFERED(notYetQuoted(quote) || pieceHolding(quote, shown));
    },
  };
}

/**
 * The notes of a part shown BELOW a page's held lines (the step card's "From your story" under "Your next step",
 * StageAnswerPanel, on page 2 and the case page): every fact held from the story and not yet confirmed has its line above,
 * quoting its sentence, so this part never quotes those sentences again (judge on 3d153062, story 11: "Rebecca did not
 * file a defence; she has been noted in default." quoted beside "No" and again under the step).
 */
export function storyNotesBelowHeldLines(file: object | null | undefined): StoryNotes {
  const notes = storyNotesForPage();
  if (!file) return notes;
  const record = file as { storyPendingAnswers?: Record<string, { quote?: string }> } & Record<string, unknown>;
  for (const mark of Object.values(record.storyPendingAnswers ?? {})) notes.seen(mark.quote ?? "");
  for (const value of Object.values(record)) {
    const mark = value && typeof value === "object" ? (value as { storyPending?: { quote?: string } }).storyPending : undefined;
    if (mark?.quote) notes.seen(mark.quote);
  }
  return notes;
}

/**
 * The note for a fact a page shows a second time, in a part of the page that is not its line (the step's dates box under
 * "When it happened"): marked, never quoted again, since its line quotes the sentence (rules (f) and (p)).
 */
export function storyNoteWithoutQuote(mark: StoryNoteMark): string {
  return mark.workedOut && mark.quote.trim() ? WORKED_OUT_NOT_CONFIRMED : STORY_NOT_CONFIRMED("");
}
