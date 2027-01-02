/**
 * WHICH WRITTEN NOTICE BEFORE SUING APPLIES, FROM THE CASE FILE'S CHECKED FACTS, ON EVERY READER (site owner, 1 Jan 2027,
 * item B2: "Notice deadlines fact-triggered everywhere: Municipal Act s. 44 (10 days) = municipality + road/sidewalk/bridge;
 * OLA s. 6.1 (60 days) = injury from snow or ice on private or business property ... Replace and delete the kind lists and
 * story regexes").
 *
 * WHAT IT CHECKS (properties, not today's lists):
 *   0. the law both notices show is word for word the saved e-Laws text, in the section it is cited to (Municipal Act,
 *      2001 s. 44 (10); Occupiers' Liability Act s. 6.1 (1)), and the stage map's notice steps carry those rules;
 *   1. the AI reading's notice facts are kept only when their quote shows the answer (readingStated.ts YES_NO_SHOWN): a
 *      quote that does not show the fact is refused, and a refused fact gives no notice;
 *   2. three stories, each saved as a case with a stand-in checked reading (the AI's part; the site's own save and read
 *      path does the rest: checkedStated, shownCaseFileOfMaster, caseNoticesOf): a sidewalk fall against a city gives the
 *      Municipal Act s. 44 notice, an ice fall at a store the Occupiers' Liability Act s. 6.1 notice, a store fall with no
 *      ice neither; on every reader, Small Claims and Civil alike (the one owner and the saved case's copy, the suggested
 *      notice step, the case's deadlines, the notice filter, the card's title and "What can happen next", the step's
 *      practical lines and claim-after-notice lines, the intake's notice line, the results step's deadlines, the analysis
 *      source pack, the research passages); a Toronto sidewalk fall gives the City of Toronto notice, as
 *      before-filing:notice-toronto does; Family never gets one;
 *   3. the story's words and the kind of claim decide no notice: the same words with no notice fact, or the same kind with
 *      other facts, change what is shown; no reader holds the old story patterns or kind lists, noticeStep.ts is gone,
 *      claimBarringProfiles.ts carries no notice list, deadlineLines.ts no snow-and-ice mark, and each reader reads the
 *      one owner (nextStepPractical.ts noticesOfFacts).
 *
 * FAILURE IT EXISTS TO CATCH: a notice deadline (10 days, 60 days) shown or hidden because a word list matched the story
 * ("sidewalk", "ice", "Toronto") or because of the kind of claim, rather than the facts the AI read and code checked: a
 * wrong notice is a wrong deadline. Also the old copies coming back in any one place.
 *
 * COSTS NOTHING: no AI call; the stand-in readings are the AI's part, checked here by the site's own code.
 *
 * Run: npm run test:notice-step
 */

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import path from "node:path";

import { checkedStated, quoteShowsAnswer, NOTICE_READ_FACTS, READ_FACTS } from "../../src/lib/case-system/caseFile/readingStated";
import { shownCaseFileOfMaster } from "../../src/lib/case-system/flow/flowCaseFile";
import { noticeStepForCase } from "../../src/lib/case-system/caseStep";
import { caseNoticesOf, caseTimelineDeadlines, savedCaseNoticesOf } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { CIVIL_NOTICE_STEP, claimAfterNotice, keptForNotices, NO_NOTICES, noticeStepOf, practicalFor, rulesForWords, type CaseNotices } from "../../src/lib/content-library/nextStepPractical";
import { municipalNoticeFirst } from "../../src/lib/content-library/municipalNoticeFirst";
import { scResults } from "../../src/lib/case-system/results/scResults";
import { deadlineNoticeOf } from "../../src/lib/case-system/results/deadlineLines";
import { buildSourcePack } from "../../src/lib/case-system/intelligence/groundedCognition";
import { loadCorpusIndex, readPassage, sourcePassages, type Passage } from "../../src/lib/case-system/retrieval/corpusIndex";
import { fitPassagesToStory, isMunicipalAct44, isTorontoAct } from "../../src/lib/case-system/retrieval/passagesForStory";
import { findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { S_MUNICIPAL_44_10_NOTICE, S_OLA_6_1_NOTICE, type RuleCitation } from "../../src/lib/case-system/stage-map/citations";
import { SNOW_ICE_OPENING } from "../../src/lib/case-system/copy/flowCopy";
import { movesForWords } from "../../app/_components/WhatComesNext";
import { stepTitleFor } from "../../app/builder/_components/StageAnswerPanel";
import { suggestedDatesFromAnswers } from "../../src/lib/case-system/casePosition";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) console.log(`  ok    ${name}`);
  else {
    failures += 1;
    console.log(`  FAIL  ${name}${detail ? `\n        ${detail}` : ""}`);
  }
}
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
const flat = (text: string) => text.replace(/\s+/g, " ").trim();

