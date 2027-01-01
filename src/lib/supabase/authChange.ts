/**
 * THE ONE LISTENER FOR SIGN-IN CHANGES (reg6 R68, 31 Dec 2026: the dashboard stayed on "Loading your cases…" for over a
 * minute after L-1's last page, while S3's loaded minutes earlier on the same account).
 *
 * supabase-js runs an onAuthStateChange callback inside its exclusive auth lock, and says so: "calling other Supabase Client
 * APIs that also try to acquire the exclusive lock, might cause a deadlock" (@supabase/auth-js GoTrueClient.d.ts,
 * onAuthStateChange). The dashboard's, the case layout's and the intake's listeners started a load that calls
 * supabase.auth.getUser() from inside the callback, so a sign-in event arriving before the page's first load finished could
 * hold the page on its loading line for good. Here every listener's work runs just after the callback returns, outside the
 * lock; what each listener does is unchanged. test:auth-listener checks nothing else calls onAuthStateChange.
 *
 * Returns the function that stops listening.
 */
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { supabase } from "./client";

export function onAuthChange(callback: (event: AuthChangeEvent, session: Session | null) => void): () => void {
  let live = true;
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    setTimeout(() => {
      if (live) callback(event, session);
    }, 0);
  });
  return () => {
    live = false;
    data.subscription.unsubscribe();
  };
}
