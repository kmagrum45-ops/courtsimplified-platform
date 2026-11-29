/**
 * THE FACT MATRIX, OFFLINE (site owner, 29 Nov 2026, change of method, class (1)): every question the new Small Claims
 * flow can ask, for every Small Claims kind and both sides, put into each state through the ONE writer (caseWrite.ts
 * writeAnswer, on a stand-in for the browser's save) and read back the way the screens read it (caseFile.ts caseFileOf,
 * after a JSON round trip as a reload does). For each, it asserts:
 *   1. held, it is never asked again (missingFacts "questions": the Questions page);
 *   2. answered, the review shows it, with what was typed (flow/reviewLines.ts: the Review step);
 *   3. "I'm not sure", the review shows it as not known with its Change link, never "Not answered yet" and never blank;
 *   4. "I do not know yet" typed in its box is "I'm not sure" (3), not an answer of those words;
 *   5. answered or "I'm not sure", the case page lists it (caseFile/storyLines.ts listedSlotFacts and heldExtraLines:
 *      the case page's "What we have so far"), and after a reload the same.
 * What failure it exists to catch: Chrome on #580, findings A and B and the "Not answered yet" contradiction: an answer
 * typed on the Questions page (the exact words, the facts disagreed with, what is accepted as owed, the contractor told)
 * saved and never shown, and "I do not know yet" shown as "Not answered yet". It counts every failing cell, so a fix is
 * measured by the number going down, never by one example.
 *
 * Costs nothing: no browser, no AI, no network. Run: npm run test:fact-matrix
 */
import { writeAnswer, type CaseWriteRecovery } from "../../app/_components/caseWrite";
import { caseFileOf, type CaseFile } from "../../src/lib/case-system/caseFile/caseFile";
import { missingFacts } from "../../src/lib/case-system/caseFile/missingFacts";
import { heldExtraLines, listedSlotFacts } from "../../src/lib/case-system/caseFile/storyLines";
import { reviewLines } from "../../src/lib/case-system/flow/reviewLines";
import { smallClaimsKinds } from "../../src/lib/case-system/flow/storyStated";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";

type Sections = Record<string, Record<string, unknown>>;
const ID = "00000000-0000-4000-8000-000000000000";
const KIND = "sc-orient-dispute-category";
const NOT_SURE_TYPED = "I do not know yet";
const cp = (sections: Sections): Checkpoint => ({ version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: "Synthetic story." }, ...sections } } as Checkpoint);
function standIn(sections: Sections): CaseWriteRecovery & { sections: Sections } {
  const state = { sections: structuredClone(sections) };
  return Object.assign(state, {
    read: (section: string, key: string) => state.sections[section]?.[key],
    put: (section: string, key: string, value: unknown) => { state.sections = { ...state.sections, [section]: { ...state.sections[section], [key]: structuredClone(value) } }; },
    getReview: () => ({ checkpoint: cp(state.sections) }),
    getSavedMaster: () => null,
  });
}
/** A reload: what was saved, read again from its JSON. */
const reloaded = (sections: Sections): CaseFile => caseFileOf(cp(JSON.parse(JSON.stringify(sections)) as Sections));

const SIDES = {
  suing: { situation: { record: { where: "nothing-filed", court: "small-claims", courtFrom: "choice" } } },
  sued: { situation: { record: { where: "served", papers: "small-claims-7A", receivedOn: "2026-11-10", court: "small-claims", courtFrom: "papers" } } },
} as const;

/** Every question the Questions page asks for this kind and side, with the facts it asks. */
function questionsFor(side: keyof typeof SIDES, kindId: string) {
  const recovery = standIn({ ...SIDES[side], builder: { initialAnswers: {} } });
  writeAnswer(recovery, "builder", "initialAnswers", { [KIND]: kindId });
  return missingFacts(caseFileOf(cp(recovery.sections)), "questions").filter((item) => item.field !== KIND);
}
const sample = (field: string) => {
  const type = QUESTION_BANK.find((question) => question.id === field)?.answerType;
  return type === "date" ? "2026-03-15" : type === "yes-no" ? "Yes" : type === "amount" ? "$2,400" : `Synthetic answer for ${field}`;
};

