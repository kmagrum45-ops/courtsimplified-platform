import { retrievalSideOf, sideWordOf, type RetrievalSide } from "@/src/lib/case-system/caseFile/side";
import { caseDeadlineFacts, caseStageLine } from "@/src/lib/case-system/caseFile/stepDeadlines";
import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
import { NextRequest, NextResponse } from "next/server";

import { ANSWER_TIME_MS, checkedAnswer, checkedAnswerView } from "@/src/lib/case-system/retrieval/checkedAnswer";
import { findingsView } from "@/src/lib/case-system/retrieval/findingsView";
import { researchQuestion } from "@/src/lib/case-system/retrieval/researchQuestion";
import { fileSourceRequests } from "@/src/lib/case-system/retrieval/sourceRequests";
import { hasConfiguredServerAi } from "@/src/lib/case-system/intelligence/serverAiConfiguration";
import { assistantLawEnabled, checkedAnswersEnabled, plainExplanationsEnabled } from "@/src/lib/content-library/phaseScope";
import type { SwitchViewer } from "@/src/lib/case-system/policy/switches";
import { getAuthenticatedOwnedCase, getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";
import { caseFactsText, readCaseRecord } from "@/src/lib/case-system/caseRecord";
import { allDateQuestions } from "@/src/lib/case-system/casePosition";
import { UUID_PATTERN } from "@/src/lib/case-system/events/caseEventRequest";
import { findStage } from "@/src/lib/case-system/stage-map/stageMap";

/**
 * "The law on your question" for the Court Assistant: one question, researched
 * (retrieval/researchQuestion.ts), answered with the provisions' own words and
 * the quotes code found in them -- or a plain "our library does not have this
 * yet", with the missing law filed as a source request. Called beside the
 * assistant's own reply, so the reply is never held up by it.
 *
 * Signed-in only, like every route that sends a person's words to a model.
 */

export const runtime = "nodejs";
// 300 s, Vercel's limit with Fluid compute: a thorough checked answer takes up to
// ANSWER_TIME_MS, and the research fallback gets what is left (2026-10-07).
export const maxDuration = 300;

const MAX_QUESTION = 1_000;
const MAX_STORY = 8_000;
const COURTS = new Set(["small-claims", "civil", "family"]);

type Body = {
  question: string;
  story?: string;
  courtPath: "small-claims" | "civil" | "family";
  side?: string;
  caseId?: string;
  /** The person's earlier messages in this conversation, oldest first. */
  earlier?: string[];
};

const MAX_EARLIER = 4;

/**
 * A follow-up read with the conversation it belongs to (2026-10-09, the owner
 * comparing OpenCase: "It happened in Ottawa" was answered on its own, as if
 * nothing came before it). The person's earlier messages go with the question,
 * marked as earlier, so the answer and the search both know what it follows.
 * Only the person's own words: never the site's replies, which are not facts.
 */
export function questionInConversation(question: string, earlier: readonly string[] = []): string {
  const before = earlier.map((text) => text.trim()).filter(Boolean).slice(-MAX_EARLIER);
  if (before.length === 0) return question;
  return `${question}\n\n(This follows what they wrote earlier in the conversation, oldest first:\n${before
    .map((text) => `- ${text.slice(0, MAX_QUESTION)}`)
    .join("\n")})`;
}

export function isBody(value: unknown): value is Body {
  if (!value || typeof value !== "object") return false;
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => !["question", "story", "courtPath", "side", "caseId", "earlier"].includes(key))) return false;
  return (
    typeof body.question === "string" &&
    body.question.trim().length >= 3 &&
    body.question.length <= MAX_QUESTION &&
    (body.story === undefined || (typeof body.story === "string" && body.story.length <= MAX_STORY)) &&
    typeof body.courtPath === "string" &&
    COURTS.has(body.courtPath) &&
    (body.side === undefined || (typeof body.side === "string" && body.side.length <= 40)) &&
    (body.caseId === undefined || (typeof body.caseId === "string" && UUID_PATTERN.test(body.caseId))) &&
    (body.earlier === undefined ||
      (Array.isArray(body.earlier) &&
        body.earlier.length <= MAX_EARLIER &&
        body.earlier.every((text) => typeof text === "string" && text.length <= MAX_QUESTION)))
  );
}

type Dependencies = {
  authenticate: typeof getAuthenticatedUser;
  research: typeof researchQuestion;
  /** 2026-10-07: the checked answer (retrieval/checkedAnswer.ts). */
  answer: typeof checkedAnswer;
  /** The checkedAnswers switch for this viewer. */
  answerEnabled: (viewer: SwitchViewer) => boolean;
  fileRequests: typeof fileSourceRequests;
  /** The assistantLaw switch for this viewer (null: a guest). */
  enabled: (viewer: SwitchViewer) => boolean;
  hasAi: () => boolean;
  /**
   * 2026-10-08 (master plan Phase 1): the person's saved case, so the answer
   * knows what is already recorded -- their story and their confirmed side,
   * step and dates -- read from the case they own, never from the request.
   * Null when there is no saved case or it is not theirs.
   */
  loadCase: (request: NextRequest, user: { id: string }, caseId: string) => Promise<{ story: string; facts: string; side?: RetrievalSide | null } | null>;
};

