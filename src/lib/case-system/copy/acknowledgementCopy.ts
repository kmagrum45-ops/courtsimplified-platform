/**
 * THE ACKNOWLEDGEMENT'S WORDS, ONCE (site owner, 9 Dec 2026; design chosen 10 Dec 2026).
 *
 * The sentence is the site's own, written here and nowhere else. The AI reading adds at most one short phrase, copied word
 * for word from the person's story ("my kitchen renovation", shown as "your kitchen renovation") and checked by
 * understanding/acknowledgement.ts. With no phrase that passes, the sentence reads "this". The AI writes none of the
 * sentence, so it cannot state law, a deadline, a court, a promise or a verdict (the review of #722 got all five past a
 * word check of a free sentence). Plain words; they state no law.
 */
export const ACKNOWLEDGEMENT_WITH_PHRASE = (phrase: string) => `I’m sorry you’re dealing with ${phrase}. We’ll go through it together, one step at a time.`;
export const ACKNOWLEDGEMENT_PLAIN = ACKNOWLEDGEMENT_WITH_PHRASE("this");