const MUNICIPAL_STEP = "before-filing:notice-municipality";
const TORONTO_STEP = "before-filing:notice-toronto";
const SNOW_ICE_STEP = "before-filing:notice-snow-ice-private";
const MUNICIPAL_ACT = "municipal-act-2001";
const TORONTO_ACT = "city-of-toronto-act-2006";
const OLA = "occupiers-liability-act";

// ---------------------------------------------------------------- 0. the law, word for word

console.log("\n0. The law both notices show is word for word the saved e-Laws text");
{
  const corpusOf = (sourceId: string) => flat(read(`docs/sources/corpus/${sourceId}.txt`));
  const inSaved = (rule: RuleCitation, section: string) => {
    const text = corpusOf(rule.sourceId);
    const at = text.indexOf(section);
    const runs = rule.quote.split(" ... ").map(flat);
    // Each run in the saved text, after the section's own number (the quote is from that section, not another).
    return at >= 0 && runs.every((run) => text.indexOf(run, at) >= 0 && text.indexOf(run, at) - at < 8000);
  };
  check("Municipal Act, 2001 s. 44 (10) (the 10 days to the clerk) is in the saved text, in s. 44", S_MUNICIPAL_44_10_NOTICE.pinpoint === "s. 44 (10)" && inSaved(S_MUNICIPAL_44_10_NOTICE, "44 (1) The municipality that has jurisdiction over a highway or bridge shall keep it in a state of repair"));
  check("Occupiers' Liability Act s. 6.1 (1) (the 60 days for snow or ice) is in the saved text, in s. 6.1", S_OLA_6_1_NOTICE.pinpoint === "s. 6.1 (1)" && inSaved(S_OLA_6_1_NOTICE, "6.1 (1) No action shall be brought"));
  check("the Municipal Act step counts its 10 days from s. 44 (10)", Boolean(findStage(MUNICIPAL_STEP)?.deadlines.some((deadline) => deadline.rule === S_MUNICIPAL_44_10_NOTICE)));
  check("the snow-and-ice step counts its 60 days from s. 6.1 (1)", Boolean(findStage(SNOW_ICE_STEP)?.deadlines.some((deadline) => deadline.rule === S_OLA_6_1_NOTICE)));
  check("the Civil notice step carries both", ["deadline:civil:municipal-notice-10-days", "deadline:civil:occupier-notice-60-days"].every((id) => findStage(CIVIL_NOTICE_STEP)?.deadlines.some((deadline) => deadline.id === id)));
}

// ---------------------------------------------------------------- 1. the quote test

