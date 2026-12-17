# Places list: fix/name-part-comes-back

## The fact

A part of a name written on its own in the story ("Jordan says sold as is", where the whole name is "Jordan Pell") comes back from the model exactly as written, never as the whole name.

Cause: before any model call, every known name is replaced by a label (privacy/nameLabels.ts `withNameLabels`). Each part of a name got the WHOLE name's label: "Jordan" became "[the other party]", the same label as "Jordan Pell". So the model's reply put back "Jordan Pell" where the story says "Jordan" (`withRealNames`).

Found under E3 (owner's round of 15 Dec 2026) and listed for later. It now blocks E2: T1's reading listed every document, but its quote, put back, read "Jordan Pell says sold as is". The story says "Jordan says", so the check that a quote is the story's own words refused it, and "Evidence you have" fell back to the rules reader's one sentence (live run 49994920613, T1 desktop, `seen.reading`).

Now each part has its own label, the whole name's label with the part's number ("[the other party, part 1]"). Each label comes back as the words it replaced. This applies to every AI route, every court, and both sides: the one labeller is used by all of them.

## Every place

### Stored (0)

Nothing is stored: labels live only for one model call.

### Worked out (2)

- `src/lib/case-system/privacy/nameLabels.ts:83` `withNameLabels`: each part gets its own label (the whole first, longest first).
- `src/lib/case-system/privacy/nameLabels.ts:92` `withRealNames`: each part's label is put back as that part, before the whole name's label.

### Shown (1)

- Every model reply, put back (`src/lib/case-system/openaiClient.ts:214`). That covers the reading's quotes, kept by `checkedStated` only when they are the story's own words, and every page that shows what the AI read: page 1, page 2, the case page and the Case file.

Count: 0 stored, 2 worked out, 1 shown (3).

## Owner

`withNameLabels` and `withRealNames` (privacy/nameLabels.ts), the one labeller.

## How searched

- `grep -rln "withNameLabels\|withRealNames" src app`: openaiClient.ts (:210, :214) and nameLabels.ts. The others (requestNames.ts, modelNameContext.ts, intakeGuidanceGate.ts) only build the label list.
- `grep -rn "\[name \|\[person \|\[the other party"`: no code reads a label in a reply.