type Cell = { side: string; kind: string; field: string; facts: string[]; state: string; screen: string; problem: string };
const failing: Cell[] = [];
let cells = 0;
const seen = new Set<string>();
for (const side of Object.keys(SIDES) as (keyof typeof SIDES)[]) {
  for (const kind of smallClaimsKinds()) {
    for (const question of questionsFor(side, kind.id)) {
      // One question once per side: a question many kinds share is the same cell (its kind is the first that asks it).
      const key = `${side}|${question.field}`;
      if (seen.has(key)) continue;
      seen.add(key);
      for (const state of ["answered", "not sure", "typed not sure", "removed"] as const) {
        const recovery = standIn({ ...SIDES[side], builder: { initialAnswers: { [KIND]: kind.id } } });
        const typed = state === "answered" ? sample(question.field) : NOT_SURE_TYPED;
        if (state === "not sure") writeAnswer(recovery, "builder", "initialUnknowns", [question.field]);
        else writeAnswer(recovery, "builder", "initialAnswers", { [KIND]: kind.id, [question.field]: state === "removed" ? sample(question.field) : typed });
        if (state === "removed") writeAnswer(recovery, "builder", "initialAnswers", { [KIND]: kind.id, [question.field]: "" });
        const record = caseFileOf(cp(recovery.sections));
        const cell = (screen: string, problem: string | null) => { cells += 1; if (problem) failing.push({ side, kind: kind.id, field: question.field, facts: question.facts, state, screen, problem }); };
        // 1. Never asked again once held.
        cell("Questions", missingFacts(record, "questions").some((item) => item.field === question.field) ? "asked again" : null);
        if (state === "removed") continue;
        // 2-4. The review.
        const digits = (text: string) => text.replace(/[^0-9A-Za-z]+/g, "").replace(/00$/, "");
        const lines = reviewLines(record).filter((line) => question.facts.includes(line.fact as never) || (line.kind === "extra" && line.fact === question.field));
        const unsure = state !== "answered";
        if (!lines.length) cell("Review", "no line on the review");
        else if (!unsure) cell("Review", lines.some((line) => digits(line.words).includes(digits(typed)) || (line.kind === "slot" && digits(String(line.value ?? "")).includes(digits(typed)))) ? null : `shows "${lines.map((line) => line.words).join(" / ").slice(0, 60)}", not what was typed`);
        else cell("Review", lines.some((line) => line.kind === "slot" && line.notAnswered) ? "shows \"Not answered yet\"" : lines.some((line) => line.words.includes(NOT_SURE_TYPED)) ? "shows the typed words as an answer" : null);
        // 5. The case page, and after a reload.
        for (const [screen, file] of [["Case page", record], ["Case page after a reload", reloaded(recovery.sections)]] as const) {
          const listed = [...listedSlotFacts(file, new Set<string>(), () => true, false).map(String), ...heldExtraLines(file).map((line) => line.fact)];
          cell(screen, listed.some((fact) => question.facts.includes(fact as never) || fact === question.field) ? null : "not on the case page");
        }
      }
    }
  }
}

const byClass = new Map<string, number>();
for (const f of failing) byClass.set(`${f.screen}: ${f.problem.replace(/".*"/, "\"…\"")} (${f.state})`, (byClass.get(`${f.screen}: ${f.problem.replace(/".*"/, "\"…\"")} (${f.state})`) ?? 0) + 1);
console.log(`Fact matrix: ${seen.size} questions (by side), ${cells} cells, ${failing.length} failing.`);
for (const [what, n] of [...byClass].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  ${what}`);
for (const f of failing.slice(0, 12)) console.log(`  e.g. ${f.side} ${f.field} [${f.facts.join(",")}] ${f.state} -> ${f.screen}: ${f.problem}`);
if (failing.length) { console.log(`\n${failing.length} cell(s) failed.`); process.exit(1); }
console.log("\nThe fact matrix: every cell passed.");
