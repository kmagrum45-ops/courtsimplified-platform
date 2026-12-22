/**
 * THE HEADER'S ACCOUNT CONTROLS FIT AT EVERY WIDTH (L25, #465 re-test A).
 *
 * "Signed in as" and Log out were added to the header on every page. At about
 * 855px the row overflowed: both were off-screen and every page scrolled
 * sideways. At each width a signed-in person must reach Log out (directly, or
 * from the menu on narrower screens) and no page may scroll sideways.
 *
 * Also (22 Dec 2026, fix list item 1): no menu word is broken onto two lines at 412, 1024, 1280, 1440 and 1600 px (1600:
 * the signed-in email joins the row from 1536 px).
 *
 * Synthetic account (fakeAccount): nothing reaches a database.
 */
import { expect, test } from "@playwright/test";
import { fakeAccount } from "./harness/syntheticIntakeAccount";
import { grantSiteAccess } from "./harness/siteAccess";

test.use({ trace: "off", screenshot: "off", navigationTimeout: 120_000, actionTimeout: 30_000 });

/*
 * A MENU WORD IS NEVER BROKEN IN TWO (site owner, 22 Dec 2026, fix list item 1: "never break a menu word, at every width;
 * if it doesn't fit, use the menu button. Check at 1024, 1280, 1440 and 412 px"). T5's desktop run 50957001914 showed
 * "Hom e", "Guide s", "Glossar y" on every page at 1280 px, signed in. Each visible link or button in the header and in
 * every <nav> is laid out on ONE line: its text's line boxes (a Range over the text) all share one top. In the footer, a
 * link inside a sentence ("Other support lines") may wrap between its words, like the sentence; no WORD of it is ever
 * split across two lines (a Range over each word). And where the desktop row is hidden, the menu button is on screen.
 */
for (const width of [412, 1024, 1280, 1440, 1600]) {
  test(`at ${width}px no menu word is broken onto two lines, signed in`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await fakeAccount(page);
    await grantSiteAccess(page);
    for (const path of ["/about", "/builder?path=small-claims", "/forms/guide"]) {
      await page.goto(path);
      await expect(page.locator('[data-testid="header-log-out"]:visible, button[aria-label="Open menu"]:visible').first()).toBeVisible({ timeout: 60_000 });
      const broken = await page.evaluate(() => {
        const out: string[] = [];
        const shown = (item: Element) => {
          const box = (item as HTMLElement).getBoundingClientRect();
          return Boolean(box.width && box.height && getComputedStyle(item).visibility !== "hidden");
        };
        const linesOf = (range: Range) => new Set(Array.from(range.getClientRects()).filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size;
        // The header and every <nav>: each item on one line.
        for (const item of Array.from(document.querySelectorAll("header a, header button, header [data-testid=signed-in-as], nav a, nav button"))) {
          if (!shown(item)) continue;
          const range = document.createRange();
          range.selectNodeContents(item);
          const lines = linesOf(range);
          if (lines > 1) out.push(`"${(item.textContent ?? "").trim()}" on ${lines} lines`);
        }
        // The footer's links and buttons: no word split across two lines.
        for (const item of Array.from(document.querySelectorAll("footer a, footer button"))) {
          if (!shown(item)) continue;
          const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const text = node.textContent ?? "";
            for (const word of text.matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(node, word.index ?? 0);
              range.setEnd(node, (word.index ?? 0) + word[0].length);
              const lines = linesOf(range);
              if (lines > 1) out.push(`the word "${word[0]}" of "${(item.textContent ?? "").trim()}" split over ${lines} lines`);
            }
          }
        }
        return out;
      });
      expect(broken, `${path} at ${width}px: menu words broken onto two lines`).toEqual([]);
      const row = page.locator('header nav[aria-label="Primary"]').first();
      if (!(await row.isVisible())) await expect(page.getByRole("button", { name: "Open menu" }), `${path}: the menu button shows where the row does not`).toBeVisible();
    }
  });
}

for (const width of [375, 768, 855, 1024, 1280, 1440]) {
  test(`at ${width}px a signed-in person reaches Log out and no page scrolls sideways`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await fakeAccount(page);
    await grantSiteAccess(page);
    for (const path of ["/about", "/builder?path=small-claims"]) {
      await page.goto(path);
      // The visible one: below 1024px Log out is in the page but hidden in the desktop row.
      await expect(page.locator('[data-testid="header-log-out"]:visible, button[aria-label="Open menu"]:visible').first()).toBeVisible({ timeout: 60_000 });
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(sideways, `${path}: the page does not scroll sideways`).toBeLessThanOrEqual(0);
      const menu = page.getByRole("button", { name: "Open menu" });
      if (await menu.isVisible()) await menu.click();
      const logOut = page.locator('[data-testid="header-log-out"]:visible').first();
      await expect(logOut, `${path}: Log out is on screen`).toBeInViewport();
    }
  });
}
