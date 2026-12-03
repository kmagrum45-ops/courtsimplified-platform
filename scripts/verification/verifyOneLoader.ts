/**
 * ONE LOADER OF A PERSON'S CASE (site owner, 3 Dec 2026: Phase 1 (a) of docs/status/one-record-audit.md on status/lane-a).
 *
 * What it asserts, with no network:
 *   1. src/lib/case-system/loadCase.ts loadOwnedCase waits for this case's saves on their way (positionSavesSettled),
 *      reads by id AND owner, and tries a failed read again;
 *   2. PROPERTY: no code outside app/api reads ONE case by its id (`.from("cases")` with `.eq("id", ...)`, not a write)
 *      except through loadOwnedCase, or in a file listed below as a save that reads the row it is about to write, with
 *      its reason. A list that must be kept is fine; a new reader that skips the loader fails;
 *   3. the case page, page 1 / page 2 / the builder (intakeCheckpoint.ts loadCheckpointCase), the forms page and the
 *      saved-court lookup call loadOwnedCase;
 *   4. self-test: a synthetic page that reads a case by id directly is caught, and one using the loader is not.
 *
 * WHAT FAILURE THIS CATCHES: a page reading the case its own way again, so two pages show the same case differently
 * (one waits for saves on their way and one does not; one retries and one says "could not be loaded").
 *
 * Run: npm run test:one-loader
 */
import fs from "node:fs";
import path from "node:path";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

/** Code that reads the row it is about to write (a compare-and-swap or read-modify-write save), not a page showing it. */
const SAVES_THAT_READ: Record<string, string> = {
  "src/lib/case-system/loadCase.ts": "the one loader itself",
  "src/lib/case-system/updateCaseRecord.ts": "the compare-and-swap save reads the row it writes (updated_at guard)",
  "src/lib/case-system/intakeCheckpoint.ts": "checkpointMatches reads only the saved revision, to refuse a stale save",
  "app/builder/page.tsx": "the full-form save reads the record it writes (Phase 1 (c) moves it to the one save route)",
  "app/builder/_components/positionSave.ts": "the position save reads the record it writes",
  "src/lib/supabase/serverAuth.ts": "the server's ownership check for API routes (getAuthenticatedOwnedCase), not a page",
};

/** Each `.from("cases")` read of ONE case by id: the line, when the statement reads (select) and filters by id. */
export function directCaseReads(source: string): number[] {
  const lines: number[] = [];
  for (const match of source.matchAll(/\.from\(\s*["']cases["']\s*\)/g)) {
    const at = match.index ?? 0;
    const statement = source.slice(at, at + 600).split(/;\s*(?:\n|$)/)[0];
    if (!/\.select\(/.test(statement) || /\.(?:update|insert|upsert|delete)\(/.test(statement)) continue;
    if (!/\.eq\(\s*["']id["']/.test(statement)) continue;
    lines.push(source.slice(0, at).split("\n").length);
  }
  return lines;
}

const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const child = path.join(dir, entry.name).replace(/\\/g, "/");
    if (entry.isDirectory()) { if (entry.name !== "node_modules" && child !== "app/api") walk(child); }
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(child);
  }
};
walk("app");
walk("src");

// 1. The loader.
const loader = fs.readFileSync("src/lib/case-system/loadCase.ts", "utf8");
check("1. loadOwnedCase waits for saves on their way, reads by id and owner, and retries",
  /await positionSavesSettled\(caseId\)/.test(loader) && /\.eq\("id", caseId\)\.eq\("user_id", ownerId\)/.test(loader) && /for \(let attempt = 1; result\.error/.test(loader));

// 2. No reader of one case skips the loader.
const skipping = files.filter((file) => !(file in SAVES_THAT_READ)).flatMap((file) => directCaseReads(fs.readFileSync(file, "utf8")).map((line) => `${file}:${line}`));
check(`2. no code reads one case by id except through loadOwnedCase (${files.length} files)`, files.length > 300 && skipping.length === 0, skipping.join("; "));
const stale = Object.keys(SAVES_THAT_READ).filter((file) => !fs.existsSync(file));
check("2. every listed save still exists (a deleted one is taken off the list)", stale.length === 0, stale.join(", "));

// 3. The pages that show a case use it.
for (const [file, what] of [["app/cases/[id]/layout.tsx", "the case page"], ["src/lib/case-system/intakeCheckpoint.ts", "page 1, page 2 and the builder (loadCheckpointCase)"], ["app/forms/FormsWorkspace.tsx", "the forms page"], ["app/_components/IntakeRecovery.tsx", "the saved-court lookup"]] as const) {
  // A call, with or without a type argument (the saved-court lookup's is nested: <Parameters<...>[0]>).
  check(`3. ${what} reads the case through loadOwnedCase`, /\bloadOwnedCase\b[^;()]*\(/.test(fs.readFileSync(file, "utf8").replace(/^import .*$/gm, "")));
}

// 3b. The builder pages show this case's unsaved position parts themselves (positionSave.ts withReplayedPosition): their
// read never sends them first, or a date answered just before a reload is gone after it (story-pack "28oct lost save").
check("3b. page 1, page 2, the builder and the saved-court lookup read without settling saves first (settleSaves: false)",
  /loadOwnedCase<CheckpointRow>\([^;]*settleSaves: false/.test(fs.readFileSync("src/lib/case-system/intakeCheckpoint.ts", "utf8"))
    && /loadOwnedCase<[^;]*SAVED_COURT_COLUMNS, settleSaves: false/.test(fs.readFileSync("app/_components/IntakeRecovery.tsx", "utf8")));

// 4. Self-test.
const direct = `const { data } = await supabase\n  .from("cases")\n  .select("id,master_result")\n  .eq("id", caseId)\n  .maybeSingle();`;
const viaLoader = `const { data } = await loadOwnedCase(supabase, caseId, userId);\nconst list = await supabase.from("cases").select("id").eq("user_id", userId);`;
const write = `await supabase.from("cases").update({ title }).eq("id", caseId);`;
check("4. self-test: a direct read of one case is caught; the loader, a list and a write are not", directCaseReads(direct).length === 1 && directCaseReads(viaLoader).length === 0 && directCaseReads(write).length === 0);

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nEvery page reads a case through the one loader.");
