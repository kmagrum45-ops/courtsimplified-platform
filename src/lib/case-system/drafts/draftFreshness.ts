/**
 * IS A DRAFT STILL WHAT THE CASE SAYS? (Chrome pass 2 on #550, C.5, 17 Nov 2026: the Form 7A draft made before the
 * amount was changed still said "$5,468.45" and "Payment of $5,000 for pain and suffering…", with no notice that it
 * was out of date.)
 *
 * A draft made from the case keeps, beside its parts, the case's facts in words as they were when it was made
 * (`madeFrom`, saved with the draft; additive: a draft saved before has none and is never called out of date). The
 * drafts page compares them with the case file now and says which changed. The draft itself is the person's own
 * document and is never rewritten: they start a new one from the case, or edit this one.
 *
 * The case file is the one source (caseFile.ts caseFileOf); the other side's names come from the Parties record
 * (otherPartyOf), as on the case page. The story is kept as a short fingerprint, not its words.
 * test:stale-copies runs it.
 */
import { type CaseFile, type SlotFact } from "../caseFile/caseFile";
import { otherPartyOf } from "../caseFile/otherParty";
import { heldWordsOf } from "../caseFile/caseFileOfMaster";
import { factLabel } from "../copy/factLabels";

/** The case's facts in words, as a draft records them when it is made. */
export type MadeFrom = Partial<Record<SlotFact, string>>;
/** A fact changed since the draft was made, with its line's name for the person's side (copy/factLabels.ts factLabel). */
export type DraftChange = { fact: SlotFact; label: string; then: string; now: string };

/** A short fingerprint of the story (FNV-1a): a changed story is noticed without the story's words being copied again. */
function fingerprint(text: string): string {
  let hash = 0x811c9dc5;
  for (const char of text.replace(/\s+/g, " ").trim()) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `story:${hash.toString(16)}`;
}

/**
 * The facts a draft is written from (the story, who, how much, when, what is wanted, the kind of claim and the Family
 * facts). Where the case is (side, court, stage, filed, papers, dates of steps, urgent, safety) moves on as the case
 * does and changes no draft, so it never calls one out of date.
 */
export const DRAFT_FACTS = ["story", "amount", "otherParty", "whenHappened", "wants", "outcome", "claimKind", "children", "married", "marriedWhere", "servedDate", "defendantsClaim"] as const satisfies readonly SlotFact[];

function wordsOf(file: CaseFile, fact: SlotFact): string {
  // The other party is the one owner's before anything else (caseFile/otherParty.ts): the record's names, else the case file's answer.
  if (fact === "otherParty") return otherPartyOf(file).words;
  const held = heldWordsOf(file, fact);
  if (!held.held || !held.words.trim()) return "";
  if (fact === "story") return fingerprint(held.words);
  return held.words.trim();
}

/** What the case says now, fact by fact, for a draft being made from it. Only facts it holds an answer for. */
export function madeFromOf(file: CaseFile): MadeFrom {
  const made: MadeFrom = {};
  for (const fact of DRAFT_FACTS) {
    const words = wordsOf(file, fact);
    if (words) made[fact] = words;
  }
  return made;
}

/**
 * What changed since the draft was made: each fact it was made with whose words are different now (removed, or "not
 * sure" now, reads as now ""). A draft with no record of what it was made from (blank, or saved before) has none.
 */
export function draftChanges(madeFrom: MadeFrom | undefined, file: CaseFile): DraftChange[] {
  if (!madeFrom) return [];
  const changes: DraftChange[] = [];
  for (const fact of DRAFT_FACTS) {
    const then = madeFrom[fact];
    if (then === undefined) continue;
    const now = wordsOf(file, fact);
    if (now !== then) changes.push({ fact, label: factLabel(fact, file), then: fact === "story" ? "" : then, now: fact === "story" ? "" : now });
  }
  return changes;
}

