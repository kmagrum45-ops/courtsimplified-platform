/**
 * THE EXHIBIT BOOK'S WORDS AND WHAT IT TELLS THE SITE, with no PDF library, so the screen can use them (exhibitBook.ts builds the
 * book and re-exports these). Site owner, BIG TEST 1, Part 2, item 3. States no law.
 */

/** An index row as the page-number header needs it. */
export type ExhibitPageEntry = { label: string; page: number | null };

/**
 * The words the site says about the book, by id (site owner, BIG TEST 1, Part 2, item 3: "On the site: "Building your
 * exhibit book…", then "Your exhibit book is ready (N pages)" with "Open" and "Download". Never silent. If it fails, say
 * so in plain words."). The screen keeps no copy of its own.
 */
export const EXHIBIT_BOOK_WORDS = {
  build: "Build the book",
  building: "Building your exhibit book…",
  ready: (pages: number) => `Your exhibit book is ready (${pages} ${pages === 1 ? "page" : "pages"})`,
  open: "Open",
  download: "Download",
  failed: "Your exhibit book could not be built. Please try again.",
} as const;

/**
 * What the built book tells the site, in its response headers: the page count, and each exhibit's label with the page it starts
 * on ("1=3,2=7,4A=12"; an empty page for none), so the site's index shows the PDF's own numbers. Labels and numbers only.
 */
export const EXHIBIT_BOOK_PAGES_HEADER = "X-Exhibit-Book-Pages";
export const EXHIBIT_BOOK_INDEX_HEADER = "X-Exhibit-Book-Index";
export function exhibitBookPagesHeader(index: readonly ExhibitPageEntry[]): string {
  return index.map((entry) => `${entry.label}=${entry.page ?? ""}`).join(",");
}
export function exhibitBookPagesOf(header: string | null): Map<string, number> {
  const pages = new Map<string, number>();
  for (const pair of (header ?? "").split(",")) {
    const [label, page] = pair.split("=");
    if (label && /^[0-9]+$/.test(page ?? "")) pages.set(label, Number(page));
  }
  return pages;
}

