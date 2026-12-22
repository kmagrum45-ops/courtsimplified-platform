/**
 * The exhibit book: a cover page, an index, and the documents behind them.
 *
 * WHAT THIS CATCHES: an index that does not match the pages it indexes.
 *
 * *** THE ONE THING THIS MUST NEVER GET WRONG ***
 *
 * An exhibit book is used by pointing at it. "Exhibit 4, page 2" is said out loud,
 * written in a claim, and relied on by a judge who has the book open. If the index
 * says exhibit 4 starts on page 7 and it starts on page 8, every reference after
 * that point is wrong, and the person who looks least competent is the litigant.
 *
 * So page numbers are not calculated in advance and then hoped for. The book is
 * assembled first, each document's real starting page is recorded AS IT IS ADDED,
 * and the index is written afterwards from those recorded positions. That is why
 * `buildExhibitBook` is one function rather than a builder plus a formatter: the two
 * halves cannot be allowed to disagree, so they are not separable.
 *
 * *** WHAT GOES IN THE INDEX, AND WHAT MAY NOT ***
 *
 * Exhibit label, date, what the document is, and its page. Nothing about weight,
 * relevance, or what any of it shows — CLAUDE.md §3. The index is a finding aid.
 *
 * The description is the USER'S label, or failing that the document's own file name.
 * It is never generated: a description of a document is a statement about evidence,
 * and the user is the one who knows what their document is.
 *
 * *** WHAT CANNOT BE MERGED, AND WHY THAT IS SAID OUT LOUD ***
 *
 * PDFs and images can be placed into the book. A .docx cannot — there is no pure-JS
 * way to render one to a page, and the alternative is a third-party converter, which
 * was refused for the same residency reason as Adobe (DATA_FLOW_INVENTORY §3.6).
 *
 * Those documents still get an exhibit number and an index entry, marked as supplied
 * separately. Leaving them out of the index entirely would be worse: the numbering
 * would skip, and a reader would assume a document was missing rather than printed
 * on its own.
 *
 * NO MODEL IS CALLED HERE.
 */

import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { documentNameOf } from "../case-system/evidence/evidenceRecord";

import { exhibitLabel } from "./exhibitNumbering";
import { formatForCourt, todayInOntario, type DatePrecision } from "../case-system/dates";
import { documentDateWords } from "./documentDate";
import { documentTypeById } from "./documentTypes";
import { printableValues } from "../case-system/forms/printableText";
import { partyLabelsOf } from "../case-system/parties/partyLabels";
export { EXHIBIT_BOOK_WORDS, EXHIBIT_BOOK_INDEX_HEADER, EXHIBIT_BOOK_PAGES_HEADER, exhibitBookPagesHeader, exhibitBookPagesOf } from "./exhibitBookWords";

export type ExhibitBookDocument = {
  id: string;
  exhibitNumber: number;
  exhibitSuffix: string | null;
  /** The user's label. Never generated. */
  userLabel: string | null;
  originalName: string;
  /** The person's description, for the name when there is no label (documentNameOf, A3). */
  notes?: string | null;
  userType: string | null;
  userDate: string | null;
  userDatePrecision?: DatePrecision;
  /** The last day of a range (documentDate.ts). */
  userDateEnd?: string | null;
  /**
   * The document's one name among the case's documents (evidenceRecord.ts documentNamesOf: unique, "Needs a name"), as
   * every other screen shows it. Without it, the document's own name (documentNameOf).
   */
  name?: string;
  mime: string;
  /**
   * The file itself, for a document that can be placed in the book. Omitted for an
   * index-only build — the preview the user sees before committing to a full render.
   */
  bytes?: Uint8Array;
};

