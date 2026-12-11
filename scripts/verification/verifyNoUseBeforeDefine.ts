/**
 * NO NAME IS USED BEFORE ITS OWN LINE INSIDE A FUNCTION OR COMPONENT (owner, 10 Dec 2026, after the drafts crash).
 *
 * The crash: `app/cases/[id]/drafts/page.tsx` declared `const now` at line 287; #550 (21 Nov 2026) added a helper at line
 * 210 that calls `now()`, and the page called that helper while drawing a draft, before line 287 had run. JavaScript
 * refuses ("Cannot access 'ep' before initialization"), so every draft, started or reopened, crashed for three weeks.
 * Nothing caught it: tsc does not flag a use inside a nested function, CI ran no lint, and no run pressed a draft button.
 *
 * What it asserts, with no network:
 *   1. PROPERTY: in app/ and src/, no `const`, `let` or class declared inside a function, component or block is referred
 *      to at a point in the file before its declaration. None, with no list of exceptions: the seven found on 10 Dec
 *      2026 ran only after their line (handlers, effects, a save request), and each was fixed by moving its declaration
 *      above its first use (owner, 10 Dec 2026: "why are we not getting rid of the old stuff"). Declaring a name above
 *      the code that uses it is always possible, so a new one is fixed the same way, never listed.
 *   2. (No list to keep.)
 *   3. The scan finds the crash itself: the drafts page as it was before #723 (a copy committed beside this suite, the
 *      same text as main at 2ca701b2; CI checks out one commit, so history cannot be read), at `now`; and a small
 *      made-up component with the same shape. The copy must be non-empty and parse.
 *   4. It reads every file: any file it cannot parse fails, and inline `eslint-disable` comments are ignored, so the scan
 *      can never pass by reading nothing (its own first version did: the parser import was undefined, every file was a
 *      parsing error, and every check passed).
 *
 * NOT COVERED, on purpose or for now:
 *   - Names at the top level of a file. A use there before its line throws when the module is first imported, which
 *     every page that imports it reaches at once (the build too, unless only a dynamic page imports it); a use inside a
 *     component throws only on the branch that reaches it, which is what hid the drafts crash. (82 of the 89 hits of
 *     ESLint's own no-use-before-define with `variables: true` are top-level names used inside functions that run later.)
 *   - A function declaration (hoisted) called before a const it reads; a self-reference inside a name's own initializer
 *     through a callback that runs at once. Both need knowing when code runs, not where it is written.
 *
 * WHAT FAILURE THIS CATCHES: a new name read before its line in a component or function, which crashes the page for
 * every person who reaches that code, while the type check and the build stay green.
 *
 * Run: npm run test:no-use-before-define
 */
import fs from "node:fs";
import path from "node:path";
import { ESLint, type Rule } from "eslint";
import * as tsParser from "@typescript-eslint/parser";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

type Hit = { file: string; name: string; line: number; declared: number; within: string };

type Node = { type: string; parent?: Node; id?: { name?: string } | null; key?: { name?: string }; loc?: { start: { line: number } } };
/** The nearest named function around a node: its own name, or the name it is assigned to. */
function withinOf(start: Node | undefined): string {
  for (let node = start; node; node = node.parent) {
    if (!/Function/.test(node.type)) continue;
    const parent = node.parent;
    const name = node.id?.name
      ?? (parent?.type === "VariableDeclarator" ? (parent as Node).id?.name : undefined)
      ?? (parent?.type === "Property" || parent?.type === "MethodDefinition" ? parent.key?.name : undefined);
    if (name) return name;
  }
  return "(top level)";
}

/** The scan: a reference, in the file's text, before the declaration of a const, let or class that is not at the top level. */
const usedBeforeLine: Rule.RuleModule = {
  meta: { type: "problem", schema: [] },
  create(context) {
    return {
      "Program:exit"() {
        for (const scope of context.sourceCode.scopeManager?.scopes ?? []) {
          if (scope.type === "global" || scope.type === "module") continue;
          for (const variable of scope.variables) {
            const def = variable.defs[0];
            if (!def) continue;
            const isLetOrConst = def.type === "Variable" && (def.parent as { kind?: string }).kind !== "var";
            if (!isLetOrConst && def.type !== "ClassName") continue;
            const at = def.name.range?.[0] ?? 0;
            for (const ref of variable.references) {
              // Type positions never run (typescript-eslint marks them); the declaration's own write is not a use.
              if ((ref as { isValueReference?: boolean }).isValueReference === false || ref.init) continue;
              if ((ref.identifier.range?.[0] ?? 0) < at) {
                const within = withinOf((ref.identifier as unknown as Node).parent);
                context.report({ node: ref.identifier as never, message: `${variable.name}|${def.name.loc?.start.line ?? 0}|${within}` });
              }
            }
          }
        }
      },
    };
  },
};

