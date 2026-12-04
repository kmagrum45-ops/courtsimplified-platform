/**
 * THE DATE A DECISION'S TEXT WAS SAVED FROM THE COURT'S OWN SITE (site owner, 3 Dec 2026, #645 item 3).
 *
 * "Under Sources show the date the decision text was saved from the court's own site. If it is not recorded, show no
 * date, and have the monthly change check record it. Never show a quoting-line date as if it were the download date."
 *
 * docs/sources/README.md records each saved decision: its citation, where it was retrieved from, and the day it was
 * downloaded (a `### file` entry with bullets, or a table under a paragraph that says "Downloaded YYYY-MM-DD"). Only a
 * text retrieved from a court's own site (decisions.scc-csc.ca, ontariocourts.ca) has a date here; one retrieved
 * elsewhere (canlii.org) has none, so the Sources line shows no date for it.
 *
 * `decisionSavesIn` reads the README; scripts/content/writeDecisionSaves.ts writes the table the pages read
 * (decisionSaves.generated.json), and test:decision-saves fails when the two differ. Pure; no network.
 */
import SAVED from "./decisionSaves.generated.json";

export type DecisionSave = { citation: string; savedOn: string; from: string };

/** A court's own site: the Supreme Court of Canada's or the Ontario courts' decisions pages. */
export const COURT_SITE = /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:scc-csc\.ca|ontariocourts\.ca)(?:[/\s(]|$)/i;

/** A decision's citation as the pages write it: "2008 SCC 27", "2009 ONCA 77", "[1999] 1 S.C.R. 201". */
export const CITATION_IN = /\b\d{4} (?:SCC|ONCA|ONSC|ONSCDC) \d+\b|\[\d{4}\] \d+ S\.C\.R\. \d+/;

const DOWNLOADED = /Downloaded:?\**\s+(\d{4}-\d{2}-\d{2})/g;

/** The last "Downloaded YYYY-MM-DD" in the text, or null. */
function lastDownloaded(text: string): string | null {
  let found: string | null = null;
  for (const match of text.matchAll(DOWNLOADED)) found = match[1];
  return found;
}

/** Every saved decision the README records with a citation, where it came from and the day it was downloaded. */
export function decisionSavesIn(readme: string): DecisionSave[] {
  const saves: DecisionSave[] = [];
  const lines = readme.split(/\r?\n/);
  let offset = 0;
  const starts = lines.map((line) => { const at = offset; offset += line.length + 1; return at; });
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    // A `### file` entry: its own bullets, up to the next heading.
    if (/^###\s+`[^`]+`/.test(line)) {
      let end = i + 1;
      while (end < lines.length && !/^#{1,3}\s/.test(lines[end])) end += 1;
      const body = lines.slice(i + 1, end).join("\n");
      const citation = /\*\*(?:Neutral citation|Citation):\*\*\s*([^\n]+)/.exec(body)?.[1].match(CITATION_IN)?.[0];
      const from = /\*\*Retrieved from:\*\*\s*([^\n]+)/.exec(body)?.[1].trim() ?? "";
      const savedOn = lastDownloaded(body);
      if (citation && savedOn) saves.push({ citation, savedOn, from });
      continue;
    }
    // A table row: | `file` | name, citation | retrieved from |, dated by the paragraph above the table.
    const row = /^\|\s*`[^`]+`\s*\|([^|]+)\|([^|]+)\|/.exec(line);
    if (row) {
      const citation = row[1].match(CITATION_IN)?.[0];
      const savedOn = lastDownloaded(readme.slice(0, starts[i]));
      if (citation && savedOn) saves.push({ citation, savedOn, from: row[2].trim() });
    }
  }
  return saves;
}

/** The table the pages read: each citation saved from a court's own site, with the day it was saved (the first record). */
export function courtSiteSaves(saves: readonly DecisionSave[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const save of saves) if (COURT_SITE.test(save.from) && !(save.citation in out)) out[save.citation] = save.savedOn;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

/** The day a decision's text was saved from the court's own site, or null when that is not recorded. */
export function decisionSavedOn(citation: string): string | null {
  return (SAVED as Record<string, string>)[citation] ?? null;
}