export type ExhibitBookCase = {
  /** The case's court, for the cover's heading and the file number's name (exhibitBookHeading). */
  courtPath: string | null;
  /** The court office's city the case holds (caseFile/courtCity.ts courtCityOf), or null: never guessed. */
  courtOffice: string | null;
  courtFileNumber: string | null;
  plaintiff: string | null;
  defendant: string | null;
  /** The court's words for each side (parties.ts sideWordsOf): Family's applicant and respondent. */
  sideWords?: { starts: string; responds: string };
  /** Whose book it is: the person's side, for the title ("EXHIBIT BOOK OF THE PLAINTIFF, <name>"); null when not recorded. */
  side?: "bringing" | "responding" | null;
  /** The person's own name, for the title. */
  yourName?: string | null;
};

export type ExhibitIndexEntry = {
  label: string;
  description: string;
  typeLabel: string | null;
  displayDate: string | null;
  /** The real page in the assembled book, or null where the document is not in it. */
  page: number | null;
  /** Set where the document could not be placed. Shown in the index. */
  suppliedSeparately: string | null;
};

export type ExhibitBook = {
  /** The whole PDF. Cover, index, then the documents. */
  bytes: Uint8Array;
  index: ExhibitIndexEntry[];
  pageCount: number;
  /** Documents that could not be placed, so the UI can say so before printing. */
  separateCount: number;
};

const PAGE_WIDTH = 612; // US Letter, which is what Ontario courts use.
const PAGE_HEIGHT = 792;
const MARGIN = 72;

const MERGEABLE_IMAGES = new Set(["image/jpeg", "image/png"]);

/** The one name of a document (evidenceRecord.ts documentNameOf; A3): the label, the description or the type, never the file name. */
function describe(document: ExhibitBookDocument): string {
  if (document.name) return document.name;
  return documentNameOf({ label: document.userLabel, notes: document.notes, type: document.userType });
}

function reasonCannotPlace(mime: string): string | null {
  if (mime === "application/pdf") return null;
  if (MERGEABLE_IMAGES.has(mime)) return null;

  if (mime === "image/heic" || mime === "image/tiff" || mime === "image/webp") {
    return "Supplied separately — save this image as a JPEG or PNG to include it in the book.";
  }
  if (
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mime === "application/msword" ||
    mime === "application/rtf"
  ) {
    return "Supplied separately — print this document, or save it as a PDF to include it in the book.";
  }
  return "Supplied separately — print this document to include it in the book.";
}

/**
 * The index's date column. A range ("August 10, 2026 to September 10, 2026") is wider than the room before the page
 * number, so it wraps within INDEX_DATE_MAX_WIDTH; a row is 26pt tall, room for two lines of 9pt. verifyWorkspaceDates
 * checks the column ends before the page number and that every date the index can show fits in two lines.
 */
export const INDEX_DATE_X = PAGE_WIDTH - MARGIN - 150;
export const INDEX_PAGE_NUMBER_X = PAGE_WIDTH - MARGIN - 30;
export const INDEX_DATE_MAX_WIDTH = 110;
export const INDEX_DATE_SIZE = 9;
export const INDEX_DATE_MAX_LINES = 2;

/** Splits text into lines no wider than maxWidth (a single word wider than that stays whole on its own line). */
export function wrapLines(text: string, measure: (line: string) => number, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line.length === 0 ? word : `${line} ${word}`;
    if (line.length > 0 && measure(candidate) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line.length > 0) lines.push(line);
  return lines;
}

/** Draws wrapped text and returns the y position after it. */
function drawWrapped(
  page: PDFPage,
  text: string,
  options: { x: number; y: number; size: number; font: PDFFont; maxWidth: number; lineGap?: number },
): number {
  const lineGap = options.lineGap ?? 4;
  let y = options.y;
  for (const line of wrapLines(text, (candidate) => options.font.widthOfTextAtSize(candidate, options.size), options.maxWidth)) {
    page.drawText(line, { x: options.x, y, size: options.size, font: options.font });
    y -= options.size + lineGap;
  }
  return y;
}

