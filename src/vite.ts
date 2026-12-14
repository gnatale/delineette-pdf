import path from "node:path";
import { fileURLToPath } from "node:url";

import { normalizePath, type Plugin } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

/**
 * Copies pdf.js cmaps, standard fonts, and wasm into `pdfjs/` so document
 * loading can fetch them under the Vite `base` URL.
 */
export function pdfjsAssetsPlugin(): Plugin[] {
  const pdfJsDistPath = path.dirname(
    fileURLToPath(import.meta.resolve("pdfjs-dist/package.json")),
  );

  return viteStaticCopy({
    targets: [
      // Absolute globs keep node_modules/pdfjs-dist/<dir> under dest.
      // stripBase serves each file at /pdfjs/<dir>/<file>, which is the
      // URL pdf.js requests for cmaps, standard fonts, and wasm.
      {
        src: normalizePath(path.join(pdfJsDistPath, "cmaps/*")),
        dest: "pdfjs/cmaps",
        rename: { stripBase: true },
      },
      {
        src: normalizePath(path.join(pdfJsDistPath, "standard_fonts/*")),
        dest: "pdfjs/standard_fonts",
        rename: { stripBase: true },
      },
      {
        src: normalizePath(path.join(pdfJsDistPath, "wasm/*")),
        dest: "pdfjs/wasm",
        rename: { stripBase: true },
      },
    ],
  });
}
