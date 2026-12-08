/**
 * WHOSE STEP A STEP IS: the one place that reads a stage-map step id for the side it belongs to (side finish 2, 7 Dec 2026;
 * places list docs/status/places/fix-side-finish-2.md, rows 52, 53, 55).
 *
 * The stage map names each step for the side that takes it ("defendant:served-defence-period-running",
 * "family:respondent:...", "plaintiff:served-with-defendants-claim"). Three places each carried their own test of the id
 * (the answer panel's `receivesPapersStep`, the next-step content's `respondingStep`, and a `/^defendant:/` patch in the
 * court-office list), which agreed only by luck. This is the one test; they all call it.
 *
 * It does not read the PERSON's side (that is side.ts); it reads the step's. A step that is "either side" (":both:") has no side
 * of its own: the person's side, from side.ts, decides it, passed in as `responding`.
 *
 * Pure. No import: it is read by the stage map's content and by pages alike.
 */

/** A step whose id says the person on it answers papers served on them (a defendant, a respondent, someone served with something). */
export function stepIdAnswersPapers(stageId: string): boolean {
  return /(?:^|:)defendant:|:respondent:|served-with|responding-to/.test(stageId);
}

/** `responding` is the person's side from the owner (side.ts): it settles a step that is for either side. */
export function stepIsAnsweringPapers(stageId: string, responding = false): boolean {
  return (responding && /:both:/.test(stageId)) || stepIdAnswersPapers(stageId);
}

/** A step on which the person answers papers, for the person on it (`responding`, from the owner) or by the step's own id. */
export function stepIsRespondingStep(stageId: string, responding: boolean): boolean {
  return responding || stepIdAnswersPapers(stageId);
}
