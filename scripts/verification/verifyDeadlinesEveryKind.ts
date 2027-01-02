/**
 * DEADLINES: EVERY KIND OF CLAIM AGAINST THE STAGE MAP AND THE DEADLINE ENGINE, NONE MISSING, NONE TWICE (site owner,
 * 30 Nov 2026).
 *
 * The acceptance stories reach a handful of kinds; this reads every Small Claims kind (intake/claimTypes.ts CLAIM_TYPES),
 * for the person suing and for the person being sued, with no browser and no AI, and checks:
 *
 *   A. The results step's deadlines block (results/scResults.ts, block D), per kind and side:
 *      1. none twice: no key drawn twice, no `sameAs` pair (results/deadlineLines.ts) both drawn, no drawn sentence twice,
 *         no two kept items of one kind stating the same period under the same cited provision, no line drawn blank;
 *      2. the two-year limitation (the stage map's deadline:basic-limitation) drawn exactly once for the person suing and
 *         never for the person being sued (the owner's decision of 28 Nov 2026, recorded in scResults.ts beside
 *         `responding ? null : limitationLine(record)`);
 *      3. none missing: every DEADLINE_LINE_ITEMS key of the kind the side is shown, decided keep:true, whose condition
 *         (applicability/itemApplies.ts) the record meets, is drawn;
 *   B. Across all kinds: every DEADLINE_LINE_ITEMS key is decided; a `sameAs` points at a kept item of the same kind (else
 *      the deadline is cut altogether); every kept item is drawn for some kind and side once its facts are answered (an
 *      item no run ever draws is missing everywhere).
 *   C. The stage map (stage-map/stageMap.ts), every Small Claims stage: every deadline runs from an event in the catalogue
 *      (deadlines/deadlineEvents.ts), and is either counted by the engine (deadlineEngine.ts computeDeadline, and the
 *      card's path computedDeadlinesFor) from a sample date, landing on the right side of it, or is declared not counted
 *      (length 0: the rule fixes no period; the engine refuses it); no stage lists one deadline twice (same id, or same
 *      rule, event, length and direction); one id never names two different deadlines.
 *   D. The card and the results step: the next-step card's `withoutLimitation` (app/builder/_components/StageAnswerPanel.tsx,
 *      run from its own source text, since the file is a React client module) removes the limitation and nothing else, is
 *      applied in the new flow, and every stage-map deadline under the Limitations Act s. 4 rule carries the words it
 *      removes by, so the limitation is never shown twice (card and results) and no other deadline is lost.
 *   E. Self-tests: a planted duplicate deadline, a planted missing one, a planted duplicate stage deadline and a planted
 *      uncountable one are each caught.
 *   A notice before suing (the 10 days to a municipality, the 60 days for snow or ice) is drawn only when the case file's
 *   checked facts give it (caseFile/caseNotices.ts; site owner, 1 Jan 2027, item B2), so each kind and side is read three
 *   ways: with no notice facts, with a stand-in reading giving the municipal notice, and one giving the snow-and-ice notice;
 *   "applies" counts the notice as one more condition, read from the statute the item cites (deadlineLines.ts
 *   deadlineNoticeOf).
 *
 * Failure it exists to catch: a deadline shown twice on one page (or on the card and the results step), or a deadline the
 * catalogue or the map holds that no kind, side or step ever shows or counts.
 *
 * Run: node --import tsx scripts/verification/verifyDeadlinesEveryKind.ts
 */
import { formatForPerson } from "../../src/lib/case-system/dates";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { LIMITATION_KEY, limitationWhat, scResults, type ScResults } from "../../src/lib/case-system/results/scResults";
import { DEADLINE_DECISIONS } from "../../src/lib/case-system/results/deadlineLines";
import { DEADLINE_LINE_ITEMS } from "../../src/lib/case-system/applicability/catalogueConditions.generated";
import { APPLICABILITY_FACTS, type ApplicabilityAnswers } from "../../src/lib/case-system/applicability/catalogueConditions";
import { itemApplies } from "../../src/lib/case-system/applicability/itemApplies";
import { CASE_STAGES, stagesForPathway, type CaseStage, type StageDeadline } from "../../src/lib/case-system/stage-map/stageMap";
import { computeDeadline } from "../../src/lib/case-system/deadlines/deadlineEngine";
import { DEADLINE_EVENTS, type CaseDates } from "../../src/lib/case-system/deadlines/deadlineEvents";
import { computedDeadlinesFor } from "../../src/lib/content-library/computedDeadline";
import { isInScope } from "../../src/lib/case-system/policy/a2iScope";
import { sentences } from "../../src/lib/case-system/sentences";
import { checkedStated } from "../../src/lib/case-system/caseFile/readingStated";
import { caseNoticesOf } from "../../src/lib/case-system/caseFile/caseNotices";
import { deadlineNoticeOf } from "../../src/lib/case-system/results/deadlineLines";

