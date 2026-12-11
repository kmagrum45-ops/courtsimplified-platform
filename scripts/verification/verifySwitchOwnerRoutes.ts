/**
 * A switch set to "owner" is on for an owner account and off for everyone else, at the routes (review, 11 Dec 2026:
 * "owner" = an owner account list read on the server).
 *
 * WHAT IT CATCHES:
 *   1. The route-level helper (policy/switchViewer.ts featureOnForRequest), called the way the routes call it, turning
 *      an "owner" switch on for an account not on OWNER_ACCOUNTS or for a guest, or off for a listed account; or
 *      authenticating at all when the switch is "off".
 *   2. A route built from injected dependencies (case/strategy, case/read, assistant/law, intake/sourced-questions)
 *      deciding its switch before it knows the signed-in user, or without passing that user: with the switch "owner",
 *      only the listed account gets past the switch (it reaches the AI check); another account and a guest get "off".
 *   3. The real routes that read the user themselves (the switch read /api/switches, document analysis, decision help,
 *      the filled official form), against a stand-in sign-in server on 127.0.0.1 that knows two synthetic accounts:
 *      "owner" opens each for the listed account only.
 *
 * The owner list is synthetic (example.invalid) and set for each check only; nothing here reads .env files, calls a
 * model, or touches a database (the stand-in answers only the sign-in lookup; anything past the switch fails safely).
 *
 * Run: npm run test:switch-owner-routes
 */
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { NextRequest } from "next/server";

import { createAssistantLawPost } from "../../app/api/assistant/law/route";
import { createCaseReadPost } from "../../app/api/case/read/route";
import { createStrategyPost } from "../../app/api/case/strategy/route";
import { POST as filledFormPost } from "../../app/api/cases/forms/filled/route";
import { createSourcedQuestionsPost } from "../../app/api/intake/sourced-questions/route";
import { GET as switchGet } from "../../app/api/switches/route";
import { POST as analysePost } from "../../app/api/workspace/documents/analyse/route";
import { POST as decisionHelpPost } from "../../app/api/workspace/documents/decision-help/route";
import { featureOnForRequest } from "../../src/lib/case-system/policy/switchViewer";
import { featureOn, type SwitchStates } from "../../src/lib/case-system/policy/switches";
import { ALL_EVERYONE, withSwitchStates } from "./switchStatesForTests";

const OWNER = "owner.route-check@example.invalid";
const OTHER = "visitor.route-check@example.invalid";
const ACCOUNTS: Record<string, { id: string; email: string }> = {
  "owner-token": { id: "00000000-0000-4000-8000-0000000000a1", email: OWNER },
  "other-token": { id: "00000000-0000-4000-8000-0000000000b2", email: OTHER },
};
const CASE_ID = "00000000-0000-4000-8000-0000000000c3";
const STORY = "I lent my neighbour $1,200 in March and he has not paid it back.";

let failures = 0;
function check(name: string, ok: boolean, detail = ""): void {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
}

async function withOwners<T>(list: string, work: () => Promise<T>): Promise<T> {
  const before = process.env.OWNER_ACCOUNTS;
  process.env.OWNER_ACCOUNTS = list;
  try {
    return await work();
  } finally {
    if (before === undefined) delete process.env.OWNER_ACCOUNTS;
    else process.env.OWNER_ACCOUNTS = before;
  }
}

const viewerOf = (who: "owner" | "other" | "guest") => (who === "guest" ? null : ACCOUNTS[`${who}-token`]);
const owner = (names: string[]): SwitchStates => ({ ...ALL_EVERYONE, ...Object.fromEntries(names.map((name) => [name, "owner"])) });

// ---------------------------------------------------------------------------------------------------------------------
// 1. The route-level helper
// ---------------------------------------------------------------------------------------------------------------------

