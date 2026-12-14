import { GlobalWorkerOptions } from "pdfjs-dist";

let workerConfigured = false;

/**
 * Assigns the pdf.js worker script URL. The first non-empty URL wins; later
 * calls are ignored. Throws when `workerSrc` is empty and no URL is stored
 * yet. Pass the URL from the app bundler (Vite’s `?url` import of
 * `pdf.worker.min.mjs`).
 */
export function ensurePdfWorker(workerSrc: string): void {
  if (workerConfigured) {
    return;
  }
  if (workerSrc === "") {
    throw new Error("pdf.js worker URL must be a non-empty string.");
  }
  GlobalWorkerOptions.workerSrc = workerSrc;
  workerConfigured = true;
}

/** Throws when {@link ensurePdfWorker} has not stored a worker URL. */
export function assertPdfWorkerConfigured(): void {
  if (!workerConfigured) {
    throw new Error(
      "pdf.js worker URL was never set. Call ensurePdfWorker(workerSrc) before loading a document.",
    );
  }
}
