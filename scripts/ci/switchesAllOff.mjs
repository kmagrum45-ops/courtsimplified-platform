// THE ALL-OFF TEST RUN (site owner, 11 Dec 2026): "Add one short run of 3 stories with every feature set "off" so the
// plain site still works."
//
// Rewrites src/lib/case-system/policy/switches.ts IN THE CI CHECKOUT so every switch's state is "off", before the site
// is built. Never run on a working copy you mean to commit: the change is for the run's own build only.
// courtsimplified-acceptance.yml runs it when its `switches` input is "all-off" (target=build only).
//
// It fails (exit 1) when it changes no line, or when any state other than "off" is left, so a reshaped switch file
// cannot make the all-off run quietly test the site as it is.
//
// Run: node scripts/ci/switchesAllOff.mjs
import { readFileSync, writeFileSync } from "node:fs";

const FILE = "src/lib/case-system/policy/switches.ts";
const STATE_LINE = /^(\s*state:\s*)"(everyone|owner)"(,?\s*)$/;

const before = readFileSync(FILE, "utf8");
let changed = 0;
const after = before
  .split("\n")
  .map((line) => {
    const match = line.match(STATE_LINE);
    if (!match) return line;
    changed += 1;
    return `${match[1]}"off"${match[3]}`;
  })
  .join("\n");

const left = after.split("\n").filter((line) => /^\s*state:\s*"(?!off")/.test(line));
if (changed === 0) {
  console.error(`switchesAllOff: no "everyone" or "owner" state line found in ${FILE}; nothing was switched off.`);
  process.exit(1);
}
if (left.length) {
  console.error(`switchesAllOff: ${left.length} state line(s) still not "off" after the rewrite:\n${left.join("\n")}`);
  process.exit(1);
}
writeFileSync(FILE, after);
const offAlready = after.split("\n").filter((line) => /^\s*state:\s*"off"/.test(line)).length - changed;
console.log(`switchesAllOff: ${changed} switch(es) set to "off" in ${FILE} (${offAlready} were off already).`);
