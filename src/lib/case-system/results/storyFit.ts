/**
 * STORY FIT: WHICH OF THE KIND'S LIBRARY ITEMS FIT THE PERSON'S STORY (site owner, 14 Dec 2026, round 3.5). Pure: no AI
 * here. The one small AI call (storyFitModel.ts, from /api/case/story-fit) is given the numbered list this file makes and
 * returns numbers; this file turns them back into the items' keys, drops any number or part not in the list, and decides
 * what shows. The AI writes no text.
 *
 * The owner's rules (14 Dec 2026):
 * 1. ONLY the evidence categories, their examples and the conditional items (the kind's considerations, "A child was
 *    flying or playing" among them) are filtered. The core elements (the legal test, causation, the amount) are never
 *    offered, so they always show; the procedural notes and deadlines are never offered either.
 * 2. The call returns numbers from the kind's own list plus the part(s) of the kind's name the story names; code drops any
 *    number or part not in the list (the part is kept only when its quote is in the story and names it: kindPart.ts).
 * 3. No fit (a guest, the call failed or timed out, an answer with no number in the list, a fit for another story or kind):
 *    the full list, as before. Never an empty one.
 * 4. Once per case; again only when the story or the kind changes: the saved fit carries both (kind, storyKey).
 *
 * Stored in the case file's checkpoint (flow.storyFit), written by page 2 through the one writer (app/builder/_flow/
 * useStoryFit.ts) from what the route read; the route itself writes nothing.
 *
 * Keys are made from the library's own words, so a fit saved before a library item changed never hides the changed item:
 * an item shows unless it was OFFERED to the call and not chosen (fitsStory).
 */
import type { CaseFile } from "../caseFile/caseFile";
import { CLAIM_TYPES } from "../intake/claimTypes";
import { KIND_PARTS } from "../copy/kindNames";
import { KIND_PART_WORDING } from "../copy/kindPartWording";
import { kindPartOf, quoteNamesParts } from "../caseFile/kindPart";
import { confirmedKindOf, considerationsForSide, viewForSide } from "./kindView";
import { itemKey } from "../applicability/catalogueConditions";
import { DEADLINE_LINE_ITEMS } from "../applicability/catalogueConditions.generated";
import { waitsOnEstimate } from "../caseFile/estimateExceeded";
import { conditionFor } from "../applicability/itemApplies";
import { answersRuleOut, kindAsAnswered } from "../caseFile/cpaQuestions";

const norm = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

/** The key of an evidence category (by its name: the results step shows each name once). */
export const evidenceKey = (name: string) => `evidence:${norm(name)}`;
/** The key of one example under an evidence category. */
export const exampleKey = (name: string, example: string) => `example:${norm(name)}:${norm(example)}`;
/** The key of one of the kind's considerations (the conditional items: "What the other side may raise", the leading items). */
export const considerationKey = (id: string) => `consideration:${id}`;

export type StoryFitItem = { key: string; line: string };
/** responding: the person is being sued, so a [topic] is a point they may raise themselves, not one the other side may raise (F3). */
export type StoryFitList = { kind: string; kindName: string; responding: boolean; items: StoryFitItem[]; parts: string[] };
export type StoryFit = { kind: string; storyKey: string; offered: string[]; chosen: string[]; parts: number[]; partQuote: string; readAt?: string };

/** The story the fit is read from and keyed on: the case file's story (the same field on page 2 and on the server). */
export const storyOfFit = (file: CaseFile | null | undefined): string => (file?.storyText || file?.savedStory || "").trim();

/** A short key of the story's words (FNV-1a), so a changed story reads the fit again. Not a secret; collisions do not matter. */
export function storyKeyOf(text: string): string {
  let hash = 0x811c9dc5;
  for (const char of norm(text)) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `${norm(text).length}-${hash.toString(16)}`;
}

/** The kind the fit is for: the confirmed Small Claims kind as the person's side reads it (kindView.ts), or null. */
function heldKindOf(file: CaseFile | null | undefined) {
  const id = confirmedKindOf(file);
  return id ? CLAIM_TYPES.find((type) => type.id === id) ?? null : null;
}
function shownKindOf(file: CaseFile | null | undefined) {
  const held = heldKindOf(file);
  return file && held ? viewForSide(file, held).shown : null;
}

