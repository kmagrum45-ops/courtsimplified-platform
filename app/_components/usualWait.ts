/**
 * How long working out a next step usually takes, as the pages say it ("This usually takes one to three minutes"), and
 * the end of that time: no screen says it is "taking longer than usual" before it (Chrome check of #547 at 0e0f7e9, G4:
 * the warning showed at about 50 s under a line saying one to three minutes). test:usual-wait-agrees reads both.
 */
export const USUAL_WAIT_WORDS = "This usually takes one to three minutes";
export const USUAL_WAIT_MAX_MS = 3 * 60_000;

/**
 * Page 1's wait for the story reading (site owner, 20 Dec 2026; settles Big Test 1 item 8's reading-time line). The waiting
 * line says "usually ... about a minute, and up to two minutes for a long story" (flowCopy.ts READING_PROGRESS); at
 * READING_SLOW_AFTER_MS the page says "This is taking longer than usual. We're still working on it." (READING_STILL_WORKING)
 * and waits on to READING_LAST_WAIT_MS, then shows the existing message with "Try again". T4's reading took 97 s and 86 s
 * locally and was cut off at the old 90 s limit on main runs 50704905045 and 50704908204. test:usual-wait-agrees reads these.
 */
export const READING_SLOW_AFTER_MS = 150_000;
export const READING_LAST_WAIT_MS = 240_000;
