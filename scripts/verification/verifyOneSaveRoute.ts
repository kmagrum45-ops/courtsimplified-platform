/**
 * THE INTAKE IS SAVED THROUGH ONE SERVER ROUTE (site owner, 3 Dec 2026: Phase 1 (c), part 1, of
 * docs/status/one-record-audit.md on status/lane-a).
 *
 * What it asserts, with no network:
 *   1. PROPERTY: no code outside app/api calls the intake's saves (createCheckpointCase, saveCheckpoint,
 *      saveReviewTransition) itself: a page sends them to POST /api/cases/intake (src/lib/case-system/intakeSave.ts);
 *   2. the route checks the person's sign-in, and the case's owner before any save to a case that exists, and writes
 *      with the person's own sign-in (the database's row rules apply), never the service key;
 *   3. the route answers "no-store" (a save's answer is never cached);
 *   4. IntakeRecovery sends all three kinds (create, checkpoint, transition) through postIntakeSave, each inside the
 *      tab's one-save-at-a-time queue (runCaseWrite);
 *   5. self-test: a page calling saveCheckpoint itself is caught; a call inside a comment or through the route is not.
 *
 * WHAT FAILURE THIS CATCHES: a screen writing the intake straight to the database again, where the rules of a saved
 * intake and its version guard run in the browser.
 *
 * Run: npm run test:one-save-route
 */
import fs from "node:fs";
import path from "node:path";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

const SAVES = /\b(createCheckpointCase|saveCheckpoint|saveReviewTransition)\(/g;
/** Each direct call of an intake save in a source (comments and the functions' own definitions left out). */
export function directSaves(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/export async function \w+\(/g, "");
  return [...code.matchAll(SAVES)].map((match) => match[1]);
}

const files: string[] = [];
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const child = path.join(dir, entry.name).replace(/\\/g, "/");
    if (entry.isDirectory()) { if (entry.name !== "node_modules" && child !== "app/api") walk(child); }
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(child);
  }
};
walk("app");

// 1. No page saves the intake itself.
const direct = files.flatMap((file) => directSaves(fs.readFileSync(file, "utf8")).map((name) => `${file}: ${name}`));
check(`1. no page calls the intake's saves itself (${files.length} files outside app/api)`, files.length > 100 && direct.length === 0, direct.join("; "));

// 2 and 3. The route.
const route = fs.readFileSync("app/api/cases/intake/route.ts", "utf8");
check("2. the route checks the sign-in before saving", /const user = await getAuthenticatedUser\(request\)/.test(route) && /if \(!user\)/.test(route));
check("2. the route checks the case's owner before a save to a case that exists", /op !== "create" && !\(await getAuthenticatedOwnedCase\(request, user, caseId/.test(route) && route.indexOf("getAuthenticatedOwnedCase(request") < route.indexOf("saveCheckpoint(supabase"));
check("2. the route writes with the person's sign-in, never the service key", /Authorization: `Bearer \$\{token\}`/.test(route) && !/SERVICE_ROLE|getSupabaseAdmin/.test(route));
check("3. the route answers no-store", /"Cache-Control": "private, no-store"/.test(route));

// 4. IntakeRecovery sends all three through the route, in the queue.
const recovery = fs.readFileSync("app/_components/IntakeRecovery.tsx", "utf8");
for (const op of ["create", "checkpoint", "transition"]) {
  check(`4. IntakeRecovery sends "${op}" through postIntakeSave inside runCaseWrite`, new RegExp(`runCaseWrite\\([^;]*postIntakeSave[^;]*op: "${op}"`).test(recovery));
}

// 5. Self-test.
const bad = `const outcome = await saveCheckpoint(supabase, ownerId, caseId, sent, rev, current);`;
const fine = `// saveCheckpoint(supabase, ...) used to run here\nconst outcome = await postIntakeSave(token, { op: "checkpoint" });`;
check("5. self-test: a page calling saveCheckpoint itself is caught; a comment and the route are not", directSaves(bad).length === 1 && directSaves(fine).length === 0);

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nThe intake is saved through one server route.");