console.log("\n1. A notice fact is kept only when its quote shows it");
const SIDEWALK = "On March 3, 2026 I tripped on a broken sidewalk on Elm Street in Ottawa and broke my wrist. The City of Ottawa never fixed the sidewalk. I want to sue the city.";
const TORONTO_SIDEWALK = "On March 3, 2026 I slipped on an icy sidewalk on Queen Street in Toronto and broke my wrist. The City of Toronto never salted the sidewalk. I want to sue the city.";
const ICE = "On January 13, 2026 I slipped on ice at the entrance of the FreshCo grocery store in Hamilton. There was no salt on the ground. I fell and broke my elbow. I want the store to pay.";
const WET = "On February 2, 2026 I slipped on a wet floor inside the FreshCo grocery store in Hamilton and broke my wrist. There was no sign.";
type Entry = { fact: string; value: string; quote: string };
// The AI's part, as the reading returns it (stand-ins): each fact with the words of the story that show it.
const SIDEWALK_READ: Entry[] = [
  { fact: "injuryOnPublicWay", value: "Yes", quote: "I tripped on a broken sidewalk on Elm Street in Ottawa and broke my wrist." },
  { fact: "municipalityKeepsWay", value: "Yes", quote: "The City of Ottawa never fixed the sidewalk." },
  { fact: "whereHappened", value: "Ottawa", quote: "I tripped on a broken sidewalk on Elm Street in Ottawa and broke my wrist." },
];
const TORONTO_READ: Entry[] = [
  { fact: "injuryOnPublicWay", value: "Yes", quote: "I slipped on an icy sidewalk on Queen Street in Toronto and broke my wrist." },
  { fact: "municipalityKeepsWay", value: "Yes", quote: "The City of Toronto never salted the sidewalk." },
  { fact: "snowOrIceInjury", value: "Yes", quote: "I slipped on an icy sidewalk on Queen Street in Toronto and broke my wrist." },
  { fact: "whereHappened", value: "Toronto", quote: "I slipped on an icy sidewalk on Queen Street in Toronto and broke my wrist." },
];
const ICE_READ: Entry[] = [
  { fact: "snowOrIceInjury", value: "Yes", quote: "I slipped on ice at the entrance of the FreshCo grocery store in Hamilton." },
  { fact: "injuryOnPublicWay", value: "No", quote: "I slipped on ice at the entrance of the FreshCo grocery store in Hamilton." },
  { fact: "whereHappened", value: "Hamilton", quote: "I slipped on ice at the entrance of the FreshCo grocery store in Hamilton." },
];
const WET_READ: Entry[] = [
  { fact: "injuryOnPublicWay", value: "No", quote: "I slipped on a wet floor inside the FreshCo grocery store in Hamilton and broke my wrist." },
  { fact: "whereHappened", value: "Hamilton", quote: "I slipped on a wet floor inside the FreshCo grocery store in Hamilton and broke my wrist." },
];
{
  check("each notice fact is a Yes/No fact the reading reads", NOTICE_READ_FACTS.every((fact) => READ_FACTS[fact]?.type === "yes-no"));
  const keptOf = (story: string, entries: Entry[]) => checkedStated(entries, story).kept.map((entry) => `${entry.fact}=${entry.value}`).sort().join(",");
  check("the sidewalk reading is kept whole", keptOf(SIDEWALK, SIDEWALK_READ) === "injuryOnPublicWay=Yes,municipalityKeepsWay=Yes,whereHappened=Ottawa", keptOf(SIDEWALK, SIDEWALK_READ));
  check("the store-ice reading is kept whole", keptOf(ICE, ICE_READ) === "injuryOnPublicWay=No,snowOrIceInjury=Yes,whereHappened=Hamilton", keptOf(ICE, ICE_READ));
  check("the wet-floor reading is kept whole", keptOf(WET, WET_READ) === "injuryOnPublicWay=No,whereHappened=Hamilton", keptOf(WET, WET_READ));
  // A quote that does not show the answer is refused (the AI cannot give a notice fact its own words do not show).
  const REFUSED: [string, Entry, string][] = [
    [WET, { fact: "snowOrIceInjury", value: "Yes", quote: "I slipped on a wet floor inside the FreshCo grocery store in Hamilton and broke my wrist." }, "snow or ice from a wet floor"],
    [ICE, { fact: "snowOrIceInjury", value: "Yes", quote: "There was no salt on the ground." }, "snow or ice from a sentence naming none"],
    [ICE, { fact: "injuryOnPublicWay", value: "Yes", quote: "I slipped on ice at the entrance of the FreshCo grocery store in Hamilton." }, "a public way from a store's entrance"],
    [SIDEWALK, { fact: "injuryOnPublicWay", value: "No", quote: "I tripped on a broken sidewalk on Elm Street in Ottawa and broke my wrist." }, "private property from a sidewalk"],
    [SIDEWALK, { fact: "municipalityKeepsWay", value: "Yes", quote: "I tripped on a broken sidewalk on Elm Street in Ottawa and broke my wrist." }, "a municipality from a sentence naming none"],
    ["I was downtown in the city when I slipped on the curb and hurt my knee.", { fact: "municipalityKeepsWay", value: "Yes", quote: "I was downtown in the city when I slipped on the curb and hurt my knee." }, "a municipality from where the person was only"],
    ["I bought an iced coffee and slipped on the store floor.", { fact: "snowOrIceInjury", value: "Yes", quote: "I bought an iced coffee and slipped on the store floor." }, "snow or ice from an iced coffee"],
    [WET, { fact: "againstOntarioGovernment", value: "Yes", quote: "There was no sign." }, "the Ontario government from a sentence naming none"],
    [WET, { fact: "snowOrIceInjury", value: "Yes", quote: "I slipped on black ice outside." }, "a quote the story does not hold"],
  ];
  for (const [story, entry, what] of REFUSED) {
    const result = checkedStated([entry], story);
    check(`refused: ${what}`, result.kept.length === 0 && result.rejected.length === 1, JSON.stringify(result));
  }
  check("quoteShowsAnswer: an answer other than Yes or No shows nothing", !quoteShowsAnswer("snowOrIceInjury", "Maybe", "I slipped on ice and fell."));
}

