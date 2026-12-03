/**
 * NO CONTROL CHARACTER IN ANY SOURCE FILE (2 Dec 2026).
 *
 * What it asserts, with no browser, model, database or network:
 *   1. no .ts, .tsx, .mts, .js, .mjs, .json, .md or .yml file under app/, src/, scripts/, tests/, docs/ or
 *      .github/ holds a control character other than tab, line feed and carriage return;
 *   2. self-tests: a planted backspace and a planted escape character are each found; tab and line breaks are not.
 *
 * WHAT FAILURE THIS CATCHES (it caught me): writing code through a shell turned the regex word boundary "\b" into a
 * backspace byte (0x08). The file still compiled, and the regex silently never matched. Found on main on 2 Dec 2026 in
 * tests/browser/acceptance/reevaluate.ts (the replay's filter of "Not known yet" lines, since #607) and in
 * scripts/verification/runLiveStoryBatch.ts (two "you already said" patterns, since 13 Sep 2026). Write such code with
 * an editor tool, never through a shell's echo, heredoc or `node -e`.
 *
 * Run: npm run test:no-control-characters
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOTS = ["app", "src", "scripts", "tests", "docs", ".github"];
const TEXT = /\.(?:ts|tsx|mts|cts|js|mjs|cjs|json|md|yml|yaml)$/;
const SKIP = new Set(["node_modules", ".next", ".git"]);

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

/** Each control character other than tab (9), line feed (10) and carriage return (13), with its line and column. */
export function controlCharacters(text: string): { line: number; column: number; code: number }[] {
  const found: { line: number; column: number; code: number }[] = [];
  let line = 1;
  let column = 0;
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    column += 1;
    if (code === 10) { line += 1; column = 0; continue; }
    if ((code < 32 && code !== 9 && code !== 13) || code === 127) found.push({ line, column, code });
  }
  return found;
}

function files(dir: string): string[] {
  let entries: string[];
  try { entries = readdirSync(dir); } catch { return []; }
  return entries.flatMap((entry) => {
    if (SKIP.has(entry)) return [];
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) return files(full);
    return TEXT.test(entry) ? [full] : [];
  });
}

const all = ROOTS.flatMap((root) => files(root));
const bad = all.flatMap((file) => controlCharacters(readFileSync(file, "utf8")).map((at) => `${file}:${at.line}:${at.column} (character ${at.code})`));
check(`no control character in ${all.length} source files`, all.length > 1000 && bad.length === 0, bad.slice(0, 20).join("\n      "));
check("self-test: a backspace where a word boundary was meant is found", controlCharacters(`/${String.fromCharCode(8)}Not known yet${String.fromCharCode(8)}/`).length === 2);
check("self-test: an escape character is found", controlCharacters(`a${String.fromCharCode(27)}b`).length === 1);
check("self-test: tab, line feed and carriage return are not", controlCharacters("a\tb\r\nc\n").length === 0);

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nNo control characters in source files.");
