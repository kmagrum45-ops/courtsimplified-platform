/**
 * A step whose time is "still running" is never shown beside a counted date that has passed.
 *
 * What it checks: each stage with whenTimeRunsOut links one of its OWN deadlines
 * to a stage that exists, is a went-wrong stage, and that the map's own
 * distinguishedFrom already tells apart from it (both ways) by whether the time
 * has run out -- so the link adds no procedure the map does not already state.
 * stageAfterTimeRanOut (the next-step card) gives that stage only once the
 * counted deadline has passed: not while it is running, not with no date, not
 * for a stage with no link. Every "running" stage title in the map has a link;
 * where the map has no stage for after the time ran out (stage: null), the card
 * says that step is not covered yet instead of claiming time is running.
 *
 * The line itself (site owner, 4 Dec 2026, item 3 and decision 2): once passed, the fact and the day counted from; not
 * passed, the two dates ("you were served on ... The N days end on ..."); at a went-wrong step with no day served, "more
 * than N days". Never a line that disagrees with the engine's own count, and never silently left out where there is a
 * date to give.
 *
 * Once the day has passed (owner's live test B, 27 Dec 2026, item 4): the next-step card says first "The N days to ... ended
 * on <weekday, date>." (the map's count and words, the engine's day), then the link's quoted rules (stillPossible), each a
 * citation of its own; the running step's "Where things stand" is left out of the full answer; at the step the time leads
 * to, the running step's deadline stays on the Overview, the Timeline and the Case file (stepLimits); and the AI is given
 * each counted deadline with its day and whether it has passed. And (R23, R97, 30 Dec 2026) the step reached still asks the
 * date that counts that deadline, so "Count my deadline" stays, and its working shows open, without a press. Live case B said "already passed" beside "have not run out",
 * and listed no deadline after "Open this step".
 *
 * Failure it exists to catch: the #465 re-test, where Small Claims, civil and
 * family next-step pages said "time to defend/answer still running" right
 * beside "That date has already passed".
 *
 * Run: npm run test:time-ran-out
 */
