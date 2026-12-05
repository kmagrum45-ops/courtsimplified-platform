// Reading and press times of one live run, from the run-<story>.json files the Small Claims spec saves in the run folder.
//   node scripts/browser/readingTimes.mjs <run folder>
// Prints one line: how many stories, the median, 90th percentile and slowest reading (seconds from pressing "read my story" to the
// questions, run.seen.readSeconds), and the slowest press of a "continue" button (run.seen.pressSeconds). A reading over 20 s or a press
// over 15 s is named, because the owner's rule (round 4, 6 Dec 2026) is that such a page is a defect to be logged with its measured times.
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2];
if (!root) { console.error("usage: node scripts/browser/readingTimes.mjs <run folder>"); process.exit(2); }
const walk = (dir, out = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/^run-.+\.json$/.test(entry.name)) out.push(full);
  }
  return out;
};
const reads = [];
const presses = [];
for (const file of walk(root)) {
  let json;
  try { json = JSON.parse(fs.readFileSync(file, "utf8")); } catch { continue; }
  const story = path.basename(file).replace(/^run-|\.json$/g, "");
  const seen = json.seen ?? json;
  if (typeof seen.readSeconds === "number") reads.push({ story, seconds: seen.readSeconds });
  for (const seconds of seen.pressSeconds ?? []) presses.push({ story, seconds });
}
const sorted = (list) => list.map((item) => item.seconds).sort((a, b) => a - b);
const pick = (values, p) => (values.length ? values[Math.min(values.length - 1, Math.floor(p * values.length))] : null);
const r = sorted(reads);
const slowRead = reads.filter((item) => item.seconds > 20).map((item) => `${item.story}:${item.seconds}s`);
const p = sorted(presses);
const slowPress = presses.filter((item) => item.seconds > 15).map((item) => `${item.story}:${item.seconds}s`);
const slowest = reads.reduce((a, b) => (b.seconds > (a?.seconds ?? -1) ? b : a), null);
console.log(`reading: n=${r.length} median=${pick(r, 0.5)}s p90=${pick(r, 0.9)}s slowest=${slowest ? `${slowest.seconds}s (story ${slowest.story})` : "-"}; over 20 s: ${slowRead.length ? slowRead.join(", ") : "none"}`);
console.log(`press:   n=${p.length} median=${pick(p, 0.5)}s slowest=${p.length ? p[p.length - 1] : "-"}s; over 15 s: ${slowPress.length ? slowPress.join(", ") : "none"}`);
console.log(`reads by story (s): ${reads.map((item) => `${item.story}=${item.seconds}`).join(" ")}`);
