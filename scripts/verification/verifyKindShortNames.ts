/**
 * THE KIND OF CLAIM IS SHOWN BY THE PART THE STORY NAMES (site owner, 10 Dec 2026, round 3.5; places list
 * docs/status/places/feat-kind-short-names.md).
 *
 * What it checks, as properties:
 *  1. The text store (copy/kindNames.ts) holds the approved names (the record is PR #750's comment issuecomment-7644421748):
 *     each kind's parts are distinct and written, every id is a library kind or a claim-type profile, each has two parts or
 *     more, and a neutral name exists only for a kind in the store.
 *  2. The reading's value (kindPart.ts kindPartOf): a combined kind and its own part numbers are kept; an unknown kind, a
 *     side-chosen kind, a number out of range or words instead of numbers are not.
 *  3. Code checks the story fit's parts (results/storyFit.ts checkedStoryFit; since 14 Dec 2026 the one small AI call after
 *     the kind is set reads the part, no longer the main reading): parts whose quote is in the story and that are the kind's
 *     own are kept; a quote not in the story, or a part not the kind's, is dropped (the name falls back). 3b: the quote names each chosen part (site
 *     owner, 11 Dec 2026, answer 2: shares a word with the part's wording, "ball" in "baseball" counts); a quote naming another
 *     part, or only a word every part has, is rejected; every part can name itself, except a listed few. 3c: the matcher's
 *     edges from the separate review (11 Dec 2026): a word inside another word does not count ("app" in "happened", "lot" in
 *     "pilot", "bus" in "business", "gas" in "Vegas", "ball" in "balloon"); the same word with a common ending does
 *     ("delay", "canceled", "cancellation", "nannies"); a quote over 30 words names nothing.
 *  4. The one owner (kindShown.ts kindShownName): the part the story fit named; two parts or more are the library name (a
 *     joined line was never approved); a part read for ANOTHER kind is not used; no part read is the approved neutral name,
 *     else the library name; a side-chosen kind by the side the case holds, its neutral name while the side is not known
 *     (site owner, 12 Dec 2026);
 *     a side-chosen kind a case can hold is named by its side (none can yet: site owner's answer 3, 11 Dec 2026).
 *     4b: a fit read for another story, or another kind, never names the kind (storyFit.ts storyFitFor, keyed on both).
 *  5. The screens read the owner: the review line (flow/reviewLines.ts) and the Case file's confirmed kind
 *     (storyLines.ts caseFileKindWords) show the part's name for the same case; claimKindOf's words do too.
 *  6. (A new copy of the name is caught by test:kind-of-claim-one-owner, which names kindShown.ts as the name's owner.)
 *  7. One reader of the part: the main reading no longer reads it (no kindPart fact, no combined-kinds list in its prompts);
 *     the story fit's list carries the held kind's parts (storyFitList), none for a kind kept whole.
 *  8. The case page's Overview kind reads the same record as "What we have so far" (the shown file).
 *
 * Failure it exists to catch: a kind name that mentions things the story never said ("Damage by a drone, ball or sports
 * equipment" for a baseball through a window), or one screen showing the short name while another shows the library name.
 *
 * Run: npm run test:kind-short-names
 */
