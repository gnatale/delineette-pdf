import {
  getDocument,
  PasswordException,
  type PDFDocumentProxy,
} from "pdfjs-dist";

import { assertPdfWorkerConfigured } from "./setupWorker.js";

export type LoadPdfFailureReason = "password" | "invalid";

export class LoadPdfError extends Error {
  readonly reason: LoadPdfFailureReason;

  constructor(reason: LoadPdfFailureReason, message: string) {
    super(message);
    this.name = "LoadPdfError";
    this.reason = reason;
  }
}

/**
 * Root for pdf.js cmaps, standard fonts, and wasm. Vite replaces
 * `import.meta.env.BASE_URL` from the app `base` (including a subpath).
 * The assertion is erased in the build, so that expression stays for Vite.
 * Outside Vite, `import.meta.env` is missing and this returns `/pdfjs`.
 */
function pdfjsAssetBase(): string {
  try {
    const baseUrl = (
      import.meta as ImportMeta & { env: { BASE_URL: string } }
    ).env.BASE_URL;
    if (typeof baseUrl === "string") {
      return `${baseUrl}pdfjs`;
    }
  } catch {
    // Node leaves `import.meta.env` unset. `/` is Vite's default base.
  }
  return "/pdfjs";
}

// instanceof misses errors rebuilt across the pdf.js worker boundary, and
// errors from a second bundled copy of pdfjs-dist (different constructor).
function isPasswordException(error: unknown): boolean {
  if (error instanceof PasswordException) {
    return true;
  }
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name: string }).name === "PasswordException"
  );
}

function documentLoadOptions(data: ArrayBuffer | Uint8Array) {
  const copy =
    data instanceof Uint8Array ? data.slice() : new Uint8Array(data).slice();
  const assetBase = pdfjsAssetBase();
  return {
    data: copy,
    cMapUrl: `${assetBase}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${assetBase}/standard_fonts/`,
    // Trailing slash required. pdf.js fetches jbig2.wasm from here to decode
    // CCITT fax and JBIG2 images (the text layer of many scanned PDFs).
    wasmUrl: `${assetBase}/wasm/`,
  };
}

/**
 * Load a PDF from in-memory bytes. Rejects password-protected files without
 * prompting. Throws when {@link ensurePdfWorker} has not set the worker URL.
 */
export async function loadDocument(
  data: ArrayBuffer | Uint8Array,
): Promise<PDFDocumentProxy> {
  assertPdfWorkerConfigured();

  const loadingTask = getDocument(documentLoadOptions(data));

  try {
    return await loadingTask.promise;
  } catch (error: unknown) {
    if (isPasswordException(error)) {
      throw new LoadPdfError(
        "password",
        "This PDF is password-protected and cannot be opened.",
      );
    }
    throw new LoadPdfError("invalid", "Could not open this PDF.");
  }
}
