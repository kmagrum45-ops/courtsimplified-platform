/**
 * EVERY API ROUTE THAT TAKES AN ID ACTS ONLY ON THE SIGNED-IN PERSON'S OWN CASE (owner, 17 Dec 2026, after G4b's facts
 * route was found reading documents by id without `.eq("user_id", ...)`).
 *
 * What it checks, reading the source of every `app/api/**\/route.ts`, with no network, no database and no AI. Each
 * exported handler (GET, POST, PATCH, DELETE, PUT) is read together with every function of its own file it reaches, so
 * a route whose GET is behind the gate but whose DELETE is not is caught on the DELETE:
 *   1. A handler that reads a CASE id from the request (body, query string, header, the analysis case id) reaches the
 *      ownership check: `getAuthenticatedOwnedCase` (serverAuth.ts), the confirmed-guidance gate (`withConfirmedGuidance`),
 *      or a query on `cases` filtered by `.eq("user_id", ...)`. A handler that does it another way is on EXCEPTIONS below,
 *      with its reason and the code that proves it; an entry whose handler now reaches the check fails as stale.
 *   2. A handler that reads any OTHER id (a document, a log entry, a draft, a message, a dismissal, a path id) reaches
 *      the ownership check or filters by `.eq("user_id", ...)`, or checks a signed link that names the owner.
 *   3. A route that uses the service-role key (which skips the database's row rules) filters every query on a person's
 *      table by `.eq("user_id", ...)`, or writes the row with `user_id` in it.
 *   4. Self-tests: each failure above, written as a small route, is caught; the gated, helper-checked and stale cases
 *      are told apart.
 *
 * WHAT FAILURE THIS CATCHES: a new route, or a new handler in an old route, that takes an id from the request and reads
 * or changes a row without checking it belongs to the signed-in person. With the service-role key nothing else stops
 * it; with the person's own token the row rules stop the read, but a case id from another person is still accepted.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
};

/**
 * Handlers that take a case id and limit it to the person another way. Key: "<route file> <METHOD>". `proof` must still be
 * in the file; `chain`, when given, is the one service-role query the entry also answers for (check 3).
 */
