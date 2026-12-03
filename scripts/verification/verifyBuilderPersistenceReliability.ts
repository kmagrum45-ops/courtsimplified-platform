import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  activeCaseIdStorageKey,
  builderDraftStorageKey,
  loadCompactBuilderDraft,
  saveCompactBuilderDraft,
} from "../../src/lib/case-system/builderDraftStorage";

const writes = new Map<string, string>();
const storage = {
  getItem(key: string) { return writes.get(key) || null; },
  setItem(key: string, value: string) {
    writes.set(key, value);
  },
};

const oversizedMasterResult = "x".repeat(250_000);
assert.equal(
  saveCompactBuilderDraft(storage, {
    caseId: "selected-family-case",
    courtPath: "family",
    caseStage: "conference",
    facts: oversizedMasterResult,
  }, "user-a"),
  true,
);
assert.deepEqual([...writes.keys()].sort(), [
  activeCaseIdStorageKey("user-a"),
  builderDraftStorageKey("user-a"),
]);
assert.ok(
  writes.get(builderDraftStorageKey("user-a"))!.length < 5_000,
  "An oversized master result must not be copied into localStorage",
);
assert.doesNotMatch(
  writes.get(builderDraftStorageKey("user-a"))!,
  /courtSimplifiedIntelligence|persistedRecord|masterCaseFile/,
);

const quotaStorage = {
  getItem() { return null; },
  setItem() {
    throw new DOMException("Storage full", "QuotaExceededError");
  },
};
assert.doesNotThrow(() => {
  assert.equal(
    saveCompactBuilderDraft(quotaStorage, {
      caseId: "selected-civil-case",
      courtPath: "civil",
    }, "user-a"),
    false,
  );
}, "QuotaExceededError must not escape the builder save flow");

assert.equal(loadCompactBuilderDraft(storage, "user-b"), null, "A different user must not load another user's compact draft");

const builderSource = readFileSync("app/builder/page.tsx", "utf8");
assert.match(
  builderSource,
  // Property, not spelling: the payload is now `{ ...masterPayload, ... }` (2026-09-28).
  // and may span lines (2026-10-04: it gained a preserved `position`).
  /\.update\(\{[\s\S]*master_result:\s*\{?\s*\.\.\.storedMaster,\s*\.\.\.masterPayload[\s\S]*\}\)\s*\.eq\("id", activeId\)/,
  "An authorized selected case must retain the canonical Supabase master_result update",
);
// Wherever the builder marks a save (the marker went with the old Small Claims screens on 3 Dec 2026, one path), it is
// marked only for a signed-in person's case.
assert.ok(
  !/setLastSavedAt\(/.test(builderSource) || /setLastSavedAt\(user && activeId \? now : ""\);/.test(builderSource),
  "Anonymous preview must not be marked as saved to Supabase",
);
assert.doesNotMatch(
  builderSource,
  /setItem\(\s*"courtSimplifiedMaster(Result|Case)"/,
  "The builder must never write a full master result or master case to localStorage",
);
// Property: the case id comes from the saved case or the URL, never from
// browser storage. (Pinned the unused `const activeCaseId = ...` line until it
// was deleted on 2026-10-04; getActiveCaseId() is the resolver that remains.)
assert.match(
  builderSource,
  /(?:const activeCaseId =|return) masterCaseId \|\| queryCaseId \|\| recovery\?\.getCaseId\(\) \|\| null;/,
  "Selected case routing uses only the URL or a saved/owned recovery case",
);
assert.doesNotMatch(
  builderSource,
  /getItem\(\s*["']courtSimplifiedActiveCaseId["']/,
  "Selected case routing must not read a case id from browser storage",
);
assert.match(
  builderSource,
  /if \(error \|\| !data\) \{[\s\S]*setExistingMasterResult\(\{\}\);[\s\S]*The selected case could not be loaded\./,
  "A failed selected case load must not substitute a local case or court area",
);

console.log(
  "Builder persistence reliability verification passed: bounded local draft, quota handling, canonical selected-case save, and no local case substitution.",
);
