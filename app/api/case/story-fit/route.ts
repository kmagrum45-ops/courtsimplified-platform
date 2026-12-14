import { withConfirmedGuidance } from "@/src/lib/security/intakeGuidanceGate";
import { NextResponse } from "next/server";

import { UUID_PATTERN } from "@/src/lib/case-system/events/caseEventRequest";
import { caseFileOfMaster } from "@/src/lib/case-system/caseFile/caseFileOfMaster";
import { storyFitList, storyFitOf, storyOfFit, type StoryFit, type StoryFitList } from "@/src/lib/case-system/results/storyFit";
import { readStoryFit } from "@/src/lib/case-system/results/storyFitModel";
import { hasConfiguredServerAi } from "@/src/lib/case-system/intelligence/serverAiConfiguration";
import { featureOn, type SwitchViewer } from "@/src/lib/case-system/policy/switches";
import { getAuthenticatedOwnedCase, getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";

/**
 * POST /api/case/story-fit { caseId } (site owner, 14 Dec 2026, round 3.5): which of the kind's library items fit the
 * person's story, and the part of the kind's name the story names, read by one small AI call after the kind is set
 * (results/storyFitModel.ts). READS ONLY: page 2 writes what it returns into the case file through the one writer
 * (app/builder/_flow/useStoryFit.ts, flow.storyFit), with the kind and the story it was read for. Asked again only when
 * the story or the kind changes: a fit the case already holds for both is returned with no AI call (rule 4).
 *
 * Signed in, the case's owner only, behind the storyFit switch. The story and the kind are the saved case's own record
 * (caseFileOfMaster), never the request's. Nothing here decides anything: with no fit (off, a guest, no AI, the call
 * failed or timed out) the page shows the full list, as before (rule 3).
 */
export const maxDuration = 60;

type OwnedCase = { master_result?: unknown };

type Dependencies = {
  enabled: (viewer: SwitchViewer) => boolean;
  hasAi: () => boolean;
  authenticate: (request: Request) => Promise<{ id: string; email?: string | null } | null>;
  ownedCase: (request: Request, user: { id: string }, caseId: string) => Promise<OwnedCase | null>;
  read: (story: string, list: StoryFitList, caseId: string) => Promise<StoryFit | null>;
};

export function createStoryFitPost(overrides: Partial<Dependencies> = {}) {
  const deps: Dependencies = {
    enabled: (viewer) => featureOn("storyFit", { viewer }),
    hasAi: hasConfiguredServerAi,
    authenticate: async (request) => (await getAuthenticatedUser(request)) as { id: string; email?: string | null } | null,
    ownedCase: async (request, user, caseId) => (await getAuthenticatedOwnedCase(request, user as never, caseId)) as OwnedCase | null,
    read: (story, list, caseId) => readStoryFit(story, list, { caseId, apiKey: process.env.OPENAI_API_KEY ?? "" }),
    ...overrides,
  };

  return async function storyFitPost(request: Request) {
    const user = await deps.authenticate(request).catch(() => null);
    if (!deps.enabled(user)) return NextResponse.json({ ok: true, fit: null, skipped: "off" });
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ ok: false, error: "A valid request body is required." }, { status: 400 });
    }
    const caseId = typeof body.caseId === "string" ? body.caseId : "";
    if (!UUID_PATTERN.test(caseId) || Object.keys(body).some((key) => key !== "caseId")) {
      return NextResponse.json({ ok: false, error: "A saved case is required." }, { status: 400 });
    }
    if (!user) return NextResponse.json({ ok: true, fit: null, skipped: "signed-out" });
    const owned = await deps.ownedCase(request, user, caseId).catch(() => null);
    if (!owned) return NextResponse.json({ ok: false, error: "The case could not be found." }, { status: 404 });

    const file = caseFileOfMaster(owned.master_result);
    const list = storyFitList(file);
    const story = storyOfFit(file);
    if (!list || story.length < 20) return NextResponse.json({ ok: true, fit: null, skipped: "nothing-to-fit" });
    // Once per case: a fit the case already holds for this kind and this story is the answer, with no AI call (rule 4).
    const held = storyFitOf(file);
    if (held) return NextResponse.json({ ok: true, fit: held, reused: true });
    if (!deps.hasAi()) return NextResponse.json({ ok: true, fit: null, skipped: "no-ai" });

    const fit = await deps.read(story, list, caseId).catch(() => null);
    // Failed, ran out of time or chose nothing in the list: the full list shows (rule 3).
    if (!fit) return NextResponse.json({ ok: true, fit: null, skipped: "read-failed" });
    return NextResponse.json({ ok: true, fit: { ...fit, readAt: new Date().toISOString() } });
  };
}

// Small Claims only (the kind is a Small Claims kind); behind the confirmed-intake gate, which also runs the request inside
// the case's names so none reaches the model as typed (requestNames.ts).
export const POST = withConfirmedGuidance(createStoryFitPost(), { currentAnalysis: true });
