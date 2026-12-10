import { refuseUnlessSignedIn } from "@/src/lib/supabase/serverAuth";
import { withRequestNames } from "@/src/lib/security/requestNames";
import { NextResponse } from "next/server";
import { getAuthenticatedOwnedCase, getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";
import { aiLimitResponse } from "@/src/lib/security/aiRouteGuard";

import { checkedAnswerView } from "@/src/lib/case-system/retrieval/checkedAnswer";
import { fileSourceRequests } from "@/src/lib/case-system/retrieval/sourceRequests";
import { hasConfiguredServerAi } from "@/src/lib/case-system/intelligence/serverAiConfiguration";
import { understandCase, understandInputOfSavedCase } from "@/src/lib/case-system/understanding/understandCase";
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
 */

export const runtime = "nodejs";
// The reasoning call (up to 110 s) and the checking (up to 150 s) inside
// Vercel's 300 s limit.
export const maxDuration = 300;

/**
 * Step timings, a step's name and milliseconds only (never a word of the request): where the reading's request spends its
 * time. Added 10 Dec 2026 because main's acceptance runs stalled before this route's model call for 20 to 40 minutes at a
 * time with nothing logged (ai_call_log: no reading row in those windows, one safety row per story).
 */
function timer(): (step: string) => void {
  const started = Date.now();
  return (step) => console.info(`[understand-timing] ${step} ${Date.now() - started}ms`);
}

async function postUnlabelled(request: Request) {
  const mark = timer();
  mark("names-read");
  const refused = await refuseUnlessSignedIn(request); if (refused) return refused;
  mark("signed-in");
  // Per-visitor and daily AI limits (2026-10-14 audit, aiRateLimit.ts).
  const limited = await aiLimitResponse(request, "understand");
  mark("limit");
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
  mark("body");
  const user = await getAuthenticatedUser(request);
  mark("user");
  if (!user) return NextResponse.json({ ok: false, error: "Sign in to continue.", signInRequired: true }, { status: 401 });
  if (!caseUnderstandingEnabled() || !hasConfiguredServerAi()) return NextResponse.json({ ok: true, skipped: "off" });

  // Everything the reading is told comes from the SAVED case, through the one builder (rule R5, 7 Dec 2026): the page saves first and
  // sends only the case id, so the AI and every page read the same record. The browser's copy of a fact is never read here.
  const owned = await getAuthenticatedOwnedCase(request, user, body.caseId).catch(() => null);
  mark("case");
  if (!owned) return NextResponse.json({ ok: false, error: "The case could not be found." }, { status: 404 });
  // THE SERVER ENFORCES THE HALT (site owner, 8 Dec 2026, decision 3): a case with the halt marker or a danger result is not read.
  if (caseHalted(owned.master_result)) return haltedResponse();
  const input = understandInputOfSavedCase(owned.master_result);
  if (!input) return NextResponse.json({ ok: true, skipped: "unavailable" });
  const inputError = understandingInputError(input.story, input.city ?? "", input.answers ?? []);
  if (inputError) return NextResponse.json({ ok: false, error: inputError }, { status: 400 });
  // The check runs again here, on the saved story, before it is read (decision 3: "if the check itself fails twice ... the
  // check runs again at the next step; the site never moves on silently without a check"). The page's own check may have
  // failed; this one records its result with the case (analysisSafetyGate.ts) and stops the reading on immediate danger.
  // The record's court is the court the reading was given (the menu's choice), never the saved column read here.
  const safety = await checkStoryBeforeAnalysis(request, { court: input.chosenCourt ?? "not chosen", storyText: input.story, userId: user.id, caseId: body.caseId, aiAvailable: true });
  mark("safety");
  if (safety.classification === "immediate-danger") return haltedResponse();

  const result = await understandCase(input, { signal: request.signal, intakeOnly: true });
  mark(`reading-${result.status}`);
  if (result.status !== "understood") return NextResponse.json({ ok: true, skipped: "unavailable" });

  // Law the library does not hold yet becomes a source request, as on every
  // checked answer.
  if (result.answer.missingLaw.length) {
    const court = result.understanding.mainCourt;
    await fileSourceRequests(result.answer.missingLaw, {
      courtPath: court === "small-claims" || court === "family" ? court : "civil",
    }).catch(() => undefined);
  }
  return NextResponse.json({
    ok: true,
    understanding: result.understanding,
    answer: checkedAnswerView(result.answer),
  });
}

// Names never go to the model: every model call here labels the names the request carries (requestNames.ts).
const labelled = withRequestNames(postUnlabelled);
export async function POST(request: Request) {
  const started = Date.now();
  console.info("[understand-timing] received 0ms");
  try {
    return await labelled(request);
  } finally {
    console.info(`[understand-timing] answered ${Date.now() - started}ms`);
  }
}