async function checkHelper(): Promise<void> {
  console.log("\n1. featureOnForRequest, called the way the routes call it");
  let asked = 0;
  const as = (who: "owner" | "other" | "guest") => async () => ((asked += 1), viewerOf(who));
  const request = new Request("http://localhost/api/anything", { method: "POST" });
  const results = await withOwners(` ${OWNER.toUpperCase()} , someone@example.invalid`, () =>
    withSwitchStates(owner(["strategy", "documentAnalysis", "formCompletion"]), async () => ({
      strategy: [await featureOnForRequest("strategy", request, as("owner")), await featureOnForRequest("strategy", request, as("other")), await featureOnForRequest("strategy", request, as("guest"))],
      documentAnalysis: [await featureOnForRequest("documentAnalysis", request, as("owner")), await featureOnForRequest("documentAnalysis", request, as("other")), await featureOnForRequest("documentAnalysis", request, as("guest"))],
      formCompletion: [await featureOnForRequest("formCompletion", request, as("owner")), await featureOnForRequest("formCompletion", request, as("other")), await featureOnForRequest("formCompletion", request, as("guest"))],
    })),
  );
  for (const [name, [forOwner, forOther, forGuest]] of Object.entries(results)) {
    check(`${name} "owner": on for the listed account (listed in other case, with spaces), off for another account and for a guest`, forOwner && !forOther && !forGuest, JSON.stringify({ forOwner, forOther, forGuest }));
  }
  asked = 0;
  const offAnswer = await withOwners(OWNER, () => withSwitchStates({ ...ALL_EVERYONE, strategy: "off" }, () => featureOnForRequest("strategy", request, as("owner"))));
  check('"off": off even for the listed account, and the request is not authenticated at all', !offAnswer && asked === 0, `on: ${offAnswer}, authenticated ${asked} time(s)`);
  const guestEveryone = await withOwners(OWNER, () => withSwitchStates(ALL_EVERYONE, () => featureOnForRequest("strategy", request, as("guest"))));
  check('"everyone": on for a guest too', guestEveryone);
  const failing = await withOwners(OWNER, () => withSwitchStates(owner(["strategy"]), () => featureOnForRequest("strategy", request, async () => { throw new Error("sign-in down"); })));
  check('"owner" with the sign-in check failing: off (fails closed)', !failing);
}

// ---------------------------------------------------------------------------------------------------------------------
// 2. The routes built from injected dependencies, with their real switch dependency
// ---------------------------------------------------------------------------------------------------------------------

type Who = "owner" | "other" | "guest";

async function passesSwitch(who: Who, run: (authenticate: () => Promise<never>, reached: () => void) => Promise<Response>): Promise<{ reached: boolean; skipped?: string }> {
  let reached = false;
  const response = await run((async () => viewerOf(who)) as () => Promise<never>, () => {
    reached = true;
  }).catch(() => null);
  const body = response ? ((await response.json().catch(() => ({}))) as { skipped?: string }) : {};
  return { reached, skipped: body.skipped };
}

