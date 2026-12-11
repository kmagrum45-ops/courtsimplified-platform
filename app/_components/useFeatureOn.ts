"use client";

import { useEffect, useState } from "react";

import { notSwitchedOff, shownWithoutServer, type FeatureName } from "@/src/lib/case-system/policy/switches";
import { supabase } from "@/src/lib/supabase/client";

/**
 * Is a feature switch (policy/switches.ts) on for this visitor? For a display that shows before any route answers (the
 * "Case strategy (beta)" card), so "owner" never shows it to everyone:
 *   - "everyone" (the switch and every one it needs): true at once, no request;
 *   - "off" anywhere in the chain: false, no request;
 *   - otherwise ("owner" somewhere): false until /api/switches answers for the signed-in viewer.
 */
const pending = new Map<FeatureName, Promise<boolean>>();

async function askServer(name: FeatureName): Promise<boolean> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const response = await fetch(`/api/switches?name=${encodeURIComponent(name)}`, {
    headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
  });
  const result = (await response.json().catch(() => ({}))) as { on?: unknown };
  return response.ok && result.on === true;
}

/** One request per switch at a time; the next mount asks again (the visitor may have signed in since). */
function onForViewer(name: FeatureName): Promise<boolean> {
  let asking = pending.get(name);
  if (!asking) {
    asking = askServer(name)
      .catch(() => false)
      .finally(() => pending.delete(name));
    pending.set(name, asking);
  }
  return asking;
}

export function useFeatureOn(name: FeatureName): boolean {
  const known = shownWithoutServer(name) ? true : notSwitchedOff(name) ? null : false;
  const [serverSaysOn, setServerSaysOn] = useState(false);
  useEffect(() => {
    if (known !== null) return;
    let live = true;
    void onForViewer(name).then((on) => {
      if (live) setServerSaysOn(on);
    });
    return () => {
      live = false;
    };
  }, [name, known]);
  return known ?? serverSaysOn;
}
