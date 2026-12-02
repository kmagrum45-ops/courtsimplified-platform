/**
 * One question at a time, each with its reason (2026-10-13, V3).
 *
 * COSTS NOTHING. Pure function calls over heldQuestion.ts and the question bank.
 *
 * What it checks: unansweredQuestionStart holds back a waiting question (with
 * the intro it came with) and never a question the person already answered;
 * every opening question in the bank says why it is asked, a plain reason
 * (`whyAsked`, which needs no source) states no law, and no question carries
 * both a sourced and a plain reason.
 *
 * The old Small Claims chat (GuidedSmallClaimsIntake.tsx) was removed 2 Dec
 * 2026; the source-order checks over its render (nothing between the question
 * and the answer box, education collapsed below the input, the claim-type
 * suggestion's held question, help and answer box) went with it.
 *
 * Run: node --import tsx scripts/verification/verifyIntakeSequencing.ts
 */

import { pathToFileURL } from "node:url";

import { unansweredQuestionStart } from "../../app/builder/_components/heldQuestion";
import { QUESTION_BANK } from "../../src/lib/case-system/intake/questionBank";

let failures = 0;

function check(name: string, ok: boolean, detail?: string): void {
  if (ok) {
    console.log(`pass  ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`);
  }
}

/**
 * ONE QUESTION AT A TIME, EACH WITH ITS REASON (walkthrough 2026-10-13, V3).
 *
 * The claim-type suggestion ("This sounds like it may be about: ... — is that
 * right?") arrived in the same turn as "Roughly when did the situation that
 * led to this claim happen?", and both were on screen with one answer box;
 * the timing question said nothing about why it is asked. The properties:
 *
 *   - while the suggestion waits, the question it came with is held back,
 *     and nothing the person already answered is ever hidden;
 *   - every opening (orientation) question in the bank carries a reason, and
 *     a plain reason (`whyAsked`, which needs no source) states no law.
 */
function checkOneQuestionAtATime(): void {
  const intro = "INTRO";
  const story = { from: "user" as const, text: "my story" };
  const question = { from: "assistant" as const, text: "When?", isQuestion: true };
  const introMessage = { from: "assistant" as const, text: intro };

  check(
    "V3: the waiting question is held back with the intro it came with",
    unansweredQuestionStart([story, introMessage, question], intro) === 1,
  );
  check(
    "V3: a waiting question without the intro is held back alone",
    unansweredQuestionStart([story, { from: "assistant", text: "ok" }, question], intro) === 2,
  );
  check(
    "V3: a question the person already answered is never held back",
    unansweredQuestionStart([story, question, { from: "user", text: "May" }], intro) === 3,
  );
  check("V3: with no question waiting, nothing is held back", unansweredQuestionStart([story], intro) === 1);
  check("V3: an empty transcript holds nothing back", unansweredQuestionStart([], intro) === 0);

  const opening = QUESTION_BANK.filter((item) => item.phase === "orientation");
  const unexplained = opening.filter((item) => !item.why?.trim() && !item.whyAsked?.trim()).map((item) => item.id);
  check("V3: every opening question says why it is asked", opening.length > 0 && unexplained.length === 0, unexplained.join(", "));

  // A plain reason needs no source, so it must not state law. Anything that
  // names a rule, a provision, a time limit or what a court requires belongs
  // in `why` with its sourceUrl.
  const LAW = /\b(?:rules?|s\.\s*\d|sections?|Act|Reg\.|regulations?|deadlines?|limitation|days?|months?|years?|must|required|requires|entitled|the court (?:will|can|may))\b/;
  const lawful = QUESTION_BANK.filter((item) => item.whyAsked && LAW.test(item.whyAsked)).map((item) => `${item.id}: ${item.whyAsked}`);
  check("V3: no plain reason states law", lawful.length === 0, lawful.join("\n      "));
  const both = QUESTION_BANK.filter((item) => item.whyAsked && item.why).map((item) => item.id);
  check("V3: a question has one reason, not a sourced one and a plain one", both.length === 0, both.join(", "));
}

function main(): void {
  checkOneQuestionAtATime();

  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  if (failures) process.exitCode = 1;
}

const isDirect = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isDirect) main();
