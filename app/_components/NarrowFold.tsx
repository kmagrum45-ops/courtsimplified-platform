"use client";

/**
 * A LONG SECTION, FOLDED ON A PHONE (full review of 3 Dec 2026, I: page 2 ran 8 to 15 phone screens).
 *
 * The site's one way to fold a section is a <details> with its heading as the <summary> (the filled forms on page 2,
 * "What can happen next" in the next-step card). This is that, open on a wide screen and closed on a narrow one, so a
 * person on a phone sees each heading and opens what they want. The person can open or close it either way; nothing is
 * hidden for good. Before the screen's width is known (the server's drawing) it is open, as on a wide screen.
 *
 * Only for sections a person reads, never one that holds a step's form, fee or deadline, or a button the page needs
 * pressed: those stay open on every screen.
 */
import { useSyncExternalStore, type ReactNode } from "react";

/** Narrower than Tailwind's `sm` (640 px): a phone. */
const NARROW = "(max-width: 639px)";

function subscribe(listener: () => void) {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export function useNarrowScreen(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(NARROW).matches, () => false);
}

export default function NarrowFold({ summary, children, className, testId }: { summary: ReactNode; children: ReactNode; className?: string; testId?: string }) {
  const narrow = useNarrowScreen();
  return (
    <details data-testid={testId} data-fold="narrow" open={!narrow} className={className}>
      <summary className="cursor-pointer font-bold text-[#10231f]">{summary}</summary>
      {children}
    </details>
  );
}
