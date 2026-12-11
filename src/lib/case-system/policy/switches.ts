/**
 * EVERY FEATURE SWITCH, IN ONE FILE (site owner, 11 Dec 2026).
 *
 * "ONE PLACE: move every feature switch into the code, one file ... each with a state: "everyone", "owner" ... or "off".
 * Pages and routes read only that file; delete the env-var reads for features (env keeps only secrets, keys and AI effort
 * settings). A check fails if any code reads a feature env var directly." -- site owner, 11 Dec 2026.
 *
 * Each switch has:
 *   - state: "everyone" (on for every visitor), "owner" (on only for an account in OWNER_ACCOUNTS, read on the server),
 *     or "off";
 *   - reason: who decided the state, when, and why;
 *   - turnsOn: what the switch turns on, in plain words;
 *   - needs: the switches it depends on. A switch is on only when every switch it needs is on too.
 *
 * NOT SWITCHES, and nothing here can turn them off (owner, 11 Dec 2026): the safety check and halt; the "[NEEDS LICENSEE
 * REVIEW" placeholders, always hidden (content-library/outputGuard.ts); the grounding checks on AI answers; and CLAUDE.md
 * s. 4's ban on grading a case. test:a2i-scope fails if one is added here.
 *
 * How a page or route asks:
 *   - a route or server module: featureOn(name, { viewer }) -- with the signed-in user, when the route has one;
 *   - a page deciding whether to call a route: mayAskServer(name) -- the route then decides "owner" with the viewer;
 *   - a page showing something no route decides: shownWithoutServer(name) -- on only for "everyone".
 *
 * Pure TypeScript with no server-only import, so client components can import it. The owner list is read only on the
 * server (ownerAccounts); on the client it is empty, so "owner" never shows a client-only display.
 *
 * Test runs: the desktop, phone and preview runs build this file as it is. The all-off run
 * (courtsimplified-acceptance.yml, switches=all-off) rewrites every state to "off" first (scripts/ci/switchesAllOff.mjs),
 * so keep each `state:` on its own line.
 *
 * Checked by npm run test:a2i-scope (scripts/verification/verifyA2iScope.ts).
 */

export type SwitchState = "everyone" | "owner" | "off";

export const SWITCH_STATES: readonly SwitchState[] = ["everyone", "owner", "off"];

export type FeatureSwitch = {
  state: SwitchState;
  reason: string;
  turnsOn: string;
  needs?: readonly string[];
};

const BUILDING = "owner, 11 Dec 2026: everything on while building and testing";

export const FEATURE_SWITCHES = {
  // ---- AI wording and the law shown with it ----
  aiTextToUsers: {
    state: "everyone",
    reason: BUILDING,
    turnsOn:
      "Sentences the AI wrote about the person's case are shown to them. Off, every sentence comes from the code-written " +
      "analysis (courtSimplifiedBrain.ts buildCodeWrittenCognition).",
  },
  appliedLaw: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "\"The law behind this\": the provisions the analysis rests on, with quotes checked against the official text.",
  },
  plainExplanations: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "\"Explain in plain words\" under each provision, checked by a second AI call and by code.",
    needs: ["aiTextToUsers"],
  },
  fullAnalysis: {
    state: "everyone",
    reason: BUILDING,
    turnsOn:
      "The full intake analysis, with the research step and the checked answer inside it. Off, the analysis is the fast " +
      "one: one meaning search and one analysis call.",
  },
  researchStep: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "Several rounds of legal research before the analysis (\"What we looked into\").",
  },
  sourcedQuestions: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "The server writes follow-up questions from the law the research step read (retrieval/sourcedQuestions.ts).",
    needs: ["aiTextToUsers", "researchStep"],
  },
  assistantLaw: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "\"The law on your question\" in the Court Assistant: each question researched and answered with the provisions.",
    needs: ["appliedLaw", "researchStep"],
  },
  checkedAnswers: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "Plain answers to the person's question or story, each statement shown only once checked against the law.",
    needs: ["aiTextToUsers", "appliedLaw"],
  },
  strategy: {
    state: "everyone",
    reason: BUILDING,
    turnsOn:
      "Case strategy (CLAUDE.md s. 3): the strategy panel, and \"What the other side may raise\" on the results for the " +
      "person suing. Never a grade of the case.",
    needs: ["checkedAnswers"],
  },
  caseUnderstanding: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "At the front door the AI reads the whole story, and every legal point it makes goes through the checked answer.",
    needs: ["checkedAnswers"],
  },
  caseReader: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "The AI reads the person's whole account and reports their side, events and dates, with checked quotes.",
    needs: ["aiTextToUsers"],
  },
  documentAnalysis: {
    state: "everyone",
    reason:
      `${BUILDING}. Recorded fact, not a gate: ZDR_CONFIRMED_AT (case-workspace/aiAnalysis.ts) is still null, so OpenAI ` +
      "has not confirmed in writing that zero data retention covers uploaded documents.",
    turnsOn: "Uploaded documents are sent to the AI for suggestions and for help with a court decision.",
  },
  formCompletion: {
    state: "everyone",
    reason: `${BUILDING}. Not an A2I approval (a2iScope.ts records none).`,
    turnsOn: "Official court forms filled from the case record, and drafts of claims and responding documents.",
  },

  // ---- Courts open ----
  familyCourt: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "Family cases can be started and completed.",
  },
  civilCourt: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "Superior Court (civil) cases can be started and completed.",
  },

  // ---- The A2I capabilities (a2iScope.ts holds their tier and any approval) ----
  caseReviewGaps: {
    state: "everyone",
    reason: BUILDING,
    turnsOn: "The AI reads the confirmed case and points out what is missing, unclear or inconsistent in the record.",
  },
  claimElementMapping: {
    state: "everyone",
    reason: `${BUILDING}. Not an A2I approval (a2iScope.ts records none).`,
    turnsOn: "Which kinds of claim the confirmed facts may raise, and what such a claim generally requires.",
  },
  wordingHelp: {
    state: "everyone",
    reason: `${BUILDING}. Not an A2I approval (a2iScope.ts records none).`,
    turnsOn: "Draft wording for the reasons section of the person's court form, from their confirmed facts.",
  },
  amountItemization: {
    state: "everyone",
    reason: `${BUILDING}. Not an A2I approval (a2iScope.ts records none).`,
    turnsOn: "The amount claimed built line by line from the person's own receipts, quotes and invoices.",
  },
  caseSpecificDeadlines: {
    state: "everyone",
    reason: `${BUILDING}. Not an A2I approval (a2iScope.ts records none).`,
    turnsOn: "Deadlines counted from the person's own confirmed dates.",
  },
  answerLegalQuestions: {
    state: "everyone",
    reason: `${BUILDING}. Not an A2I approval (a2iScope.ts records none).`,
    turnsOn:
      "A question about what the law is goes on to the guidance instead of the fixed deflection; a request to judge the " +
      "case is still turned aside.",
  },

  // ---- Held off by the owner ----
  aiWrittenQuestions: {
    state: "off",
    reason: "owner, 19 Nov 2026, confirmed 11 Dec: AI-written question text stays off",
    turnsOn: "The follow-up questions the AI wrote are shown to the person in its own words (SourcedQuestions.tsx).",
    needs: ["sourcedQuestions"],
  },
  licenseeApprovedOnly: {
    state: "off",
    reason: "owner, 11 Dec 2026: 0 licensee approvals; flip before launch",
    turnsOn:
      "Only library text a licensee has approved is served (licenseeReview.ts). On today, it would hide every library " +
      "text, since none is approved yet.",
  },
} as const satisfies Record<string, FeatureSwitch>;

