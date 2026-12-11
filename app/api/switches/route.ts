import { NextResponse } from "next/server";

import { FEATURE_NAMES, featureOn, notSwitchedOff, type FeatureName } from "@/src/lib/case-system/policy/switches";
import { getAuthenticatedUser } from "@/src/lib/supabase/serverAuth";

/**
 * GET /api/switches?name=strategy -> { ok: true, on: boolean }
 *
 * Is one feature switch (policy/switches.ts) on for this request's signed-in viewer? For a display that has no route of
 * its own to ask before it shows (the "Case strategy (beta)" card shows before anyone clicks), so a switch set to
 * "owner" shows it only to an owner account (OWNER_ACCOUNTS, read here on the server) and never to everyone.
 * app/_components/useFeatureOn.ts asks it only for "owner": "everyone" and "off" are known in the browser.
 *
 * Reads the bearer token only; a guest is off for "owner". Says nothing else: no state, no reason, no owner list.
 */
export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name") ?? "";
  if (!(FEATURE_NAMES as string[]).includes(name)) return NextResponse.json({ ok: false, error: "Not a switch." }, { status: 400 });
  const feature = name as FeatureName;
  if (!notSwitchedOff(feature)) return NextResponse.json({ ok: true, on: false });
  const viewer = await getAuthenticatedUser(request).catch(() => null);
  return NextResponse.json({ ok: true, on: featureOn(feature, { viewer }) }, { headers: { "Cache-Control": "no-store" } });
}
