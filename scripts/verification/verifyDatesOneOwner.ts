/**
 * DATES: ONE "TODAY" AND ONE "HAS IT PASSED?" (site owner's order, 5 Dec 2026; places list docs/status/places/fix-dates-one-owner.md).
 *
 * What it checks, as properties:
 *  1. Nothing in app/ or src/ takes "today" as the UTC day (`new Date().toISOString().slice(0, 10)`): after 8 pm in Toronto the UTC day
 *     is already tomorrow, so a page would show a day that is not Ontario's. The one owner is todayInOntario (case-system/dates.ts).
 *     A file that formats or keys by a UTC day for a reason other than "today" is declared below, with why. The list may only shrink.
 *  2. Nothing outside the owners compares a counted day with today by its own `date < today`: the one test is limitPassedState
 *     (content-library/nextStepPractical.ts), which knows a statutory day that falls on a closed day runs on. Declared list, shrink-only.
 *  3. The counted deadlines the case page lists carry `passed` from that one test: a day before today is passed, the day itself is
 *     not, and a statutory day falling on a weekend is not passed until the next open day has gone.
 *
 * It exists to catch: a page that says a date is coming when it has gone (or the reverse) because it asked the clock or compared
 * the days itself instead of asking the owner.
 */
import fs from "node:fs";
import path from "node:path";
import { countedStepDeadlines } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { limitPassedState } from "../../src/lib/content-library/nextStepPractical";
import { todayInOntario } from "../../src/lib/case-system/dates";
import { DEADLINE_EVENTS } from "../../src/lib/case-system/deadlines/deadlineEvents";
import { factsOfQuestion } from "../../src/lib/case-system/caseFile/factsOfQuestion";
import { SERVED_DATE_QUESTION } from "../../src/lib/case-system/situation/situation";
import { SLOT_FACTS } from "../../src/lib/case-system/caseFile/slotFacts";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : detail ? ` -- ${detail}` : ""}`);
};

const ROOT = path.resolve(__dirname, "../..");
const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
};
walk(path.join(ROOT, "app"));
walk(path.join(ROOT, "src"));
const rel = (file: string) => path.relative(ROOT, file).split(path.sep).join("/");

/** A UTC day taken for a reason other than "today": each says why. May only shrink. */
const UTC_DAY_DECLARED: Record<string, string> = {
  "src/lib/canlii/canliiCore.ts": "the daily request cap's key, a counter not shown to a person",
  "src/lib/security/aiRateLimit.ts": "the daily rate limit's key, a counter not shown to a person",
  "src/lib/case-system/deadlines/holidays.ts": "the holiday table: formats a computed date as an ISO day, not today",
};
const UTC_TODAY = /new Date\((?:[^()]|\([^()]*\))*\)\.toISOString\(\)\.slice\(0, 10\)/;
const utcToday = files.filter((file) => UTC_TODAY.test(fs.readFileSync(file, "utf8"))).map(rel);
const undeclared = utcToday.filter((file) => !(file in UTC_DAY_DECLARED));
check("no page takes today as the UTC day (todayInOntario is the one today)", undeclared.length === 0, undeclared.join(", "));
const stale = Object.keys(UTC_DAY_DECLARED).filter((file) => !utcToday.includes(file));
check("every declared UTC-day file still takes a UTC day (the list only shrinks)", stale.length === 0, stale.join(", "));

/** Files that compare a counted day with today themselves. Each says why it is not limitPassedState. May only shrink. */
const OWN_PASSED_DECLARED: Record<string, string> = {
  "src/lib/case-system/stage-map/timeRanOut.ts": "passedOn: every whenTimeRunsOut deadline is a court rule's count, never a statutory one (its comment)",
  "src/lib/content-library/nextStepPractical.ts": "the owner (limitPassedState) and a plain 'is the last day still ahead' filter at the card's start",
  "app/cases/[id]/timeline/page.tsx": "'Coming up' marks an entry after today; it does not say a deadline passed",
  "src/lib/content-library/computedDeadline.ts": "a comment naming the card's test",
};
const OWN_PASSED = /\b(?:date|day|deadline|limit\.date)\s*(?:<|>|<=|>=)\s*today\b/;
const compares = files.filter((file) => OWN_PASSED.test(fs.readFileSync(file, "utf8"))).map(rel);
const undeclaredCompare = compares.filter((file) => !(file in OWN_PASSED_DECLARED));
check("no page compares a counted day with today itself (limitPassedState is the one test)", undeclaredCompare.length === 0, undeclaredCompare.join(", "));
const staleCompare = Object.keys(OWN_PASSED_DECLARED).filter((file) => !compares.includes(file));
check("every declared own comparison still exists (the list only shrinks)", staleCompare.length === 0, staleCompare.join(", "));

// The behaviour: the case page's counted deadlines carry the one test's answer.
const served = { "sc-date-claim-served": "2026-11-02" };
const stepId = "defendant:served-defence-period-running";
const counted = countedStepDeadlines(stepId, served, "2026-12-04");
if (!counted.length) {
  check(`the step ${stepId} counts a deadline from the day served`, false, "nothing counted: the step or its date question is not what this check assumes");
} else {
  const first = counted[0];
  check("a counted day before today is marked passed", countedStepDeadlines(stepId, served, "9999-01-01").every((entry) => entry.passed));
  check("a counted day long after today is not marked passed", countedStepDeadlines(stepId, served, "2000-01-01").every((entry) => !entry.passed));
  check("the last day itself is not passed", countedStepDeadlines(stepId, served, first.date)[0].passed === false);
}
check("a statutory day on a Saturday is not passed on the Sunday after it", limitPassedState({ date: "2026-12-05", statutory: true }, "2026-12-06").passed === false);
check("todayInOntario is an ISO day", /^\d{4}-\d{2}-\d{2}$/.test(todayInOntario()));

// 4. ONE FACT PER DAY ASKED (dates job, 7 Dec 2026; story 26: the day the defendant's claim was served was asked on page 2 under a question that named no
// fact, so the day already given on page 1 was asked again). Every date question the deadline engine asks, and every question a start answer's papers
// fill (SERVED_DATE_QUESTION), asks a fact of its own that the case file can hold: a question that maps to no fact is an OWN-WAY place (it is asked
// without the record knowing). The count printed is counted from the code, not a list; the served-day questions must be zero.
{
  const dateQuestions = [...new Set([...Object.values(DEADLINE_EVENTS).flatMap((event) => ((event as { questionId?: string }).questionId ? [(event as { questionId?: string }).questionId as string] : [])), ...Object.values(SERVED_DATE_QUESTION)])];
  const ownWay = dateQuestions.filter((id) => { const facts = factsOfQuestion(id); return facts.length === 0 || facts.every((fact) => fact === id); });
  const servedOwn = Object.values(SERVED_DATE_QUESTION).filter((id) => ownWay.includes(id));
  console.log(`OWN-WAY PLACES: ${servedOwn.length} of ${Object.values(SERVED_DATE_QUESTION).length} (served-day questions a start answer fills that name no fact: ${servedOwn.join(", ") || "none"}); date questions with no fact of their own, each asked on the step page only: ${ownWay.length} of ${dateQuestions.length}`);
  const servedOwnWay = Object.values(SERVED_DATE_QUESTION).filter((id) => ownWay.includes(id));
  check("every question a start answer's papers fill asks a fact the case file holds", servedOwnWay.length === 0, servedOwnWay.join(", "));
  check("the day the defendant's claim was served is its own slot, apart from the day the plaintiff's claim was served", (SLOT_FACTS as readonly string[]).includes("defendantsClaimServedDate") && factsOfQuestion("sc-date-defendants-claim-served").includes("defendantsClaimServedDate" as never) && !factsOfQuestion("sc-date-defendants-claim-served").includes("servedDate" as never));
  check("no test alias counts two facts as one (COUNTED_AS_ONE_FACT is gone)", !fs.readFileSync(path.join(ROOT, "tests/browser/harness/askOnce.ts"), "utf8").includes("COUNTED_AS_ONE_FACT"));
}

if (failed) {
  console.error(`\n${failed} check(s) failed.`);
  process.exit(1);
}
console.log("\ntest:dates-one-owner OK");