export type FeatureName = keyof typeof FEATURE_SWITCHES;

export const FEATURE_NAMES = Object.keys(FEATURE_SWITCHES) as FeatureName[];

export type SwitchStates = Partial<Record<FeatureName, SwitchState>>;

export type SwitchViewer = { email?: string | null } | null | undefined;

export type SwitchOptions = { states?: SwitchStates; viewer?: SwitchViewer };

/**
 * The owner accounts: the server-only env var OWNER_ACCOUNTS, comma-separated emails, compared case-insensitively. Set on
 * Vercel by the owner; never in the repository. Empty in the browser.
 */
export function ownerAccounts(): string[] {
  if (typeof window !== "undefined") return [];
  const raw = typeof process !== "undefined" ? process.env.OWNER_ACCOUNTS : undefined;
  return (raw ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

function isOwner(viewer: SwitchViewer): boolean {
  const email = viewer?.email?.trim().toLowerCase();
  return Boolean(email) && ownerAccounts().includes(email as string);
}

function stateOf(name: FeatureName, states?: SwitchStates): SwitchState {
  return states?.[name] ?? (FEATURE_SWITCHES[name] as FeatureSwitch).state;
}

function needsOf(name: FeatureName): FeatureName[] {
  return ((FEATURE_SWITCHES[name] as FeatureSwitch).needs ?? []) as FeatureName[];
}

/** The switch and every switch it needs, each once. */
function chainOf(name: FeatureName): FeatureName[] {
  const seen = new Set<FeatureName>();
  const visit = (current: FeatureName) => {
    if (seen.has(current) || !(current in FEATURE_SWITCHES)) return;
    seen.add(current);
    needsOf(current).forEach(visit);
  };
  visit(name);
  return [...seen];
}

/**
 * The one rule. "everyone": on. "off": off. "owner": on only when the viewer's email is in ownerAccounts(). Then every
 * switch it needs must be on too, with the same options. Anything else (an unknown state, an unknown name) is off.
 */
export function featureOn(name: FeatureName, opts: SwitchOptions = {}): boolean {
  if (!(name in FEATURE_SWITCHES)) return false;
  return chainOf(name).every((current) => {
    const state = stateOf(current, opts.states);
    if (state === "everyone") return true;
    if (state === "owner") return isOwner(opts.viewer);
    return false;
  });
}

/**
 * For a page deciding whether to call a route: true unless the switch, or one it needs, is "off". The route then decides
 * "owner" with the signed-in viewer.
 */
export function mayAskServer(name: FeatureName, states?: SwitchStates): boolean {
  if (!(name in FEATURE_SWITCHES)) return false;
  return chainOf(name).every((current) => {
    const state = stateOf(current, states);
    return state === "everyone" || state === "owner";
  });
}

/**
 * For a display that never asks a server: true only when the switch, and every one it needs, is "everyone" (the browser
 * cannot know the owner list).
 */
export function shownWithoutServer(name: FeatureName, states?: SwitchStates): boolean {
  if (!(name in FEATURE_SWITCHES)) return false;
  return chainOf(name).every((current) => stateOf(current, states) === "everyone");
}
