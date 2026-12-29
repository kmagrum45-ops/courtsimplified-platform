export function scrollAndFocus(element: HTMLElement | null) {
  if (!element) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "center",
  });
  element.focus({ preventScroll: true });
}

/**
 * The space the sticky site header takes at the window's top, in px: the page's `scroll-padding-top` (globals.css, the one
 * owner), which every scroll to a block already stops below. Code asking "is this block in view?" measures from here, not 0.
 */
export function headerClearance(): number {
  if (typeof window === "undefined") return 0;
  const value = Number.parseFloat(window.getComputedStyle(document.documentElement).scrollPaddingTop);
  return Number.isFinite(value) ? value : 0;
}

/** How long a block that was brought into view is kept there while the page fills in. */
export const KEEP_IN_VIEW_MS = 8_000;

/**
 * KEPT IN VIEW WHILE THE PAGE FILLS IN (the one copy: page 1's landing, CaseQuestions.tsx, and page 2's "Confirmed" and "Go to
 * your next step", CaseTogether.tsx). What is drawn after the first scroll (the story's reading, the boxes it fills, the
 * folded list, the saved case reloading) moved the block off screen (the owner's live tests of 27 Dec 2026, item 6, and of 28
 * Dec 2026, item J). Every 150 ms until `ms` has passed, the block is brought back to just below the site header when it has
 * moved more than 48 px from there, looked up again each time (it can be drawn anew); never once `stopped()` says the person
 * moved the page themselves. Returns the stop.
 * Below the header, not the window's top: the owner's live Chrome test of 29 Dec 2026, item 2 (screenshots 36, 119, 120): a
 * block scrolled to y = 0 lies under the 77 px sticky header, and the old check (48 px from y = 0) kept it there.
 */
export function keepInView(target: () => HTMLElement | null, ms: number, stopped: () => boolean = () => false): () => void {
  const until = Date.now() + ms;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const tick = () => {
    if (stopped()) return;
    const box = target();
    if (box && Math.abs(box.getBoundingClientRect().top - headerClearance()) > 48) box.scrollIntoView({ block: "start" });
    if (Date.now() < until) timer = setTimeout(tick, 150);
  };
  timer = setTimeout(tick, 150);
  return () => { if (timer) clearTimeout(timer); };
}

/** The person moving the page themselves (wheel, touch, pointer, key): `theirs()` turns true at the first; `stop` stops listening. */
export function personMoves(): { theirs: () => boolean; stop: () => void } {
  let moved = false;
  const intents = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const mine = () => { moved = true; };
  intents.forEach((name) => window.addEventListener(name, mine, { passive: true, once: true }));
  return { theirs: () => moved, stop: () => intents.forEach((name) => window.removeEventListener(name, mine)) };
}
