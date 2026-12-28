/**
 * db:apply's refusals, checked without a network or a database (scripts/db/applyOne.ts; site owner, 27 Dec 2026: "never
 * touch production without my 'yes, apply <migration> to production'").
 *
 * It asserts:
 *   1. production is refused without the site owner's exact words for THIS migration (its file name or version), without a
 *      backup that exists and is not empty, and before staging's ledger records the same file with the same content;
 *      with all three it is not refused (the positive control);
 *   2. a migration the database already records is refused, on either database (never run twice), and a file that is not in
 *      supabase/migrations is refused;
 *   3. staging needs none of the production conditions;
 *   4. --check is read-only: its queries are sent with `read_only: true`, and only the confirmed apply is sent without it
 *      (the script's source sends `false` only in the apply loop);
 *   5. a migration is applied in one transaction with its record, unless it runs its own BEGIN/COMMIT, which then runs as
 *      written and is recorded after; the record never inserts a second row for a version;
 *   6. the token never reaches the output: every API text passes through `scrub`, and the script never logs the token
 *      variable.
 *
 * WHAT FAILURE THIS CATCHES: a production apply let through without the owner's words, a backup or staging first; a migration
 * run twice; a --check that could write; a nested transaction that commits half a migration; a printed access token.
 *
 * Run: npm run test:db-apply
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { applyBatches, applyRefusals, hasOwnTransaction, ownerSaidYes, ownerYesFor, queryBody, recordSql, scrub } from "../db/applyOne";

let failed = 0;
const check = (name: string, run: () => void) => {
  try { run(); console.log(`PASS  ${name}`); } catch (error) { failed += 1; console.log(`FAIL  ${name}\n      ${(error as Error).message.split("\n").slice(0, 8).join("\n      ")}`); }
};

const FILE = "20990101000000_synthetic_test.sql";
const files = [FILE];
const hashOf = () => "h1";
const stagingRecorded = [{ migration: FILE, sha256: "h1", environment: "staging" as const, ref: "icpvzwxyjsdgyqfkwycw", appliedAt: "2099-01-01", appliedBy: "test" }];
const yes = ownerYesFor(FILE);
const backup = { path: "dump.sql", bytes: 1024 };
const base = { env: "production" as const, file: FILE, files, ledger: stagingRecorded, recordedOnDb: false, hashOf, ownerYes: yes, backup };

check("1. production: refused without the owner's exact words, a non-empty backup, or staging first; allowed with all three", () => {
  assert.deepEqual(applyRefusals(base), [], "with every condition met, production was refused");
  assert.ok(applyRefusals({ ...base, ownerYes: null }).some((each) => /owner's own words/.test(each)), "no words, not refused");
  assert.ok(applyRefusals({ ...base, ownerYes: "yes" }).some((each) => /owner's own words/.test(each)), "a bare yes, not refused");
  assert.ok(applyRefusals({ ...base, ownerYes: "yes, apply 20990101000001_other.sql to production" }).some((each) => /owner's own words/.test(each)), "another migration's words, not refused");
  assert.ok(applyRefusals({ ...base, ownerYes: "yes, apply 20990101000000_synthetic_test.sql to staging" }).some((each) => /owner's own words/.test(each)), "staging's words, not refused");
  assert.ok(ownerSaidYes(FILE, "Yes, apply 20990101000000 to production."), "the version, as the owner may write it, is not taken");
  assert.ok(applyRefusals({ ...base, backup: null }).some((each) => /--backup/.test(each)), "no backup, not refused");
  assert.ok(applyRefusals({ ...base, backup: { path: "dump.sql", bytes: 0 } }).some((each) => /0 bytes/.test(each)), "a 0-byte backup, not refused");
  assert.ok(applyRefusals({ ...base, ledger: [] }).some((each) => /staging first/.test(each)), "staging not recorded, not refused");
  assert.ok(applyRefusals({ ...base, hashOf: () => "h2" }).some((each) => /staging first/.test(each)), "a file changed since staging, not refused");
});

check("2. never twice, and only a repository file", () => {
  for (const env of ["staging", "production"] as const) assert.ok(applyRefusals({ ...base, env, recordedOnDb: true }).some((each) => /never run twice/.test(each)), `${env}: a recorded migration was not refused`);
  assert.ok(applyRefusals({ ...base, env: "staging", file: "nope.sql" }).some((each) => /not a file/.test(each)), "a file not in supabase/migrations was not refused");
});

check("3. staging needs no production condition", () => {
  assert.deepEqual(applyRefusals({ ...base, env: "staging", ledger: [], ownerYes: null, backup: null }), []);
});

check("4. --check is read-only: read_only true on every query but the confirmed apply", () => {
  assert.deepEqual(JSON.parse(queryBody("select 1", true)), { query: "select 1", read_only: true });
  assert.deepEqual(JSON.parse(queryBody("select 1", false)), { query: "select 1" });
  const source = readFileSync(path.join(import.meta.dirname, "..", "db", "applyOne.ts"), "utf8");
  const writes = source.match(/query\(token, target\.ref, [^\n]*?, false\)/g) ?? [];
  assert.equal(writes.length, 1, `queries sent without read-only: ${writes.length}`);
  const confirmAt = source.indexOf('if (!hasFlag("--confirm"))');
  assert.ok(confirmAt > 0 && source.indexOf(writes[0]) > confirmAt, "the one write is not after the --confirm stop");
  assert.ok(source.indexOf(writes[0]) > source.indexOf("if (refusals.length)"), "the one write is not after the refusals");
});

check("5. one transaction with its record, unless the file runs its own; the record inserts at most one row", () => {
  const plain = applyBatches(FILE, "create table t (x int);");
  assert.equal(plain.length, 1);
  assert.ok(plain[0].startsWith("begin;") && plain[0].trimEnd().endsWith("commit;") && plain[0].includes("schema_migrations"), plain[0]);
  const own = "begin;\ncreate table t (x int);\ncommit;";
  assert.ok(hasOwnTransaction(own) && !hasOwnTransaction("create table t (x int); -- begin of something"));
  assert.deepEqual(applyBatches(FILE, own), [own, recordSql(FILE)]);
  assert.ok(/where not exists/.test(recordSql(FILE)) && recordSql(FILE).includes("'20990101000000'") && recordSql(FILE).includes("'synthetic_test'"), recordSql(FILE));
});

check("6. the token never reaches the output", () => {
  assert.equal(scrub("Bearer sbp_abc123 refused", "sbp_abc123"), "Bearer [token] refused");
  const source = readFileSync(path.join(import.meta.dirname, "..", "db", "applyOne.ts"), "utf8");
  assert.ok(!/console\.(?:log|error)\([^\n]*\btoken\b(?!Of|_FILE| file|:)/.test(source.replace(/No access token[^\n]*/, "")), "a console line prints the token variable");
  assert.ok(/const text = scrub\(await response\.text\(\), token\)/.test(source), "the API's text is not scrubbed");
});

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed.");
