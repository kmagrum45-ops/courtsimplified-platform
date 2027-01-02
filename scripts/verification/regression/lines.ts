/**
 * THE REGRESSION LINES: the shape of the run file and its check (site owner, 29 Dec 2026, the regression gate).
 *
 * The owner's gate: "every failure the owner has ever reported is a line, run exactly as he ran it: same story text, same
 * clicks, NO reloads, and WITH uploads." A batch is done only when every line passes in Lane B's screenshots, judged by what
 * is visible, never by what the DOM holds. "Not seen live" = not fixed. Each report gives the line count, PASS or FAIL per
 * line with screenshot numbers, and the run's spend.
 *
 * The LINES are the owner's, read from Lane A's list (docs/status/owner-regression-list.md: one table row per line, R1, R2,
 * ...), never copied here: the run file names them by id. The story text is read by `type.story`, never copied either: from
 * the saved fixture of the owner's case (scripts/verification/fixtures/saved-readings/<id>.json), or, written `list:<LABEL>`,
 * from the owner's own text in the list (his 29 Dec Priya, Daniel and defamation stories; listStoryText).
 * The STORIES are how the runner reaches them: each story starts on one page (the runner's only page load after signing in)
 * and is a list of steps; a step is what a person does on the screen, then two numbered screenshots (the window and the whole
 * page), and names the lines whose pass condition that screenshot shows. A line may be shown by several steps (every page a
 * rule covers); a line no step shows must be listed in `notRun` with the reason, so the report's count is always every line.
 *
 * There is no "go to", "back" or "evaluate" action, on purpose. "reload" exists only for a line the owner saw after a reload
 * (the run file's `afterReload`, R26), and only as the last step of its story, so it changes nothing that follows.
 */

/** How a step names something on the screen. Always one that is visible; `within` finds it inside another visible thing (e.g.
 *  the Form 7A line), and a testid target may add one attribute the page sets (e.g. { "data-form": "7A" }). */
type Where = { nth?: number; within?: Target };
export type Target =
  | ({ role: "button" | "link" | "tab" | "checkbox" | "radio" | "textbox" | "combobox" | "heading" | "option"; name: string; exact?: boolean } & Where)
  | ({ text: string; exact?: boolean } & Where)
  | ({ label: string; exact?: boolean } & Where)
  | ({ placeholder: string } & Where)
  | ({ testid: string; attr?: Record<string, string> } & Where)
  /** A test id that starts with this, for a page that adds the question's own id (page 1's `flow-answer-<id>`). */
  | ({ testidStart: string } & Where);

export type Action =
  | { click: Target }
  /** Clicks it if it shows within `seconds` (default 5), as a person answers a notice or question only when it is there
   *  (the start questions, the first-use notice, the reading card's one Continue). Nothing shown: nothing is clicked. */
  | { clickIfShown: Target & { seconds?: number } }
  /** `text` typed as given, or `story`: the story text of that saved fixture (e.g. "T5") or of the list's bullet
   *  ("list:PRIYA"), typed whole. With `ifShownSeconds`,
   *  typed only if the box shows within that time (a start question asked for some starts only). */
  | { type: { into: Target; text?: string; story?: string; ifShownSeconds?: number } }
  | { check: Target }
  | { choose: { from: Target; option: string } }
  /** With `button`: the visible button is pressed and its file chooser gets the files, as a person picks them. With `into`:
   *  that visible card's file box is given them. `dir` names a folder by key (FILE_DIRS); `files` are names in it. */
  | { upload: { button?: Target; into?: Target; dir: string; files: string[] } }
  /** Presses the visible button or link that downloads a file; a PDF is saved and each page drawn as a numbered picture. */
  | { download: { button: Target; name: string } }
  /** Waits until this is visible (a reading, an upload, a draft). Never a fixed sleep. */
  | { waitFor: Target & { timeoutSeconds?: number } }
  /** Waits until any one of these is visible (a draft offered, or its refusal note: both are screenshots to judge). */
  | { waitForAny: { targets: Target[]; timeoutSeconds?: number } }
  /** Only for a line marked afterReload, as its story's last step. */
  | { reload: true }
  /** Page 1's questions come from the reading, so they are answered by rule: each open question (one with no saved answer)
   *  is matched by its first line against `when` (a case-blind pattern) and gets that rule's actions, their targets found
   *  inside that question. A question no rule matches stops the story there, with its words in the report: nothing is guessed. */
  | { answer: { rules: AnswerRule[]; rounds?: number } };

export interface AnswerRule {
  when: string;
  do: Action[];
}

export interface Step {
  /** e.g. "T5-07". */
  id: string;
  actions: Action[];
  /** The owner's lines (R ids) whose pass condition this step's screenshots show. Empty for a step that only moves on. */
  shows: string[];
  /** What to look at here, when a line covers several pages (e.g. "the Overview's Money group"). */
  look?: string;
  /** Screenshot the moment the actions end (a wait screen, a scroll after a press), without waiting for the page to settle. */
  shotNow?: boolean;
}

