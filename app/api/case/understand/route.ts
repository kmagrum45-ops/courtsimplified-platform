import { refuseUnlessSignedIn } from "@/src/lib/supabase/serverAuth";
import { withRequestNames } from "@/src/lib/security/requestNames";
import { NextResponse } from "next/server";
import { authenticatedCaseClient, getAuthenticatedOwnedCase, getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";
import { updateMasterResult } from "@/src/lib/case-system/updateCaseRecord";
import { aiLimitResponse } from "@/src/lib/security/aiRouteGuard";

import { checkedAnswerView } from "@/src/lib/case-system/retrieval/checkedAnswer";
import { fileSourceRequests } from "@/src/lib/case-system/retrieval/sourceRequests";
import { hasConfiguredServerAi } from "@/src/lib/case-system/intelligence/serverAiConfiguration";
import { reasonWithModel, understandCase, understandInputOfSavedCase, INTAKE_READING_TIME_MS } from "@/src/lib/case-system/understanding/understandCase";
import { logAiFailure } from "@/src/lib/logging/aiFailureLog";
import { caseUnderstandingEnabled } from "@/src/lib/content-library/phaseScope";
import { understandingInputError, isUnderstandingBody } from "@/src/lib/case-system/understanding/understandInput";
import { caseHalted } from "@/src/lib/case-system/intake/dangerWords";
import { checkStoryBeforeAnalysis, haltedResponse } from "@/src/lib/case-system/intake/analysisSafetyGate";

/**
 * The front door's reading of a person's story (site owner, 2026-10-14):
 * understandCase reasons about the whole story, and every legal point is
 * checked against the official text before it is returned. Replaces the
 * court-path labels and fixed notes at the front door; /api/classify-court-path
 * stays as the fallback when this is off or unavailable.
 *
 * Signed in, and only the case's owner: the body names the saved case
 * ({ caseId }), and the story, city, home answers, court and the nine facts
 * are read from that saved case through the one builder (rule R5, 7 Dec 2026;
 * understandCase.ts understandInputOfSavedCase), never from the request.
 *
 * THE READING IS KEPT FOR THE PAGE (site owner, 21 Dec 2026, after production case c0fcf711: the reading ended valid after
 * 102.5 s, 20 s after page 1 had stopped waiting, and was thrown away). The reading goes on when the page's request drops (no
 * request.signal), and its result is kept on the case under the page's reading id (master_result.intakeReading, one key,
 * through updateMasterResult), so GET ?caseId=&readingId= hands it to the page, which fills itself in. A hand-over only: no
 * screen reads it; the page copies the reading into its own home.understood, and its next save drops this key.
 */

export const runtime = "nodejs";
// The reasoning call (up to 110 s) and the checking (up to 150 s) inside
// Vercel's 300 s limit.
export const maxDuration = 300;

async function postUnlabelled(request: Request) {
  const refused = await refuseUnlessSignedIn(request); if (refused) return refused;
  // Per-visitor and daily AI limits (2026-10-14 audit, aiRateLimit.ts).
  const limited = await aiLimitResponse(request, "understand");
  if (limited) return limited;

  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 120_000) return NextResponse.json({ ok: false, error: "This request is too long. Your answers have not been processed." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "A valid request body is required." }, { status: 400 });
  }
  if (!isUnderstandingBody(body)) return NextResponse.json({ ok: false, error: "A valid request body is required." }, { status: 400 });
  const user = await getAuthenticatedUser(request);
  if (!user) return NextResponse.json({ ok: false, error: "Sign in to continue.", signInRequired: true }, { status: 401 });
  if (!caseUnderstandingEnabled(undefined, user) || !hasConfiguredServerAi()) return NextResponse.json({ ok: true, skipped: "off" });

  // Everything the reading is told comes from the SAVED case, through the one builder (rule R5, 7 Dec 2026): the page saves first and
  // sends only the case id, so the AI and every page read the same record. The browser's copy of a fact is never read here.
  const owned = await getAuthenticatedOwnedCase(request, user, body.caseId).catch(() => null);
  if (!owned) return NextResponse.json({ ok: false, error: "The case could not be found." }, { status: 404 });
  // THE SERVER ENFORCES THE HALT (site owner, 8 Dec 2026, decision 3): a case with the halt marker or a danger result is not read.
  if (caseHalted(owned.master_result)) return haltedResponse();
  const input = understandInputOfSavedCase(owned.master_result);
  if (!input) { await keepReading(request, user.id, body, { stopped: "unfinished" }); return NextResponse.json({ ok: true, skipped: "unavailable" }); }
  const inputError = understandingInputError(input.story, input.city ?? "", input.answers ?? []);
  if (inputError) return NextResponse.json({ ok: false, error: inputError }, { status: 400 });
  // The check runs again here, on the saved story, before it is read (decision 3: "if the check itself fails twice ... the
  // check runs again at the next step; the site never moves on silently without a check"). The page's own check may have
  // failed; this one records its result with the case (analysisSafetyGate.ts) and stops the reading on immediate danger.
  // The record's court is the court the reading was given (the menu's choice), never the saved column read here.
  const safety = await checkStoryBeforeAnalysis(request, { court: input.chosenCourt ?? "not chosen", storyText: input.story, userId: user.id, caseId: body.caseId, aiAvailable: true });
  if (safety.classification === "immediate-danger") return haltedResponse();

  // Page 1 waits up to 240 s (usualWait.ts READING_LAST_WAIT_MS); the one call may run to INTAKE_READING_TIME_MS (site owner, 20 Dec
  // 2026). No request.signal: the reading goes on if the page's request drops, and is kept for the page (21 Dec 2026).
  // The same reasoner understandCase uses by default for page 1 (reasonWithModel, no signal, INTAKE_READING_TIME_MS, intake
  // only), passed in only to keep its error for the log line (site owner, 28 Dec 2026, item 2): understandCase.ts keeps none.
  let readingFailure: unknown = undefined;
  const reason = (story: string, chosenCourt?: Parameters<typeof reasonWithModel>[1]) =>
    reasonWithModel(story, chosenCourt, undefined, INTAKE_READING_TIME_MS, true).catch((error: unknown) => { readingFailure = error; throw error; });
  const result = await understandCase(input, { intakeOnly: true, understandMs: INTAKE_READING_TIME_MS, reason });
  if (result.status !== "understood") {
    logAiFailure("reading", readingFailure);
    const stopped = result.cause === "service" ? "service" : "unfinished";
    await keepReading(request, user.id, body, { stopped });
    return NextResponse.json({ ok: true, skipped: "unavailable", ...(stopped === "service" ? { cause: "service" } : {}) });
  }

  // Law the library does not hold yet becomes a source request, as on every
  // checked answer.
  if (result.answer.missingLaw.length) {
    const court = result.understanding.mainCourt;
    await fileSourceRequests(result.answer.missingLaw, {
      courtPath: court === "small-claims" || court === "family" ? court : "civil",
    }).catch(() => undefined);
  }
  const reading = { understanding: result.understanding, answer: checkedAnswerView(result.answer) };
  await keepReading(request, user.id, body, reading);
  return NextResponse.json({ ok: true, ...reading });
}

