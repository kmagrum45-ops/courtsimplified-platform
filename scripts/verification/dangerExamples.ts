/**
 * The sentences the danger screens are held to, in one place (data only; no checks run
 * on import). verifyChrome29octSafety.ts holds DANGER_WORDS (the case file's Safety line)
 * to MUST_FLAG / MUST_NOT_FLAG.
 */
export const MUST_FLAG = [
  "he hit me",
  "I'm afraid of him",
  "He threatened me last week.",
  "He said he would kill me.",
  "He never hit me until last month, and now he does when he drinks.",
  "There was no violence before, but he hit me on Sunday.",
  "I'm scared he'll take the kids and not come back.",
  "He is not violent with the kids but he hits me.",
  "I don't feel safe at home.",
  "I'm not safe with him.",
  "He follows me to work.",
  // Owner, 29 Oct: a threat with a denial in the same sentence is still a threat. When unsure, flagged.
  "he threatens me but no violence yet",
];
export const MUST_NOT_FLAG = [
  "No violence. He's a good dad just unreliable.",
  "He never hit me.",
  "There has never been any violence.",
  "He's not violent, just late with payments.",
  "I'm not afraid of him, I just want a schedule.",
  "No threats, no abuse, he's just disorganized.",
  "There is no abuse in our relationship.",
  "The bakery invoice for the wedding cake is still unpaid.",
];
