/**
 * db:apply -- check a database, or apply ONE migration to it, through the Supabase Management API (site owner, 27 Dec 2026:
 * "Build and test the db:apply script on staging with a read-only test ... Never use it on production without my 'yes,
 * apply <migration> to production'").
 *
 * WHY. db:migrate (applyMigrations.ts) drives the Supabase CLI, which needs the database password, and no machine here has it;
 * so 20261212180000, 20261219220000 and 20261221090000 were applied by hand in the SQL Editor and recorded by hand. The
 * Management API's SQL endpoint (POST /v1/projects/{ref}/database/query; docs/ARCHITECTURE.md, "Production's installed
 * Postgres extensions") runs SQL over HTTPS with a personal access token, scoped by the site owner to the two projects.
 *
 * THE TOKEN. SUPABASE_ACCESS_TOKEN from ~/.courtsimplified/.env.supabase.local, else from the environment (outside the
 * repository). It is never printed: every text this script prints from the API passes through `scrub`.
 *
 * WHAT IT DOES
 *   --check (READ-ONLY): the project is the one environments.json names for that environment (resolved by REF, then its
 *     name, region and status compared); every repository migration is listed as recorded in the database's
 *     supabase_migrations.schema_migrations, in the committed ledger (supabase/applied-migrations.json), both or neither.
 *     Every query is sent with `read_only: true`, which the API runs in a read-only transaction: Postgres refuses any write
 *     (measured on staging, 27 Dec 2026: "cannot execute CREATE TABLE in a read-only transaction", 25006).
 *   --migration <file>: ONE migration. Without --confirm, a dry run that prints the plan. With --confirm, the file's SQL and
 *     its record in schema_migrations go in one transaction (a file with its own BEGIN/COMMIT runs as written, then is
 *     recorded), the record is read back, and the ledger gets its line, to be committed.
 *
 * WHAT IT WILL NOT DO
 *   - Run anything but read-only queries without --confirm.
 *   - Re-run a migration the database already records.
 *   - Touch production unless staging's ledger records the same file with the same hash, --owner-yes is exactly
 *     "yes, apply <file or version> to production" for this migration, and --backup names a dump that exists and is not empty
 *     (CLAUDE.md s. 6: "Take one before any change to production, and check its byte count").
 *   - Resolve a project by name.
 *
 * Usage:
 *   npm run db:apply -- --env staging --check
 *   npm run db:apply -- --env staging --migration 20261221090000_one_events_record.sql
 *   npm run db:apply -- --env staging --migration 20261221090000_one_events_record.sql --confirm
 *   npm run db:apply -- --env production --migration <file> --confirm --owner-yes "yes, apply <file> to production" --backup <dump>
 */
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { migrationFiles, migrationHash, normalizedMigrationBytes, productionBlockers } from "./applyMigrations";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const MIGRATIONS_DIR = path.join(ROOT, "supabase", "migrations");
const LEDGER_FILE = path.join(ROOT, "supabase", "applied-migrations.json");
const ENVIRONMENTS_FILE = path.join(ROOT, "supabase", "environments.json");
const TOKEN_FILE = path.join(os.homedir(), ".courtsimplified", ".env.supabase.local");
const API = "https://api.supabase.com/v1";

type Env = "staging" | "production";
type LedgerEntry = { migration: string; sha256: string; environment: Env; ref: string; appliedAt: string; appliedBy: string };

/** A migration's version: the digits before its first underscore. */
export const versionOf = (file: string): string => file.split("_")[0];
/** A migration's name as the CLI records it: the file name after the version, without ".sql". */
export const nameOf = (file: string): string => file.replace(/\.sql$/, "").split("_").slice(1).join("_");

/** The words the site owner must say for production, and whether `given` says them for this file (its name or version). */
export const ownerYesFor = (file: string): string => `yes, apply ${file} to production`;
export function ownerSaidYes(file: string, given: string | null | undefined): boolean {
  const said = (given ?? "").trim().replace(/\s+/g, " ").replace(/[.!]$/, "").toLowerCase();
  return said === ownerYesFor(file).toLowerCase() || said === `yes, apply ${versionOf(file)} to production`;
}

/** Whether the SQL controls its own transaction (a BEGIN, COMMIT or ROLLBACK statement on its own line). */
export const hasOwnTransaction = (sql: string): boolean => /^\s*(?:begin|commit|rollback|start\s+transaction)\s*;/im.test(sql);

/** A string as a SQL literal (single quotes doubled). */
const literal = (text: string): string => `'${text.replace(/'/g, "''")}'`;

/** The statement that records a migration as applied, changing nothing if it is already recorded. */
export const recordSql = (file: string): string =>
  `insert into supabase_migrations.schema_migrations (version, name) select ${literal(versionOf(file))}, ${literal(nameOf(file))} where not exists (select 1 from supabase_migrations.schema_migrations where version = ${literal(versionOf(file))});`;

