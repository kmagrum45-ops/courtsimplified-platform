/**
 * PHONE RUNS ARE REAL PHONES (site owner, 16 Dec 2026, after the dates runs of #823-#825 were called "phone" at 1280 px).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. The phone is one of Playwright's own device profiles (tests/browser/acceptance/phone.ts PHONE_DEVICE): at most
 *      430 px wide, mobile, touch, a phone's user agent, and no browser of its own (a `use` value cannot choose one).
 *   2. playwright.config.ts gives it to EVERY spec under LIVE_VIEWPORT=phone (its `use`), and no acceptance spec sets a
 *      viewport, isMobile or a browser context of its own, so none can stay at the desktop window.
 *   3. The acceptance workflow measures every phone run (scripts/browser/phoneWidths.ts, pipefail so a failure fails it).
 *   4. The measure itself: a JPEG and a PNG header give their width; a desktop window (1280 px at ratio 1) fails; the
 *      phone's own screen (412 px at its ratio) passes; a run with no screenshot fails.
 *
 * WHAT FAILURE THIS CATCHES: a "phone" run at a desktop width again (a spec given its own viewport, the device dropped
 * from the config, a wider device, the workflow step removed or its failure swallowed by a pipe).
 */
import { readdirSync, readFileSync } from "node:fs";
import { devices } from "@playwright/test";
import { PHONE_DEVICE, PHONE_DEVICE_NAME, PHONE_MAX_WIDTH } from "../../tests/browser/acceptance/phone";
import { imageWidth, phoneWidthProblems, pageWidthOf } from "../browser/phoneWidths";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

// 1. The device.
const real = devices[PHONE_DEVICE_NAME];
check("1. the phone is a Playwright device profile", Boolean(real) && JSON.stringify(PHONE_DEVICE.viewport) === JSON.stringify(real.viewport) && PHONE_DEVICE.userAgent === real.userAgent, PHONE_DEVICE_NAME);
check(`1. it is at most ${PHONE_MAX_WIDTH} px wide`, PHONE_DEVICE.viewport.width <= PHONE_MAX_WIDTH, String(PHONE_DEVICE.viewport.width));
check("1. it is mobile, with touch and a phone's user agent", PHONE_DEVICE.isMobile === true && PHONE_DEVICE.hasTouch === true && /Mobile/.test(PHONE_DEVICE.userAgent));
check("1. it chooses no browser (a project setting, never a `use` value)", !("defaultBrowserType" in PHONE_DEVICE));

// 2. Every spec gets it.
const config = readFileSync("playwright.config.ts", "utf8");
check("2. playwright.config.ts gives the phone to every spec under LIVE_VIEWPORT=phone", /import \{ PHONE, PHONE_DEVICE \} from "\.\/tests\/browser\/acceptance\/phone"/.test(config) && /use: \{[^\n]*\.\.\.\(PHONE \? PHONE_DEVICE : \{\}\) \}/.test(config));
const dir = "tests/browser/acceptance";
const own = readdirSync(dir).filter((name) => name.endsWith(".ts") && name !== "phone.ts").filter((name) => /\bviewport\s*:|\bisMobile\s*:|\.newContext\(|setViewportSize\(/.test(readFileSync(`${dir}/${name}`, "utf8")));
check("2. no acceptance spec sets its own viewport, isMobile or browser context", own.length === 0, own.join(", "));
check("2. the phone is decided in one place (LIVE_VIEWPORT read only by phone.ts)", readdirSync(dir).filter((name) => name.endsWith(".ts") && name !== "phone.ts" && /process\.env\.LIVE_VIEWPORT/.test(readFileSync(`${dir}/${name}`, "utf8"))).length === 0);

// 3. The workflow measures it.
const workflow = readFileSync(".github/workflows/courtsimplified-acceptance.yml", "utf8");
check("3. the acceptance workflow measures every phone run, and its failure fails the run", /if: always\(\) && inputs\.viewport == 'phone'\n\s+run: \|\n\s+set -o pipefail\n\s+npx tsx scripts\/browser\/phoneWidths\.ts acceptance-results/.test(workflow));

// 4. The measure.
const jpeg = (width: number) => Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x03, 0x20, (width >> 8) & 0xff, width & 0xff, 0x03, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const png = (width: number) => { const bytes = Buffer.alloc(33); Buffer.from("89504e470d0a1a0a", "hex").copy(bytes); bytes.writeUInt32BE(13, 8); bytes.write("IHDR", 12); bytes.writeUInt32BE(width, 16); return bytes; };
check("4. a JPEG's and a PNG's width are read from their headers", imageWidth(jpeg(1280)) === 1280 && imageWidth(png(1082)) === 1082 && imageWidth(Buffer.from("not an image")) === null);
const ratio = PHONE_DEVICE.deviceScaleFactor ?? 1;
const phoneImage = Math.round(PHONE_DEVICE.viewport.width * ratio);
check("4. a desktop window (1280 px at ratio 1) fails", phoneWidthProblems([{ file: "desktop.jpg", imageWidth: 1280, pageWidth: pageWidthOf(1280) }]).length === 1, String(pageWidthOf(1280)));
check("4. the phone's own screen passes", pageWidthOf(phoneImage) === PHONE_DEVICE.viewport.width && phoneWidthProblems([{ file: "phone.jpg", imageWidth: phoneImage, pageWidth: pageWidthOf(phoneImage) }]).length === 0, String(pageWidthOf(phoneImage)));
check("4. a run with no screenshot fails (nothing measured, nothing proven)", phoneWidthProblems([]).length === 1);

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll phone viewport checks passed.");
