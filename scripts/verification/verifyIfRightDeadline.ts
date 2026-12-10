/**
 * "IF <DATE> IS RIGHT, YOUR DEADLINE IS <DEADLINE>" (site owner, 9 Dec 2026, decision 1 after #715; stepDeadlines.ts
 * ifRightDeadline, flowCopy.ts IF_STORY_DATE_RIGHT).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. story 26 (the plaintiff served with the defendant's claim on November 20, 2026, a day the story writes outright, not
 *      yet confirmed): at the step "plaintiff:served-with-defendants-claim" the sentence's deadline is December 10, 2026,
 *      counted from November 20, 2026, and the words say "If November 20, 2026 is right, your deadline is December 10, 2026";
 *      the same with the day held in words ("November 20, 2026", as the record held it on the judge run of #715);
 *   2. the distance in the owner's words: "N days", "tomorrow", "today"; a day gone by says it has passed;
 *   3. the conditional deadline is never the deadline itself: the confirmed count (caseDeadlines' countedStepDeadlines over
 *      withCaseFileDates) still gives none while the day waits;
 *   4. a day the reading worked out ("the day before") gives no sentence: it waits with no deadline until confirmed;
 *   5. once the person confirms the day (no mark) there is no conditional sentence: the deadline is the real one;
 *   6. PROPERTY: for any outright day, the sentence's deadline is the one the confirmed count gives once that same day is
 *      confirmed (one count, never a second): checked over a spread of days;
 *   7. PROPERTY over every step of the map in every court, each deadline's date question held outright (a slot's day or a
 *      page 1 answer with no slot): the distance agrees with "passed", never "(-1 days)" (a statutory counted day gone by whose
 *      time may still run to the next open day gives no sentence);
 *   8. PROPERTY over the same: the sentence's deadline is the one confirming that day counts.
 *
 * WHAT FAILURE THIS CATCHES: a page that says no deadline at all for a day the story writes outright (the owner's decision),
 * one that counts the unconfirmed day as the real deadline, one that gives a deadline from a worked-out day, or a sentence
 * whose date differs from what confirming the day would count.
 *
 * Run: npm run test:if-right-deadline
 */
import { caseFileOf, withCaseFileDates } from "../../src/lib/case-system/caseFile/caseFile";
import { countedStepDeadlines, ifRightDeadline } from "../../src/lib/case-system/caseFile/stepDeadlines";
import { fullDayIn } from "../../src/lib/case-system/casePosition";
import { formatForCourt } from "../../src/lib/case-system/dates";
import { IF_STORY_DATE_RIGHT, IF_STORY_DATE_WHEN } from "../../src/lib/case-system/copy/flowCopy";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { ALL_STAGES, pathwayOf } from "../../src/lib/case-system/stage-map/stageMap";
import { DEADLINE_EVENTS } from "../../src/lib/case-system/deadlines/deadlineEvents";

let failed = 0;
function check(name: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
}

const STEP = "plaintiff:served-with-defendants-claim";
const SERVED_Q = "sc-date-defendants-claim-served";
const QUOTE = "They served me with their own claim on November 20, 2026.";
const at = (builder: Record<string, unknown>): Checkpoint => ({ version: 1, flowId: "00000000-0000-4000-8000-000000000726", courtPath: "small-claims", revision: "r26", sections: { story: { text: `I sued my contractor. ${QUOTE}` }, situation: { started: "me" }, builder } } as unknown as Checkpoint);
const fileOf = (value: string, mark: Record<string, unknown> | null) => caseFileOf(at({ initialAnswers: { [SERVED_Q]: value }, ...(mark ? { storyHeld: { [SERVED_Q]: { value, quote: QUOTE, ...mark } } } : {}) }));
const words = (found: NonNullable<ReturnType<typeof ifRightDeadline>>) => IF_STORY_DATE_RIGHT(formatForCourt(found.day), formatForCourt(found.deadline), IF_STORY_DATE_WHEN(found.daysAway), found.passed);
const confirmedCount = (file: ReturnType<typeof fileOf>, today: string) => countedStepDeadlines(STEP, withCaseFileDates({}, file, fullDayIn), today);

// 1. Story 26.
for (const value of ["2026-11-20", "November 20, 2026"]) {
  const file = fileOf(value, {});
  const found = ifRightDeadline(STEP, file, {}, "2026-11-25");
  check(`1. story 26 (held as "${value}"): the deadline is December 10, 2026, counted from November 20, 2026`, found?.deadline === "2026-12-10" && found.day === "2026-11-20", JSON.stringify(found));
  check(`1. story 26 (held as "${value}"): the words`, Boolean(found) && words(found!).startsWith("If November 20, 2026 is right, your deadline is December 10, 2026 ("), found ? words(found) : "none");
  // 3. Never the deadline itself while it waits.
  check(`3. story 26 (held as "${value}"): the confirmed count gives no deadline while the day waits`, confirmedCount(file, "2026-11-25").length === 0, JSON.stringify(confirmedCount(file, "2026-11-25")));
}

