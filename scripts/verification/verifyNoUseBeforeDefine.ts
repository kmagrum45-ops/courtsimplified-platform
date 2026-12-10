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
 *      to at a point in the file before its declaration, except the uses in KNOWN below, each read by hand and found to
 *      run only after the declaration (an event handler, an effect, an async callback), each with why. A use is known by
 *      its file, its name and the function it sits in, and counted: a new use of a known name, in another function or a
 *      second time in the same one, fails.
 *   2. KNOWN only shrinks: an entry the scan no longer finds fails until it is deleted (a one-line change with an
 *      obvious cause, the pattern of test:reachability). Adding an entry is not refused by this suite; it shows in the
 *      diff, with its reason, for the review.
 *   3. The scan finds the crash itself: the drafts page as it was before #723 (a copy committed beside this suite, the
 *      same text as main at 2ca701b2; CI checks out one commit, so history cannot be read), at `now`; and a small
 *      made-up component with the same shape. The copy must be non-empty and parse.
 *   4. It reads every file: any file it cannot parse fails, and inline `eslint-disable` comments are ignored, so the scan
 *      can never pass by reading nothing (its own first version did: the parser import was undefined, every file was a
 *      parsing error, and every check passed).
 *
 * NOT COVERED, on purpose or for now:
 *   - Names at the top level of a file. A use there before its line throws when the module is first imported, which
 *     every build and every page that imports it reaches at once; a use inside a component throws only on the branch
 *     that reaches it, which is what hid the drafts crash. (82 of the 89 hits of ESLint's own no-use-before-define with
 *     `variables: true` are top-level names used inside functions that run later.)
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

/**
 * Read by hand on 10 Dec 2026 (the reviews of #723 and #724): each use runs only after its declaration.
 * Key: "<file> <name> in <the function the use sits in>"; `uses`: how many such uses there are.
 */
const KNOWN: Record<string, { uses: number; why: string }> = {
  "app/builder/page.tsx sentPositionRef in buildAndWrite": { uses: 1, why: "buildAndWrite is saveMasterCase's write, and saveMasterCase is defined and called only inside a useEffect, which runs after the component body" },
  "app/builder/page.tsx saveGenerationsRef in saveConfirmedStage": { uses: 1, why: "saveConfirmedStage is called only from two child components' props (MotionToChangeRoute onChoose, StageConfirmation onConfirm), which run after the parent's body" },
  "app/builder/_components/CivilIntake.tsx sourced in saveStoryDraft": { uses: 1, why: "saveStoryDraft is only StoryEditor's onSave: it runs when the person presses Save" },
  "app/builder/_components/EventCandidateSurface.tsx setDraft in chooseType": { uses: 1, why: "chooseType is called only from a select's onChange and a suggestion's onUse" },
  "app/builder/_components/StageAnswerPanel.tsx keptFromStory in storyDateIds": { uses: 1, why: "storyDateIds is called only inside load's save request, after an await; load runs from effects and handlers, never while drawing" },
  "app/_components/IntakeRecovery.tsx remember in sendFacts": { uses: 1, why: "inside the provider's useEffect, after an await; sendFacts is called only from flush, which is first called after remember's line and handed out only later" },
  "app/_components/IntakeRecovery.tsx remember in work": { uses: 1, why: "work runs inside flush after an await; flush is first called after remember's line and handed out only later" },
  "app/_components/PartiesStep.tsx familyYourName in withHeld": { uses: 1, why: "withHeld's first call, while drawing, is two lines below familyYourName's own; the most fragile entry: a call to withHeld moved above it would crash" },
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
const keyOf = (hit: Hit) => `${hit.file} ${hit.name} in ${hit.within}`;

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

  // 1, 2 and 4. The site's own code.
  const results = await eslint.lintFiles(["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"]);
  check(`every file in app/ and src/ is read (${results.length} files)`, results.length > 500 && unparsed(results).length === 0, unparsed(results).slice(0, 10).join("\n      "));
  const hits = hitsOf(results);
  const count = new Map<string, number>();
  for (const hit of hits) count.set(keyOf(hit), (count.get(keyOf(hit)) ?? 0) + 1);
  const unknown = hits.filter((hit) => !KNOWN[keyOf(hit)]);
  const more = [...count].filter(([key, n]) => KNOWN[key] && n > KNOWN[key].uses).map(([key, n]) => `${key}: ${n} uses, ${KNOWN[key].uses} known`);
  check(
    "no const, let or class inside a function or component is used before its line (except the uses in KNOWN)",
    unknown.length === 0 && more.length === 0,
    [...unknown.map((h) => `${h.file}:${h.line} ${h.name}, in ${h.within} (declared at line ${h.declared})`), ...more].join("\n      "),
  );
  const gone = Object.keys(KNOWN).filter((key) => !count.has(key));
  check("every KNOWN entry is still found (delete an entry the code no longer needs)", gone.length === 0, gone.join(", "));
  const noReason = Object.entries(KNOWN).filter(([, entry]) => entry.why.trim().length < 20).map(([key]) => key);
  check("every KNOWN entry says why it is safe", noReason.length === 0, noReason.join(", "));
  console.log(`\n${hits.length} found, ${Object.values(KNOWN).reduce((n, entry) => n + entry.uses, 0)} known.`);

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
