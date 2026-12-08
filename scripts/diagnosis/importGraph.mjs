// Prints the import graph of the site as JSON: for every file under app/, src/, scripts/ and tests/, its non-test
// importers (file:line), whether it is reachable from a non-test file under app/ (a page, layout, route or component),
// and which API routes reach it. This is REACHABILITY by static imports (type imports included), not execution:
// docs/status/engine-inventory.md says which of the two each column is.
// Usage: node scripts/diagnosis/importGraph.mjs > graph.json   (run from the repository root)
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DIRS = ["app", "src", "scripts", "tests"];
const EXT = [".ts", ".tsx", ".mjs", ".js", ".jsx"];
const isTest = (f) => f.startsWith("scripts/verification/") || f.startsWith("tests/") || /\.test\.[jt]sx?$/.test(f) || f.startsWith("scripts/eval/") || f.startsWith("scripts/browser/");

function walk(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".next") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXT.includes(path.extname(e.name))) out.push(p.replace(/\\/g, "/"));
  }
}
const files = [];
for (const d of DIRS) walk(d, files);
const set = new Set(files);

function resolve(from, spec) {
  let base;
  if (spec.startsWith("@/")) base = spec.slice(2);
  else if (spec.startsWith(".")) base = path.posix.join(path.posix.dirname(from), spec);
  else return null;
  const cands = [base, ...EXT.map((x) => base + x), ...EXT.map((x) => base + "/index" + x)];
  for (const c of [base, ...cands]) for (const root of ["", "src/"]) { const k = root + c; if (set.has(k)) return k; }
  return null;
}
const importRe = /(?:import|export)\s+(?:type\s+)?(?:[\w*\s{},$]*?\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|require\(\s*["']([^"']+)["']\s*\)/g;
const edges = new Map(); // file -> [{to, line}]
const importers = new Map(); // file -> [{from, line}]
for (const f of files) {
  const text = fs.readFileSync(f, "utf8");
  const list = [];
  let m;
  importRe.lastIndex = 0;
  while ((m = importRe.exec(text))) {
    const spec = m[1] ?? m[2] ?? m[3];
    const to = resolve(f, spec);
    if (!to) continue;
    const line = text.slice(0, m.index).split("\n").length;
    list.push({ to, line });
    if (!importers.has(to)) importers.set(to, []);
    importers.get(to).push({ from: f, line });
  }
  edges.set(f, list);
}
function reach(starts) {
  const seen = new Set(starts);
  const stack = [...starts];
  while (stack.length) {
    const f = stack.pop();
    for (const { to } of edges.get(f) ?? []) if (!seen.has(to) && !isTest(to)) { seen.add(to); stack.push(to); }
  }
  return seen;
}
const appEntries = files.filter((f) => f.startsWith("app/") && !isTest(f));
const reachable = reach(appEntries);
const routes = files.filter((f) => /^app\/api\/.*route\.ts$/.test(f));
const byRoute = {};
for (const r of routes) byRoute[r] = [...reach([r])];
const out = {};
for (const f of files) {
  const imp = importers.get(f) ?? [];
  out[f] = {
    nonTestImporters: imp.filter((i) => !isTest(i.from)).map((i) => `${i.from}:${i.line}`),
    testImporters: imp.filter((i) => isTest(i.from)).map((i) => i.from),
    reachableFromApp: reachable.has(f),
  };
}
process.stdout.write(JSON.stringify({ files: out, routeReach: byRoute }, null, 1));