/**
 * The cover's heading for a court, top to bottom (site owner, BIG TEST 1, Part 2, item 3: "ONTARIO / Superior Court of
 * Justice / Small Claims Court" ... "Civil: "Superior Court of Justice" without "Small Claims Court""), and what the court's
 * file number is called. Family: "ONTARIO" alone, because the case holds no name of its family court yet and a court line
 * is never guessed.
 */
export function exhibitBookHeading(courtPath: string | null): { lines: string[]; fileNumber: string } {
  if (courtPath === "small-claims") return { lines: ["ONTARIO", "Superior Court of Justice", "Small Claims Court"], fileNumber: "Claim No." };
  if (courtPath === "civil") return { lines: ["ONTARIO", "Superior Court of Justice"], fileNumber: "Court File No." };
  return { lines: ["ONTARIO"], fileNumber: "Court File No." };
}

/**
 * The book's title by whose book it is: "EXHIBIT BOOK OF THE PLAINTIFF, <name>" (or the defendant, applicant ...): the person's
 * side in their court's words from the one owner (parties/partyLabels.ts partyLabelsOf); no side recorded, no role guessed.
 */
export function exhibitBookTitle(caseDetails: Pick<ExhibitBookCase, "courtPath" | "side" | "yourName">): string {
  if (!caseDetails.side) return "EXHIBIT BOOK";
  const role = partyLabelsOf(caseDetails.courtPath, caseDetails.side).yours;
  const name = caseDetails.yourName?.trim();
  return `EXHIBIT BOOK OF THE ${role.toUpperCase()}${name ? `, ${name}` : ""}`;
}

/** The footer every page carries, cover included ("Page N of M"). */
export const pageFooter = (page: number, of: number): string => `Page ${page} of ${of}`;
/** The mark in the top right corner of every page of an exhibit, and its tab page's heading. */
export const exhibitStamp = (label: string): string => `Exhibit ${label}`;
export const exhibitTab = (label: string): string => `EXHIBIT ${label}`;