import fs from "node:fs";
import path from "node:path";
import { KIND_NEUTRAL_NAMES, KIND_PARTS } from "../../src/lib/case-system/copy/kindNames";
import { kindPartOf, quoteNamesParts } from "../../src/lib/case-system/caseFile/kindPart";
import { kindShownName, partForSide } from "../../src/lib/case-system/caseFile/kindShown";
import { READ_FACTS } from "../../src/lib/case-system/caseFile/readingStated";
import { checkedStoryFit, storyFitList, storyKeyOf, type StoryFitList } from "../../src/lib/case-system/results/storyFit";
import { claimKindOf, emptyCaseFile, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { caseFileKindWords } from "../../src/lib/case-system/caseFile/storyLines";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { LIBRARY_MATTER_TYPES } from "../../src/lib/content-library/claimLibrary";
import { CLAIM_TYPE_PROFILES } from "../../src/lib/case-system/claim-types/catalogue";

const ROOT = path.resolve(__dirname, "../..");
let failures = 0;
const check = (ok: boolean, what: string) => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${what}`);
};

// 1. The store holds the approved names (site owner, 10 Dec 2026; the approved record is PR #750's comment
// issuecomment-7644421748, kept there because the docs allow-list admits no new document). Each part is its own words.
const library = new Map(CLAIM_TYPES.map((claimType) => [claimType.id, claimType.name]));
const badParts = Object.entries(KIND_PARTS).filter(([id, entry]) => new Set(entry.parts.map((part) => part.toLowerCase())).size !== entry.parts.length || entry.parts.some((part) => !part.trim() || part === library.get(id))).map(([id]) => id);
check(Object.keys(KIND_PARTS).length > 0 && badParts.length === 0, `each combined kind's parts are distinct, written and not the library name (${badParts.join(", ") || "all"})`);
const anywhere = new Set([...LIBRARY_MATTER_TYPES.map((claimType) => claimType.id), ...CLAIM_TYPE_PROFILES.map((profile) => profile.id)]);
const notKinds = Object.keys(KIND_PARTS).filter((id) => !anywhere.has(id));
check(notKinds.length === 0, `every store id is a library kind or a claim-type profile (${notKinds.join(", ") || "all"})`);
const held = Object.keys(KIND_PARTS).filter((id) => library.has(id)).length;
console.log(`     combined kinds a case can hold: ${held} of ${Object.keys(KIND_PARTS).length} (the rest are Civil and Family library pages and claim-type profiles)`);
check(Object.values(KIND_PARTS).every((entry) => entry.parts.length >= 2), "every combined kind has two parts or more");
check(Object.keys(KIND_NEUTRAL_NAMES).every((id) => id in KIND_PARTS), "a neutral name exists only for a combined kind");
// The approved neutral names (site owner, 12 Dec 2026): each is written and is not the library name (a copy of it would
// show nothing new). Four are worded as the kind's own general part ("An injury from a vehicle"); the owner approved them.
const notNeutral = Object.entries(KIND_NEUTRAL_NAMES).filter(([id, name]) => !name.trim() || name === library.get(id)).map(([id]) => id);
check(notNeutral.length === 0, `each neutral name is written and is not the library name (${notNeutral.join(", ") || "all"})`);
const bySide = Object.entries(KIND_PARTS).filter(([, entry]) => entry.bySide).map(([id]) => id).sort();
check(JSON.stringify(bySide) === JSON.stringify(["civil-claim-construction-lien", "family-matter-relocation"]), `side-chosen kinds are the lien and relocation (${bySide.join(", ")})`);

// 2. The reading's value.
const DRONE = "sc-claim-drone-ball-or-sports-equipment";
const NANNY = "sc-claim-caregiver-or-domestic-worker-unpaid";
check(JSON.stringify(kindPartOf(`${DRONE}: 2`)) === JSON.stringify({ kind: DRONE, parts: [2] }), "a kind and its part number are kept");
check(JSON.stringify(kindPartOf(`${NANNY}: 3, 1`)) === JSON.stringify({ kind: NANNY, parts: [1, 3] }), "two part numbers are kept, in order");
check(kindPartOf("sc-claim-not-a-kind: 1") === null, "an unknown kind is not kept");
check(kindPartOf("civil-claim-construction-lien: 1") === null, "a side-chosen kind is never read from the story");
check(kindPartOf(`${DRONE}: 3`) === null && kindPartOf(`${DRONE}: 0`) === null, "a part number out of range is not kept");
check(kindPartOf(`${DRONE}: ball`) === null && kindPartOf(DRONE) === null, "words instead of numbers are not kept");

// 3. Code checks the story fit's parts (checkedStoryFit). One evidence number is chosen so the fit is kept at all.
const STORY = "My neighbour's son hit a baseball through my front window on June 3, 2026. The glass cost $640 to replace.";
const QUOTE = "hit a baseball through my front window";
const DRONE_LIST: StoryFitList = { kind: DRONE, kindName: library.get(DRONE) ?? "", responding: false, items: [{ key: "evidence:x", line: "x" }], parts: [...KIND_PARTS[DRONE].parts] };
const partsOf = (parts: unknown, partQuote: string, story = STORY) => checkedStoryFit({ fit: [1], parts, partQuote }, DRONE_LIST, story)?.parts ?? null;
check(JSON.stringify(partsOf([2], QUOTE)) === "[2]", "a valid part with its quote in the story is kept");
check(JSON.stringify(partsOf([2], "flew a drone into my window")) === "[]", "a quote not in the story: no part");
check(JSON.stringify(partsOf([5], QUOTE)) === "[]" && JSON.stringify(partsOf(["ball"], QUOTE)) === "[]", "a part number not the kind's, or words: no part");
// 3b. The quote names the part (site owner, 11 Dec 2026, answer 2): it shares a word with the chosen part's wording, "ball"
// inside "baseball" counts; a quote that names another part, or only a word every part has, is rejected (the library name).
check(JSON.stringify(partsOf([1], QUOTE)) === "[]", "a part the quote does not name (a drone, for a baseball): no part");
const DAMAGE_STORY = "There was damage to my car in the lot on June 3, 2026 and the repair cost $640.";
check(JSON.stringify(partsOf([2], "There was damage to my car", DAMAGE_STORY)) === "[]", "a quote holding only a word every part has (\"damage\") names no part");
check(quoteNamesParts({ kind: DRONE, parts: [2] }, "hit a baseball through my window"), "\"ball\" inside \"baseball\" names the ball part");
check(!quoteNamesParts({ kind: DRONE, parts: [1, 2] }, "hit a baseball through my window"), "two parts chosen, one named: rejected");
// PROPERTY: every part read from the story can name itself by its own wording, except a counted few that always show the
// library name (each listed here, so a new one fails until it is looked at).
const CANNOT_NAME_ITSELF = new Set(["sc-claim-borrowed-item-not-returned#1", "sc-claim-by-or-against-an-estate#1", "sc-claim-by-or-against-an-estate#2", "sc-defence-sued-by-a-former-partner#1"]);
const unnamed = Object.entries(KIND_PARTS).filter(([, entry]) => !entry.bySide).flatMap(([kind, entry]) => entry.parts.flatMap((part, index) => (quoteNamesParts({ kind, parts: [index + 1] }, part) ? [] : [`${kind}#${index + 1}`])));
check(unnamed.every((key) => CANNOT_NAME_ITSELF.has(key)), `every part names itself by its own wording, or is listed (${unnamed.filter((key) => !CANNOT_NAME_ITSELF.has(key)).join(", ") || "none new"})`);
check([...CANNOT_NAME_ITSELF].every((key) => unnamed.includes(key)), `a listed part still cannot name itself (${[...CANNOT_NAME_ITSELF].filter((key) => !unnamed.includes(key)).join(", ") || "all"}; delete a line that can)`);
// 3c. The matcher's edges (separate review, 11 Dec 2026).
const names = (kind: string, part: number, quote: string) => quoteNamesParts({ kind, parts: [part] }, quote);
const AIRLINE = "sc-claim-airline-delay-or-cancellation";
const NOT_NAMED: [string, number, string, string][] = [
  ["sc-claim-website-app-or-software-build", 2, "It happened last spring when they never finished", "\"app\" in \"happened\""],
  ["sc-claim-damage-to-a-parked-vehicle", 1, "The pilot of the plane was rude", "\"lot\" in \"pilot\""],
  ["sc-claim-motor-vehicle-injury", 3, "My business partner hurt me", "\"bus\" in \"business\""],
  ["sc-claim-electricity-or-gas-billing", 2, "We went to Vegas and the bill came", "\"gas\" in \"Vegas\""],
  [DRONE, 2, "A balloon popped near my window", "\"ball\" in \"balloon\""],
];
for (const [kind, part, quote, why] of NOT_NAMED) check(!names(kind, part, quote), `a word inside another word names no part (${why})`);
const NAMED: [string, number, string][] = [
  [AIRLINE, 1, "a seven hour delay"],
  [AIRLINE, 2, "they canceled my flight"],
  [AIRLINE, 2, "the cancellation of my flight"],
  [NANNY, 1, "I worked as one of their nannies"],
];
for (const [kind, part, quote] of NAMED) check(names(kind, part, quote), `the same word with a common ending names the part ("${quote}")`);
const LONG = `a seven hour delay ${"and then a great deal more happened after that ".repeat(4)}`.trim();
check(LONG.split(/\s+/).length > 30 && !names(AIRLINE, 1, LONG), "a quote over 30 words names no part");

// 4. The one owner.
const fileOf = (kind: string, extra: Partial<CaseFile> = {}): CaseFile => ({
  ...emptyCaseFile(),
  storyText: STORY,
  claimKind: { state: "answered", value: kind, confirmed: true, source: { kind: "answer", question: "claim-kind" } },
  ...extra,
}) as CaseFile;
// A story fit as the route stores it (master_result.storyFit), for this story: "kind: parts" as kindPartOf reads it.
const read = (value: string, story = STORY) => { const parsed = kindPartOf(value); return { storyFit: { kind: parsed?.kind ?? value.split(":")[0], storyKey: storyKeyOf(story), offered: [], chosen: ["evidence:x"], parts: parsed?.parts ?? [], partQuote: QUOTE } } as Partial<CaseFile>; };
const sided = (value: "bringing" | "responding") => ({ side: { state: "answered", value, source: { kind: "answer", question: "side" } } }) as unknown as Partial<CaseFile>;
check(kindShownName(fileOf(DRONE, read(`${DRONE}: 2`)), DRONE) === "Damage by a ball or sports equipment", "the part the story fit named is the name");
check(kindShownName(fileOf(NANNY, read(`${NANNY}: 1, 2`)), NANNY) === library.get(NANNY), "two parts named are the library name (a joined line was never approved)");
check(kindShownName(fileOf(NANNY, read(`${NANNY}: 1, 2, 3`)), NANNY) === library.get(NANNY), "every part named is the library name");
check(kindShownName(fileOf(NANNY, read(`${DRONE}: 2`)), NANNY) === (KIND_NEUTRAL_NAMES[NANNY] ?? library.get(NANNY)), "a part read for another kind is not used (the neutral name, else the library name)");
check(kindShownName(fileOf(DRONE), DRONE) === (KIND_NEUTRAL_NAMES[DRONE] ?? library.get(DRONE)), "no part read: the approved neutral name, else the library name");
// The site owner's own example (10 Dec 2026, Q1), approved on 12 Dec 2026: a story naming no part of the drone kind.
check(kindShownName(fileOf(DRONE), DRONE) === "Damage from someone else's activity", `no part read: the owner's example neutral name ("${kindShownName(fileOf(DRONE), DRONE)}")`);
const LIEN = KIND_PARTS["civil-claim-construction-lien"];
check(partForSide(LIEN, fileOf(DRONE, sided("bringing"))) === "Enforcing a construction lien", "a side-chosen kind, the person bringing the case: the first part");
check(partForSide(LIEN, fileOf(DRONE, sided("responding"))) === "Fighting a construction lien", "a side-chosen kind, the person responding: the second part");
check(partForSide(LIEN, fileOf(DRONE)) === null, "a side-chosen kind, side not known: no part (its neutral name is shown)");
// A side-chosen kind a case can hold is named by its side; one no case can hold yet has no name (the later PR covers them).
const sideKindsWrong = bySide.filter((id) => {
  const shown = kindShownName(fileOf(id, sided("bringing")), id, false);
  const unknownSide = kindShownName(fileOf(id), id, false);
  return library.has(id) ? shown !== KIND_PARTS[id].parts[0] || unknownSide !== (KIND_NEUTRAL_NAMES[id] ?? library.get(id)) : shown !== null;
});
check(sideKindsWrong.length === 0, `each side-chosen kind is named by its side where a case can hold it (${sideKindsWrong.join(", ") || "all"}; holdable now: ${bySide.filter((id) => library.has(id)).join(", ") || "none"})`);
// 4b. A fit for another story, or for another kind, never names the kind (keyed on both: storyFit.ts storyFitFor).
const otherStory = kindShownName(fileOf(DRONE, read(`${DRONE}: 2`, "A drone crashed into my roof last week and cracked three shingles.")), DRONE);
check(otherStory === (KIND_NEUTRAL_NAMES[DRONE] ?? library.get(DRONE)), `a fit read for another story is not used ("${otherStory}")`);
const WHOLE = "sc-claim-dog-bite-animal-injury";
check(!library.has(WHOLE) || kindShownName(fileOf(WHOLE), WHOLE) === library.get(WHOLE), "a kind kept whole keeps its library name");
check(kindShownName(null, "sc-claim-not-a-kind") === null, "an unknown id has no name");

// 5. The screens read the owner.
const ball = fileOf(DRONE, read(`${DRONE}: 2`));
const reviewWords = reviewLines(ball).find((line) => line.kind === "slot" && line.fact === "claimKind")?.words ?? "";
check(reviewWords === "Damage by a ball or sports equipment", `the review page's kind line shows the part ("${reviewWords}")`);
check(caseFileKindWords(ball) === "Damage by a ball or sports equipment", `the Case file's confirmed kind shows the part ("${caseFileKindWords(ball)}")`);
check(claimKindOf(ball).words === "Damage by a ball or sports equipment", `claimKindOf's words show the part ("${claimKindOf(ball).words}")`);

// 5b. Display only (site owner, 12 Dec 2026; separate review of #771, 13 Dec 2026): the AI is never sent a neutral name.
// claimKindOf's aiWords are what the AI paths read (aiCaseContext.ts, aiContext/kindOfClaim.ts, caseRecord.ts
// caseFactsText): for every kind a case can hold with no part read, the library name, while the screens show the
// neutral name. The part the story names still goes to the AI, as it did before (#750).
const neutralNames = new Set(Object.values(KIND_NEUTRAL_NAMES));
const holdable = Object.keys(KIND_NEUTRAL_NAMES).filter((id) => library.has(id) && !KIND_PARTS[id]?.bySide);
const sentNeutral = holdable.filter((id) => neutralNames.has(claimKindOf(fileOf(id)).aiWords ?? ""));
const shownNeutral = holdable.filter((id) => neutralNames.has(claimKindOf(fileOf(id)).words ?? ""));
check(sentNeutral.length === 0, `no neutral name is sent to the AI (${sentNeutral.join(", ") || "none sent"})`);
check(shownNeutral.length >= holdable.length / 2 && shownNeutral.every((id) => claimKindOf(fileOf(id)).aiWords === library.get(id)), `where a neutral name is shown (${shownNeutral.length} of ${holdable.length} kinds, side not known), the AI is sent the library name`);
check(claimKindOf(ball).aiWords === "Damage by a ball or sports equipment", "the part the story names is still what the AI is sent");
const proposedFile = { ...emptyCaseFile(), area: "small-claims", storyText: STORY, claimKindProposal: { claimTypeId: DRONE, quote: QUOTE } } as unknown as CaseFile;
const proposal = claimKindOf(proposedFile).proposal;
check(!proposal || (proposal.aiWords === library.get(DRONE) && proposal.words !== proposal.aiWords), `a suggested kind is sent to the AI by its library name too (${JSON.stringify(proposal)})`);
// The AI paths read aiWords, never the shown words (a source read: each file names aiWords where it reads the kind).
const AI_PATHS: [string, RegExp, RegExp][] = [
  ["src/lib/case-system/caseFile/aiCaseContext.ts", /held\.aiWords\?\.trim\(\)/, /held\.words\?\.trim\(\)/],
  ["src/lib/case-system/caseFile/aiContext/kindOfClaim.ts", /words: held\.proposal\.aiWords/, /words: held\.(?:proposal\.)?words\b/],
  ["src/lib/case-system/caseRecord.ts", /record\.claimKind\.aiWords/, /const kind = record\.claimKind\?\.state === "answered" \? record\.claimKind\.words/],
];
for (const [file, reads, notReads] of AI_PATHS) {
  const source = fs.readFileSync(path.join(ROOT, file), "utf8");
  check(reads.test(source) && !notReads.test(source), `${file} sends the kind's aiWords, never its shown words`);
}
// Every combined kind a case can hold has a neutral name, or is declared here with why it keeps its library name; a
// declared kind that has gained a name is caught too, so the list is kept true.
const KEEPS_LIBRARY_NAME: Record<string, string> = {
  "sc-claim-hit-and-run-or-uninsured-driver": "the site owner kept its library name (12 Dec 2026)",
};
const noNeutral = Object.keys(KIND_PARTS).filter((id) => library.has(id) && !KIND_PARTS[id].bySide && !(id in KIND_NEUTRAL_NAMES) && !KEEPS_LIBRARY_NAME[id]);
check(noNeutral.length === 0, `every combined kind a case can hold has a neutral name or is declared to keep its library name (${noNeutral.join(", ") || "all"})`);
const staleKeep = Object.keys(KEEPS_LIBRARY_NAME).filter((id) => id in KIND_NEUTRAL_NAMES || !(id in KIND_PARTS));
check(staleKeep.length === 0, `a kind declared to keep its library name has no neutral name (${staleKeep.join(", ") || "all"})`);

// 6. The guard against a new copy of the name is test:kind-of-claim-one-owner (kindShown.ts is its name owner).

// 7. One reader of the part: the story fit. The main reading has no kindPart fact and no combined-kinds list.
const prompts = fs.readFileSync(path.join(ROOT, "src/lib/case-system/understanding/understandCase.ts"), "utf8");
check(!("kindPart" in READ_FACTS) && !/kindPart|COMBINED KINDS/.test(prompts), "the main reading no longer reads the part (no kindPart fact, no combined-kinds list in its prompts)");
check(JSON.stringify(storyFitList(fileOf(DRONE))?.parts) === JSON.stringify(KIND_PARTS[DRONE].parts), "the story fit's list carries the held combined kind's parts");
check(WHOLE ? (storyFitList(fileOf(WHOLE))?.parts.length ?? 0) === 0 : true, "a kind kept whole offers no parts");

// 8. The case page's Overview kind and its case file are one record (the shown file, #748): the kind's name is the part's
// in both, never the library name beside the part.
const casePage = fs.readFileSync(path.join(ROOT, "app/cases/[id]/page.tsx"), "utf8");
// Each prop is read on its own, so the order the props are written in does not matter.
const panel = casePage.match(/<IntelligenceOverviewPanel[\s\S]*?\/>/)?.[0] ?? "";
const kindRecord = panel.match(/claimKind=\{claimKindOf\((\w+)\)\}/)?.[1];
const fileRecord = panel.match(/caseFile=\{(\w+)\}/)?.[1];
check(Boolean(kindRecord) && kindRecord === fileRecord, `the Overview's kind reads the record its case file reads (${kindRecord ?? "no kind"} / ${fileRecord ?? "no file"})`);

console.log(failures ? `\n${failures} failed` : "\nAll passed");
process.exit(failures ? 1 : 0);
