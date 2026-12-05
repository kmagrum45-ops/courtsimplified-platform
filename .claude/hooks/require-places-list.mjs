// PreToolUse hook (Edit|Write|MultiEdit): refuse an edit to site code (app/ or src/) in this repository or any of its
// worktrees until the branch's places list exists and is complete (docs/BEFORE_ANY_CHANGE.md, step 3; site owner, 4 Dec
// 2026). The rules are placesListRules.mjs, the same ones CI applies (test:places-list).
// Exit 2 blocks the edit and tells Claude why; exit 0 lets it through.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { execFileSync } from "node:child_process";
import { isSiteCode, placesListPath, placesListProblems } from "./placesListRules.mjs";

let input = "";
for await (const chunk of process.stdin) input += chunk;
let filePath = "";
try { filePath = JSON.parse(input)?.tool_input?.file_path ?? ""; } catch { process.exit(0); }
if (!filePath || !/[\\/]courtsimplified[\\/]/i.test(filePath)) process.exit(0);

// The repository (or worktree) that holds the file: the nearest folder with a .git entry.
let dir = dirname(filePath);
while (!existsSync(join(dir, ".git"))) {
  const up = dirname(dir);
  if (up === dir) process.exit(0);
  dir = up;
}
const rel = relative(dir, filePath).split(sep).join("/");
if (!isSiteCode(rel)) process.exit(0);

let branch = "";
try { branch = execFileSync("git", ["-C", dir, "rev-parse", "--abbrev-ref", "HEAD"], { encoding: "utf8" }).trim(); } catch { process.exit(0); }
const listRel = placesListPath(branch);
const list = join(dir, ...listRel.split("/"));

const refuse = (why) => {
  process.stderr.write(
    `BLOCKED: ${why}\n` +
    `Before editing site code (${rel}) on branch "${branch}", complete ${listRel}: the fact; "## Every place" it is stored, ` +
    `worked out and shown (file:line, with the count); "## How searched"; "## Owner"; and every site file you change. ` +
    `Follow docs/BEFORE_ANY_CHANGE.md steps 1 to 4 first.\n`,
  );
  process.exit(2);
};

if (!existsSync(list) || !statSync(list).isFile()) refuse("no places list for this branch.");
// The file about to be edited must be on the list too: a change outside the places found is a change nobody searched for.
const problems = placesListProblems(readFileSync(list, "utf8"), [rel]);
if (problems.length) refuse(problems.join("; "));
process.exit(0);
