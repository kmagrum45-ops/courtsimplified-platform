/**
 * THE SIX DOCUMENTS OF STORY T5 (TEST Sophie Tremblay v. TEST Rideau Auto Care Inc.): site owner's fix list of 22 Dec 2026,
 * "T5 gets six, built by a script like T3's, values exactly from T5's story". Every name, address, phone number, email, date
 * and amount below is the story's own (docs/acceptance/small-claims-journeys.md, story T5). Where the story gives no value
 * (the tow company's, the rental company's and the dealer's addresses, the invoice's price for each extra item, a tracking
 * number), the document leaves it out rather than inventing one. Written with pdf-lib (already a dependency), so it runs
 * with the repository's own tools; T3's are made by a Python script (fixtures/t3/make_t3_docs.py).
 *
 * Rebuild: npx tsx scripts/verification/fixtures/t5/makeT5Docs.ts scripts/verification/fixtures/t5
 */
import fs from "node:fs";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

type Part = { heading: string } | { text: string } | { rows: [string, string][] };

const SHOP = ["TEST Rideau Auto Care Inc., carrying on business as Rideau Auto Care", "1450 TEST Carling Avenue, Ottawa, Ontario K1Z 7L9 | 613-555-0193 | service@rideauauto-test.example"];
const CUSTOMER = "TEST Sophie Tremblay, 85 TEST Holland Avenue, Apartment 304, Ottawa, Ontario K1Y 0Y3, 613-555-0148, sophie.tremblay@test-mail.example";

const DOCS: { file: string; parts: Part[] }[] = [
  // 1. The written estimate, Monday, September 14, 2026: $680 including HST, front and rear brakes.
  { file: "Rideau Auto Care estimate.pdf", parts: [
    { heading: "Rideau Auto Care" }, { text: SHOP[0] }, { text: SHOP[1] },
    { heading: "WRITTEN ESTIMATE" },
    { text: "Date: Monday, September 14, 2026" }, { text: `Customer: ${CUSTOMER}` }, { text: "Vehicle: 2019 Honda Civic" },
    { rows: [["Front and rear brakes", "$680.00 including HST"], ["Total estimate", "$680.00 including HST"]] },
    { text: "Prepared by: TEST Kevin O'Brien, Service Manager" },
  ] },
  // 2. The invoice, Wednesday, September 16, 2026: $2,140 including HST, paid by credit card that day.
  { file: "Rideau Auto Care invoice.pdf", parts: [
    { heading: "Rideau Auto Care" }, { text: SHOP[0] }, { text: SHOP[1] },
    { heading: "INVOICE" },
    { text: "Date: Wednesday, September 16, 2026" }, { text: `Customer: ${CUSTOMER}` }, { text: "Vehicle: 2019 Honda Civic" },
    { rows: [["Front and rear brakes", "$680.00"], ["Oil change; battery replacement; fuel system cleaning", "$1,460.00"], ["Total, including HST", "$2,140.00"]] },
    { text: "Paid: $2,140.00 by credit card, Wednesday, September 16, 2026." },
  ] },
  // 3. The tow receipt, Wednesday, September 30, 2026: $165, paid that day.
  { file: "Capital Towing receipt.pdf", parts: [
    { heading: "TEST Capital Towing" }, { heading: "RECEIPT" },
    { text: "Date: Wednesday, September 30, 2026" }, { text: "Customer: TEST Sophie Tremblay" }, { text: "Vehicle: 2019 Honda Civic" },
    { rows: [["Tow from Highway 417 to TEST Barrhaven Honda", "$165.00"], ["Paid", "$165.00"]] },
  ] },
  // 4. The rental receipt, October 1 to October 14, 2026: $420 in total.
  { file: "Ottawa Car Rentals receipt.pdf", parts: [
    { heading: "TEST Ottawa Car Rentals" }, { heading: "RENTAL RECEIPT" },
    { text: "Renter: TEST Sophie Tremblay" }, { text: "Rental period: October 1, 2026 to October 14, 2026" },
    { rows: [["Car rental, October 1 to October 14, 2026", "$420.00"], ["Total", "$420.00"]] },
  ] },
  // 5. The dealer's written diagnosis (October 6, 2026, signed by TEST Priya Shah; quote $6,850) and its invoice (October 14).
  { file: "Barrhaven Honda diagnosis and invoice.pdf", parts: [
    { heading: "TEST Barrhaven Honda" }, { heading: "WRITTEN DIAGNOSIS" },
    { text: "Date: Tuesday, October 6, 2026" }, { text: "Customer: TEST Sophie Tremblay" }, { text: "Vehicle: 2019 Honda Civic" },
    { text: "Finding: The oil drain plug was left loose after the oil change on September 16, 2026. All the oil leaked out, and the engine was destroyed." },
    { text: "Quote: Replace the engine: $6,850.00 including HST." },
    { text: "Signed: P. Shah, TEST Priya Shah, Technician" },
    { heading: "INVOICE" },
    { text: "Date: October 14, 2026" }, { text: "Customer: TEST Sophie Tremblay" }, { text: "Vehicle: 2019 Honda Civic" },
    { rows: [["Engine replacement", "$6,850.00 including HST"], ["Paid, October 14, 2026", "$6,850.00"]] },
  ] },
  // 6. The demand letter (October 20, 2026, by email and registered mail, $8,895 by November 6, 2026) with Canada Post's
  //    delivery (Friday, October 23, 2026).
  { file: "Demand letter and Canada Post delivery.pdf", parts: [
    { text: "TEST Sophie Tremblay" }, { text: "85 TEST Holland Avenue, Apartment 304, Ottawa, Ontario K1Y 0Y3" }, { text: "613-555-0148 | sophie.tremblay@test-mail.example" },
    { text: "Tuesday, October 20, 2026" },
    { text: "Sent by email to service@rideauauto-test.example and by registered mail" },
    { text: "TEST Rideau Auto Care Inc., 1450 TEST Carling Avenue, Ottawa, Ontario K1Z 7L9. Attention: TEST Kevin O'Brien, Service Manager" },
    { heading: "Re: My 2019 Honda Civic: demand for payment of $8,895" },
    { text: "On September 14, 2026, you gave me a written estimate of $680 including HST for front and rear brakes. I did not agree to any other work. On September 16, 2026, you charged me $2,140 including HST, and I paid under protest." },
    { text: "On September 30, 2026, the engine seized. TEST Barrhaven Honda's written diagnosis of October 6, 2026 says the oil drain plug was left loose after the oil change on September 16 and the engine was destroyed." },
    { rows: [["Work I never agreed to ($2,140 minus the $680 estimate)", "$1,460"], ["Replacement engine", "$6,850"], ["Tow", "$165"], ["Rental car", "$420"], ["Total", "$8,895"]] },
    { text: "Please pay me $8,895 by November 6, 2026." },
    { text: "TEST Sophie Tremblay" },
    { heading: "Canada Post: delivery" },
    { text: "Registered mail to TEST Rideau Auto Care Inc., 1450 TEST Carling Avenue, Ottawa, Ontario K1Z 7L9" },
    { text: "Delivered: Friday, October 23, 2026" },
  ] },
];

