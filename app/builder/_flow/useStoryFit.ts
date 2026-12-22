"use client";

/**
 * THE STORY FIT ON THE PAGE (site owner, 14 Dec 2026, round 3.5). Page 2 asks /api/case/story-fit once per case, story and
 * kind (useStoryFitRead, mounted once, in page 2's WhatWeHave), and writes what it returns into the case file through the one
 * writer (writeAnswer, flow.storyFit: not a fact value, fieldFacts.ts), with the kind and the story it was read for, and
 * saves it with the case at once (recovery.flush), so the case page and a later visit read the same fit. Every
 * Overview block, the case page and the kind's name then read it from the case file (results/storyFit.ts storyFitOf) and
 * nowhere else.
 *
 * While it reads, and whenever there is no fit (a guest, the switch off, the call failed or timed out), every item shows,
 * as before (rule 3). The page carries data-story-fit="reading" meanwhile (useStoryFitReading), so a check reads the page
 * once it is settled.
 */
import { useEffect, useSyncExternalStore } from "react";
import { authHeaders } from "../../cases/_components/CaseHomeContext";
import { writeAnswer, type CaseWriteRecovery } from "../../_components/caseWrite";
import { notSwitchedOff } from "../../../src/lib/case-system/policy/switches";
import type { CaseFile } from "../../../src/lib/case-system/caseFile/caseFile";
import { readStoryFit, storyFitList, storyFitOf, storyKeyOf, storyOfFit } from "../../../src/lib/case-system/results/storyFit";

const reading = new Set<string>();
const listeners = new Set<() => void>();
const asked = new Set<string>();

function setReading(caseId: string, on: boolean) {
  if (on) reading.add(caseId);
  else reading.delete(caseId);
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Whether page 2 is asking the route for this case right now. */
export function useStoryFitReading(caseId: string | null | undefined): boolean {
  return useSyncExternalStore(subscribe, () => Boolean(caseId && reading.has(caseId)), () => false);
}

const SAVED_CASE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Asks the route once per case, kind and story, for a signed-in person's saved case with a Small Claims kind and no fit. */
export function useStoryFitRead(record: CaseFile | null, recovery: (CaseWriteRecovery & { getCaseId(): string | null; ownerId?: string | null; flush(): Promise<void> }) | null): void {
  const caseId = recovery?.getCaseId() ?? null;
  const signedIn = Boolean(recovery?.ownerId);
  const list = storyFitList(record);
  const story = storyOfFit(record);
  const key = caseId && list && story ? `${caseId}|${list.kind}|${storyKeyOf(story)}` : "";
  const current = Boolean(storyFitOf(record));
  useEffect(() => {
    if (!key || !caseId || !recovery || !signedIn || current || !SAVED_CASE.test(caseId) || !notSwitchedOff("storyFit") || asked.has(key)) return;
    asked.add(key);
    setReading(caseId, true);
    void (async () => {
      try {
        const headers = await authHeaders();
        if (!headers) return;
        const response = await fetch("/api/case/story-fit", { method: "POST", headers, body: JSON.stringify({ caseId }) });
        const result = (await response.json().catch(() => ({}))) as { fit?: unknown };
        const fit = readStoryFit(result.fit);
        // Written only while the case is still the one asked about (the same kind and story); never an answer of the person's.
        if (fit && recovery.getCaseId() === caseId) {
          writeAnswer(recovery, "flow", "storyFit", fit, { touched: false, external: true });
          // Saved with the case now: a write that is not the person's answer schedules no save of its own, so until the
          // next answer the fit lived in this tab only, and the case page and the route's reuse never saw it (live run
          // 49350887038: B1's case page named the kind "Damage from someone else's activity", page 2 "Damage by a ball or
          // sports equipment"). Rule 4: asked once per case, story and kind, not once per tab.
          await recovery.flush().catch(() => {});
        }
      } catch {
        // The full list stays (rule 3).
      } finally {
        setReading(caseId, false);
      }
    })();
  }, [key, caseId, recovery, signedIn, current]);
}