/** Validates a stored `madeFrom` (the drafts route and readCaseDrafts): known facts, short strings; anything else dropped. */
export function readMadeFrom(raw: unknown): MadeFrom | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const made: MadeFrom = {};
  for (const fact of DRAFT_FACTS) {
    const value = (raw as Record<string, unknown>)[fact];
    if (typeof value === "string" && value.length <= 2_000) made[fact] = value;
  }
  return Object.keys(made).length ? made : undefined;
}

/**
 * A draft as shown (site owner, 19 Nov 2026; Chrome pass 3 on #550, CA-4: a Form 7A draft made before the amount changed
 * still said $5,468.45, with no notice): one the person has not changed (edited === false) is built from the case as it is
 * now, by `fresh` (the same builder that made it); one they changed, or an older draft that does not say, keeps their words
 * and is said to be out of date (draftChanges). Pure: shown, never saved by being shown.
 */
export function draftToShow<D extends { sections: unknown[]; madeFrom?: MadeFrom; edited?: boolean }>(draft: D, file: CaseFile, fresh: (draft: D) => { sections: D["sections"] } | null): D {
  if (draft.edited !== false) return draft;
  const made = fresh(draft);
  if (!made) return draft;
  // Unchanged by the person: shown as the case is now (facts, documents, dates, answers), with what it was made with.
  const sections = (made.sections as unknown[]).every(isMergeSection) ? withMadePrints(made.sections as MergeSection[]) : made.sections;
  return { ...draft, sections: sections as D["sections"], madeFrom: madeFromOf(file) };
}

const isMergeSection = (value: unknown): value is MergeSection =>
  Boolean(value) && typeof (value as MergeSection).heading === "string" && typeof (value as MergeSection).text === "string";

// ---------------------------------------------------------------------------------------------------------------------
// DRAFTS AFTER CHANGES (site owner, BIG TEST 1, Part 2, item 6, 19 Dec 2026): "Drafts made from the record show "Your case
// has changed since this draft was made (new documents, dates or answers)." with "Update this draft". Updating keeps the
// person's own edits and checked parts, adds new items, and shows what changed."
//
// Each section made from the case keeps a short fingerprint of what it was made with (`made`) and of each of its lines
// (`madeLines`): fingerprints only, never the case's words again. Comparing the case's fresh build with those says what an
// update would do; the merge does it. A section the person never changed takes the case's words; one they changed keeps
// their words, with the case's new lines added at its end; checked marks stay; their own parts stay where they were; a
// part whose item is gone from the case goes only if they never changed it.
// ---------------------------------------------------------------------------------------------------------------------

/** A section as the merge reads it (caseDrafts.ts DraftSection, with its fingerprints). */
export type MergeSection = { id: string; heading: string; text: string; reviewed: boolean; made?: string; madeLines?: string[] };

/** The site's words about an update, by id. */
export const DRAFT_UPDATE_WORDS = {
  changed: "Your case has changed since this draft was made (new documents, dates or answers).",
  update: "Update this draft",
  updated: "This draft was updated from your case.",
  added: "Added",
  linesAdded: "New lines added",
  refreshed: "Updated from your case",
  removed: "Removed (no longer in your case, and you had not changed it)",
  kept: "Kept your words",
  nothing: "Nothing in your case has changed since this draft was made.",
} as const;

/** A short fingerprint of some words, spaces and a list number ("3. ") ignored. */
function print(words: string): string {
  let hash = 0x811c9dc5;
  for (const char of words.replace(/^\s*\d+\.\s+/, "").replace(/\s+/g, " ").trim()) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16);
}
const sectionPrint = (section: Pick<MergeSection, "heading" | "text">): string => print(`${section.heading}\n${section.text}`);
const linesOf = (text: string): string[] => text.split("\n").map((line) => line.trim()).filter(Boolean);

/** Each section of a draft just made from the case, with its fingerprints (what it was made with). */
export function withMadePrints<S extends MergeSection>(sections: readonly S[]): S[] {
  return sections.map((section) => ({ ...section, made: sectionPrint(section), madeLines: linesOf(section.text).map(print) }));
}

