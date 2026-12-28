/**
 * A DOWNLOADED PDF AS PAGES TO LOOK AT AND WORDS TO READ, for the live run (the owner, 27 Dec 2026, night, item 4: "open and
 * screenshot Form 9A (S3) and Form 7A (L-1) PDFs"). The filled form the site made is drawn page by page with pdf.js, the boxes'
 * saved appearances included (as a PDF viewer shows them, the way scripts/forms/buildFormSamples.ts draws its samples), and its
 * words are read from the page text and every filled box's value, so a live row can say what the PDF itself prints.
 *
 * Test-only: no site code calls it.
 */
import { pdfjsServer } from "../../../src/lib/pdf/pdfjsServer";

/**
 * `fields`: every filled box's value, apart from the printed page text (the form's own words); `filled`: those values with the
 * text of the pages attached when they ran over a box (attachedPages.ts: each headed with the box's heading and "(continued)"),
 * so a row can read what the site wrote without the form's printed words. `named`: each box by its name, a text box's value
 * and a tick box's "ticked" or "" (Form 7A's "the Courts of Justice Act": the owner, 27 Dec 2026, late night, decision 1).
 */
export type PdfRead = { pages: Buffer[]; text: string; fields: string[]; filled: string; named: Record<string, string> };

export async function readPdf(bytes: Uint8Array, scale = 1.25): Promise<PdfRead> {
  const lib = await pdfjsServer();
  const task = lib.getDocument({ data: bytes.slice(), verbosity: lib.VerbosityLevel.ERRORS });
  const doc = await task.promise;
  const { createCanvas } = await import("@napi-rs/canvas");
  const pages: Buffer[] = [];
  const words: string[] = [];
  const fields: string[] = [];
  const named: Record<string, string> = {};
  try {
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const viewport = page.getViewport({ scale });
      const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
      const context = canvas.getContext("2d");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas: canvas as never, canvasContext: context as never, viewport, annotationMode: lib.AnnotationMode.ENABLE_STORAGE }).promise;
      pages.push(canvas.toBuffer("image/jpeg", 70));
      const content = await page.getTextContent();
      words.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
      // A filled box's value is an annotation, not page text: read it too.
      for (const annotation of await page.getAnnotations()) {
        const box = annotation as { fieldValue?: unknown; fieldName?: unknown; checkBox?: unknown; exportValue?: unknown };
        const value = box.fieldValue;
        if (typeof box.fieldName === "string") named[box.fieldName] = box.checkBox === true ? (value === box.exportValue ? "ticked" : "") : typeof value === "string" ? value : "";
        if (box.checkBox !== true && typeof value === "string" && value.trim()) fields.push(value);
      }
    }
  } finally {
    await task.destroy();
  }
  return { pages, text: [...words, ...fields].join("\n"), fields, filled: [...fields, ...words.filter((page) => /\(continued\)/.test(page))].join("\n"), named };
}

/** The pages as one page of images, for a full-page screenshot. */
export function pagesHtml(pages: readonly Buffer[], title: string): string {
  const images = pages.map((page, index) => `<img alt="page ${index + 1}" style="display:block;width:100%;max-width:1100px;margin:12px auto;box-shadow:0 0 4px #555" src="data:image/jpeg;base64,${page.toString("base64")}">`).join("");
  return `<!DOCTYPE html><html><head><title>${title}</title></head><body style="margin:0;background:#9aa;font-family:sans-serif"><p style="margin:8px;font-weight:bold">${title}</p>${images}</body></html>`;
}
