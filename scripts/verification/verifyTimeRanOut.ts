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
 * Failure it exists to catch: the #465 re-test, where Small Claims, civil and
 * family next-step pages said "time to defend/answer still running" right
 * beside "That date has already passed".
 *
 * Run: npm run test:time-ran-out
 */
import { readFileSync } from "node:fs";
import { ALL_STAGES, findStage } from "../../src/lib/case-system/stage-map/stageMap";
import { NOT_COVERED, stageAfterTimeRanOut } from "../../app/builder/_components/StageAnswerPanel";
import { timeRanOutFacts, timeRanOutLine } from "../../src/lib/case-system/stage-map/timeRanOut";
import type { CaseDates } from "../../src/lib/case-system/deadlines/deadlineEvents";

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
check("the next-step card's \"Where you are\" line is the time-ran-out line when there is one, else the step's title", card.includes("stageAfterTimeRanOut(stepId, main.deadlines, today)") && card.includes("Where you are: {timeRanOutWords ?? ranOut.title}") && card.includes("Where you are: {timeRanOutWords ?? summary.title}"));

// THE LINE ITSELF (site owner, 4 Dec 2026, item 3): the plain fact and the date it was counted from, nothing more. Every
// link in the map, every went-wrong step it leads to. Procedure from the map, the date from the engine.
const COUNTED = /^the \d+ \w+ to [a-z ]+ have passed \(counted from [A-Z][a-z]+ \d{1,2}, \d{4}, the day you were served\)$/;
const NO_DATE = /^more than \d+ \w+ have passed since you were served$/;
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
  check(`${stage.id}: once passed, the line is the fact and the day counted from: "${line}"`, COUNTED.test(line) && line.includes(`the ${deadline.length.count} ${deadline.length.unit} to ${link.toDo} have passed`) && line.includes("November 2, 2026"), line);
  check(`${stage.id}: while the time runs, no line (the step's title stays)`, timeRanOutLine(running, passedNever) === null);
  check(`${stage.id}: with the day served not known, a running step has no line (nothing is counted)`, timeRanOutLine(timeRanOutFacts(stage.id, {}), passedAlways) === null);
  if (!link.stage) continue;
  const reached = timeRanOutFacts(link.stage, {});
  const noDate = timeRanOutLine(reached, passedAlways) ?? "";
  check(`${link.stage}: at the went-wrong step with no day served, "${noDate}" (no date, nothing counted)`, reached?.kind === "reached" && NO_DATE.test(noDate) && noDate.includes(`more than ${deadline.length.count} ${deadline.length.unit}`), noDate);
  const reachedDated = timeRanOutLine(timeRanOutFacts(link.stage, served), passedAlways) ?? "";
  check(`${link.stage}: at the went-wrong step with the day served, the counted line with its date`, COUNTED.test(reachedDated), reachedDated);
  check(`${link.stage}: at the went-wrong step, when the engine's own count has not passed, no line (the title stays)`, timeRanOutLine(timeRanOutFacts(link.stage, served), passedNever) === null);
}
check("a step with no time running out has no line", timeRanOutFacts("defendant:defence-filed", { "served-with-claim": "2026-11-02" } as CaseDates) === null);
// Never a counted line without its date: the only two shapes the line can take.
const everyLine = linked.flatMap((stage) => [stage.id, stage.whenTimeRunsOut!.stage].filter((id): id is string => Boolean(id))).flatMap((id) => [{}, { "served-with-claim": "2026-11-02", "served-with-statement-of-claim": "2026-11-02", "served-with-application": "2026-11-02" }].map((dates) => timeRanOutLine(timeRanOutFacts(id, dates as CaseDates), passedAlways))).filter((line): line is string => line !== null);
check("every line is one of the two shapes: counted with its date, or \"more than … since you were served\"", everyLine.length > 0 && everyLine.every((line) => COUNTED.test(line) || NO_DATE.test(line)), everyLine.filter((line) => !COUNTED.test(line) && !NO_DATE.test(line)).join(" | "));
check("the route gives the card the facts", readFileSync("app/api/case/stage-answer/route.ts", "utf8").includes("timeRanOut: timeRanOutFacts(stageId, dates),"));

if (failures) { console.log(`${failures} check(s) failed.`); process.exit(1); }
console.log("PASS time ran out: a running-time step's title agrees with its counted deadline, in all three areas");
