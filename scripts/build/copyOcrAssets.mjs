/**
 * Copies the in-browser text reader's own files into public/ocr/, so the site serves them (Part 2.2, 12 Dec 2026).
 *
 * WHY: tesseract.js fetches its worker, its engine and its language data from cdn.jsdelivr.net unless told otherwise
 * (node_modules/tesseract.js/src/worker/browser/defaultOptions.js, worker-script/browser/getCore.js,
 * worker-script/index.js). Reading a person's photo of a court paper would then make their browser call a third party.
 * clientOcr.ts points tesseract at /ocr/ instead, and this script puts the files there.
 *
 * Runs before `next build` and `next dev` (package.json prebuild and predev). public/ocr/ is not committed (.gitignore):
 * the files come from the locked packages, about 15 MB in all.
 *
 *   /ocr/worker.min.js                  tesseract.js/dist/worker.min.js
 *   /ocr/core/tesseract-core-*lstm.wasm.js  tesseract.js-core: the LSTM engines, wasm inside (getCore.js picks one)
 *   /ocr/lang/eng.traineddata.gz        @tesseract.js-data/eng/4.0.0_best_int (the data tesseract uses for LSTM-only)
 *   /ocr/lang/fra.traineddata.gz        @tesseract.js-data/fra/4.0.0_best_int
 *
 * Fails the build when a file is missing, so a page never ships with a reader that cannot start.
 */

import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const MODULES = path.join(ROOT, "node_modules");
const OUT = path.join(ROOT, "public", "ocr");

/** Every file this script places, as [from, to]. */
export function ocrAssetPlan(modules = MODULES, out = OUT) {
  const core = path.join(modules, "tesseract.js-core");
  const coreFiles = existsSync(core) ? readdirSync(core).filter((name) => /^tesseract-core.*lstm\.wasm\.js$/.test(name)) : [];
  return [
    [path.join(modules, "tesseract.js", "dist", "worker.min.js"), path.join(out, "worker.min.js")],
    ...coreFiles.map((name) => [path.join(core, name), path.join(out, "core", name)]),
    ...["eng", "fra"].map((lang) => [
      path.join(modules, "@tesseract.js-data", lang, "4.0.0_best_int", `${lang}.traineddata.gz`),
      path.join(out, "lang", `${lang}.traineddata.gz`),
    ]),
  ];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const plan = ocrAssetPlan();
  const missing = plan.filter(([from]) => !existsSync(from)).map(([from]) => path.relative(ROOT, from));
  if (plan.filter(([from]) => from.includes("tesseract.js-core")).length < 3) missing.push("node_modules/tesseract.js-core/tesseract-core-*lstm.wasm.js");
  if (missing.length) {
    console.error(`copyOcrAssets: missing ${missing.join(", ")}. Run npm install.`);
    process.exit(1);
  }
  for (const [from, to] of plan) {
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
  console.log(`copyOcrAssets: ${plan.length} files in public/ocr/`);
}