// 2. The distance.
{
  const file = fileOf("2026-11-20", {});
  const say = (today: string) => { const found = ifRightDeadline(STEP, file, {}, today); return found ? words(found) : "none"; };
  check("2. fifteen days before: \"(15 days)\"", say("2026-11-25").endsWith("(15 days)."), say("2026-11-25"));
  check("2. the day before: \"(tomorrow)\"", say("2026-12-09").endsWith("(tomorrow)."), say("2026-12-09"));
  check("2. the day itself: \"(today)\"", say("2026-12-10").endsWith("(today)."), say("2026-12-10"));
  check("2. the day after: it has passed", say("2026-12-11") === "If November 20, 2026 is right, your deadline was December 10, 2026, and it has passed.", say("2026-12-11"));
}

// 4. A worked-out day says nothing.
{
  const file = fileOf("2026-11-20", { workedOut: true });
  check("4. a worked-out day gives no conditional deadline", ifRightDeadline(STEP, file, {}, "2026-11-25") === null, JSON.stringify(ifRightDeadline(STEP, file, {}, "2026-11-25")));
  check("4. and no real one either", confirmedCount(file, "2026-11-25").length === 0);
}

// 5. Confirmed: the real deadline, and no conditional sentence.
{
  const file = fileOf("2026-11-20", null);
  check("5. a confirmed day gives no conditional sentence", ifRightDeadline(STEP, file, {}, "2026-11-25") === null, JSON.stringify(ifRightDeadline(STEP, file, {}, "2026-11-25")));
  check("5. and the real deadline is December 10, 2026", confirmedCount(file, "2026-11-25").some((entry) => entry.date === "2026-12-10"), JSON.stringify(confirmedCount(file, "2026-11-25")));
}

// 6. PROPERTY: one count. For a spread of days, the conditional deadline equals what confirming that day counts.
{
  const days: string[] = [];
  for (let month = 1; month <= 12; month += 1) for (const day of [1, 9, 15, 24, 28]) days.push(`2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  const differ = days.filter((day) => {
    const found = ifRightDeadline(STEP, fileOf(day, {}), {}, "2026-01-01");
    const real = confirmedCount(fileOf(day, null), "2026-01-01").map((entry) => entry.date);
    return !found || found.day !== day || !real.includes(found.deadline);
  });
  check(`6. PROPERTY: over ${days.length} days the conditional deadline is the one confirming the day counts`, differ.length === 0, differ.join(", "));
}

// 7 and 8. PROPERTY over every step of the map, every court: each deadline's own date question held from the story outright
// (a slot's day or a page 1 answer with no slot). 7: a sentence's distance agrees with "passed" (never "(-1 days)": a
// statutory counted day gone by whose time may still run to the next open day gives no sentence; review of f35262c9).
// 8: a sentence's deadline is one the confirmed count gives once that same day is confirmed (one count, in every court).
{
  const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const disagree: string[] = [];
  const notOneCount: string[] = [];
  let sentences = 0;
  for (const stage of ALL_STAGES) {
    const court = pathwayOf(stage);
    for (const deadline of stage.deadlines) {
      const question = (DEADLINE_EVENTS as Record<string, { questionId?: string } | undefined>)[deadline.countFromEvent as string]?.questionId;
      if (!question) continue;
      for (const day of ["2026-03-04", "2026-11-20"]) {
        const held = (mark: boolean) => caseFileOf({ version: 1, flowId: "00000000-0000-4000-8000-000000000727", courtPath: court, revision: "r27", sections: { story: { text: "x" }, situation: { started: "me" }, builder: { initialAnswers: { [question]: day }, ...(mark ? { storyHeld: { [question]: { value: day, quote: "x" } } } : {}) } } } as unknown as Checkpoint);
        for (const after of [0, 5, 11, 40, 400]) {
          const today = addDays(day, after);
          const found = ifRightDeadline(stage.id, held(true), {}, today);
          if (!found) continue;
          sentences += 1;
          if (found.passed !== found.daysAway < 0) disagree.push(`${stage.id} ${deadline.id} from ${day} on ${today}: ${JSON.stringify(found)}`);
          const real = countedStepDeadlines(stage.id, withCaseFileDates({}, held(false), fullDayIn), today).map((entry) => entry.date);
          if (!real.includes(found.deadline)) notOneCount.push(`${stage.id} ${deadline.id} from ${day}: ${found.deadline} vs ${real.join(",")}`);
        }
      }
    }
  }
  check(`7. PROPERTY: over every step's deadlines (${sentences} sentences), the distance agrees with "passed"`, sentences > 0 && disagree.length === 0, disagree.slice(0, 5).join("\n      "));
  check("8. PROPERTY: over every step's deadlines, the sentence's deadline is the one confirming the day counts", sentences > 0 && notOneCount.length === 0, notOneCount.slice(0, 5).join("\n      "));
}

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\n\"If <date> is right\": every check passed.");
