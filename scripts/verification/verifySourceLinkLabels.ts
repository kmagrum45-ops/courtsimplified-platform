/**
 * test:source-link-labels -- source links name their law, and the name is the
 * library's own.
 *
 * Checks: (1) every title in ELAWS_TITLES is the title the corpus index gives
 * that e-Laws id, so a link never shows a name the library does not use;
 * (2) a rule number in the sentence goes on a rules link and a section number
 * on an Act's link, never on a different law's link; (3) an unknown address
 * still gets a plain label; (4) no page shows a web address as a link's
 * words (site owner, 19 Dec 2026: "titled links ... never bare web
 * addresses"), and page 2's Sources carry the law's name. Exists to catch the outside tester's finding of
 * 2026-10-11 (every link read "Source") coming back, and a mislabelled link.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { ELAWS_TITLES, elawsId, sourceLinkLabel } from "../../src/lib/content-library/sourceLinkLabel";
import { sourcesOf } from "../../src/lib/case-system/results/scResults";

let failed = 0;
const check = (name: string, ok: boolean) => { console.log(`${ok ? "ok  " : "FAIL"}  ${name}`); if (!ok) failed++; };

const index = JSON.parse(readFileSync(path.resolve(__dirname, "../../docs/sources/retrieval/corpus-index.json"), "utf8"));
const sources: { url?: string; title: string }[] = Array.isArray(index.sources) ? index.sources : Object.values(index.sources);
const register = new Map<string, string>();
for (const source of sources) { const id = source.url ? elawsId(source.url) : null; if (id) register.set(id, source.title); }
for (const [id, title] of Object.entries(ELAWS_TITLES)) check(`${id} is titled as the library titles it`, register.get(id) === title);

const SCR = "https://www.ontario.ca/laws/docs/980258_e.doc";
check("a rule cited beside a rules link is named", sourceLinkLabel(SCR, "Serve it under rule 8.02(a) personally.") === "Rules of the Small Claims Court, r. 8.02(a)");
check("no number when the sentence cites none", sourceLinkLabel(SCR, "Serve the claim.") === "Rules of the Small Claims Court");
check("a section number does not go on a rules link", sourceLinkLabel(SCR, "Under s. 22(1) the court continues.") === "Rules of the Small Claims Court");
check("a number for a different named law is not put on this link",
  sourceLinkLabel("https://www.ontario.ca/laws/statute/02l24", "Occupiers' Liability Act s. 6.1 needs notice in 60 days.") === "Limitations Act, 2002");
check("an Act's own section is named", sourceLinkLabel("https://www.ontario.ca/laws/statute/02l24", "The basic limitation period is in s. 4.") === "Limitations Act, 2002, s. 4");
check("an unknown address still gets a label", sourceLinkLabel("https://example.org/x", "text") === "Source");
check("the overview panel uses the label", readFileSync(path.resolve(__dirname, "../../app/builder/_components/IntelligenceOverviewPanel.tsx"), "utf8").includes("sourceLinkLabel("));

// (4) Titled links, never bare web addresses (site owner, 19 Dec 2026, BIG TEST 1 item 9): no page shows an address as a link's
// words, and page 2's Sources and the parties step's note show the law's name.
{
  const APP = path.resolve(__dirname, "../../app");
  const pages: string[] = [];
  const walk = (dir: string) => { for (const entry of readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) walk(full); else if (/\.tsx$/.test(entry.name)) pages.push(full); } };
  walk(APP);
  const BARE = />\s*\{\s*[\w.?]*(?:sourceUrl|\.url|Url|href)\s*\}\s*<\/(?:a|SourceLink)>/;
  const bare = pages.filter((file) => BARE.test(readFileSync(file, "utf8"))).map((file) => path.relative(APP, file));
  check(`no page shows a web address as a link's words${bare.length ? ` (${bare.join(", ")})` : ""}`, bare.length === 0);
  const synthetic = '<a href={source.url}>{source.url}</a>';
  check("the bare-address check catches one (self-test)", BARE.test(synthetic) && !BARE.test('<a href={source.url}>{source.title}</a>'));
  const line = { key: "k", name: "Serving the claim", text: "Serve it under rule 8.02(a) personally.", sourceUrl: SCR, verifiedAt: "2026-12-01" };
  const [titled] = sourcesOf([line]);
  check("page 2's Sources: a link carries the law's name and the citing line's rule", titled?.url === SCR && titled?.title === "Rules of the Small Claims Court, r. 8.02(a)");
  // Each source once in the list, by the words a reader sees (batch live run, 21 Dec 2026).
  const lines = [
    { ...line, key: "a", text: "Under s. 4 of the Limitations Act, 2002, two years.", sourceUrl: "https://www.ontario.ca/laws/statute/02l24" },
    { ...line, key: "b", text: "Under s. 4 of the Limitations Act, 2002, two years.", sourceUrl: "https://www.ontario.ca/laws/docs/02l24_e.doc" },
    { ...line, key: "c", text: "Start your claim.", sourceUrl: "https://www.ontario.ca/document/guide-procedures-small-claims-court/making-claim" },
    { ...line, key: "d", text: "Small Claims Court.", sourceUrl: "https://www.ontario.ca/page/suing-someone-small-claims-court" },
  ];
  const listed = sourcesOf(lines).map((source) => source.title ?? "");
  check(`page 2's Sources: one law at one section is listed once, whichever of its addresses cites it (${JSON.stringify(listed)})`, listed.filter((title) => title === "Limitations Act, 2002, s. 4").length === 1);
  check("page 2's Sources: no two lines show the same words", new Set(listed.map((title) => title.toLowerCase())).size === listed.length && listed.length === 3);
  check("two different ontario.ca pages get different names, from their own addresses",
    sourceLinkLabel("https://www.ontario.ca/document/guide-procedures-small-claims-court/making-claim") === "Government of Ontario guide, Making claim" &&
    sourceLinkLabel("https://www.ontario.ca/page/suing-someone-small-claims-court#section-2") === "Government of Ontario, Suing someone small claims court" &&
    sourceLinkLabel("https://www.ontario.ca/document/your-guide-employment-standards-act-0") === "Government of Ontario, Your guide employment standards act" &&
    sourceLinkLabel("https://www.ontario.ca/locations/courts/") === "Government of Ontario");
  const results = readFileSync(path.join(APP, "builder/_flow/ResultsBlocks.tsx"), "utf8");
  const parties = readFileSync(path.join(APP, "_components/PartiesStep.tsx"), "utf8");
  check("page 2's Sources and the parties note show the title through SourceLink", /<SourceLink url=\{source\.url\}[^>]*>\{source\.title/.test(results) && /sourceLinkLabel\(parentOffer\.line\.sourceUrl, parentOffer\.line\.text\)/.test(parties));
}

if (failed) { console.log(`\n${failed} check(s) failed.`); process.exit(1); }
console.log("\nAll source link label checks passed.");
