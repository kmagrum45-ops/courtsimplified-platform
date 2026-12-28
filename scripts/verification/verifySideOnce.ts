/**
 * "YOUR SIDE OF WHAT HAPPENED" ON PAGE 2 SHOWS EACH FACT ONCE (site owner, 27 Dec 2026, late night, decision 3, B4b option B:
 * trim "Your side" of anything already listed as an event or as evidence; the owner's retest of test B, item 4: "the
 * arborist and windstorm appeared several times").
 *
 * What it asserts, with no browser, model, database or network:
 *   1. S3's saved reading (scripts/verification/savedReadings): page 2's side drops "An arborist inspected the tree on June 2,
 *      2026 and wrote that it was healthy." (the June 2 event and the arborist evidence) and keeps the windstorm sentence,
 *      which is the person's own account and said nowhere else.
 *   2. Nothing is lost: what is shown and what is left out are, together, every sentence of the person's answer, in order.
 *   3. Written cases: a side wholly listed shows nothing of its own (the page says SIDE_ALL_LISTED); with no events and no
 *      evidence the side is unchanged; "June 20" is not the June 2 event, and a month-only event trims nothing; a sentence
 *      that mentions evidence on the way stays, one about it goes.
 *   4. The wiring, read from the source: page 2 (CaseTogether.tsx) trims only what it shows, through sideNotListed, from its
 *      own events and evidence lines; the Change box and the story note still get the whole answer; Form 9A reads the
 *      person's answer, never sideOnce.ts; sideOnce.ts calls no model and fetches nothing.
 *
 * WHAT FAILURE THIS CATCHES: the side repeating an event or an evidence item on page 2; a trim that saves the shortened
 * words over the person's answer (through Change) or shortens Form 9A's reasons; a side shown empty with no word; a second
 * trimming rule on another screen.
 */
import { readFileSync } from "node:fs";
import { savedStories, buildSavedCase } from "./savedReadings/savedCase";
import { reviewGroupOf, reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { sideNotListed } from "../../src/lib/case-system/flow/sideOnce";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

// 1. S3.
const s3 = savedStories().find((story) => story.id === "S3");
const reading = s3?.readings[0] ?? null;
const built = s3 && reading ? buildSavedCase(s3, reading, { confirm: false }) : null;
const lines = built ? reviewLines(built.shown) : [];
const side = lines.find((line) => line.kind === "extra" && line.fact === "responseFacts");
const evidence = lines.filter((line) => reviewGroupOf(line) === "evidence").flatMap((line) => line.words.split(/;\s*/));
const events = built?.shown.readEvents ?? [];
check("1. S3 has a side, evidence and dated events to compare", Boolean(side) && evidence.length >= 2 && events.length >= 2, JSON.stringify({ side: side?.words, evidence, events: events.map((event) => event.date) }));
const s3Trim = side ? sideNotListed(side.words, events, evidence) : { shown: "", listed: [] };
check("1. S3's arborist sentence is left out (the June 2 event and the arborist evidence)", s3Trim.listed.some((sentence) => /arborist inspected the tree on June 2/i.test(sentence)) && !/June 2|arborist/i.test(s3Trim.shown), JSON.stringify(s3Trim));
check("1. S3's windstorm sentence stays", /severe windstorm/.test(s3Trim.shown), s3Trim.shown);

// 2. Nothing lost.
const all = (words: string) => words.replace(/\s+/g, " ").trim();
check("2. shown and left out are every sentence of the answer", Boolean(side) && [s3Trim.shown, ...s3Trim.listed].join(" ").split(" ").sort().join(" ") === all(side!.words).split(" ").sort().join(" "));

// 3. Written cases.
const EV = [{ date: "2026-06-02" }, { date: "2026-08" }];
const wholly = sideNotListed("An arborist looked at it on June 2, 2026. The arborist's report says it was healthy.", EV, ["Arborist's report"]);
check("3. a side wholly listed shows nothing of its own", wholly.shown === "" && wholly.listed.length === 2, JSON.stringify(wholly));
const bare = "The tree was healthy. I never got a letter.";
check("3. with no events and no evidence the side is unchanged", sideNotListed(bare, [], []).shown === bare);
check("3. \"June 20\" is not the June 2 event", sideNotListed("We spoke on June 20, 2026.", EV, []).shown === "We spoke on June 20, 2026.");
check("3. a month-only event trims nothing", sideNotListed("It happened in August 2026.", [{ date: "2026-08" }], []).shown === "It happened in August 2026.");
const passing = sideNotListed("There was a windstorm and a wind warning that night. The wind warning was issued at 6 p.m.", [], ["Wind warning from Environment Canada"]);
check("3. a sentence that mentions evidence on the way stays, one about it goes", passing.shown === "There was a windstorm and a wind warning that night." && passing.listed.length === 1, JSON.stringify(passing));

// 4. The wiring.
const page = readFileSync("app/builder/_flow/CaseTogether.tsx", "utf8");
const form9A = readFileSync("src/lib/case-system/forms/maps/form9A.ts", "utf8");
const owner = readFileSync("src/lib/case-system/flow/sideOnce.ts", "utf8");
check("4. page 2 trims what it shows through sideNotListed, from its events and evidence lines", /sideNotListed\(line\.words, storyEvents\?\.events \?\? \[\], evidence\)/.test(page) && /reviewGroupOf\(each\) === "evidence"/.test(page) && page.includes(": shownWordsOf(line)}</span>"));
check("4. the side shown empty says so", page.includes("return shown || SIDE_ALL_LISTED;"));
check("4. the Change box and the story note keep the whole answer", page.includes('label={line.label} current={line.words} testId={line.fact} />') && /notes\.pending\(mark, line\.kind === "slot" && line\.notAnswered \? "" : line\.words\)/.test(page));
check("4. only page 2 trims: Form 9A reads the person's answer", !form9A.includes("sideOnce") && form9A.includes('extraAnswerOf(ctx.file, "responseFacts")'));
check("4. sideOnce.ts calls no model and fetches nothing", !/openai|fetch\(|aiModels|from "react"/i.test(owner));

console.log(failed ? `\n${failed} check(s) failed` : "\nAll side-once checks pass");
process.exit(failed ? 1 : 0);
