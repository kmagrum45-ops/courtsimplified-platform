/**
 * ONE LIVE RUN AT A TIME, MECHANICALLY (owner, 6 Dec 2026): scripts/browser/liveRun.sh takes a lock and refuses to start while another
 * run holds it; it clears a lock whose holder is gone; it releases the lock when it exits.
 *
 * What it checks (a GUARD of the harness, not a pass of the site), by running the real script far enough to reach the lock and stop
 * at its first cheap refusal (a missing env file, exit 2), never reaching a browser, the network or a database:
 *   1. a lock held by a live process: the script exits 3 and says "another live run holds the lock";
 *   2. a lock whose pid is gone: the script says it removed a stale lock and goes on (it then stops at the env file, exit 2);
 *   3. after any exit, the lock is gone (also after the env refusal), so a failed run never blocks the next;
 *   4. negative control: the same script with the lock lines removed does NOT refuse a held lock (so check 1 can fail).
 *
 * Failure it exists to catch: 5 Dec 2026, a second live run started by mistake while one was going gave a contaminated result (false
 * failing rows on the same pages) that looked like evidence. The rule "one at a time" was in the plan and was broken anyway.
 *
 * Run: npm run test:live-run-lock   (needs bash on the path: Git Bash on Windows, bash on Linux)
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const SCRIPT = "scripts/browser/liveRun.sh";

let failures = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failures += 1;
};

const bashOk = spawnSync("bash", ["-c", "echo ok"], { encoding: "utf8" });
if (bashOk.status !== 0) { console.log("SKIP  bash is not available here; CI (Linux) runs this suite"); process.exit(0); }

const dir = mkdtempSync(path.join(tmpdir(), "live-lock-"));
const run = (script: string, lock: string) => spawnSync("bash", [script, "http://localhost:9", path.join(dir, "out"), "", path.join(dir, "no-such-env-file")], { cwd: ROOT, encoding: "utf8", env: { ...process.env, LIVE_RUN_LOCK: lock } });

/** A live pid the bash in the script can see: a sleeping child of its own kind of shell. */
async function livePid(): Promise<{ pid: number; stop: () => void }> {
  const child = spawn("bash", ["-c", "sleep 60 & echo $!; wait"], { stdio: ["ignore", "pipe", "ignore"] });
  const pid = await new Promise<number>((resolve) => child.stdout.once("data", (chunk) => resolve(Number(String(chunk).trim()))));
  return { pid, stop: () => { try { spawnSync("bash", ["-c", `kill ${pid}`]); } catch { /* gone */ } child.kill(); } };
}
/** A pid that existed and is gone. */
function deadPid(): number {
  const result = spawnSync("bash", ["-c", "echo $$"], { encoding: "utf8" });
  return Number(result.stdout.trim());
}

async function main() {
  // 1. A held lock refuses.
  const held = path.join(dir, "held.lock");
  mkdirSync(held);
  const holder = await livePid();
  writeFileSync(path.join(held, "pid"), `${holder.pid}\n`);
  writeFileSync(path.join(held, "started"), "2026-12-06T00:00:00Z\n");
  const refused = run(SCRIPT, held);
  check("a lock held by a live process refuses with exit 3", refused.status === 3 && /another live run holds the lock/.test(refused.stderr), `status ${refused.status}; stderr: ${refused.stderr.slice(0, 200)}`);
  check("the refused run leaves the holder's lock in place", existsSync(held) && readFileSync(path.join(held, "pid"), "utf8").trim() === String(holder.pid));

  // 4. Negative control (run while the holder is still alive): the script without its lock lines does not refuse.
  const source = readFileSync(path.join(ROOT, SCRIPT), "utf8");
  const start = source.indexOf("# ONE LIVE RUN AT A TIME");
  const end = source.indexOf("trap 'exit 130' INT TERM\n") + "trap 'exit 130' INT TERM\n".length;
  const stripped = path.join(dir, "liveRun-without-lock.sh");
  writeFileSync(stripped, source.slice(0, start) + source.slice(end));
  const unguarded = run(stripped, held);
  check("negative control: without its lock lines the script does not refuse a held lock", start > 0 && end > start && unguarded.status !== 3, `status ${unguarded.status}`);
  holder.stop();

  // 2. A stale lock is cleared.
  const stale = path.join(dir, "stale.lock");
  mkdirSync(stale);
  writeFileSync(path.join(stale, "pid"), `${deadPid()}\n`);
  const cleared = run(SCRIPT, stale);
  check("a lock whose pid is gone is removed and the run goes on", /removing a stale live-run lock/.test(cleared.stderr) && cleared.status !== 3, `status ${cleared.status}; stderr: ${cleared.stderr.slice(0, 200)}`);

  // 3. The lock is released on exit, also after a refusal of the run itself.
  check("after the run exits (here at the env check, exit 2) the lock is gone", cleared.status === 2 && !existsSync(stale), `status ${cleared.status}; exists ${existsSync(stale)}`);
  const fresh = path.join(dir, "fresh.lock");
  const clean = run(SCRIPT, fresh);
  check("a run with no lock held takes it and releases it on exit", clean.status === 2 && !existsSync(fresh), `status ${clean.status}; exists ${existsSync(fresh)}`);
}

main().then(() => {
  rmSync(dir, { recursive: true, force: true });
  if (failures > 0) { console.log(`\n${failures} check(s) FAILED.`); process.exit(1); }
  console.log("\nAll checks passed.");
});