/** What is sent to apply a migration: in one transaction with its record, unless the file runs its own. */
export function applyBatches(file: string, sql: string): string[] {
  return hasOwnTransaction(sql) ? [sql, recordSql(file)] : [`begin;\n${sql}\n;\n${recordSql(file)}\ncommit;`];
}

/** The request body for one query: read-only unless it is the confirmed apply. */
export const queryBody = (query: string, readOnly: boolean): string => JSON.stringify(readOnly ? { query, read_only: true } : { query });

/** Any text with the token taken out. */
export const scrub = (text: string, token: string): string => (token ? text.split(token).join("[token]") : text);

/** What refuses this apply, or [] when it may go ahead (pure: the files, ledger and checks are passed in). */
export function applyRefusals(input: {
  env: Env; file: string; files: readonly string[]; ledger: readonly LedgerEntry[]; recordedOnDb: boolean; hashOf: (file: string) => string;
  ownerYes?: string | null; backup?: { path: string; bytes: number } | null;
}): string[] {
  const out: string[] = [];
  if (!input.files.includes(input.file)) out.push(`${input.file} is not a file in supabase/migrations`);
  if (input.recordedOnDb) out.push(`${input.file} is already recorded in this database's schema_migrations: it is never run twice`);
  if (input.env === "production") {
    if (input.files.includes(input.file) && productionBlockers([input.file], input.ledger, input.hashOf).length) out.push(`staging's ledger does not record ${input.file} with this content: apply it to staging first`);
    if (!ownerSaidYes(input.file, input.ownerYes)) out.push(`production needs the site owner's own words, passed as --owner-yes "${ownerYesFor(input.file)}"`);
    if (!input.backup || input.backup.bytes <= 0) out.push(`production needs --backup <dump>: a backup taken before the change, that exists and is not empty${input.backup ? ` (${input.backup.path} is 0 bytes)` : ""}`);
  }
  return out;
}

/**
 * The token: the site owner's file first, the environment only when the file holds none. THIS CAUGHT US on 27 Dec 2026: the
 * development machine's shell still exports an older SUPABASE_ACCESS_TOKEN that the API refuses ("Invalid access token",
 * 401), and reading the environment first hid the owner's new, project-scoped token in the file.
 */
function tokenOf(): string {
  const line = existsSync(TOKEN_FILE) ? readFileSync(TOKEN_FILE, "utf8").split(/\r?\n/).find((each) => /^\s*SUPABASE_ACCESS_TOKEN\s*=/.test(each)) : undefined;
  const fromFile = line ? line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "") : "";
  return fromFile || process.env.SUPABASE_ACCESS_TOKEN?.trim() || "";
}

async function api(token: string, route: string, init?: { body: string }): Promise<{ status: number; json: unknown; text: string }> {
  const response = await fetch(`${API}${route}`, { method: init ? "POST" : "GET", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, ...(init ? { body: init.body } : {}) });
  const text = scrub(await response.text(), token);
  let json: unknown = null;
  try { json = JSON.parse(text); } catch { /* not JSON: the text says why */ }
  return { status: response.status, json, text };
}

async function query(token: string, ref: string, sql: string, readOnly: boolean): Promise<Record<string, unknown>[]> {
  const result = await api(token, `/projects/${ref}/database/query`, { body: queryBody(sql, readOnly) });
  if (result.status >= 300 || !Array.isArray(result.json)) throw new Error(`the query was refused (${result.status}): ${result.text.slice(0, 400)}`);
  return result.json as Record<string, unknown>[];
}

const arg = (flag: string): string | null => { const at = process.argv.indexOf(flag); return at >= 0 ? process.argv[at + 1] ?? null : null; };
const hasFlag = (flag: string): boolean => process.argv.includes(flag);
const loadLedger = (): LedgerEntry[] => (existsSync(LEDGER_FILE) ? (JSON.parse(readFileSync(LEDGER_FILE, "utf8")) as LedgerEntry[]) : []);