// ---------------------------------------------------------------- 2. the three stories on every reader

console.log("\n2. Three stories, saved with a stand-in checked reading, on every reader");
const ID = "00000000-0000-4000-8000-0000000b2001";
function savedCase(story: string, entries: Entry[], courtPath: "small-claims" | "civil" | "family", kind?: string) {
  const checkpoint = {
    version: 1, flowId: ID, courtPath, revision: "00000000-0000-4000-8000-0000000b2002",
    sections: {
      story: { text: story },
      situation: { record: { where: "starting", court: courtPath, courtFrom: "choice" } },
      ...(kind ? { builder: { initialAnswers: { "sc-orient-dispute-category": kind } } } : {}),
      home: { readFrom: story, understood: { understanding: { stated: entries, missing: [], events: [], people: [], kinds: kind ? [kind] : [] } } },
    },
  };
  return { intakeData: { courtPath }, intakeCheckpoint: checkpoint } as Record<string, unknown>;
}
const index = loadCorpusIndex(ROOT);
const passagesOf = (sourceId: string, pinpoint: RegExp): Passage[] =>
  index ? sourcePassages(index, sourceId).filter((chunk) => pinpoint.test(chunk.pinpoint)).map((chunk) => readPassage(index, chunk.id, 1)).filter((passage): passage is Passage => Boolean(passage)) : [];
const OLA_PASSAGES = passagesOf(OLA, /^s\. 6\.1/);

type Want = { name: string; story: string; reading: Entry[]; kinds: string; smallClaimsStep: string | null; civil: boolean; act: string | null; kind: string };
const WANTS: Want[] = [
  { name: "a sidewalk fall against a city (Ottawa)", story: SIDEWALK, reading: SIDEWALK_READ, kinds: "municipality", smallClaimsStep: MUNICIPAL_STEP, civil: true, act: MUNICIPAL_ACT, kind: "sc-claim-against-a-municipality-other" },
  { name: "an ice fall at a store", story: ICE, reading: ICE_READ, kinds: "occupier", smallClaimsStep: SNOW_ICE_STEP, civil: true, act: OLA, kind: "sc-claim-injury-at-a-business-or-event" },
  { name: "a store fall with no ice", story: WET, reading: WET_READ, kinds: "", smallClaimsStep: null, civil: false, act: null, kind: "sc-claim-injury-at-a-business-or-event" },
  { name: "an icy sidewalk fall against the City of Toronto", story: TORONTO_SIDEWALK, reading: TORONTO_READ, kinds: "toronto", smallClaimsStep: TORONTO_STEP, civil: true, act: TORONTO_ACT, kind: "sc-claim-against-a-municipality-other" },
];
const NOTICE_ACTS: readonly string[] = [MUNICIPAL_ACT, TORONTO_ACT, OLA];
const civilStage = findStage(CIVIL_NOTICE_STEP)!;
const sourceOfDeadline = (what: string) => civilStage.deadlines.find((deadline) => deadline.what === what)?.rule.sourceId ?? null;
const now = new Date("2026-03-05T16:00:00Z");

