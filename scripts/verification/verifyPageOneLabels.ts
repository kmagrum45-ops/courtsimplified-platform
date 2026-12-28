/**
 * EVERY PAGE-1 QUESTION HAS A LABEL, AND NO LABEL IS EVER AN INTERNAL NAME (site owner, 28 Dec 2026, item 1: "Labels
 * approved: 'Start date written in the agreement' and 'Your letter said you were cancelling'. Remove the raw-id fallback
 * (if a label is ever missing, show the question's own words, never an internal name) and add the check that every page-1
 * question has a label."), checked without a browser.
 *
 * What it checks:
 *   1. Every page-1 question (FLOW_QUESTIONS) gets a label from the one owner, flowAnswerLabel (flowAnswers.ts): not empty,
 *      not any fact or question id, never shaped like one (camelCase, or "sc-…").
 *   2. A record with every page-1 question answered "not known": each line flowAnswerLines gives (page 2, the case page and
 *      the Case file all read it) carries such a label.
 *   3. The two approved labels, word for word, on their facts.
 *   4. A fact with no approved label shows its question's own words (asserted with a synthetic fact id that will never get
 *      a label, so authoring labels never breaks this check).
 *   5. One owner: FLOW_ANSWER_LABELS is read only by flowAnswerLabel, and page 1's "still to answer" note calls it.
 * What failure it exists to catch: "letterCancelled — Not known yet" and "startDateWritten — Not known yet" on page 2, seen
 * live by Lane B on L-1 (TL-1-09, TL-1-10), because a missing label fell back to the fact's internal id.
 */
import fs from "node:fs";
import path from "node:path";
import { emptyCaseFile, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { flowAnswerLabel, flowAnswerLines } from "../../src/lib/case-system/caseFile/flowAnswers";
import { FLOW_QUESTIONS } from "../../src/lib/case-system/caseFile/missingFacts";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";

let failures = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
  if (!ok) failures += 1;
};

const ids = new Set<string>(FLOW_QUESTIONS.flatMap(({ fact, question }) => [fact, question]));
const internal = (label: string) => !label.trim() || ids.has(label.trim()) || /^[a-z]+[A-Z][A-Za-z]*$/.test(label.trim()) || /^sc-[a-z-]+$/.test(label.trim());

// 1. Every page-1 question has a label from the one owner.
const bad = FLOW_QUESTIONS.filter(({ fact, question }) => internal(flowAnswerLabel(fact, question)));
check(bad.length === 0, `every page-1 question (${FLOW_QUESTIONS.length}) has a label${bad.length ? `; none for: ${bad.map((each) => each.question).join(", ")}` : ""}`);

// 2. The lines page 2, the case page and the Case file draw, with every question answered "not known".
const record: CaseFile = { ...emptyCaseFile(), unknownQuestions: FLOW_QUESTIONS.map(({ question }) => question) } as CaseFile;
const lines = flowAnswerLines(record);
const badLines = lines.filter((line) => internal(line.label));
check(lines.length > 0, `a record with every page-1 question unknown shows lines (${lines.length})`);
check(badLines.length === 0, `no shown line's label is an internal name${badLines.length ? `; got: ${badLines.map((line) => line.label).join(", ")}` : ""}`);

// 3. The two approved labels.
const labelOfFact = (fact: string) => {
  const entry = FLOW_QUESTIONS.find((each) => each.fact === fact);
  return entry ? flowAnswerLabel(entry.fact, entry.question) : "(no page-1 question)";
};
check(labelOfFact("startDateWritten") === "Start date written in the agreement", `startDateWritten: "${labelOfFact("startDateWritten")}"`);
check(labelOfFact("letterCancelled") === "Your letter said you were cancelling", `letterCancelled: "${labelOfFact("letterCancelled")}"`);
const shown = (fact: string) => lines.find((line) => line.fact === FLOW_QUESTIONS.find((each) => each.fact === fact)?.question)?.label;
check(shown("startDateWritten") === "Start date written in the agreement" && shown("letterCancelled") === "Your letter said you were cancelling", "the approved labels are the ones the lines show");

// 4. No approved label: the question's own words.
const someQuestion = FLOW_QUESTIONS[0].question;
const words = QUESTION_BANK.find((each) => each.id === someQuestion)?.text ?? "";
check(Boolean(words) && flowAnswerLabel("synthFactNeverLabelled", someQuestion) === (flowAnswerLabel(undefined, someQuestion) || words), "an unlabelled fact falls back to its question's label or own words, never its id");
check(flowAnswerLabel("synthFactNeverLabelled", "synth-question-never-written") === "", "an id with no label and no question gives no words, never the id");

// 5. One owner.
const root = path.resolve(__dirname, "../..");
const readers: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== "node_modules" && !entry.name.startsWith(".")) walk(full); continue; }
    if (!/\.(ts|tsx)$/.test(entry.name)) continue;
    if (fs.readFileSync(full, "utf8").includes("FLOW_ANSWER_LABELS[")) readers.push(path.relative(root, full).replace(/\\/g, "/"));
  }
};
walk(path.join(root, "app"));
walk(path.join(root, "src"));
check(readers.length === 1 && readers[0] === "src/lib/case-system/caseFile/flowAnswers.ts", `FLOW_ANSWER_LABELS is read only by flowAnswerLabel (readers: ${readers.join(", ") || "none"})`);
check(fs.readFileSync(path.join(root, "app/builder/_flow/CaseQuestions.tsx"), "utf8").includes("flowAnswerLabel("), "page 1's still-to-answer note calls flowAnswerLabel");

console.log(failures ? `\n${failures} check(s) failed` : "\nAll page-one label checks pass");
process.exit(failures ? 1 : 0);
