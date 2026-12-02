/**
 * Verifies the intake depth layer, offline.
 *
 * COSTS NOTHING. Every decision the depth layer makes about WHICH questions
 * are asked is pure, so all four load-bearing properties are checkable without
 * a single API call. The only model involvement is the voice lead-in, which is
 * exercised by the paraphrase harness instead.
 *
 * Checks, in the order the design states them:
 *   2. Question text is authored, never model output; slots default safely.
 *   3. Depth answers and attestation are ONE state map.
 *   4. A cannot-provide record resolves the element, not a gap.
 * plus authoring rules (CLAUDE.md sections 2 and 3) over the registry, and no
 * duplicate question ids.
 *
 * The depth phase's question picker (depth/selectDepthQuestions.ts) and turn
 * (depth/orchestrateDepthTurn.ts) were deleted 2 Dec 2026 with the old Small
 * Claims chat and its /api/intake/depth-turn route: property 1 (no
 * suppression), the "I don't know" phrase table (isUnknownAnswer) and the
 * selection checks (budget, order, unauthored elements) went with them.
 *
 * Run: node --import tsx scripts/verification/verifyDepthQuestions.ts
 */

import { pathToFileURL } from "node:url";

import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { SUPPORT_ELEMENTS } from "../../src/lib/case-system/family/childSupportFlaPath";
import {
  DEPTH_QUESTIONS,
  NO_QUESTION_NEEDED,
} from "../../src/lib/case-system/intake/depth/elementQuestionRegistry";
import {
  checkQuestionReadsWithDefaults,
  fillSlots,
  SLOT_DEFAULTS,
} from "../../src/lib/case-system/intake/depth/slots";
import {
  createElementStateMap,
  elementsStillOutstanding,
  recordCannotProvide,
  recordDepthAnswer,
} from "../../src/lib/case-system/intake/depth/elementStateMap";
import { validateCaseStrengthLanguage } from "../../src/lib/case-system/intelligence/caseStrengthLanguageValidator";

let failures = 0;

