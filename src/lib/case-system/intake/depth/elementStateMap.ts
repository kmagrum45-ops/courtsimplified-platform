/**
 * ONE state map for claim-type elements, shared by the depth phase and the
 * readiness gate.
 *
 * LOAD-BEARING PROPERTY 3 (docs/CLAIM_TYPE_INTAKE_DEPTH_DESIGN.md section 5):
 * depth answers and attestation are one structure, not two that can disagree.
 * This module is that structure. The depth phase and the readiness gate are
 * both VIEWS over it; neither owns its own copy.
 *
 * Why that matters concretely, from the design: if the depth phase asks "who
 * else saw the post?" and the readiness section then separately asks "have you
 * got anything showing the statement reached someone else?", the user has been
 * asked the same thing twice in different words. Two structures make that
 * defect possible; one structure makes it unrepresentable.
 *
 * LOAD-BEARING PROPERTY 4: "I don't know" resolves to `cannot-provide`, which
 * is a RECORDED ABSENCE, not a gap. The readiness gate holds only on `not-yet`.
 * An unanswerable question therefore RESOLVES an element rather than blocking
 * it — without that link, adding deeper questions would only create more ways
 * to be stuck.
 *
 * Nothing here grades anything. `cannot-provide` records a fact about the
 * user's records, never a conclusion about their case (CLAUDE.md section 3).
 */

/**
 * The three states, and the only three. Deliberately NOT an ordinal ladder:
 * these are disjoint categories, not a scale, and no code may order or score
 * them. See docs/OUTSTANDING_ISSUES.md section 11 on ordinal grades.
 */
export type ElementRecordState =
  /** The user supplied this, by answering the question. */
  | "provided"
  /** The user was asked and does not have it. A recorded absence; never a gap. */
  | "cannot-provide"
  /** Never reached — deferred past the budget, skipped phase, or unauthored. */
  | "not-yet";

/**
 * How an element reached `provided`. Only one route remains: the user answered.
 *
 * Session 48 removed "user-story", which marked an element provided because a
 * keyword appeared in the story. See selectDepthQuestions.ts for why.
 *
 * "document-link" (round of 10 Dec 2026, Part 2.4): the person linked one of their uploaded documents to this item. It is
 * still the person's own act, never inferred from what a document says.
 */
export type ProvidedVia = "depth-answer" | "document-link";

export type ElementRecord = {
  elementId: string;
  elementName: string;
  state: ElementRecordState;
  /** Only set when state is "provided". */
  providedVia?: ProvidedVia;
  /** The user's own answer, verbatim. */
  userText?: string;
  /** Which authored question produced this, when one did. */
  questionId?: string;
  /**
   * The person said "Not right" to the story's sentence for this element on the Form 7A screen ("From your story we
   * found"): never offered from the story again; the element stays to add (site owner, 23 Nov 2026).
   */
  storyDeclined?: boolean;
  /**
   * The person pressed "I'm not sure" (round of 15 Dec 2026, A4, on the points a person being sued may raise). Only with
   * `cannot-provide`: like "I don't know", a recorded answer, never a gap (property 4). Every other writer clears it.
   */
  unsure?: boolean;
  /**
   * The person's uploaded documents (workspace_documents ids, this case's) they linked to this item as showing it (Part
   * 2.4): their own statement, made by their click. The site never says what a document proves. A deleted document links
   * nothing: readers count only ids the documents list still returns (scResults.ts linkedCount).
   */
  documentIds?: string[];
};

export type ElementStateMap = Record<string, ElementRecord>;

export function createElementStateMap(
  elements: { id: string; name: string }[],
): ElementStateMap {
  const map: ElementStateMap = {};

  for (const element of elements) {
    map[element.id] = {
      elementId: element.id,
      elementName: element.name,
      // Everything starts not-yet, and ONLY the user moves it — by answering
      // or by attesting. Nothing infers a state from what they wrote
      // elsewhere, so an element never silently reads as settled.
      state: "not-yet",
    };
  }

  return map;
}

