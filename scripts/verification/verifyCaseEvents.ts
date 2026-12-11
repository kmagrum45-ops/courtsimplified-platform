/**
 * The case-event vocabulary stays sourced, and the untyped option stays
 * first-class.
 *
 * COSTS NOTHING. Pure function calls plus a migration-file read.
 *
 * The old Small Claims screens were removed 2 Dec 2026: the check that the old
 * form sent the selected case with its analysis request, and the check that the
 * builder's guided-route facts (draftIntakeFacts) overrode document selections,
 * went with them.
 *
 * WHY. Two things this step depends on are the kind that erode quietly:
 *
 *   1. `other-user-described` is a DESIGN CONSTRAINT, not a convenience. A
 *      later session looking at a list of eleven sourced types and one untyped
 *      one will be tempted to treat the untyped one as a fallback — move it
 *      last, label it "none of the above", make it the default. Forcing a real
 *      event into a wrong type corrupts every derivation downstream:
 *      deriveCaseStage reads types, the contradiction check reads types, and a
 *      mis-typed event produces a confident wrong answer instead of an honest
 *      gap. The constraint is carried in the data as `firstClassUntyped` so
 *      demoting it means deleting a field this check reads.
 *
 *   2. Every other type asserts a procedural characterisation of the user's
 *      case, which CLAUDE.md section 2 requires to cite a real provision.
 *
 *   3. A sentence that names the event of the step the person confirmed is
 *      offered as that kind of step, with why, instead of being asked cold
 *      (2026-10-13, R6: "I won my small claims case" asked "What kind of step
 *      was this?" after "Judgment obtained, unpaid" was confirmed) -- and only
 *      that step's own event, never for a "no", never with no confirmed step.
 *
 *   4. Only a dateless "still waiting" sentence ("It's been months and he
 *      hasn't paid anything", "She won't answer my calls", "Nothing has
 *      happened since") is not offered as a step to classify (2026-10-13,
 *      JU). Every other sentence is, including every not-done fact about a
 *      duty ("the sidewalk wasnt salted at all", "He didn't show up to the
 *      hearing") -- the failure this guards against is a real fact silently
 *      dropped (review 2026-10-14).
 *
 * Run: node --import tsx scripts/verification/verifyCaseEvents.ts
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import {
  CASE_EVENT_TYPES,
  SMALL_CLAIMS_RULES_SOURCE_URL,
  isSingletonType,
  untypedEventDefinition,
} from "../../src/lib/case-system/events/caseEventTypes";
import {
  EVENT_TYPE_MAPPING,
  liveCaseEvents,
  reliableOccurredAt,
  toProceduralEvents,
  type CaseEventRow,
} from "../../src/lib/case-system/events/caseEventAdapter";
import {
  existingSingletonEvents,
  findCaseEventInconsistencies,
} from "../../src/lib/case-system/events/caseEventConsistency";
import {
  parseEventRequest,
  pickedDate,
} from "../../src/lib/case-system/events/caseEventRequest";
import {
  candidateFingerprint,
  candidatesAwaitingAnswer,
  candidatesFromMasterResult,
  candidatesFromTimeline,
  describesNothingHappening,
  resolveCandidates,
  type CandidateDismissalRow,
  candidatesStillInText,
} from "../../src/lib/case-system/events/caseEventCandidates";
import {
  deriveCaseStageWithEvents,
  stageFactsFromEvents,
} from "../../src/lib/case-system/events/caseStageFromEvents";
import { STEP_EVENT, suggestedEventForSentence } from "../../src/lib/case-system/events/stepEvent";
import { stagesForPathway } from "../../src/lib/case-system/stage-map/stageMap";
import {
  analysisFreshness,
  freshnessMessage,
} from "../../src/lib/case-system/events/caseAnalysisFreshness";

let failures = 0;

function check(name: string, ok: boolean, detail?: string): void {
  if (ok) {
    console.log(`pass  ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

const MIGRATION = readFileSync(
  path.join(__dirname, "..", "..", "supabase", "migrations", "20260913120000_add_case_events.sql"),
  "utf8",
);

const VENDORED = readFileSync(
  path.join(__dirname, "..", "..", "docs", "sources", "oreg-258-98-cited-rules.txt"),
  "utf8",
);

/**
 * The own keys of every `master_result: { ... }` object literal in a source file: the object is matched brace to brace,
 * with comments and string contents blanked first, and only its top-level entries are read (a key of a nested object is
 * not the object's own). A spread (`...x`) is not a key.
 */
function masterResultKeys(source: string): string[][] {
  // Blank comments and the inside of strings and template literals, keeping every other character in place.
  const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, (match) => (match.startsWith("/") ? " ".repeat(match.length) : `${match[0]}${" ".repeat(Math.max(0, match.length - 2))}${match[match.length - 1]}`));
  const out: string[][] = [];
  for (const found of code.matchAll(/master_result\s*:\s*\{/g)) {
    const start = (found.index ?? 0) + found[0].length;
    let depth = 1;
    let entry = "";
    const keys: string[] = [];
    const take = () => {
      const key = /^\s*([A-Za-z_$][\w$]*)\s*(?::|,|$)/.exec(entry)?.[1];
      if (key) keys.push(key);
      entry = "";
    };
    for (let at = start; at < code.length && depth > 0; at += 1) {
      const ch = code[at];
      if (ch === "{" || ch === "(" || ch === "[") depth += 1;
      if (ch === "}" || ch === ")" || ch === "]") depth -= 1;
      if (depth === 0) break;
      if (depth === 1 && ch === ",") take();
      else entry += ch;
    }
    take();
    out.push(keys);
  }
  return out;
}

