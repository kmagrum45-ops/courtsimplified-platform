/**
 * Writes src/lib/content-library/decisionSaves.generated.json from docs/sources/README.md: each decision saved from a
 * court's own site, with the day it was saved (decisionSaves.ts). `--report` (the monthly change check) also lists every
 * decision the site's claim types cite that has no such date, so it is recorded: fetched from the court's own site
 * (the Fetch Decisions workflow) and entered in the README.
 *
 * Run: npm run docs:decision-saves   (report: node --import tsx scripts/content/writeDecisionSaves.ts --report)
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CITATION_IN, courtSiteSaves, decisionSavesIn } from "../../src/lib/content-library/decisionSaves";
import { CLAIM_TYPES } from "../../src/lib/case-system/intake/claimTypes";
import { decisionCitationOfFile } from "../../src/lib/case-system/results/scResults";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const readme = readFileSync(path.join(ROOT, "docs", "sources", "README.md"), "utf8");
const table = courtSiteSaves(decisionSavesIn(readme));
const out = path.join(ROOT, "src", "lib", "content-library", "decisionSaves.generated.json");
writeFileSync(out, `${JSON.stringify(table, null, 2)}\n`);
console.log(`decisionSaves.generated.json: ${Object.keys(table).length} decisions saved from a court's own site`);

if (process.argv.includes("--report")) {
  const words = JSON.stringify(CLAIM_TYPES);
  const cited = new Set<string>();
  for (const match of words.matchAll(new RegExp(CITATION_IN.source, "g"))) cited.add(match[0]);
  for (const match of words.matchAll(/docs\/sources\/[^"\s]+/g)) { const citation = decisionCitationOfFile(match[0]); if (citation) cited.add(citation); }
  const missing = [...cited].filter((citation) => !(citation in table)).sort();
  const lines = [
    "# Decisions cited without a date saved from the court's own site",
    "",
    missing.length ? "Each needs its text fetched from the court's own site (the Fetch Decisions workflow) and its README entry, with the download date. Until then its Sources line shows no date." : "None: every decision the claim types cite has a date saved from the court's own site.",
    "",
    ...missing.map((citation) => `- ${citation}`),
  ];
  writeFileSync(path.join(ROOT, "decision-saves.md"), `${lines.join("\n")}\n`);
  console.log(missing.length ? `DECISIONS WITHOUT A COURT-SITE DATE: ${missing.length}\n${missing.join("\n")}` : "Every cited decision has a court-site date.");
}
