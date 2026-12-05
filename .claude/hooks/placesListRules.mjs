// THE PLACES LIST RULES, in one place (site owner, 4 Dec 2026; docs/BEFORE_ANY_CHANGE.md step 3). Read by the edit hook
// (.claude/hooks/require-places-list.mjs: no edit to app/ or src/ before the list exists) and by CI
// (scripts/verification/verifyPlacesList.ts: no PR that changes app/ or src/ without it, naming every such file).

/** Site code: what a person sees or what decides it. */
export const isSiteCode = (path) => /^(app|src)\//.test(path.replace(/\\/g, "/"));

/** The list's path for a branch: docs/status/places/<branch, "/" as "-">.md */
export const placesListPath = (branch) => `docs/status/places/${branch.replace(/\//g, "-")}.md`;

/**
 * What is wrong with a places list, or [] when it is complete.
 * - "## Every place": at least one file:line (where the fact is stored, worked out or shown).
 * - "## Owner": the one function or file that owns it.
 * - "## How searched": the searches run (function names and the words on screen).
 * - every site file the change touches is named somewhere in the list (so the list is the change's own, not a stub).
 */
export function placesListProblems(text, changedSiteFiles = []) {
  const problems = [];
  const sections = new Map(text.split(/^## /m).slice(1).map((section) => {
    const [heading, ...body] = section.split("\n");
    return [heading.trim().toLowerCase(), body.join("\n")];
  }));
  const find = (start) => [...sections.entries()].find(([heading]) => heading.startsWith(start))?.[1] ?? null;
  const every = find("every place");
  if (every === null) problems.push('no "## Every place" section');
  else if (!/[\w./[\]()-]+\.(?:tsx?|mjs|json|sql):\d+/.test(every)) problems.push('"## Every place" names no file:line');
  if (find("owner") === null && find("the owner") === null) problems.push('no "## Owner" section naming the one owner');
  if (find("how searched") === null) problems.push('no "## How searched" section (the function names and the on-screen words searched)');
  const missing = changedSiteFiles.filter((file) => !text.includes(file));
  if (missing.length) problems.push(`site files changed but not in the list: ${missing.join(", ")}`);
  return problems;
}
