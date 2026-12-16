/**
 * A PHONE RUN IS AT A PHONE'S WIDTH, MEASURED (site owner, 16 Dec 2026: "add a check that fails a phone run whose viewport
 * is wider than 430 px").
 *
 * Reads every screenshot a live run saved (JPEG or PNG, its width from the file's own header) and gives each one's width in the
 * page's pixels: the image's width divided by the phone's pixel ratio (tests/browser/acceptance/phone.ts PHONE_DEVICE).
 * A phone run FAILS when any screen is wider than PHONE_MAX_WIDTH (430), or when it saved no screen at all (nothing was
 * measured, so nothing is proven). A desktop window (1280 px at ratio 1) reads 488 here and fails; a page that runs past
 * the phone's edge in a full-page screenshot fails too, which is the same defect seen from the other side.
 *
 * Why: the dates runs of #823, #824 and #825 were called "phone" while every screenshot was 1280 px wide (only one spec
 * set a phone size; the others ran at Playwright's default window). This reads what the run actually captured.
 *
 * USAGE: npx tsx scripts/browser/phoneWidths.ts <results folder>   (prints a table; exit 1 on a problem)
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { PHONE_DEVICE, PHONE_DEVICE_NAME, PHONE_MAX_WIDTH } from "../../tests/browser/acceptance/phone";

const PNG_SIGNATURE = "89504e470d0a1a0a";

/**
 * An image's width in image pixels, from the file's own header, or null when it is neither: a PNG's IHDR (bytes 16-19), or
 * a JPEG's frame header (the first SOF marker, C0-CF other than C4, C8 and CC: its width two bytes, 7 after the marker).
 */
export function imageWidth(bytes: Buffer): number | null {
  if (bytes.length >= 24 && bytes.subarray(0, 8).toString("hex") === PNG_SIGNATURE) return bytes.readUInt32BE(16);
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1];
    if (marker === 0xff) { at += 1; continue; }
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) return bytes.readUInt16BE(at + 7);
    at += 2 + bytes.readUInt16BE(at + 2);
  }
  return null;
}

/** An image's width in the page's pixels, at the phone's pixel ratio. */
export const pageWidthOf = (imageWidth: number): number => Math.round(imageWidth / (PHONE_DEVICE.deviceScaleFactor ?? 1));

export type ScreenWidth = { file: string; imageWidth: number; pageWidth: number };

/** Every screenshot (JPEG or PNG) under a folder, with its widths. */
export function screenWidths(folder: string): ScreenWidth[] {
  const found: ScreenWidth[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(png|jpe?g)$/i.test(name)) {
        const width = imageWidth(readFileSync(path));
        if (width !== null) found.push({ file: relative(folder, path), imageWidth: width, pageWidth: pageWidthOf(width) });
      }
    }
  };
  walk(folder);
  return found;
}

/** What is wrong with a phone run's screens: none measured, or one wider than a phone. */
export function phoneWidthProblems(screens: readonly ScreenWidth[]): string[] {
  if (!screens.length) return ["the run saved no screenshot, so its width was never measured"];
  return screens.filter((screen) => screen.pageWidth > PHONE_MAX_WIDTH).map((screen) => `${screen.file}: ${screen.pageWidth} px wide (image ${screen.imageWidth} px), past ${PHONE_MAX_WIDTH}`);
}

if (process.argv[1] && /phoneWidths\.ts$/.test(process.argv[1])) {
  const folder = process.argv[2];
  if (!folder) {
    console.error("usage: phoneWidths.ts <results folder>");
    process.exit(2);
  }
  const screens = statSync(folder, { throwIfNoEntry: false })?.isDirectory() ? screenWidths(folder) : [];
  const counts = new Map<number, number>();
  for (const screen of screens) counts.set(screen.pageWidth, (counts.get(screen.pageWidth) ?? 0) + 1);
  const problems = phoneWidthProblems(screens);
  console.log(`## Phone width (${PHONE_DEVICE_NAME}, ${PHONE_DEVICE.viewport.width} x ${PHONE_DEVICE.viewport.height}, at most ${PHONE_MAX_WIDTH} px)\n`);
  console.log(`${screens.length} screens measured.\n\n| Width (page px) | Screens |\n|---|---|`);
  for (const [width, count] of [...counts].sort((a, b) => a[0] - b[0])) console.log(`| ${width} | ${count} |`);
  console.log(problems.length ? `\nFAIL: ${problems.length} problem(s)\n${problems.slice(0, 40).map((line) => `- ${line}`).join("\n")}` : "\nPASS: every screen is at a phone's width.");
  process.exit(problems.length ? 1 : 0);
}
