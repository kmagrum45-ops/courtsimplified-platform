// THE ALL-OFF TEST RUN (site owner, 11 Dec 2026): "Add one short run of 3 stories with every feature set "off" so the
// plain site still works."
//
// Rewrites src/lib/case-system/policy/switches.ts IN THE CI CHECKOUT so every switch's state is "off", before the site
// is built. Never run on a working copy you mean to commit: the change is for the run's own build only.
// courtsimplified-acceptance.yml runs it when its `switches` input is "all-off" (target=build only).
//
// It fails (exit 1) when it changes no line, or when any state other than "off" is left, so a reshaped switch file
// cannot make the all-off run quietly test the site as it is. test:a2i-scope (part b) runs allOffSource on the real
// file and requires every switch's state to be a quoted literal on its own `state:` line, so this rewrite reaches each.
//
// Run: node scripts/ci/switchesAllOff.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const FILE = "src/lib/case-system/policy/switches.ts";
export const STATE_LINE = /^(\s*state:\s*)"(everyone|owner)"(,?\s*)$/;

/** The file with every "everyone" or "owner" state line set to "off": the new text, how many lines changed, and any
 * `state:` line left that is not "off". */
export function allOffSource(before) {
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
  // Every state line inside FEATURE_SWITCHES (the type above it declares `state: SwitchState;`) must now be "off".
  const block = after.slice(Math.max(0, after.indexOf("export const FEATURE_SWITCHES")));
  const left = block.split("\n").filter((line) => /^\s*state\s*:/.test(line) && !/^\s*state:\s*"off",?\s*$/.test(line));
  return { after, changed, left };
}

function main() {
  const before = readFileSync(FILE, "utf8");
  const { after, changed, left } = allOffSource(before);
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
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
