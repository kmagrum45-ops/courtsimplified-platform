/**
 * THE ONE PLACE FOR SUPPORT LINES. The footer line, as the site owner set it on 2026-10-29
 * (verbatim): "always one small-print line in the footer, 'If you feel you are in immediate
 * danger, call 911', with a link to the other support lines. No open box and no 'available
 * without an AI safety check' wording for anyone." On 29 Dec 2026 the owner removed the
 * story safety check and every safety, crisis and emergency panel, in all three courts, and
 * kept ONE place for these resources: that footer link (/support).
 *
 *   npx tsx scripts/verification/verifySafetyFooter.ts
 *
 * No browser, no model call, no database. Each check asserts a property:
 *
 *   footer-line       the shared footer line renders the owner's exact words and a link
 *                     to the support lines page.
 *   footer-every-page the root layout renders it inside its <footer> (every page goes
 *                     through the root layout), and no other layout opens its own <html>.
 *   support-page      the support lines page renders every number of the reviewed list
 *                     (supportLines.ts) and each source carries a URL and date.
 *   no-ai-check-wording  "available without an AI safety check" is nowhere in app/ or src/.
 *   no-open-box       the review panel holds no helpline box, and no <details> anywhere
 *                     in app/ is opened by the intake's phase.
 *   one-place         no file in app/ or src/ other than the footer line, the support page
 *                     and supportLines.ts carries a helpline number or "call 911"; no
 *                     safety-check route, safety notice or safety halt exists.
 *   links-never-dropped  a link clicked while signed-in text is unsaved goes there once
 *                     the save settles, failed or not (the footer link and My Workspace
 *                     that "did nothing"); IntakeRecovery uses that shared guard.
 *
 * What failure it exists to catch: the footer line dropped off a page, the AI-check
 * wording returning, and a page growing its own crisis panel again.
 *
 * Imports are dynamic so the suite runs (and fails, check by check) on a commit without
 * the change.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

let failures = 0;
function check(name: string, ok: boolean, detail: string) {
  if (!ok) failures++;
  console.log(`  ${ok ? "PASS" : "FAIL"}   ${name}${ok ? "" : `\n         ${detail}`}`);
}
const root = process.cwd();
const read = (path: string) => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : "");
function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(join(root, dir))) {
    const path = join(dir, entry);
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    if (statSync(join(root, path)).isDirectory()) walk(path, out);
    else if (/\.(tsx?|mdx?)$/.test(entry)) out.push(path);
  }
  return out;
}
async function load<T>(path: string): Promise<T | null> {
  try {
    return (await import(path)) as T;
  } catch {
    return null;
  }
}
const OWNER_LINE = "If you feel you are in immediate danger, call 911";

async function main() {
  // footer-line
  const footer = await load<{ default: () => null; SAFETY_FOOTER_LINE: string }>("../../app/_components/SafetyFooterLine");
  const footerHtml = footer ? renderToStaticMarkup(createElement(footer.default)) : "";
  check("footer-line", footerHtml.includes(OWNER_LINE) && /href="\/support"/.test(footerHtml) && footer?.SAFETY_FOOTER_LINE === OWNER_LINE,
    `the footer line renders ${JSON.stringify(OWNER_LINE)} and a link to /support (got ${JSON.stringify(footerHtml || "no SafetyFooterLine component")})`);

  // footer-every-page
  const layout = read("app/layout.tsx");
  const otherRoots = walk("app").filter((path) => /layout\.tsx$/.test(path) && path !== join("app", "layout.tsx") && /<html\b/.test(read(path)));
  check("footer-every-page", /<footer[\s\S]*<SafetyFooterLine\s*\/>[\s\S]*<\/footer>/.test(layout) && otherRoots.length === 0,
    `app/layout.tsx renders <SafetyFooterLine /> inside <footer>, and no other layout opens <html> (others: ${otherRoots.join(", ") || "none"})`);

  // support-page
  const support = await load<{ default: () => null }>("../../app/support/page");
  const lines = await load<{ SUPPORT_LINES_TEXT: string; VICTIM_SUPPORT_LINE: string; SUPPORT_LINE_SOURCES: { url: string; checked: string; quoted: string[] }[] }>("../../src/lib/content-library/supportLines");
  const supportHtml = support ? renderToStaticMarkup(createElement(support.default)) : "";
  const numbers = `${lines?.SUPPORT_LINES_TEXT ?? ""} ${lines?.VICTIM_SUPPORT_LINE ?? ""}`.match(/\d-\d{3}-\d{3}-\d{4}|\d{3}-\d{3}-\d{4}/g) ?? [];
  const missing = numbers.filter((number) => !supportHtml.includes(number));
  const sources = lines?.SUPPORT_LINE_SOURCES ?? [];
  const sourcesOk = sources.length > 0 && sources.every((source) => /^https:\/\/www\.ontario\.ca\//.test(source.url) && /^\d{4}-\d{2}-\d{2}$/.test(source.checked) && supportHtml.includes(source.url) && source.quoted.length > 0);
  check("support-page", Boolean(supportHtml) && numbers.length > 0 && missing.length === 0 && sourcesOk,
    `the /support page renders every reviewed number (missing: ${missing.join(", ") || (supportHtml ? "none" : "no page")}) and each source has an ontario.ca URL, a checked date and a quote (${sourcesOk})`);

  // no-ai-check-wording
  const phrase = /available without an AI safety check/i;
  const withPhrase = [...walk("app"), ...walk("src")].filter((path) => phrase.test(read(path)));
  check("no-ai-check-wording", withPhrase.length === 0, `"available without an AI safety check" appears in: ${withPhrase.join(", ")}`);

  // no-open-box
  const panel = read("app/_components/IntakeReviewPanel.tsx");
  const phaseOpened = walk("app").filter((path) => /<details[^>]*open=\{[^}]*phase\b/.test(read(path)));
  check("no-open-box", !/intake-safety-resources|IMMEDIATE_DANGER_MESSAGE|Assaulted Women/.test(panel) && phaseOpened.length === 0,
    `the review panel holds no helpline box and no <details> is opened by the phase (opened by phase: ${phaseOpened.join(", ") || "none"}; panel box: ${/intake-safety-resources/.test(panel)})`);

  // one-place (site owner, 29 Dec 2026): the footer link is the one place for these resources.
  const KEEPERS = new Set([join("app", "_components", "SafetyFooterLine.tsx"), join("app", "support", "page.tsx"), join("src", "lib", "content-library", "supportLines.ts")]);
  const CRISIS = /\bcall 911\b|1-866-863-0511|1-877-336-2433|1-866-531-2600|1-888-579-2888|416-314-2447|Assaulted Women's Helpline|Victim Support Line/i;
  const carriers = [...walk("app"), ...walk("src")].filter((path) => !KEEPERS.has(path) && CRISIS.test(read(path)));
  const gone = ["app/api/intake/safety-check/route.ts", "app/_components/SafetyNotice.tsx", "app/_components/SafetyHalt.tsx", "src/lib/case-system/intake/safetyPass.ts"].filter((path) => existsSync(join(root, path)));
  check("one-place", carriers.length === 0 && gone.length === 0,
    `only the footer line, /support and supportLines.ts carry a helpline or "call 911" (also in: ${carriers.join(", ") || "none"}); no safety check, notice or halt remains (${gone.join(", ") || "none"})`);

  // links-never-dropped (owner's Chrome check, 2026-10-30): the footer "Other support
  // lines" did nothing on the first click, and the header "My Workspace" did not respond.
  // Both are ordinary links; the intake's leave-guard (IntakeRecovery) takes every
  // same-site link click while signed-in text is unsaved, saves, and navigated only if the
  // save succeeded and the intake had not re-opened -- otherwise the click was dropped.
  // The shared guard must always go where the person clicked once the save settles.
  const leave = await load<{ saveThenLeave: (event: unknown, anchor: unknown, state: { pending: boolean; here: string }, save: () => Promise<unknown>, go: (href: string) => void) => string | null }>("../../app/_components/leaveAfterSave");
  const here = "https://courtsimplified.test/builder?path=family&intake=synthetic";
  const click = () => ({ defaultPrevented: false, button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {} });
  const link = (href: string) => ({ href, target: "", hasAttribute: () => false });
  const outcomes: string[] = [];
  for (const [what, save] of [["save fails", () => Promise.reject(new Error("synthetic"))], ["save succeeds", () => Promise.resolve()]] as const) {
    for (const href of ["https://courtsimplified.test/support", "https://courtsimplified.test/dashboard"]) {
      let went = "";
      const event = click();
      leave?.saveThenLeave(event, link(href), { pending: true, here }, save, (to) => { went = to; });
      await new Promise((resolve) => setTimeout(resolve, 0));
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (went !== href) outcomes.push(`${what}, ${href}: went to ${JSON.stringify(went)}`);
    }
  }
  const idle = click();
  const untouched = leave ? leave.saveThenLeave(idle, link("https://courtsimplified.test/support"), { pending: false, here }, () => Promise.resolve(), () => {}) === null && !idle.prevented : false;
  const recoverySource = read("app/_components/IntakeRecovery.tsx");
  const wired = /saveThenLeave\(/.test(recoverySource) && !/event\.preventDefault\(\);\s*event\.stopPropagation\(\);\s*void flush\(\)/.test(recoverySource);
  check("links-never-dropped", Boolean(leave) && outcomes.length === 0 && untouched && wired,
    `a link clicked while signed-in text is unsaved goes there once the save settles, failed or not (${leave ? outcomes.join("; ") || "ok" : "no shared leave guard"}); nothing is taken when nothing is pending (${untouched}); IntakeRecovery's click guard is the shared one (${wired})`);

  console.log(failures ? `\n${failures} failure(s)` : "\nAll checks pass.");
  process.exit(failures ? 1 : 0);
}
void main();
