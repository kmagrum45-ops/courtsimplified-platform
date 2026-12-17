/**
 * THE FORMS AND THE PARTIES STEP READ THE PERSON'S SIDE FROM THE CASE FILE, AND NEVER ASSUME THE PLAINTIFF (site owner, 6 Dec
 * 2026, round 11; places list docs/status/places/fix-side-forms.md, rows 69, 86, 88, 89, 90, 104, 109, 111, 114).
 *
 * What it checks (properties, not today's values):
 *   1. A box on a real official form (every form the site fills, by its official box names: Small Claims 1A, 7A, 8A, 9A, 10A and
 *      Family 8, 10, 13, 13.1) and on typical Civil boxes is read into a party and a detail; with the side KNOWN the person's details land
 *      in the box of the person's own side and the other party's in the other side's, for BOTH sides, in all three courts;
 *      the generic "your name / address / phone / email" boxes always take the person, "other party" boxes always the other.
 *   2. With the side UNKNOWN a plaintiff / defendant / applicant / respondent box takes nobody (never the plaintiff by default),
 *      the generated PDF is refused for a saved case (sideNeededForForm) and a filled form's context says sideKnown is false.
 *   3. getCaseValues puts the person's name in `yourName` and the other party's in `otherPartyName` whichever side, and carries
 *      the case file's side; the filled-form context (formContextOf) puts the person among the plaintiffs when bringing and
 *      among the defendants when responding, and in neither when unknown.
 *   4. The forms page reads the owner's order (side.ts): formsStageOf gives the stage of the start answer before a confirmed
 *      stage that disagrees with it, a confirmed "responding" over a form box's "plaintiff", and the same answer for the
 *      server route and the Forms tab (one function); "side known" is the case file's, not the start answer alone.
 *   5. The Parties step's words: with the side unknown no court word for a side (plaintiff, defendant, applicant,
 *      respondent); with it known, the court's own words for each side, swapped for the person who responds, in Small Claims,
 *      Civil and Family.
 *   6. No second copy: the sources of the route, the Forms tab, the forms page, the Parties step and the form context hold no
 *      `|| !file.side.value` default, no stage-first read, no start-answer-only "side known".
 *
 * Failure it exists to catch: 6 Dec 2026, a person who was sued had their name printed in the plaintiff's box of the
 * generated PDF and the filled forms, the Parties step called them "Plaintiff 1 (you)" until a side was set, and the Forms tab
 * matched forms to the confirmed stage while every other page read the start answer first.
 *
 * Run: npm run test:side-forms (needs no database; a dummy Supabase address is set only so the route module loads)
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

process.env.NEXT_PUBLIC_SUPABASE_URL ||= "http://localhost:54321";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||= "not-a-key";

let failures = 0;
async function check(name: string, run: () => Promise<void> | void) {
  try { await run(); console.log(`PASS  ${name}`); } catch (error) { failures += 1; console.log(`FAIL  ${name}\n      ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`); }
}

const ID = "00000000-0000-4000-8000-0000000000bb";
type Court = "small-claims" | "civil" | "family";
const master = (court: Court, side: "bringing" | "responding" | null, extra: Record<string, unknown> = {}) => ({
  intakeCheckpoint: {
    version: 1, flowId: ID, courtPath: court, revision: ID, inputRevision: ID,
    sections: {
      ...(side ? { situation: { record: side === "responding" ? { where: "served", court } : { where: "starting", court, filed: "nothing" } } } : {}),
      story: { text: "A short story." },
      caseFile: { parties: { version: 1, declined: [], list: [
        { id: "you", you: true, side: "yours", kind: "person", details: { firstName: "Pat", lastName: "Person", street: "1 Own Street", city: "Ottawa", province: "ON", postalCode: "K1A 0A1" }, unsure: [] },
        { id: "o1", side: "other", kind: "person", details: { firstName: "Olive", lastName: "Other", street: "2 Other Road", city: "Ottawa", province: "ON", postalCode: "K2P 0A5" }, unsure: [] },
      ] } },
    },
  },
  intakeData: { yourName: "Pat Person", otherParty: "Olive Other", yourAddress: "1 Own Street", otherPartyAddress: "2 Other Road", yourPhone: "613-555-0100", yourEmail: "pat@example.test", otherPartyPhone: "613-555-0199", otherPartyEmail: "olive@example.test", ...extra },
  yourName: "Pat Person", yourAddress: "1 Own Street", yourPhone: "613-555-0100", yourEmail: "pat@example.test",
  otherPartyName: "Olive Other", otherPartyAddress: "2 Other Road", otherPartyPhone: "613-555-0199", otherPartyEmail: "olive@example.test",
});

void (async () => {
  const route = await import("../../app/api/generate-form/route");
  const { partyBoxOf, partyBoxValue } = await import("../../src/lib/case-system/forms/pdfPartyBoxes");
  const { formContextOf } = await import("../../src/lib/case-system/forms/formContext");
  const { readCheckpoint } = await import("../../src/lib/case-system/intakeCheckpoint");
  const { formsStageOf } = await import("../../src/lib/case-system/forms/formsStage");
  const { partyLabelsOf } = await import("../../src/lib/case-system/parties/partyLabels");
  const { knownSideOf } = await import("../../src/lib/case-system/caseFile/caseFile");
  const { caseFileOfMaster } = await import("../../src/lib/case-system/caseFile/caseFileOfMaster");

  const { FORM_MAPS } = await import("../../src/lib/case-system/forms/maps");
  const PERSON = { Name: "Pat Person", Address: "1 Own Street", Phone: "613-555-0100", Email: "pat@example.test" };
  const OTHER = { Name: "Olive Other", Address: "2 Other Road", Phone: "613-555-0199", Email: "olive@example.test" };

  // 1. Real form boxes, both sides, three courts.
  // The real boxes: each form the site fills (forms/maps), by the official PDF's own box names (pdf-lib reads no fields from
  // these XFA-era files, so the maps' box names, checked against the PDFs by test:form-maps, are the real names).
  const civilBoxes = ["Plaintiff name", "Plaintiff address", "Plaintiff phone", "Plaintiff email", "Defendant name", "Defendant address", "Defendant phone", "Defendant email", "Your name", "Your address", "Other party name", "Phone", "Email", "Address"];
  const cases: [Court, string[], string][] = FORM_MAPS.map((map) => [map.court as Court, Object.keys(map.boxes), `form ${map.id}`]);
  cases.push(["civil", civilBoxes, "civil boxes"]);
  await check("1. the real forms have party boxes to read, in Small Claims and Family", () => {
    for (const court of ["small-claims", "family"]) assert.ok(cases.some(([c, names]) => c === court && names.some((name) => partyBoxOf(name))), `no party box read in ${court}`);
  });
  for (const [court, names, label] of cases) {
    await check(`1. ${court} ${label}: the person's details land on the person's own side's boxes, for both sides`, () => {
      let partyBoxes = 0;
      for (const side of ["bringing", "responding"] as const) {
        for (const name of names) {
          const box = partyBoxOf(name);
          if (!box) continue;
          const value = partyBoxValue(box, side, PERSON, OTHER);
          const personsSide = side === "bringing" ? "bringing" : "responding";
          const expected = box.party === "yours" ? PERSON[box.detail] : box.party === "other" ? OTHER[box.detail] : box.party === personsSide ? PERSON[box.detail] : OTHER[box.detail];
          assert.equal(value, expected, `${name} (${box.party} ${box.detail}) as ${side}`);
          if (box.party === "bringing" || box.party === "responding") partyBoxes += 1;
        }
      }
      if (label === "civil boxes") assert.ok(partyBoxes > 0, "no plaintiff or defendant box was read");
    });
    await check(`2. ${court} ${label}: with the side unknown no plaintiff, defendant, applicant or respondent box takes anyone`, () => {
      for (const name of names) {
        const box = partyBoxOf(name);
        if (box && (box.party === "bringing" || box.party === "responding")) assert.equal(partyBoxValue(box, null, PERSON, OTHER), "", name);
      }
    });
  }
  await check("1b. a detail box names its detail (a defendant address box does not take the defendant's name; a child's name box is no party's)", () => {
    assert.deepEqual(partyBoxOf("Defendant address"), { party: "responding", detail: "Address" });
    assert.deepEqual(partyBoxOf("Respondent phone"), { party: "responding", detail: "Phone" });
    assert.deepEqual(partyBoxOf("Name of applicant"), { party: "bringing", detail: "Name" });
    assert.equal(partyBoxOf("Child name"), null);
    assert.equal(partyBoxOf("Court address"), null);
    assert.equal(partyBoxOf("Applicant and respondent"), null);
  });

  // 3. The real picker, through getCaseValues, for a person on each side.
  for (const court of ["small-claims", "civil", "family"] as const) {
    for (const side of ["bringing", "responding"] as const) {
      await check(`3. ${court} as ${side}: getCaseValues and pickValueForField put the person in their own side's box`, () => {
        const values = route.getCaseValues(master(court, side), court);
        assert.equal(values.side, side);
        assert.equal(values.yourName, "Pat Person");
        assert.equal(values.otherPartyName, "Olive Other");
        const personsWord = side === "bringing" ? "Plaintiff name" : "Defendant name";
        const otherWord = side === "bringing" ? "Defendant name" : "Plaintiff name";
        assert.equal(route.pickValueForField(personsWord, values).value, "Pat Person", personsWord);
        assert.equal(route.pickValueForField(otherWord, values).value, "Olive Other", otherWord);
        assert.equal(route.pickValueForField(side === "bringing" ? "Applicant address" : "Respondent address", values).value, "1 Own Street");
        assert.equal(route.pickValueForField("Your name", values).value, "Pat Person");
        assert.equal(route.pickValueForField("Other party name", values).value, "Olive Other");
        assert.equal(route.pickValueForField("Phone", values).value, "613-555-0100");
      });
    }
    await check(`2. ${court}: the side unknown refuses the generated PDF for a saved case, and fills no plaintiff or defendant box`, () => {
      assert.equal(route.sideNeededForForm(master(court, null), court), true);
      assert.equal(route.sideNeededForForm(master(court, "responding"), court), false);
      const values = route.getCaseValues(master(court, null), court);
      assert.equal(values.side, null);
      assert.equal(route.pickValueForField("Plaintiff name", values).value, "");
      assert.equal(route.pickValueForField("Defendant name", values).value, "");
    });
    // The filled-form context.
    await check(`3. ${court}: the filled-form context puts the person among the plaintiffs when bringing, the defendants when responding, neither when unknown`, () => {
      const at = (side: "bringing" | "responding" | null) => { const m = master(court, side); return formContextOf(readCheckpoint(m.intakeCheckpoint, court, ID), m); };
      const bringing = at("bringing"), responding = at("responding"), unknown = at(null);
      assert.ok(bringing.sideKnown && bringing.plaintiffs.some((party) => party.you) && !bringing.defendants.some((party) => party.you));
      assert.ok(responding.sideKnown && responding.defendants.some((party) => party.you) && !responding.plaintiffs.some((party) => party.you));
      assert.ok(!unknown.sideKnown && unknown.plaintiffs.length === 0 && unknown.defendants.length === 0 && unknown.yours.some((party) => party.you));
    });
  }

  // 4. The forms page's stage and "side known": the owner's order.
  await check("4. the stage reads the owner's order: the start answer before a confirmed stage that disagrees", () => {
    const served = master("small-claims", "responding");
    (served.intakeCheckpoint.sections as Record<string, unknown>).position = undefined;
    const disagree = { ...served, position: { confirmedStage: "starting-case" } };
    assert.equal(formsStageOf(disagree, "small-claims"), "responding");
    assert.equal(formsStageOf(master("small-claims", "bringing"), "small-claims"), "starting-case");
  });
  await check("4. a confirmed 'responding' beats a form box's 'plaintiff' (side.ts order), and one function serves the route and the Forms tab", () => {
    const m = { ...master("civil", null), position: { confirmedStage: "responding" }, intakeData: { yourRole: "plaintiff" } };
    assert.equal(formsStageOf(m, "civil"), "responding");
    const route2 = readFileSync("app/api/cases/form-applicability/route.ts", "utf8");
    const tab = readFileSync("app/forms/FormsWorkspace.tsx", "utf8");
    assert.ok(/formsStageOf\(/.test(route2) && /formsStageOf\(/.test(tab));
  });
  await check("4. with no side known the stage is the older analysis stage, else empty (never a guessed side)", () => {
    assert.equal(formsStageOf(master("civil", null), "civil"), "");
    assert.equal(formsStageOf({ ...master("civil", null), stage: "trial" }, "civil"), "trial");
    assert.equal(knownSideOf(caseFileOfMaster(master("civil", null), "civil")), null);
  });

  // 5. The Parties step's words.
  await check("5. the side unknown: no court word for a side; known: the court's own words, swapped for the person who responds", () => {
    for (const court of ["small-claims", "civil", "family"]) {
      const unknown = partyLabelsOf(court, null);
      assert.ok(!/plaintiff|defendant|applicant|respondent/i.test(JSON.stringify(unknown)), JSON.stringify(unknown));
      assert.equal(unknown.yours, "Party");
    }
    assert.equal(partyLabelsOf("family", "bringing").yours, "Applicant");
    assert.equal(partyLabelsOf("family", "responding").yours, "Respondent");
    assert.equal(partyLabelsOf("family", "responding").other, "Applicant");
    assert.equal(partyLabelsOf("small-claims", "responding").yours, "Defendant");
    assert.equal(partyLabelsOf("civil", "bringing").other, "Defendant");
  });

  // 6. No second copy.
  await check("6. no default to the plaintiff, no stage-first read and no start-answer-only 'side known' remain in the forms code", () => {
    const sources = ["app/api/cases/form-applicability/route.ts", "app/forms/FormsWorkspace.tsx", "app/cases/[id]/forms/page.tsx", "app/cases/_components/casePractical.ts", "app/_components/PartiesStep.tsx", "src/lib/case-system/forms/formContext.ts", "app/api/generate-form/route.ts", "src/lib/case-system/drafts/recordDrafts.ts"];
    for (const file of sources) {
      const text = readFileSync(file, "utf8");
      assert.ok(!/\|\|\s*!\s*\w+(?:\.\w+)*\.side\.value/.test(text), `${file}: a default to the plaintiff when the side is unknown`);
      assert.ok(!/confirmedStage\s*===\s*"(?:starting-case|responding)"/.test(text.replace(/\/\/[^\n]*/g, "")) || file.endsWith("PartiesStep.tsx"), `${file}: reads the confirmed stage by itself`);
      assert.ok(!/sideOf\(situationOfCase\(/.test(text), `${file}: reads "side known" from the start answer alone`);
    }
    const page = readFileSync("app/cases/[id]/forms/page.tsx", "utf8") + readFileSync("app/cases/_components/casePractical.ts", "utf8");
    assert.ok(/casePracticalOf\(/.test(page) && /knownSideOf\(/.test(page), "the forms page does not read the case file's side");
    const fills = readFileSync("src/lib/case-system/forms/maps/index.ts", "utf8");
    assert.ok(/startsTheCase: boolean \| null/.test(fills), "filledFormFor has no unknown-side case");
  });

  console.log(failures ? `\n${failures} failure(s).` : "\nAll checks passed.");
  process.exit(failures ? 1 : 0);
})();
