# Places list: fix/signin-gate (Round 16, Job 1: the one sign-in gate and the guest deletions)

Branch `fix/signin-gate`, from main 05c0dcb9. The behaviour: a person who is not signed in can open public content only
(law, forms, fees, guides); every other page and every /api route needs a real signed-in account. An anonymous Supabase
session counts as NOT signed in (`is_anonymous` exists in the installed auth-js types, `types.d.ts:382`). Started from the table
1(c) of `docs/status/lane-a.md` (appendix A, on `status/lane-a`).

## The design

- ONE public list: `src/lib/auth/publicRoutes.ts` (public pages, public API routes). Nothing else is public.
- ONE server function: `getAuthenticatedUser` in `src/lib/supabase/serverAuth.ts` returns null for an anonymous session, so every route
  that asks it (inline 401 or `withConfirmedGuidance`) treats an anonymous session as signed out.
- ONE page gate: `app/_components/SignInGate.tsx`, mounted once in `app/layout.tsx`: a page not on the public list, with no real
  session, goes to `/login?next=`. The session lives in the browser's localStorage, so a page cannot be gated in middleware.
- A guard (`scripts/verification/verifySignInGate.ts`) enumerates every app page and every route and fails when one is neither on
  the public list nor behind the gate.

## Every place

- middleware.ts:56-64: the site-password cookie only; not a sign-in check; unchanged.
- src/lib/supabase/serverAuth.ts:33-60 `verifyAuthenticatedUser`: the one server check (anonymous refused here).
- src/lib/auth/publicRoutes.ts (new): the one public list.
- app/_components/SignInGate.tsx (new) and app/layout.tsx: the one page gate.
- app/builder/page.tsx (no sign-in check today), app/builder/layout.tsx: gated by the layout's gate.
- app/dashboard/page.tsx:155-160, app/cases/[id]/layout.tsx:99-105, app/admin/pdf-field-mapper/page.tsx:71-85: own client redirects (kept; the gate is in front of them).
- 40 files app/api/**/route.ts: each already answers 401 or "skipped" to a guest except app/api/case/understand/route.ts:45 and app/api/classify-court-path/route.ts:60 (200, no AI), which Job 3 reopens for the one description.
- Guest-only code to delete: src/lib/case-system/guestCarry.ts, app/_components/startSignIn.ts, app/builder/_components/SignInForSafetyCheck.tsx, GUEST_ACCOUNT_NOTICE (src/lib/auth/signUpConfirmation.ts:50), the scope "guest" entries in src/lib/case-system/storage/intakeStorageKeys.ts, the dead guest functions in app/builder/_components/builderDraftStorage.ts:123-170, the guest-only tests and the carry and matrix workflows.

- app/api/canlii/case/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/cases/drafts/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/cases/event-candidates/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/cases/events/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/cases/facts/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/cases/forms/filled/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/cases/position/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/intake/guided-turn/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/intake/tidy-wording/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).
- app/api/law/explain/route.ts: changed by this branch (sign-in gate: auth first, or the gate itself).

- app/_components/AuthNavAction.tsx: changed or deleted by this branch (guest code removed, or the gate).
- app/_components/HomeLocationGate.tsx: changed or deleted by this branch (guest code removed, or the gate).
- app/_components/IntakeRecovery.tsx: changed or deleted by this branch (guest code removed, or the gate).
- app/_components/IntakeReviewPanel.tsx: changed or deleted by this branch (guest code removed, or the gate).
- app/_components/NextStepStatus.tsx: changed or deleted by this branch (guest code removed, or the gate).
- app/builder/_components/CivilIntake.tsx: changed or deleted by this branch (guest code removed, or the gate).
- app/builder/_components/FamilyIntake.tsx: changed or deleted by this branch (guest code removed, or the gate).
- app/login/page.tsx: changed or deleted by this branch (guest code removed, or the gate).
- src/lib/case-system/builderDraftStorage.ts: changed or deleted by this branch (guest code removed, or the gate).
- src/lib/case-system/storage/directStorageAllowlist.json: changed or deleted by this branch (guest code removed, or the gate).

- src/lib/case-system/intakeCheckpoint.ts: the field for a carried guest intake removed with its only writer.

## How searched

grep over app/ and src/ for `guest`, `Guest`, `guestCarry`, `startSignIn`, `SignInForSafetyCheck`, `GUEST_ACCOUNT_NOTICE`; find over app/ for page.tsx and route.ts; grep of every route.ts for `getAuthenticatedUser`, `withConfirmedGuidance`; grep of the words "sign in" on screen. Counts are re-made as each deletion is done and an empty search is pasted in the PR.

## Owner

Public list: src/lib/auth/publicRoutes.ts. Server check: src/lib/supabase/serverAuth.ts getAuthenticatedUser. Page gate: app/_components/SignInGate.tsx.