/**
 * The numbered list the call chooses from: every evidence category of the kind (each name once) with its examples, and
 * every consideration, for the person's side; and the parts of the kind's name when it is a combined kind read from the
 * story. Null when the case holds no Small Claims kind (nothing to fit).
 */
export function storyFitList(file: CaseFile | null | undefined): StoryFitList | null {
  const shown = shownKindOf(file);
  if (!shown) return null;
  const items: StoryFitItem[] = [];
  const seen = new Set<string>();
  // As the person's own answers leave the kind (cpaQuestions.ts kindAsAnswered; B6).
  for (const element of kindAsAnswered(shown, file).plaintiffElements) {
    for (const category of element.evidenceCategories ?? []) {
      const key = evidenceKey(category.name);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ key, line: `[evidence] ${category.name}: ${category.why}` });
      for (const example of category.examples) items.push({ key: exampleKey(category.name, example), line: `[example under "${category.name}"] ${example}` });
    }
  }
  // A consideration that is a notice or time limit is a deadline line (results/deadlineLines.ts): never offered, never hidden.
  const deadlines = new Set<string>(DEADLINE_LINE_ITEMS);
  // The considerations for the person's side: kindView.ts considerationsForSide, the one list page 2 draws (round A4).
  for (const { kindId, item } of considerationsForSide(file!, heldKindOf(file)!)) {
    // The s. 10 point is never offered: whether it shows is the person's confirmed answer (its showing condition), not the
    // fit (BIG TEST 1, item 7).
    const key = itemKey(kindId, "consideration", item.id);
    if (answersRuleOut(file, item.name)) continue;
    if (!deadlines.has(key) && !waitsOnEstimate(conditionFor(kindId, "consideration", item.id))) items.push({ key: considerationKey(item.id), line: `[topic] ${item.name}: ${item.whenThisComesUp}` });
  }
  // A combined kind's parts only when the reading may name one (kindPart.ts: a held kind, not a side-chosen one).
  const entry = KIND_PARTS[shown.id];
  const parts = entry && kindPartOf(`${shown.id}: 1`) ? [...entry.parts] : [];
  return { kind: shown.id, kindName: shown.name, responding: viewForSide(file!, heldKindOf(file)!).responding, items, parts };
}

const object = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);

/** A saved fit as stored on the case (master_result.storyFit), or null when it is not one. */
export function readStoryFit(value: unknown): StoryFit | null {
  const raw = object(value);
  if (typeof raw.kind !== "string" || typeof raw.storyKey !== "string") return null;
  const chosen = strings(raw.chosen);
  if (!chosen.length) return null;
  const parts = Array.isArray(raw.parts) ? raw.parts.filter((part): part is number => Number.isInteger(part)) : [];
  return { kind: raw.kind, storyKey: raw.storyKey, offered: strings(raw.offered), chosen, parts, partQuote: typeof raw.partQuote === "string" ? raw.partQuote : "", ...(typeof raw.readAt === "string" ? { readAt: raw.readAt } : {}) };
}

/** The saved fit for this kind view and the case's story now, or null (rule 3: the full list). */
export function storyFitFor(file: CaseFile | null | undefined, shownKindId: string | null | undefined): StoryFit | null {
  const fit = readStoryFit(file?.storyFit);
  const story = storyOfFit(file);
  if (!fit || !shownKindId || !story || fit.kind !== shownKindId || fit.storyKey !== storyKeyOf(story)) return null;
  return fit;
}

/** The saved fit for the kind the case holds now (its side's view) and the story now, or null. */
export function storyFitOf(file: CaseFile | null | undefined): StoryFit | null {
  return storyFitFor(file, shownKindOf(file)?.id ?? null);
}

/** Whether an item shows: always with no fit; else unless the call was offered it and did not choose it. */
export function fitsStory(fit: StoryFit | null, key: string): boolean {
  return !fit || !fit.offered.includes(key) || fit.chosen.includes(key);
}

