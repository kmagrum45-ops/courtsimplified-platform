/**
 * NO NAME IS USED BEFORE ITS OWN LINE INSIDE A FUNCTION OR COMPONENT (owner, 10 Dec 2026, after the drafts crash).
 *
 * The crash: `app/cases/[id]/drafts/page.tsx` declared `const now` at line 287; #550 (21 Nov 2026) added a helper at line
 * 210 that calls `now()`, and the page called that helper while drawing a draft, before line 287 had run. JavaScript
 * refuses ("Cannot access 'ep' before initialization"), so every draft, started or reopened, crashed for three weeks.
 * Nothing caught it: tsc does not flag a use inside a nested function, CI ran no lint, and no run pressed a draft button.
 *
 * What it asserts, with no network:
 *   1. PROPERTY: in app/ and src/, no `const` or `let` declared inside a function, component or block is referred to
 *      at a point in the file before its declaration, except the entries of KNOWN below, each read by hand and found
 *      to run only after its declaration (an event handler, an effect, an async callback), each with why.
 *      Names declared at the top level of a file are not counted: the module has finished loading before any function
 *      in it can run, so they cannot hit this crash.
 *   2. KNOWN only shrinks: an entry the scan no longer finds fails until it is deleted (a one-line change with an
 *      obvious cause, the pattern of test:reachability).
 *   3. The scan finds the crash itself: the drafts page as it was on main before the fix (d0fa823c, read from git
 *      history), at `now`; and a small made-up component with the same shape.
 *
 * WHAT FAILURE THIS CATCHES: a new name read before its line in a component or function, which crashes the page for
 * every person who reaches that code, while the type check and the build stay green.
 *
 * Run: npm run test:no-use-before-define
 */
import { execFileSync } from "node:child_process";
import { ESLint, type Rule } from "eslint";
import * as tsParser from "@typescript-eslint/parser";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

/**
 * Read by hand on 10 Dec 2026 (the review of #723, and again for this suite): each name is used only from code that
 * runs after its declaration. Key: "<file> <name>".
 */
const KNOWN: Record<string, string> = {
  "app/builder/page.tsx sentPositionRef": "used in saveMasterCase's write, inside a useEffect: effects run after the whole component body",
  "app/builder/page.tsx saveGenerationsRef": "used in saveConfirmedStage, called only from the stage buttons' click handlers (the JSX near line 2232)",
  "app/builder/_components/CivilIntake.tsx sourced": "used in saveStoryDraft, StoryEditor's onSave handler: runs only when the person presses Save",
  "app/builder/_components/EventCandidateSurface.tsx setDraft": "used in chooseType, called only from a select's onChange and a suggestion's onUse",
  "app/builder/_components/StageAnswerPanel.tsx keptFromStory": "used in storyDateIds, called only inside the stage-answer save request's body, never while drawing",
  "app/_components/IntakeRecovery.tsx remember": "used in sendFacts and flush inside the provider's useEffect; neither can be called before line 442 (flush is first called after it, and is handed out only later)",
  "app/_components/PartiesStep.tsx familyYourName": "used in withHeld, whose first call (line 137) is after familyYourName's own line (135)",
};

type Hit = { file: string; name: string; line: number; declared: number };

/** The scan: a reference, in the file's text, before the declaration of a const or let that is not at the top level. */
const usedBeforeLine: Rule.RuleModule = {
  meta: { type: "problem", schema: [] },
  create(context) {
    return {
      "Program:exit"() {
        for (const scope of context.sourceCode.scopeManager?.scopes ?? []) {
          if (scope.type === "global" || scope.type === "module") continue;
          for (const variable of scope.variables) {
            const def = variable.defs[0];
            if (!def || def.type !== "Variable" || (def.parent as { kind?: string }).kind === "var") continue;
            const at = def.name.range?.[0] ?? 0;
            for (const ref of variable.references) {
              // Type positions never run (typescript-eslint marks them); the declaration's own write is not a use.
              if ((ref as { isValueReference?: boolean }).isValueReference === false || ref.init) continue;
              if ((ref.identifier.range?.[0] ?? 0) < at) {
                context.report({ node: ref.identifier as never, message: `${variable.name}|${def.name.loc?.start.line ?? 0}` });
              }
            }
          }
        }
      },
    };
  },
};

// The parser module itself (parseForESLint), imported whole: run as CommonJS by tsx, its default import is undefined, no
// file parses as TypeScript, every file is a parsing error and the scan finds nothing (the first version of this suite
// passed that way; "every file ... is read" below now fails it).
const parser = tsParser as never;
const eslint = new ESLint({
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
        const [name, declared] = m.message.split("|");
        return { file: result.filePath.replace(/\\/g, "/").replace(/^.*?\/(app|src)\//, "$1/"), name, line: m.line, declared: Number(declared) };
      }),
  );
const keyOf = (hit: Hit) => `${hit.file} ${hit.name}`;

async function main() {
  // 3. The scan finds the crash it exists for.
  const oldDrafts = execFileSync("git", ["show", "d0fa823c:app/cases/[id]/drafts/page.tsx"], { encoding: "utf8", maxBuffer: 1 << 24 });
  const oldResults = await eslint.lintText(oldDrafts, { filePath: "app/cases/[id]/drafts/page.tsx" });
  check("the old drafts page is read as TypeScript", unparsed(oldResults).length === 0, unparsed(oldResults).join("\n      "));
  const oldHits = hitsOf(oldResults);
  check("the drafts page before the fix (d0fa823c) is found at `now`, line 210, declared at 287", oldHits.some((h) => h.name === "now" && h.line === 210 && h.declared === 287), JSON.stringify(oldHits));
  const madeUp = `export function Page() {\n  const build = () => ({ at: now() });\n  const shown = build();\n  const now = () => new Date();\n  return shown;\n}\nconst LATER = 1;\nexport const early = () => LATER;\n`;
  const madeUpHits = hitsOf(await eslint.lintText(madeUp, { filePath: "app/made-up.tsx" }));
  check("a made-up component calling a later const is found; a top-level name is not", madeUpHits.length === 1 && madeUpHits[0].name === "now", JSON.stringify(madeUpHits));

  // 1 and 2. The site's own code.
  const results = await eslint.lintFiles(["app/**/*.{ts,tsx}", "src/**/*.{ts,tsx}"]);
  check(`every file in app/ and src/ is read (${results.length} files)`, results.length > 500 && unparsed(results).length === 0, unparsed(results).slice(0, 10).join("\n      "));
  const hits = hitsOf(results);
  const found = new Set(hits.map(keyOf));
  const unknown = hits.filter((hit) => !KNOWN[keyOf(hit)]);
  check(
    "no const or let inside a function or component is used before its line (except KNOWN)",
    unknown.length === 0,
    unknown.map((h) => `${h.file}:${h.line} ${h.name} (declared at line ${h.declared})`).join("\n      "),
  );
  const gone = Object.keys(KNOWN).filter((key) => !found.has(key));
  check("every KNOWN entry is still found (delete an entry the code no longer needs)", gone.length === 0, gone.join(", "));
  const noReason = Object.entries(KNOWN).filter(([, why]) => why.trim().length < 20).map(([key]) => key);
  check("every KNOWN entry says why it is safe", noReason.length === 0, noReason.join(", "));
  console.log(`\n${hits.length} found, ${Object.keys(KNOWN).length} known.`);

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