// The parser module itself (parseForESLint), imported whole: run as CommonJS by tsx, its default import is undefined, no
// file parses as TypeScript, every file is a parsing error and the scan finds nothing (this suite's first version passed
// that way; check 4 now fails it).
const parser = tsParser as never;
const eslint = new ESLint({
  // An inline `eslint-disable` would switch the scan off for that line or file (review of #724).
  allowInlineConfig: false,
  overrideConfigFile: true,
  overrideConfig: {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { local: { rules: { "used-before-line": usedBeforeLine } } },
    rules: { "local/used-before-line": "error" },
  },
});
/** Files the scan could not read: each one is a file it did not check, so any is a failure. */
const unparsed = (results: ESLint.LintResult[]) =>
  results.flatMap((result) => result.messages.filter((m) => m.fatal).map((m) => `${result.filePath}:${m.line} ${m.message}`));

const hitsOf = (results: ESLint.LintResult[]): Hit[] =>
  results.flatMap((result) =>
    result.messages
      .filter((m) => m.ruleId === "local/used-before-line")
      .map((m) => {
        const [name, declared, within] = m.message.split("|");
        return { file: path.relative(process.cwd(), result.filePath).replace(/\\/g, "/"), name, line: m.line, declared: Number(declared), within };
      }),
  );


async function main() {
  // 3. The scan finds the crash it exists for, on a committed copy of the page before the fix.
  const oldDrafts = fs.readFileSync(path.join(__dirname, "noUseBeforeDefine", "drafts-page-before-723.tsx.txt"), "utf8");
  const oldResults = await eslint.lintText(oldDrafts, { filePath: "app/cases/[id]/drafts/page.tsx" });
  check("the old drafts page is there and read as TypeScript", oldDrafts.length > 10_000 && unparsed(oldResults).length === 0, `${oldDrafts.length} characters; ${unparsed(oldResults).join("; ")}`);
  const oldHits = hitsOf(oldResults);
  check("the drafts page before the fix is found at `now`, line 210, declared at 287", oldHits.some((h) => h.name === "now" && h.line === 210 && h.declared === 287), JSON.stringify(oldHits));
  const madeUp = [
    "export function Page() {",
    "  const build = () => ({ at: now() });",
    "  const shown = build();",
    "  const now = () => new Date();",
    "  // eslint-disable-next-line",
    "  const box = new Box();",
    "  class Box {}",
    "  return [shown, box];",
    "}",
    "const LATER = 1;",
    "export const early = () => LATER;",
  ].join("\n");
  const madeUpHits = hitsOf(await eslint.lintText(madeUp, { filePath: "app/made-up.tsx" }));
  check(
    "a made-up component: a later const and a later class are found, through a disable comment; a top-level name is not",
    madeUpHits.length === 2 && madeUpHits.some((h) => h.name === "now" && h.within === "build") && madeUpHits.some((h) => h.name === "Box" && h.within === "Page"),
    JSON.stringify(madeUpHits),
  );

  // 1 and 4. The site's own code.
  const results = await eslint.lintFiles(["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"]);
  check(`every file in app/ and src/ is read (${results.length} files)`, results.length > 500 && unparsed(results).length === 0, unparsed(results).slice(0, 10).join("\n      "));
  const hits = hitsOf(results);
  check(
    "no const, let or class inside a function or component is used before its line (move the declaration above its first use)",
    hits.length === 0,
    hits.map((h) => `${h.file}:${h.line} ${h.name}, in ${h.within} (declared at line ${h.declared})`).join("\n      "),
  );

  if (failed) {
    console.log(`\n${failed} check(s) failed.`);
    process.exit(1);
  }
  console.log("\nNo name is used before its line inside a function or component.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
