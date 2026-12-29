/**
 * EVERY FAILED AI CALL ON PAGE 1 LOGS WHAT KIND OF FAILURE IT WAS (site owner, 28 Dec 2026, item 2: "Add the error-kind
 * logging now (error class, HTTP status, which call ...; never the story, never keys)"), AND PAGE 1 SENDS THE STORY STRAIGHT
 * TO THE READING (site owner, 29 Dec 2026: the story safety check removed, all three courts).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. The line (src/lib/logging/aiFailureLog.ts aiFailureLine): which call, the error's class, its HTTP status and its code;
 *      never the error's message (an OpenAI error's message can echo what was sent), so a story planted in the message never
 *      reaches the line; a code that is not a short safe token is "none"; a call that answered with nothing usable says so.
 *   2. The wiring, read from the source: the reading route passes understandCase the same reasoner it uses by default
 *      (reasonWithModel with no signal, INTAKE_READING_TIME_MS, intake only), keeps its error and logs a reading with no
 *      answer ("reading"); understandCase.ts (a paid-run key file) is not where the line is written.
 *   3. Page 1 (HomeLocationGate.tsx) and the reading route call no safety check before the reading, and a reading that
 *      stops says so in the shared words with its "Try again".
 *
 * WHAT FAILURE THIS CATCHES: a failed AI call logged as only "failed" again (the cause of a stopped reading unknowable); the
 * story or an error message in a log line; a check put back in front of the reading.
 */
import { readFileSync } from "node:fs";
import { aiFailureLine, httpStatusOf } from "../../src/lib/logging/aiFailureLog";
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
  check("1. a code that is not a safe token is \"none\"", aiFailureLine("reading", Object.assign(new Error("x"), { code: "has spaces in it" })).endsWith("code none)"));
  check("1. a call with nothing usable says so", aiFailureLine("reading", undefined) === "AI call failed: reading (no usable answer)");
  check("1. the status only when it is an HTTP status", httpStatusOf({ status: 429 }) === 429 && httpStatusOf({ status: "429" }) === null && httpStatusOf({ status: 9999 }) === null);

  // 2.
  const readingRoute = readFileSync("app/api/case/understand/route.ts", "utf8");
  const understand = readFileSync("src/lib/case-system/understanding/understandCase.ts", "utf8");
  check("2. the reading route passes the default reasoner, unchanged, and keeps its error", readingRoute.includes("reasonWithModel(story, chosenCourt, undefined, INTAKE_READING_TIME_MS, true).catch((error: unknown) => { readingFailure = error; throw error; })") && readingRoute.includes("understandCase(input, { intakeOnly: true, understandMs: INTAKE_READING_TIME_MS, reason })"));
  check("2. a reading with no answer is logged", /if \(result\.status !== "understood"\) \{\s*logAiFailure\("reading", readingFailure\);/.test(readingRoute));
  check("2. understandCase still calls reasonWithModel the same way by default", understand.includes("reasonWithModel(story, input.chosenCourt, deps.signal, deps.understandMs, deps.intakeOnly)") && !understand.includes("logAiFailure"));

  // 3.
  const page = readFileSync("app/_components/HomeLocationGate.tsx", "utf8");
  const SAFETY = /safety-check|checkSafetyFirst|ensureSafetyChecked|checkStoryBeforeAnalysis|SafetyHalt|SafetyCheckUnavailable/;
  check("3. page 1 calls no safety check before the reading", !SAFETY.test(page) && page.includes('fetch("/api/case/understand"'));
  check("3. the reading route calls no safety check", !SAFETY.test(readingRoute));
  check("3. a stopped reading says so in the shared words, with its Try again", typeof READING_STOPPED.unfinished === "string" && typeof READING_STOPPED.service === "string" && !("safety" in READING_STOPPED) && page.includes("READING_STOPPED[readingStopped]") && page.includes('data-testid="reading-try-again"'));

  console.log(failed ? `\n${failed} check(s) failed` : "\nAll AI-failure checks pass");
  process.exit(failed ? 1 : 0);
};
void run();
