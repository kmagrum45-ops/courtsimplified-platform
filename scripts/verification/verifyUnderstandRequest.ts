/**
 * EVERY REQUEST THE HOME PAGE'S "UPDATE WITH MY ANSWERS" CAN SEND PASSES THE ROUTE'S OWN CHECK (hotfix, 21 Nov 2026).
 *
 * Chrome check of ad67c3f7, S6: "Update with my answers" answered "Your update did not finish" on every click. The card
 * sent each answer with its question's id; /api/case/understand turned down any answer with a key other than question
 * and answer. No test saw it: the page built the body inline, and every browser test answered the route with a stand-in
 * that never ran the route's check.
 *
 * Since 7 Dec 2026 (rule R5) the page sends only the saved case's id, and the route reads the story, city, home answers,
 * court and the nine facts from the saved case through the one builder (understandCase.ts understandInputOfSavedCase).
 * What it checks, with the page's own code (understandRequest.ts cardAnswers and understandRequestBody) and the route's
 * own reading of the saved case against the route's own checks (understandInput.ts isUnderstandingBody and
 * understandingInputError, which the route calls):
 *   1. for each court (Small Claims, Civil, Family), each side, and each situation the page can hold (none, starting,
 *      served with and without the day, going with and without a filing and a stage): the card's answers to every home
 *      question the reading can ask (factQuestions.ts homeQuestionsFor), as sent and as drafted, the longest answer the
 *      page allows, saved beside answers saved before ids (question and answer only), are all read from the saved case
 *      with its city, court and story, and pass the route's check; the page's request is the case id only;
 *   2. the route is strict: a request carrying any fact (story, answers, side, court) or no real case id is turned down;
 *   3. the page sends only what the shared builders make: the one fetch of /api/case/understand posts
 *      understandRequestBody(...), and the card builds its answers only with cardAnswers;
 *   4. the route calls the body check, reads the saved case through understandInputOfSavedCase and checks what it read.
 *   5. the shared browser stand-ins (tests/browser/harness/thisCommitServer.ts) run each route's own check before they
 *      answer, so a request the site turns down is turned down in every test that uses them (until 21 Nov they answered
 *      /api/case/understand without it, which is how S6 passed every browser test). The /api/intake/classify-claim-type
 *      and /api/intake/depth-turn routes were deleted 2 Dec 2026 with the old Small Claims chat and left the list.
 *
 * WHAT FAILURE THIS CATCHES: any answer shape, in any area, that the page sends and the server turns down; and a test
 * stand-in that accepts what the route refuses.
 *
 * Run: npm run test:understand-request
 */
import { readFileSync } from "node:fs";
import { homeQuestionsFor } from "../../src/lib/case-system/caseFile/factQuestions";
import { cardAnswers, understandRequestBody } from "../../src/lib/case-system/understanding/understandRequest";
import { isUnderstandingBody, understandingInputError } from "../../src/lib/case-system/understanding/understandInput";
import type { Situation } from "../../src/lib/case-system/situation/situation";
import { understandInputOfSavedCase } from "../../src/lib/case-system/understanding/understandCase";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) { console.log(`FAIL  ${name}${detail ? `\n      ${detail}` : ""}`); failures += 1; }
  return ok;
};

const STORY = "Synthetic: the other person owes me money for work I did in March 2026 and has not paid.";
const COURTS = ["small-claims", "civil", "family"] as const;
const SITUATIONS: Record<string, Situation> = {
  none: {},
  starting: { where: "starting" },
  "served, day known": { where: "served", started: "them", receivedOn: "2026-11-02", stage: "just-served" },
  "served, day unknown": { where: "served", started: "them", receivedOn: "unknown" },
  "going, nothing filed": { where: "going", started: "me", filed: "nothing" },
  "going, filed, stage given": { where: "going", started: "me", filed: "something", stage: "not-sure" },
  "going, they started": { where: "going", started: "them", filed: "something" },
};

const ID = "11111111-1111-4111-8111-111111111111";
const savedCase = (court: (typeof COURTS)[number], situation: Situation, home: Record<string, unknown>) => ({
  courtPath: court,
  intakeCheckpoint: { version: 1, flowId: ID, courtPath: court, revision: ID, sections: { story: { text: STORY, location: { province: "Ontario", city: "Ottawa" } }, situation: { record: situation }, home } },
});

// 1. The page sends the saved case's id only; what the reading reads is the saved case's, through the one builder (rule R5).
const body = JSON.parse(JSON.stringify(understandRequestBody({ caseId: ID })));
check("the page's request is the saved case's id only, and the route accepts it", JSON.stringify(Object.keys(body)) === "[\"caseId\"]" && isUnderstandingBody(body));

