/**
 * THE SAFETY HALT'S ONE DISPLAY PIECE (site owner, 8 Dec 2026, decisions 1 to 4). Shown when the safety check finds
 * immediate danger -- on page 1, in the Civil and Family intakes -- and, because the case keeps a halt marker
 * (dangerWords.ts caseHalted), first on every later visit: the intake screens (IntakeRecovery.tsx) and every case
 * page (app/cases/[id]/layout.tsx) render this instead of their content. Its words are the fixed message
 * (crisisMessages.ts IMMEDIATE_DANGER_MESSAGE: "If you are in immediate danger, please call 911 ... this intake cannot
 * continue right now ..."), never new wording; nothing beside it moves the person on.
 */
import { IMMEDIATE_DANGER_MESSAGE } from "@/src/lib/content-library/crisisMessages";

export default function SafetyHalt({ message, testId = "safety-halt", page = false }: { message?: string; testId?: string; page?: boolean }) {
  const box = (
    <div data-testid={testId} role="alert" className="mt-5 whitespace-pre-line rounded-2xl border-2 border-[#c2410c] bg-[#fff7ed] p-5 text-[15px] font-semibold leading-7 text-[#7c2d12]">
      {message || IMMEDIATE_DANGER_MESSAGE}
    </div>
  );
  // As a whole page (a return to a halted case): the box alone, centred, nothing else drawn.
  return page ? <main data-testid="safety-halt-page" className="mx-auto max-w-3xl px-6 py-10">{box}</main> : box;
}