export interface Story {
  /** e.g. "T5", "M-1". */
  name: string;
  /** Where the story text came from (a saved fixture, the owner's message), so a report says which text was typed. */
  textFrom: string;
  /** The first page, e.g. "/dashboard". */
  start: string;
  steps: Step[];
}

/** One line of the owner's list, as its table row gives it. */
export interface Line {
  reported: string;
  story: string;
  screen: string;
  failure: string;
  pass: string;
}

export interface RunFile {
  /** The owner's list, repo-relative (docs/status/owner-regression-list.md). */
  list: string;
  /** Lines the owner saw after a reload (R26): only a step showing these may reload, as its story's last step. */
  afterReload?: string[];
  /** Lines no story here can run, each with the reason (shown in every report as NOT RUN). */
  notRun?: Record<string, string>;
  stories: Story[];
}

/** Folder keys an upload may name. The folder itself comes from the environment, so no machine path is committed. */
export const FILE_DIRS: Record<string, string> = {
  priya: "REGRESSION_DIR_PRIYA",
};

const TARGET_KEYS = ["role", "text", "label", "placeholder", "testid", "testidStart"];

function targetProblems(where: string, target: unknown): string[] {
  if (!target || typeof target !== "object") return [`${where}: no target`];
  const t = target as Record<string, unknown>;
  const keys = Object.keys(t).filter((key) => TARGET_KEYS.includes(key));
  if (keys.length !== 1) return [`${where}: a target names exactly one of ${TARGET_KEYS.join(", ")} (has ${keys.join(", ") || "none"})`];
  if (keys[0] === "role" && typeof t.name !== "string") return [`${where}: a role target needs its visible name`];
  if (typeof t[keys[0]] !== "string" || !(t[keys[0]] as string).trim()) return [`${where}: ${keys[0]} is empty`];
  const problems: string[] = [];
  if (t.attr !== undefined) {
    const attr = t.attr as Record<string, unknown>;
    const names = attr && typeof attr === "object" ? Object.keys(attr) : [];
    if (keys[0] !== "testid") problems.push(`${where}: attr goes only with a testid`);
    // aria-current too: the current case tab (aria-current="page") is how a tab step waits for its page (ownerRun.ts tab()).
    if (names.length !== 1 || !/^(data-[a-z-]+|aria-current)$/.test(names[0]) || typeof attr[names[0]] !== "string" || /["\\\]]/.test(attr[names[0]] as string)) problems.push(`${where}: attr is one data- attribute (or aria-current) with a plain value`);
  }
  if (keys[0] === "testidStart" && !/^[a-z0-9-]+$/.test(t.testidStart as string)) problems.push(`${where}: testidStart is a plain test id start`);
  if (t.within !== undefined) problems.push(...targetProblems(`${where} within`, t.within));
  return problems;
}

/** A story typed from the owner's list, `list:<LABEL>`: the bullet `**<LABEL>...:** "<text>"` there, case as written. */
export const LIST_STORY = "list:";

/**
 * The owner's story text from his list, word for word (29 Dec: "paste exactly"): the one bullet whose bold label starts with
 * `label` (case as written, so "PRIYA" is not "Priya answers"), from its first `"` to the line's last `"` (the text has quotes
 * of its own, e.g. "paid under protest"). Throws unless exactly one bullet has that label.
 */
export function listStoryText(markdown: string, label: string): string {
  const found = markdown.split(/\r?\n/).filter((row) => row.trimStart().startsWith(`- **${label}`) && row.includes(':** "'));
  if (found.length !== 1) throw new Error(`the list has ${found.length} story bullet(s) labelled ${label}, not one`);
  const row = found[0];
  const start = row.indexOf(':** "') + ':** "'.length;
  const end = row.lastIndexOf('"');
  const text = end > start ? row.slice(start, end).trim() : "";
  if (!text) throw new Error(`the list's story ${label} has no text`);
  return text;
}

function actionProblems(where: string, action: Record<string, unknown>): string[] {
  const kinds = Object.keys(action ?? {});
  if (kinds.length !== 1) return [`${where}: one action per entry (has ${kinds.join(", ") || "none"})`];
  const [kind] = kinds;
  const body = action[kind] as Record<string, unknown>;
  switch (kind) {
    case "click":
    case "clickIfShown":
    case "check":
    case "waitFor":
      return targetProblems(where, body);
    case "waitForAny": {
      const targets = body?.targets;
      if (!Array.isArray(targets) || targets.length < 2) return [`${where}: waitForAny needs two or more targets`];
      return targets.flatMap((target: unknown, n: number) => targetProblems(`${where} target ${n + 1}`, target));
    }
    case "type":
      return [...targetProblems(`${where} into`, body?.into), ...((typeof body?.text === "string") !== (typeof body?.story === "string") ? [] : [`${where}: type needs its text or a saved story's id, one of them`])];
    case "choose":
      return [...targetProblems(`${where} from`, body?.from), ...(typeof body?.option === "string" ? [] : [`${where}: choose needs its option`])];
    case "download":
      return [...targetProblems(`${where} button`, body?.button), ...(typeof body?.name === "string" && /^[A-Za-z0-9-]+$/.test(body.name) ? [] : [`${where}: download needs a plain name (letters, digits, -)`])];
    case "upload": {
      if (Boolean(body?.button) === Boolean(body?.into)) return [`${where}: upload names its button or the card it goes into, one of them`];
      const problems = body?.button ? targetProblems(`${where} button`, body.button) : targetProblems(`${where} into`, body?.into);
      if (typeof body?.dir !== "string" || !FILE_DIRS[body.dir]) problems.push(`${where}: upload dir must be one of ${Object.keys(FILE_DIRS).join(", ")}`);
      if (!Array.isArray(body?.files) || !body.files.length || body.files.some((f) => typeof f !== "string" || /[\\/]/.test(f))) {
        problems.push(`${where}: upload files are file names in that folder, at least one`);
      }
      return problems;
    }
    case "reload":
      return body === (true as unknown) ? [] : [`${where}: reload is written { "reload": true }`];
    case "answer": {
      const rules = body?.rules;
      if (!Array.isArray(rules) || !rules.length) return [`${where}: answer needs its rules`];
      return rules.flatMap((rule: AnswerRule, r: number) => {
        const at = `${where} rule ${r + 1}`;
        const problems: string[] = [];
        try { new RegExp(rule?.when, "i"); } catch { problems.push(`${at}: when is not a pattern`); }
        if (typeof rule?.when !== "string" || !rule.when.trim()) problems.push(`${at}: no when`);
        if (!Array.isArray(rule?.do) || !rule.do.length) return [...problems, `${at}: no actions`];
        rule.do.forEach((inner, n) => {
          const kind = Object.keys(inner ?? {})[0];
          if (["answer", "reload", "upload", "download"].includes(kind)) problems.push(`${at} action ${n + 1}: "${kind}" is not done inside a question`);
          else problems.push(...actionProblems(`${at} action ${n + 1}`, inner as unknown as Record<string, unknown>));
        });
        return problems;
      });
    }
    default:
      return [`${where}: "${kind}" is not an action a step may take (click, clickIfShown, type, check, choose, upload, download, waitFor, waitForAny, reload, answer)`];
  }
}

/**
 * The owner's lines from the list's tables: every row whose first cell is an R id. The columns are the list's own: ID,
 * Reported, Test / story, Screen and step, What he saw, Pass condition, Owner confirmed fixed.
 */
export function parseLineList(markdown: string): Record<string, Line> {
  const lines: Record<string, Line> = {};
  for (const row of markdown.split(/\r?\n/)) {
    const cells = row.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 6 || !/^R\d+$/.test(cells[0])) continue;
    lines[cells[0]] = { reported: cells[1], story: cells[2], screen: cells[3], failure: cells[4], pass: cells[5] };
  }
  return lines;
}

/** Every problem with a run file against the owner's lines; empty when the runner can run it. */
export function runFileProblems(file: unknown, lines: Record<string, Line>): string[] {
  const problems: string[] = [];
  const f = file as RunFile;
  if (!f || typeof f !== "object") return ["not a run file"];
  if (typeof f.list !== "string" || !f.list.trim()) problems.push("the file does not name the owner's list (list)");
  if (!Object.keys(lines).length) problems.push("the owner's list holds no lines");
  for (const [id, line] of Object.entries(lines)) if (!line.pass?.trim()) problems.push(`line ${id}: no pass condition in the list`);
  const afterReload = new Set(Array.isArray(f.afterReload) ? f.afterReload : []);
  for (const id of afterReload) if (!lines[id]) problems.push(`afterReload ${id}: not a line in the list`);
  const notRun = f.notRun ?? {};
  for (const [id, why] of Object.entries(notRun)) {
    if (!lines[id]) problems.push(`notRun ${id}: not a line in the list`);
    if (typeof why !== "string" || !why.trim()) problems.push(`notRun ${id}: no reason`);
  }
  if (!Array.isArray(f.stories)) return [...problems, "stories is a list"];
  const shown = new Set<string>();
  const stepIds = new Set<string>();
  for (const story of f.stories) {
    const s = `story ${story?.name ?? "?"}`;
    if (typeof story?.name !== "string" || !story.name.trim()) problems.push(`${s}: no name`);
    if (typeof story?.textFrom !== "string" || !story.textFrom.trim()) problems.push(`${s}: does not say where its story text came from (textFrom)`);
    if (typeof story?.start !== "string" || !story.start.startsWith("/")) problems.push(`${s}: start is a page on the site, beginning with /`);
    if (!Array.isArray(story?.steps) || !story.steps.length) { problems.push(`${s}: no steps`); continue; }
    story.steps.forEach((step, index) => {
      const at = `${s} step ${step?.id ?? index + 1}`;
      if (typeof step?.id !== "string" || !step.id.trim()) problems.push(`${at}: no id`);
      else if (stepIds.has(step.id)) problems.push(`${at}: the id is used twice`);
      else stepIds.add(step.id);
      if (!Array.isArray(step?.shows)) problems.push(`${at}: shows is a list of line ids (it may be empty)`);
      else for (const id of step.shows) { if (!lines[id]) problems.push(`${at}: shows ${id}, which is not a line`); else shown.add(id); }
      if (!Array.isArray(step?.actions)) { problems.push(`${at}: actions is a list (it may be empty)`); return; }
      step.actions.forEach((action, n) => {
        problems.push(...actionProblems(`${at} action ${n + 1}`, action as unknown as Record<string, unknown>));
        if ("reload" in (action ?? {})) {
          if (index !== story.steps.length - 1) problems.push(`${at}: a reload is only ever the story's last step`);
          if (!step.shows?.length || step.shows.some((id) => !afterReload.has(id))) problems.push(`${at}: a reload step shows only lines the owner saw after a reload (afterReload)`);
        }
      });
    });
  }
  for (const id of Object.keys(lines)) {
    if (!shown.has(id) && !notRun[id]) problems.push(`line ${id}: no step shows it and it is not in notRun`);
    if (shown.has(id) && notRun[id]) problems.push(`line ${id}: a step shows it, but it is also in notRun`);
  }
  return problems;
}

export function stepCount(file: RunFile): number {
  return file.stories.reduce((sum, story) => sum + story.steps.length, 0);
}

/** What a shorter run keeps (Lane A and the site owner, 1 Jan 2027: rerun the failing lines only, spending less). */
export interface RunFilter {
  /** The stories to run, by name, in the run file's own order. Empty or absent: every story. */
  stories?: string[];
  /** Stories whose case-strategy steps (`<story>-strat-wait` and `<story>-strat`) are left out: the dearest AI call. */
  noStrategy?: string[];
}

/** A filter from the environment: REGRESSION_STORIES and REGRESSION_NO_STRATEGY, each a comma-separated list of story names. */
export function runFilterFromEnv(env: Record<string, string | undefined>): RunFilter {
  const names = (value: string | undefined) => (value ?? "").split(",").map((name) => name.trim()).filter(Boolean);
  return { stories: names(env.REGRESSION_STORIES), noStrategy: names(env.REGRESSION_NO_STRATEGY) };
}

/** True when the filter leaves the run as it is. */
export function isWholeRun(filter: RunFilter): boolean {
  return !filter.stories?.length && !filter.noStrategy?.length;
}

/**
 * The run file cut down to the filter. A story name the file does not hold is refused (never guessed). Every line no kept step
 * shows any more goes to notRun with the reason, so the report still counts every line and says which ones this run left out.
 */
export function filterRun(file: RunFile, filter: RunFilter): RunFile {
  if (isWholeRun(filter)) return file;
  const known = new Set(file.stories.map((story) => story.name));
  const unknown = [...(filter.stories ?? []), ...(filter.noStrategy ?? [])].filter((name) => !known.has(name));
  if (unknown.length) throw new Error(`the run filter names stories the run file does not hold: ${unknown.join(", ")} (it holds ${[...known].join(", ")})`);
  const keep = new Set(filter.stories?.length ? filter.stories : known);
  const noStrategy = new Set(filter.noStrategy ?? []);
  const stories = file.stories
    .filter((story) => keep.has(story.name))
    .map((story) => noStrategy.has(story.name)
      ? { ...story, steps: story.steps.filter((step) => step.id !== `${story.name}-strat-wait` && step.id !== `${story.name}-strat`) }
      : story);
  const stillShown = new Set(stories.flatMap((story) => story.steps.flatMap((step) => step.shows)));
  const before = new Set(file.stories.flatMap((story) => story.steps.flatMap((step) => step.shows)));
  const words = [
    filter.stories?.length ? `stories ${filter.stories.join(", ")}` : "",
    noStrategy.size ? `no case strategy for ${[...noStrategy].join(", ")}` : "",
  ].filter(Boolean).join("; ");
  const notRun = { ...(file.notRun ?? {}) };
  for (const id of before) if (!stillShown.has(id) && !notRun[id]) notRun[id] = `left out of this shorter run (${words})`;
  return { ...file, notRun, stories };
}
