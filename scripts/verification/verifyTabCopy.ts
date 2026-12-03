/**
 * THE TAB KEEPS ONLY WHAT IT HAS NOT SAVED, ONE COPY PER CASE (site owner, 3 Dec 2026: Phase 1 (b) of
 * docs/status/one-record-audit.md on status/lane-a; Round 3, A1).
 *
 * What it asserts, with no network:
 *   1. one copy per case (intakeCheckpoint.ts readTabCopies / writeIntakeSession):
 *      - two signed-in cases written in one tab are each read back as their own; writing one never changes the other's
 *        unsaved edits;
 *      - another case's copy that holds nothing unsaved is dropped at the next write (the saved case wins anyway);
 *      - a guest keeps one intake per tab, as before;
 *      - `latest` is the case written last;
 *      - a copy in the older one-case form is read as that case's copy;
 *   2. tabCopyOnLoad, every case:
 *      - no tab copy: the saved case;
 *      - a case not saved yet: the tab's copy;
 *      - an OLD copy with nothing unsaved, the saved case having moved on (a save that did not pass through this tab): the
 *        saved case, and NO conflict. This is the owner's A1: one tab, "Another tab changed this intake";
 *      - unsaved edits on the saved case's current version: the tab's copy (saved next), no conflict;
 *      - unsaved edits on a version the saved case moved on from: a conflict, the one true "another tab";
 *   3. IntakeRecovery decides through tabCopyOnLoad and never uses the tab's copy over a saved case by itself.
 *
 * WHAT FAILURE THIS CATCHES: a second case in a tab overwriting the first case's unsaved text; an old tab copy shown over
 * the saved case, or taken for another tab, so saves are refused and "Leave site?" never clears.
 *
 * Run: npm run test:tab-copy
 */
import fs from "node:fs";
import { latestIntakeSessionValue, readIntakeSession, readTabCopies, tabCopyOnLoad, writeIntakeSession, type IntakeSession } from "../../src/lib/case-system/intakeCheckpoint";
import { GUEST_INTAKE_SESSION_KEY } from "../../src/lib/case-system/storage/intakeStorageKeys";

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n      ${detail}`}`);
  if (!ok) failed += 1;
};

const owner = "99999999-9999-4999-8999-999999999999";
const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const C = "66666666-6666-4666-8666-666666666666";
const R1 = "33333333-3333-4333-8333-333333333333";
const R2 = "44444444-4444-4444-8444-444444444444";
const R3 = "55555555-5555-4555-8555-555555555555";
const copy = (flowId: string, revision: string, serverRevision: string | null, story: string, who: string | null = owner): IntakeSession =>
  ({ version: 2, ownerId: who, caseId: serverRevision ? flowId : null, serverRevision, checkpoint: { version: 1, flowId, courtPath: "small-claims", revision, sections: { story: { text: story } } } });
const tab = () => { const data = new Map<string, string>(); return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }; };
const storyOf = (session: IntakeSession | null) => session?.checkpoint.sections.story?.text;

// 1. One copy per case, and only what is not saved.
{
  const t = tab();
  writeIntakeSession(t, copy(A, R2, R1, "Story A, typed and not saved"));
  writeIntakeSession(t, copy(B, R1, R1, "Story B"));
  check("1. two cases in one tab are each read back as their own; B's write kept A's unsaved edits",
    storyOf(readIntakeSession(t, A, owner, "small-claims")) === "Story A, typed and not saved" && storyOf(readIntakeSession(t, B, owner, "small-claims")) === "Story B");
  check("1. `latest` is the case written last", latestIntakeSessionValue(t).checkpoint !== undefined && (latestIntakeSessionValue(t).checkpoint as { flowId: string }).flowId === B);
  writeIntakeSession(t, copy(C, R1, R1, "Story C"));
  check("1. another case's copy with nothing unsaved is dropped at the next write; one with unsaved edits stays",
    readIntakeSession(t, B, owner, "small-claims") === null && readIntakeSession(t, A, owner, "small-claims") !== null, JSON.stringify(Object.keys(readTabCopies(t).cases)));
  check("1. one key holds every copy (one writer)", [...t.data.keys()].every((key) => key === GUEST_INTAKE_SESSION_KEY));
  writeIntakeSession(t, copy(B, R1, null, "A new case, the unsaved one discarded"), { startsNew: true });
  check("1. a new intake started after \"Discard it and start a new case\" replaces the tab's copies, as the one slot did", Object.keys(readTabCopies(t).cases).join(",") === B);

  const g = tab();
  writeIntakeSession(g, copy(A, R1, null, "Guest story A", null));
  writeIntakeSession(g, copy(B, R1, null, "Guest story B", null));
  check("1. a guest keeps one intake per tab, as before", readIntakeSession(g, A, null, "small-claims") === null && storyOf(readIntakeSession(g, B, null, "small-claims")) === "Guest story B");

  const old = tab();
  old.setItem(GUEST_INTAKE_SESSION_KEY, JSON.stringify(copy(A, R2, R1, "Older form")));
  check("1. a copy in the older one-case form is read as that case's copy", storyOf(readIntakeSession(old, A, owner, "small-claims")) === "Older form");
}

// 2. Which copy a page loads.
{
  const none = tabCopyOnLoad(null, true, R1);
  check("2. no tab copy: the saved case", none.tabCopy === null && !none.conflict);
  const fresh = tabCopyOnLoad(copy(A, R1, null, "new"), false, null);
  check("2. a case not saved yet: the tab's copy", fresh.tabCopy !== null && !fresh.conflict);
  // The owner's A1: the tab saved R1 and holds nothing unsaved; a save elsewhere (the review, a position, the full form)
  // moved the saved case on to R2.
  const old = tabCopyOnLoad(copy(A, R1, R1, "old copy"), true, R2);
  check("2. an old copy with nothing unsaved: the saved case wins, and NO \"another tab\" (A1)", old.tabCopy === null && !old.conflict, JSON.stringify(old));
  const ahead = tabCopyOnLoad(copy(A, R2, R1, "typed on R1"), true, R1);
  check("2. unsaved edits on the saved case's current version: the tab's copy, no conflict", ahead.tabCopy !== null && !ahead.conflict);
  const clash = tabCopyOnLoad(copy(A, R3, R1, "typed on R1"), true, R2);
  check("2. unsaved edits on a version the saved case moved on from: a conflict (the one real \"another tab\")", clash.tabCopy !== null && clash.conflict);
}

// 3. IntakeRecovery decides through it.
{
  const recovery = fs.readFileSync("app/_components/IntakeRecovery.tsx", "utf8");
  check("3. IntakeRecovery takes its copy and its conflict from tabCopyOnLoad", /tabCopyOnLoad\(session, Boolean\(row\), serverRevision\)/.test(recovery));
  check("3. it never uses the tab's copy over a saved case by itself (no `session?.checkpoint ??`)", !/session\?\.checkpoint\s*\?\?/.test(recovery) && !/Boolean\(session && row && session\.serverRevision/.test(recovery));
}

if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nThe tab keeps only what it has not saved, one copy per case.");
