/**
 * A LIVE-RUN ROW THAT CANNOT RUN IS A FAIL, NEVER A SKIP (site owner, round of 18 Dec 2026).
 *
 * Why: the (E3) row of the journeys spec ran only when the run had typed a business name, and T1 and T2 never type their own
 * details, so the row was left out of journeys runs 50398284464 and 50398310573, which then passed. A row whose
 * precondition is not met (a story not marked to type something, a box not found, a page not reached, a kind not shown)
 * proved nothing and said nothing.
 *
 * The rule, for every live spec:
 *   - each spec lists every row it adds (its plan), by the start of the row's screen and of its rule;
 *   - a row whose precondition is not met is still added, as a FAIL, with the reason in plain words (`cannotRun`);
 *   - the only rows left out are those that do not apply to a story BY DESIGN (a T2-only row on T1), each listed once in the
 *     spec's plan with `doesNotApply`: to which stories, and why;
 *   - at the end of each story, every planned row that applies and never ran is added as a FAIL (`rowsNeverRun`), so a skip
 *     from a missing precondition can never pass, even one nobody wrote a reason for.
 *
 * `npm run test:live-rows-never-skip` checks the specs against this offline (every row added is planned, every spec calls
 * the end-of-story check, no test is skipped) and runs this file's functions on synthetic rows.
 */

/** What a row's applicability is read from: the story's id and route, and anything else the spec knows about the story. */
export type StoryOf = { id: string; route?: string; facts?: Readonly<Record<string, unknown>> };

/** One planned row: its screen (exactly, or its start with `screenStartsWith`) and the start of its rule, as the spec adds it. */
export type PlannedRow = {
  screen: string;
  /** The screen's words go on with what the run read ("Court office: ..."): match by their start. */
  screenStartsWith?: true;
  /** A rule every screen is read by (rules.ts screenRows): any screen's row is this one; it must run on at least one. */
  anyScreen?: true;
  rule: string;
  /** Only for a row that does not apply to some stories BY DESIGN: which ones, in words, and the test that says so. */
  doesNotApply?: { to: string; why: string; when: (story: StoryOf) => boolean };
};

/** A row as a spec added it. */
export type AddedRow = { screen: string; rule: string };

/** The plain-words FAIL a row gets when its precondition is not met. */
export const cannotRun = (why: string): string => `this row could not run: ${why}`;

/** Whether an added row is this planned row: the same screen (or its start), and a rule that starts with the planned words. */
export const isRow = (planned: Pick<PlannedRow, "screen" | "rule" | "screenStartsWith" | "anyScreen">, added: AddedRow): boolean =>
  (planned.anyScreen ? true : planned.screenStartsWith ? added.screen.startsWith(planned.screen) : added.screen === planned.screen) && added.rule.startsWith(planned.rule);

/** The planned rows that do not apply to this story by design, as the run's report lists them. */
export function doesNotApplyTo(plan: readonly PlannedRow[], story: StoryOf): { row: string; to: string; why: string }[] {
  return plan.filter((row) => row.doesNotApply?.when(story)).map((row) => ({ row: `${row.screen} ${row.rule}`, to: row.doesNotApply!.to, why: row.doesNotApply!.why }));
}

/**
 * The planned rows that apply to this story and were never added: each becomes a FAIL row. `where` says how far the run got
 * (`where`, in words: "the run's last screen was Case page"), so the reason is in plain words.
 */
export function rowsNeverRun(plan: readonly PlannedRow[], added: readonly AddedRow[], story: StoryOf, where: string): { screen: string; rule: string; problem: string }[] {
  return plan
    .filter((row) => !row.doesNotApply?.when(story))
    .filter((row) => !added.some((each) => isRow(row, each)))
    .map((row) => ({ screen: row.screen, rule: row.rule, problem: cannotRun(`it never ran; ${where}`) }));
}

/** Added rows no plan entry covers: a spec that adds a row must plan it, or the end-of-story check cannot see it go missing. */
export function unplannedRows(plan: readonly PlannedRow[], added: readonly AddedRow[]): AddedRow[] {
  return added.filter((each) => !plan.some((row) => isRow(row, each)));
}

/**
 * The same rule for a spec that collects failures in one list per story (evidence-live and the other specs with one test per
 * story): each named check says when it ran; at the end, a planned check that applies and never ran is a failure with why.
 */
export class CheckLedger {
  private readonly ran = new Set<string>();
  constructor(private readonly plan: readonly PlannedRow[], private readonly story: StoryOf) {}
  /** The check ran (pass or fail). */
  mark(rule: string): void {
    this.ran.add(rule);
  }
  /** The check could not run: marked, and its failure said in plain words. */
  cannot(failed: string[], rule: string, why: string): void {
    this.ran.add(rule);
    failed.push(`${rule}: ${cannotRun(why)}`);
  }
  /** Every planned check that applies to this story and never ran, as failures; and the checks that do not apply, by design. */
  finish(failed: string[], where: string): { doesNotApply: { row: string; to: string; why: string }[] } {
    const added = [...this.ran].map((rule) => ({ screen: "", rule }));
    for (const row of rowsNeverRun(this.plan.map((each) => ({ ...each, screen: "" })), added, this.story, where)) failed.push(`${row.rule}: ${row.problem}`);
    return { doesNotApply: doesNotApplyTo(this.plan, this.story) };
  }
}