/** The part numbers of the kind's name the fit holds (checked when it was made), or null. */
export function storyFitParts(file: CaseFile | null | undefined, shownKindId: string): number[] | null {
  const fit = storyFitFor(file, shownKindId);
  return fit && fit.parts.length ? fit.parts : null;
}

/**
 * The kind's library lines in the part the story names (site owner, 14 Dec 2026, round 3.5 wording; copy/kindPartWording.ts):
 * when the fit names exactly one part, each approved piece of a line is replaced by that part's words; with both parts,
 * neither or no fit, every line as the library writes it. The one place a screen's builder gets it (scResults.ts lineOf
 * and evidenceForRecord for page 2; claimTypeOverviewContent.ts overviewContentOf for the case page).
 */
export function storyFitWording(file: CaseFile | null | undefined, shownKindId: string | null | undefined): (text: string) => string {
  const parts = shownKindId ? storyFitParts(file, shownKindId) : null;
  const rows = shownKindId && parts?.length === 1 ? (KIND_PART_WORDING[shownKindId] ?? []).flatMap((row) => (row.parts[parts[0]] ? [{ from: row.library, to: row.parts[parts[0]] }] : [])) : [];
  if (!rows.length) return (text) => text;
  return (text) => rows.reduce((line, row) => line.split(row.from).join(row.to), text);
}

/** Whether the quote is written in the story (spacing and case aside). */
const inStory = (story: string, quote: string) => Boolean(quote.trim()) && norm(story).includes(norm(quote));

/**
 * The call's answer, checked (rule 2): its numbers turned into the list's keys, any number not in the list dropped; its
 * parts kept only when they are the kind's own (kindPartOf) and its quote is in the story and names them (quoteNamesParts,
 * owner 11 Dec 2026). Null when no number is in the list: no fit, so the full list shows (rule 3).
 */
export function checkedStoryFit(raw: unknown, list: StoryFitList, story: string): StoryFit | null {
  const answer = object(raw);
  const numbers = Array.isArray(answer.fit) ? answer.fit : [];
  const inList = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= list.items.length;
  const isTopic = (key: string) => key.startsWith("consideration:");
  // Topics (owner's round of 18 Dec 2026, B1 and B3): the call answers each one with the story's words that raise it, or
  // "". A topic is left out only when its answer is "" (the story says nothing about it: T2's estimate); one the answer
  // skips, or answers with words, shows (a point the story's own words raise is never filtered out: T1's "sold as is").
  // An answer with no "topics" list is read as before, from "fit".
  const topicAnswers = Array.isArray(answer.topics) ? answer.topics.map(object) : null;
  const silent = new Set(
    (topicAnswers ?? []).filter((entry) => inList(entry.n) && typeof entry.quote === "string" && !entry.quote.trim()).map((entry) => list.items[(entry.n as number) - 1].key),
  );
  const fromFit = [...new Set(numbers.filter(inList).map((n) => list.items[n - 1].key))].filter((key) => !topicAnswers || !isTopic(key));
  // No evidence number in the list when the kind has evidence items: no fit, the full list (rule 3), whatever the topics say.
  if (topicAnswers && !fromFit.length && list.items.some((item) => !isTopic(item.key))) return null;
  const topicsKept = topicAnswers ? list.items.map((item) => item.key).filter((key) => isTopic(key) && !silent.has(key)) : [];
  const chosen = [...new Set([...fromFit, ...topicsKept])];
  if (!chosen.length) return null;
  const partNumbers = Array.isArray(answer.parts) ? answer.parts.filter((n): n is number => Number.isInteger(n)) : [];
  const quote = typeof answer.partQuote === "string" ? answer.partQuote.trim() : "";
  const read = list.parts.length && partNumbers.length ? kindPartOf(`${list.kind}: ${partNumbers.join(", ")}`) : null;
  const partsKept = read && inStory(story, quote) && quoteNamesParts(read, quote) ? read.parts : [];
  return { kind: list.kind, storyKey: storyKeyOf(story), offered: list.items.map((item) => item.key), chosen, parts: partsKept, partQuote: partsKept.length ? quote : "" };
}
