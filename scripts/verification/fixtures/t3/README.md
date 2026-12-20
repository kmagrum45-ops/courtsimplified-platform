# T3 documents: Priya v. Brightline (BIG TEST 1)

The nine documents of story T3 (TEST Priya Natarajan v. TEST Brightline Renovations Inc., a basement renovation in Ottawa),
made by `make_t3_docs.py` from the site owner's script of 20 Dec 2026. Every name, address, phone number and email in them
is a test value marked TEST or `.example`. Never delete these fixtures: the T3 evidence live runs upload all nine.

Rebuild (needs Python 3 with `reportlab` and `pillow`):

    python scripts/verification/fixtures/t3/make_t3_docs.py scripts/verification/fixtures/t3

It prints `done` and the nine file names.

| File | What it is | Its dates (the owner's expected reading, Part 2 item 1) |
|---|---|---|
| Brightline contract.pdf | Renovation agreement, $32,000 incl. HST | March 3, 2026; start March 16; finish May 29, 2026 |
| Bank statement Mar-Apr.pdf | Chequing statement | payments March 3 ($10,000) and April 14 ($12,000), 2026 (not March 1) |
| Texts with Derek.pdf | Text messages with Derek Holloway | May 20 to June 12, 2026 |
| Basement photos.pdf | Photo log | June 15, 2026 |
| IMG_20260615_101422.jpg | Photo: drywall crack, date stamp | June 15, 2026 |
| IMG_20260615_102031.jpg | Photo: bathroom with no shower, date stamp | June 15, 2026 |
| Brightline email June.pdf | Email from Derek Holloway | June 18, 2026 (quotes a June 15 message) |
| Demand letter and Canada Post receipt.pdf | Demand letter by registered mail, tracking RN 123 456 789 CA | July 2, 2026; delivered July 6, 2026; asks by July 17, 2026 |
| Ridgeback estimate.pdf | Inspection notes and estimate, $19,700 | estimate July 25, 2026; site visit July 22, 2026 |

Expected exhibit order (Part 2 item 2): 1 contract, 2 bank statement, 3 texts, 4 to 6 photos, 7 email, 8 demand letter,
9 estimate.
