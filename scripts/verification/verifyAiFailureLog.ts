/**
 * PAGE 1 SAYS PLAINLY WHEN THE SAFETY CHECK FAILS, AND EVERY FAILED AI CALL ON PAGE 1 LOGS WHAT KIND OF FAILURE IT WAS (site
 * owner, 28 Dec 2026, item 2: "Add the error-kind logging now (error class, HTTP status, which call: safety check or reading;
 * never the story, never keys) ... and if the safety check fails, the page must say so plainly and offer 'Try again', not
 * hang").
 *
 * What it asserts, with no browser, model, database or network:
 *   1. The line (src/lib/logging/aiFailureLog.ts aiFailureLine): which call, the error's class, its HTTP status and its code;
 *      never the error's message (an OpenAI error's message can echo what was sent), so a story planted in the message never
 *      reaches the line; a code that is not a short safe token is "none"; a call that answered with nothing usable says so.
 *   2. The reading's own safety gate (analysisSafetyGate.ts checkStoryBeforeAnalysis), run with a model stand-in that fails
 *      like OpenAI does (status 404, code model_not_found): one "AI call failed: safety check (before reading)" line per try,
 *      with the class, status and code, and no word of the story in any line; the gate still never throws.
 *   3. The wiring, read from the source: the page's safety-check route logs its failure through logAiFailure ("safety check
 *      (page)"); the reading route passes understandCase the same reasoner it uses by default (reasonWithModel with no signal,
 *      INTAKE_READING_TIME_MS, intake only), keeps its error and logs a reading with no answer ("reading"); understandCase.ts
 *      (a paid-run key file) is not where the line is written.
 *   4. Page 1 (HomeLocationGate.tsx): a safety check that could not run twice stops the reading before it is sent, with the
 *      stopped message READING_STOPPED.safety and its "Try again"; the tribunal path reads only a halt.
 *
 * WHAT FAILURE THIS CATCHES: a failed AI call logged as only "failed" again (the cause of a stopped reading unknowable); the
 * story or an error message in a log line; page 1 sending the reading after the safety check failed and waiting four minutes
 * on "Reading your story..." (Lane B's phone runs, 28 Dec 2026).
 */
import { readFileSync } from "node:fs";
import { aiFailureLine, httpStatusOf } from "../../src/lib/logging/aiFailureLog";
import { checkStoryBeforeAnalysis } from "../../src/lib/case-system/intake/analysisSafetyGate";
import { READING_STOPPED } from "../../src/lib/case-system/copy/flowCopy";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

const STORY = "TEST Mike Doyle took my $4,500 deposit and never came back.";
/** An error shaped as the OpenAI client throws one: a class, a status, a code, and a message that echoes the request. */
class NotFoundError extends Error {
  status = 404;
  code = "model_not_found";
  constructor() { super(`The model does not exist. Request: ${STORY}`); this.name = "NotFoundError"; }
}

const run = async () => {
  // 1.
  const line = aiFailureLine("reading", new NotFoundError());
  check("1. the line names the call, the class, the status and the code", line === "AI call failed: reading (NotFoundError, status 404, code model_not_found)", line);
  check("1. never the error's message or the story", !line.includes("Request") && !line.includes("Doyle") && !line.includes("deposit"), line);
  check("1. a code that is not a safe token is \"none\"", aiFailureLine("safety check (page)", Object.assign(new Error("x"), { code: "has spaces in it" })).endsWith("code none)"));
  check("1. a call with nothing usable says so", aiFailureLine("reading", undefined) === "AI call failed: reading (no usable answer)");
  check("1. the status only when it is an HTTP status", httpStatusOf({ status: 429 }) === 429 && httpStatusOf({ status: "429" }) === null && httpStatusOf({ status: 9999 }) === null);

  // 2.
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => { lines.push(args.map(String).join(" ")); };
  let threw = false;
  try {
    await checkStoryBeforeAnalysis(new Request("https://example.test/api/case/understand", { method: "POST" }), { court: "small-claims", storyText: STORY, userId: null, caseId: "", aiAvailable: true }, {
      runSafety: async () => { throw new NotFoundError(); },
      apiKey: () => "placeholder",
      record: async () => true,
      now: () => new Date("2026-12-28T03:45:49Z"),
      pause: async () => {},
      timeoutMs: 1_000,
    });
  } catch {
    threw = true;
  } finally {
    console.error = original;
  }
  const tries = lines.filter((each) => each.startsWith("AI call failed: safety check (before reading)"));
  check("2. the gate never throws", !threw);
  check("2. one line per try, with the class, status and code", tries.length === 2 && tries.every((each) => each.endsWith("(NotFoundError, status 404, code model_not_found)")), JSON.stringify(lines));
  check("2. no line holds a word of the story", !lines.some((each) => /Doyle|deposit|4,500/.test(each)), JSON.stringify(lines));

  // 3.
  const safetyRoute = readFileSync("app/api/intake/safety-check/route.ts", "utf8");
  const readingRoute = readFileSync("app/api/case/understand/route.ts", "utf8");
  const understand = readFileSync("src/lib/case-system/understanding/understandCase.ts", "utf8");
  check("3. the page's safety-check route logs its failure through logAiFailure", /catch \(error\) \{\s*\/\/[^\n]*\n\s*logAiFailure\("safety check \(page\)", error\);/.test(safetyRoute));
  check("3. the reading route passes the default reasoner, unchanged, and keeps its error", readingRoute.includes("reasonWithModel(story, chosenCourt, undefined, INTAKE_READING_TIME_MS, true).catch((error: unknown) => { readingFailure = error; throw error; })") && readingRoute.includes("understandCase(input, { intakeOnly: true, understandMs: INTAKE_READING_TIME_MS, reason })"));
  check("3. a reading with no answer is logged", /if \(result\.status !== "understood"\) \{\s*logAiFailure\("reading", readingFailure\);/.test(readingRoute));
  check("3. understandCase still calls reasonWithModel the same way by default", understand.includes("reasonWithModel(story, input.chosenCourt, deps.signal, deps.understandMs, deps.intakeOnly)") && !understand.includes("logAiFailure"));

  // 4.
  const page = readFileSync("app/_components/HomeLocationGate.tsx", "utf8");
  const stop = page.indexOf('if (safety === "failed" && twoPages) { setReadingStopped("safety"); return true; }');
  const send = page.indexOf('fetch("/api/case/understand"');
  check("4. a failed safety check stops page 1's reading before it is sent", stop > 0 && send > stop, `stop at ${stop}, send at ${send}`);
  check("4. checkSafetyFirst says halt, failed or go", page.includes('Promise<"halt" | "failed" | "go">') && page.includes('return safety.status === "failed" ? "failed" : "go";'));
  check("4. the tribunal path reads only a halt", page.includes('if ((await checkSafetyFirst(session?.access_token)) === "halt") { setChecking(false); return; }'));
  check("4. the message is the shared words, with its Try again", typeof READING_STOPPED.safety === "string" && READING_STOPPED.safety.length > 20 && page.includes("READING_STOPPED[readingStopped]") && page.includes('data-testid="reading-try-again"'));

  console.log(failed ? `\n${failed} check(s) failed` : "\nAll AI-failure checks pass");
  process.exit(failed ? 1 : 0);
};
void run();
