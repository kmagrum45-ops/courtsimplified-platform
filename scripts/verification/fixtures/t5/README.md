# T5 documents: Sophie Tremblay v. Rideau Auto Care

The six documents of story T5 (TEST Sophie Tremblay v. TEST Rideau Auto Care Inc., a car repair in Ottawa), made by
`makeT5Docs.ts` for the site owner's fix list of 22 Dec 2026 ("T5 gets six, built by a script like T3's, values exactly from
T5's story"). Every name, address, phone number, email, date and amount is the story's own
(`docs/acceptance/small-claims-journeys.md`, story T5), all marked TEST or `.example`. Where the story gives no value (the
tow company's, the rental company's and the dealer's addresses, the price of each extra item, a tracking number), the
document leaves it out rather than inventing one. Never delete these fixtures: the T5 evidence live runs upload all six.

Rebuild (pdf-lib, already a dependency, so no Python is needed):

    npx tsx scripts/verification/fixtures/t5/makeT5Docs.ts scripts/verification/fixtures/t5

It prints `done` and the six file names.

| File | What it is | Its dates and amounts (from the story) |
|---|---|---|
| Rideau Auto Care estimate.pdf | Written estimate by TEST Kevin O'Brien, front and rear brakes | Monday, September 14, 2026; $680 including HST |
| Rideau Auto Care invoice.pdf | Invoice: brakes plus oil change, battery and fuel system cleaning, paid by credit card | Wednesday, September 16, 2026; $2,140 including HST ($1,460 over the estimate) |
| Capital Towing receipt.pdf | Tow from Highway 417 to TEST Barrhaven Honda, paid that day | Wednesday, September 30, 2026; $165 |
| Ottawa Car Rentals receipt.pdf | Car rental | October 1 to October 14, 2026; $420 in total |
| Barrhaven Honda diagnosis and invoice.pdf | Written diagnosis signed by TEST Priya Shah (loose oil drain plug, engine destroyed), then the engine invoice | diagnosis Tuesday, October 6, 2026; paid October 14, 2026; $6,850 including HST |
| Demand letter and Canada Post delivery.pdf | Demand letter by email and registered mail, with Canada Post's delivery | sent Tuesday, October 20, 2026; asks $8,895 by November 6, 2026; delivered Friday, October 23, 2026 |

Expected exhibit order (oldest first): 1 estimate, 2 invoice, 3 tow receipt, 4 rental receipt, 5 diagnosis and engine
invoice, 6 demand letter.

Not a document here: Kevin O'Brien's email of Monday, October 26, 2026 refusing to pay. The story tells it but does not
say Sophie kept it, so it is left for the person to add.
