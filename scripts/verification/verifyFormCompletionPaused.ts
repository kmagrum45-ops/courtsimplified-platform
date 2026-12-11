/**
 * While official-form completion is paused, every door to it stays shut.
 *
 * FORM_COMPLETION_PAUSED (src/lib/content-library/phaseScope.ts) was set on
 * 2026-09-27 for the LSO A2I application, which tells the Law Society that
 * filling official court forms and drafting claim particulars are out of scope
 * until it gives guidance. That statement is only true if all three doors are
 * guarded:
 *
 *   1. /api/generate-form refuses BEFORE reading the request body, so the pause
 *      cannot be bypassed by calling the route directly (since the review of
 *      11 Dec 2026 its first statement asks featureOnForRequest("formCompletion",
 *      req), so "owner" is decided for the signed-in viewer; test:switch-owner-routes
 *      runs that helper and /api/cases/forms/filled with a synthetic owner list);
 *   2. the /forms page renders the paused notice instead of the form tool;
 *   3. (the builder's Statement of Claim surface was removed 2 Dec 2026 with the
 *      old Small Claims screens, and its two checks with it);
 *   4. the builder's claim-draft buttons (Form 7A / 14A / 8) are hidden and
 *      the functions behind them refuse while paused.
 *
 * Since 11 Dec 2026 the pause is the formCompletion switch in
 * policy/switches.ts "off" (FORM_COMPLETION_PAUSED = !featureOn("formCompletion"),
 * one switch with court-document drafting). The doors below are source checks,
 * so they are asserted WHATEVER the switch says today: the all-off test run
 * (scripts/ci/switchesAllOff.mjs) relies on them closing. Re-enabling is a
 * decision, not a regression; what this fails on is a door that the pause would
 * not close, or the pause no longer following the switch.
 *
 * Reads source off disk. No network, no model, no database.
 *
 * Run: npm run test:form-completion-paused
 */

import { readFileSync } from "node:fs";
import path from "node:path";

import { FORM_COMPLETION_PAUSED } from "../../src/lib/content-library/phaseScope";
import { COURT_DOCUMENT_DRAFTING_ENABLED } from "../../src/lib/case-system/policy/courtDocumentDrafting";
import { featureOn } from "../../src/lib/case-system/policy/switches";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const read = (rel: string) => readFileSync(path.join(ROOT, rel), "utf8");

let failures = 0;
function check(label: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${ok || !detail ? "" : ` -- ${detail}`}`);
  if (!ok) failures += 1;
}

// 0. The pause is the formCompletion switch, and so is court-document drafting.
check("the pause follows the formCompletion switch (paused exactly when it is off)", FORM_COMPLETION_PAUSED === !featureOn("formCompletion"));
check("court-document drafting follows the same switch", COURT_DOCUMENT_DRAFTING_ENABLED === featureOn("formCompletion"));
check(
  "the pause is defined from the switch, not a literal",
  /export const FORM_COMPLETION_PAUSED: boolean = !featureOn\("formCompletion"\);/.test(read("src/lib/content-library/phaseScope.ts")),
);
console.log(`(today the switch is ${featureOn("formCompletion") ? "on: form completion is open" : "off: form completion is paused"}; the doors are checked either way)`);
{
  // 1. The route: the pause check is the first statement of the handler. Since the route was wrapped in the
  //    confirmed-guidance gate (export const POST = withConfirmedGuidance(postGuidance, ...)), the handler is the wrapped
  //    function, and the gate (sign-in, the saved case) runs before it: found 11 Dec 2026, when this suite ran again.
  const route = read("app/api/generate-form/route.ts");
  const wrapped = route.match(/export const POST = \w+\((\w+)/)?.[1];
  const handlerAt = wrapped ? route.indexOf(`function ${wrapped}(`) : route.indexOf("export async function POST(");
  const post = handlerAt < 0 ? "" : route.slice(handlerAt);
  const body = post.slice(post.indexOf("{") + 1).replace(/^\s*(\/\/[^\n]*\n\s*)*/, "");
  check(
    `route: the POST handler (${wrapped ?? "POST"}) refuses before doing anything else while paused`,
    /^if \(!\(await featureOnForRequest\("formCompletion", \w+\)\)\) \{/.test(body),
    body.slice(0, 80),
  );
  check("route: refusal is a 503 carrying the paused message", /FORM_COMPLETION_PAUSED_MESSAGE[^;]*status:\s*503/.test(post.slice(0, 400)));

  // 2. The page: the default export returns the notice first.
  // The tool moved to FormsWorkspace.tsx on 2026-10-04 so the case page can
  // render it too; /forms and the case page both render its default export.
  const page = read("app/forms/FormsWorkspace.tsx");
  const exp = page.slice(page.indexOf("export default function FormsWorkspace("));
  check(
    "page: /forms renders the paused notice while paused",
    /^[^]*?\{\s*(\/\/[^\n]*\n\s*)*if \(FORM_COMPLETION_PAUSED\) return <FormsPausedNotice \/>/.test(exp.slice(0, 300)),
  );
  check("page: the notice links to the official Ontario Court Forms site", page.includes("href={OFFICIAL_COURT_FORMS_URL}"));

  const builder = read("app/builder/page.tsx");

  // 4. The builder's claim-draft buttons (Form 7A / 14A / 8). Missed on the
  //    first pass on 2026-09-27 and caught by an independent review of the
  //    A2I answers: the page said "switched off" while these still drafted.
  //    Property: every JSX line that invokes a draft function is inside a
  //    condition that tests the pause, AND each draft function itself returns
  //    early while paused, so a new caller cannot reopen the door.
  // Every draft function the builder has (createSmallClaimsClaimDraft went with the old Small Claims screens on 2 Dec 2026).
  const DRAFT_FNS = [...builder.matchAll(/function (create\w*Draft)\(/g)].map((match) => match[1]);
  check("builder: the draft functions are found", DRAFT_FNS.length > 0, "no function create...Draft( in app/builder/page.tsx");
  for (const fn of DRAFT_FNS) {
    const def = builder.indexOf(`function ${fn}(`);
    const head = builder.slice(builder.indexOf(") {", def) + 3, builder.indexOf(") {", def) + 200).trimStart();
    check(`builder: ${fn} returns immediately while paused`, head.startsWith("if (FORM_COMPLETION_PAUSED) return;"), head.slice(0, 60));
    const lines = builder.split("\n");
    lines.forEach((line, i) => {
      if (!line.includes(`onClick`) || !line.includes(fn)) return;
      const context = lines.slice(Math.max(0, i - 2), i + 1).join("\n");
      check(`builder: the ${fn} button at line ${i + 1} is gated on the pause`, context.includes("!FORM_COMPLETION_PAUSED"));
    });
  }
}

console.log(failures ? `\n${failures} failure(s).` : "\nAll checks passed.");
if (failures) process.exitCode = 1;