export function createAssistantLawPost(overrides: Partial<Dependencies> = {}) {
  const deps: Dependencies = {
    authenticate: getAuthenticatedUser,
    research: researchQuestion,
    answer: checkedAnswer,
    answerEnabled: (viewer) => checkedAnswersEnabled(undefined, viewer),
    fileRequests: fileSourceRequests,
    enabled: (viewer) => assistantLawEnabled(undefined, viewer),
    hasAi: hasConfiguredServerAi,
    loadCase: async (request, user, caseId) => {
      const owned = (await getAuthenticatedOwnedCase(request, user as never, caseId).catch(() => null)) as
        | { master_result?: unknown; court_path?: string | null }
        | null;
      if (!owned) return null;
      const master = (owned.master_result && typeof owned.master_result === "object" ? owned.master_result : {}) as Record<string, unknown>;
      const record = readCaseRecord(master, owned.court_path);
      return {
        // The case's story from its one owner (caseFile.ts storyOfFile, through the case record; Part 1.4).
        story: record.story,
        // The saved case's side (the one owner), so the chat is never told two sides in one request.
        side: retrievalSideOf(record.side?.value),
        facts: caseFactsText(record, {
          stepTitle: (id) => caseStageLine(master, owned.court_path ?? null, id) ?? findStage(id)?.title,
          deadlines: (id) => caseDeadlineFacts(master, owned.court_path ?? null, id),
          dateQuestion: (id) => allDateQuestions().find((question) => question.id === id)?.question,
        }),
      };
    },
    ...overrides,
  };
  return async function assistantLawPost(request: NextRequest) {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ ok: false, error: "A valid request body is required." }, { status: 400 });
    }
    if (!isBody(body)) return NextResponse.json({ ok: false, error: "A valid request body is required." }, { status: 400 });
    // The signed-in user first, so "owner" is decided for this viewer (a guest: off). The token is all it reads.
    const user = await deps.authenticate(request).catch(() => null);
    if (!deps.enabled(user) || !deps.hasAi()) return NextResponse.json({ ok: true, findings: [], skipped: "off" });
    if (!user) return NextResponse.json({ ok: true, findings: [], skipped: "sign-in" });
    // The saved case, when there is one: its story replaces the request's, and
    // what it records is added under its own heading.
    const saved = body.caseId ? await deps.loadCase(request, user as { id: string }, body.caseId).catch(() => null) : null;
    const story = (saved?.story || body.story || "").slice(0, MAX_STORY);

    // 2026-10-07: answer first, checked statement by statement against the
    // official text. When that gives an answer (or a decline, or "outside
    // what we cover"), it is the reply; otherwise the research step runs as
    // before, so a person always gets the law the library holds.
    // The saved case's side when there is one; the request's (normalised by the owner) only when the case holds none.
    const side = saved?.side ?? retrievalSideOf(sideWordOf(body.side));
    const input = {
      question: questionInConversation(body.question, body.earlier),
      ...(story ? { story } : {}),
      courtPath: body.courtPath,
      ...(saved?.facts ? { facts: saved.facts } : {}),
      ...(side ? { side } : {}),
    };
    const started = Date.now();
    if (deps.answerEnabled(user)) {
      const answer = await deps.answer(input, { timeoutMs: ANSWER_TIME_MS }).catch(() => null);
      if (answer?.missingLaw.length) await deps.fileRequests(answer.missingLaw, { courtPath: body.courtPath });
      if (answer && (answer.status === "answered" || answer.status === "outside-scope" || answer.declinedToJudge)) {
        return NextResponse.json({ ok: true, findings: [], answer: checkedAnswerView(answer) });
      }
    }

    // Whatever time the answer used comes off the research step's, so the
    // reply stays inside maxDuration.
    const result = await deps.research(input, { timeoutMs: Math.max(20_000, 270_000 - (Date.now() - started)) });
    if (result.sourceRequests.length > 0) {
      await deps.fileRequests(result.sourceRequests, { courtPath: body.courtPath });
    }
    return NextResponse.json({
      ok: true,
      findings: findingsView(result, plainExplanationsEnabled(undefined, user)),
      ...(result.skipped ? { skipped: result.skipped } : {}),
    });
  };
}

export const POST = withConfirmedGuidance(createAssistantLawPost(), {"currentAnalysis":true});
