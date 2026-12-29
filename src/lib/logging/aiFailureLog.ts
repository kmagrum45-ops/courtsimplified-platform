/**
 * THE ONE LOG LINE FOR A FAILED AI CALL ON PAGE 1 (site owner, 28 Dec 2026, item 2: "Add the error-kind logging now (error
 * class, HTTP status, which call: safety check or reading; never the story, never keys)").
 *
 * Lane B's phone runs on production (28 Dec 2026, 03:34Z and 03:45Z) failed the safety check four times and the reading
 * once, and every log line said only "failed": nothing told an outage from a refused key, a missing model or a rate limit.
 * This line says which call failed and how: the error's class ("APIError", "APIConnectionTimeoutError", "TypeError"), its
 * HTTP status (OpenAI's 401, 404, 429, 500 ...), and its machine code ("model_not_found", "insufficient_quota") when it is a
 * safe token. Never the error's message (it can echo what was sent), the story, a name or a key.
 *
 * Search Vercel's logs for its prefix: "AI call failed:".
 */
import { errorName } from "./safeLog";

/** Which call failed. The safety check's two names went with the check (site owner, 29 Dec 2026). */
export type AiCallName = "reading";

const SAFE_CODE = /^[A-Za-z0-9_.-]{1,60}$/;

/** The HTTP status the error carries (OpenAI's APIError sets `status`), or null. */
export function httpStatusOf(error: unknown): number | null {
  const status = error && typeof error === "object" ? (error as { status?: unknown }).status : undefined;
  return typeof status === "number" && Number.isInteger(status) && status >= 100 && status < 600 ? status : null;
}

/** The error's machine code ("model_not_found"), when it is a short safe token; never its message. */
export function aiErrorCodeOf(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  // "kind": which spending limit refused (AiLimitReached; site owner, 29 Dec 2026), e.g. "code site-daily".
  for (const key of ["code", "type", "kind"] as const) {
    const value = (error as Record<string, unknown>)[key];
    if (typeof value === "string" && SAFE_CODE.test(value)) return value;
  }
  return null;
}

/** The line, for a check to read: "AI call failed: reading (APIError, status 404, code model_not_found)". */
export function aiFailureLine(call: AiCallName, error: unknown): string {
  if (error === undefined) return `AI call failed: ${call} (no usable answer)`;
  const status = httpStatusOf(error);
  const code = aiErrorCodeOf(error);
  return `AI call failed: ${call} (${errorName(error)}, status ${status ?? "none"}, code ${code ?? "none"})`;
}

/** Logs a failed AI call. `error` undefined: the call answered, but with nothing usable. Never throws. */
export function logAiFailure(call: AiCallName, error: unknown): void {
  try {
    console.error(aiFailureLine(call, error));
  } catch {
    // A log line never breaks the person's request.
  }
}