const started = Date.now();
let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
}
const list = (items: string[], max = 40) => items.slice(0, max).join("\n      ") + (items.length > max ? `\n      ... and ${items.length - max} more` : "");

// ---------------------------------------------------------------------------------------------------------------------
// The record for each kind and side: the same shape verifyScResultsEveryKind.ts builds (the situation section names the
// side; the builder's kind answer confirms the kind).
const ID = "00000000-0000-4000-8000-000000000001";
const SIDES = {
  suing: { where: "starting", court: "small-claims" },
  "being sued": { where: "served", court: "small-claims", papers: "small-claims-7A", receivedOn: "2026-11-10" },
} as const;
type SideName = keyof typeof SIDES;
/** Stand-in checked readings giving each notice before suing (the AI's part; checkedStated keeps what its quote shows). */
const NOTICE_READINGS = {
  none: null,
  "municipal notice": {
    story: "I tripped on a broken city sidewalk and broke my wrist. I want to sue the city.",
    stated: [
      { fact: "injuryOnPublicWay", value: "Yes", quote: "I tripped on a broken city sidewalk and broke my wrist." },
      { fact: "municipalityKeepsWay", value: "Yes", quote: "I tripped on a broken city sidewalk and broke my wrist." },
    ],
  },
  "snow-and-ice notice": {
    story: "I slipped on ice in the store's parking lot and broke my wrist.",
    stated: [
      { fact: "snowOrIceInjury", value: "Yes", quote: "I slipped on ice in the store's parking lot and broke my wrist." },
      { fact: "injuryOnPublicWay", value: "No", quote: "I slipped on ice in the store's parking lot and broke my wrist." },
    ],
  },
} as const;
type NoticeReading = keyof typeof NOTICE_READINGS;
function recordFor(kind: string, side: SideName, notice: NoticeReading = "none"): CaseFile {
  const reading = NOTICE_READINGS[notice];
  const file = caseFileOf({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { situation: { record: { ...SIDES[side], courtFrom: "choice" } }, ...(reading ? { story: { text: reading.story } } : {}), builder: { initialAnswers: { "sc-orient-dispute-category": kind } } } } as unknown as Checkpoint);
  if (!reading) return file;
  const kept = checkedStated(reading.stated, reading.story).kept;
  return { ...file, readStated: Object.fromEntries(kept.map((entry) => [entry.fact, { value: entry.value, quote: entry.quote }])) } as CaseFile;
}
/** Which notice before suing a catalogue item is, from the statute it cites (deadlineLines.ts deadlineNoticeOf). */
function noticeOfKey(key: string): ReturnType<typeof deadlineNoticeOf> {
  const [kind, listName, id] = key.split("|");
  const type = CLAIM_TYPES.find((each) => each.id === kind);
  const item = listName === "element" ? type?.plaintiffElements.find((each) => each.id === id) : listName === "consideration" ? type?.defendantConsiderations.find((each) => each.id === id) : type?.proceduralNotes[Number(id)];
  return item ? deadlineNoticeOf({ sourceUrl: item.sourceUrl ?? null, alsoCites: (item.alsoCites ?? []).map((ref) => ref.sourceUrl) }) : null;
}
/** The record the side's view is read against: scResults reads a defence view's conditions against that view's kind. */
const againstFor = (record: CaseFile, shownId: string): CaseFile => ({ ...record, claimKind: { ...record.claimKind, value: shownId } } as CaseFile);

// ---------------------------------------------------------------------------------------------------------------------
// A. The deadlines block, per kind and side.
const norm = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();
const drawnWords = (line: ScResults["deadlines"][number]) => line.name || line.text;
/** The provision a decision's reason cites last, in brackets, e.g. "Occupiers' Liability Act s. 6.1 (1)". */
const citedIn = (why: string) => why.match(/\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/)?.[1]?.trim() ?? null;

