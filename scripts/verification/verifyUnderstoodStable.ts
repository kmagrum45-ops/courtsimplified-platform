/**
 * "HERE IS WHAT WE UNDERSTOOD" IS THE SAME ON EVERY READ (site owner, 29 Nov 2026, class (2), finding E).
 *
 * What it checks: each acceptance story (docs/acceptance/small-claims-journeys.md) is read twice, signed in, with two
 * different AI readings of it, and the Understood step's lines (flow/understoodLines.ts, what UnderstoodStep.tsx shows)
 * must be:
 *   1. identical on both reads;
 *   2. headed by the "Kind of claim" line on every read, whose value is the kind the person picked or "not chosen yet".
 * The two readings differ only in what the AI titled the matter, using Chrome's own two titles for story 8b on #580:
 * "Claim for repayment of a $3,000 personal loan" (17:13, the line showed) and "Unpaid $3,000 personal loan" (17:17 and
 * 17:28, it did not). A third read has no AI reading at all.
 * What failure it exists to catch: the line depending on the AI's wording. It showed only when exactly one kind's first
 * word was in the title (storyStated.ts kindNamedByReading); "Unpaid" is the first word of 10 other kinds, so it vanished.
 *
 * Costs nothing: no browser, no AI. Run: npm run test:understood-stable
 */
import { readFileSync } from "node:fs";
import { caseFileOf } from "../../src/lib/case-system/caseFile/caseFile";
import { withStoryStated, type FlowReading } from "../../src/lib/case-system/flow/storyStated";
import { understoodLineFacts } from "../../src/lib/case-system/flow/understoodLines";
import type { Checkpoint } from "../../src/lib/case-system/intakeCheckpoint";
import { DOC, journeysOf } from "../../tests/browser/acceptance/rules";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : ` -- ${detail}`}`);
};
const ID = "00000000-0000-4000-8000-000000000000";
const situationOf = (start: string) => {
  const [where, papers, receivedOn] = start.split(":");
  if (where === "served") return { where: "served", papers, receivedOn, court: "small-claims", courtFrom: "papers" };
  if (where === "going") return { where: "going", started: "me", court: "small-claims", courtFrom: "choice" };
  return { where: "nothing-filed", court: "small-claims", courtFrom: "choice" };
};
const READINGS: (FlowReading | null)[] = [
  { facts: [], matterTitles: ["Claim for repayment of a $3,000 personal loan"] },
  { facts: [], matterTitles: ["Unpaid $3,000 personal loan"] },
  null,
];

for (const journey of journeysOf(readFileSync(DOC, "utf8"))) {
  const checkpoint = { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: { story: { text: journey.story }, situation: { record: situationOf(journey.start) } } } as unknown as Checkpoint;
  const reads = READINGS.map((reading) => understoodLineFacts(withStoryStated(caseFileOf(checkpoint), { story: journey.story, reading, signedIn: true })));
  check(`story ${journey.id}: the same lines on every read`, reads.every((lines) => JSON.stringify(lines) === JSON.stringify(reads[0])), reads.map((lines, i) => `read ${i + 1}: ${lines.join(", ")}`).join(" / "));
  check(`story ${journey.id}: "Kind of claim" first on every read`, reads.every((lines) => lines[0] === "claimKind"), reads.map((lines, i) => `read ${i + 1}: ${lines.join(", ")}`).join(" / "));
}

if (failures) { console.log(`\n${failures} check(s) failed.`); process.exit(1); }
console.log("\n\"Here is what we understood\" is the same on every read.");
