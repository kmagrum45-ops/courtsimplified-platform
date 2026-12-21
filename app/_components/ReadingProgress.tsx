"use client";

/**
 * THE ONE WAITING LINE WHILE THE STORY IS READ (site owner, 20 Dec 2026; settles Big Test 1 item 8's reading-time line):
 * the owner's waiting line (flowCopy.ts READING_PROGRESS.reading), under it the progress line that changes as the reading
 * moves along (READING_STEPS, by time: the reading is one model call with no steps of its own to report, and each line is
 * worded as still going, never as done), and from page 1's slow time (usualWait.ts READING_SLOW_AFTER_MS, 150 s) "This is
 * taking longer than usual. We're still working on it." (READING_STILL_WORKING). Page 1 (HomeLocationGate.tsx) and the
 * case page's step panel (StageAnswerPanel.tsx) draw this one line.
 */
import { useEffect, useState } from "react";
import { READING_PROGRESS, READING_STEPS, READING_STILL_WORKING } from "../../src/lib/case-system/copy/flowCopy";
import { READING_SLOW_AFTER_MS } from "./usualWait";

/** The progress line's words this many milliseconds into the reading: the last step that has started. Pure. */
export function readingStepAt(elapsed: number): string {
  return [...READING_STEPS].reverse().find((step) => elapsed >= step.from)?.words ?? READING_STEPS[0].words;
}

export default function ReadingProgress({ testId, className }: { testId: string; className?: string }) {
  const [started] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setElapsed(Date.now() - started), 1_000);
    return () => clearInterval(timer);
  }, [started]);
  const slow = elapsed >= READING_SLOW_AFTER_MS;
  return (
    <div data-testid={testId} data-phase="reading" role="status" aria-live="polite" className={className ?? "mt-2 text-sm text-[#24463d]"}>
      <p data-testid="read-progress-note">{READING_PROGRESS.reading}</p>
      <p data-testid="read-progress-step" className="mt-1 text-[#4d675f]">{readingStepAt(elapsed)}</p>
      {slow ? <p data-testid="read-progress-slow" className="mt-1 font-semibold">{READING_STILL_WORKING}</p> : null}
    </div>
  );
}
