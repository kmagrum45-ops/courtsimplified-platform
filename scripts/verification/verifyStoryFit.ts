/**
 * STORY FIT: ONLY THE LIBRARY ITEMS THAT FIT THE STORY (site owner, 14 Dec 2026, round 3.5; places list
 * docs/status/places/fix-story-fit.md). No AI here: the model call is replaced by fixed answers.
 *
 * What it checks, as properties:
 *  1. The list the call chooses from (results/storyFit.ts storyFitList) holds only evidence categories, their examples and
 *     the kind's considerations: never a core element (rule 1: the legal test, causation, the amount always show), never a
 *     consideration that is a deadline line, never a procedural note. Every consideration, and only those, is offered as a
 *     [topic], and an evidence item the call is unsure of fits (round of 15 Dec 2026, F3). Every topic is answered with
 *     the story's words that raise it, or "" (owner's round of 18 Dec 2026, B1 and B3), on both sides: a topic answered ""
 *     is left out (T2's estimate), one answered with words or not answered shows (T1's "sold as is"). The list carries
 *     the side and the call is told it.
 *  2. The answer is checked (checkedStoryFit): a number not in the list, a non-number or a duplicate is dropped; an answer
 *     with no number in the list is no fit (rule 3: the full list).
 *  3. Page 2's evidence list (scResults.ts evidenceForRecord): a category not chosen is gone, an example not chosen is gone,
 *     chosen ones stay; with no fit, the list is exactly the full one.
 *  4. Page 2's results blocks (scResults): a consideration or leading item not chosen is gone; the core elements, the
 *     deadlines and the notes are the same with and without a fit, whatever the fit chose.
 *  5. Keyed on story and kind (rule 4): a fit for another story or another kind changes nothing (the full list).
 *  6. An item the fit was never offered (the library changed since) still shows.
 *  7. The route (app/api/case/story-fit/route.ts, its dependencies replaced) reads only: switched off, signed out or with
 *     no kind it asks nothing; a fit the case holds for this story and kind is returned with no AI call; a failed call
 *     returns no fit (the full list); it writes nothing.
 *  8. The page asks the route in one place (CaseTogether.tsx WhatWeHave useStoryFitRead, page 2, since the fix list of 22 Dec 2026) and writes the fit in one place, through
 *     the one writer (writeAnswer, flow.storyFit, not as the person's answer); the case file reads it from there.
 *  9. The part the story names (round 3.5 wording, 14 Dec 2026; copy/kindPartWording.ts, storyFitWording): every worded
 *     piece is in its kind's library; with one part named, every case screen line (page 2's lines and evidence, the case
 *     page's overview) is in that part's words and, for the ball, none says drone; with both parts or none, every line is
 *     the library's own; the case page's evidence list takes the same fit as page 2.
 *
 * Failure it exists to catch: a core element hidden by the AI, an empty list when the call fails, a fit read for one story
 * shown for another, or the AI asked again on every page load.
 *
 * Run: npm run test:story-fit
 */
