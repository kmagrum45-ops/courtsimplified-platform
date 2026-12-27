/**
 * PAGE 2 IS THE FACTS TO CONFIRM AND ONE BUTTON; THE REST LIVES ON THE OVERVIEW (site owner, fix list of 22 Dec 2026, items 2
 * and 3: "Page 2 too long: move the next-step card to the Overview now ... Page 2 = facts to confirm + one button"; "page 2
 * confirms, then ONLY the Overview holds them"; the owner's answers of 22 Dec 2026).
 *
 * What it checks, with no network, no database and no AI:
 *   1. Page 2 of the Small Claims flow (app/builder/page.tsx, the `scV2Results` section) draws only its heading and "What we
 *      have": no next-step card (StageAnswerPanel), no deadlines list, no checklist or law (ResultsBlocks), no forms, no
 *      evidence list.
 *   2. The checklist, the law for the case and the evidence (ResultsBlocks, EvidenceOftenGathered) are drawn by the Overview
 *      (app/cases/[id]/page.tsx) and by no other file; they read the saved case the Overview gives them, never page 2's flow
 *      record, and save through POST /api/cases/facts, never the intake's writer.
 *   3. A checklist answer has one writer (evidence/elementAnswers.ts withElementAnswer): the request's `answers` are taken
 *      only when well formed; each of the three answers is saved in the case file's element map through the route's save
 *      (caseFile/factSave.ts saveFactWrites, with a stand-in database) and reads back as pressed; links in the same request
 *      are applied too; the rest of the flow section is kept.
 *   4. The exact day of a date held to the month is asked in its own fact line on page 2 (site owner, 21 Dec 2026, decision
 *      1), by the one rule (caseFile.ts dayNotGiven, the same rule slotText shows "(day not given yet)" by), declined once
 *      by the fact (offerChoice.ts exactDayKey); the words are askCopy.ts's.
 *   5. Once nothing waits for "Yes" and no day is asked, page 2's list folds to "Confirmed" and one filled button, "Go to
 *      your next step", with the link to "Your case details".
 *
 * WHAT FAILURE THIS CATCHES: a block put back on page 2 (a fourth copy of the case's details, or the next-step card twice);
 * a second way of saving a checklist answer; an Overview checklist that saves where page 2 or the Overview does not read;
 * the exact day asked nowhere once the card left page 2, or asked by a second rule.
 */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { readElementAnswers, withElementAnswer, flowWithElementAnswers } from "../../src/lib/case-system/evidence/elementAnswers";
import { saveFactWrites } from "../../src/lib/case-system/caseFile/factSave";
import { caseFileOfMaster } from "../../src/lib/case-system/caseFile/caseFileOfMaster";
import { dayNotGiven, slotText, type Slot } from "../../src/lib/case-system/caseFile/caseFile";
import { EXACT_DAY_ASK, HELD_ROUGH_DATE, HELD_ROUGH_DATE_LINE } from "../../src/lib/case-system/copy/askCopy";