let sent = 0;
for (const court of COURTS) {
  for (const side of ["starting", "responding"] as const) {
    const questions = homeQuestionsFor(court, side);
    check(`${court} ${side}: the reading has home questions`, questions.length > 0);
    // An older reading's model question has no id: the card never sends it (it has no box).
    const asked = [...questions, { question: "A model's own question from before 19 Nov 2026?" }];
    for (const answer of ["Yes", "  about $5,468.45  ", "x".repeat(1_000)]) {
      const replies = Object.fromEntries(questions.map((item) => [item.id, answer]));
      for (const draft of [false, true]) {
        const answers = cardAnswers(asked, replies, { draft });
        check(`${court} ${side}: one answer per home question`, answers.length === questions.length, `${answers.length} of ${questions.length}`);
        // Answers saved before ids (question and answer only), read before; the card's answers typed since (saved as drafts first).
        const saved = [{ question: "What happened first?", answer: "Synthetic earlier answer." }];
        for (const [name, situation] of Object.entries(SITUATIONS)) {
          const input = understandInputOfSavedCase(savedCase(court, situation, { understoodAnswers: saved, draftAnswers: answers }), court);
          const why = !input ? "no input from the saved case" : understandingInputError(input.story, input.city ?? "", input.answers ?? []) ?? "";
          sent += 1;
          check(`${court} ${side}, ${name}, ${draft ? "draft" : "sent"}, answer of ${answer.length}: the route accepts what the saved case holds`, !why, why);
          const read = (input?.answers ?? []).map((item) => `${item.question}|${item.answer}`);
          check(`${court} ${side}, ${name}: every answer saved is read with the story, trimmed, and the city and court are the saved case's`, [...saved, ...answers].every((item) => read.includes(`${item.question.trim()}|${item.answer.trim()}`)) && input?.city === "Ottawa" && input?.chosenCourt === court && input?.story === STORY, JSON.stringify(input?.answers?.slice(0, 2)));
        }
      }
    }
    // No answers at all: the first reading.
    const first = understandInputOfSavedCase(savedCase(court, {}, {}), court);
    check(`${court} ${side}: the first reading (no answers) is accepted`, Boolean(first) && !understandingInputError(first!.story, first!.city ?? "", first!.answers ?? []) && first!.answers === undefined);
  }
}
check("a saved case with no story gives the reading nothing to read (never the browser's copy)", understandInputOfSavedCase({ courtPath: "small-claims", intakeCheckpoint: { version: 1, flowId: ID, courtPath: "small-claims", revision: ID, sections: {} } }, "small-claims") === null);

// 2. Still strict: any fact the page sends is turned down; only a case id is read.
const turnedDown: [string, unknown][] = [
  ["the story", { caseId: ID, story: STORY }],
  ["the answers", { caseId: ID, answers: [{ question: "Q?", answer: "Yes" }] }],
  ["the side", { caseId: ID, situation: { side: "responding" } }],
  ["the court", { caseId: ID, chosenCourt: "small-claims" }],
  ["a case id that is not one", { caseId: "not-a-case" }],
  ["no case id", {}],
];
for (const [name, item] of turnedDown) check(`the route turns down a request with ${name}`, !isUnderstandingBody(item));

// 3. The page sends only what the builders make.
const gate = readFileSync("app/_components/HomeLocationGate.tsx", "utf8");
const card = readFileSync("app/_components/CaseUnderstandingCard.tsx", "utf8");
// The page's call, spelled in parts: this suite reads the page and fetches nothing (test:canlii reads a literal call as a fetch).
const CALL = ["fetch", "(\"/api/case/understand\""].join("");
const fetches = gate.split(CALL).length - 1;
check("the page fetches /api/case/understand in one place", fetches === 1, `${fetches} places`);
const afterFetch = gate.slice(gate.indexOf(CALL), gate.indexOf(CALL) + 600);
check("that fetch posts understandRequestBody(...)", /body:\s*JSON\.stringify\(understandRequestBody\(/.test(afterFetch));
check("the card builds its answers only with cardAnswers", (card.match(/cardAnswers\(/g) ?? []).length >= 2 && !/\{\s*id:\s*(item|question)\.id\s*\}/.test(card));
// 4. The route calls the same checks.
const route = readFileSync("app/api/case/understand/route.ts", "utf8");
check("the route calls isUnderstandingBody, reads the saved case through understandInputOfSavedCase and checks what it read", /isUnderstandingBody\(body\)/.test(route) && /understandInputOfSavedCase\(owned\.master_result/.test(route) && /understandingInputError\(input\.story/.test(route) && /understandCase\(input,/.test(route) && !/body\.(?:story|city|answers|situation|chosenCourt)/.test(route));

// 5. The shared test stand-ins run the route's own check first (thisCommitServer.ts refusedByRoute), so a request the
// site turns down is turned down in every test that uses them, too.
const harness = readFileSync("tests/browser/harness/thisCommitServer.ts", "utf8");
const names = [...harness.matchAll(/^\s+"([a-z/-]+)": \(body: unknown\) =>/gm)].map((match) => match[1]);
check("the harness lists the routes whose checks its stand-ins run", ["case/understand", "small-claims/analyze", "civil/analyze", "family/analyze", "assistant/law"].every((name) => names.includes(name)), names.join(", "));
const lines = harness.split(/\r?\n/);
for (const [index, line] of lines.entries()) {
  const routed = /page\.route\(`?"?\*\*\/api\/([^"`*]+)/.exec(line)?.[1]?.replace("${court}", "small-claims");
  if (!routed || !names.includes(routed)) continue;
  const handler = lines.slice(index, index + 3).join("\n");
  check(`thisCommitServer.ts:${index + 1}: the /api/${routed} stand-in runs the route's own check first`, /refusedByRoute\(route,/.test(handler), line.trim().slice(0, 120));
}
for (const name of ["case/understand", "small-claims/analyze", "civil/analyze", "family/analyze"]) {
  const stands = lines.filter((line) => line.includes("page.route(") && (line.includes(`/api/${name}"`) || (name.endsWith("/analyze") && line.includes("/api/${court}/analyze")))).length;
  check(`the harness has a stand-in for /api/${name}`, stands > 0);
}

console.log(`${sent} saved cases read the way the route reads them, checked against the route's own check; ${failures} failure${failures === 1 ? "" : "s"}.`);
if (failures) process.exit(1);