import fs from "node:fs";
import path from "node:path";
import { emptyCaseFile, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { evidenceForRecord, scResults } from "../../src/lib/case-system/results/scResults";
import { checkedStoryFit, considerationKey, evidenceKey, exampleKey, storyFitList, storyKeyOf, type StoryFit } from "../../src/lib/case-system/results/storyFit";
import { DEADLINE_LINE_ITEMS } from "../../src/lib/case-system/applicability/catalogueConditions.generated";
import { createStoryFitPost } from "../../app/api/case/story-fit/route";
import { STORY_FIT_SYSTEM_PROMPT, storyFitUserPrompt } from "../../src/lib/case-system/results/storyFitModel";
import { KIND_PART_WORDING } from "../../src/lib/case-system/copy/kindPartWording";
import { KIND_PARTS } from "../../src/lib/case-system/copy/kindNames";
import { buildClaimTypeOverviewContent } from "../../src/lib/case-system/intake/claimTypeOverviewContent";

const ROOT = path.resolve(__dirname, "../..");
let failures = 0;
const check = (ok: boolean, what: string) => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${what}`);
};

const DRONE = "sc-claim-drone-ball-or-sports-equipment";
const STORY = "My neighbour's son was playing baseball in his backyard and hit the ball through my car window on July 13, 2026. The repair estimate is $400.";
const fileOf = (kind: string, extra: Partial<CaseFile> = {}): CaseFile => ({
  ...emptyCaseFile(),
  area: "small-claims",
  storyText: STORY,
  claimKind: { state: "answered", value: kind, confirmed: true, source: { kind: "answer", question: "claim-kind" } },
  ...extra,
}) as CaseFile;

// 1. The list.
const base = fileOf(DRONE);
const list = storyFitList(base);
const type = CLAIM_TYPES.find((each) => each.id === DRONE)!;
check(Boolean(list && list.kind === DRONE && list.items.length > 0), `the list is the held kind's (${list?.items.length ?? 0} items)`);
const lines = list?.items.map((item) => item.line).join("\n") ?? "";
const coreOffered = type.plaintiffElements.filter((element) => list?.items.some((item) => item.key.includes(element.id) || item.line.includes(element.name)));
check(coreOffered.length === 0, `no core element is offered (${coreOffered.map((element) => element.id).join(", ") || "none"})`);
check(Boolean(list?.items.every((item) => /^(evidence|example|consideration):/.test(item.key))), "every offered item is an evidence category, an example or a consideration");
const deadlineConsiderations = CLAIM_TYPES.flatMap((kind) => kind.defendantConsiderations.filter((item) => (DEADLINE_LINE_ITEMS as readonly string[]).includes(`${kind.id}|consideration|${item.id}`)).map((item) => ({ kind, item })));
const offeredDeadline = deadlineConsiderations.filter(({ kind, item }) => kind.courtArea === "small-claims" && storyFitList(fileOf(kind.id))?.items.some((each) => each.key === considerationKey(item.id)));
check(deadlineConsiderations.length > 0 && offeredDeadline.length === 0, `no deadline consideration is offered (${deadlineConsiderations.length} checked, ${offeredDeadline.length} offered)`);
check(!type.proceduralNotes.some((note) => lines.includes(note.note.slice(0, 40))), "no procedural note is offered");
check(storyFitList(fileOf("sc-claim-not-a-kind")) === null && storyFitList(null) === null, "no list without a Small Claims kind");
// 1b. Topics (round of 15 Dec 2026, F3): a conditional item is offered marked [topic], and the call is told a topic the
// story does not say does not fit (T1's "The 'private' seller was in the business of selling vehicles" showed though
// nothing said so). Every Small Claims kind's list: the marks are what the prompt's two rules read.
const scLists = CLAIM_TYPES.filter((kind) => kind.courtArea === "small-claims").map((kind) => storyFitList(fileOf(kind.id))).filter((each) => each !== null);
const misMarked = scLists.flatMap((each) => each!.items.filter((item) => item.key.startsWith("consideration:") !== item.line.startsWith("[topic] ")).map((item) => `${each!.kind}: ${item.key}`));
check(scLists.length > 0 && scLists.some((each) => each!.items.some((item) => item.key.startsWith("consideration:"))) && misMarked.length === 0, `every consideration, and only a consideration, is offered as a [topic] (${scLists.length} kinds; ${misMarked.slice(0, 3).join("; ") || "none wrong"})`);
// Topics (owner's round of 18 Dec 2026, B1 and B3): one rule for both sides. The call answers EVERY topic with the
// story's words that raise it, or "". Before, a person being sued kept every topic the story did not rule out (T2 saw
// "The contractor says more money is owed than the estimate" with no estimate in her story), and a topic the call missed
// was gone (T1's "sold as is" lost "The seller says a private sale carries no promise about condition").
check(/go through EVERY topic[^\n]*"topics"[^\n]*"quote"[^\n]*or "" when the story says nothing about it/.test(STORY_FIT_SYSTEM_PROMPT), "the call answers every topic with the story's words that raise it, or \"\"");
check(/same whether the person is bringing the claim[^\n]*or being sued/.test(STORY_FIT_SYSTEM_PROMPT) && !/plainly rules it out/.test(STORY_FIT_SYSTEM_PROMPT), "one topic rule for both sides (no \"kept unless the story rules it out\")");
check(/Do NOT put topic numbers in "fit"/.test(STORY_FIT_SYSTEM_PROMPT) && /"topics": \[\{"n": number, "quote": "\.\.\."\}\]/.test(STORY_FIT_SYSTEM_PROMPT), "the answer carries topics apart from the evidence numbers");
check(/\[evidence\][^\n]*not sure, the item fits/.test(STORY_FIT_SYSTEM_PROMPT), "the call keeps an evidence item when unsure");
const respondingFile = fileOf(DRONE, { side: { state: "answered", value: "responding", confirmed: true, source: { kind: "answer", question: "side" } } } as Partial<CaseFile>);
const respondingList = storyFitList(respondingFile);
check(list?.responding === false && respondingList?.responding === true, `the list carries the person's side (bringing ${list?.responding}, being sued ${respondingList?.responding})`);
check(storyFitUserPrompt(respondingList!, STORY).includes("THE PERSON: is being sued") && storyFitUserPrompt(list!, STORY).includes("THE PERSON: is bringing the claim"), "the call is told the person's side");

// 2. The answer, checked.
const n = list!.items.length;
const keyAt = (index: number) => list!.items[index - 1].key;
const fitOf = (numbers: unknown[]): StoryFit | null => checkedStoryFit({ fit: numbers, parts: [], partQuote: "" }, list!, STORY);
const checked = fitOf([1, 1, n + 1, 0, -2, "3", 2.5, 2]);
check(JSON.stringify(checked?.chosen) === JSON.stringify([keyAt(1), keyAt(2)]), "numbers not in the list, non-numbers and duplicates are dropped");
check(fitOf([]) === null && fitOf([n + 5]) === null && checkedStoryFit(null, list!, STORY) === null && checkedStoryFit("nonsense", list!, STORY) === null, "no number in the list: no fit (the full list shows)");
// The topics' answers (B1, B3), on a synthetic list: the drone kind's list may hold no topic, so one is added.
const topicList = { ...list!, items: [...list!.items, { key: considerationKey("synthetic-topic-a"), line: "[topic] A: a" }, { key: considerationKey("synthetic-topic-b"), line: "[topic] B: b" }, { key: considerationKey("synthetic-topic-c"), line: "[topic] C: c" }] };
const tA = topicList.items.length - 2, tB = tA + 1, tC = tA + 2;
const topicFit = checkedStoryFit({ fit: [1, tC], topics: [{ n: tA, quote: "" }, { n: tB, quote: "hit the ball" }], parts: [], partQuote: "" }, topicList, STORY);
check(Boolean(topicFit) && !topicFit!.chosen.includes(considerationKey("synthetic-topic-a")), "a topic answered \"\" is left out (the story says nothing about it: B3)");
check(Boolean(topicFit) && topicFit!.chosen.includes(considerationKey("synthetic-topic-b")) && topicFit!.chosen.includes(considerationKey("synthetic-topic-c")), "a topic answered with words, or not answered, shows (never filtered out: B1)");
check(checkedStoryFit({ fit: [tB], topics: [{ n: tB, quote: "x" }], parts: [], partQuote: "" }, topicList, STORY) === null, "with topics answered but no evidence number in the list: no fit (the full list)");
check(JSON.stringify(checkedStoryFit({ fit: [1, tA], parts: [], partQuote: "" }, topicList, STORY)?.chosen) === JSON.stringify([keyAt(1), considerationKey("synthetic-topic-a")]), "an answer with no topics list is read from \"fit\" as before");
check(checked?.storyKey === storyKeyOf(STORY) && checked?.kind === DRONE && checked.offered.length === n, "the fit carries its story key, kind and every offered key");

// A fit choosing everything except the given keys.
const without = (...keys: string[]): StoryFit => ({ kind: DRONE, storyKey: storyKeyOf(STORY), offered: list!.items.map((item) => item.key), chosen: list!.items.map((item) => item.key).filter((key) => !keys.includes(key)), parts: [], partQuote: "" });

// 3. The evidence list.
const full = evidenceForRecord(base);
check(full.length > 0 && JSON.stringify(evidenceForRecord(fileOf(DRONE, { storyFit: undefined }))) === JSON.stringify(full), "with no fit, the evidence list is the full one");
const roof = full.flatMap((category) => category.examples.filter((example) => /roof/i.test(example)).map((example) => ({ category: category.name, example })))[0];
const earlier = full.find((category) => /earlier/i.test(category.name));
check(Boolean(roof && earlier), "the drone and ball kind has a roofer example and an earlier-incidents category (fixture)");
const filtered = evidenceForRecord(fileOf(DRONE, { storyFit: without(exampleKey(roof!.category, roof!.example), evidenceKey(earlier!.name)) }));
check(!filtered.some((category) => category.name === earlier!.name), "a category not chosen is gone");
check(!filtered.some((category) => category.examples.includes(roof!.example)), "an example not chosen is gone");
check(filtered.length === full.length - 1 && filtered.every((category) => full.find((each) => each.name === category.name)), "every chosen category stays");
const kept = filtered.find((category) => category.name === roof!.category);
check(Boolean(kept && kept.examples.length === full.find((category) => category.name === roof!.category)!.examples.length - 1), "the rest of that category's examples stay");

// 4. The results blocks.
const MINOR = { partyIsMinor: true } as Parameters<typeof scResults>[1];
const plain = scResults(base, MINOR);
const child = considerationKey("child-was-playing-ds");
const fitAll = scResults(fileOf(DRONE, { storyFit: without() }), MINOR);
const fitNoChild = scResults(fileOf(DRONE, { storyFit: without(child) }), MINOR);
const fitNothingButOne = scResults(fileOf(DRONE, { storyFit: { ...without(), chosen: [keyAt(1)] } }), MINOR);
check(plain.leading.length === 1 && fitAll.leading.length === 1, "the child item leads when a party is under 18 and the fit chose it");
check(fitNoChild.leading.length === 0, "a leading item not chosen is gone");
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
for (const [name, other] of [["chose every item", fitAll], ["left out the child item", fitNoChild], ["chose one item", fitNothingButOne]] as const) {
  check(same(plain.elements, other.elements) && same(plain.deadlines, other.deadlines) && same(plain.notes, other.notes), `core elements, deadlines and notes are the same when the fit ${name}`);
}
check(plain.elements.length === type.plaintiffElements.length, `every core element shows (${plain.elements.length} of ${type.plaintiffElements.length})`);

// 5. Keyed on story and kind.
const otherStory = evidenceForRecord(fileOf(DRONE, { storyText: "A drone crashed into my roof and cracked three shingles in May 2026.", storyFit: without(evidenceKey(earlier!.name)) }));
check(otherStory.some((category) => category.name === earlier!.name), "a fit read for another story changes nothing");
const otherKind = { ...without(evidenceKey(earlier!.name)), kind: "sc-claim-dog-bite-animal-injury" };
check(evidenceForRecord(fileOf(DRONE, { storyFit: otherKind })).some((category) => category.name === earlier!.name), "a fit read for another kind changes nothing");

// 6. An item never offered still shows.
const neverOffered = { ...without(), offered: without().offered.filter((key) => key !== evidenceKey(earlier!.name)), chosen: without().chosen.filter((key) => key !== evidenceKey(earlier!.name)) };
check(evidenceForRecord(fileOf(DRONE, { storyFit: neverOffered })).some((category) => category.name === earlier!.name), "an item the fit was never offered still shows");

// 9. The part the story names (site owner, 14 Dec 2026, round 3.5 wording; copy/kindPartWording.ts, storyFitWording).
// Every row's library piece is written in its kind's library (a row whose words the library no longer has would silently
// stop applying), and its part numbers are the kind's own (copy/kindNames.ts KIND_PARTS).
const libraryTexts = (kind: (typeof CLAIM_TYPES)[number]) => [kind.name, kind.broughtBy, ...kind.plaintiffElements.flatMap((element) => [element.name, element.plainExplanation, ...(element.evidenceCategories ?? []).flatMap((category) => [category.name, category.why, ...category.examples])]), ...kind.defendantConsiderations.flatMap((item) => [item.name, item.plainExplanation, item.whenThisComesUp])].join("\n");
for (const [kindId, rows] of Object.entries(KIND_PART_WORDING)) {
  const kind = CLAIM_TYPES.find((each) => each.id === kindId);
  const missing = rows.filter((row) => !kind || !libraryTexts(kind).includes(row.library));
  check(missing.length === 0, `${kindId}: every worded piece is in the library (${missing.map((row) => `"${row.library}"`).join(", ") || "all found"})`);
  const partCount = KIND_PARTS[kindId]?.parts.length ?? 0;
  check(rows.every((row) => Object.keys(row.parts).every((part) => Number(part) >= 1 && Number(part) <= partCount)), `${kindId}: every part number is one of the kind's ${partCount} parts`);
}
// Everything a case screen shows from the kind: page 2's lines and evidence, and the case page's overview.
const shownTexts = (file: CaseFile) => {
  const results = scResults(file, MINOR);
  const overview = buildClaimTypeOverviewContent("", CLAIM_TYPES, DRONE, false, file);
  return [
    ...[...results.elements, ...results.considerations, ...results.leading].flatMap((line) => [line.name, line.text]),
    ...evidenceForRecord(file).flatMap((category) => [category.name, category.why, ...category.examples]),
    ...(overview ? [...overview.evidenceToOrganize, ...overview.courtPoints].map((item) => item.text) : []),
  ].join("\n");
};
const partFit = (parts: number[]): StoryFit => ({ ...without(), parts, partQuote: "hit the ball through my car window" });
const libraryShown = shownTexts(base);
const rowsShown = KIND_PART_WORDING[DRONE].filter((row) => libraryShown.includes(row.library));
check(rowsShown.length >= 7, `the case screens show the worded lines with no fit (${rowsShown.length} of ${KIND_PART_WORDING[DRONE].length}; who brings it is shown on no case screen)`);
for (const [part, name] of [[2, "the ball"], [1, "the drone"]] as const) {
  const shown = shownTexts(fileOf(DRONE, { storyFit: partFit([part]) }));
  const worded = rowsShown.filter((row) => row.parts[part]);
  const unworded = worded.filter((row) => shown.includes(row.library) || !shown.includes(row.parts[part]));
  check(worded.length > 0 && unworded.length === 0, `story names ${name}: every worded line shows in that part's words (${unworded.map((row) => `"${row.library}"`).join(", ") || "all"})`);
  // A row with no words for this part keeps the library line (row 10: a ball story keeps "Photos of earlier balls or damage").
  const kept = rowsShown.filter((row) => !row.parts[part] && !shown.includes(row.library));
  check(kept.length === 0, `story names ${name}: a line with no words for that part shows as the library writes it (${kept.map((row) => `"${row.library}"`).join(", ") || "all"})`);
}
check(!/drone/i.test(shownTexts(fileOf(DRONE, { storyFit: partFit([2]) }))), "story names the ball: no case screen line says drone");
check(!/\b(?:base|golf)?balls?\b/i.test(shownTexts(fileOf(DRONE, { storyFit: partFit([1]) }))), "story names the drone: no case screen line says ball");
check(shownTexts(fileOf(DRONE, { storyFit: partFit([1, 2]) })) === libraryShown && shownTexts(fileOf(DRONE, { storyFit: without() })) === libraryShown, "both parts or no part named: every line as the library writes it");
// The case page's evidence list takes the same story fit as page 2 (the keys stay the library's own words).
const overviewOf = (file: CaseFile | null) => buildClaimTypeOverviewContent("", CLAIM_TYPES, DRONE, false, file)?.evidenceToOrganize.map((item) => item.text) ?? [];
check(overviewOf(null).includes(earlier!.name) && overviewOf(base).includes(earlier!.name), "the case page lists every category with no fit");
check(!overviewOf(fileOf(DRONE, { storyFit: without(evidenceKey(earlier!.name)) })).includes(earlier!.name), "the case page drops a category the fit did not choose");
const ballNoEarlier = { ...partFit([2]), chosen: partFit([2]).chosen.filter((key) => key !== evidenceKey(earlier!.name)) };
check(!evidenceForRecord(fileOf(DRONE, { storyFit: ballNoEarlier })).some((category) => /earlier/i.test(category.name)), "a reworded list is still filtered by the library's own keys");

// 7. The route, its dependencies replaced. It reads only: nothing in it writes the case.
const CASE = "00000000-0000-4000-8000-0000000000a1";
const FLOW = "00000000-0000-4000-8000-0000000000a2";
const master = (flow: Record<string, unknown> = {}, story = STORY) => ({
  position: { claimKind: DRONE },
  intakeCheckpoint: { version: 1, flowId: FLOW, courtPath: "small-claims", revision: FLOW, sections: { story: { text: story }, situation: { record: { where: "starting", filed: "nothing", court: "small-claims" } }, flow } },
});
const goodFit = checkedStoryFit({ fit: [1, 2, 3], parts: [2], partQuote: "hit the ball through my car window" }, list!, STORY)!;
async function post(over: Parameters<typeof createStoryFitPost>[0], body: unknown = { caseId: CASE }) {
  const calls = { read: 0 };
  const handler = createStoryFitPost({
    enabled: () => true,
    hasAi: () => true,
    authenticate: async () => ({ id: "user-1" }),
    ownedCase: async () => ({ master_result: master() }),
    read: async () => { calls.read += 1; return goodFit; },
    ...over,
  });
  const response = await handler(new Request("http://localhost/api/case/story-fit", { method: "POST", body: JSON.stringify(body) }));
  return { status: response.status, json: (await response.json()) as { fit?: StoryFit | null; skipped?: string; reused?: boolean }, calls };
}
(async () => {
  const off = await post({ enabled: () => false });
  check(off.json.skipped === "off" && off.calls.read === 0, "switched off: no AI call");
  const out = await post({ authenticate: async () => null });
  check(out.json.skipped === "signed-out" && out.calls.read === 0, "signed out: no AI call");
  const bad = await post({}, { caseId: CASE, story: "put words in their mouth" });
  check(bad.status === 400 && bad.calls.read === 0, "a request carrying anything but the case id is refused");
  const noKind = await post({ ownedCase: async () => ({ master_result: { ...master(), position: {} } }) });
  check(noKind.json.skipped === "nothing-to-fit" && noKind.calls.read === 0, "no kind held: nothing asked");
  const fresh = await post({});
  check(fresh.calls.read === 1 && JSON.stringify(fresh.json.fit?.chosen) === JSON.stringify(goodFit.chosen), "no fit held: one AI call, its checked fit returned");
  check(JSON.stringify(fresh.json.fit?.parts) === "[2]", "the checked part is returned with the fit");
  const reused = await post({ ownedCase: async () => ({ master_result: master({ storyFit: goodFit }) }) });
  check(reused.calls.read === 0 && reused.json.reused === true, "a fit the case holds for this story and kind: returned with no AI call");
  const changed = await post({ ownedCase: async () => ({ master_result: master({ storyFit: goodFit }, "A drone crashed into my roof and cracked three shingles in May 2026, and the roofer charged $900.") }) });
  check(changed.calls.read === 1, "the story changed since the held fit: asked again");
  const failed = await post({ read: async () => null });
  check(failed.json.fit === null && failed.json.skipped === "read-failed", "a failed or timed-out call returns no fit (the full list)");
  const threw = await post({ read: async () => { throw new Error("timeout"); } });
  check(threw.json.fit === null, "a call that throws returns no fit");
  const route = fs.readFileSync(path.join(ROOT, "app/api/case/story-fit/route.ts"), "utf8");
  check(!/updateMasterResult|\.update\(|\.insert\(|\.upsert\(/.test(route), "the route writes nothing (page 2 writes through the one writer)");

  // 8. One place asks and writes; every block reads the one record.
  const all = ["app", "src"].flatMap((dir) => walk(path.join(ROOT, dir))).filter((file) => /\.(ts|tsx)$/.test(file));
  const text = (file: string) => fs.readFileSync(file, "utf8");
  const rel = (files: string[]) => files.map((file) => path.relative(ROOT, file)).join(", ") || "none";
  const askers = all.filter((file) => /useStoryFitRead\(/.test(text(file)) && !file.endsWith("useStoryFit.ts"));
  check(askers.length === 1 && askers[0].endsWith(path.join("_flow", "CaseTogether.tsx")), `the route is asked from one place (${rel(askers)})`);
  const callers = all.filter((file) => /fetch\(\s*["'`]\/api\/case\/story-fit/.test(text(file)));
  check(callers.length === 1 && callers[0].endsWith("useStoryFit.ts"), `one client calls the route (${rel(callers)})`);
  const writers = all.filter((file) => /["']storyFit["']/.test(text(file)) && /writeAnswer\(|\.put\(/.test(text(file)) && /"flow",\s*"storyFit"/.test(text(file)));
  check(writers.length === 1 && writers[0].endsWith("useStoryFit.ts"), `the fit is written in one place, through the one writer (${rel(writers)})`);
  check(/writeAnswer\(recovery, "flow", "storyFit", fit, \{ touched: false/.test(text(path.join(ROOT, "app/builder/_flow/useStoryFit.ts"))), "it is written as not the person's answer (touched: false)");
  // A write that is not the person's answer schedules no save (IntakeRecovery.tsx put), so the fit must be saved with the
  // case at once, or the case page and the route's reuse never see it (live run 49350887038, B1's case page).
  check(/writeAnswer\(recovery, "flow", "storyFit"[^;]*;\s*(?:\/\/[^\n]*\n\s*)*await recovery\.flush\(\)/.test(text(path.join(ROOT, "app/builder/_flow/useStoryFit.ts"))), "it is saved with the case as soon as it is written (recovery.flush)");
  const caseFileSource = text(path.join(ROOT, "src/lib/case-system/caseFile/caseFile.ts"));
  check(/file\.storyFit = object\(sections\.flow\)\.storyFit/.test(caseFileSource), "the case file reads the fit from the checkpoint the one writer saves");
  const overviewCallers = all.filter((file) => /buildClaimTypeOverviewContent\(/.test(text(file)) && !file.endsWith("claimTypeOverviewContent.ts"));
  const withoutFile = overviewCallers.filter((file) => !/buildClaimTypeOverviewContent\([^)]*,\s*caseFile\s*\)/.test(text(file)));
  check(overviewCallers.length > 0 && withoutFile.length === 0, `every screen building the case overview gives it the case file, so the case page takes the story fit (${rel(withoutFile)})`);

  console.log(failures ? `\n${failures} failed` : "\nAll passed");
  process.exit(failures ? 1 : 0);
})();

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) return [];
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