/** What is drawn twice in one deadlines block. */
function twiceIn(deadlines: ScResults["deadlines"]): string[] {
  const problems: string[] = [];
  const keys = deadlines.map((line) => line.key);
  for (const key of new Set(keys)) if (keys.filter((each) => each === key).length > 1) problems.push(`key drawn twice: ${key}`);
  const drawn = new Set(keys);
  for (const [key, decision] of Object.entries(DEADLINE_DECISIONS)) if (!decision.keep && decision.sameAs && drawn.has(key) && drawn.has(decision.sameAs)) problems.push(`a sameAs pair both drawn: ${key} = ${decision.sameAs}`);
  const seen = new Map<string, string>();
  for (const line of deadlines) {
    const words = drawnWords(line);
    if (!words.trim()) problems.push(`drawn blank: ${line.key}`);
    for (const sentence of sentences(words)) {
      const key = norm(sentence);
      if (key.length < 20) continue;
      const first = seen.get(key);
      if (first && first !== line.key) problems.push(`sentence twice (${first}, ${line.key}): "${sentence.slice(0, 90)}"`);
      else if (!first) seen.set(key, line.key);
    }
  }
  const byPeriod = new Map<string, string>();
  for (const line of deadlines) {
    const decision = DEADLINE_DECISIONS[line.key];
    if (!decision?.keep) continue;
    const cited = citedIn(decision.why);
    if (!cited) continue;
    const key = `${line.key.split("|")[0]}|${decision.days}|${norm(cited)}`;
    const first = byPeriod.get(key);
    if (first) problems.push(`same period under the same provision twice (${first}, ${line.key}): ${decision.days} days, ${cited}`);
    else byPeriod.set(key, line.key);
  }
  return problems;
}

/** Kept items of the shown kind whose condition the record meets, and which the block does not draw. */
function missingFrom(result: ScResults, record: CaseFile, answers: ApplicabilityAnswers): string[] {
  const shownId = result.claimTypeId;
  if (!shownId) return ["no kind shown"];
  const against = againstFor(record, shownId);
  const drawn = new Set(result.deadlines.map((line) => line.key));
  const notices = caseNoticesOf(record).kinds;
  return DEADLINE_LINE_ITEMS.filter((key) => key.startsWith(`${shownId}|`)).filter((key) => {
    if (!DEADLINE_DECISIONS[key]?.keep) return false;
    // A notice the case's facts do not give does not apply (item B2).
    const notice = noticeOfKey(key);
    if (notice && !notices.includes(notice)) return false;
    const [, listName, id] = key.split("|");
    const idOrIndex = listName === "note" ? Number(id) : id;
    return itemApplies(against, shownId, listName as "element" | "consideration" | "note", idOrIndex, answers).shows && !drawn.has(key);
  });
}

const kinds = CLAIM_TYPES.filter((type) => type.courtArea === "small-claims");
check("every Small Claims kind is read", kinds.length > 100, String(kinds.length));
const ANSWER_SETS: { name: string; answers: ApplicabilityAnswers }[] = [
  { name: "no facts answered", answers: {} },
  { name: "every fact yes", answers: Object.fromEntries(APPLICABILITY_FACTS.map((fact) => [fact, true])) },
  { name: "every fact no", answers: Object.fromEntries(APPLICABILITY_FACTS.map((fact) => [fact, false])) },
];
const everDrawn = new Set<string>();
const shownKinds = new Set<string>();
for (const side of Object.keys(SIDES) as SideName[]) {
  const twice: string[] = [], missing: string[] = [], limitation: string[] = [];
  for (const type of kinds) for (const notice of Object.keys(NOTICE_READINGS) as NoticeReading[]) {
    const record = recordFor(type.id, side, notice);
    for (const { name: answerName, answers } of ANSWER_SETS) {
      const name = notice === "none" ? answerName : `${answerName}, ${notice}`;
      const result = scResults(record, answers);
      if (result.claimTypeId) shownKinds.add(result.claimTypeId);
      result.deadlines.forEach((line) => everDrawn.add(line.key));
      twiceIn(result.deadlines).forEach((problem) => twice.push(`${type.id} [${name}]: ${problem}`));
      missingFrom(result, record, answers).forEach((key) => missing.push(`${type.id} [${name}]: ${key}`));
      const limitations = result.deadlines.filter((line) => line.key === LIMITATION_KEY).length;
      const wanted = side === "suing" ? 1 : 0;
      if (limitations !== wanted) limitation.push(`${type.id} [${name}]: drawn ${limitations} time(s), wanted ${wanted}`);
    }
  }
  check(`the person ${side}: no deadline drawn twice, on any kind`, twice.length === 0, list(twice));
  check(`the person ${side}: the two-year limitation drawn ${side === "suing" ? "exactly once" : "never"}, on every kind`, limitation.length === 0, list(limitation));
  check(`the person ${side}: every kept deadline item that applies is drawn (none missing)`, missing.length === 0, list(missing));
}