const EXCEPTIONS: Record<string, { reason: string; proof: RegExp; chain?: RegExp }> = {
  "app/api/cases/route.ts POST": {
    reason: "Saving a case: the row is read by id for its owner column, refused when it is someone else's, and only then written, with user_id set to the signed-in user (buildCaseRow). Kept as one upsert: test:one-writer's list of save points may only shrink, so an update-or-insert needs the owner's approval. NOT closed: a case someone else creates with the same id between the read and the write (a random id, chosen by them) would be written over.",
    proof: /existingCase && existingCase\.user_id !== user\.id[\s\S]*user_id: authenticatedUserId|user_id: authenticatedUserId[\s\S]*existingCase && existingCase\.user_id !== user\.id/,
    chain: /^\s*\.upsert\(row, \{\s*onConflict: "id",?\s*\}\)/,
  },
  "app/api/intake/safety-check/route.ts POST": {
    reason: "The case id only receives the halt marker, written by recordSafetyHalt through updateMasterResult with the signed-in user's id.",
    proof: /recordHalt\(request, \{ userId: user\.id, caseId: body\.caseId \}/,
  },
};

const OWNER_TABLES = [
  "cases", "case_events", "case_event_candidate_dismissals", "case_chat_messages", "case_documents", "case_evidence",
  "case_generated_documents", "case_intakes", "workspace_documents", "workspace_document_text", "workspace_timeline_events",
  "workspace_communications", "ai_call_log",
];

const CASE_ID_READ = /\b(?:body|input|value|payload)\b(?:\.input)?\.caseId\b|\{[^}]*\bcaseId\b[^}]*\}\s*=\s*(?:body|input|await)|searchParams\.get\("caseId"\)|\bget\("caseId"\)|analysisCaseId\(|x-courtsimplified-case-id/;
const OTHER_ID_READ = /\b(?:body|input|value|payload|entry)\b(?:\.input)?\.(?:documentIds?|draftId|entryId|dismissalId|id)\b|\bget\("(?:documentId|id)"\)|\{\s*id\b[^}]*\}\s*=\s*await\s+context\.params/;
const OWNED = /getAuthenticatedOwnedCase\(|withConfirmedGuidance\(|\.from\("cases"\)[^;]*?\.eq\("user_id",/;
const USER_SCOPED = /\.eq\("user_id",\s*(?:user\.id|userId|ownerId|authenticatedUserId|session\.user\.id)\)/;
const SIGNED_LINK = /fileLinkValid\(/;

/** Removes comments, keeping strings (a URL in a string holds "//"). */
function withoutComments(source: string): string {
  let out = "";
  let i = 0;
  let quote: string | null = null;
  while (i < source.length) {
    const c = source[i];
    if (quote) {
      out += c;
      if (c === "\\") { out += source[i + 1] ?? ""; i += 2; continue; }
      if (c === quote) quote = null;
      i += 1;
      continue;
    }
    if (c === "/" && source[i + 1] === "/") { while (i < source.length && source[i] !== "\n") i += 1; continue; }
    if (c === "/" && source[i + 1] === "*") { const end = source.indexOf("*/", i + 2); i = end < 0 ? source.length : end + 2; continue; }
    if (c === "\"" || c === "'" || c === "`") quote = c;
    out += c;
    i += 1;
  }
  return out;
}

/** The index just past the bracket that closes the one at `open` (strings skipped). */
function closing(source: string, open: number): number {
  const pairs: Record<string, string> = { "{": "}", "(": ")", "[": "]" };
  const stack: string[] = [];
  let quote: string | null = null;
  for (let i = open; i < source.length; i += 1) {
    const c = source[i];
    if (quote) {
      if (c === "\\") { i += 1; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "\"" || c === "'" || c === "`") { quote = c; continue; }
    if (pairs[c]) stack.push(pairs[c]);
    else if (c === stack[stack.length - 1]) { stack.pop(); if (!stack.length) return i + 1; }
  }
  return source.length;
}

/** Every top-level-or-nested named function of a file: `function name(...) {...}` and `const name = (...) => ...`. */
function localFunctions(source: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const match of source.matchAll(/\bfunction\s+(\w+)\s*(?:<[^>()]*>)?\s*\(/g)) {
    const paramsOpen = (match.index ?? 0) + match[0].length - 1;
    const bodyOpen = source.indexOf("{", closing(source, paramsOpen));
    if (bodyOpen < 0) continue;
    found.set(match[1], source.slice(match.index ?? 0, closing(source, bodyOpen)));
  }
  for (const match of source.matchAll(/\bconst\s+(\w+)\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\(|\w+\s*=>)/g)) {
    if (found.has(match[1])) continue;
    const start = match.index ?? 0;
    const arrow = source.indexOf("=>", start);
    if (arrow < 0) continue;
    let i = arrow + 2;
    while (/\s/.test(source[i] ?? "")) i += 1;
    const end = source[i] === "{" ? closing(source, i) : source.indexOf(";\n", i) + 1 || source.length;
    found.set(match[1], source.slice(start, end));
  }
  return found;
}

type Handler = { method: string; text: string };

/** Each exported handler, with the text of every local function it reaches. */
function handlers(source: string): Handler[] {
  const code = withoutComments(source);
  const locals = localFunctions(code);
  const expand = (start: string): string => {
    const seen = new Set<string>();
    const parts = [start];
    const queue = [start];
    while (queue.length) {
      const text = queue.pop() as string;
      for (const [name, body] of locals) {
        if (seen.has(name) || !new RegExp(`\\b${name}\\b`).test(text)) continue;
        seen.add(name);
        parts.push(body);
        queue.push(body);
      }
    }
    return parts.join("\n");
  };
  const out: Handler[] = [];
  for (const match of code.matchAll(/export\s+async\s+function\s+(GET|POST|PATCH|DELETE|PUT)\s*\(/g)) {
    const paramsOpen = (match.index ?? 0) + match[0].length - 1;
    const bodyOpen = code.indexOf("{", closing(code, paramsOpen));
    out.push({ method: match[1], text: expand(code.slice(match.index ?? 0, closing(code, bodyOpen))) });
  }
  for (const match of code.matchAll(/export\s+const\s+(GET|POST|PATCH|DELETE|PUT)\s*=/g)) {
    const start = match.index ?? 0;
    const end = code.indexOf(";\n", start);
    const own = code.slice(start, end < 0 ? code.length : end + 1);
    // Re-exported from a factory call or wrapper: read the whole expression and what it names.
    out.push({ method: match[1], text: expand(own) });
  }
  for (const match of code.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const method of match[1].match(/\b(GET|POST|PATCH|DELETE|PUT)\b/g) ?? []) {
      const alias = match[1].match(new RegExp(`(\\w+)\\s+as\\s+${method}\\b`))?.[1] ?? method;
      out.push({ method, text: expand(alias) });
    }
  }
  return out;
}

type Finding = { key: string; problem: string };

function audit(file: string, source: string, exceptions: typeof EXCEPTIONS): { findings: Finding[]; usedExceptions: string[]; handlerCount: number } {
  const findings: Finding[] = [];
  const usedExceptions: string[] = [];
  const list = handlers(source);
  for (const handler of list) {
    const key = `${file} ${handler.method}`;
    const owned = OWNED.test(handler.text);
    const exception = exceptions[key];
    if (CASE_ID_READ.test(handler.text)) {
      if (exception) {
        usedExceptions.push(key);
        if (owned) findings.push({ key, problem: "on EXCEPTIONS but now reaches the ownership check: delete its entry" });
        else if (!exception.reason.trim() || !exception.proof.test(withoutComments(source))) findings.push({ key, problem: "on EXCEPTIONS without a reason, or its proof is no longer in the code" });
      } else if (!owned) {
        findings.push({ key, problem: "reads a case id from the request and never checks the case is the signed-in person's (getAuthenticatedOwnedCase, withConfirmedGuidance)" });
      }
    } else if (exception) {
      usedExceptions.push(key);
      findings.push({ key, problem: "on EXCEPTIONS but no longer reads a case id: delete its entry" });
    }
    if (!exception && OTHER_ID_READ.test(handler.text) && !owned && !USER_SCOPED.test(handler.text) && !SIGNED_LINK.test(handler.text)) {
      findings.push({ key, problem: "reads an id from the request with no ownership check, no .eq(\"user_id\", ...) and no signed link" });
    }
  }
  const code = withoutComments(source);
  if (/SUPABASE_SERVICE_ROLE_KEY/.test(code)) {
    const tables = OWNER_TABLES.join("|");
    for (const match of code.matchAll(new RegExp(`\\.from\\("(${tables})"\\)([\\s\\S]*?)(?:;|\\n\\s*\\n)`, "g"))) {
      const chain = match[2];
      if (/\.(?:insert|upsert)\([\s\S]*user_id:/.test(chain)) continue;
      if (/\.eq\("user_id",/.test(chain)) continue;
      // A read of only the owner column, to refuse a case id that is someone else's (cases POST).
      if (match[1] === "cases" && /\.select\("id,\s*user_id"\)/.test(chain)) continue;
      if (Object.entries(exceptions).some(([key, entry]) => key.startsWith(`${file} `) && entry.chain?.test(chain) && entry.proof.test(code))) continue;
      findings.push({ key: `${file} (service role)`, problem: `a query on ${match[1]} not filtered by user_id: ${chain.replace(/\s+/g, " ").slice(0, 90)}` });
    }
  }
  return { findings, usedExceptions, handlerCount: list.length };
}

// 4. Self-tests first: a check that cannot fail proves nothing.
{
  const none = {} as typeof EXCEPTIONS;
  const unchecked = `import { NextResponse } from "next/server";
export async function POST(request: Request) {
  const body = await request.json();
  const caseId = String(body.caseId || "");
  return NextResponse.json({ caseId });
}`;
  check("self-test: a POST that reads body.caseId with no ownership check fails", audit("x.ts", unchecked, none).findings.length === 1);

  const gated = `async function postIt(request: Request) { const body = await request.json(); return Response.json({ id: body.caseId }); }
export const POST = withConfirmedGuidance(postIt, {});`;
  check("self-test: the same handler behind withConfirmedGuidance passes", audit("x.ts", gated, none).findings.length === 0);

  const mixed = `async function getIt(request: Request) { const caseId = new URL(request.url).searchParams.get("caseId"); return Response.json({ caseId }); }
export const GET = withConfirmedGuidance(getIt, {});
export async function DELETE(request: Request) {
  const body = await request.json();
  const caseId = typeof body.caseId === "string" ? body.caseId : "";
  await supabase.from("case_chat_messages").delete().eq("case_id", caseId);
  return Response.json({ ok: true });
}`;
  const mixedFound = audit("x.ts", mixed, none).findings;
  check("self-test: a gated GET beside an unchecked DELETE fails on the DELETE only", mixedFound.length === 1 && mixedFound[0].key === "x.ts DELETE");

  const helper = `async function ownedFor(request: Request, body: Record<string, unknown>) {
  const user = await getAuthenticatedUser(request);
  return getAuthenticatedOwnedCase(request, user, String(body.caseId));
}
export async function POST(request: Request) { const body = await request.json(); const owned = await ownedFor(request, body); return Response.json({ owned }); }`;
  check("self-test: a handler that checks through a helper of its own file passes", audit("x.ts", helper, none).findings.length === 0);

  const otherId = `export async function DELETE(request: Request) {
  const documentId = String(new URL(request.url).searchParams.get("documentId") || "");
  await admin.from("workspace_documents").delete().eq("id", documentId);
  return Response.json({ ok: true });
}`;
  check("self-test: a DELETE by document id with no user_id filter fails", audit("x.ts", otherId, none).findings.length === 1);
  check("self-test: the same DELETE filtered by .eq(\"user_id\", user.id) passes", audit("x.ts", otherId.replace(`.eq("id", documentId)`, `.eq("id", documentId).eq("user_id", user.id)`), none).findings.length === 0);

  const service = `const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
export async function GET() {
  const { data } = await admin.from("workspace_communications").select("id");
  return Response.json({ data });
}`;
  check("self-test: a service-role query on a person's table with no user_id filter fails", audit("x.ts", service, none).findings.some((f) => f.key === "x.ts (service role)"));

  const stale = { "x.ts POST": { reason: "test", proof: /withConfirmedGuidance/ } };
  check("self-test: an EXCEPTIONS entry whose handler now reaches the check fails as stale", audit("x.ts", gated, stale).findings.length === 1);
  check("self-test: an EXCEPTIONS entry whose handler no longer reads a case id fails as stale", audit("x.ts", `export async function POST() { return Response.json({}); }`, stale).findings.length === 1);
}

// 1-3. Every route in the site.
function routeFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? routeFiles(path) : name === "route.ts" ? [path.replace(/\\/g, "/")] : [];
  });
}
const files = routeFiles("app/api");
const all: Finding[] = [];
const used: string[] = [];
let handlerTotal = 0;
let takingIds = 0;
for (const file of files) {
  const source = readFileSync(file, "utf8");
  const result = audit(file, source, EXCEPTIONS);
  all.push(...result.findings);
  used.push(...result.usedExceptions);
  handlerTotal += result.handlerCount;
  if (handlers(source).some((h) => CASE_ID_READ.test(h.text) || OTHER_ID_READ.test(h.text))) takingIds += 1;
}
check(
  `every API route was read (${files.length} route files, ${handlerTotal} handlers, ${takingIds} files take an id)`,
  files.length >= 40 && handlerTotal >= files.length && takingIds >= 25,
);
check(
  "every handler that takes a case id or another id from the request checks it is the signed-in person's own",
  all.length === 0,
  all.map((f) => `${f.key}: ${f.problem}`).join("\n      "),
);
const unused = Object.keys(EXCEPTIONS).filter((key) => !used.includes(key));
check("every EXCEPTIONS entry names a handler that exists", unused.length === 0, unused.join(", "));

if (failed) {
  console.error(`\n${failed} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll checks passed.");
