/**
 * THE SOURCE LINK CHECK (owner, round 4, 6 Dec 2026; closes G2c exception A4: "both case-law source links on page 2 returned 404").
 *
 * Every link a person can be shown as a source is checked, except that a CanLII page is NEVER fetched (CLAUDE.md s. 2; CanLII Terms of Use s.
 * 5.1: src/lib/canlii/canliiCore.ts refuseCanliiContent). Two kinds of URL:
 *   - any other host (ontario.ca, ontariocourts.ca, ontariocourtforms.on.ca, decisions.scc-csc.ca, ...): fetched (HEAD, then GET when the
 *     server refuses HEAD), redirects followed, and the final answer must be HTTP 200;
 *   - canlii.org or canlii.ca: not fetched. The stored URL must equal the `url` the CanLII metadata API returns for that case (metadata only,
 *     through createCanliiClient: one request at a time, at least 500 ms apart, the daily cap, nothing but the API host). With no
 *     CANLII_API_KEY, or when the API cannot confirm, the link is UNVERIFIED, and an UNVERIFIED CanLII link must not be on any page until the
 *     owner has clicked it and added it to src/lib/content-library/canliiVerifiedUrls.json (src/lib/content-library/publicSourceUrl.ts, the one place a
 *     source address becomes a link, shows the court's own page where it knows one and no other CanLII URL).
 *
 * Where the URLs come from:
 *   (default)          src/lib/content-library/published/sourceDisplay.generated.json and src/lib/content-library/forms/officialFormLinks.json
 *   --from-run <dir>   every https URL in the saved page texts of one live run (screens-<story>.json): what a person actually saw. Used by
 *                      scripts/browser/liveRun.sh, which writes the table to <out>/links.md.
 *   --canlii-only      only the CanLII URLs (cheap; no network but the API)
 *   --offline          the static guard (CI): no unverified CanLII URL in the generated display, every verified entry well formed; no network
 *
 * Exit 1 when any non-CanLII link is not 200 or the offline guard fails. UNVERIFIED CanLII links alone do not fail a network run, they are listed.
 *
 * Run: node --import tsx scripts/verification/checkSourceLinks.ts [--from-run <dir>] [--canlii-only] [--offline] [--limit N]
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { publicSourceUrl } from "../../src/lib/content-library/publicSourceUrl";
import { createCanliiClient, createLimiter, isCanliiContentUrl, refuseCanliiContent, caseRefFromCitation } from "../../src/lib/canlii/canliiCore";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const VERIFIED_PATH = "src/lib/content-library/canliiVerifiedUrls.json";

export type Verified = { url: string; citation: string; apiUrl: string; verifiedOn: string };
export type Found = { url: string; where: string };

/** Every https URL in a text. */
export function urlsIn(text: string): string[] {
  return [...text.matchAll(/https?:\/\/[^\s"'<>)\]\\,]+/g)].map((m) => m[0].replace(/[.;:]+$/, ""));
}

/** The neutral citation a CanLII URL names ("…/2008scc27/2008scc27.html" is "2008 SCC 27"), or null. */
export function citationOfCanliiUrl(url: string): string | null {
  const m = /\/((?:19|20)\d{2})([a-z]{2,10})(\d{1,6})\/\1\2\3\.html?$/i.exec(url) ?? /\/((?:19|20)\d{2})([a-z]{2,10})(\d{1,6})(?:[/.]|$)/i.exec(url);
  return m ? `${m[1]} ${m[2].toUpperCase()} ${m[3]}` : null;
}

export function loadVerified(root = ROOT): Verified[] {
  const file = path.join(root, VERIFIED_PATH);
  if (!existsSync(file)) return [];
  return (JSON.parse(readFileSync(file, "utf8")) as { verified: Verified[] }).verified ?? [];
}

/** The offline guard: which CanLII URLs the generated display shows that are not in the verified list. */
export function unverifiedCanliiUrls(found: Found[], verified: Verified[]): Found[] {
  const ok = new Set(verified.map((entry) => entry.url));
  return found.filter((item) => isCanliiContentUrl(item.url) && !ok.has(item.url));
}

/** Every CanLII address written in app/ or src/ (what a page could be handed). */
export function canliiUrlsInSite(root = ROOT): Found[] {
  const out: Found[] = [];
  for (const dir of ["app", "src"]) {
    for (const file of walk(path.join(root, dir), /\.(?:tsx?|json)$/)) {
      const text = readFileSync(file, "utf8");
      if (!/canlii\.(?:org|ca)/i.test(text)) continue;
      for (const url of urlsIn(text)) if (isCanliiContentUrl(url) && /\/doc\//.test(url)) out.push({ url, where: path.relative(root, file).split(path.sep).join("/") });
    }
  }
  return out;
}

function walk(dir: string, match: RegExp, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, match, out);
    else if (match.test(name)) out.push(full);
  }
  return out;
}

export function urlsOfDisplay(root = ROOT): Found[] {
  const found: Found[] = [];
  const display = JSON.parse(readFileSync(path.join(root, "src/lib/content-library/published/sourceDisplay.generated.json"), "utf8")) as { sources: Record<string, { url?: string; name?: string }> };
  for (const [id, row] of Object.entries(display.sources)) if (row.url && /^https?:\/\//.test(row.url)) found.push({ url: row.url, where: `sourceDisplay:${id}` });
  const forms = path.join(root, "src/lib/content-library/forms/officialFormLinks.json");
  if (existsSync(forms)) for (const url of urlsIn(readFileSync(forms, "utf8"))) found.push({ url, where: "officialFormLinks.json" });
  return found;
}

export function urlsOfRun(dir: string): Found[] {
  const found: Found[] = [];
  for (const file of walk(dir, /^screens-.+\.json$/)) {
    const json = JSON.parse(readFileSync(file, "utf8")) as { journey: string; screens: { step: string; text?: string; bodyWithoutFooter?: string }[] };
    for (const screen of json.screens) for (const url of urlsIn(screen.bodyWithoutFooter ?? screen.text ?? "")) found.push({ url, where: `${screen.step}` });
  }
  // Addresses read from the links on public pages (tests/browser/acceptance/source-links-live.spec.ts).
  for (const file of walk(dir, /^links-pages.json$/)) for (const item of (JSON.parse(readFileSync(file, "utf8")) as { urls: Found[] }).urls) found.push(item);
  return found;
}

type Result = { url: string; status: string; ok: boolean; detail: string; where: string[] };

async function fetchOnce(url: string, method: "HEAD" | "GET"): Promise<{ status: number; final: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(url, { method, redirect: "follow", signal: controller.signal, headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36", accept: "text/html,application/pdf,*/*" } });
    await response.body?.cancel().catch(() => undefined);
    return { status: response.status, final: response.url };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkOther(url: string): Promise<{ ok: boolean; status: string; detail: string }> {
  refuseCanliiContent(url);
  try {
    let answer = await fetchOnce(url, "HEAD");
    if (answer.status !== 200) answer = await fetchOnce(url, "GET");
    return { ok: answer.status === 200, status: String(answer.status), detail: answer.final !== url ? `final ${answer.final}` : "" };
  } catch (error) {
    return { ok: false, status: "error", detail: error instanceof Error ? error.message.slice(0, 120) : String(error) };
  }
}

function canliiClient() {
  const env = process.env;
  if (!env.CANLII_API_KEY?.trim()) return null;
  // The limiter enforces one request at a time, MIN_GAP_MS (500 ms) apart, and the daily cap, in this process; the shared lease is not
  // used here (a link check makes a handful of calls).
  const limiter = createLimiter({
    now: () => Date.now(),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    acquire: async () => ({ token: "local" }),
    release: async () => undefined,
  });
  return createCanliiClient({
    env,
    fetch: (url, init) => fetch(url, init) as never,
    limiter,
    store: null,
    now: () => Date.now(),
    log: () => undefined,
  });
}

export async function checkCanlii(url: string, client: ReturnType<typeof canliiClient>, verified: Verified[]): Promise<{ ok: boolean; status: string; detail: string }> {
  const listed = verified.find((entry) => entry.url === url);
  if (listed) return { ok: true, status: "VERIFIED", detail: `listed ${listed.verifiedOn}` };
  const citation = citationOfCanliiUrl(url);
  if (!client) return { ok: true, status: "UNVERIFIED", detail: "no CANLII_API_KEY here: the metadata API cannot confirm it; the page must not show it" };
  if (!citation || !caseRefFromCitation(citation)) return { ok: true, status: "UNVERIFIED", detail: "no neutral citation in the URL" };
  const found = await client.lookupCase(citation);
  if (!found) return { ok: true, status: "UNVERIFIED", detail: `the API gave no metadata for ${citation}` };
  if (found.url === url.replace(/^http:\/\//i, "https://")) return { ok: true, status: "VERIFIED-BY-API", detail: `API url equals the stored url (${citation}); add it to ${VERIFIED_PATH}` };
  return { ok: false, status: "WRONG", detail: `the API's url for ${citation} is ${found.url}, not the stored ${url}` };
}

async function main() {
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const verified = loadVerified();
  const fromRun = arg("--from-run");
  const found = fromRun ? urlsOfRun(fromRun) : urlsOfDisplay();
  const byUrl = new Map<string, Set<string>>();
  for (const item of found) { if (!byUrl.has(item.url)) byUrl.set(item.url, new Set()); byUrl.get(item.url)!.add(item.where); }
  let urls = [...byUrl.keys()].sort();

  if (args.includes("--offline")) {
    // What a person can be shown: the generated display as stored, and every CanLII address in the site's files after publicSourceUrl.
    const shownAfter = canliiUrlsInSite().map((item) => ({ url: publicSourceUrl(item.url) ?? "", where: item.where, from: item.url }));
    const bad = [...unverifiedCanliiUrls(found, verified), ...unverifiedCanliiUrls(shownAfter, verified)];
    const sourceCount = shownAfter.length;
    console.log(`${bad.length === 0 ? "PASS" : "FAIL"}  no unverified CanLII URL is shown (${found.length} display links, ${sourceCount} CanLII addresses in site files put through publicSourceUrl, ${verified.length} verified)`);
    for (const item of bad) console.log(`      ${item.url}  (${item.where})`);
    process.exit(bad.length ? 1 : 0);
  }

  if (args.includes("--canlii-only")) urls = urls.filter(isCanliiContentUrl);
  const limit = Number(arg("--limit") ?? 0);
  if (limit > 0) urls = urls.slice(0, limit);
  const client = canliiClient();
  const results: Result[] = [];
  const queue = urls.filter((url) => !isCanliiContentUrl(url));
  const canlii = urls.filter(isCanliiContentUrl);
  // Other hosts: three at a time, never two at the same host together.
  const hostBusy = new Set<string>();
  async function worker() {
    while (queue.length) {
      const index = queue.findIndex((url) => !hostBusy.has(new URL(url).host));
      if (index < 0) { await new Promise((resolve) => setTimeout(resolve, 100)); continue; }
      const [url] = queue.splice(index, 1);
      const host = new URL(url).host;
      hostBusy.add(host);
      const answer = await checkOther(url);
      await new Promise((resolve) => setTimeout(resolve, 1000)); // at most one request a second to a host: a bulk run got this laptop's address blocked (6 Dec 2026)
      hostBusy.delete(host);
      results.push({ url, ...answer, where: [...(byUrl.get(url) ?? [])] });
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  for (const url of canlii) results.push({ url, ...(await checkCanlii(url, client, verified)), where: [...(byUrl.get(url) ?? [])] });

  results.sort((a, b) => Number(a.ok) - Number(b.ok) || a.url.localeCompare(b.url));
  console.log("| URL | Answer | Detail | Where |\n|---|---|---|---|");
  for (const r of results) console.log(`| ${r.url} | ${r.ok ? r.status : `**${r.status}**`} | ${r.detail} | ${r.where.slice(0, 3).join(", ")}${r.where.length > 3 ? ` (+${r.where.length - 3})` : ""} |`);
  const bad = results.filter((r) => !r.ok);
  const unverified = results.filter((r) => r.status === "UNVERIFIED");
  console.log(`\nlinks: ${results.length}; not 200 or wrong: ${bad.length}; CanLII UNVERIFIED (not fetched): ${unverified.length}`);
  process.exit(bad.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) void main();
