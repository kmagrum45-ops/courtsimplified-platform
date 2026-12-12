/**
 * Every form the site fills, each with its one map (formMap.ts). Add a form here when its map is written; test:form-maps
 * checks each one against its official PDF, and fails on an official PDF saved under docs/sources/forms/ with no map.
 */
import type { FormMapDefinition } from "../formMap";
import { FORM_1A } from "./form1A";
import { FORM_1B } from "./form1B";
import { FORM_1C } from "./form1C";
import { FORM_7A } from "./form7A";
import { FORM_8A } from "./form8A";
import { FORM_9A } from "./form9A";
import { FORM_9B } from "./form9B";
import { FORM_10A } from "./form10A";
import { FORM_11A } from "./form11A";
import { FORM_11B } from "./form11B";
import { FORM_11_2A } from "./form11_2A";
import { FORM_11_3A } from "./form11_3A";
import { FORM_13A } from "./form13A";
import { FORM_14A } from "./form14A";
import { FORM_14B } from "./form14B";
import { FORM_14C } from "./form14C";
import { FORM_14D } from "./form14D";
import { FORM_15A } from "./form15A";
import { FORM_15B } from "./form15B";
import { FORM_18A } from "./form18A";
import { FORM_20C } from "./form20C";
import { FORM_20D } from "./form20D";
import { FORM_20E } from "./form20E";
import { FORM_20P } from "./form20P";
import { FORM_20H } from "./form20H";
import { FORM_20I } from "./form20I";
import { FORM_20L } from "./form20L";
import { FORM_20M } from "./form20M";
import { FORM_20R } from "./form20R";
import { FAMILY_FORM_8 } from "./familyForm8";
import { FAMILY_FORM_10 } from "./familyForm10";
import { FAMILY_FORM_13 } from "./familyForm13";
import { FAMILY_FORM_13_1 } from "./familyForm13_1";
import { FAMILY_FORM_8A } from "./familyForm8A";
import { FAMILY_FORM_10A } from "./familyForm10A";
import { FAMILY_FORM_12 } from "./familyForm12";
import { FAMILY_FORM_14A } from "./familyForm14A";
import { FAMILY_FORM_14C } from "./familyForm14C";
import { FAMILY_FORM_35_1 } from "./familyForm35_1";
import { FAMILY_FORM_6 } from "./familyForm6";
import { FAMILY_FORM_13A } from "./familyForm13A";
import { FAMILY_FORM_15 } from "./familyForm15";
import { FAMILY_FORM_14 } from "./familyForm14";
import { FAMILY_FORM_15B } from "./familyForm15B";
import { FAMILY_FORM_15C } from "./familyForm15C";
import { FAMILY_FORM_17 } from "./familyForm17";
import { FAMILY_FORM_17A } from "./familyForm17A";
import { FAMILY_FORM_17C } from "./familyForm17C";
import { FAMILY_FORM_17E } from "./familyForm17E";
import { FAMILY_FORM_17F } from "./familyForm17F";
import { FAMILY_FORM_13B } from "./familyForm13B";
import { FAMILY_FORM_22A } from "./familyForm22A";
import { FAMILY_FORM_23 } from "./familyForm23";
import { FAMILY_FORM_23C } from "./familyForm23C";
import { FAMILY_FORM_29E } from "./familyForm29E";
import { FAMILY_FORM_30B } from "./familyForm30B";
import { FAMILY_FORM_36 } from "./familyForm36";

export const FORM_MAPS: readonly FormMapDefinition[] = [FORM_7A, FORM_1A, FORM_9A, FORM_10A, FORM_8A, FORM_13A, FORM_15A, FORM_15B, FORM_9B, FORM_11A, FORM_11B, FORM_18A, FORM_14A, FORM_14B, FORM_14C, FORM_14D, FORM_1B, FORM_1C, FORM_11_2A, FORM_11_3A, FORM_20C, FORM_20D, FORM_20E, FORM_20P, FORM_20H, FORM_20I, FORM_20L, FORM_20M, FORM_20R, FAMILY_FORM_8, FAMILY_FORM_10, FAMILY_FORM_13, FAMILY_FORM_13_1, FAMILY_FORM_8A, FAMILY_FORM_10A, FAMILY_FORM_12, FAMILY_FORM_14A, FAMILY_FORM_14C, FAMILY_FORM_35_1, FAMILY_FORM_6, FAMILY_FORM_13A, FAMILY_FORM_15, FAMILY_FORM_14, FAMILY_FORM_15B, FAMILY_FORM_15C, FAMILY_FORM_17, FAMILY_FORM_17A, FAMILY_FORM_17C, FAMILY_FORM_17E, FAMILY_FORM_17F, FAMILY_FORM_13B, FAMILY_FORM_22A, FAMILY_FORM_23, FAMILY_FORM_23C, FAMILY_FORM_29E, FAMILY_FORM_30B, FAMILY_FORM_36];