/**
 * The map with a not-yet record for each of these elements it does not hold yet; every record it holds is kept as it is.
 *
 * The Form 7A checklist lists every element of the kind the case record holds, but the saved map holds only what the
 * question step built, for the kind it matched, or nothing at all when that step never ran. Recording "I have this" on an
 * element the map did not hold threw "unknown element id" and the button did nothing (browser test, 27 Nov 2026: staging
 * case 91f708d3, contractor kind, no map saved). A record that starts here is not-yet: nothing is inferred.
 */
export function withElements(
  map: ElementStateMap,
  elements: { id: string; name: string }[],
): ElementStateMap {
  const missing = elements.filter((element) => !map[element.id]);
  return missing.length ? { ...createElementStateMap(missing), ...map } : map;
}

/** The user answered a depth question. */
export function recordDepthAnswer(
  map: ElementStateMap,
  args: { elementId: string; questionId: string; answerText: string },
): ElementStateMap {
  return setRecord(map, args.elementId, (current) => ({
    ...current,
    state: "provided",
    providedVia: "depth-answer",
    userText: args.answerText,
    questionId: args.questionId,
    unsure: undefined,
  }));
}

/**
 * The user said "I don't know" / "I don't have that".
 *
 * PROPERTY 4. This is a resolution, not a failure, and must never be presented
 * as a lesser answer. The readiness gate does not hold on this state.
 */
export function recordCannotProvide(
  map: ElementStateMap,
  args: { elementId: string; questionId: string; answerText?: string },
): ElementStateMap {
  return setRecord(map, args.elementId, (current) => ({
    ...current,
    state: "cannot-provide",
    // providedVia is deliberately cleared: cannot-provide is not a flavour of
    // provided, and code branching on providedVia must not see a stale value.
    providedVia: undefined,
    userText: args.answerText,
    questionId: args.questionId,
    // "I don't have this" beside a document linked as showing it would contradict itself (Part 2.4).
    documentIds: undefined,
    unsure: undefined,
  }));
}

/**
 * The person said "I'm not sure" (A4). The same recorded absence as "I don't know" (property 4: `cannot-provide`, never a
 * gap), marked so the button they pressed shows as pressed. No document stays linked, as with "I don't have this".
 */
export function recordUnsure(
  map: ElementStateMap,
  args: { elementId: string; questionId: string },
): ElementStateMap {
  const next = recordCannotProvide(map, args);
  return { ...next, [args.elementId]: { ...next[args.elementId], unsure: true } };
}

/**
 * The person chose which of their documents show this item (Part 2.4, "Which documents show this?"). Each id once. A
 * person who links a document has it, so a link records "I have this" too (`provided`, via "document-link") and keeps
 * what they wrote; unlinking every document keeps the "I have this" they gave, and never moves the item back.
 */
export function recordLinkedDocuments(
  map: ElementStateMap,
  args: { elementId: string; documentIds: readonly string[] },
): ElementStateMap {
  const documentIds = [...new Set(args.documentIds)];
  return setRecord(map, args.elementId, (current) => {
    if (!documentIds.length) return { ...current, documentIds: undefined };
    if (current.state === "provided") return { ...current, documentIds };
    // From "I don't have this", "I'm not sure" or never answered: what was written for that state does not carry over
    // (review of Part 2.4).
    return { ...current, state: "provided", providedVia: "document-link", userText: undefined, questionId: `attestation:${args.elementId}`, documentIds, unsure: undefined };
  });
}

/**
 * Elements the readiness gate must still hold for: the ones never reached.
 *
 * `cannot-provide` is deliberately NOT included. That is the whole point of
 * property 4 — see the file header.
 */
export function elementsStillOutstanding(map: ElementStateMap): ElementRecord[] {
  return Object.values(map)
    .filter((record) => record.state === "not-yet")
    .sort((a, b) => a.elementName.localeCompare(b.elementName));
}

function setRecord(
  map: ElementStateMap,
  elementId: string,
  update: (current: ElementRecord) => ElementRecord,
): ElementStateMap {
  const current = map[elementId];

  // An unknown element id is a caller bug, not a user-visible condition.
  // Returning the map unchanged would hide it; throwing surfaces it in the
  // harness rather than in production behaviour.
  if (!current) {
    throw new Error(`elementStateMap: unknown element id "${elementId}"`);
  }

  return { ...map, [elementId]: update(current) };
}