// The limitation, counted by the engine when the record holds the day it runs from (presumed from the injury date under
// s. 5 (2), behind caseSpecificDeadlines), else stated as a period: either way the words are the stage map's.
{
  const record = { ...recordFor(kinds[0].id, "suing"), answers: { "sc-date-injury": "2024-03-06" } } as CaseFile;
  const line = scResults(record).deadlines.find((each) => each.key === LIMITATION_KEY);
  const what = limitationWhat();
  check("the limitation line opens with the stage map's own words for it", Boolean(line && what && drawnWords(line).startsWith(what)), line ? drawnWords(line).slice(0, 160) : "no limitation line");
  if (isInScope("caseSpecificDeadlines")) {
    const expected = formatForPerson(computeDeadline({ from: "2024-03-06", length: { unit: "years", count: 2 }, regime: "legislation-act" }).deadline);
    check("with an injury date, the limitation line carries the engine's counted date", Boolean(line && drawnWords(line).includes(expected)), `wanted "${expected}" in: ${line ? drawnWords(line).slice(0, 200) : "none"}`);
  } else console.log("      (caseSpecificDeadlines is off here: the limitation is shown as a period, not counted; dated check skipped)");
}

// ---------------------------------------------------------------------------------------------------------------------
// B. Across all kinds.
const undecided = DEADLINE_LINE_ITEMS.filter((key) => !DEADLINE_DECISIONS[key]);
check("every deadline item is decided keep or cut", undecided.length === 0, list(undecided));
const stale = Object.keys(DEADLINE_DECISIONS).filter((key) => !DEADLINE_LINE_ITEMS.includes(key));
check("every decision is for a deadline item that exists", stale.length === 0, list(stale));
const badSameAs = Object.entries(DEADLINE_DECISIONS).flatMap(([key, decision]) => {
  if (decision.keep || !decision.sameAs) return [];
  const target = DEADLINE_DECISIONS[decision.sameAs];
  if (!target?.keep) return [`${key} -> ${decision.sameAs}: the item it defers to is not kept, so this deadline is shown nowhere`];
  if (decision.sameAs.split("|")[0] !== key.split("|")[0]) return [`${key} -> ${decision.sameAs}: a different kind, so this kind loses the deadline`];
  return [];
});
check("every sameAs defers to a kept item of the same kind", badSameAs.length === 0, list(badSameAs));
const neverDrawn = Object.entries(DEADLINE_DECISIONS).filter(([key, decision]) => decision.keep && !everDrawn.has(key)).map(([key]) => `${key}${shownKinds.has(key.split("|")[0]) ? " (its kind is shown, the item never drawn)" : " (its kind is never shown to either side)"}`);
check("every kept deadline item is drawn for some kind and side (none missing everywhere)", neverDrawn.length === 0, list(neverDrawn));

// ---------------------------------------------------------------------------------------------------------------------
// C. The stage map, every Small Claims stage.
const SAMPLE = "2026-03-04"; // a Wednesday with no holiday near it
const sameDeadline = (d: StageDeadline) => `${d.rule.sourceId}|${d.rule.pinpoint}|${d.countFromEvent}|${d.length.unit}:${d.length.count}|${d.direction ?? "after"}`;
const shape = (d: StageDeadline) => `${sameDeadline(d)}|${d.regime}|${d.what}`;