async function checkRoutes(): Promise<void> {
  console.log("\n2. Routes built from injected dependencies decide the switch with the signed-in user");
  const post = (url: string, body: unknown) => new NextRequest(`http://localhost${url}`, { method: "POST", body: JSON.stringify(body) });
  const routes: { label: string; switchNames: string[]; run: (authenticate: () => Promise<never>, reached: () => void) => Promise<Response> }[] = [
    {
      label: "case/strategy (strategy)",
      switchNames: ["strategy"],
      run: (authenticate, reached) =>
        createStrategyPost({ authenticate, hasAi: () => (reached(), false) })(post("/api/case/strategy", { story: STORY, courtPath: "small-claims", side: "plaintiff" })),
    },
    {
      label: "case/read (caseReader)",
      switchNames: ["caseReader"],
      run: (authenticate, reached) => createCaseReadPost({ authenticate, hasAi: () => (reached(), false) })(post("/api/case/read", { caseId: CASE_ID })),
    },
    {
      label: "assistant/law (assistantLaw)",
      switchNames: ["assistantLaw"],
      run: (authenticate, reached) =>
        createAssistantLawPost({ authenticate, hasAi: () => (reached(), false) })(post("/api/assistant/law", { question: "What court hears this?", courtPath: "small-claims" })),
    },
    {
      label: "assistant/law's checked answer (checkedAnswers)",
      switchNames: ["checkedAnswers"],
      run: (authenticate, reached) =>
        createAssistantLawPost({
          authenticate,
          hasAi: () => true,
          answer: (async () => (reached(), null)) as never,
          research: (async () => {
            throw new Error("stop: past the checked answer");
          }) as never,
        })(post("/api/assistant/law", { question: "What court hears this?", courtPath: "small-claims" })),
    },
    {
      label: "intake/sourced-questions (sourcedQuestions)",
      switchNames: ["sourcedQuestions"],
      run: (authenticate, reached) =>
        createSourcedQuestionsPost({ authenticate, hasAi: () => (reached(), false) })(post("/api/intake/sourced-questions", { story: STORY, courtPath: "small-claims" })),
    },
  ];
  await withOwners(OWNER, async () => {
    for (const route of routes) {
      const outcomes = await withSwitchStates(owner(route.switchNames), async () => ({
        owner: await passesSwitch("owner", route.run),
        other: await passesSwitch("other", route.run),
        guest: await passesSwitch("guest", route.run),
      }));
      check(
        `${route.label} "owner": the listed account gets past the switch; another account and a guest do not`,
        outcomes.owner.reached && !outcomes.other.reached && !outcomes.guest.reached,
        JSON.stringify(outcomes),
      );
      const offOutcome = await withSwitchStates({ ...ALL_EVERYONE, ...Object.fromEntries(route.switchNames.map((name) => [name, "off"])) }, () => passesSwitch("owner", route.run));
      check(`${route.label} "off": not even the listed account gets past the switch`, !offOutcome.reached, JSON.stringify(offOutcome));
    }
  });
  // Proven able to fail: a route whose switch ignores the viewer (asks with none) is caught by the same comparison.
  const ignoring = await withOwners(OWNER, () =>
    withSwitchStates(owner(["strategy"]), async () =>
      (await passesSwitch("owner", (authenticate, reached) =>
        createStrategyPost({ authenticate, enabled: () => featureOn("strategy") /* asks with no viewer */, hasAi: () => (reached(), false) })(post("/api/case/strategy", { story: STORY, courtPath: "small-claims", side: "plaintiff" })),
      )).reached,
    ),
  );
  check('self-test: a strategy route that asks its switch with no viewer keeps "owner" closed even for the owner (so the check above can fail)', !ignoring);
}


// ---------------------------------------------------------------------------------------------------------------------
// 3. The routes that read the user themselves, against a stand-in sign-in server
// ---------------------------------------------------------------------------------------------------------------------

