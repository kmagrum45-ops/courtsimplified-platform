/**
 * THE ANALYSIS RESEARCH'S CASE CONTEXT, FROM THE CASE FILE (site owner's rule 8, 30 Oct). Every AI call gets its case facts
 * from the one builder (aiContext/index.ts caseContextForAi); the kind of claim, its open suggestion and the kinds turned down
 * are read there (aiContext/kindOfClaim.ts, from claimKindOf). Round 20 (task 8.6) moved that reading out of this file, which
 * keeps only what the analysis research is told and the route's check of it.
 * Only what a call needs is sent (researchCaseContext / researchContextLines for the analysis's AI research, in all three
 * courts; the claim-type call's own body went with its route, deleted in Round 20). The model client forces
 * `store: false` on every request (openaiClient.ts) and the AI call log keeps a hash and length of
 * the input, never the story (audit/aiCallLog.ts). The AI only proposes: its answer is a suggestion
 * the person confirms (CLAUDE.md s. 4).
 */
import { claimKindOf, type CaseFile, type ClaimKindSource } from "./caseFile";
import { inWords } from "../copy/rawKeys";
import { kindOfClaimForAi } from "./aiContext/kindOfClaim";
import { FROM_STORY_NOT_CONFIRMED } from "../copy/flowCopy";

/**
 * WHAT THE ANALYSIS'S AI RESEARCH IS TOLD BEYOND THE STORY (site owner, 31 Oct, Chrome check item 4).
 * A Small Claims case confirmed as "Property damage" was researched from the story alone ("their
 * truck was parked outside") and showed the Highway Traffic Act: "Property damage" is a dispute
 * category with no catalogue id, so nothing about the kind reached the analysis. Now the research
 * (retrieval/storyRetrieval.ts queryPrompt, used by researchStory and plain retrieval) is told:
 *   - kind: the kind the case file holds as the person's, in its WORDS (a Small Claims dispute
 *     category, a catalogue kind's name, the civil or Family issues picked, each by its label), with
 *     where it came from;
 *   - suggestedKind: only while no kind is held, a kind the site suggested, sent marked as a
 *     suggestion the person has not confirmed;
 *   - storyKind: a kind read from the story and held, not yet confirmed by the person (caseFile.ts storyPending; site
 *     owner, 9 Dec 2026), sent as "from the story, not yet confirmed", never as theirs;
 *   - never a kind the person turned down (not even as one to leave out: the research needs none).
 * Only words: no story (the analysis sends its own account), no names. Built in the browser from the
 * case file, sent with the analysis request, checked by the route (parseResearchCaseContext).
 */
export type ResearchCaseContext = {
  kind?: { words: string; source: ClaimKindSource };
  suggestedKind?: { words: string };
  storyKind?: { words: string };
};

const MAX_CONTEXT_WORDS = 300;
const SOURCES: readonly ClaimKindSource[] = ["person-said", "confirmed", "route-implied"];

/** The research's case context, from the case file only. Empty when the file holds no kind. */
export function researchCaseContext(file: CaseFile): ResearchCaseContext {
  const held = claimKindOf(file, inWords);
  const context = kindOfClaimForAi(file);
  // A list answer (civil, Family issues) in its labels; a one-line answer given in the review as a code too.
  const words = held.state === "answered" && held.source && held.aiWords?.trim() ? inWords(held.aiWords.trim().split(/,\s*/)).slice(0, MAX_CONTEXT_WORDS) : "";
  if (words && held.source && !(held.claimTypeId && context.removed.includes(held.claimTypeId))) return context.fromStory ? { storyKind: { words } } : { kind: { words, source: held.source } };
  if (context.openSuggestion && !context.removed.includes(context.openSuggestion.claimTypeId)) return { suggestedKind: { words: context.openSuggestion.words.slice(0, MAX_CONTEXT_WORDS) } };
  return {};
}

/**
 * The analyze routes' check of a case context sent with an analysis request: absent is fine (null);
 * anything other than the shape above, with short strings, is refused (false). Never free fields.
 */
export function parseResearchCaseContext(value: unknown): ResearchCaseContext | null | false {
  if (value === undefined) return null;
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (Object.keys(record).some((key) => key !== "kind" && key !== "suggestedKind" && key !== "storyKind")) return false;
  const text = (item: unknown) => typeof item === "string" && item.trim().length > 0 && item.length <= MAX_CONTEXT_WORDS;
  const out: ResearchCaseContext = {};
  if (record.kind !== undefined) {
    const kind = record.kind as Record<string, unknown> | null;
    if (!kind || typeof kind !== "object" || Object.keys(kind).some((key) => key !== "words" && key !== "source")) return false;
    if (!text(kind.words) || !SOURCES.includes(kind.source as ClaimKindSource)) return false;
    out.kind = { words: kind.words as string, source: kind.source as ClaimKindSource };
  }
  if (record.suggestedKind !== undefined) {
    const suggested = record.suggestedKind as Record<string, unknown> | null;
    if (!suggested || typeof suggested !== "object" || Object.keys(suggested).some((key) => key !== "words") || !text(suggested.words)) return false;
    // A suggestion is offered only while no kind is held.
    if (!out.kind) out.suggestedKind = { words: suggested.words as string };
  }
  if (record.storyKind !== undefined) {
    const story = record.storyKind as Record<string, unknown> | null;
    if (!story || typeof story !== "object" || Object.keys(story).some((key) => key !== "words") || !text(story.words)) return false;
    if (!out.kind) out.storyKind = { words: story.words as string };
  }
  return out;
}

/** The lines the research prompt adds for the case context: the kind as the person's, a suggestion as one. */
export function researchContextLines(context: ResearchCaseContext | undefined): string[] {
  if (!context) return [];
  const how: Record<ClaimKindSource, string> = { "person-said": "as they gave it", confirmed: "as they confirmed it", "route-implied": "as they picked it" };
  if (context.kind) return [`The kind of case, ${how[context.kind.source]}: ${context.kind.words}.`];
  if (context.storyKind) return [`The kind of case, ${FROM_STORY_NOT_CONFIRMED}: ${context.storyKind.words}.`];
  if (context.suggestedKind) return [`A kind of case the site suggested from their account (a suggestion they have not confirmed, not a fact): ${context.suggestedKind.words}.`];
  return [];
}