import { readdirSync, readFileSync } from "node:fs";
import { ALL_STAGES, findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { NOT_COVERED, stageAfterTimeRanOut } from "../../app/builder/_components/StageAnswerPanel";
import { passedOn, stepWordsWithoutDates, timeEndedLine, timeRanOutLine } from "../../src/lib/case-system/stage-map/timeRanOut";
import { stageLineWords, timeRanOutFacts } from "../../src/lib/case-system/caseFile/stepDeadlines";
import * as CITATIONS from "../../src/lib/case-system/stage-map/citations";
import { caseDeadlineFacts, caseDeadlinesShown, caseTimelineDeadlines, stepCountWorking } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { dateQuestionsForStep } from "../../src/lib/case-system/casePosition";
import { caseFactsText, readCaseRecord } from "../../src/lib/case-system/caseRecord";
import type { CaseDates } from "../../src/lib/case-system/deadlines/deadlineEvents";
import { formatForPerson } from "../../src/lib/case-system/dates";
import { fileStageLine } from "../../src/lib/case-system/caseFile/stepDeadlines";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

const linked = ALL_STAGES.filter((stage) => stage.whenTimeRunsOut);
check("the three running-time stages are linked (Small Claims, civil, family)", ["defendant:served-defence-period-running", "civil:defendant:served-defence-period-running", "family:respondent:served-time-to-answer-running"].every((id) => linked.some((stage) => stage.id === id)));
for (const stage of linked) {
  const link = stage.whenTimeRunsOut!;
  check(`${stage.id}: the linked deadline is one of its own`, stage.deadlines.some((deadline) => deadline.id === link.deadline), link.deadline);
  if (link.stage === null) continue; // not covered yet: nothing to check against
  const target = findStage(link.stage);
  check(`${stage.id}: the linked stage exists and is a went-wrong stage`, Boolean(target?.wentWrong), link.stage);
  check(`${stage.id}: the map already tells the two apart by whether the time has run out`,
    stage.distinguishedFrom.some((entry) => entry.stage === link.stage && /run out/.test(entry.by)) &&
      Boolean(target?.distinguishedFrom.some((entry) => entry.stage === stage.id)));
}
const unlinked = ALL_STAGES.filter((stage) => /still running|time to defend running/i.test(stage.title) && !stage.whenTimeRunsOut).map((stage) => stage.id);
check("every stage titled as time still running has a link", unlinked.length === 0, unlinked.join(", "));

const today = "2026-10-21";
for (const stage of linked) {
  const id = stage.whenTimeRunsOut!.deadline;
  const at = (date: string) => stageAfterTimeRanOut(stage.id, [{ id, date, statement: "x" }], today);
  const after = stage.whenTimeRunsOut!.stage;
  check(`${stage.id}: a passed counted date gives ${after ? `"${findStage(after)?.title}"` : "not covered yet"}`, after ? at("2026-09-01")?.id === after : at("2026-09-01") === NOT_COVERED);
  check(`${stage.id}: a date still to come keeps the running stage`, at("2026-12-01") === null);
  check(`${stage.id}: no counted date keeps the running stage`, stageAfterTimeRanOut(stage.id, [{ id, date: "", statement: "" }], today) === null && stageAfterTimeRanOut(stage.id, [], today) === null);
}
check("a stage with no link never switches", stageAfterTimeRanOut("defendant:defence-filed", [{ id: "deadline:defence-20-days", date: "2026-01-01", statement: "x" }], today) === null);

const card = readFileSync("app/builder/_components/StageAnswerPanel.tsx", "utf8");
check("the next-step card's \"Where you are\" line is the time-ran-out line when there is one, else the step's title", card.includes("stageAfterTimeRanOut(stepId, main.deadlines, today)") && card.includes("{timeRanOutWords ?? ranOut.title}") && card.includes("{timeRanOutWords ?? summary.title}") && card.includes("Where you are: "));

// THE LINE ITSELF (site owner, 4 Dec 2026, item 3): the plain fact and the date it was counted from, nothing more. Every
// link in the map, every went-wrong step it leads to. Procedure from the map, the date from the engine.
// A screen line: each day with its weekday, "Monday, November 2, 2026" (C2, site owner 16 Dec: screens show the weekday).
const COUNTED = /^the \d+ \w+ to [a-z ]+ have passed \(counted from [A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}, the day you were served\)$/;
const NO_DATE = /^more than \d+ \w+ have passed since you were served$/;
const DATES = /^you were served on [A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}\. The \d+ \w+ end on [A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}\.$/;
const passedAlways = () => true;
const passedNever = () => false;
const STOP = new Set(["a", "an", "the", "to", "of"]);
for (const stage of linked) {
  const link = stage.whenTimeRunsOut!;
  const deadline = stage.deadlines.find((item) => item.id === link.deadline)!;
  // What the time was for is in the deadline rule's own words: every word of it is in the rule's quote.
  const quote = deadline.rule.quote.toLowerCase();
  const missing = link.toDo.split(/\s+/).filter((word) => !STOP.has(word) && !quote.includes(word.toLowerCase()));
  check(`${stage.id}: "${link.toDo}" is in ${deadline.rule.pinpoint}'s own words`, missing.length === 0, `not in the quote: ${missing.join(", ")}`);
  const served = { [deadline.countFromEvent as string]: "2026-11-02" } as CaseDates;
  const running = timeRanOutFacts(stage.id, served);
  check(`${stage.id}: the facts are the map's count and the engine's date`, running?.kind === "running" && running.count === deadline.length.count && running.unit === deadline.length.unit && running.from === "2026-11-02" && Boolean(running.date), JSON.stringify(running));
  const line = timeRanOutLine(running, passedAlways) ?? "";
  check(`${stage.id}: once passed, the line is the fact and the day counted from: "${line}"`, COUNTED.test(line) && line.includes(`the ${deadline.length.count} ${deadline.length.unit} to ${link.toDo} have passed`) && line.includes("Monday, November 2, 2026"), line);
  const runningDates = timeRanOutLine(running, passedNever) ?? "";
  check(`${stage.id}: while the time runs, the two dates, the engine's own: "${runningDates}"`, DATES.test(runningDates) && runningDates.includes(`served on ${formatForPerson(running!.from!)}.`) && runningDates.endsWith(`end on ${formatForPerson(running!.date!)}.`) && runningDates.includes(`The ${deadline.length.count} ${deadline.length.unit} end`), runningDates);
  check(`${stage.id}: with the day served not known, a running step has no line (nothing is counted)`, timeRanOutLine(timeRanOutFacts(stage.id, {}), passedAlways) === null);
  if (!link.stage) continue;
  const reached = timeRanOutFacts(link.stage, {});
  const noDate = timeRanOutLine(reached, passedAlways) ?? "";
  check(`${link.stage}: at the went-wrong step with no day served, "${noDate}" (no date, nothing counted)`, reached?.kind === "reached" && NO_DATE.test(noDate) && noDate.includes(`more than ${deadline.length.count} ${deadline.length.unit}`), noDate);
  const reachedDated = timeRanOutLine(timeRanOutFacts(link.stage, served), passedAlways) ?? "";
  check(`${link.stage}: at the went-wrong step with the day served, the counted line with its date`, COUNTED.test(reachedDated), reachedDated);
  const reachedNotPassed = timeRanOutLine(timeRanOutFacts(link.stage, served), passedNever) ?? "";
  check(`${link.stage}: at the went-wrong step, when the engine's own count has not passed, the two dates (decision 2), never "have passed": "${reachedNotPassed}"`, DATES.test(reachedNotPassed) && !/passed/.test(reachedNotPassed), reachedNotPassed);
}
check("a step with no time running out has no line", timeRanOutFacts("defendant:defence-filed", { "served-with-claim": "2026-11-02" } as CaseDates) === null);
// Never a counted line without its date: the only two shapes the line can take.
const everyLine = linked.flatMap((stage) => [stage.id, stage.whenTimeRunsOut!.stage].filter((id): id is string => Boolean(id))).flatMap((id) => [{}, { "served-with-claim": "2026-11-02", "served-with-statement-of-claim": "2026-11-02", "served-with-application": "2026-11-02" }].map((dates) => timeRanOutLine(timeRanOutFacts(id, dates as CaseDates), passedAlways))).filter((line): line is string => line !== null);
check("every line is one of the three shapes: counted with its date, the two dates, or \"more than … since you were served\"", everyLine.length > 0 && everyLine.every((line) => COUNTED.test(line) || DATES.test(line) || NO_DATE.test(line)), everyLine.filter((line) => !COUNTED.test(line) && !DATES.test(line) && !NO_DATE.test(line)).join(" | "));
// Never disagrees with the dates, never silently dropped (decision 2): at every linked step and every step it leads to,
// with the day served known, whatever the engine says about the last day: a line, and it says "have passed" exactly
// when the engine's count has passed. With the day served not known, a went-wrong step still has its line.
const allDates = { "served-with-claim": "2026-11-02", "served-with-statement-of-claim": "2026-11-02", "served-with-application": "2026-11-02" } as CaseDates;
type Passed = (date: string) => boolean;
const linesAt = (line: (facts: ReturnType<typeof timeRanOutFacts>, passed: Passed) => string | null) => {
  const disagree: string[] = [];
  const dropped: string[] = [];
  for (const id of linked.flatMap((stage) => [stage.id, stage.whenTimeRunsOut!.stage].filter((each): each is string => Boolean(each)))) {
    const facts = timeRanOutFacts(id, allDates);
    for (const passed of [passedAlways, passedNever] as Passed[]) {
      const said = line(facts, passed);
      if (said === null) dropped.push(`${id} (${passed === passedAlways ? "passed" : "not passed"})`);
      else if (/have passed/.test(said) !== passed(facts?.date ?? "")) disagree.push(`${id}: "${said}"`);
    }
    const unknown = timeRanOutFacts(id, {});
    if (unknown?.kind === "reached" && line(unknown, passedAlways) === null) dropped.push(`${id} (no day served)`);
  }
  return { disagree, dropped };
};
const now = linesAt(timeRanOutLine);
check("no line disagrees with the engine's count (\"have passed\" exactly when it has)", now.disagree.length === 0, now.disagree.join(" | "));
check("no line is silently left out where there is a date to give, or at a went-wrong step", now.dropped.length === 0, now.dropped.join(" | "));
// The two checks can fail: the old rule (no line when the count has not passed) and a line that always says "passed" are caught.
const oldRule = linesAt((facts, passed) => (facts?.from && facts.date && !passed(facts.date) ? null : timeRanOutLine(facts, passed)));
const alwaysPassed = linesAt((facts) => timeRanOutLine(facts, passedAlways));
check("the checks catch the old rule (left out) and a line that always says passed (disagrees)", oldRule.dropped.length > 0 && alwaysPassed.disagree.length > 0);
// EVERY PAGE (decision 2, 4 Dec 2026): the case page, the printable case file, the dashboard, the overview and the timeline
// say where the case is through stageLineWords, counted from the same days as the page's deadlines (stepDeadlines.ts
// caseDateAnswers). Story 17's case page said "time to defend still running" beside "served November 2, 2026".
const sc = "defendant:served-defence-period-running";
const servedNov2 = { "served-with-claim": "2026-11-02" } as CaseDates;
check("stageLineWords: on December 4, served November 2, the counted line, starting with a capital", /^The 20 days to serve and file a defence have passed \(counted from Monday, November 2, 2026, the day you were served\)$/.test(stageLineWords(sc, servedNov2, "2026-12-04") ?? ""), stageLineWords(sc, servedNov2, "2026-12-04") ?? "null");
check("stageLineWords: on November 10, the two dates", /^You were served on Monday, November 2, 2026\. The 20 days end on [A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, 2026\.$/.test(stageLineWords(sc, servedNov2, "2026-11-10") ?? ""), stageLineWords(sc, servedNov2, "2026-11-10") ?? "null");
check("stageLineWords: no day served at a running step: null (the page shows the step's title)", stageLineWords(sc, {}, "2026-12-04") === null);
check("passedOn: the last day itself is not passed; the day after it is", passedOn("2026-11-23")("2026-11-23") === false && passedOn("2026-11-24")("2026-11-23") === true);
const wired: Array<[string, RegExp]> = [
  // The case page's step line, in its one lines function (caseFile/caseFilePanelLines.ts, moved out of the panel 28 Dec 2026).
  ["src/lib/case-system/caseFile/caseFilePanelLines.ts", /if \(fact === "stage"\) return stageLine\?\.\(slot\.value\) \?\? findStage/],
  ["src/lib/case-system/caseStep.ts", /caseStageLine\(masterResult, courtPath, step, today\) \?\? title/],
  ["app/cases/[id]/timeline/page.tsx", /caseStageLine\(caseRecord\.master_result, courtPath, stepId\) \?\? findStage\(stepId\)\?\.title/],
  // The case page draws its facts through CaseFactsPanel (shared with the Forms tab since #682), which wires the one line.
  ["app/cases/[id]/page.tsx", /<CaseFactsPanel \/>/],
  ["app/cases/_components/CaseFactsPanel.tsx", /stageLine=\{\(id\) => caseStageLine\(master, courtPath, id\)\}/],
  ["app/cases/[id]/layout.tsx", /stageLine=\{\(stepId\) => caseStageLine\(caseRecord\.master_result, caseRecord\.court_path, stepId\)\}/],
  ["app/builder/_components/StageAnswerPanel.tsx", /timeRanOutLine\(summary\.timeRanOut \?\? null, passedOn\(today\)\)/],
];
for (const [file, wiring] of wired) check(`${file} says where the case is through the one line`, wiring.test(readFileSync(file, "utf8")));
// The top line on page 1 and page 2 (SituationLine) counts the step from the case file it holds, with the step page's dates:
// one count with the case header (stepDeadlines.ts fileStageLine and caseStageLine share countedStageLine; story 26, 8 Dec
// 2026, page 1 said "They are suing me back — ..." beside "The 20 days end on December 10, 2026" on every other page).
{
  // The step page saves the day under its question id (deadlineEvents.ts "served-with-claim".questionId).
  const answers = { "sc-date-claim-served": "2026-11-02" };
  // A saved case holds the step page's dates at master_result.position.dateAnswers (casePosition.ts readCasePosition).
  const counted = fileStageLine(sc, null, { position: { dateAnswers: answers } }, "small-claims", "2026-11-10");
  check("fileStageLine counts the step from the step page's dates as stageLineWords does", Boolean(counted) && counted === stageLineWords(sc, servedNov2, "2026-11-10"), counted ?? "null");
  check("a time-stating step with no day held: no count (the top line keeps the step's words)", fileStageLine(sc, null, {}, "small-claims", "2026-11-10") === null);
  check("caseStageLine and fileStageLine share the one count", /return countedStageLine\(stepId, caseDateAnswers\(master, courtPath\), today\)/.test(readFileSync("src/lib/case-system/caseFile/stepDeadlines.ts", "utf8")) && /return countedStageLine\(stepId, fileDateAnswers\(file, dateAnswers\), today\)/.test(readFileSync("src/lib/case-system/caseFile/stepDeadlines.ts", "utf8")));
  check("the top line says the counted step where the days are to hand, else the step's words", /fileStageLine\(line\.stepId, file, savedMaster, situation\.court\) \?\? line\.step/.test(readFileSync("app/_components/SituationQuestions.tsx", "utf8")));
  const callers = readFileSync("app/_components/IntakeRecovery.tsx", "utf8").match(/<SituationLine [^>]*>/g) ?? [];
  check(`every top line the intake draws is given the case file and the step page's dates (${callers.length})`, callers.length > 0 && callers.every((tag) => /file=\{file\} savedMaster=\{recovery\?\.getSavedMaster\(\)\}/.test(tag)), callers.filter((tag) => !/file=\{file\}/.test(tag)).join(" | "));
}
// A step's title shown on a page goes through the line first. The only bare titles left are the confirmedStep objects,
// which match a sentence to a step and are not shown as where the case is.
const appFiles: string[] = [];
const walk = (dir: string) => { for (const entry of readdirSync(dir, { withFileTypes: true })) { const full = `${dir}/${entry.name}`; if (entry.isDirectory()) walk(full); else if (/\.tsx?$/.test(entry.name)) appFiles.push(full); } };
// app/ AND src/: the first version read app/ only and missed situation.ts, whose step title reaches the Civil and Family
// intake "Case stage" box and the review list (places list of #649, rows 18 to 20).
walk("app");
walk("src");
/**
 * Found and NOT fixed, each with why (shrink-only: an entry that no longer matches fails as stale, so fixing one means
 * deleting its line). situation.ts reads the start answers, which hold the day the papers arrived, not the case's counted
 * days; the owner decides how it is fixed (PR 649 places list, rows 18 to 20, in git history).
 */
// situation.ts was here until 5 Dec 2026: fixed by option (a), stepWordsWithoutDates (fix/start-stage-question).
const KNOWN_NOT_FIXED: Record<string, string> = {};
// The start answers' words (Civil and Family intake "Case stage" box, the review list) for EVERY step on the map: never a
// title that states a time, since those answers have no counted days. A time-stating step reads as the person's question.
// Plain "running", "over" and "passed" too: the dates places list (5 Dec 2026) found titles such as "Served, defence
// period running" that the first pattern missed.
const timeWords = /\b(?:running|missed|expired|ran out|run out|has passed|have passed|may have passed|time is up|days are up)\b/i;
/**
 * Steps whose words state a time and are NOT yet tied to the case's dates, each with why (shrink-only: a fixed one is
 * deleted; a stale one fails). Found 5 Dec 2026 by this check; listed in docs/status/places/not-fixed.md for the owner.
 * - The three time-missed steps the map links (reached): the person's own question says it ("I missed the 20 days").
 * - Five steps whose title states a counted time with no time-ran-out link: nothing checks them against dates anywhere.
 * - Three steps the person reports as having happened (a missed trial or conference): nothing is counted, no date to
 *   disagree with.
 */
const TIME_WORDS_NOT_FIXED: Record<string, string> = {
  "defendant:defence-period-expired-not-yet-noted": "reached step: the person's question says \"I missed the 20 days\"",
  "civil:defendant:defence-period-expired-not-noted": "reached step: the person's question says \"I missed the time\"",
  "family:respondent:answer-time-missed": "reached step: the person's question says \"I missed the deadline\"",
  "plaintiff:defence-period-expired-no-defence": "counted time in the title, no link to the dates",
  "family:applicant:no-answer-filed": "counted time in the title, no link to the dates",
  "plaintiff:six-month-service-window-expired": "counted time in the title, no link to the dates",
  "family:both:motion-to-change-response-time-missed": "counted time in the title, no link to the dates",
  "before-filing:limitation-period-may-have-passed": "a limitation period in the title (\"may have expired\"), no link to the dates",
  "both:missed-settlement-conference": "an event the person reports; nothing is counted",
  "both:missed-trial": "an event the person reports; nothing is counted",
  "family:both:missed-or-unconfirmed-conference": "an event the person reports; nothing is counted",
  // Found by the dates places list (5 Dec 2026): "running" or "passed" in the title, nothing tied to the dates.
  "plaintiff:served-awaiting-defence": "\"defence period running\" in the title, no link to the dates (the side that served)",
  "civil:plaintiff:served-awaiting-defence": "\"time for defence running\" in the title, no link to the dates (the side that served)",
  "family:applicant:served-waiting-for-answer": "\"answer period running\" in the title, no link to the dates (the side that served)",
  "family:both:responding-to-a-motion": "\"response time running\" in the title, no link to the dates",
  "civil:before-filing:limitation-period-may-have-passed": "a limitation period in the title (\"may have passed\"), no link to the dates",
};
const startWordsClaimingTime = ALL_STAGES.filter((stage) => timeWords.test(stepWordsWithoutDates(stage.id) ?? "")).map((stage) => stage.id);
const undeclared = startWordsClaimingTime.filter((id) => !(id in TIME_WORDS_NOT_FIXED));
check("the start answers' words for a step never state a time, unless the step is declared not fixed with why (every step on the map)", undeclared.length === 0, undeclared.join(", "));
const staleTimeWords = Object.keys(TIME_WORDS_NOT_FIXED).filter((id) => !startWordsClaimingTime.includes(id));
check("every declared time-words step still states a time (a fixed one is deleted from the list)", staleTimeWords.length === 0, staleTimeWords.join(", "));
check("no linked running step is said by its title in the start answers", linked.every((stage) => stepWordsWithoutDates(stage.id) === stage.userQuestion && !timeWords.test(stage.userQuestion)));
const linkedStage = linked[0];
check(`a time-stating step reads as the person's own question: "${stepWordsWithoutDates(linkedStage.id)}"`, stepWordsWithoutDates(linkedStage.id) === linkedStage.userQuestion && stepWordsWithoutDates(linkedStage.whenTimeRunsOut!.stage!) === findStage(linkedStage.whenTimeRunsOut!.stage!)!.userQuestion);
check("a step whose title states no time keeps its title", ALL_STAGES.filter((stage) => !timeRanOutFacts(stage.id, {})).every((stage) => stepWordsWithoutDates(stage.id) === stage.title));
check("the start answers name the step through stepWordsWithoutDates", /out\.stepTitle = stepWordsWithoutDates\(step\)/.test(readFileSync("src/lib/case-system/situation/situation.ts", "utf8")));
// A title read on one line and passed through the line on the next (caseStep.ts caseStageWords) goes through it too.
const bareTitles = appFiles.flatMap((file) => { const lines = readFileSync(file, "utf8").split("\n"); return lines.map((line, index) => ({ file, line: `${line}\n${lines[index + 1] ?? ""}`, at: index + 1 })); })
  .filter(({ line }) => /findStage\([^)]*\)[?!]?\.title/.test(line.split("\n")[0]) && !/stageLineWords\(|caseStageLine\(|stageLine\?\.\(|title: findStage\([^)]*\)!\.title, chosen/.test(line))
  .filter(({ line }) => !/^\s*(?:\/\/|\*)/.test(line));
const declared = new Set(Object.keys(KNOWN_NOT_FIXED));
const newBare = bareTitles.filter(({ file }) => !declared.has(file)).map(({ file, at }) => `${file}:${at}`);
check("no page shows a step's title as where the case is without the time-ran-out line (or is declared not fixed, with why)", newBare.length === 0, newBare.join(", "));
const stale = [...declared].filter((file) => !bareTitles.some((bare) => bare.file === file));
check("every declared not-fixed place still has a bare title (fixed ones are deleted from the list)", stale.length === 0, stale.join(", "));
// ITEM 4 (owner's live test B, 27 Dec 2026). Every link, at the running step and the step it leads to.
const ENDED = /^The \d+ \w+ to [a-z ]+ ended on [A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}, \d{4}\.$/;
const citationValues = new Set(Object.values(CITATIONS).filter((value) => typeof value === "object" && value !== null && "quote" in value));
for (const stage of linked) {
  const link = stage.whenTimeRunsOut!;
  const deadline = stage.deadlines.find((item) => item.id === link.deadline)!;
  const served = { [deadline.countFromEvent as string]: "2026-11-02" } as CaseDates;
  for (const id of [stage.id, link.stage].filter((each): each is string => Boolean(each))) {
    const facts = timeRanOutFacts(id, served);
    const ended = timeEndedLine(facts, passedAlways) ?? "";
    check(`${id}: once the day has passed, the card's first sentence is the map's count and words with the engine's day: "${ended}"`, ENDED.test(ended) && ended.includes(`The ${deadline.length.count} ${deadline.length.unit} to ${link.toDo} ended on ${formatForPerson(facts!.date!)}.`), ended);
    check(`${id}: while the time runs, no "ended" sentence`, timeEndedLine(facts, passedNever) === null);
    check(`${id}: with the day served not known, no "ended" sentence (no day is given that was not counted)`, timeEndedLine(timeRanOutFacts(id, {}), passedAlways) === null);
    check(`${id}: what can still be done is the link's own quoted rules, each a citation the stage-map suite reads back from its source`, (facts?.stillPossible ?? []).every((rule) => citationValues.has(rule)) && (facts?.stillPossible ?? []).length === (link.stillPossible ?? []).length);
  }
  if (!link.stage) continue;
  // After "Open this step", "Count my deadline" stays (R23, a REPEAT; R97; Lane B's regression of 30 Dec 2026, S3: the section
  // was gone): the step reached asks the date the running step's deadline is counted from, as the running step does. Every link.
  const askedAt = (id: string) => dateQuestionsForStep(id).filter((question) => question.sets.includes(deadline.what)).map((question) => question.id);
  check(`${link.stage}: after "Open this step" the card still asks the date that counts "${deadline.what}" (Count my deadline stays)`, askedAt(stage.id).length > 0 && JSON.stringify(askedAt(link.stage)) === JSON.stringify(askedAt(stage.id)), JSON.stringify({ running: askedAt(stage.id), reached: askedAt(link.stage) }));
  // After "Open this step": the step reached lists the running step's deadline, on the same day, on every page (the three lists).
  const master = { position: { stepId: link.stage, dateAnswers: { [String(deadline.countFromEvent === "served-with-claim" ? "sc-date-claim-served" : "")]: "2026-11-02" } } };
  const court = stage.id.startsWith("civil:") ? "civil" : stage.id.startsWith("family:") ? "family" : "small-claims";
  if (court !== "small-claims") continue;
  const atRunning = caseDeadlinesShown(master, court, stage.id, "2026-12-27").find((entry) => entry.id === deadline.id);
  const atReached = caseDeadlinesShown(master, court, link.stage, "2026-12-27").find((entry) => entry.id === deadline.id);
  check(`${link.stage}: after "Open this step" the Overview and the Case file still list ${deadline.id}, on the same day, passed`, Boolean(atRunning && atReached && atReached.date === atRunning.date && atReached.passed), JSON.stringify({ atRunning, atReached }));
  check(`${link.stage}: so does the Timeline`, caseTimelineDeadlines(master, court, link.stage, "2026-12-27").computed.some((entry) => entry.deadlineId === deadline.id && entry.date === atRunning?.date));
  const working = stepCountWorking(link.stage, null, master.position.dateAnswers);
  check(`${link.stage}: Count my deadline's working names that deadline's last day there`, working.some((line) => line.lastDay?.date === atRunning?.date), JSON.stringify(working));
  const told = caseFactsText(readCaseRecord(master, court), { deadlines: (id) => caseDeadlineFacts(master, court, id, "2026-12-27") });
  check(`${link.stage}: the AI is given the counted day and that it has passed`, Boolean(atRunning) && told.includes(`${formatForPerson(atRunning!.date)} (this day has passed)`), told);
}
check("the Small Claims defence link quotes what can still be done (the guide on a late defence, r. 11.05 (1))", (findStage("defendant:served-defence-period-running")?.whenTimeRunsOut?.stillPossible ?? []).map((rule) => rule.pinpoint).join(" + ") === "Checklist: Replying to a claim + r. 11.05 (1)");
check("the card says the ended line first and the full answer leaves out \"Where things stand\" once the time has ended", card.includes("timeEndedLine(summary.timeRanOut ?? null, passedOn(today))") && card.indexOf("data-testid=\"next-step-time-ended\"") < card.indexOf("data-testid=\"next-step-time-ran-out\"") && card.includes("withoutWhereThingsStand={Boolean(stageAfterTimeRanOut(stageId, result.nextStep.deadlines))}"));
check("both AI routes give the counted deadlines", ["app/api/assistant/law/route.ts", "app/api/case/strategy/route.ts"].every((file) => readFileSync(file, "utf8").includes("deadlines: (id) => caseDeadlineFacts(master, owned.court_path ?? null, id)")));
check("the route gives the card the facts", readFileSync("app/api/case/stage-answer/route.ts", "utf8").includes("timeRanOut: timeRanOutFacts(stageId, dates),"));
// R23 (a REPEAT: 25 Dec item 9, 27 Dec items 6 and 7): "Count my deadline" shows its working open, without a press, whenever the
// case's dates give a count (Lane B's regression of 30 Dec 2026, T5: closed until pressed). Only while counting is it hidden.
// Since the site owner's order of 31 Dec 2026 ("one owner builds the deadline and its 'counted from' line, and every page shows
// that one"): the working is drawn with each counted deadline on the card, from the one builder, never behind a press or a save.
check("Count my deadline's working shows without a press (never only after one): each counted deadline on the card carries its line",
  // The lines come from the one builder's list, held in a name of its own or read straight (R80, 1 Jan 2027: the same list
  // also gives "Your last day is ..."), never from a press or a save.
  ((): boolean => { const held = card.match(/const (\w+) = stepDeadlinesWithLines\(stageId, file, dateAnswers/)?.[1]; return new RegExp(`const lines = Object\\.fromEntries\\((?:stepDeadlinesWithLines\\(stageId, file, dateAnswers${held ? `|${held}\\.` : ""})`).test(card); })() && /found=\{deadline\.id \? lines\[deadline\.id\] : null\}/.test(card) && !/dateStatus[^\n]*lines\[/.test(card));
check("the count and the date questions read the one list of a step's deadlines (deadlinesAtStep)", /const all = deadlinesAtStep\(stepId\);/.test(readFileSync("src/lib/case-system/caseFile/stepDeadlines.ts", "utf8")) && /const deadlines = deadlinesAtStep\(stepId\);/.test(readFileSync("src/lib/case-system/casePosition.ts", "utf8")) && !/whenTimeRunsOut/.test(readFileSync("src/lib/case-system/caseFile/stepDeadlines.ts", "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")));

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS time ran out: a running-time step's title agrees with its counted deadline, in all three areas");
