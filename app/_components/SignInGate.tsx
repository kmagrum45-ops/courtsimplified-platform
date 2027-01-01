"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../../src/lib/supabase/client";
import { onAuthChange } from "../../src/lib/supabase/authChange";
import { isPublicPage } from "../../src/lib/auth/publicRoutes";

/**
 * THE ONE PAGE GATE (site owner, Round 16, rule R1, Job 1).
 *
 * Mounted once in the root layout around every page. A page that is not on the public list (src/lib/auth/publicRoutes.ts) opens only
 * for a real signed-in account; anyone else is sent to /login with `next` set to where they were going. An anonymous Supabase
 * session counts as NOT signed in. The session lives in the browser (localStorage), so the server cannot gate a page: this is the
 * page's gate, and every /api route has its own (getAuthenticatedUser in serverAuth.ts, which also refuses an anonymous session).
 *
 * Nothing under a gated page is rendered until the session is known, so a page never starts its own requests for a visitor
 * who will be sent away. The home page is public as the court cards; with ?path= it is the first question and is gated, which is
 * read in the browser after the page loads (the server cannot see the query of a static page).
 */
export default function SignInGate({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  // "unknown" until the browser has looked; "in" or "out" after.
  const [state, setState] = useState<"unknown" | "in" | "out">("unknown");
  const [target, setTarget] = useState(pathname);

  useEffect(() => {
    let live = true;
    const here = `${window.location.pathname}${window.location.search}`;
    setTarget(here);
    setState("unknown");
    if (isPublicPage(here)) { setState("in"); return; }
    const decide = (session: { user?: { is_anonymous?: boolean } } | null) => {
      if (!live) return;
      const real = Boolean(session?.user) && !session?.user?.is_anonymous;
      setState(real ? "in" : "out");
      if (!real) router.replace(`/login?next=${encodeURIComponent(here)}`);
    };
    void supabase.auth.getSession().then(({ data }) => decide(data.session));
    const stopListening = onAuthChange((_event, session) => decide(session));
    return () => { live = false; stopListening(); };
  }, [pathname, router]);

  // The server and the first browser render cannot know the query: a public pathname shows its page at once.
  const publicByPathname = isPublicPage(pathname) && !(pathname === "/" && target.includes("path="));
  if (publicByPathname || state === "in") return <>{children}</>;
  return <p role="status" className="px-4 py-10 text-center text-sm text-[#4B5563]">Checking your sign-in…</p>;
}
