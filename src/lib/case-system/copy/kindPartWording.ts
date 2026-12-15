/**
 * A COMBINED KIND'S LIBRARY LINES, IN THE PART THE STORY NAMES (site owner, 14 Dec 2026, round 3.5 wording: W1 to W9
 * approved in the owner's form, built from intake/moreClaimTypes/sc-property-damage-2.ts lines 1328 to 1460).
 *
 * By kind id, then by part number (the same numbering as copy/kindNames.ts KIND_PARTS: 1 is the kind's first part). Each
 * row is a piece of a library line, exactly as the library writes it, and the words that replace that piece when the story
 * names that one part. results/storyFit.ts storyFitWording is the one place that applies it, and only when the story fit
 * names exactly one part: with both parts, neither or no fit, the library line shows unchanged. Display only: nothing in
 * the library is changed or deleted, and the AI is always given the library's own lines.
 */
export type KindPartRow = { readonly library: string; readonly parts: Readonly<Record<number, string>> };

/** Part 1: "Damage by a drone"; part 2: "Damage by a ball or sports equipment" (KIND_PARTS). */
const DRONE = 1;
const BALL = 2;

export const KIND_PART_WORDING: Readonly<Record<string, readonly KindPartRow[]>> = {
  "sc-claim-drone-ball-or-sports-equipment": [
    // 1. The element's name.
    { library: "The person flying or playing did not take reasonable care", parts: { [BALL]: "The person playing did not take reasonable care", [DRONE]: "The person flying the drone did not take reasonable care" } },
    // 2. The element's explanation (the rest of the sentence unchanged).
    { library: "who was flying the drone or playing, where", parts: { [BALL]: "who was playing, where", [DRONE]: "who was flying the drone, where" } },
    // 3. An evidence category.
    { library: "Who was flying or playing", parts: { [BALL]: "Who was playing", [DRONE]: "Who was flying the drone" } },
    // 4. That category's reason.
    { library: "Shows whether balls or drones had come over before.", parts: { [BALL]: "Shows whether balls had come over before.", [DRONE]: "Shows whether drones had come over before." } },
    // 5. The causation element's name.
    { library: "The drone, ball or equipment caused the damage", parts: { [BALL]: "The ball or equipment caused the damage", [DRONE]: "The drone caused the damage" } },
    // 6. An evidence example.
    { library: "The ball or drone parts, kept", parts: { [BALL]: "The ball or equipment, kept", [DRONE]: "The drone parts, kept" } },
    // 7. A consideration's name.
    { library: "A child was flying or playing", parts: { [BALL]: "A child was playing", [DRONE]: "A child was flying the drone" } },
    // 8. The defence topic (the rest of the sentence unchanged).
    { library: "the ball or drone was not theirs", parts: { [BALL]: "the ball or equipment was not theirs", [DRONE]: "the drone was not theirs" } },
    // 9. Who brings it (shown today only on the library pages, which have no story).
    { library: "damaged by a drone, a golf ball, a baseball or other sports equipment.", parts: { [BALL]: "damaged by a golf ball, a baseball or other sports equipment.", [DRONE]: "damaged by a drone." } },
    // 10. An evidence example (site owner, 14 Dec 2026, 3.5 last line): the drone part only; a ball story keeps the library line.
    { library: "Photos of earlier balls or damage", parts: { [DRONE]: "Photos of earlier drones or damage" } },
  ],
};