async function main(): Promise<void> {
  const env = arg("--env");
  if (env !== "staging" && env !== "production") { console.error("Name the database: --env staging or --env production."); process.exitCode = 1; return; }
  const target = (JSON.parse(readFileSync(ENVIRONMENTS_FILE, "utf8")) as { environments: Record<Env, { ref: string; intendedName: string; region: string }> }).environments[env];
  console.log(`Target: ${env}, ref ${target.ref} (expected name ${target.intendedName}, ${target.region})`);
  const token = tokenOf();
  if (!token) { console.error(`No access token: set SUPABASE_ACCESS_TOKEN or put it in ${TOKEN_FILE}.`); process.exitCode = 1; return; }

  // 1. The project is the one this environment names (by ref, then its name, region and status).
  const project = await api(token, `/projects/${target.ref}`);
  const info = (project.json ?? {}) as { name?: string; region?: string; status?: string };
  if (project.status !== 200) { console.error(`The project could not be read (${project.status}): ${project.text.slice(0, 300)}`); process.exitCode = 1; return; }
  console.log(`Project: ${info.name}, ${info.region}, ${info.status}`);
  if (info.name !== target.intendedName || info.region !== target.region) { console.error(`STOP: ${target.ref} is "${info.name}" in ${info.region}, not ${target.intendedName} in ${target.region}.`); process.exitCode = 1; return; }

  // 2. What the database records (read-only).
  const rows = await query(token, target.ref, "select version, name from supabase_migrations.schema_migrations order by version", true);
  const onDb = new Set(rows.map((row) => String(row.version)));
  const ledger = loadLedger();
  const files = migrationFiles();
  const inLedger = (file: string) => ledger.some((entry) => entry.environment === env && entry.migration === file && entry.sha256 === migrationHash(file));

  if (hasFlag("--check")) {
    const readOnly = await query(token, target.ref, "select current_setting('transaction_read_only') as read_only", true);
    console.log(`Read-only transaction: ${readOnly[0]?.read_only === "on" ? "yes" : "NO"}`);
    const lines = files.map((file) => ({ file, db: onDb.has(versionOf(file)), ledger: inLedger(file) }));
    for (const line of lines) console.log(`  ${line.db ? "db" : "--"} ${line.ledger ? "ledger" : "------"}  ${line.file}`);
    const notOnDb = lines.filter((line) => !line.db);
    const differ = lines.filter((line) => line.db !== line.ledger);
    console.log(`${files.length} migration files; ${files.length - notOnDb.length} recorded in the database, ${lines.filter((line) => line.ledger).length} in the ledger; ${rows.length} rows in schema_migrations.`);
    console.log(notOnDb.length ? `Not recorded in the database: ${notOnDb.map((line) => line.file).join(", ")}` : "Every repository migration is recorded in the database.");
    if (differ.length) console.log(`The database and the ledger disagree on: ${differ.map((line) => `${line.file} (${line.db ? "database only" : "ledger only"})`).join(", ")}`);
    const extra = [...onDb].filter((version) => !files.some((file) => versionOf(file) === version));
    if (extra.length) console.log(`Recorded in the database with no file here: ${extra.join(", ")}`);
    return;
  }

  // 3. One migration.
  const file = arg("--migration");
  if (!file) { console.error("Pass --check, or --migration <file>."); process.exitCode = 1; return; }
  const backupPath = arg("--backup");
  const refusals = applyRefusals({
    env, file, files, ledger, recordedOnDb: onDb.has(versionOf(file)), hashOf: migrationHash, ownerYes: arg("--owner-yes"),
    backup: backupPath ? { path: backupPath, bytes: existsSync(backupPath) ? statSync(backupPath).size : 0 } : null,
  });
  if (refusals.length) { console.error(`REFUSED:\n${refusals.map((each) => `  - ${each}`).join("\n")}`); process.exitCode = 1; return; }
  const sql = normalizedMigrationBytes(readFileSync(path.join(MIGRATIONS_DIR, file)));
  const batches = applyBatches(file, sql);
  console.log(`Plan: apply ${file} (sha256 ${migrationHash(file)}, ${sql.length} characters) to ${env}, ${hasOwnTransaction(sql) ? "as written (it runs its own transaction), then record it" : "in one transaction with its record"}.`);
  if (!hasFlag("--confirm")) { console.log("Dry run: nothing was changed. Add --confirm to apply."); return; }
  for (const batch of batches) await query(token, target.ref, batch, false);
  const after = await query(token, target.ref, `select count(*)::int as n from supabase_migrations.schema_migrations where version = ${literal(versionOf(file))}`, true);
  if (Number(after[0]?.n) !== 1) { console.error(`STOP: after applying, ${versionOf(file)} is not recorded once in schema_migrations.`); process.exitCode = 1; return; }
  writeFileSync(LEDGER_FILE, `${JSON.stringify([...ledger, { migration: file, sha256: migrationHash(file), environment: env, ref: target.ref, appliedAt: new Date().toISOString(), appliedBy: `db:apply (Management API) by ${os.userInfo().username}` }], null, 2)}\n`);
  console.log(`Applied and recorded. ${path.relative(ROOT, LEDGER_FILE)} has its line: commit it.`);
}

if (process.argv[1] && process.argv[1].endsWith("applyOne.ts")) {
  main().catch((error: Error) => { console.error(scrub(error.message, tokenOf())); process.exitCode = 1; });
}