function row(over: Partial<CaseEventRow> & Pick<CaseEventRow, "id" | "event_type">): CaseEventRow {
  return {
    case_id: "case-1",
    court_path: "small-claims",
    title: over.event_type,
    description: null,
    occurred_at_raw: null,
    occurred_at_normalized: null,
    date_certainty: "unknown",
    scheduled_for_raw: null,
    scheduled_for_normalized: null,
    scheduled_for_certainty: "unknown",
    source: "user-stated",
    narrative_basis: null,
    related_document_id: null,
    supersedes_event_id: null,
    retracted_at: null,
    created_at: "2026-09-13T00:00:00Z",
    ...over,
  };
}

function main(): void {
  // ---- The untyped option is first-class ----

  const untypedCount = CASE_EVENT_TYPES.filter((item) => item.firstClassUntyped).length;
  check("exactly one type is the first-class untyped option", untypedCount === 1, `found ${untypedCount}`);
  check("it is other-user-described", untypedEventDefinition().type === "other-user-described");
  check(
    "the untyped option carries no rule, and asserts nothing",
    untypedEventDefinition().rule === null && untypedEventDefinition().ruleQuote === "",
  );
  check(
    "it is NOT last in the list — a fallback is what last position signals",
    CASE_EVENT_TYPES[CASE_EVENT_TYPES.length - 1]?.type !== "other-user-described" ||
      CASE_EVENT_TYPES.length === 1,
    "ordering is presentation-significant; keep it out of the trailing 'none of the above' slot",
  );

  // ---- Every other type is sourced ----

  for (const definition of CASE_EVENT_TYPES) {
    if (definition.firstClassUntyped) continue;

    check(`[${definition.type}] cites a rule`, (definition.rule || "").length > 0);
    check(`[${definition.type}] quotes the rule`, definition.ruleQuote.length > 20);
    check(
      `[${definition.type}] cites O. Reg. 258/98`,
      definition.sourceUrl === SMALL_CLAIMS_RULES_SOURCE_URL,
    );
    check(
      `[${definition.type}] records a verification date`,
      /^\d{4}-\d{2}-\d{2}$/.test(definition.verifiedAt || ""),
    );
  }

  // Spot-check two quotes against the vendored regulation. Only rr. 16-20 are
  // vendored, so only those can be checked here — the rest were read from the
  // same document and are checked by the citation fields above.
  check(
    "the trial-date quote matches the vendored r. 16.01 (1)",
    VENDORED.includes("has filed a request to the clerk  (Form  9B)  to  fix  a"),
  );

  // ---- Cardinality ----

  check("claim-filed is singleton", isSingletonType("claim-filed"));
  check("motion-served is repeatable", !isSingletonType("motion-served"));
  check(
    "defence-filed is NOT treated as a case-wide singleton",
    !isSingletonType("defence-filed"),
    "r. 9.01 gives each defendant a defence; a three-defendant case has three",
  );

  // ---- The migration encodes the decisions ----

  check("migration targets dev only in its header", /courtsimplified-dev/.test(MIGRATION));
  // The migration's own comments legitimately EXPLAIN why there is no
  // system-inference value, so a whole-file grep fires on the explanation.
  // (It did, on the first run.) Assert on the constraint itself.
  const sourceConstraint =
    MIGRATION.match(/CONSTRAINT "case_events_source_check"[\s\S]*?\]\)\)/)?.[0] ?? "";
  check("the source CHECK constraint was found", sourceConstraint.length > 40);
  check(
    "source CHECK has no system-inference value",
    sourceConstraint.length > 40 && !/system-inference/.test(sourceConstraint),
    "an unconfirmed parse is a candidate, not a row",
  );
  check(
    "source CHECK allows only the three confirmed sources",
    ["user-stated", "confirmed-from-narrative", "confirmed-from-document"].every((value) =>
      sourceConstraint.includes(value),
    ),
  );
  check("RLS is enabled", /ENABLE ROW LEVEL SECURITY/.test(MIGRATION));
  check(
    "ownership policy matches the case_documents convention",
    /auth"\."uid\(\) = "user_id"/.test(MIGRATION) || /auth"\."uid"\(\) = "user_id"/.test(MIGRATION),
  );
  check("there is no updated_at column", !/"updated_at"/.test(MIGRATION));
  check("occurred_at_normalized is nullable", !/"occurred_at_normalized" "date" NOT NULL/.test(MIGRATION));
  check("supersession uses ON DELETE RESTRICT", /supersedes_event_id[\s\S]{0,200}ON DELETE RESTRICT/.test(MIGRATION));
  check("court_path is constrained to small-claims", /case_events_court_path_check/.test(MIGRATION));
  check("the live-events index exists", /case_events_case_id_live_idx/.test(MIGRATION));

  // ---- Supersession and retraction ----

  const withCorrection = [
    row({ id: "a", event_type: "claim-filed" }),
    row({ id: "b", event_type: "claim-filed", supersedes_event_id: "a" }),
    row({ id: "c", event_type: "motion-served", retracted_at: "2026-09-13T00:00:00Z" }),
  ];
  const live = liveCaseEvents(withCorrection).map((item) => item.id);
  check("a superseded event is not live", !live.includes("a"), live.join(","));
  check("the correction is live", live.includes("b"));
  check("a retracted event is not live", !live.includes("c"));
  check("the superseded row is still present in the input, not deleted", withCorrection.length === 3);

  // ---- Approximate dates never become facts ----

  const approximate = row({
    id: "d",
    event_type: "claim-served",
    occurred_at_raw: "sometime in March",
    occurred_at_normalized: "2026-03-15",
    date_certainty: "approximate",
  });
  check("an approximate date is not treated as reliable", reliableOccurredAt(approximate) === null);
  check(
    "an approximate date does not reach ProceduralEvent",
    toProceduralEvents([approximate])[0]?.occurredAtNormalized === undefined,
  );

  const exact = row({
    id: "e",
    event_type: "claim-served",
    occurred_at_raw: "4 March 2026",
    occurred_at_normalized: "2026-03-04",
    date_certainty: "exact",
  });
  check(
    "an exact date does reach ProceduralEvent",
    toProceduralEvents([exact])[0]?.occurredAtNormalized === "2026-03-04",
  );

  // ---- The adapter is total, and marks its approximations ----

  for (const definition of CASE_EVENT_TYPES) {
    check(`[${definition.type}] has a mapping entry`, EVENT_TYPE_MAPPING[definition.type] !== undefined);
  }
  check(
    "the untyped option maps to unknown, not to a real procedural type",
    EVENT_TYPE_MAPPING["other-user-described"].union === "unknown",
  );
  const approximated = Object.values(EVENT_TYPE_MAPPING).filter((entry) => !entry.exact);
  check(
    "every approximate mapping says why",
    approximated.every((entry) => (entry.note || "").length > 20),
    `${approximated.length} approximate mapping(s)`,
  );

  // ---- Contradictions are surfaced, not resolved ----

  const defenceNoService = [
    row({ id: "f", event_type: "defence-filed", title: "Defence filed", occurred_at_raw: "4 March" }),
  ];
  const found = findCaseEventInconsistencies(defenceNoService);
  check("a defence with no service is surfaced", found.length >= 1, `${found.length} found`);
  check(
    "it cites the rule that makes it odd",
    found[0]?.rule.includes("r. 9.01") === true && found[0].ruleQuote.length > 20,
  );
  check(
    "it says the gap may be in the record, not the case",
    /may simply be a gap/.test(found[0]?.observation || ""),
  );
  check(
    "leaving it alone is always an option",
    found.every((item) => item.options.some((option) => /leave it as it is/i.test(option))),
  );
  check(
    "it never tells the user what happened",
    found.every((item) => !/you were|you must|you should/i.test(item.observation)),
    found[0]?.observation,
  );

  // A complete, ordered record produces nothing.
  const consistent = [
    row({ id: "g", event_type: "claim-filed" }),
    row({ id: "h", event_type: "claim-served" }),
    row({ id: "i", event_type: "defence-filed" }),
    row({ id: "j", event_type: "settlement-conference-held" }),
  ];
  check("a consistent record produces no notices", findCaseEventInconsistencies(consistent).length === 0);

  // Approximate dates must not manufacture an inversion.
  const approxInversion = [
    row({ id: "k", event_type: "claim-served", occurred_at_raw: "around June", occurred_at_normalized: "2026-06-01", date_certainty: "approximate" }),
    row({ id: "l", event_type: "defence-filed", occurred_at_raw: "4 March", occurred_at_normalized: "2026-03-04", date_certainty: "exact" }),
  ];
  check(
    "an approximate date does not manufacture an out-of-order notice",
    findCaseEventInconsistencies(approxInversion).every((item) => !item.id.endsWith("-out-of-order")),
  );

  // ---- Singleton collision is surfaced, per-party types are not ----

  const twoClaims = [row({ id: "m", event_type: "claim-filed" })];
  check(
    "recording a second claim-filed surfaces the first",
    existingSingletonEvents(twoClaims, "claim-filed", isSingletonType).length === 1,
  );
  check(
    "a second defence-filed does NOT surface a collision",
    existingSingletonEvents(
      [row({ id: "n", event_type: "defence-filed" })],
      "defence-filed",
      isSingletonType,
    ).length === 0,
    "multi-defendant cases legitimately have several, and there is no party model",
  );

  // ---- The writer never parses a date ----
  //
  // "4 March" has no year in it. A route that turned it into 2026-03-04 would
  // be guessing and would then store the guess as a fact. Every prose form is
  // REJECTED, not converted.

  for (const prose of ["4 March", "last Tuesday", "March 4 2026", "04/03/2026", "sometime in spring"]) {
    check(`[${prose}] is rejected, not parsed`, pickedDate(prose).ok === false);
  }

  const picked = pickedDate("2026-03-04");
  check("an ISO date the user picked is accepted", picked.ok === true && picked.date === "2026-03-04");
  check("an absent date is accepted", pickedDate(undefined).ok === true);
  check("an impossible date is rejected", pickedDate("2026-02-31").ok === false);

  const proseRequest = parseEventRequest({
    eventType: "claim-filed",
    title: "I filed my claim",
    occurredAtRaw: "4 March",
    occurredAtNormalized: "4 March",
  });
  check("a request carrying a prose normalized date is refused outright", proseRequest === null);

  const goodRequest = parseEventRequest({
    eventType: "claim-filed",
    title: "I filed my claim",
    occurredAtRaw: "4 March",
    occurredAtNormalized: "2026-03-04",
    dateCertainty: "exact",
  });
  check("a request with raw words plus a picked date is accepted", goodRequest !== null);
  check(
    "the user's own words are kept alongside the picked date",
    goodRequest?.occurredAtRaw === "4 March" && goodRequest?.occurredAtNormalized === "2026-03-04",
  );

  // ---- The route owns event_type membership, and nothing else the DB owns ----

  check(
    "an event type outside the sourced vocabulary is refused",
    parseEventRequest({ eventType: "claim-withdrawn", title: "t" }) === null,
  );
  check(
    "the untyped option is accepted like any other",
    parseEventRequest({ eventType: "other-user-described", title: "Something happened" }) !== null,
  );
  check(
    "a bad certainty is refused before it reaches the database",
    parseEventRequest({ eventType: "claim-filed", title: "t", dateCertainty: "probably" }) === null,
  );

  // The route must NOT re-implement what the CHECK constraints hold. A
  // narrative-confirmed event with no basis is invalid, and the DATABASE is
  // what rejects it — case_events_narrative_basis_present, verified live.
  check(
    "the route does not duplicate the narrative-basis CHECK",
    parseEventRequest({
      eventType: "claim-filed",
      title: "t",
      source: "confirmed-from-narrative",
    }) !== null,
    "the database owns this invariant; duplicating it here is how the two drift",
  );

  // ---- Candidates: three states, and only one of them is stored ----

  const SENTENCE = "I was served with the claim on the 4th of March.";

  const candidates = [
    { transientId: "timeline_1", title: "Served with the claim", narrativeBasis: SENTENCE },
    { transientId: "timeline_2", title: "Something else", narrativeBasis: "We spoke on the phone." },
  ];

  const noAnswers = resolveCandidates(candidates, [], []);
  check(
    "a candidate nobody has answered is unanswered",
    noAnswers.every((candidate) => candidate.state === "unanswered"),
  );
  check("unanswered candidates are what the surface prompts on", candidatesAwaitingAnswer(noAnswers).length === 2);

  const confirmedEvent = row({
    id: "ev-1",
    event_type: "claim-served",
    source: "confirmed-from-narrative",
    narrative_basis: SENTENCE,
  });
  const afterConfirm = resolveCandidates(candidates, [confirmedEvent], []);
  check(
    "a candidate confirmed into an event reads as confirmed",
    afterConfirm[0]?.state === "confirmed" && afterConfirm[0]?.confirmedEventId === "ev-1",
  );
  check("the other candidate is untouched", afterConfirm[1]?.state === "unanswered");

  const dismissal: CandidateDismissalRow = {
    id: "dis-1",
    case_id: "case-1",
    candidate_fingerprint: candidateFingerprint(SENTENCE),
    narrative_basis: SENTENCE,
    suggested_event_type: "",
    dismissed_at: "2026-09-13T00:00:00Z",
    restored_at: null,
  };
  const afterDismiss = resolveCandidates(candidates, [], [dismissal]);
  check("a dismissed candidate reads as dismissed", afterDismiss[0]?.state === "dismissed");
  check("it is not prompted on again", candidatesAwaitingAnswer(afterDismiss).length === 1);

  const afterRestore = resolveCandidates(candidates, [], [
    { ...dismissal, restored_at: "2026-09-14T00:00:00Z" },
  ]);
  check(
    "restoring a dismissal makes the candidate answerable again",
    afterRestore[0]?.state === "unanswered",
  );

  // ---- The fingerprint survives a re-parse, and ignores the type ----

  check(
    "a fresh parse of the same sentence produces the same fingerprint",
    candidateFingerprint(SENTENCE) === candidateFingerprint(SENTENCE),
  );
  check(
    "trailing punctuation and whitespace do not change identity",
    candidateFingerprint(SENTENCE) === candidateFingerprint(`  ${SENTENCE.replace(/\.$/, "")}  `),
  );
  check(
    "a genuinely different sentence is a different candidate",
    candidateFingerprint(SENTENCE) !== candidateFingerprint("I was served in April."),
  );
  // Behavioural, not arity-based. An arity check (`fn.length === 1`) does NOT
  // catch a defaulted second parameter — `(a, type = "")` still reports length
  // 1 — and the mutation suite caught that hole. This asserts the property that
  // actually matters: whatever is passed alongside the sentence, the
  // fingerprint is unchanged, so a dismissed sentence cannot reappear re-typed.
  const withExtraArg = (candidateFingerprint as (...args: unknown[]) => string)(
    SENTENCE,
    "claim-served",
  );
  const withOtherArg = (candidateFingerprint as (...args: unknown[]) => string)(
    SENTENCE,
    "motion-served",
  );
  check(
    "the fingerprint ignores anything passed beside the sentence",
    withExtraArg === candidateFingerprint(SENTENCE) && withOtherArg === withExtraArg,
    "a type folded into the hash would let a dismissed sentence return under another type",
  );

  // ---- Silence is never recorded as an answer ----

  const CANDIDATES_SRC = readFileSync(
    path.join(__dirname, "..", "..", "src", "lib", "case-system", "events", "caseEventCandidates.ts"),
    "utf8",
  );
  const DISMISSALS_MIGRATION = readFileSync(
    path.join(
      __dirname, "..", "..", "supabase", "migrations",
      "20260913140000_add_case_event_candidate_dismissals.sql",
    ),
    "utf8",
  );

  check(
    "there is no expiry, sweep or bulk-reviewed marker in the candidate logic",
    !/expire|expiry|sweep|reviewed_at|bulkReview/i.test(CANDIDATES_SRC),
    "any of those would convert a candidate the user skipped into a no",
  );
  // Assert on the SCHEMA, not the file. The migration's own comments explain
  // the three states, so a whole-file grep fires on the explanation — the same
  // mistake made once already on the system-inference check. Strip SQL comments
  // and the COMMENT ON string literals before testing.
  const dismissalsSchema = DISMISSALS_MIGRATION.split("\n")
    .filter((line) => !/^\s*--/.test(line))
    .join("\n")
    .replace(/COMMENT ON[\s\S]*?;/g, "");

  check(
    "the dismissals table stores no 'unanswered' or 'pending' state",
    !/pending|unanswered/i.test(dismissalsSchema),
    "unanswered is the ABSENCE of a row; giving it a row gives silence somewhere to be written",
  );
  check(
    "a dismissal is reversible rather than deleted",
    /restored_at/.test(DISMISSALS_MIGRATION),
  );
  check(
    "one live dismissal per sentence per case",
    /UNIQUE INDEX[\s\S]{0,200}candidate_fingerprint[\s\S]{0,120}restored_at" IS NULL/.test(
      DISMISSALS_MIGRATION,
    ),
  );

  // ---- Candidates come from the persisted timeline, tolerantly ----

  const fromTimeline = candidatesFromTimeline([
    { id: "t1", title: "Served", sourceText: SENTENCE },
    { id: "t2", description: "Only a description here." },
    { id: "t3" },
    null,
    "not an object",
  ]);
  check("a timeline entry with a sentence becomes a candidate", fromTimeline.length === 2);
  check(
    "an entry with no usable sentence is skipped, not invented",
    fromTimeline.every((candidate) => candidate.narrativeBasis.length > 0),
  );
  check("a malformed timeline yields nothing rather than throwing", candidatesFromTimeline(null).length === 0);

  // Walkthrough JU (2026-10-13): "It's been months and he hasn't paid
  // anything." was offered as a step to classify. A sentence with no date
  // that says only that something did NOT happen is not a step; anything
  // that did happen, or has a date, still is.
  const notSteps = [
    "It's been months and he hasn't paid anything.",
    "its been months and he hasnt paid anything",
    "She won't answer my calls or texts.",
    "Nothing has happened since.",
    "He still hasn't paid a cent.",
    "hes paid nothing",
    "He refuses to pay.",
    "he wont return my texts",
    "It's been weeks and nothing has happened.",
  ];
  // Must not misfire (review 2026-10-13): each says something did NOT
  // happen, but names a court step or an obligation, or has a clause where
  // something did happen -- a fact the person may want recorded.
  const factsNotToDrop = [
    "He didn't fix the roof and it leaked.",
    "The contractor never finished the job.",
    "My employer didn't pay my last two paychecks.",
    "The landlord never returned my deposit.",
    "The landlord refuses to give back my deposit.",
    "He didn't show up to the hearing.",
    "My ex did not attend the case conference.",
    "I never received the plaintiff's claim.",
    "He never filed a defence.",
    "He has not complied with the order.",
    "He doesn't pay child support.",
    "He won't let me see the kids.",
    "There has been no response to my demand letter.",
    "He never showed up to fix it.",
    // Review 2026-10-14: the rule is a short list of "still waiting" phrases,
    // never a list of words a fact must contain. Any not-done fact about a
    // duty stays, whatever its words (two are from walkthrough personas).
    "the sidewalk wasnt salted at all.",
    "i havent seen him in 4 months.",
    "The city never cleared the ice.",
    "He never told me about the mould.",
    "She didn't disclose the water damage.",
    "The dog wasn't on a leash.",
    "He wasn't wearing a seatbelt.",
    "The landlord never gave me a receipt.",
    "My boss never gave me a reason.",
    "He hasn't paid rent since the spring.",
  ];
  const stillSteps = [
    "I won my small claims case against my old roommate in May.",
    "i got the plaintiffs claim in the mail on september 28",
    "He filed a defence saying I damaged the carpet.",
    "I didn't respond, and now I was noted in default.",
    "He hasn't paid since May 14.",
    "He did not pay, so I filed a claim.",
    "The court sent a notice for a settlement conference on november 12.",
    "Last week the judge did not grant the motion.",
    SENTENCE,
  ];
  for (const sentence of notSteps) {
    check(`not offered as a step: '${sentence}'`, describesNothingHappening(sentence) && candidatesFromTimeline([{ id: "n", sourceText: sentence }]).length === 0);
  }
  for (const sentence of [...stillSteps, ...factsNotToDrop]) {
    check(`still offered as a step: '${sentence}'`, !describesNothingHappening(sentence) && candidatesFromTimeline([{ id: "p", sourceText: sentence }]).length === 1);
  }
  check(
    "candidates carry no procedural type — the parser does not classify",
    fromTimeline.every((candidate) => candidate.suggestedEventType === undefined),
  );

  // ---- Stage moves from events, and says why ----

  const noEvents = deriveCaseStageWithEvents({} as never, []);
  check("no events and no intake answers gives no stage", noEvents.stage === "unknown");

  const defenceOnly = deriveCaseStageWithEvents({} as never, [
    row({ id: "s1", event_type: "defence-filed" }),
  ]);
  check("recording a defence moves the case to conference", defenceOnly.stage === "conference");
  check(
    "and says why, from the event",
    defenceOnly.basis.some((line) => /you recorded that a defence was filed/.test(line)),
    defenceOnly.basis.join(" | "),
  );
  check(
    "the event reason comes before the intake reason",
    /you recorded/.test(defenceOnly.basis[0] ?? ""),
  );
  check(
    "a defence implies the claim was filed, citing the rule",
    defenceOnly.basis.some((line) => /r\. 7\.01 \(1\)/.test(line)),
  );

  // An event can set a fact TRUE. It must never set one false.
  const intakeSaysFiled = deriveCaseStageWithEvents({ claimFiled: true } as never, []);
  check(
    "an intake answer still counts when no event contradicts it",
    intakeSaysFiled.stage === "already-started",
  );
  const factsAfter = stageFactsFromEvents([row({ id: "s2", event_type: "claim-served" })]);
  check("a recorded event sets its fact true", factsAfter.claimServed === true);
  // The one-directional rule is enforced by the TYPE — the fields are `?: true`,
  // not `?: boolean`, so "false" is unrepresentable. A runtime check comparing
  // against false is vacuous (tsc says so: the types have no overlap), and a
  // check that cannot fail is worse than none. Assert the type instead.
  const STAGE_FACTS_SRC = readFileSync(
    path.join(__dirname, "..", "..", "src", "lib", "case-system", "events", "caseStageFromEvents.ts"),
    "utf8",
  );
  check(
    "the stage-fact fields are typed `?: true`, making false unrepresentable",
    /claimFiled\?: true;/.test(STAGE_FACTS_SRC) &&
      /claimServed\?: true;/.test(STAGE_FACTS_SRC) &&
      /defenceFiled\?: true;/.test(STAGE_FACTS_SRC),
    "absence of a recorded event is not evidence the step did not happen, so no event may set a fact false",
  );
  check("and a recorded event does set its fact", factsAfter.claimServed === true);
  check(
    "a superseded event does not move the stage",
    deriveCaseStageWithEvents({} as never, [
      row({ id: "s3", event_type: "defence-filed" }),
      row({ id: "s4", event_type: "claim-filed", supersedes_event_id: "s3" }),
    ]).stage !== "conference",
  );

  // ---- Staleness is reported, never acted on ----

  const analysedAt = "2026-09-10T00:00:00Z";
  const master = { derivedFrom: { at: analysedAt, latestEventCreatedAt: null } };

  check(
    "an analysis with no derivedFrom is never-analyzed, not stale",
    analysisFreshness({}, []).state === "never-analyzed",
    "calling every pre-existing case stale on a missing key would be wrong",
  );
  check("an analysis with no newer events is fresh", analysisFreshness(master, []).state === "fresh");

  const staleness = analysisFreshness(master, [
    row({ id: "f1", event_type: "claim-filed", created_at: "2026-09-12T00:00:00Z" }),
    row({ id: "f2", event_type: "claim-served", created_at: "2026-09-13T00:00:00Z" }),
  ]);
  check("events recorded after the analysis make it stale", staleness.state === "stale");
  check(
    "it counts them",
    staleness.state === "stale" && staleness.newEventCount === 2,
  );
  check(
    "a retracted event does not make an analysis stale",
    analysisFreshness(master, [
      row({
        id: "f3",
        event_type: "claim-filed",
        created_at: "2026-09-12T00:00:00Z",
        retracted_at: "2026-09-12T01:00:00Z",
      }),
    ]).state === "fresh",
  );

  const message = freshnessMessage(staleness) ?? "";
  check("the staleness message says nothing changes on its own", /nothing here changes on its own/.test(message));
  check(
    "it does not claim the analysis is wrong",
    !/incorrect|wrong|invalid/i.test(message),
    message,
  );
  check("a fresh analysis produces no message", freshnessMessage({ state: "fresh" }) === null);

  const FRESHNESS_SRC = readFileSync(
    path.join(__dirname, "..", "..", "src", "lib", "case-system", "events", "caseAnalysisFreshness.ts"),
    "utf8",
  );
  check(
    "nothing in the freshness module triggers a recompute",
    !/fetch\(|runCourtSimplifiedBrain|recompute\(/.test(FRESHNESS_SRC),
    "recomputing costs API calls and is the user's decision, not a side effect of reading",
  );

  // The reader and the message are inert without a writer. They shipped one
  // commit before the writer did, and every case read as "never-analyzed" in
  // the meantime — a whole half of the loop present and doing nothing. This
  // check exists so that cannot recur silently.
  const BUILDER_SRC = readFileSync(
    path.join(__dirname, "..", "..", "app", "builder", "page.tsx"),
    "utf8",
  );
  check(
    "the analysis save site writes derivedFrom",
    /buildDerivedFrom\(/.test(BUILDER_SRC) && /derivedFrom\b/.test(BUILDER_SRC),
    "without it every case reads never-analyzed and the staleness banner never fires",
  );
  check(
    "it reads the events at save time, not from stale state",
    /from\("case_events"\)[\s\S]{0,300}buildDerivedFrom\(/.test(BUILDER_SRC),
    "stamping against an older view would date the analysis wrongly",
  );

  // The other half of the stage derivation. Same failure shape as derivedFrom:
  // deriveCaseStageWithEvents reads intakeFacts, nothing wrote it, and every
  // case handed it {} — so the stage came entirely from events and a user who
  // told intake they had filed saw "Not enough recorded to say".
  // The property, not the layout (10 Dec 2026): the check read up to 800 characters after "master_result: {", so comments
  // added inside the object pushed `intakeFacts,` past the window and it failed on main while the site still wrote the key.
  // Now: the whole master_result object written at the save site (matched brace to brace, comments and strings left out)
  // has intakeFacts as one of its own keys, however long the object grows.
  const savedKeys = masterResultKeys(BUILDER_SRC);
  check(
    "the analysis save site writes intakeFacts",
    savedKeys.some((keys) => keys.includes("intakeFacts")),
    `master_result keys found: ${JSON.stringify(savedKeys)}; without intakeFacts deriveCaseStageWithEvents gets {} for the intake half`,
  );
  check(
    "self-test: a key far into the object is found; a key only in a comment, a string or a nested object is not",
    masterResultKeys(`x({ master_result: {\n${"// a long comment\n".repeat(80)}  workflowStatus: { intakeFacts: 1 },\n  intakeFacts,\n} })`).some((keys) => keys.includes("intakeFacts"))
      && !masterResultKeys(`x({ master_result: {\n  // intakeFacts,\n  note: "intakeFacts,",\n  workflowStatus: { intakeFacts: 1 },\n} })`).some((keys) => keys.includes("intakeFacts")),
  );
  check(
    "intakeFacts records only TRUE, never false",
    !/claimFiled: false|claimServed: false|defenceFiled: false/.test(BUILDER_SRC),
    "not selecting a document is not the user saying the step did not happen",
  );

  // ---------------------------------------------------------------------
  // WHERE THE CANDIDATES ARE READ FROM.
  //
  // The candidate surface shipped reading `master_result.timeline`, a key no
  // write path has ever set. Every request resolved zero candidates and the
  // surface was permanently empty. `candidatesFromTimeline` was correct and
  // covered the whole time — it was handed `undefined`. So these check the
  // LOCATION, which is the thing that was wrong.
  // ---------------------------------------------------------------------

  const blob = {
    masterCase: {
      timeline: [
        {
          id: "timeline_1",
          title: "Claim served",
          description: "Served the defendant.",
          sourceText: "I served the defendant on 4 March.",
        },
      ],
    },
  };

  check(
    "candidates are found in a blob shaped like the persisted one",
    candidatesFromMasterResult(blob).length === 1,
    "this is the read that was silently empty; if it returns [] the surface is dead again",
  );

  check(
    "a top-level `timeline` is NOT what is read",
    candidatesFromMasterResult({ timeline: blob.masterCase.timeline }).length === 0,
    "reading the old key would pass the check above while still being the bug",
  );

  const BRIDGE_SRC = readFileSync(
    path.join(process.cwd(), "src/lib/case-system/contracts/masterCaseBridge.ts"),
    "utf8",
  );
  const MIGRATION_SRC = readFileSync(
    path.join(process.cwd(), "src/lib/case-system/intelligence/courtSimplifiedBrain.ts"),
    "utf8",
  );

  // The two halves of the assertion that was written without checking:
  // masterCaseBridge nests `timeline`, and the brain (courtSimplifiedBrain.ts) persists that
  // object under `masterCase`. If either moves, the read above goes stale in
  // exactly the way it did before, so both are asserted rather than assumed.
  check(
    "masterCaseBridge still puts timeline inside the master case",
    /timeline: intelligence\.normalizedIntake\.events\.map\(mapEvent\)/.test(BRIDGE_SRC),
    "the entries would no longer be at masterCase.timeline",
  );
  check(
    "the brain still persists it under `masterCase`",
    /masterResultPatch: \{ \.\.\.masterResultPatch, masterCase\b/.test(MIGRATION_SRC),
    "the blob key the route reads would change",
  );

  const CANDIDATES_ROUTE_SRC = readFileSync(
    path.join(process.cwd(), "app/api/cases/event-candidates/route.ts"),
    "utf8",
  );
  // Comments stripped first. The unstripped version of this check failed on
  // the route's own note explaining the old key — the third time in this
  // codebase that a check has fired on its own explanation. A check that reads
  // prose is reading the wrong thing.
  const withoutComments = (source: string) =>
    source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

  check(
    "the route does not reach into the blob itself",
    /candidatesFromMasterResult\(/.test(withoutComments(CANDIDATES_ROUTE_SRC)) &&
      !/masterResult\??\.(timeline|masterCase)/.test(withoutComments(CANDIDATES_ROUTE_SRC)),
    "an inline read puts the key back out of reach of the checks above",
  );

  // ---------------------------------------------------------------------
  // CONFIRMED EVENTS REACHING THE ANALYSIS.
  //
  // `confirmedEvents` existed the whole way down to buildProceduralState and
  // nothing in app/ ever supplied it, so every run received []. Confirming an
  // event changed the timeline screen and nothing else.
  //
  // The first check is behavioural. The second is a SOURCE check and a weak
  // one: it cannot see whether the value actually arrives, only that the
  // route names it. A behavioural check would mean a verification suite
  // importing from app/api/, which is the coupling already recorded as a
  // problem in OUTSTANDING_ISSUES. Named as weak rather than dressed up.
  // ---------------------------------------------------------------------

  const confirmedRows: CaseEventRow[] = [
    row({
      id: "e1",
      event_type: "claim-served",
      occurred_at_raw: "4 March",
      occurred_at_normalized: "2026-03-04",
      date_certainty: "exact",
      source: "confirmed-from-narrative",
      narrative_basis: "I served the defendant on 4 March.",
    }),
    row({
      id: "e2",
      event_type: "claim-served",
      occurred_at_raw: "5 March",
      retracted_at: "2026-03-06T00:00:00.000Z",
    }),
  ];

  const threaded = toProceduralEvents(liveCaseEvents(confirmedRows));
  check(
    "confirmed rows become ProceduralEvents, retracted ones dropped",
    threaded.length === 1 && threaded[0]?.type === "claim-served",
    "this is what the analyze route now hands the brain",
  );

  const ANALYZE_ROUTE_SRC = readFileSync(
    path.join(process.cwd(), "app/api/small-claims/analyze/route.ts"),
    "utf8",
  );
  check(
    "the Small Claims analyze route supplies confirmedEvents",
    /confirmedEvents,/.test(ANALYZE_ROUTE_SRC) &&
      /loadCaseEvents\(request, user, caseId\)/.test(ANALYZE_ROUTE_SRC),
    "without it every analysis runs as though the user had confirmed nothing",
  );
  check(
    "it filters retracted events before threading them",
    /liveCaseEvents\(/.test(ANALYZE_ROUTE_SRC),
    "routing off an event the user took back is worse than not routing at all",
  );

  // ---- the confirmed step's own event (walkthrough 2026-10-13, R6) --------
  // A sentence that names the event of the step the person confirmed is
  // offered as that kind of step, with why; every other sentence is still
  // theirs to classify. Properties, not today's list: every mapped step is a
  // real Small Claims step mapped to a sourced type (never the untyped one),
  // the suggestion is only ever the confirmed step's own event, and a "no",
  // a different event, or no confirmed step offers nothing.
  {
    const smallClaimsSteps = new Map(stagesForPathway("small-claims").map((stage) => [stage.id, stage]));
    for (const [stepId, eventType] of Object.entries(STEP_EVENT)) {
      check(
        `step-event: ${stepId} is a Small Claims step mapped to a sourced type`,
        smallClaimsSteps.has(stepId) && eventType !== "other-user-described" && CASE_EVENT_TYPES.some((definition) => definition.type === eventType),
      );
    }
    const judgment = { id: "plaintiff:judgment-in-my-favour-unpaid", title: "Judgment obtained, unpaid", chosen: true };
    for (const sentence of [
      "I won my small claims case against my old roommate in May.",
      "i won my small claims case and the judge said he owes me 6500",
      "The court ordered him to pay me $6,500 plus costs.",
    ]) {
      const found = suggestedEventForSentence(sentence, judgment);
      check(
        `step-event: "${sentence.slice(0, 50)}" at the chosen judgment step is offered as a judgment, with why`,
        found?.eventType === "order-or-judgment-received" && /you confirmed “Judgment obtained, unpaid”/.test(found.basis),
        JSON.stringify(found),
      );
    }
    // Each event, said plainly, at its own step.
    for (const [stepId, sentence] of [
      ["defendant:served-defence-period-running", "He served me with the plaintiff's claim on May 3."],
      ["defendant:served-defence-period-running", "i got the plaintiffs claim in the mail on september 28"],
      ["plaintiff:defendant-noted-in-default", "He was noted in default last week."],
      ["defendant:defence-filed", "I filed my defence on June 2."],
      ["plaintiff:trial-date-set", "The trial date is set for March 3."],
      ["both:responding-to-a-motion", "He served a notice of motion on me."],
      ["defendant:judgment-against-me", "Judgment was given against me in March."],
    ] as const) {
      check(`step-event: "${sentence}" is offered at ${stepId}`, suggestedEventForSentence(sentence, { id: stepId, title: stepId })?.eventType === STEP_EVENT[stepId]);
    }
    // "You confirmed" only of a step the person chose (review 2026-10-13).
    {
      const suggestedStep = suggestedEventForSentence("I won my small claims case.", { ...judgment, chosen: false });
      check(
        "step-event: a step the site suggested is never called one the person confirmed",
        Boolean(suggestedStep) && !/you confirmed/i.test(suggestedStep!.basis) && /your step on the Overview is “Judgment obtained, unpaid”/.test(suggestedStep!.basis),
        JSON.stringify(suggestedStep),
      );
    }
    // A question, a no, a maybe, a wish, someone else's case, or the same word
    // in another sense offers nothing at ANY step (review 2026-10-13: each of
    // these misfired in the first version).
    const mustSuggestNothing = [
      "It's been months, and he hasn't paid anything.",
      "We haven't had a judgment yet.",
      "He never served me.",
      "I served in the army for 10 years.",
      "I served him dinner",
      "I need to get him served.",
      "Has he been served? I don't know.",
      "We won the lottery in 2019",
      "I don't trust his judgement about money.",
      "I want a judgment so he has to pay.",
      "He won his case against his landlord last year.",
      "The car was in default on the lease.",
      "I got a motion sensor installed.",
      "I don't know whether he filed his defence.",
      "When is the trial date?",
      "I'm asking for judgment in my favour.",
    ];
    // A judgment's direction matters: winning is never a judgment against
    // the person, losing never one in their favour; and the plaintiff's
    // defence to a defendant's claim is not the defendant's defence.
    for (const [stepId, sentence] of [
      ["defendant:judgment-against-me", "I won my case."],
      ["defendant:default-judgment-against-me", "I won my case."],
      ["plaintiff:judgment-in-my-favour-unpaid", "Judgment was given against me in March."],
      ["plaintiff:judgment-in-my-favour-unpaid", "The judge ordered me to pay him."],
      ["defendant:defence-filed", "I filed a defence to his defendant's claim."],
    ] as const) {
      check(`step-event: "${sentence}" is not offered at ${stepId}`, suggestedEventForSentence(sentence, { id: stepId, title: stepId }) === null);
    }
    for (const sentence of mustSuggestNothing) {
      const offered = Object.keys(STEP_EVENT).filter((stepId) => suggestedEventForSentence(sentence, { id: stepId, title: stepId, chosen: true }));
      check(`step-event: nothing offered for "${sentence}"`, offered.length === 0, offered.join(", "));
    }
    check(
      "step-event: no step, no suggestion",
      suggestedEventForSentence("I won my small claims case.", null) === null,
    );
    // Whatever the sentence, the only type ever offered is the step's own: a
    // sentence naming several events never borrows another's.
    const mixed = "He served me, I filed a defence, there was a settlement conference, the trial date is set and I won the judgment.";
    for (const [stepId, eventType] of Object.entries(STEP_EVENT)) {
      const found = suggestedEventForSentence(mixed, { id: stepId, title: stepId });
      check(`step-event: ${stepId} only ever offers its own event`, !found || found.eventType === eventType, JSON.stringify(found));
    }
    const unmapped = stagesForPathway("small-claims").find((stage) => !STEP_EVENT[stage.id]);
    check(
      "step-event: a step that is not itself an event offers nothing",
      Boolean(unmapped) && suggestedEventForSentence(mixed, { id: unmapped!.id, title: unmapped!.title }) === null,
    );
    // The pages call it (what it returns is asserted above).
    const surface = readFileSync(path.join(process.cwd(), "app/builder/_components/EventCandidateSurface.tsx"), "utf8");
    const timeline = readFileSync(path.join(process.cwd(), "app/cases/[id]/timeline/page.tsx"), "utf8");
    check(
      "step-event: the Timeline's surface uses the suggestion, shows its reason, and records only on 'Record this'",
      /suggestedEventForSentence\(/.test(surface) && /suggestedBasis/.test(surface) && /confirm\(candidate\)/.test(surface),
    );
    check(
      "step-event: the Timeline passes its step, whether a stage is confirmed, and whether the step was chosen",
      /confirmedStep=/.test(timeline) && /confirmedStage/.test(timeline) && /position\.stepId/.test(timeline),
    );
  }

  // Re-test 2026-10-18: after a correction the saved case still quoted the OLD story.
  {
    const candidates = [{ narrativeBasis: "On August 3, 2026 I paid him $3,000." }, { narrativeBasis: "He  started on   September 1, 2026." }];
    const now = candidatesStillInText(candidates, "Corrected: he started on September 1, 2026. He left after a day.");
    check("candidates: a sentence no longer in the story is not offered", now.length === 1 && now[0].narrativeBasis.includes("started"));
    check("candidates: spacing and case do not hide a sentence that is still there", candidatesStillInText(candidates, "on august 3, 2026 i paid him $3,000.").length === 1);
  }

  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  if (failures) process.exitCode = 1;
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
