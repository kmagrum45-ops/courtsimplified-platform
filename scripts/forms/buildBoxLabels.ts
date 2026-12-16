/**
 * `npm run forms:box-labels`: writes src/lib/case-system/forms/boxLabels.generated.ts, the form's own words for every box a
 * map names by a field path, read from the official PDFs (scripts/forms/boxLabelsFromPdfs.ts; round of 15 Dec 2026, B4).
 * Rerun after adding a map or replacing an official PDF; test:box-labels fails until it is.
 */
import { writeFileSync } from "node:fs";
import { boxLabelsFile, boxLabelsFromPdfs } from "./boxLabelsFromPdfs";

(async () => {
  const labels = await boxLabelsFromPdfs();
  writeFileSync("src/lib/case-system/forms/boxLabels.generated.ts", boxLabelsFile(labels));
  console.log(`${Object.values(labels).reduce((sum, boxes) => sum + Object.keys(boxes).length, 0)} boxes on ${Object.keys(labels).length} forms labelled from their PDFs`);
})();
