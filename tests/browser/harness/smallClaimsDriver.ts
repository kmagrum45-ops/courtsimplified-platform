/**
 * Signs a fresh harness user in, for specs that need a real session.
 *
 * This file used to drive the old Small Claims form (SmallClaimsIntake.tsx)
 * from the builder gate to the overview. That form was removed on 2 Dec 2026
 * (Small Claims is one flow of two pages), and its driver functions and the
 * spec that used them (small-claims-scenarios.spec.ts) went with it. What is
 * left is the sign-in helper story-pack.spec.ts still uses.
 */

import type { Page } from "@playwright/test";

import { authStorageKey, deleteHarnessUser, mintRealTestSession } from "./realTestSession";

/**
 * A fresh harness user, and the id so the spec can delete it.
 *
 * Must be called BEFORE the first navigation — it works by seeding
 * localStorage through an init script, which only applies to pages loaded
 * afterwards.
 */
export async function signInHarnessUser(page: Page): Promise<string> {
  const session = await mintRealTestSession();

  await page.addInitScript(
    ({ key, value }) => window.localStorage.setItem(key, value),
    {
      key: authStorageKey(session.supabaseUrl),
      value: JSON.stringify(session.session),
    },
  );

  return session.userId;
}

export { deleteHarnessUser };