for (const want of WANTS) {
  const sc = savedCase(want.story, want.reading, "small-claims", want.kind);
  const civil = savedCase(want.story, want.reading, "civil");
  const shown = shownCaseFileOfMaster(sc, "small-claims");
  const notices = caseNoticesOf(shown);
  const label = `${want.name}:`;
  // The one owner, and the saved case's copy, Small Claims and Civil.
  check(`${label} the owner gives ${want.kinds || "no notice"}`, notices.kinds.join(",") === want.kinds, notices.kinds.join(","));
  check(`${label} the saved case gives the same, in Small Claims and in Civil`, savedCaseNoticesOf(sc, "small-claims").kinds.join(",") === want.kinds && savedCaseNoticesOf(civil, "civil").kinds.join(",") === want.kinds);
  // The notice step suggested first (the builder and the case pages: noticeStepOf, caseStep.ts noticeStepForCase).
  check(`${label} Small Claims suggests ${want.smallClaimsStep ?? "no notice step"}`, noticeStepOf(notices, "small-claims", want.kind) === want.smallClaimsStep && noticeStepForCase(sc, "small-claims") === want.smallClaimsStep, String(noticeStepForCase(sc, "small-claims")));
  check(`${label} Civil suggests ${want.civil ? "its notice step" : "none"}`, noticeStepForCase(civil, "civil") === (want.civil ? CIVIL_NOTICE_STEP : null));
  check(`${label} Family never suggests one`, noticeStepOf(notices, "family") === null);
  // The case's deadlines on the Civil notice step (stepDeadlines.ts: the Timeline, the case page, the Case file, the Forms tab).
  const limits = caseTimelineDeadlines(civil, "civil", CIVIL_NOTICE_STEP).limits.map((deadline) => deadline.rule.sourceId);
  const noticeLimits = limits.filter((sourceId) => NOTICE_ACTS.includes(sourceId));
  check(
    `${label} the case's deadlines hold ${want.act ? `only the ${want.act} notice` : "every notice (none applies)"}`,
    want.act ? noticeLimits.length > 0 && noticeLimits.every((sourceId) => sourceId === want.act) : NOTICE_ACTS.every((sourceId) => (limits as readonly string[]).includes(sourceId)),
    limits.join(", "),
  );
  // The notice filter every list uses (keptForNotices), the card's title (stepTitleFor) and "What can happen next".
  const kept = keptForNotices(civilStage.deadlines, notices).map((deadline) => sourceOfDeadline(deadline.what));
  check(`${label} the notice filter agrees`, want.act ? kept.filter((id) => id && NOTICE_ACTS.includes(id)).every((id) => id === want.act) : kept.length === civilStage.deadlines.length);
  const title = stepTitleFor({ deadlines: civilStage.deadlines.map((deadline) => ({ what: deadline.what, date: "", statement: "" })), periods: [] } as never, notices);
  check(`${label} the card's title ${want.act ? "names the notice" : "is the step's own"}`, want.act === null ? title === null : Boolean(title && (want.act === OLA ? /occupier/.test(title) : want.act === TORONTO_ACT ? /City of Toronto/.test(title) : /municipality/.test(title))), String(title));
  const moves = movesForWords(CIVIL_NOTICE_STEP, false, notices);
  const leadActs = moves.lead.flatMap((move) => move.rules.map((rule) => rule.sourceId)).filter((id) => NOTICE_ACTS.includes(id));
  check(`${label} "What can happen next" leads with ${want.act ?? "every notice"}`, want.act ? leadActs.every((id) => id === want.act) : rulesForWords(civilStage.rules, notices).length === civilStage.rules.length);
  // The step's practical lines and the start of the case after the notice.
  const also = (practicalFor(CIVIL_NOTICE_STEP, "civil", "", false, want.story, "", { notices })?.also ?? []).map((rule) => rule.sourceId).filter((id) => NOTICE_ACTS.includes(id));
  check(`${label} the step's rules show ${want.act ?? "every notice"}`, want.act ? also.length > 0 && also.every((id) => id === want.act) : NOTICE_ACTS.every((id) => (also as readonly string[]).includes(id)), also.join(", "));
  const servesCity = claimAfterNotice(CIVIL_NOTICE_STEP, "civil", notices, "Ottawa").some((line) => /municipal corporation/.test(line.cite.quote));
  check(`${label} how to serve a municipality ${want.act === MUNICIPAL_ACT || want.act === TORONTO_ACT ? "is" : "is not"} said after the notice`, servesCity === (want.act === MUNICIPAL_ACT || want.act === TORONTO_ACT));
  // The intake's notice line (IntakeReviewPanel.tsx, MunicipalNoticeFirst.tsx).
  const line = municipalNoticeFirst(notices, want.story, { now });
  check(`${label} the intake's 10-day notice line ${want.act === MUNICIPAL_ACT ? "is s. 44 (10)" : want.act === TORONTO_ACT ? "is s. 42 (6)" : "is not shown"}`, want.act === MUNICIPAL_ACT ? line?.rule === S_MUNICIPAL_44_10_NOTICE : want.act === TORONTO_ACT ? line?.rule.pinpoint === "s. 42 (6)" : line === null);
  // The results step's deadlines (scResults.ts): a notice item only when the facts give it; the snow-and-ice one opened.
  const results = scResults(shown);
  const resultNotices = results.deadlines.map((deadline) => deadlineNoticeOf(deadline)).filter(Boolean);
  const wantResult = want.act === OLA ? "occupier" : want.act === MUNICIPAL_ACT ? "municipality" : null;
  check(`${label} the results step shows ${wantResult ?? "no notice deadline"}`, wantResult ? resultNotices.length > 0 && resultNotices.every((kind) => kind === wantResult) : resultNotices.length === 0, results.deadlines.map((deadline) => deadline.key).join(", "));
  if (wantResult === "occupier") check(`${label} its snow-and-ice line opens "${SNOW_ICE_OPENING}"`, results.deadlines.filter((deadline) => deadlineNoticeOf(deadline) === "occupier").every((deadline) => deadline.name.startsWith(SNOW_ICE_OPENING)));
  // The analysis source pack (groundedCognition.ts buildSourcePack): the notice's rule only when the facts give it.
  const pack = buildSourcePack({ stage: "starting-case", claimTypeId: "sc-claim-slip-and-fall-occupier-liability", courtPath: "small-claims", notices }).items.map((item) => item.citation ?? "");
  const has44 = pack.some((citation) => citation.endsWith("s. 44 (10)"));
  const has61 = pack.some((citation) => citation.endsWith("s. 6.1 (1)"));
  check(`${label} the analysis may cite ${want.act === MUNICIPAL_ACT ? "s. 44 (10) only" : want.act === OLA ? "s. 6.1 (1) only" : "neither s. 44 (10) nor s. 6.1 (1)"}`, has44 === (want.act === MUNICIPAL_ACT) && has61 === (want.act === OLA));
  // The research passages (passagesForStory.ts): the right municipality's Act, never the other's; nothing added otherwise.
  if (index) {
    const fitted = fitPassagesToStory([...OLA_PASSAGES], want.story, index, { inject: true }, notices);
    const added = fitted.filter((passage) => isMunicipalAct44(passage) || isTorontoAct(passage));
    check(`${label} the research adds ${want.act === MUNICIPAL_ACT ? "Municipal Act s. 44" : want.act === TORONTO_ACT ? "City of Toronto Act s. 42" : "no municipal Act"}`, want.act === MUNICIPAL_ACT ? added.length > 0 && added.every(isMunicipalAct44) : want.act === TORONTO_ACT ? added.length > 0 && added.every(isTorontoAct) : added.length === 0);
  }
}
check("the corpus index is built (the research check ran)", Boolean(index) && OLA_PASSAGES.length > 0);