export async function buildExhibitBook(
  caseDetails: ExhibitBookCase,
  documents: readonly ExhibitBookDocument[],
  options: { preparedOn?: string } = {},
): Promise<ExhibitBook> {
  /*
   * The person's words the book prints (the case details and each document's name) go through the one printing gate first,
   * all at once, so a refusal names every character (printableText.ts; site owner, 16 Nov 2026). pdf-lib's Helvetica prints
   * French; a character it cannot (Chinese, for example) stops the book with UnprintableText, which the route turns into the
   * exhibit-book message, instead of a raw encoding error midway through.
   */
  const printed = printableValues(
    {
      courtOffice: caseDetails.courtOffice,
      courtFileNumber: caseDetails.courtFileNumber,
      plaintiff: caseDetails.plaintiff,
      defendant: caseDetails.defendant,
      yourName: caseDetails.yourName ?? null,
      ...Object.fromEntries(documents.map((document, n) => [`document ${n}`, describe(document)])),
    } as Record<string, string | null>,
    "pages",
  );
  caseDetails = { ...caseDetails, courtOffice: printed.courtOffice, courtFileNumber: printed.courtFileNumber, plaintiff: printed.plaintiff, defendant: printed.defendant, yourName: printed.yourName };
  documents = documents.map((document, n) => ({ ...document, name: printed[`document ${n}`] ?? describe(document) }));

  const pdf = await PDFDocument.create();

  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  /*
   * Ordered by exhibit label, not by date. The book follows its own numbering —
   * whatever order the exhibits were assigned in is the order a reader expects, and
   * re-sorting by date here would put exhibit 5 before exhibit 4A.
   */
  const ordered = [...documents].sort((a, b) => {
    if (a.exhibitNumber !== b.exhibitNumber) return a.exhibitNumber - b.exhibitNumber;
    return (a.exhibitSuffix ?? "").localeCompare(b.exhibitSuffix ?? "");
  });

  // ---- 1. the cover (site owner, BIG TEST 1, Part 2, item 3) ----

  const cover = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;
  const heading = exhibitBookHeading(caseDetails.courtPath);
  const centred = (page: PDFPage, text: string, at: number, size: number, font: PDFFont) =>
    page.drawText(text, { x: (page.getSize().width - font.widthOfTextAtSize(text, size)) / 2, y: at, size, font });

  heading.lines.forEach((line, n) => {
    centred(cover, line, y, n === 0 ? 13 : 12, n === 0 ? bold : regular);
    y -= 18;
  });
  if (caseDetails.courtOffice) {
    centred(cover, caseDetails.courtOffice, y, 11, regular);
    y -= 18;
  }
  y -= 14;

  // The file number once held; a line to write it on until then.
  cover.drawText(`${heading.fileNumber}: ${caseDetails.courtFileNumber || "________"}`, { x: MARGIN, y, size: 11, font: regular });
  y -= 36;

  // The court's words for each side (parties.ts sideWordsOf, passed by the route); Small Claims' when not given.
  const words = caseDetails.sideWords?.starts ? caseDetails.sideWords : { starts: "Plaintiff", responds: "Defendant" };
  y = drawWrapped(cover, `BETWEEN: ${caseDetails.plaintiff ?? ""}`.trim(), { x: MARGIN, y, size: 11, font: regular, maxWidth: PAGE_WIDTH - MARGIN * 2 - 90 });
  cover.drawText(`${words.starts}(s)`, { x: PAGE_WIDTH - MARGIN - regular.widthOfTextAtSize(`${words.starts}(s)`, 10), y: y + 15, size: 10, font: regular });
  y -= 14;
  centred(cover, "- and -", y, 10, regular);
  y -= 22;
  y = drawWrapped(cover, caseDetails.defendant ?? "", { x: MARGIN, y, size: 11, font: regular, maxWidth: PAGE_WIDTH - MARGIN * 2 - 90 });
  cover.drawText(`${words.responds}(s)`, { x: PAGE_WIDTH - MARGIN - regular.widthOfTextAtSize(`${words.responds}(s)`, 10), y: y + 15, size: 10, font: regular });
  y -= 40;

  cover.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_WIDTH - MARGIN, y }, thickness: 1, color: rgb(0, 0, 0) });
  y -= 48;

  for (const line of wrapLines(exhibitBookTitle(caseDetails), (candidate) => bold.widthOfTextAtSize(candidate, 16), PAGE_WIDTH - MARGIN * 2)) {
    centred(cover, line, y, 16, bold);
    y -= 22;
  }

  const preparedOn = options.preparedOn ?? todayInOntario();
  cover.drawText(`Prepared ${formatForCourt(preparedOn, "day")}`, { x: MARGIN, y: MARGIN + 18, size: 10, font: regular });

  /*
   * *** THE INDEX PAGES ARE RESERVED NOW AND WRITTEN LAST ***
   *
   * The index has to state the page each exhibit starts on, and those pages are not
   * known until the documents have been added. But the index must PRINT before the
   * documents, or it is not an index.
   *
   * So blank pages are inserted here to hold its place, the documents are added after
   * them, and the reserved pages are filled in at the end from the positions actually
   * recorded. Guessing the page numbers first and adding documents afterwards is how
   * an index comes to disagree with its book.
   */
  const rowsPerPage = 22;
  const indexPageCount = Math.max(1, Math.ceil(ordered.length / rowsPerPage));
  const indexPages: PDFPage[] = [];
  for (let n = 0; n < indexPageCount; n += 1) {
    indexPages.push(pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]));
  }

  // ---- 2. each exhibit: its tab page, then its pages; where each really starts is recorded ----

  const index: ExhibitIndexEntry[] = [];
  // The pages of each exhibit's document (0-based), for the corner stamp drawn at the end.
  const stamped: { label: string; from: number; to: number }[] = [];

  for (const document of ordered) {
    const cannotPlace = reasonCannotPlace(document.mime);
    const label = exhibitLabel(document.exhibitNumber, document.exhibitSuffix);
    const displayDate = documentDateWords(document.userDate, document.userDatePrecision ?? "day", document.userDateEnd);

    const entry: ExhibitIndexEntry = {
      label,
      description: document.name ?? describe(document),
      typeLabel: document.userType ? documentTypeById(document.userType)?.label ?? null : null,
      displayDate,
      page: null,
      suppliedSeparately: cannotPlace,
    };

    if (!document.bytes && cannotPlace === null) {
      // An index-only build (the preview): no pages, so no page numbers.
      index.push(entry);
      continue;
    }

    /*
     * THE TAB PAGE (site owner: "Before each document, a tab page reading "EXHIBIT <n>" with the exhibit's name and date").
     * The exhibit starts here, so this is the page the index gives. A document that cannot be placed still gets its tab, so
     * the printed copy can go behind it.
     */
    const tab = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    entry.page = pdf.getPageCount();
    let tabY = PAGE_HEIGHT / 2 + 60;
    centred(tab, exhibitTab(label), tabY, 32, bold);
    tabY -= 40;
    for (const line of wrapLines(entry.description, (candidate) => regular.widthOfTextAtSize(candidate, 13), PAGE_WIDTH - MARGIN * 2)) {
      centred(tab, line, tabY, 13, regular);
      tabY -= 18;
    }
    if (displayDate) {
      centred(tab, displayDate, tabY, 12, regular);
      tabY -= 18;
    }

    if (cannotPlace !== null || !document.bytes) {
      if (cannotPlace) for (const line of wrapLines(cannotPlace, (candidate) => regular.widthOfTextAtSize(candidate, 10), PAGE_WIDTH - MARGIN * 2)) {
        centred(tab, line, tabY - 10, 10, regular);
        tabY -= 14;
      }
      index.push(entry);
      continue;
    }

    const pageBefore = pdf.getPageCount();

    try {
      if (document.mime === "application/pdf") {
        const source = await PDFDocument.load(document.bytes, { ignoreEncryption: true });
        const copied = await pdf.copyPages(source, source.getPageIndices());
        for (const page of copied) pdf.addPage(page);
      } else {
        const image =
          document.mime === "image/png"
            ? await pdf.embedPng(document.bytes)
            : await pdf.embedJpg(document.bytes);

        const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
        // Fitted inside the margins, aspect ratio kept. A stretched exhibit is a
        // document that no longer looks like the original.
        const available = { width: PAGE_WIDTH - MARGIN, height: PAGE_HEIGHT - MARGIN * 1.5 };
        const scale = Math.min(available.width / image.width, available.height / image.height, 1);
        page.drawImage(image, {
          x: (PAGE_WIDTH - image.width * scale) / 2,
          y: (PAGE_HEIGHT - image.height * scale) / 2,
          width: image.width * scale,
          height: image.height * scale,
        });
      }

      if (pdf.getPageCount() > pageBefore) {
        stamped.push({ label, from: pageBefore, to: pdf.getPageCount() - 1 });
      } else {
        /*
         * A source PDF with zero pages. It loaded without error and contributed
         * nothing, so it is marked as separate; its tab page stays, for the printed copy.
         */
        entry.suppliedSeparately =
          "Supplied separately — CourtSimplified could not read any pages from this file.";
      }
    } catch {
      /*
       * An encrypted or damaged PDF, or an image pdf-lib will not decode. The
       * exhibit keeps its number and its tab page and is marked separate. The parser's message is not
       * passed through: it can quote bytes from the user's document.
       */
      entry.suppliedSeparately =
        "Supplied separately — CourtSimplified could not add this file to the book. " +
        "Printing it and placing it behind this tab will work.";
    }

    index.push(entry);
  }

  // ---- 3. fill the reserved index pages from the recorded positions ----

  const totalPages = pdf.getPageCount();

  index.forEach((entry, position) => {
    const page = indexPages[Math.floor(position / rowsPerPage)];
    const row = position % rowsPerPage;

    if (row === 0) {
      page.drawText("INDEX", { x: MARGIN, y: PAGE_HEIGHT - MARGIN, size: 14, font: bold });
      page.drawText("Exhibit", { x: MARGIN, y: PAGE_HEIGHT - MARGIN - 28, size: 9, font: bold });
      page.drawText("Document", { x: MARGIN + 60, y: PAGE_HEIGHT - MARGIN - 28, size: 9, font: bold });
      page.drawText("Date", { x: PAGE_WIDTH - MARGIN - 150, y: PAGE_HEIGHT - MARGIN - 28, size: 9, font: bold });
      page.drawText("Page", { x: PAGE_WIDTH - MARGIN - 34, y: PAGE_HEIGHT - MARGIN - 28, size: 9, font: bold });
    }

    const rowY = PAGE_HEIGHT - MARGIN - 48 - row * 26;

    page.drawText(entry.label, { x: MARGIN, y: rowY, size: 10, font: bold });

    // Its one name (site owner: "Index: exhibit number, confirmed name, date, page"), never only its type.
    drawWrapped(page, entry.description, {
      x: MARGIN + 60,
      y: rowY,
      size: 9,
      font: regular,
      maxWidth: PAGE_WIDTH - MARGIN * 2 - 220,
      lineGap: 2,
    });

    if (entry.displayDate) {
      drawWrapped(page, entry.displayDate, {
        x: INDEX_DATE_X,
        y: rowY,
        size: INDEX_DATE_SIZE,
        font: regular,
        maxWidth: INDEX_DATE_MAX_WIDTH,
        lineGap: 2,
      });
    }

    page.drawText(entry.page !== null ? String(entry.page) : "—", {
      x: INDEX_PAGE_NUMBER_X,
      y: rowY,
      size: 9,
      font: regular,
    });

    if (entry.suppliedSeparately) {
      page.drawText("supplied separately", {
        x: MARGIN + 60,
        y: rowY - 11,
        size: 7.5,
        font: regular,
        color: rgb(0.35, 0.35, 0.35),
      });
    }
  });

  // ---- 4. the marks: "Exhibit <n>" in the top right corner of each exhibit's pages, "Page N of M" on every page ----

  const pages = pdf.getPages();
  for (const run of stamped) {
    const stamp = exhibitStamp(run.label);
    const width = bold.widthOfTextAtSize(stamp, 10);
    for (let n = run.from; n <= run.to; n += 1) {
      const page = pages[n];
      const { width: pageWidth, height: pageHeight } = page.getSize();
      // On a white box, so the mark reads on any page.
      page.drawRectangle({ x: pageWidth - width - 30, y: pageHeight - 30, width: width + 12, height: 16, color: rgb(1, 1, 1), borderColor: rgb(0, 0, 0), borderWidth: 0.75 });
      page.drawText(stamp, { x: pageWidth - width - 24, y: pageHeight - 25.5, size: 10, font: bold });
    }
  }
  pages.forEach((page, n) => {
    const footer = pageFooter(n + 1, totalPages);
    const { width: pageWidth } = page.getSize();
    const width = regular.widthOfTextAtSize(footer, 9);
    page.drawRectangle({ x: (pageWidth - width) / 2 - 4, y: 14, width: width + 8, height: 13, color: rgb(1, 1, 1) });
    page.drawText(footer, { x: (pageWidth - width) / 2, y: 17, size: 9, font: regular });
  });

  return {
    bytes: await pdf.save(),
    index,
    pageCount: totalPages,
    separateCount: index.filter((entry) => entry.suppliedSeparately !== null).length,
  };
}