function check(name: string, ok: boolean, detail?: string): void {
  if (ok) {
    console.log(`pass  ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

/*
 * Every element a depth question may target, across ALL paths.
 *
 * Small Claims elements come from CLAIM_TYPES. The Family Law Act s. 33
 * child support elements live in family/childSupportFlaPath.ts, because they
 * are sourced to a different instrument and are not claim types. Both feed
 * the same DEPTH_QUESTIONS registry and the same selectDepthQuestions, so
 * both must be known here.
 *
 * This set is what stops a typo'd element id from producing a question that
 * is never asked and an element that blocks the gate forever. Widening it is
 * correct when a new path lands; deleting the check would not be.
 */
const ALL_ELEMENTS = CLAIM_TYPES.flatMap((ct) => ct.plaintiffElements);
const ELEMENT_IDS = new Set([
  ...ALL_ELEMENTS.map((el) => el.id),
  ...SUPPORT_ELEMENTS.map((el) => el.id),
]);

/** Words that would mean a question or example coached toward an answer. */
const COACHING_TERMS = [
  "strengthen", "stronger", "strong", "weak", "weaken", "better", "best",
  "helps your", "the more", "you'll need", "you will need", "should have",
  "ideally", "unfortunately", "good news", "improve your",
];

function main(): void {
  // ---- Authoring rules: CLAUDE.md sections 2 and 3 ----

  for (const q of DEPTH_QUESTIONS) {
    check(`[${q.id}] targets a real element id`, ELEMENT_IDS.has(q.elementId), `unknown: ${q.elementId}`);
    check(`[${q.id}] allowUnknown is true (property 4)`, q.allowUnknown === true);
    check(
      `[${q.id}] a reviewed question has a reviewedAt date`,
      q.status !== "reviewed" || Boolean(q.reviewedAt),
    );
    check(
      `[${q.id}] why implies sourceUrl (CLAUDE.md section 2)`,
      !q.why || Boolean(q.sourceUrl),
      "a question stating a legal fact must cite it",
    );
    check(
      `[${q.id}] question text carries no case-strength language`,
      validateCaseStrengthLanguage(q.text).valid,
    );

    const coaching = COACHING_TERMS.filter((term) =>
      [q.text, ...(q.examples || [])].join(" ").toLowerCase().includes(term),
    );
    check(
      `[${q.id}] no coaching toward an answer (CLAUDE.md section 3)`,
      coaching.length === 0,
      `matched: ${coaching.join(", ")}`,
    );

    check(
      `[${q.id}] reads correctly with every slot defaulted`,
      checkQuestionReadsWithDefaults(q.text).length === 0,
      checkQuestionReadsWithDefaults(q.text).join("; "),
    );

  }

  for (const entry of NO_QUESTION_NEEDED) {
    check(
      `[noQuestionNeeded ${entry.elementId}] targets a real element id`,
      ELEMENT_IDS.has(entry.elementId),
    );
    check(`[noQuestionNeeded ${entry.elementId}] states a reason`, entry.reason.length > 20);
  }

  // ---- PROPERTY 2: question text is authored, slots are safe ----

  const slotted = fillSlots("When {defendantLabel} put up {subjectLabel}, who else saw it?", {
    defendantLabel: "my ex-girlfriend",
    subjectLabel: "the post",
  });
  check(
    "property 2: slots fill from the user's own words",
    slotted.text === "When my ex-girlfriend put up the post, who else saw it?",
    slotted.text,
  );

  const defaulted = fillSlots("When {defendantLabel} put up {subjectLabel}, who else saw it?", {});
  check(
    "property 2: every slot has a neutral default",
    defaulted.text === `When ${SLOT_DEFAULTS.defendantLabel} put up ${SLOT_DEFAULTS.subjectLabel}, who else saw it?`,
    defaulted.text,
  );

  const characterized = fillSlots("What did {defendantLabel} say?", { defendantLabel: "that liar" });
  check(
    "property 2: a characterization is rejected for the neutral default",
    characterized.text === `What did ${SLOT_DEFAULTS.defendantLabel} say?` &&
      characterized.defaulted[0]?.reason === "characterization",
    characterized.text,
  );

  const blocked = fillSlots("What did {defendantLabel} say?", {
    defendantLabel: "the one with a strong case",
  });
  check(
    "property 2: a slot value carrying a blocked term is rejected",
    blocked.defaulted[0]?.reason === "blocked-term",
    JSON.stringify(blocked.defaulted),
  );

  const long = fillSlots("What did {defendantLabel} say?", {
    defendantLabel: "the man who lives at 42 Elm Street and runs the shop on the corner",
  });
  check("property 2: an over-long slot value is rejected", long.defaulted[0]?.reason === "too-long");

  // ---- PROPERTY 3: ONE state map ----

  const elements = [
    { id: "e1", name: "Element one" },
    { id: "e2", name: "Element two" },
  ];
  let map = createElementStateMap(elements);
  check("property 3: every element starts not-yet", Object.values(map).every((r) => r.state === "not-yet"));

  map = recordDepthAnswer(map, { elementId: "e1", questionId: "q1", answerText: "We agreed in writing." });
  check("property 3: an answered element is provided", map.e1.state === "provided");
  check("property 3: the answer is retained verbatim", map.e1.userText === "We agreed in writing.");
  check("property 3: provenance is recorded", map.e1.providedVia === "depth-answer");

  check(
    "property 3: the readiness view reads the SAME map",
    elementsStillOutstanding(map).map((r) => r.elementId).join(",") === "e2",
  );

  let threw = false;
  try {
    recordDepthAnswer(map, { elementId: "nope", questionId: "q", answerText: "x" });
  } catch {
    threw = true;
  }
  check("property 3: an unknown element id is a loud error, not a silent no-op", threw);

  // ---- PROPERTY 4: "I don't know" resolves ----

  map = recordCannotProvide(map, { elementId: "e2", questionId: "q2", answerText: "I don't know" });
  check("property 4: unknown resolves to cannot-provide", map.e2.state === "cannot-provide");
  check("property 4: cannot-provide clears providedVia", map.e2.providedVia === undefined);
  check(
    "property 4: cannot-provide does NOT hold the readiness gate",
    elementsStillOutstanding(map).length === 0,
    JSON.stringify(elementsStillOutstanding(map)),
  );
  /*
   * ---- no two questions share an id ---------------------------------------
   *
   * THE DEFECT THIS EXISTS TO CATCH, which sat in the registry for twelve days:
   * `depth-contractor-loss` appeared TWICE, same id, same elementId, different
   * text. The second was added under a comment saying the element was "still
   * unauthored" when it had been authored two days before.
   *
   * Two consequences, and the first is the one that reaches a person.
   * `selectDepthQuestions` asks EVERY authored question for an element — no
   * suppression, by design — so a contractor damage claimant was asked the same
   * thing twice in two phrasings, back to back. And a licensee approval is keyed
   * by id, so neither copy could be approved: there was no addressable text.
   *
   * `exportReviewPacket` found it and reported it. This suite did not look, which
   * is why it survived a dozen runs of a suite whose whole job is this registry.
   *
   * Asserted as a property: no id occurs more than once. It does not name
   * `depth-contractor-loss`, so it keeps working when the next duplicate is a
   * different id.
   */
  {
    const seen = new Map();
    for (const question of DEPTH_QUESTIONS) {
      seen.set(question.id, (seen.get(question.id) ?? 0) + 1);
    }
    const duplicates = [...seen.entries()].filter(([, count]) => count > 1);

    check(
      "registry: no two depth questions share an id",
      duplicates.length === 0,
      duplicates.map(([id, count]) => `${id} x${count}`).join(", ") ||
        "(none)",
    );

    /*
     * And the same for the elementId + text pair, which is the near-miss version:
     * two DIFFERENT ids asking the same element the same question would not trip
     * the check above and would still ask a person twice.
     */
    const pairs = new Map();
    for (const question of DEPTH_QUESTIONS) {
      const key = `${question.elementId}::${question.text}`;
      pairs.set(key, (pairs.get(key) ?? 0) + 1);
    }
    const repeated = [...pairs.entries()].filter(([, count]) => count > 1);

    check(
      "registry: no element is asked the identical question twice under different ids",
      repeated.length === 0,
      repeated.map(([key]) => key).join(" | ") || "(none)",
    );
  }

  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  if (failures) process.exitCode = 1;
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
