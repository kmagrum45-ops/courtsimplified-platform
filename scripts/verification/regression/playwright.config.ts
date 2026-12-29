import { defineConfig } from "@playwright/test";
import { PHONE, PHONE_DEVICE } from "../../../tests/browser/acceptance/phone";

/**
 * The regression run's own Playwright settings (site owner, 29 Dec 2026, the regression gate): production only, one worker,
 * no trace, video or failure screenshot (the sign-in page is never pictured), and the same phone as every live run when
 * LIVE_VIEWPORT=phone. Started only by scripts/verification/regression/run.sh.
 */
export default defineConfig({
  testDir: ".",
  testMatch: "regression.spec.ts",
  reporter: "line",
  workers: 1,
  use: { baseURL: "https://www.courtsimplified.com", trace: "off", screenshot: "off", video: "off", ...(PHONE ? PHONE_DEVICE : {}) },
});