let failed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) console.log(`PASS  ${name}`);
  else { failed++; console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`); }
}

// 1. Page 2's section.
const builder = readFileSync("app/builder/page.tsx", "utf8");
const start = builder.indexOf("{scV2Results ? (");
const end = start < 0 ? -1 : builder.indexOf(") : null}", start);
const pageTwo = start < 0 || end < 0 ? "" : builder.slice(start, end);
const drawn = [...new Set([...pageTwo.matchAll(/<([A-Z][A-Za-z0-9]*)/g)].map((found) => found[1]))].sort();
check("1. page 2's section is found", pageTwo.length > 0);
check("1. page 2 draws only its heading and \"What we have\"", JSON.stringify(drawn) === JSON.stringify(["TogetherHeading", "WhatWeHave"]), `drawn: ${drawn.join(", ")}`);
// A property, against a block that will never be on page 2: the reader above would see it.
const synthetic = `{scV2Results ? (<section><TogetherHeading /><WhatWeHave /><SyntheticNeverOnPageTwo /></section>) : null}`;
check("1. (self-test) a block added to page 2 is seen", [...synthetic.matchAll(/<([A-Z][A-Za-z0-9]*)/g)].some((found) => found[1] === "SyntheticNeverOnPageTwo"));

// 2. The Overview draws the moved blocks; nothing else does.
const importers = execFileSync("git", ["grep", "-l", "-E", "from \"[^\"]*_flow/ResultsBlocks\"", "--", "app", "src"], { encoding: "utf8" }).split("\n").filter(Boolean).sort();
check("2. only the Overview draws the checklist, the law and the evidence", JSON.stringify(importers) === JSON.stringify(["app/cases/[id]/page.tsx"]), `importers: ${importers.join(", ")}`);
const blocks = readFileSync("app/builder/_flow/ResultsBlocks.tsx", "utf8");
check("2. the blocks read the saved case they are given, never page 2's flow record or the intake's writer", !/useFlowRecord|writeAnswer|useIntakeRecovery/.test(blocks) && /record: CaseFile \| null/.test(blocks));
check("2. a checklist answer and a document's links are sent to POST /api/cases/facts", /fetch\("\/api\/cases\/facts"/.test(blocks) && /answers: \[\{ elementId: line\.elementId, elementName: line\.name, answer: value \}\]/.test(blocks) && /links: \[\{ elementId: line\.elementId/.test(blocks));
const overview = readFileSync("app/cases/[id]/page.tsx", "utf8");
check("2. the Overview draws them under the next-step card, with the case it reads", /<ResultsBlocks record=\{shownFile\} caseId=\{caseId\}/.test(overview) && /<EvidenceOftenGathered record=\{shownFile\}/.test(overview) && overview.indexOf("<ResultsBlocks") > overview.indexOf("<StageAnswerPanel"));
const route = readFileSync("app/api/cases/facts/route.ts", "utf8");
check("2. the route reads the answers and passes them to the save", /readElementAnswers\(body\)/.test(route) && /saveFactWrites\([^;]*\banswered\.answers\b/.test(route));

// 3. The one writer, through the route's save.
check("3. no answers: none", JSON.stringify(readElementAnswers({})) === JSON.stringify({ ok: true, answers: [] }));
for (const [why, body] of [
  ["not an array", { answers: "have" }],
  ["an empty id", { answers: [{ elementId: " ", elementName: "The agreement", answer: "have" }] }],
  ["no name", { answers: [{ elementId: "el-1", elementName: "", answer: "have" }] }],
  ["an answer that is not one of the three", { answers: [{ elementId: "el-1", elementName: "The agreement", answer: "maybe" }] }],
  ["too many", { answers: Array.from({ length: 61 }, (_, i) => ({ elementId: `el-${i}`, elementName: "x", answer: "have" })) }],
] as const) check(`3. refused: ${why}`, readElementAnswers(body as Record<string, unknown>).ok === false);
const readBack = (map: Record<string, { state?: string; unsure?: boolean }>, id: string) => (map[id]?.state === "provided" ? "have" : map[id]?.state === "cannot-provide" ? (map[id]?.unsure === true ? "unsure" : "dont") : null);
for (const answer of ["have", "dont", "unsure"] as const) {
  const map = withElementAnswer({}, { elementId: "el-1", elementName: "The agreement", answer });
  check(`3. "${answer}" is held as pressed`, readBack(map as never, "el-1") === answer, JSON.stringify(map));
}
const changed = withElementAnswer(withElementAnswer({}, { elementId: "el-1", elementName: "The agreement", answer: "unsure" }), { elementId: "el-1", elementName: "The agreement", answer: "have" });
check("3. a later answer replaces an earlier one", readBack(changed as never, "el-1") === "have", JSON.stringify(changed));
const kept = flowWithElementAnswers({ storyFit: { kind: "k" }, elementStates: { "el-2": { state: "provided", name: "Other" } } }, [{ elementId: "el-1", elementName: "The agreement", answer: "dont" }]);
check("3. the rest of the flow section and every other item are kept", JSON.stringify(kept.storyFit) === JSON.stringify({ kind: "k" }) && readBack(kept.elementStates as never, "el-2") === "have" && readBack(kept.elementStates as never, "el-1") === "dont");

async function throughTheSave() {
  const CASE_ID = "11111111-1111-4111-8111-111111111111";
  const REV = "22222222-2222-4222-8222-222222222222";
  const DOC = "33333333-3333-4333-8333-333333333333";
  type Row = { master_result: Record<string, unknown>; updated_at: string };
  const db = { row: { master_result: { intakeCheckpoint: { version: 1, flowId: CASE_ID, courtPath: "small-claims", revision: REV, sections: { story: { text: "Synthetic story." }, flow: { elementStates: {} } } } }, updated_at: "t1" } as Row };
  const chain = (kind: "select" | "update", values?: Record<string, unknown>) => {
    const filters: Record<string, string> = {};
    const self = {
      eq(column: string, value: string) { filters[column] = value; return self; },
      async maybeSingle() { return { data: { master_result: db.row.master_result, updated_at: db.row.updated_at }, error: null }; },
      async select() {
        if (kind !== "update" || filters.updated_at !== db.row.updated_at) return { data: [], error: null };
        db.row = { master_result: values!.master_result as Record<string, unknown>, updated_at: `${db.row.updated_at}+` };
        return { data: [{ id: CASE_ID }], error: null };
      },
    };
    return self;
  };
  const client = { from: () => ({ select: () => chain("select"), update: (values: Record<string, unknown>) => chain("update", values) }) };
  const ids = { caseId: CASE_ID, userId: "u1", court: "small-claims" as const };
  const one = await saveFactWrites(client as never, ids, [], undefined, [], undefined, [], [{ elementId: "el-1", elementName: "The agreement", answer: "unsure" }]);
  const states = () => (caseFileOfMaster(db.row.master_result, "small-claims").elementStates ?? {}) as Record<string, { state?: string; unsure?: boolean; documentIds?: string[] }>;
  check("3. an answer sent with no fact writes is saved and reads back from the saved case as pressed", one.ok && readBack(states(), "el-1") === "unsure", JSON.stringify({ one, states: states() }));
  const two = await saveFactWrites(client as never, ids, [], undefined, [], undefined, [{ elementId: "el-2", elementName: "The amount", documentIds: [DOC] }], [{ elementId: "el-1", elementName: "The agreement", answer: "have" }]);
  check("3. links and an answer in one request are both saved", two.ok && readBack(states(), "el-1") === "have" && states()["el-2"]?.documentIds?.[0] === DOC, JSON.stringify(states()));
}

// 4. The exact day, in the fact line, by the one rule.
const slots: Slot[] = [
  { state: "unsure", value: "March 2026" } as Slot,
  { state: "unsure", value: "last summer" } as Slot,
  { state: "unsure", value: "" } as Slot,
  { state: "unsure" } as Slot,
  { state: "answered", value: "2026-03-14" } as Slot,
  { state: "answered", value: "I don't know" } as Slot,
  { state: "answered", value: "Yes" } as Slot,
];
for (const slot of slots) check(`4. dayNotGiven agrees with what slotText shows: ${JSON.stringify(slot)}`, dayNotGiven(slot) === slotText(slot, (iso) => iso).endsWith("(day not given yet)"));
const together = readFileSync("app/builder/_flow/CaseTogether.tsx", "utf8");
check("4. page 2's fact line asks the exact day by the one rule, declined once by the fact", /dayNotGiven\(record!\[fact\]\)/.test(together) && /exactDayKey\(fact\)/.test(together) && /data-testid="flow-review-exact-day"/.test(together) && /openLabel=\{ADD_EXACT_DATE\}/.test(together) && /DONT_KNOW_EXACT_DAY/.test(together));
check("4. the ask alone is the same words the builder's step box asks (HELD_ROUGH_DATE = HELD_ROUGH_DATE_LINE + EXACT_DAY_ASK)", HELD_ROUGH_DATE === `${HELD_ROUGH_DATE_LINE} ${EXACT_DAY_ASK}`);
check("4. the words are askCopy.ts's", /import \{ ADD_EXACT_DATE, DONT_KNOW_EXACT_DAY, EXACT_DAY_ASK \} from "..\/..\/..\/src\/lib\/case-system\/copy\/askCopy"/.test(together));

// 5. The fold.
const foldAt = together.indexOf("if (folded) return (");
const fold = foldAt < 0 ? "" : together.slice(foldAt, together.indexOf("  return (", foldAt + 10));
check("5. page 2 folds only when nothing waits for Yes and no day is asked", /const folded = Boolean\(record\) && confirmedOnce && !waiting && !daysAsked/.test(together));
// "Confirmed" and the next button are one block (the owner's retest of test B, 27 Dec 2026, item 10: before the fold, "Confirmed"
// showed with no button), drawn by the fold and by the confirmation just made; the fold draws that block or the same words itself.
const nextAt = together.indexOf("const confirmedNext = (");
const nextBlock = nextAt < 0 ? "" : together.slice(nextAt, together.indexOf("\n  );", nextAt));
const shownFolded = /\{confirmedNext\}/.test(fold) ? nextBlock : fold;
check("5. folded: \"Confirmed\", one filled button \"Go to your next step\", and the link to \"Your case details\"", /STORY_CONFIRMED/.test(shownFolded) && (shownFolded.match(/bg-\[#2f7d67\]/g) ?? []).length === 1 && /\{GO_TO_NEXT_STEP\}/.test(shownFolded) && /\{CASE_DETAILS_LINK\}/.test(shownFolded) && /CASE_DETAILS_ANCHOR/.test(shownFolded));
check("5. just confirmed, before the fold: the same block, \"Confirmed\" with its button (item 10)", !nextBlock || /storyConfirmedNow \? <div ref=\{\(element\) => \{ confirmedRef\.current = element; \}\} className="mt-3">\{confirmedNext\}<\/div>/.test(together));

void throughTheSave().then(() => {
  console.log(failed ? `${failed} check(s) failed.` : "All page-two checks passed.");
  process.exit(failed ? 1 : 0);
});