/** Why a stage deadline cannot be counted by the engine, or null when it is counted (or declared not counted). */
function notCounted(deadline: StageDeadline): string | null {
  if (!(deadline.countFromEvent in DEADLINE_EVENTS)) return `runs from "${deadline.countFromEvent}", not an event in the catalogue`;
  if (deadline.length.count === 0) return null; // declared: the rule fixes no period (the engine refuses count 0)
  let deadlineDay: string;
  try {
    deadlineDay = computeDeadline({ from: SAMPLE, length: deadline.length, regime: deadline.regime, direction: deadline.direction, extend: !deadline.threshold }).deadline;
  } catch (error) {
    return `the engine throws: ${(error as Error).message.slice(0, 120)}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(deadlineDay)) return `the engine returned "${deadlineDay}"`;
  if ((deadline.direction ?? "after") === "after" ? deadlineDay <= SAMPLE : deadlineDay >= SAMPLE) return `counted to ${deadlineDay}, the wrong side of ${SAMPLE} for "${deadline.direction ?? "after"}"`;
  const dates: CaseDates = { [deadline.countFromEvent]: SAMPLE };
  const card = computedDeadlinesFor([deadline], dates, "verifyDeadlinesEveryKind");
  if (card.length !== 1) return `the card's path (computedDeadlinesFor) counted ${card.length} date(s) from ${SAMPLE}`;
  if (card[0].date !== deadlineDay) return `the card's path counted ${card[0].date}, the engine ${deadlineDay}`;
  return null;
}
/** What one stage lists twice. */
function stageTwice(stage: Pick<CaseStage, "id" | "deadlines">): string[] {
  const problems: string[] = [];
  const ids = new Map<string, number>(), same = new Map<string, string>();
  for (const deadline of stage.deadlines) {
    ids.set(deadline.id, (ids.get(deadline.id) ?? 0) + 1);
    const key = sameDeadline(deadline);
    const first = same.get(key);
    if (first) problems.push(`${stage.id}: ${first} and ${deadline.id} are one deadline (${deadline.rule.pinpoint}, from ${deadline.countFromEvent}, ${deadline.length.count} ${deadline.length.unit})`);
    else same.set(key, deadline.id);
  }
  for (const [id, count] of ids) if (count > 1) problems.push(`${stage.id}: id ${id} listed ${count} times`);
  return problems;
}

const scStages = stagesForPathway("small-claims");
check("the Small Claims stages are read", scStages.length > 30, String(scStages.length));
const uncounted: string[] = [], twiceInStage: string[] = [], declared: string[] = [];
const byId = new Map<string, { shape: string; stage: string }>();
const idTwoMeanings: string[] = [];
let deadlineCount = 0;
for (const stage of scStages) {
  twiceInStage.push(...stageTwice(stage));
  for (const deadline of stage.deadlines) {
    deadlineCount += 1;
    const why = notCounted(deadline);
    if (why) uncounted.push(`${stage.id} ${deadline.id}: ${why}`);
    if (deadline.length.count === 0) declared.push(`${stage.id} ${deadline.id}`);
    const first = byId.get(deadline.id);
    if (first && first.shape !== shape(deadline)) idTwoMeanings.push(`${deadline.id}: ${first.stage} and ${stage.id} differ`);
    else if (!first) byId.set(deadline.id, { shape: shape(deadline), stage: stage.id });
  }
}
console.log(`      ${scStages.length} stages, ${deadlineCount} deadlines, ${declared.length} declared not counted (no fixed period): ${declared.join(", ") || "none"}`);
check("every Small Claims stage deadline is counted by the engine, or declared not counted (none missing)", uncounted.length === 0, list(uncounted));
check("no Small Claims stage lists one deadline twice (none twice)", twiceInStage.length === 0, list(twiceInStage));
check("one deadline id never names two different deadlines", idTwoMeanings.length === 0, list(idTwoMeanings));
check("the results step's limitation is a stage-map deadline", CASE_STAGES.some((stage) => (stage.deadlines as readonly StageDeadline[]).some((d) => d.id === LIMITATION_KEY)));

// ---------------------------------------------------------------------------------------------------------------------
// D. The card and the results step: the limitation shown once.
const panelPath = join(process.cwd(), "app/builder/_components/StageAnswerPanel.tsx");
const panel = readFileSync(panelPath, "utf8");
const body = panel.match(/export function withoutLimitation[^{]*\{([\s\S]*?)\n\}/)?.[1] ?? null;
check("the card's withoutLimitation is found in StageAnswerPanel.tsx", Boolean(body));
type Item = { what: string };
const withoutLimitation = body ? (new Function("summary", "limitationWhat", body) as (summary: { deadlines: Item[]; periods: Item[] }, read: () => string | null) => { deadlines: Item[]; periods: Item[] }) : null;
const what = limitationWhat();
if (withoutLimitation && what) {
  const other = { what: "Serve the claim" };
  const out = withoutLimitation({ deadlines: [{ what }, other], periods: [{ what }, other] }, limitationWhat);
  check("the card leaves out the limitation, as a date and as a period", !out.deadlines.some((item) => item.what === what) && !out.periods.some((item) => item.what === what));
  check("the card leaves out nothing else", out.deadlines.length === 1 && out.periods.length === 1);
}
check("the new flow's card is drawn without the limitation", /summary=\{fromOwnAnswers \? withoutLimitation\(/.test(panel), "StageAnswerPanel.tsx no longer passes the card's summary through withoutLimitation in the new flow");
const limitationRule = CASE_STAGES.flatMap((stage) => stage.deadlines as readonly StageDeadline[]).find((d) => d.id === LIMITATION_KEY)?.rule;
const limitationWordsDiffer: string[] = [], wordsOnOther: string[] = [];
for (const stage of scStages) for (const deadline of stage.deadlines) {
  const isLimitationRule = Boolean(limitationRule && deadline.rule.sourceId === limitationRule.sourceId && deadline.rule.pinpoint === limitationRule.pinpoint);
  if (isLimitationRule && deadline.what !== what) limitationWordsDiffer.push(`${stage.id} ${deadline.id}: "${deadline.what}"`);
  if (!isLimitationRule && deadline.what === what) wordsOnOther.push(`${stage.id} ${deadline.id} (${deadline.rule.pinpoint})`);
}
check("every stage's limitation (Limitations Act s. 4) carries the words the card removes it by (not shown twice)", limitationWordsDiffer.length === 0, list(limitationWordsDiffer));
check("no other deadline carries the limitation's words (the card loses nothing else)", wordsOnOther.length === 0, list(wordsOnOther));

// ---------------------------------------------------------------------------------------------------------------------
// E. Self-tests.
{
  const record = recordFor("sc-claim-fall-at-a-municipal-facility", "suing", "snow-and-ice notice");
  const allYes = Object.fromEntries(APPLICABILITY_FACTS.map((fact) => [fact, true])) as ApplicabilityAnswers;
  const real = scResults(record, allYes);
  check("self-test: the sample kind draws a kept item and the limitation", real.deadlines.length >= 2, real.deadlines.map((line) => line.key).join(", "));
  const kept = real.deadlines.find((line) => line.key !== LIMITATION_KEY);
  if (kept) {
    check("self-test: a planted duplicate deadline is caught", twiceIn([...real.deadlines, { ...kept }]).length > 0);
    check("self-test: a planted missing deadline is caught", missingFrom({ ...real, deadlines: real.deadlines.filter((line) => line.key !== kept.key) }, record, allYes).includes(kept.key));
    check("self-test: the untouched block has nothing missing", missingFrom(real, record, allYes).length === 0);
  }
  check("self-test: a planted sentence twice under two keys is caught", twiceIn([
    { key: "a", name: "", text: "Give written notice within 10 days after the injury.", sourceUrl: null, verifiedAt: null, days: 10 },
    { key: "b", name: "", text: "Give written notice within 10 days after the injury.", sourceUrl: null, verifiedAt: null, days: 10 },
  ]).length > 0);
  const stage = scStages.find((each) => each.deadlines.some((d) => d.length.count > 0))!;
  const counted = stage.deadlines.find((d) => d.length.count > 0)!;
  check("self-test: a planted duplicate stage deadline is caught", stageTwice({ id: stage.id, deadlines: [...stage.deadlines, { ...counted, id: `${counted.id}:planted` }] }).length > 0);
  check("self-test: a planted uncountable stage deadline is caught", notCounted({ ...counted, countFromEvent: "no-such-event" as StageDeadline["countFromEvent"] }) !== null);
}

console.log(`\nRun took ${((Date.now() - started) / 1000).toFixed(1)} s.`);
if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("Deadlines, every Small Claims kind, both sides, the stage map and the engine: every check passed.");