/** Every box left blank because the case record does not hold its fact yet, by form: the request to the record's owners. */
export function neededFacts(maps: readonly FormMapDefinition[] = FORM_MAPS): { form: string; box: string; fact: string }[] {
  return maps.flatMap((map) => Object.entries(map.boxes).flatMap(([box, entry]) => (entry.kind === "blank" && entry.needsFact ? [{ form: map.id, box, fact: entry.needsFact }] : [])));
}

/** Every box the site has no wording for: the list for the legal review chat. */
export function neededWording(maps: readonly FormMapDefinition[] = FORM_MAPS): { form: string; box: string; why: string }[] {
  return maps.flatMap((map) => Object.entries(map.boxes).flatMap(([box, entry]) => (entry.kind === "blank" && entry.needsWording ? [{ form: map.id, box, why: entry.why }] : [])));
}

/**
 * Which side files each form the site fills: "starts" (the plaintiff or applicant), "responds" (the defendant or
 * respondent), or "either". Form 1A is not offered on its own: it comes with Form 7A, one copy for each three parties
 * after the first on a side (FilledForm7A.tsx). test:filled-form-reachable checks every map is listed here.
 */
export const FILED_BY: Readonly<Record<string, "starts" | "responds" | "either" | "with-7A">> = {
  "small-claims/7A": "starts",
  "small-claims/1A": "with-7A",
  "small-claims/9A": "responds",
  "small-claims/10A": "responds",
  "small-claims/8A": "either",
  "small-claims/13A": "either",
  "small-claims/15A": "either",
  "small-claims/15B": "either",
  "small-claims/9B": "either",
  "small-claims/11A": "starts",
  "small-claims/11B": "starts",
  "small-claims/18A": "either",
  "small-claims/14A": "either",
  "small-claims/14B": "either",
  "small-claims/14C": "either",
  "small-claims/14D": "either",
  "small-claims/1B": "either",
  "small-claims/1C": "either",
  "small-claims/11.2A": "either",
  "small-claims/11.3A": "starts",
  "small-claims/20C": "starts",
  "small-claims/20D": "starts",
  "small-claims/20E": "starts",
  "small-claims/20P": "starts",
  "small-claims/20H": "starts",
  "small-claims/20I": "responds",
  "small-claims/20L": "starts",
  "small-claims/20M": "starts",
  "small-claims/20R": "starts",
  "family/8": "starts",
  "family/10": "responds",
  "family/13": "either",
  "family/13.1": "either",
  "family/8A": "starts",
  "family/10A": "either",
  "family/12": "either",
  "family/14A": "either",
  "family/14C": "either",
  "family/35.1": "either",
  "family/6": "either",
  "family/13A": "either",
  "family/15": "either",
  "family/14": "either",
  "family/15B": "either",
  "family/15C": "either",
  "family/17": "either",
  "family/17A": "either",
  "family/17C": "either",
  "family/17E": "either",
  "family/17F": "either",
  "family/13B": "either",
  "family/22A": "either",
  "family/23": "either",
  "family/23C": "starts",
  "family/29E": "either",
  "family/30B": "either",
  "family/36": "starts",
};

/**
 * The form the site fills for this court and form number, if the person's side files it (null otherwise). `startsTheCase` is
 * null while the person's side is not known: the form is then offered whichever side files it, and its card says the side must
 * be answered first (FilledForm.tsx SideNeeded); nobody is taken to be the plaintiff (round 11, rows 88 and 111).
 */
export function filledFormFor(court: string, number: string, startsTheCase: boolean | null): FormMapDefinition | null {
  const map = FORM_MAPS.find((item) => item.court === court && item.number.toLowerCase() === number.trim().replace(/^form\s+/i, "").toLowerCase());
  if (!map) return null;
  const by = FILED_BY[map.id];
  if (by === "either" || (startsTheCase === null && by !== "with-7A")) return map;
  if (by === "starts") return startsTheCase ? map : null;
  if (by === "responds") return startsTheCase ? null : map;
  return null;
}