// ---------------------------------------------------------------- 3. the words and the kind decide nothing

console.log("\n3. The story's words and the kind of claim decide no notice");
{
  // The same words with no checked fact (the AI did not read one, or its quote was refused): no notice.
  for (const story of [SIDEWALK, ICE, TORONTO_SIDEWALK]) {
    const bare = shownCaseFileOfMaster(savedCase(story, [], "small-claims", "sc-claim-slip-and-fall-occupier-liability"), "small-claims");
    check(`no checked fact, no notice, whatever the words ("${story.slice(0, 40)}...")`, caseNoticesOf(bare).kinds.length === 0 && noticeStepOf(caseNoticesOf(bare), "small-claims", "sc-claim-slip-and-fall-occupier-liability") === null);
  }
  // A refused quote gives nothing: the AI says snow or ice for the wet floor; the check refuses it, so no 60-day notice.
  const wrong = shownCaseFileOfMaster(savedCase(WET, [...WET_READ, { fact: "snowOrIceInjury", value: "Yes", quote: "I slipped on a wet floor inside the FreshCo grocery store in Hamilton and broke my wrist." }], "small-claims"), "small-claims");
  check("a refused snow-or-ice quote gives no snow-and-ice notice", caseNoticesOf(wrong).kinds.length === 0);
  // The kind decides nothing: the store kind with the sidewalk's facts shows no snow-and-ice deadline, and the sidewalk kind
  // with the store's facts no municipal one.
  const swapped = scResults(shownCaseFileOfMaster(savedCase(SIDEWALK, SIDEWALK_READ, "small-claims", "sc-claim-injury-at-a-business-or-event"), "small-claims"));
  check("a store kind with a sidewalk's facts: no snow-and-ice deadline", !swapped.deadlines.some((deadline) => deadlineNoticeOf(deadline) === "occupier"));
  const swappedBack = scResults(shownCaseFileOfMaster(savedCase(ICE, ICE_READ, "small-claims", "sc-claim-against-a-municipality-other"), "small-claims"));
  check("a municipality kind with a store's facts: no municipal deadline", !swappedBack.deadlines.some((deadline) => deadlineNoticeOf(deadline) === "municipality"));
  check("a kind alone (no facts) puts no notice in the analysis", !buildSourcePack({ stage: "starting-case", claimTypeId: "sc-claim-slip-and-fall-occupier-liability", courtPath: "small-claims" }).items.some((item) => /s\. (?:44 \(10\)|6\.1 \(1\)|42 \(6\))$/.test(item.citation ?? "")));
  // Crown and libel follow their facts too; a vehicle injury's Insurance Act notice still follows its kind (not item B2).
  check("the Crown's notice: the deciding step in Small Claims, the notice step in Civil", noticeStepOf({ kinds: ["crown"] }, "small-claims") === "before-filing:deciding-whether-to-sue" && noticeStepOf({ kinds: ["crown"] }, "civil") === CIVIL_NOTICE_STEP);
  check("two notices to two steps: no single suggestion", noticeStepOf({ kinds: ["municipality", "occupier"] }, "small-claims") === null);
  check("a place not read: the general Municipal Act step, whichever the city", noticeStepOf({ kinds: ["toronto", "municipality"] }, "small-claims") === MUNICIPAL_STEP);
  check("no notices at all: no notice step", noticeStepOf(NO_NOTICES, "small-claims", "sc-claim-slip-and-fall-occupier-liability") === null && noticeStepOf(null, "civil") === null);

  // No reader holds the old story patterns or kind lists.
  check("noticeStep.ts (the kind lists and story patterns) is gone", !existsSync(path.join(ROOT, "src/lib/case-system/claim-types/noticeStep.ts")));
  check("no second owner file: caseNotices.ts is gone (the decision is nextStepPractical.ts noticesOfFacts)", !existsSync(path.join(ROOT, "src/lib/case-system/caseFile/caseNotices.ts")));
  const profiles = read("src/lib/case-system/claim-types/claimBarringProfiles.ts");
  check("claimBarringProfiles.ts holds no notice list and no list of kinds it applies to", !/^\s*notices:\s*\[/m.test(profiles) && !/^\s*alsoRelevantTo:/m.test(profiles));
  check("deadlineLines.ts marks no item snow-and-ice by hand: which notice an item is comes from the statute it cites", !/snowIce/.test(read("src/lib/case-system/results/deadlineLines.ts")));
  const OLD = [/\bsuggestedNoticeStep\b/, /\bmunicipalWayInjury\b/, /\bmunicipalPlaceOf\((?:story|words|text)\b/, /\bPUBLIC_WAY\b/, /\bTORONTO_NAMES\b/, /\bNOT_A_PLACE\b/, /\bOTHER_PLACE\b/, /\bplaceProse\b/, /\bmunicipalPlaceOfNotices\b/, /caseFile\/caseNotices/, /\btorontoInWords\b/, /\bNOTICE_FITS\b/, /\bcaseNoticeWords\b/, /\bNoticeWords\b/, /\bPOINTS_TO\b/, /\bSNOW_OR_ICE\b/, /\bPUBLIC_SURFACE\b/, /\bfallOnWay\b/, /\bTORONTO_PLACE\b/, /\bsnowIce\b/];
  const walk = (dir: string): string[] => readdirSync(path.join(ROOT, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    if (name === "node_modules" || name.startsWith(".")) return [];
    return statSync(path.join(ROOT, rel)).isDirectory() ? walk(rel) : /\.(?:ts|tsx)$/.test(name) ? [rel] : [];
  });
  const oldFound = [...walk("app"), ...walk("src"), ...walk("scripts")]
    .filter((file) => file !== "scripts/verification/verifyNoticeStep.ts")
    .flatMap((file) => { const text = read(file); return OLD.filter((pattern) => pattern.test(text)).map((pattern) => `${file}: ${pattern.source}`); });
  check("no file in app/, src/ or scripts/ holds an old notice pattern or its name", oldFound.length === 0, oldFound.join(" | "));
  // Each reader reads the one owner (nextStepPractical.ts noticesOfFacts), Small Claims and Civil.
  const READERS: [string, RegExp][] = [
    ["src/lib/content-library/nextStepPractical.ts", /notices\?\.kinds\.includes\(kind\)/],
    ["src/lib/content-library/municipalNoticeFirst.ts", /municipalPlaceOf\(notices\)/],
    ["src/lib/case-system/caseFile/stepDeadlines.ts", /savedCaseNoticesOf\(/],
    ["src/lib/case-system/caseStep.ts", /noticeStepOf\(savedCaseNoticesOf\(/],
    ["src/lib/case-system/results/scResults.ts", /caseNoticesOf\(record\)/],
    ["src/lib/case-system/intelligence/groundedCognition.ts", /noticeStepOf\(/],
    ["src/lib/case-system/intelligence/courtSimplifiedBrain.ts", /savedCaseNoticesOf\(/],
    ["src/lib/case-system/retrieval/passagesForStory.ts", /municipalPlaceOf\(notices\)/],
    ["src/lib/case-system/retrieval/sourcedQuestions.ts", /municipalPlaceOf\(notices\)/],
    ["src/lib/case-system/retrieval/storyRetrieval.ts", /input\.notices/],
    ["src/lib/case-system/retrieval/researchStory.ts", /input\.notices/],
    ["app/builder/page.tsx", /noticeStepOf\(caseNoticesOf\(builderCaseFile\)/],
    ["app/builder/_components/StageAnswerPanel.tsx", /caseNoticesOf\(file\)/],
    ["app/_components/IntakeReviewPanel.tsx", /caseNoticesOf\(flowCaseFileOf\(/],
    ["app/_components/WhatComesNext.tsx", /rulesForWords\(move\.rules, notices\)/],
    ["app/_components/NextStepPractical.tsx", /notices/],
    ["app/builder/_components/MunicipalNoticeFirst.tsx", /municipalNoticeFirst\(notices/],
    ["app/cases/_components/casePractical.ts", /savedCaseNoticesOf\(master, courtPath\)/],
    ["app/cases/[id]/forms/page.tsx", /served, notices \}[\s\S]*notices=\{notices\}/],
  ];
  const unread = READERS.filter(([file, pattern]) => !pattern.test(read(file))).map(([file]) => file);
  check(`each of ${READERS.length} readers reads the one owner's notices`, unread.length === 0, unread.join(", "));
  // The one decision reads only checked yes-no facts (and the checked place, for Toronto): no story text, kind or pattern.
  const practical = read("src/lib/content-library/nextStepPractical.ts");
  const start = practical.indexOf("export function noticesOfFacts(");
  const decision = start < 0 ? "" : practical.slice(start, practical.indexOf("\n}\n", start));
  check("the owner (nextStepPractical.ts noticesOfFacts) decides from checked facts only: no story text, no kind, no pattern", decision.length > 0 && /facts\.injuryOnPublicWay === true/.test(decision) && !/\.test\(|new RegExp|\.match\(|story|words|claimKind|kindId/.test(decision), decision.slice(0, 80));
  check("the case's notices are the owner's decision on the case file's checked reading (stepDeadlines.ts caseNoticesOf)", /noticesOfFacts\(readingAnswersOf\(file\)/.test(read("src/lib/case-system/caseFile/stepDeadlines.ts")));
}

// ---------------------------------------------------------------- 4. dates offered on the panel (unchanged)

console.log("\n4. Dates the person confirmed are offered on the notice step");
{
  const dates = suggestedDatesFromAnswers([
    { questionId: "sc-date-injury", answerText: "January 13, 2025" },
    { questionId: "sc-orient-when-happened", answerText: "January 13, 2025 at 2 pm" },
    { questionId: "sc-date-claim-served", answerText: "last spring" },
  ]);
  check("a confirmed injury date is offered for the injury question", dates["sc-date-injury"]?.value === "2025-01-13", JSON.stringify(dates));
  check("only date questions are offered", !("sc-orient-when-happened" in dates));
  check("an answer with no date at all offers nothing", !("sc-date-claim-served" in dates));
  const monthDay = suggestedDatesFromAnswers([{ questionId: "sc-date-claim-served", answerText: "October 1, in person" }], new Date("2026-10-08T12:00:00Z"));
  check("a month and day answer is offered with the year marked as a guess", monthDay["sc-date-claim-served"]?.value === "2026-10-01" && monthDay["sc-date-claim-served"]?.yearAssumed === true, JSON.stringify(monthDay));
  check("a full date is not marked as a guess", !dates["sc-date-injury"]?.yearAssumed);
  const page = read("app/builder/page.tsx");
  check("the case page offers the dates from guided answers", /suggestedDatesFromAnswers\(guidedAnswers\)/.test(read("app/cases/[id]/page.tsx")));
  check(
    "only full dates become the person's answers, wherever dates from answers are kept",
    /if \(suggestion\.yearAssumed\) continue;/.test(read("src/lib/case-system/caseRecord.ts")) &&
      (!/suggestedDatesFromAnswers\(/.test(page) || /filter\(\(\[, suggestion\]\) => !suggestion\.yearAssumed\)/.test(page)),
  );
  check("the panel suggests the notice step first when nothing is filed", /noticeFirst\s*\?\s*\(noticeStepId as string\)/.test(read("app/builder/_components/StageAnswerPanel.tsx")));
}

void (NO_NOTICES satisfies CaseNotices);
console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
if (failures) process.exitCode = 1;
