/**
 * NOTHING STARTS WORKING OUT NEXT STEPS WHILE THE INTAKE IS UNCONFIRMED, INCLUDING AFTER A RESTART
 * (Chrome check of #544, 6 Nov 2026, F5; site owner's decision the same day).
 *
 * Chrome, Small Claims: after "Start the questions again from my story" and "Send my story", with the review saying
 * "You changed an answer, so please review and confirm again", the chat area showed "Working out your next steps from
 * the court rules... (1 s)". Cause: when the chat finishes it hands its answers to the builder (handleGuidedComplete),
 * which switched the working note on and began the AI step (beforeIntakeAI) BEFORE asking the one gate
 * (usePrepareCaseGuidance: no next step while the intake is unconfirmed or its answers read an earlier story). The
 * gate then stopped it, so no next step was made, but the note showed and the AI step began.
 *
 * The property checked: the gate itself still refuses an unconfirmed intake, and answers that read an earlier story
 * (IntakeRecovery.tsx usePrepareCaseGuidance), reading the one confirmation (confirmedNow). Read from the code.
 * The two Small Claims paths whose order was checked (the chat's finish, handleGuidedComplete on the builder page, and
 * the whole form's Continue, SmallClaimsIntake handleAnalyze) were removed with the old Small Claims screens on
 * 2 Dec 2026, and their order checks with them.
 *
 * WHAT FAILURE THIS CATCHES: "Working out your next steps" (or an AI step) while the person still has to confirm.
 *
 * Run: npm run test:no-next-step-unconfirmed
 */
import { readFileSync } from "node:fs";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};
const code = (file: string) => readFileSync(file, "utf8").replace(/\/\/[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
const recovery = code("app/_components/IntakeRecovery.tsx");
const gate = recovery.slice(recovery.indexOf("export function usePrepareCaseGuidance"), recovery.indexOf("export function intakeGuidanceHeaders"));
// The one confirmation (intakeReview.ts intakeIsConfirmed, read in the browser through confirmedNow; round 0.3, 10 Dec 2026).
check("the gate refuses an intake that is not confirmed", /if \(!(?:confirmedNow\(recovery\)|intakeIsConfirmed\([^)]*\))\)\s*\{[\s\S]*?return false/.test(gate));
check("the gate refuses answers that read an earlier story", /storyAnswersOutdated\([^)]*\)\)\s*\{[\s\S]*?return false/.test(gate));

console.log(failures ? `\n${failures} check(s) failed.` : "\nNothing starts working out next steps while the intake is unconfirmed.");
process.exit(failures ? 1 : 0);
