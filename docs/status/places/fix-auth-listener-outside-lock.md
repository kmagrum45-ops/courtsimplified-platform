# Places list: fix/auth-listener-outside-lock

## The fact

The dashboard shows the person's cases and never stays on "Loading your cases…" (R68; owner 28 Dec 2026). reg6 (31 Dec
2026): L-1's dashboard stayed on "Loading your cases…" for over 60 s (074); S3's loaded minutes earlier on the same account
(049), so the number of cases is not the cause (the owner's paging idea was conditional on that, so it is not built).

Cause (strongest candidate, with the safety net either way): supabase-js runs an onAuthStateChange callback inside its
exclusive auth lock and warns "calling other Supabase Client APIs that also try to acquire the exclusive lock, might cause
a deadlock" (@supabase/auth-js 2.105.4, GoTrueClient.d.ts, onAuthStateChange). The dashboard's listener, on a sign-in
event for a user it had not yet recorded (its first getUser not back yet), started loadDashboard, which calls
supabase.auth.getUser() from inside the callback. Nothing limited the wait, so any hang (this, or a request that never
answers) kept the loading line for good. What would disprove it: a hang with no auth event during the load (then the time
limit is what ends it).

Now: (1) every listener on the shared client goes through one helper (src/lib/supabase/authChange.ts onAuthChange) that
runs the listener's work just after the library's callback returns, outside the lock; what each listener does is
unchanged. (2) The dashboard's load has a 20-second limit: past it, the page shows its could-not-be-loaded line (the words
it always used, now flowCopy.ts DASHBOARD_LOAD_FAILED); cards that arrive later still show and the line goes.

## Every place

The helper (new, the one owner): src/lib/supabase/authChange.ts:17 onAuthChange.

Listeners on the shared client (all moved to onAuthChange):
- app/dashboard/page.tsx:236 (reloads the cases on a different user: calls getUser); the time limit,
  app/dashboard/page.tsx:29 DASHBOARD_LOAD_LIMIT_MS
- app/cases/[id]/layout.tsx:170 (reloads the case: calls the client)
- app/_components/IntakeRecovery.tsx:692 (initialize: reads the intake through the client)
- app/_components/HomeLocationGate.tsx:290 (sets state only)
- app/_components/AuthNavAction.tsx:35 (sets state only)
- app/_components/AuthStorageGuard.tsx:26 (sets state only; its unused client import removed)
- app/_components/SignInGate.tsx:41 (sets state only)
- app/reset-password/page.tsx:20 (sets state only)
Not moved: app/admin/pdf-field-mapper/page.tsx (its own admin client, its own lock; sets state only).

Words: src/lib/case-system/copy/flowCopy.ts:212 DASHBOARD_LOAD_FAILED (the existing line, moved by id).
Stored: nothing.

## How searched

- `grep -rn "onAuthStateChange(" app src`: the nine files above plus the admin mapper.
- reg6 screen texts 049 (S3 dashboard, loaded) and 074 (L-1, "Loading your cases…").
- New suite test:auth-listener (in CI): 7 of its checks fail on the old pages, all pass now.

## Owner

The listener: src/lib/supabase/authChange.ts. The dashboard's load: app/dashboard/page.tsx.