/** The person changed this section since it was made. An older section with no fingerprint counts as changed: kept. */
const changedByPerson = (section: MergeSection): boolean => section.made === undefined || sectionPrint(section) !== section.made;

/** Short words for a section in a list: its heading, else its first line. */
const nameOf = (section: Pick<MergeSection, "heading" | "text">): string => {
  const words = section.heading.trim() || linesOf(section.text)[0] || "";
  return words.length > 90 ? `${words.slice(0, 89)}…` : words;
};

export type DraftUpdate = {
  sections: MergeSection[];
  /** New parts from the case. */
  added: string[];
  /** Parts the person changed, given the case's new lines at their end. */
  linesAdded: string[];
  /** Parts the person never changed, given the case's new words. */
  refreshed: string[];
  /** Parts no longer in the case that the person never changed. */
  removed: string[];
  /** Parts the person changed whose case words changed or went: their words kept. */
  kept: string[];
};

/** Whether the update would change anything. */
export const updateChangesSomething = (update: DraftUpdate): boolean =>
  update.added.length + update.linesAdded.length + update.refreshed.length + update.removed.length > 0;

/**
 * What updating `current` from the case's fresh build would do, and the sections after it (pure; nothing saved). The
 * fresh build's order is kept; the person's own parts (no fingerprint, added by them) stay after the part they followed.
 */
export function draftUpdateOf(current: { sections: readonly MergeSection[] }, fresh: { sections: readonly MergeSection[] }): DraftUpdate {
  const made = withMadePrints(fresh.sections);
  const update: DraftUpdate = { sections: [], added: [], linesAdded: [], refreshed: [], removed: [], kept: [] };
  const used = new Set<string>();
  const result: MergeSection[] = [];
  /*
   * The person's own part: one with no fingerprint, in a draft whose made parts have them. A draft saved before fingerprints
   * existed has none at all: every part counts as made from the case, and as changed by the person (their words kept).
   */
  const older = !current.sections.some((section) => section.made !== undefined);
  const own = (section: MergeSection) => !older && section.made === undefined;

  for (const next of made) {
    // 1. The same item, as made (or as the case gives it now): kept as it is, the person's words and tick included.
    const same = current.sections.find((section) => !used.has(section.id) && (section.made === next.made || sectionPrint(section) === next.made));
    if (same) {
      used.add(same.id);
      result.push({ ...same, made: next.made, madeLines: next.madeLines });
      continue;
    }
    // 2. The same part with new words from the case (matched by its heading).
    const part = current.sections.find((section) => !used.has(section.id) && !own(section) && section.heading === next.heading);
    if (part) {
      used.add(part.id);
      if (!changedByPerson(part)) {
        result.push({ ...part, text: next.text, made: next.made, madeLines: next.madeLines });
        update.refreshed.push(nameOf(next));
      } else {
        const have = new Set([...(part.madeLines ?? []), ...linesOf(part.text).map(print)]);
        const extra = linesOf(next.text).filter((line) => !have.has(print(line)));
        result.push({ ...part, text: extra.length ? `${part.text.replace(/\s+$/, "")}\n${extra.join("\n")}` : part.text, made: next.made, madeLines: next.madeLines });
        if (extra.length) update.linesAdded.push(nameOf(next));
        else update.kept.push(nameOf(part));
      }
      continue;
    }
    // 3. New from the case.
    result.push(next);
    update.added.push(nameOf(next));
  }

  // What is left of the draft: the person's own parts after the part they followed; a part from the case no longer in it,
  // kept if the person changed it, else removed.
  let after: string | null = null;
  for (const section of current.sections) {
    if (used.has(section.id)) {
      after = section.id;
      continue;
    }
    if (!own(section) && !changedByPerson(section)) {
      update.removed.push(nameOf(section));
      continue;
    }
    if (!own(section)) update.kept.push(nameOf(section));
    const at = after === null ? -1 : result.findIndex((placed) => placed.id === after);
    result.splice(at + 1, 0, section);
    after = section.id;
  }
  update.sections = result;
  return update;
}