async function standInSignIn(): Promise<{ server: Server; url: string; lookups: () => number }> {
  let lookups = 0;
  const server = createServer((request, response) => {
    if (request.url?.startsWith("/auth/v1/user")) {
      lookups += 1;
      const token = String(request.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
      const account = ACCOUNTS[token];
      response.setHeader("Content-Type", "application/json");
      if (!account) {
        response.statusCode = 401;
        response.end(JSON.stringify({ code: 401, msg: "invalid token" }));
        return;
      }
      response.end(JSON.stringify({ ...account, aud: "authenticated", role: "authenticated", is_anonymous: false, app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" }));
      return;
    }
    response.statusCode = 404;
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify({ message: "not served by the stand-in" }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, lookups: () => lookups };
}

async function checkRealRoutes(): Promise<void> {
  console.log("\n3. Routes that read the user themselves, with a stand-in sign-in server");
  const standIn = await standInSignIn();
  const before = { url: process.env.NEXT_PUBLIC_SUPABASE_URL, key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, service: process.env.SUPABASE_SERVICE_ROLE_KEY };
  process.env.NEXT_PUBLIC_SUPABASE_URL = standIn.url;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "stand-in-public-key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "stand-in-service-key";
  const tokenOf = (who: Who): Record<string, string> => (who === "guest" ? {} : { Authorization: `Bearer ${who}-token` });
  const quiet = console.error;
  try {
    console.error = () => {};
    await withOwners(OWNER, async () => {
      // /api/switches: the server-resolved read the strategy card waits for.
      const switchOn = async (who: Who, name = "strategy") => {
        const response = await switchGet(new Request(`http://localhost/api/switches?name=${name}`, { headers: tokenOf(who) }));
        return { status: response.status, on: ((await response.json()) as { on?: boolean }).on };
      };
      const asOwnerState = await withSwitchStates(owner(["strategy"]), async () => ({ owner: await switchOn("owner"), other: await switchOn("other"), guest: await switchOn("guest") }));
      check('/api/switches, strategy "owner": on for the listed account, off for another account and for a guest', asOwnerState.owner.on === true && asOwnerState.other.on === false && asOwnerState.guest.on === false, JSON.stringify(asOwnerState));
      const lookupsBefore = standIn.lookups();
      const offState = await withSwitchStates({ ...ALL_EVERYONE, strategy: "off" }, () => switchOn("owner"));
      check('/api/switches, strategy "off": off for the listed account, with no sign-in lookup', offState.on === false && standIn.lookups() === lookupsBefore, JSON.stringify(offState));
      const everyoneState = await withSwitchStates(ALL_EVERYONE, () => switchOn("guest"));
      check('/api/switches, strategy "everyone": on for a guest', everyoneState.on === true);
      check("/api/switches refuses a name that is not a switch", (await switchOn("owner", "notASwitch")).status === 400);

      // Document analysis and decision help: refused with { enabled: false } unless the switch is on for this viewer.
      const refusedBy = async (route: (request: NextRequest) => Promise<Response>, url: string, who: Who, body: unknown) => {
        const response = await route(new NextRequest(`http://localhost${url}`, { method: "POST", headers: { "Content-Type": "application/json", ...tokenOf(who) }, body: JSON.stringify(body) })).catch(() => null);
        const json = response ? ((await response.json().catch(() => ({}))) as { enabled?: boolean }) : {};
        return json.enabled === false;
      };
      for (const [label, route, url, body] of [
        ["workspace/documents/analyse", analysePost, "/api/workspace/documents/analyse", { caseId: CASE_ID, documentIds: [CASE_ID] }],
        ["workspace/documents/decision-help", decisionHelpPost, "/api/workspace/documents/decision-help", { documentId: CASE_ID }],
      ] as const) {
        const refused = await withSwitchStates(owner(["documentAnalysis"]), async () => ({
          owner: await refusedBy(route as never, url, "owner", body),
          other: await refusedBy(route as never, url, "other", body),
          guest: await refusedBy(route as never, url, "guest", body),
        }));
        check(`${label}, documentAnalysis "owner": refused for another account and a guest, not for the listed account`, !refused.owner && refused.other && refused.guest, JSON.stringify(refused));
        const offRefused = await withSwitchStates({ ...ALL_EVERYONE, documentAnalysis: "off" }, () => refusedBy(route as never, url, "owner", body));
        check(`${label}, documentAnalysis "off": refused for the listed account too`, offRefused);
      }

      // The filled official form: 403 with the paused message unless formCompletion is on for this viewer.
      const filledStatus = async (who: Who) =>
        (await filledFormPost(new Request("http://localhost/api/cases/forms/filled", { method: "POST", headers: tokenOf(who), body: "{}" }))).status;
      const filled = await withSwitchStates(owner(["formCompletion"]), async () => ({ owner: await filledStatus("owner"), other: await filledStatus("other"), guest: await filledStatus("guest") }));
      check('cases/forms/filled, formCompletion "owner": past the pause for the listed account (400: no case given), paused (403) for another account, signed out (401) for a guest', filled.owner === 400 && filled.other === 403 && filled.guest === 401, JSON.stringify(filled));
    });
  } finally {
    console.error = quiet;
    for (const [name, value] of [["NEXT_PUBLIC_SUPABASE_URL", before.url], ["NEXT_PUBLIC_SUPABASE_ANON_KEY", before.key], ["SUPABASE_SERVICE_ROLE_KEY", before.service]] as const) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    await new Promise<void>((resolve) => standIn.server.close(() => resolve()));
  }
}

async function main(): Promise<void> {
  await checkHelper();
  await checkRoutes();
  await checkRealRoutes();
  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) FAILED.`}`);
  process.exit(failures ? 1 : 0);
}

void main();
