"use client";

/**
 * THE ONE PROVINCE PICKER (site owner's fix list of 22 Dec 2026, item 7: "one picker, one stored value"; places list
 * docs/status/places/fix-one-province.md). Every box that asks for a party's or a person's province is this one: the
 * Parties step (PartiesStep.tsx, the province and the representative's), a witness or expert (CasePeople.tsx), and the
 * someone else of a claim of your own (OwnClaimPartyBoxes.tsx). It lists the 13 provinces and territories by name and
 * gives the code (parties/province.ts, the one owner); "Outside Canada" opens a box for the place as written.
 *
 * `value` is what the box holds now (a code, or a place outside Canada); `onValue` is each choice or keystroke; `onDone`
 * is each screen's save, run when the box is left, after the click that took the focus (afterPointer, here). npm run test:one-province.
 */
import { useState } from "react";
import { afterPointer } from "./afterPointer";
import { PROVINCES, provinceCode } from "../../src/lib/case-system/parties/province";
import { PROVINCE_PICKER } from "../../src/lib/case-system/copy/flowCopy";

const OUTSIDE = "outside-canada";

export function ProvincePicker({ value, onValue, onDone, testId, label, className, autoFocus }: {
  value: string;
  onValue: (value: string) => void;
  onDone: () => void;
  testId: string;
  label: string;
  className: string;
  autoFocus?: boolean;
}) {
  const code = provinceCode(value);
  const listed = PROVINCES.some((province) => province.code === code);
  const [outside, setOutside] = useState(Boolean(value.trim()) && !listed);
  return (
    <>
      <select data-testid={testId} aria-label={label} className={className} autoFocus={autoFocus}
        value={outside ? OUTSIDE : listed ? code : ""}
        onChange={(event) => {
          const chosen = event.target.value;
          if (chosen === OUTSIDE) { setOutside(true); onValue(listed ? "" : value); return; }
          setOutside(false);
          onValue(chosen);
        }}
        // Left for the box that "Outside Canada" opens: that box saves when it is left.
        onBlur={() => afterPointer(() => { if (!outside) onDone(); })}>
        <option value="">{PROVINCE_PICKER.choose}</option>
        {PROVINCES.map((province) => <option key={province.code} value={province.code}>{province.name}</option>)}
        <option value={OUTSIDE}>{PROVINCE_PICKER.outside}</option>
      </select>
      {outside ? (
        <input type="text" data-testid={`${testId}-outside`} aria-label={PROVINCE_PICKER.outsideLabel(label)} className={className} autoFocus
          value={listed ? "" : value} onChange={(event) => onValue(event.target.value)} onBlur={() => afterPointer(onDone)}
          onKeyDown={(event) => { if (event.key === "Enter") (event.target as HTMLInputElement).blur(); }} />
      ) : null}
    </>
  );
}
