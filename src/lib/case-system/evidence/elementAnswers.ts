/**
 * A CHECKLIST ITEM'S ANSWER ("I have this" / "I don't have this" / "I'm not sure"), SAVED FROM THE OVERVIEW (site owner,
 * fix list of 22 Dec 2026, items 2 and 3: page 2 is the facts and one button; the checklist lives on the Overview).
 *
 * The answer is kept in one place, the case file's element map (`flow.elementStates[elementId]`), and written by one
 * function, `withElementAnswer`, over the map's own writers (intake/depth/elementStateMap.ts recordDepthAnswer,
 * recordCannotProvide, recordUnsure). A case page has no intake, so the checklist sends the answer to POST
 * /api/cases/facts, which applies it here (caseFile/factSave.ts saveFactWrites), beside a document's links
 * (evidence/documentLinks.ts).
 *
 * Pure: no AI, no network, no database.
 */
import { recordCannotProvide, recordDepthAnswer, recordUnsure, withElements, type ElementStateMap } from "../intake/depth/elementStateMap";

/** The three answers a checklist item takes. */
export const ELEMENT_ANSWERS = ["have", "dont", "unsure"] as const;
export type ElementAnswerValue = (typeof ELEMENT_ANSWERS)[number];

/** One checklist item's answer, as the person pressed it. */
export type ElementAnswer = { elementId: string; elementName: string; answer: ElementAnswerValue };

const MAX_ANSWERS = 60;

/**
 * The `answers` of a request, checked: an array of at most 60 items, each an element id and name (non-empty text, at most
 * 200 and 300 characters) and one of the three answers. Absent: none. Anything else is refused.
 */
export function readElementAnswers(body: Record<string, unknown>): { ok: true; answers: ElementAnswer[] } | { ok: false; error: string } {
  const raw = body.answers;
  if (raw === undefined) return { ok: true, answers: [] };
  const refused = { ok: false as const, error: "The checklist answer could not be saved: it is not well formed." };
  if (!Array.isArray(raw) || raw.length > MAX_ANSWERS) return refused;
  const answers: ElementAnswer[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") return refused;
    const { elementId, elementName, answer } = item as Record<string, unknown>;
    if (typeof elementId !== "string" || !elementId.trim() || elementId.length > 200) return refused;
    if (typeof elementName !== "string" || !elementName.trim() || elementName.length > 300) return refused;
    if (typeof answer !== "string" || !(ELEMENT_ANSWERS as readonly string[]).includes(answer)) return refused;
    answers.push({ elementId, elementName: elementName.trim(), answer: answer as ElementAnswerValue });
  }
  return { ok: true, answers };
}

/** THE ONE WRITER of a checklist answer: the item added to the map if it is not there yet, then the answer recorded. */
export function withElementAnswer(map: ElementStateMap, item: ElementAnswer): ElementStateMap {
  const held = withElements(map, [{ id: item.elementId, name: item.elementName }]);
  const args = { elementId: item.elementId, questionId: `attestation:${item.elementId}` };
  return item.answer === "have" ? recordDepthAnswer(held, { ...args, answerText: "" }) : item.answer === "unsure" ? recordUnsure(held, args) : recordCannotProvide(held, args);
}

/** The intake's `flow` section with the answers applied by the one writer, as saved JSON. */
export function flowWithElementAnswers(flow: unknown, answers: readonly ElementAnswer[]): Record<string, unknown> {
  const section = flow && typeof flow === "object" && !Array.isArray(flow) ? (flow as Record<string, unknown>) : {};
  let map = section.elementStates && typeof section.elementStates === "object" && !Array.isArray(section.elementStates) ? (section.elementStates as ElementStateMap) : {};
  for (const item of answers) map = withElementAnswer(map, item);
  // As saved JSON: the writer leaves cleared fields `undefined`, which the checkpoint's own check refuses
  // (intakeCheckpoint.ts safeJson), as documentLinks.ts flowWithDocumentLinks does.
  return { ...section, elementStates: JSON.parse(JSON.stringify(map)) as ElementStateMap };
}
