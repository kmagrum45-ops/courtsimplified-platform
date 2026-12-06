/**
 * THE ONE PUBLIC LIST (site owner, Round 16, rule R1, 6 Dec 2026).
 *
 * A person who is not signed in can do exactly two things: read public content (law, forms, fees, guides), and (Job 3) type ONE
 * description of their story to be told whether the site can deal with that type of case. Everything else, every page, step, form,
 * save, PDF and AI call, needs a real signed-in account. An anonymous Supabase session counts as NOT signed in.
 *
 * This file is the only place that says what is public. The page gate (app/_components/SignInGate.tsx), the server check
 * (src/lib/supabase/serverAuth.ts) and the guard (scripts/verification/verifySignInGate.ts) all read it. A page or route that is not
 * listed here is behind sign-in; adding one here is the owner's decision about what a visitor may see.
 */

/** Public pages: exact addresses, and addresses with a trailing "/*" meaning that page and everything under it. */
export const PUBLIC_PAGES: readonly string[] = [
  "/",
  "/about",
  "/how-answers-are-checked",
  "/privacy",
  "/support",
  "/glossary",
  "/small-claims",
  "/civil",
  "/family",
  "/courthouses",
  "/claims",
  "/claims/*",
  "/guides",
  "/guides/*",
  "/legal-principles",
  "/forms",
  "/forms/guide",
  "/login",
  "/forgot-password",
  "/reset-password",
  "/site-access",
];

/**
 * Public /api routes. /api/site-access is the separate site-password gate. The one description route of Job 3 is added here
 * when it exists.
 */
export const PUBLIC_API_ROUTES: readonly string[] = ["/api/site-access"];

/**
 * Is this page public? `target` is a path, optionally with a query. The home page is public only as the court cards and the
 * method: with `?path=` it is the first question (the story box and the questions under it), which needs an account until Job 3.
 */
export function isPublicPage(target: string): boolean {
  const url = new URL(target, "http://x");
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  if (pathname === "/" && url.searchParams.has("path")) return false;
  return PUBLIC_PAGES.some((entry) => (entry.endsWith("/*") ? pathname.startsWith(entry.slice(0, -1)) : entry === pathname));
}