/** Keeps this reading's result on the case for GET, under the page's reading id; never stops the reply if it cannot. */
async function keepReading(request: Request, userId: string, body: { caseId: string; readingId?: string }, outcome: Record<string, unknown>): Promise<void> {
  if (!body.readingId) return;
  const supabase = authenticatedCaseClient(request);
  if (!supabase) return;
  const kept = { readingId: body.readingId, at: new Date().toISOString(), ...outcome };
  await updateMasterResult(supabase, { caseId: body.caseId, userId }, (current) => ({ ...current, intakeReading: kept })).catch(() => undefined);
}

/**
 * The page asks for a reading it started (?caseId=&readingId=, both UUIDs) when its own request dropped: the kept result, or
 * `pending` while the reading is still going (or was never kept). Only the case's owner; nothing is read again.
 */
async function getUnlabelled(request: Request) {
  const refused = await refuseUnlessSignedIn(request); if (refused) return refused;
  const params = new URL(request.url).searchParams;
  const body = { caseId: params.get("caseId") ?? "", readingId: params.get("readingId") ?? "" };
  if (!isUnderstandingBody(body)) return NextResponse.json({ ok: false, error: "A valid request is required." }, { status: 400 });
  const user = await getAuthenticatedUser(request);
  if (!user) return NextResponse.json({ ok: false, error: "Sign in to continue.", signInRequired: true }, { status: 401 });
  const owned = await getAuthenticatedOwnedCase(request, user, body.caseId, { masterKeys: ["intakeReading"] }).catch(() => null);
  if (!owned) return NextResponse.json({ ok: false, error: "The case could not be found." }, { status: 404 });
  const kept = (owned.master_result as { intakeReading?: Record<string, unknown> }).intakeReading;
  if (!kept || kept.readingId !== body.readingId) return NextResponse.json({ ok: true, pending: true });
  if (kept.stopped === "service") return NextResponse.json({ ok: true, skipped: "unavailable", cause: "service" });
  if (kept.stopped) return NextResponse.json({ ok: true, skipped: "unavailable" });
  return NextResponse.json({ ok: true, understanding: kept.understanding, answer: kept.answer });
}

// Names never go to the model: every model call here labels the names the request carries (requestNames.ts).
export const POST = withRequestNames(postUnlabelled);
export const GET = getUnlabelled;
