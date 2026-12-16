/**
 * THE PHONE, ONE PLACE (site owner, 16 Dec 2026: "Fix the phone project so it uses a real phone viewport").
 *
 * A live run with LIVE_VIEWPORT=phone (the acceptance workflow's viewport=phone) runs EVERY spec as a real phone:
 * Playwright's own "Pixel 7" profile (412 x 839 CSS px, its pixel ratio, touch, a phone's user agent), set once in
 * playwright.config.ts `use`, so no spec can be left at the desktop window. Before this, only small-claims-journeys set a
 * phone size (by hand, 390 x 844), and the 16 `-live` specs ran their "phone" runs at Playwright's default 1280 x 720:
 * the dates runs of #823, #824 and #825 were 1280 px wide.
 *
 * The browser is the run's own (Chromium): a device's defaultBrowserType is a project setting, never a `use` value.
 * PHONE_MAX_WIDTH is the widest a phone run's screen may be (scripts/browser/phoneWidths.ts fails a run past it).
 */
import { devices } from "@playwright/test";

export const PHONE = process.env.LIVE_VIEWPORT === "phone";
export const PHONE_DEVICE_NAME = "Pixel 7";
const { defaultBrowserType: _browser, ...device } = devices[PHONE_DEVICE_NAME];
void _browser;
export const PHONE_DEVICE = device;
export const PHONE_MAX_WIDTH = 430;