const MARGIN = 60;
const WIDTH = 612;
const HEIGHT = 792;

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

async function build(parts: Part[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page: PDFPage = doc.addPage([WIDTH, HEIGHT]);
  let y = HEIGHT - MARGIN;
  const room = (needed: number) => { if (y - needed < MARGIN) { page = doc.addPage([WIDTH, HEIGHT]); y = HEIGHT - MARGIN; } };
  const write = (text: string, font: PDFFont, size: number, x = MARGIN, width = WIDTH - 2 * MARGIN) => {
    for (const line of wrap(text, font, size, width)) { room(size + 4); page.drawText(line, { x, y: y - size, size, font, color: rgb(0, 0, 0) }); y -= size + 4; }
  };
  for (const part of parts) {
    if ("heading" in part) { y -= 6; write(part.heading, bold, 13); y -= 2; }
    else if ("text" in part) { write(part.text, regular, 10); y -= 4; }
    else {
      for (const [label, amount] of part.rows) {
        room(18);
        page.drawRectangle({ x: MARGIN, y: y - 16, width: WIDTH - 2 * MARGIN, height: 16, borderColor: rgb(0.6, 0.6, 0.6), borderWidth: 0.5 });
        page.drawText(label, { x: MARGIN + 4, y: y - 12, size: 9, font: regular });
        page.drawText(amount, { x: WIDTH - MARGIN - 4 - regular.widthOfTextAtSize(amount, 9), y: y - 12, size: 9, font: regular });
        y -= 16;
      }
      y -= 8;
    }
  }
  return doc.save();
}

async function main() {
  const out = process.argv[2];
  if (!out) throw new Error("Give the folder to write to.");
  fs.mkdirSync(out, { recursive: true });
  for (const { file, parts } of DOCS) fs.writeFileSync(path.join(out, file), await build(parts));
  console.log("done");
  for (const { file } of DOCS) console.log(file);
}

void main();
